#!/usr/bin/env python3
"""Растяжка таймлайна без изменения голоса: вставка тишины между абзацами + «удержания» под таблицы.
usage: stretch_voice.py <sentences.json> <voice> <out_wav> <out_ts> <lead> <tail> <gap> [<para>:<extra> ...]
Голос не ускоряется и не замедляется — только паузы. Пишет новый sentences.ts с общими таймингами."""
import sys, json, subprocess
import numpy as np, soundfile as sf
sj, voice, out_wav, out_ts, lead, tail, gap = sys.argv[1:8]
lead, tail, gap = float(lead), float(tail), float(gap)
extra = {int(a.split(':')[0]): float(a.split(':')[1]) for a in sys.argv[8:]}
S = json.load(open(sj)); SR = 48000
tmp = '/tmp/_v48.wav'; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', voice, '-ac', '1', '-ar', str(SR), tmp], check=True)
a, _ = sf.read(tmp)
# точки разреза — середина паузы после последнего предложения абзаца
cuts = []
for i, s in enumerate(S[:-1]):
    if S[i + 1]['para'] != s['para']:
        cuts.append(((s['end'] + S[i + 1]['start']) / 2, gap + extra.get(s['para'], 0.0)))
pieces = [np.zeros(int(lead * SR))]; prev = 0; shift = [(0.0, lead)]; acc = lead
for t, g in cuts:
    i = int(t * SR); pieces += [a[prev:i], np.zeros(int(g * SR))]; prev = i; acc += g; shift.append((t, acc))
pieces += [a[prev:], np.zeros(int(tail * SR))]
y = np.concatenate(pieces); sf.write(out_wav, y.astype(np.float32), SR)
def sh(t):
    off = 0
    for tc, o in shift:
        if t >= tc: off = o
    return round(t + off, 3)
for s in S: s['start'], s['end'] = sh(s['start']), sh(s['end'])
total = len(y) / SR
with open(out_ts, 'w', encoding='utf-8') as f:
    f.write('// сгенерировано tools/align_med.py + stretch_voice.py — тайминги предложений в итоговом видео (сек)\n')
    f.write(f'export const TOTAL_SEC = {round(total, 3)};\nexport const FPS = 30;\nexport const TOTAL_FRAMES = {int(np.ceil(total * 30))};\n')
    f.write('export type Sent = {id: number; para: number; text: string; start: number; end: number};\n')
    f.write('export const SENTENCES: Sent[] = ' + json.dumps(S, ensure_ascii=False, indent=1) + ';\n')
json.dump(S, open(out_ts.replace('.ts', '.json'), 'w'), ensure_ascii=False, indent=1)
print(f'total {total:.2f}s = {int(total // 60)}:{total % 60:05.2f}, cuts {len(cuts)}')
