#!/usr/bin/env python3
"""Выравнивание одного диктора по паузам (RMS 10 мс, порог −38 дБ, пауза ≥0,18 с) + DP.
usage: align_narrator.py <episode_dir> <wav>
Читает <ep>/script.md (строки диктора = всё, кроме «>», «##», пустых, шапки до первой «## »),
пишет <ep>/src/sentences.ts и <ep>/audio/segments.json.
Реплика = абзац сценария = единица кадра (ShotDef.s = id).
"""
import sys, os, re, json, wave
import numpy as np

ep, wav = sys.argv[1], sys.argv[2]
FPS = 30

# --- сценарий ---
lines, chapters, cur = [], {}, None
t = open(f'{ep}/script.md', encoding='utf-8').read().split('\n')
i0 = next(k for k, l in enumerate(t) if l.startswith('## '))
for l in t[i0:]:
    s = l.strip()
    if s.startswith('## '): cur = s[3:].strip(); continue
    if not s or s.startswith('>'): continue
    lines.append({'text': s, 'chapter': cur}); cur = None
N = len(lines)
clean = lambda s: re.sub(r'[^\wё]', '', s.lower())
chars = np.array([max(4, len(clean(x['text']))) for x in lines], float)
nsent = np.array([len(re.findall(r'[.!?…]+(?=\s+\S)', x['text'])) for x in lines], float)

# --- аудио ---
w = wave.open(wav); sr = w.getframerate()
a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
hop = sr // 100; n = len(a) // hop
db = 20 * np.log10(np.sqrt(np.mean(a[:n * hop].reshape(n, hop) ** 2, 1)) + 1e-9)
T = n / 100

def pauses(thr, minp):
    sil = db < thr; out = []; k = 0
    while k < n:
        if sil[k]:
            j = k
            while j < n and sil[j]: j += 1
            if (j - k) / 100 >= minp: out.append((k / 100, j / 100))
            k = j
        else: k += 1
    nz = np.where(~sil)[0]
    return out, nz[0] / 100, (nz[-1] + 1) / 100

for thr in (-38, -35, -32):
    P, s0, s1 = pauses(thr, float(os.environ.get("MINP", "0.18")))
    P = [p for p in P if p[0] > s0 and p[1] < s1]
    if len(P) >= N - 1: break
M = len(P); ps = np.array([p[0] for p in P]); pe = np.array([p[1] for p in P]); pl = pe - ps
print(f'аудио {T:.2f} с, речь {s0:.2f}–{s1:.2f}, порог {thr} дБ, пауз {M}, реплик {N}')

# ожидаемая длительность реплики: символы * скорость + паузы между предложениями внутри
SP = 0.45
rate = ((s1 - s0) - pl.sum() * 0.0 - 0.55 * (N - 1) - SP * nsent.sum()) / chars.sum()
exp = chars * rate + SP * nsent
W, B = 6.0, 2.2  # штраф за отклонение длины / бонус за длинную паузу на границе

# слоговые «часы»: пики огибающей 300–2500 Гц ≈ гласные. Граница реплики k должна быть рядом
# с моментом, когда число слогов в звуке догоняет число гласных в тексте до конца реплики k.
try:
    from scipy.signal import butter, sosfiltfilt, find_peaks
    bb = sosfiltfilt(butter(4, [300, 2500], btype='band', fs=sr, output='sos'), a)
    h2 = sr // 200; n2 = len(bb) // h2
    env = np.convolve(np.sqrt(np.mean(bb[:n2 * h2].reshape(n2, h2) ** 2, 1)), np.ones(6) / 6, 'same')
    edb = 20 * np.log10(env + 1e-9)
    pk, _ = find_peaks(edb, distance=18, prominence=4, height=edb.max() - 35); tpk = pk / 200
    vow = np.array([len(re.findall('[аеёиоуыэюяәөүұі]', x['text'].lower())) for x in lines], float)
    cv = np.cumsum(vow) * len(tpk) / vow.sum()
    TEST = np.interp(cv, np.arange(1, len(tpk) + 1), tpk)
    if os.environ.get("NOANCHOR"): TEST = None
    SIG = 2.5; Q = 1.0
    print(f'слоговые часы: гласных {int(vow.sum())}, слогов в звуке {len(tpk)}')
except ImportError:
    TEST = None
def anchor(k, j): return 0.0 if TEST is None else Q * ((ps[j] - TEST[k]) / SIG) ** 2

INF = 1e18
dp = np.full((N, M), INF); bk = np.full((N, M), -1, int)
def cost(d, k): return W * ((d - exp[k]) / max(exp[k], 0.6)) ** 2
# реплика 0: s0 → ps[j]
for j in range(M): dp[0, j] = cost(ps[j] - s0, 0) - B * pl[j] + anchor(0, j)
for k in range(1, N - 1):
    mx = exp[k] * 3 + 4
    prev = dp[k - 1]
    for j in range(k, M):
        lo = np.searchsorted(pe, ps[j] - mx)          # i с pe[i] >= ps[j]-mx
        hi = j                                        # i < j
        if lo >= hi: continue
        ii = np.arange(lo, hi)
        v = prev[ii] + W * (((ps[j] - pe[ii]) - exp[k]) / max(exp[k], 0.6)) ** 2
        m = int(np.argmin(v))
        if v[m] < INF / 2: dp[k, j] = v[m] - B * pl[j] + anchor(k, j); bk[k, j] = ii[m]
# последняя реплика: pe[j] → s1
fin = np.array([dp[N - 2, j] + cost(s1 - pe[j], N - 1) for j in range(M)])
j = int(np.argmin(fin)); path = [j]
for k in range(N - 2, 0, -1): j = bk[k, j]; path.append(j)
path = path[::-1]
segs = []; st = s0
for j in path: segs.append((st, ps[j])); st = pe[j]
segs.append((st, s1))

# --- отчёт и выход ---
os.makedirs(f'{ep}/src', exist_ok=True); os.makedirs(f'{ep}/audio', exist_ok=True)
out = []; warn = 0
for k, (x, (a_, b_)) in enumerate(zip(lines, segs)):
    d = b_ - a_; r = d / exp[k]
    gap = (P[path[k]][1] - P[path[k]][0]) if k < N - 1 else 0
    flag = ' ⚠' if (r < 0.6 or r > 1.6) else ''
    warn += bool(flag)
    if flag: print(f'  {k+1:03d} {a_:7.2f}-{b_:7.2f} {d:5.2f}s ожид {exp[k]:5.2f} ×{r:4.2f}{flag} {x["text"][:60]}')
    out.append({'id': f'{k+1:03d}', 'voice': 'narrator', 'start': round(float(a_), 3), 'end': round(float(b_), 3),
                'chapter': x['chapter'], 'text': x['text']})
print(f'подозрительных реплик: {warn} из {N}')
json.dump(out, open(f'{ep}/audio/segments.json', 'w'), ensure_ascii=False, indent=1)
TOTAL = T
with open(f'{ep}/src/sentences.ts', 'w', encoding='utf-8') as f:
    f.write('// автогенерация tools/align_narrator.py — не править руками\n')
    f.write(f'export const FPS = {FPS};\nexport const TOTAL_SEC = {TOTAL:.3f};\nexport const TOTAL_FRAMES = {int(np.ceil(TOTAL * FPS))};\n')
    f.write("export type Sentence = {id: string; voice: string; start: number; end: number; chapter?: string | null; text: string};\n")
    f.write('export const sentences: Sentence[] = ' + json.dumps(out, ensure_ascii=False, indent=1) + ';\n')
print('ok →', f'{ep}/src/sentences.ts')
