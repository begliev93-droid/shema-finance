#!/usr/bin/env python3
"""voice.py <short_dir> <kokoro_dir>: script.json -> audio/voice.wav + timing.json (сөз деңгейіндегі уақыт)."""
import sys, json, re, os
import numpy as np, onnxruntime as ort, soundfile as sf
from kokoro_onnx.tokenizer import Tokenizer
D, K = sys.argv[1], sys.argv[2]; SR = 24000
S = json.load(open(f'{D}/script.json')); os.makedirs(f'{D}/audio', exist_ok=True)
sess = ort.InferenceSession(f'{K}/model.onnx', providers=['CPUExecutionProvider'])
V = np.fromfile(f"{K}/{S['voice']}.bin", np.float32).reshape(-1, 1, 256); T = Tokenizer()
def say(t):
    ids = T.tokenize(T.phonemize(t, 'en-us'))
    a = sess.run(None, {'input_ids': np.array([[0, *ids, 0]], np.int64), 'style': V[len(ids)], 'speed': np.array([S['speed']], np.float32)})[0].squeeze()
    nz = np.where(np.abs(a) > 0.012)[0]; return a[max(0, nz[0] - 480): nz[-1] + 1400]
out = [np.zeros(int(S['lead'] * SR), np.float32)]; t = S['lead']; L = []
for l in S['lines']:
    a = say(l['text']); L.append({'id': l['id'], 'text': l['text'], 'start': round(t, 3), 'end': round(t + len(a) / SR, 3)})
    g = np.zeros(int(l['gap'] * SR), np.float32); out += [a, g]; t += (len(a) + len(g)) / SR
out.append(np.zeros(int(S['tail'] * SR), np.float32)); w = np.concatenate(out)
sf.write(f'{D}/audio/voice.wav', w / np.abs(w).max() * .9, SR)
from faster_whisper import WhisperModel
m = WhisperModel('base.en', compute_type='int8'); W = []; norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
for l in L:
    seg = w[int((l['start'] - .1) * SR): int((l['end'] + .15) * SR)]; seg = np.interp(np.arange(0, len(seg), 1.5), np.arange(len(seg)), seg).astype(np.float32)
    h = [x for s in m.transcribe(seg, word_timestamps=True, language='en')[0] for x in s.words]; words = l['text'].split()
    if len(h) == len(words): ts = [(x.start + l['start'] - .1, x.end + l['start'] - .1) for x in h]
    else:
        c = np.cumsum([0] + [len(x) + 1 for x in words]) / sum(len(x) + 1 for x in words) * (l['end'] - l['start']) + l['start']; ts = list(zip(c[:-1], c[1:]))
    heard = ' '.join(x.word.strip() for x in h)
    print(f"{l['start']:6.2f} {l['end']:6.2f} {'OK ' if norm(heard) == norm(l['text']) else 'DIFF ' + heard} | {l['text']}")
    l['words'] = [{'w': a, 's': round(max(l['start'], float(b)), 3), 'e': round(float(c), 3)} for a, (b, c) in zip(words, ts)]
json.dump({'duration': round(len(w) / SR, 3), 'lines': L}, open(f'{D}/timing.json', 'w'), indent=1); print('total', len(w) / SR)
