#!/usr/bin/env python3
"""slow.py <short_dir> <tempo> <gap>: дауысты тонын сақтап баяулату + абзац арасына тыныс қосу, timing.json-ды бірге жылжыту"""
import sys, json, subprocess, numpy as np, soundfile as sf
D, K, G = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]); T = json.load(open(D + '/timing_orig.json'))
F = subprocess.run(['ffmpeg', '-hide_banner', '-filters'], capture_output=True, text=True).stdout; f = f'rubberband=tempo={K}:formant=preserved:pitchq=quality' if 'rubberband' in F else f'atempo={K}'; print(f)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', D + '/audio/voice_orig.wav', '-af', f, D + '/audio/_s.wav'], check=True); a, sr = sf.read(D + '/audio/_s.wav'); L = T['lines']; o, pos, sh = [], 0, 0.0
extra = {1: .5, 2: .25, 6: .35, 7: .3, 15: .2, 16: .45}; e = np.sqrt(np.convolve(a ** 2, np.ones(960) / 960, 'same'))
for i, l in enumerate(L):
    if i:
        x, y = int((L[i - 1]['e0'] - .06) * sr), int((l['start'] / K + .12) * sr); c = x + int(np.argmin(e[x:y])); print(l['id'], 'кесу', round(c / sr, 2), 'деңгей dB', round(20 * np.log10(e[c] + 1e-6)))
        g = G + extra.get(i, 0); o += [a[pos:c], np.zeros(int(g * sr))]; pos = c; sh += g
    l['e0'] = l['end'] / K
    for w in l['words']: w['s'] = round(w['s'] / K + sh, 3); w['e'] = round(w['e'] / K + sh, 3)
    l['start'], l['end'] = l['words'][0]['s'], l['words'][-1]['e']
for l in L: l.pop('e0')
o.append(a[pos:]); w = np.concatenate(o); sf.write(D + '/audio/voice.wav', w, sr); T['voice'] = len(w) / sr; T['duration'] = round(T['voice'] + 1.6, 2); json.dump(T, open(D + '/timing.json', 'w'), indent=1); print('жаңа ұзақтық', T['duration'])
