#!/usr/bin/env python3
"""mkscript.py <batch.txt>: топтаманың мәтінінен shorts/<slug>/script.json + voice_plain.txt. Пішімі: '# slug дауыс [жылдамдық]', әр жол — бір реплика (соңында |0.9 — үзіліс, сек)"""
import sys, json, os
cur = None; D = {}
for r in open(sys.argv[1]):
    r = r.strip()
    if not r: continue
    if r[0] == '#': a = r[1:].split(); cur = D[a[0]] = dict(voice=a[1], speed=float(a[2]) if len(a) > 2 else .93, lead=.2, tail=.9, lines=[]); continue
    t, _, g = r.partition('|'); n = len(cur['lines']); cur['lines'].append(dict(id=f's{n:02d}', text=t.strip(), speed=cur['speed'], gap=float(g or .5), p=n))
for s, d in D.items():
    os.makedirs(f'shorts/{s}', exist_ok=True); json.dump(d, open(f'shorts/{s}/script.json', 'w'), indent=1); open(f'shorts/{s}/voice_plain.txt', 'w').write('\n\n'.join(l['text'] for l in d['lines']) + '\n'); print(s, d['voice'], sum(len(l['text'].split()) for l in d['lines']), 'сөз')
