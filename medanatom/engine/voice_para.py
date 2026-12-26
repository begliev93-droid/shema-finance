#!/usr/bin/env python3
"""voice_para.py <short_dir> <kokoro_dir> <voice> <out_dir> [speed]: абзацты тұтас оқытады (табиғи интонация), сөйлем шегінде кесіп, script.json-дағы gap үзілісін қояды → audio/voice.wav + timing.json"""
import sys, json, re, os, difflib
import numpy as np, onnxruntime as ort, soundfile as sf
from kokoro_onnx.tokenizer import Tokenizer
from faster_whisper import WhisperModel
D, K, VN, O = sys.argv[1:5]; SP = float(sys.argv[5]) if len(sys.argv) > 5 else 1.; SR = 24000
S = json.load(open(f'{D}/script.json')); os.makedirs(f'{O}/audio', exist_ok=True); so = ort.SessionOptions(); so.intra_op_num_threads = 2
sess = ort.InferenceSession(f'{K}/model.onnx', so, providers=['CPUExecutionProvider']); V = np.fromfile(f'{K}/{VN}.bin', np.float32).reshape(-1, 1, 256); T = Tokenizer(); m = WhisperModel('base.en', compute_type='int8', cpu_threads=2)
nm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower().replace('fourteen', '14'))
rms = lambda a, i: np.sqrt((a[max(0, i - 240):i + 240] ** 2).mean())
out = [np.zeros(int(S['lead'] * SR), np.float32)]; t = S['lead']; L = []; paras = {}
for l in S['lines']: paras.setdefault(l['p'], []).append(l)
for p, ls in paras.items():
    ids = T.tokenize(T.phonemize(' '.join(l['text'] for l in ls), 'en-gb' if VN[0] == 'b' else 'en-us'))
    a = sess.run(None, {'input_ids': np.array([[0, *ids, 0]], np.int64), 'style': V[len(ids)], 'speed': np.array([SP * ls[0].get('speed', 1)], np.float32)})[0].squeeze()
    h = [x for s in m.transcribe(np.interp(np.arange(0, len(a), 1.5), np.arange(len(a)), a).astype(np.float32), word_timestamps=True, language='en')[0] for x in s.words]
    W = [w for l in ls for w in l['text'].split()]; ref, hyp = [nm(w) for w in W], [nm(x.word) for x in h]; ts = [None] * len(W)
    for o, i1, i2, j1, j2 in difflib.SequenceMatcher(None, ref, hyp, autojunk=False).get_opcodes():
        if o == 'equal' or i2 - i1 == j2 - j1:
            for i, j in zip(range(i1, i2), range(j1, j2)): ts[i] = (h[j].start, h[j].end)
        if o != 'equal': print(f'  {VN} {p}: {W[i1:i2]} -> {hyp[j1:j2]}')
    for i in range(len(ts)):
        if ts[i] is None: q = ts[i - 1][1] if i else 0; n = next((x[0] for x in ts[i + 1:] if x), len(a) / SR); ts[i] = (q, max(q + .05, min(n, q + .4)))
    # үнсіз аралықтар → сөйлем шектері: ретін сақтайтын DP (ұзын үзіліс + whisper уақытына жақындық)
    e = np.array([rms(a, i) for i in range(0, len(a), 120)]); q = e < .014; R = []; b = None; v0 = np.where(~q)[0]; q[:v0[0]] = False; q[v0[-1]:] = False
    for i, z in enumerate(q):
        if z and b is None: b = i
        if not z and b is not None:
            if i - b >= 6: R.append(((b + i) / 2 * 120 / SR, (i - b) * 120 / SR))
            b = None
    n = len(ls) - 1; ex = []; k = 0
    for l in ls[:-1]: k += len(l['text'].split()); ex.append((ts[k - 1][1] + ts[k][0]) / 2)
    if len(R) < n: raise SystemExit(f'{p}: үнсіз аралық {len(R)} < {n}')
    B = {(-1, -1): (0, [])}; best = [[(-1e9, [])] * len(R) for _ in range(n)]
    for u in range(n):
        for r, (mid, ln) in enumerate(R):
            g = min(ln, .5) * 4 - abs(mid - ex[u]); prev = (0, []) if u == 0 else max(best[u - 1][:r], default=(-1e9, []), key=lambda x: x[0]); best[u][r] = (prev[0] + g, prev[1] + [r])
    pick = max(best[-1], key=lambda x: x[0])[1] if n else []; cut = [0] + [int(R[r][0] * SR) for r in pick]
    for u, r in enumerate(pick):
        if abs(R[r][0] - ex[u]) > .45: print(f'  {VN} {p}: шек {ex[u]:.2f} → {R[r][0]:.2f}', ls[u]['text'])
    cut.append(len(a)); k = 0
    for l, c0, c1 in zip(ls, cut, cut[1:]):
        s = a[c0:c1].copy(); nz = np.where(np.abs(s) > .008)[0]; b0, b1 = max(0, nz[0] - 600), min(len(s), nz[-1] + 1600); s = s[b0:b1]; f = 240; s[:f] *= np.linspace(0, 1, f); s[-f:] *= np.linspace(1, 0, f); ws = l['text'].split(); off = t - (c0 + b0) / SR
        L.append({'id': l['id'], 'text': l['text'], 'start': round(t, 3), 'end': round(t + len(s) / SR, 3), 'words': [{'w': w, 's': round(max(t, ts[k + i][0] + off), 3), 'e': round(min(t + len(s) / SR, ts[k + i][1] + off), 3)} for i, w in enumerate(ws)]}); k += len(ws)
        out += [s, np.zeros(int(l['gap'] * SR), np.float32)]; t += len(s) / SR + int(l['gap'] * SR) / SR
out.append(np.zeros(int(S['tail'] * SR), np.float32)); w = np.concatenate(out); sf.write(f'{O}/audio/voice.wav', w / np.abs(w).max() * .9, SR); json.dump({'duration': round(len(w) / SR, 3), 'lines': L}, open(f'{O}/timing.json', 'w'), indent=1); print(VN, 'барлығы', round(len(w) / SR, 1))
