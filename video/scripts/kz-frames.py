# kz01 кадрларының тексеру уақыттары → scripts/kz-frames.json
import json, re
s = open('src/kz01/sentences.ts').read(); S = {x['id']: x for x in json.loads(s[s.index('= [') + 2:s.rindex(']') + 1])}
tot = int(re.search(r'TOTAL_FRAMES = (\d+)', s).group(1)) + 180
sh = []
for p in ['src/kz01/shotsA.tsx', 'src/kz01/shotsB.tsx']:
    for m in re.finditer(r"\{s: '(\d{3})'(?:, w: '([^']+)')?", open(p).read()): sh.append((m.group(1), m.group(2)))
st = []
for i, (sid, w) in enumerate(sh):
    se = S[sid]; t = 0
    if w: k = se['text'].lower().find(w.lower()); t = k / len(se['text']) * (se['end'] - se['start'])
    st.append(0 if i == 0 else round((se['start'] + t) * 30))
fr = [round(a + ((st[i + 1] if i + 1 < len(st) else tot) - a) * 0.72) for i, a in enumerate(st)]
json.dump(fr, open('scripts/kz-frames.json', 'w')); print(len(fr), fr[:8])
