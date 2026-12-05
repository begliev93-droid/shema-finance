#!/usr/bin/env python3
"""Сценарий сөздерін ASR сөздерімен (words.json: [{w,s,e}]) салыстыру.
Шығыс: әр абзацтың басы/соңы (sentences.ts) + айтылмаған/күмәнді сөздер есебі.
usage: asr_match.py <episode_dir> <words.json> <total_sec> [report.md]
"""
import sys, re, json, difflib
import numpy as np
ep, wj, TOTAL = sys.argv[1], sys.argv[2], float(sys.argv[3]); rep = sys.argv[4] if len(sys.argv) > 4 else None
norm = lambda s: re.sub(r'[^a-zа-яёәғқңөұүһі]', '', s.lower())
# абзацтар мен тараулар script.md-ден (tts_episode.py-мен бірдей)
t = open(f'{ep}/script.md', encoding='utf-8').read().split('\n'); i0 = next(k for k, l in enumerate(t) if l.startswith('## '))
paras, cur = [], None
for l in t[i0:]:
    s = l.strip()
    if s.startswith('## '): cur = s[3:].strip(); continue
    if not s or s.startswith('>'): continue
    paras.append({'text': s, 'chapter': cur}); cur = None
S = []  # (paragraph, original word, normalized)
for p, x in enumerate(paras):
    for w in re.sub(r'\[[^\]]*\]', '', x['text']).split():
        n = norm(w)
        if n: S.append((p, w, n))
A = [dict(a, n=norm(a['w'])) for a in json.load(open(wj))]; A = [a for a in A if a['n']]
N, M = len(S), len(A)
sim = lambda a, b: difflib.SequenceMatcher(None, a, b).ratio()
# жолақты Нидлман–Вунш: матч = 2*sim-1, бос = -0.4
G = -0.4; BAND = 120; NEG = -1e9
sc = np.full((N + 1, M + 1), NEG); bt = np.zeros((N + 1, M + 1), np.int8); sc[0, 0] = 0
for j in range(1, M + 1): sc[0, j] = G * j; bt[0, j] = 2
for i in range(1, N + 1):
    c = int(i * M / N); lo, hi = max(1, c - BAND), min(M, c + BAND)
    if lo <= 1: sc[i, 0] = G * i; bt[i, 0] = 1
    for j in range(lo, hi + 1):
        m = sc[i - 1, j - 1] + 2 * sim(S[i - 1][2], A[j - 1]['n']) - 1
        d = sc[i - 1, j] + G; r = sc[i, j - 1] + G
        k = int(np.argmax([m, d, r])); sc[i, j] = (m, d, r)[k]; bt[i, j] = k
i, j = N, M; pair = [None] * N; extra = []
while i > 0 or j > 0:
    k = bt[i, j]
    if i > 0 and j > 0 and k == 0: pair[i - 1] = j - 1; i -= 1; j -= 1
    elif i > 0 and (k == 1 or j == 0): i -= 1
    else: extra.append(j - 1); j -= 1
# әр сөздің ұқсастығы
ok = [pair[i] is not None and sim(S[i][2], A[pair[i]]['n']) >= 0.5 for i in range(N)]
out, lines = [], [f'# {ep.rstrip("/").split("/")[-1][:4]} — диктор дауысын сценариймен салыстыру (ASR)', '']
bad_total = 0
for p, x in enumerate(paras):
    idx = [i for i in range(N) if S[i][0] == p]
    m = [i for i in idx if ok[i]]
    st = A[pair[m[0]]]['s'] if m else None; en = A[pair[m[-1]]]['e'] if m else None
    # абзацтың бірінші/соңғы сөзі танылмаса — көршілес сөздерден шамалау
    if m and m[0] != idx[0]: st -= 0.35 * (m[0] - idx[0])
    if m and m[-1] != idx[-1]: en += 0.35 * (idx[-1] - m[-1])
    miss = [i for i in idx if not ok[i]]
    out.append({'id': f'{p+1:03d}', 'voice': 'narrator', 'start': st, 'end': en, 'chapter': x['chapter'], 'text': x['text'], 'cov': len(m) / len(idx)})
    if miss:
        bad_total += len(miss)
        heard = ' '.join(A[pair[i]]['w'] if pair[i] is not None else '∅' for i in miss)
        lines.append(f"- **{p+1:03d}** ({len(m)}/{len(idx)}): сценарий «{' '.join(S[i][1] for i in miss)}» → ASR «{heard}»")
# бос/қате уақыттарды толтыру, монотонды ету, шекараларды тыныштық ортасына қою
for k, o in enumerate(out):
    if o['start'] is None:
        o['start'] = out[k - 1]['end'] + 0.3 if k else 0.0; o['end'] = o['start'] + 1.0
for k in range(1, len(out)):
    if out[k]['start'] < out[k - 1]['end']: out[k]['start'] = out[k - 1]['end'] + 0.05
for o in out:
    o['start'] = round(max(0, o['start'] - 0.12), 3)
    # нақты сөз уақыттары: [символ орны, фраза басынан с]
    p = int(o['id']) - 1; pos = 0; wt = []
    for i in (i for i in range(N) if S[i][0] == p):
        c = o['text'].find(S[i][1], pos); c = pos if c < 0 else c; pos = c + len(S[i][1])
        if ok[i]: wt.append([c, round(max(0, A[pair[i]]['s'] - o['start']), 2)])
    o['wt'] = [x for k, x in enumerate(wt) if k == 0 or x[1] >= wt[k - 1][1]]; o['end'] = round(min(TOTAL, o['end'] + 0.15), 3); o.pop('cov')
for k in range(1, len(out)):
    if out[k]['start'] < out[k - 1]['end']: out[k - 1]['end'] = out[k]['start']
lines[1:1] = [f'Сценарий сөздері: {N}, танылды: {N - bad_total} ({100 * (N - bad_total) / N:.1f}%). Артық ASR-сөздер: {len(extra)}.', '',
              'Төмендегілер — ASR сенімсіз таныған немесе таппаған сөздер (көбі — модельдің жазу қатесі, тыңдап тексеру керек):', '']
body = '// автогенерация tools/asr_match.py (диктор дауысы, ASR сөз уақыттары) — не править руками\n'
body += f'export const FPS = 30;\nexport const TOTAL_SEC = {TOTAL:.3f};\nexport const TOTAL_FRAMES = {int(np.ceil(TOTAL * 30))};\n'
body += "export type Sentence = {id: string; voice: string; start: number; end: number; chapter?: string | null; text: string; wt?: [number, number][]};\n"
body += 'export const sentences: Sentence[] = ' + json.dumps(out, ensure_ascii=False, indent=1) + ';\n'
open(f'{ep}/src/sentences.ts', 'w', encoding='utf-8').write(body)
json.dump(out, open(f'{ep}/audio/segments.json', 'w'), ensure_ascii=False, indent=1)
if rep: open(rep, 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
print('\n'.join(lines[:4])); print(f'абзац: {len(out)}, соңғы соңы {out[-1]["end"]}')
