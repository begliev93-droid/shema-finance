#!/usr/bin/env python3
"""voice_ru.py <ролик> <папка дублей> <дубли JSON {"абзац":seed}>: абзацы Qwen3-TTS -> точное выравнивание слов (CTC) -> нарезка на реплики, паузы -> audio/voice.wav + timing.json"""
import sys, json, re, os, numpy as np, torch, torchaudio, soundfile as sf, librosa
from transformers import Wav2Vec2ForCTC, Wav2Vec2Processor
D, T, PICK = sys.argv[1], sys.argv[2], json.loads(sys.argv[3]); SR = 24000; torch.set_num_threads(3)
L = json.load(open(D + '/lines.json')); GAP = json.load(open(D + '/gaps.json')); n = "jonatasgrosman/wav2vec2-large-xlsr-53-russian"; pr = Wav2Vec2Processor.from_pretrained(n); m = Wav2Vec2ForCTC.from_pretrained(n); vc = pr.tokenizer.get_vocab()
TEMPO = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0
cl = lambda w: [vc[c] for c in w.lower() if c in vc and c.isalpha()]
P = {}; [P.setdefault(l[1], []).append(i) for i, l in enumerate(L)]; seg = {}
for p, ii in P.items():
    w, _ = librosa.load(f'{T}/P{p:02d}_{PICK.get(str(p), 1)}.wav', sr=SR); x = librosa.resample(w, orig_sr=SR, target_sr=16000)
    with torch.no_grad(): lp = m(pr(x, sampling_rate=16000, return_tensors='pt').input_values).logits.log_softmax(-1)
    words = [(i, t) for i in ii for t in (L[i][2] if len(L[i]) > 2 else L[i][0]).split()]; tok = [cl(t) for _, t in words]; flat = [c for t in tok for c in t]
    a, s = torchaudio.functional.forced_align(lp, torch.tensor([flat]), blank=vc['<pad>'] if '<pad>' in vc else 0); sp = torchaudio.functional.merge_tokens(a[0], s[0].exp(), blank=vc['<pad>'] if '<pad>' in vc else 0); k = len(w) / SR / lp.shape[1]; q = 0; W = []
    for (i, t), c in zip(words, tok): g = sp[q:q + len(c)]; q += len(c); W.append([i, t, g[0].start * k, g[-1].end * k, float(np.mean([z.score for z in g]))])
    bad = [(t, round(sc, 2)) for _, t, _, _, sc in W if sc < .55]; e = np.sqrt(np.convolve(w ** 2, np.ones(480) / 480, 'same')); print(f'абзац {p} {len(w)/SR:.1f}с  score {np.mean([z[4] for z in W]):.2f}', bad, flush=True)
    for j, i in enumerate(ii):   # граница реплик — самое тихое место паузы
        ws = [z for z in W if z[0] == i]; lo = [z for z in W if z[0] < i]; hi = [z for z in W if z[0] > i]
        def cut(a, b): a, b = int(max(a, 0) * SR), int(min(b, len(w) / SR) * SR); return (a + int(e[a:b].argmin())) / SR if b > a + 10 else a / SR
        A = max(ws[0][2] - .12, cut(lo[-1][3], ws[0][2]) if lo else 0, 0); B = min(ws[-1][3] + .28, cut(ws[-1][3] + .02, hi[0][2]) if hi else len(w) / SR); y = w[int(A * SR):int(B * SR)].copy(); f = int(.012 * SR); y[:f] *= np.linspace(0, 1, f); f = int(.04 * SR); y[-f:] *= np.linspace(1, 0, f)
        seg[i] = (y, [(t, a - A, b - A) for _, t, a, b, _ in ws])
r0 = np.median([np.sqrt((y[np.abs(y) > .015] ** 2).mean()) for y, _ in seg.values()]); out = [np.zeros(int(.12 * SR))]; at = .12; J = []
import subprocess
for i in range(len(L)):
    y, ws = seg[i]; y = y * r0 / np.sqrt((y[np.abs(y) > .015] ** 2).mean())
    if TEMPO != 1: y = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'atempo={TEMPO}', '-f', 'f32le', '-'], input=y.astype(np.float32).tobytes(), capture_output=True).stdout, np.float32); ws = [(t, a / TEMPO, b / TEMPO) for t, a, b in ws]
    show = L[i][0].split()
    if len(show) != len(ws): h, d = len(show), len(ws) - len(show); k = next(q for q, z in enumerate(show) if re.search(r'\d', z)); ws = ws[:k] + [(show[k], ws[k][1], ws[k + d][2])] + ws[k + d + 1:]
    J.append(dict(id=f's{i:02d}', text=L[i][0], start=round(at + ws[0][1], 3), end=round(at + ws[-1][2], 3), words=[dict(w=t, s=round(at + a, 3), e=round(at + b, 3)) for t, (_, a, b) in zip(show, ws)])); out.append(y); at += len(y) / SR
    g = GAP[i]; pad = max(0, g - (len(y) / SR - ws[-1][2])); out.append(np.zeros(int(pad * SR))); at += int(pad * SR) / SR
v = np.concatenate(out); os.makedirs(D + '/audio', exist_ok=True); sf.write(D + '/audio/voice.wav', v, SR); json.dump(dict(duration=round(J[-1]['end'] + .6, 3), lines=J), open(D + '/timing.json', 'w'), ensure_ascii=False, indent=1); print('длина', J[-1]['end'] + .6)
