#!/usr/bin/env python3
"""segments.json (сөз уақыттары wt бар) → YouTube-қа арналған .srt. Мәтін — сценарийдің өзі.
usage: make_srt.py <segments.json> <out.srt> [max_chars=42]"""
import sys, json, re
seg = json.load(open(sys.argv[1])); MX = int(sys.argv[3]) if len(sys.argv) > 3 else 42
def ct(s, k):  # символ орны → абсолют секунд (lib/Episode charTime сияқты)
    d = s['end'] - s['start']; p = [[0, 0]] + (s.get('wt') or []) + [[len(s['text']), d]]
    for i in range(1, len(p)):
        if k <= p[i][0]:
            a, ta = p[i - 1]; b, tb = p[i]
            return s['start'] + (ta if b == a else ta + (k - a) / (b - a) * (tb - ta))
    return s['end']
ts = lambda t: f'{int(t // 3600):02d}:{int(t % 3600 // 60):02d}:{int(t % 60):02d},{int(round(t % 1 * 1000)) % 1000:03d}'
cues = []
for s in seg:
    text = re.sub(r'\s*\[[^\]]*\]', '', s['text'])
    words = [(m.start(), m.group()) for m in re.finditer(r'\S+', text)]
    L = lambda c: len(' '.join(x[1] for x in c))
    ph, cur = [], []  # 1) сөйлем/тармақ бойынша
    for w in words:
        cur.append(w)
        if re.search(r'[.!?…:;]»?$', w[1]): ph.append(cur); cur = []
    if cur: ph.append(cur)
    ch = []  # 2) ұзынын тең бөлікке бөлу, қысқаларын біріктіру
    for c in ph:
        n = -(-L(c) // MX)
        if n <= 1:
            if ch and L(ch[-1] + c) <= MX: ch[-1] = ch[-1] + c
            else: ch.append(c)
            continue
        tgt = L(c) / n; part = []
        for w in c:
            if part and L(part + [w]) > tgt * 1.15 and len(ch) >= 0: ch.append(part); part = []
            part.append(w)
        if part and ch and L(part) < 12 and L(ch[-1] + part) <= MX + 12: ch[-1] = ch[-1] + part
        elif part: ch.append(part)
    # ұзын екі бөлікті бір жолға сыйса біріктірмейміз — оқуға оңай
    for i, c in enumerate(ch):
        st = ct(s, c[0][0]); en = ct(s, ch[i + 1][0][0]) if i + 1 < len(ch) else s['end']
        cues.append([st, en, ' '.join(x[1] for x in c)])
for i in range(len(cues) - 1):  # үзіліс ұзын болса субтитр ерте жоғалады, қабаттаспайды
    cues[i][1] = min(cues[i + 1][0], max(cues[i][1], cues[i][0] + 1.0))
with open(sys.argv[2], 'w', encoding='utf-8') as f:
    for i, (a, b, t) in enumerate(cues, 1): f.write(f'{i}\n{ts(a)} --> {ts(b)}\n{t}\n\n')
print(len(cues), 'субтитр')
