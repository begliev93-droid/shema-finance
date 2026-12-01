#!/usr/bin/env python3
"""Выравнивание озвучки по предложениям для medanatom (без распознавания речи).
Паузы: RMS каждые 10 мс, порог −38 дБ от пика, пауза ≥ 0,18 с.
DP раскладывает границы предложений по паузам: длина предложения ∝ числу символов,
длинная пауза поощряется, граница абзаца требует более длинной паузы.
usage: align_med.py <narrator.txt> <voice.(mp3|wav)> <out_sentences.ts> [lead_sec]
"""
import sys, re, json, subprocess
import numpy as np, soundfile as sf

txt, voice, out = sys.argv[1:4]
LEAD = float(sys.argv[4]) if len(sys.argv) > 4 else 0.0   # тишина, добавляемая перед голосом в видео
FPS = 30

paras = [p.strip() for p in open(txt, encoding='utf-8').read().split('\n\n') if p.strip()]
S = []
for pi, p in enumerate(paras):
    parts = [x.strip() for x in re.split(r'(?<=[.!?…])\s+(?=[A-Z"“(])', p) if x.strip()]
    for k, x in enumerate(parts): S.append({'text': x, 'para': pi, 'paraEnd': k == len(parts) - 1})
N = len(S)
chars = np.array([max(6, len(re.sub(r'[^A-Za-z0-9]', '', s['text']))) for s in S], float)

wav = '/tmp/_align16.wav'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', voice, '-ac', '1', '-ar', '16000', wav], check=True)
a, sr = sf.read(wav); hop = sr // 100; n = len(a) // hop
db = 20 * np.log10(np.sqrt(np.mean(a[:n * hop].reshape(n, hop) ** 2, 1)) + 1e-9); db -= db.max()
sil = db < -38
P = []; k = 0
while k < n:
    if sil[k]:
        j = k
        while j < n and sil[j]: j += 1
        if (j - k) >= 18: P.append((k / 100, j / 100))
        k = j
    else: k += 1
# начало и конец речи
voiced = np.where(~sil)[0]; t0, t1 = voiced[0] / 100, (voiced[-1] + 1) / 100
P = [p for p in P if p[0] > t0 + 0.2 and p[1] < t1 - 0.2]
M = len(P)
speech = (t1 - t0) - sum(e - s for s, e in P)
rate = speech / chars.sum()                     # сек речи на символ

# DP: dp[i][m] — предложения 0..i закончились паузой m
INF = 1e18
dp = np.full((N, M), INF); bk = np.full((N, M), -1, int)
def seg_cost(i, start, end, pause_len):
    exp = chars[i] * rate; d = end - start
    c = ((d - exp) / max(0.6, exp)) ** 2 * 4          # отклонение длины
    c -= 1.2 * np.log1p(pause_len / 0.18)              # длинные паузы — хорошие границы
    if S[i]['paraEnd'] and pause_len < 0.45: c += 2.0  # конец абзаца без паузы — штраф
    return c
for m in range(M):
    dp[0][m] = seg_cost(0, t0, P[m][0], P[m][1] - P[m][0])
for i in range(1, N - 1):
    for m in range(i, M):
        best, arg = INF, -1
        for q in range(i - 1, m):
            if dp[i - 1][q] >= INF: continue
            exp = chars[i] * rate; d = P[m][0] - P[q][1]
            if d > exp * 3 + 3: continue
            v = dp[i - 1][q] + seg_cost(i, P[q][1], P[m][0], P[m][1] - P[m][0])
            if v < best: best, arg = v, q
        dp[i][m], bk[i][m] = best, arg
# последнее предложение заканчивается в t1
best, mm = INF, -1
for m in range(N - 2, M):
    if dp[N - 2][m] >= INF: continue
    exp = chars[N - 1] * rate; v = dp[N - 2][m] + ((t1 - P[m][1] - exp) / max(0.6, exp)) ** 2 * 4
    if v < best: best, mm = v, m
ends = [None] * (N - 1); m = mm
for i in range(N - 2, -1, -1): ends[i] = m; m = bk[i][m]
res = []; st = t0
for i in range(N):
    en = P[ends[i]][0] if i < N - 1 else t1
    res.append({'id': i, 'para': S[i]['para'], 'text': S[i]['text'], 'start': round(st + LEAD, 3), 'end': round(en + LEAD, 3)})
    if i < N - 1: st = P[ends[i]][1]
with open(out, 'w', encoding='utf-8') as f:
    f.write('// сгенерировано tools/align_med.py — тайминги предложений озвучки (секунды, с учётом LEAD)\n')
    f.write(f'export const LEAD = {LEAD};\nexport const VOICE_END = {round(t1 + LEAD, 3)};\nexport const FPS = {FPS};\n')
    f.write('export type Sent = {id: number; para: number; text: string; start: number; end: number};\n')
    f.write('export const SENTENCES: Sent[] = ' + json.dumps(res, ensure_ascii=False, indent=1) + ';\n')
print(f'sentences {N}, pauses {M}, speech {speech:.1f}s, rate {1/rate:.1f} chars/s, voice {t0:.2f}–{t1:.2f}s')
json.dump(res, open(out.replace('.ts', '.json'), 'w'), ensure_ascii=False, indent=1)
