#!/usr/bin/env python3
"""Сведение звука mc01: голос (voice_timeline.wav) + SFX/атмосферы из video/src/mc01/sfx.ts по таймингам timeline.json."""
import json, re, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from mix_med import mix
R = os.path.join(os.path.dirname(__file__), '..')
S = json.load(open(f'{R}/video/src/mc01/timeline.json'))
TOTAL = float(re.search(r'TOTAL_SEC = ([\d.]+)', open(f'{R}/video/src/mc01/timeline.ts').read()).group(1))
src = open(f'{R}/video/src/mc01/sfx.ts').read()
t0 = lambda s: 0.0 if s < 0 else S[s]['start']
cues = []
for m in re.finditer(r"\{s: (-?\d+), t: (-?[\d.]+), name: '(\w+)'(?:, g: (-?[\d.]+))?\}", src):
    s, t, n, g = int(m.group(1)), float(m.group(2)), m.group(3), float(m.group(4) or 0)
    cues.append((max(0, t0(s) + t), n, g))
ambs = []
for m in re.finditer(r"\{from: (-?\d+), to: (-?\d+), name: '(\w+)'(?:, g: (-?[\d.]+))?\}", src):
    a, b, n, g = int(m.group(1)), int(m.group(2)), m.group(3), float(m.group(4) or 0)
    st = max(0, t0(a) - 0.4); en = TOTAL if b >= len(S) else S[b]['start'] - 0.4
    ambs.append((st, en, n, g))
print(f'cues {len(cues)}, ambiences {len(ambs)}, total {TOTAL}s')
out = sys.argv[1] if len(sys.argv) > 1 else f'{R}/video/out/mc01_audio.wav'
mix(f'{R}/video/public/med/mc01/voice_timeline.wav', cues, ambs, out, pad=0.0)
print('->', out)
