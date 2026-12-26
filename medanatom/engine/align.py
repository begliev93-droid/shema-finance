#!/usr/bin/env python3
"""align.py <short_dir>: дайын audio/voice.wav + voice_plain.txt -> timing.json (whisper сөз уақыттары, мәтінмен салыстыру)"""
import sys, json, re, difflib, wave, subprocess
import numpy as np
from faster_whisper import WhisperModel
D = sys.argv[1]; P = [l.strip() for l in open(D + '/voice_plain.txt') if l.strip()]
A = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', D + '/audio/voice.wav', '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout, np.int16).astype(np.float32) / 32768
m = WhisperModel('small.en', compute_type='int8'); h = [w for s in m.transcribe(A, word_timestamps=True, language='en')[0] for w in s.words]
W = [(i, w) for i, p in enumerate(P) for w in p.split()]; n = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
T = [None] * len(W); sm = difflib.SequenceMatcher(None, [n(w) for _, w in W], [n(x.word) for x in h], autojunk=False)
for tag, a, b, c, d in sm.get_opcodes():
    if tag != 'equal': print(tag, [w for _, w in W[a:b]], '<-', [x.word for x in h[c:d]], h[min(c, len(h) - 1)].start)
    if d > c and b > a:
        s, e = h[c].start, h[d - 1].end
        for k in range(a, b): T[k] = (h[c + k - a].start, h[c + k - a].end) if b - a == d - c else (s + (e - s) * (k - a) / (b - a), s + (e - s) * (k + 1 - a) / (b - a))
for k in range(len(T)):
    if T[k] is None: T[k] = (T[k - 1][1], T[k - 1][1] + .1)
w = wave.open(D + '/audio/voice.wav'); dur = w.getnframes() / w.getframerate(); L = []
for i, p in enumerate(P):
    ws = [{'w': W[k][1], 's': round(float(T[k][0]), 3), 'e': round(float(T[k][1]), 3)} for k in range(len(W)) if W[k][0] == i]; L.append({'id': f'p{i+1}', 'text': p, 'start': ws[0]['s'], 'end': ws[-1]['e'], 'words': ws}); print(L[-1]['id'], ws[0]['s'], ws[-1]['e'], ' '.join(f"{x['w']}@{x['s']:.1f}" for x in ws))
json.dump({'voice': dur, 'duration': round(dur + 1.2, 2), 'lines': L}, open(D + '/timing.json', 'w'), indent=1); print('dur', dur)
