#!/usr/bin/env python3
"""Озвучка әлі жоқ кезде: реплика уақытын сөз санынан бағалау (уақытша тайминг анимация үшін).
usage: estimate_sentences.py <episode_dir> <video_src_dir> [wpm=110]
script.md-ді align_narrator.py сияқты оқиды, <ep>/src/sentences.ts, <video_src>/sentences.ts және env.json жазады.
Нақты mp3 келгенде: align_narrator.py + sync_video.sh — кадрлар өздігінен жаңа уақытқа көшеді."""
import sys, os, re, json, random
ep, vsrc = sys.argv[1], sys.argv[2]; WPM = float(sys.argv[3]) if len(sys.argv) > 3 else 110
FPS = 30; GAP = 0.6; SP = 0.35
t = open(f'{ep}/script.md', encoding='utf-8').read().split('\n')
i0 = next(k for k, l in enumerate(t) if l.startswith('## '))
lines, cur = [], None
for l in t[i0:]:
    s = l.strip()
    if s.startswith('## '): cur = s[3:].strip(); continue
    if not s or s.startswith('>'): continue
    lines.append({'text': s, 'chapter': cur}); cur = None
out, st = [], 0.3
for k, x in enumerate(lines):
    w = len(x['text'].split()); ns = len(re.findall(r'[.!?…]+(?=\s+\S)', x['text']))
    d = w / (WPM / 60) + SP * ns
    out.append({'id': f'{k+1:03d}', 'voice': 'narrator', 'start': round(st, 3), 'end': round(st + d, 3), 'chapter': x['chapter'], 'text': x['text']})
    st += d + GAP + (0.8 if k + 1 < len(lines) and lines[k + 1]['chapter'] else 0)
TOTAL = st + 0.5
body = '// УАҚЫТША: tools/estimate_sentences.py (озвучка жоқ). Озвучкадан кейін align_narrator.py қайта жазады.\n'
body += f'export const FPS = {FPS};\nexport const TOTAL_SEC = {TOTAL:.3f};\nexport const TOTAL_FRAMES = {int(TOTAL * FPS) + 1};\n'
body += "export type Sentence = {id: string; voice: string; start: number; end: number; chapter?: string | null; text: string};\n"
body += 'export const sentences: Sentence[] = ' + json.dumps(out, ensure_ascii=False, indent=1) + ';\n'
os.makedirs(f'{ep}/src', exist_ok=True)
for p in (f'{ep}/src/sentences.ts', f'{vsrc}/sentences.ts'): open(p, 'w', encoding='utf-8').write(body)
# жасанды огибающая (ерін қозғалысы, музыканы басу үшін)
random.seed(1); env = [0.0] * (int(TOTAL * FPS) + 1)
for x in out:
    for f in range(int(x['start'] * FPS), int(x['end'] * FPS)): env[f] = round(0.35 + 0.6 * abs(random.gauss(0, 0.6)) % 0.65, 2)
json.dump(env, open(f'{vsrc}/env.json', 'w'))
print(f'реплик {len(out)}, ≈{TOTAL/60:.1f} мин ({WPM:.0f} сөз/мин)')
