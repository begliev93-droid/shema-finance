#!/usr/bin/env python3
"""Загрузки -> audio/lines/NNN_key.mp3 (убирает префикс загрузки и суффикс _001), проверка, прогресс."""
import json, sys, os, re, glob, shutil, subprocess
sys.path.insert(0, 'voice')
from pack import EM, efile
U = '/root/.claude/uploads/caa0ead9-2d7f-5803-9a97-d39a1698220a'
L = {o['id']: o for o in json.load(open('voice/lines.json'))}
EXP = {f"{o['id']}_{o['key']}": o['text'] for o in L.values()}
EXP.update({efile(e)[:-4]: e['slug'] for e in EM})
os.makedirs('audio/lines', exist_ok=True)
new = []
for p in sorted(glob.glob(f'{U}/*.mp3')):
    b = os.path.basename(p); n = re.sub(r'^[0-9a-f]{8}-', '', b); n = re.sub(r'_\d{3}(_\d+)?(?=\.mp3$)', '', n)[:-4]
    m = re.match(r'^(E\d\d)_(\w+?)$', n)
    if n not in EXP and m:
        hit = [efile(e)[:-4] for e in EM if e['id'] == m.group(1)]
        if hit and hit[0].split('_')[1] != m.group(2).split('_')[0]: print('⚠ эмоция другого голоса:', b, '→ ожидался', hit[0]); continue
        if hit: n = hit[0]
    if n not in EXP: print('⚠ неизвестное имя:', b); continue
    dst = f'audio/lines/{n}.mp3'
    if not os.path.exists(dst) or os.path.getmtime(p) > os.path.getmtime(dst): shutil.copy(p, dst); new.append(n)
for n in new:
    p = f'audio/lines/{n}.mp3'
    d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p]))
    o = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', p, '-af', 'silencedetect=n=-40dB:d=0.2,ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    I = re.findall(r'I:\s+(-?[\d.]+) LUFS', o)[-1]
    se = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', o)]; ss = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', o)]
    s0 = se[0] if ss and ss[0] < 0.05 and se else 0
    s1 = ss[-1] if ss and (len(se) < len(ss)) else d   # хвостовая тишина
    t = EXP[n]; cps = len(t) / max(s1 - s0, 0.1) if not n.startswith('E') else 0
    flag = ' ⚠ темп' if cps and (cps < 7 or cps > 22) else ''
    print(f'✅ {n:24} {d:5.2f}s  {I} LUFS' + (f'  {cps:4.1f} симв/с' if cps else '') + flag + (f'  | {t}' if not n.startswith('E') else ''))
have = {os.path.basename(p)[:-4] for p in glob.glob('audio/lines/*.mp3')}
lines_have = [k for k in have if not k.startswith('E')]; em_have = [k for k in have if k.startswith('E')]
print(f'\nВсего: реплики {len(lines_have)}/180, эмоции {len(em_have)}/{len(EM)}')
by = {}
for k in EXP:
    key = k.split('_', 1)[1] if not k.startswith('E') else k.split('_')[1]
    by.setdefault(key, [0, 0]); by[key][1] += 1; by[key][0] += k in have
print(' '.join(f'{k}:{a}/{b}' for k, (a, b) in by.items()))
