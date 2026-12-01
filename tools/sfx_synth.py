#!/usr/bin/env python3
"""Синтез звуковых эффектов для мультсериала medanatom (Body Control).
Всё генерируется кодом (numpy) — звуков нет ни в одной базе Content ID.
Выход: video/public/sfx/med/<name>.wav (48 кГц, моно→стерео) + preview.mp3 со всеми звуками подряд.
Запуск: python3 tools/sfx_synth.py
"""
import os, subprocess
import numpy as np
import soundfile as sf

SR = 48000
OUT = os.path.join(os.path.dirname(__file__), '..', 'video', 'public', 'sfx', 'med')
rng = np.random.default_rng(7)

def t(d): return np.arange(int(SR * d)) / SR
def env(n, a=0.005, r=0.2, shape=4.0):
    e = np.ones(n); na = max(1, int(SR * a)); e[:na] = np.linspace(0, 1, na)
    nr = min(n - na, int(SR * r)); e[-nr:] *= np.linspace(1, 0, nr) ** (shape / 4) if nr > 0 else 1
    return e
from scipy.signal import lfilter
def lp(x, fc):   # однополюсный ФНЧ ×2 прохода
    a = np.exp(-2 * np.pi * fc / SR)
    return lfilter([1 - a], [1, -a], lfilter([1 - a], [1, -a], x))
def hp(x, fc): return x - lp(x, fc)
def bp(x, lo, hi): return lp(hp(x, lo), hi)
def norm(x, peak=0.9): m = np.max(np.abs(x)) or 1; return x / m * peak
def stereo(x, width=0.0):
    if width <= 0: return np.stack([x, x], 1)
    d = int(SR * 0.012 * width); r = np.concatenate([np.zeros(d), x[:-d]]) if d else x
    return np.stack([x, r], 1)

S = {}
# --- атмосферы (лупы 12 с; в миксе всегда тихо) ---
def blood_flow(d=12.0, bpm=72):
    n = int(SR * d); brown = np.cumsum(rng.standard_normal(n)); brown -= lp(brown, 5); brown = norm(brown)
    rush = lp(brown, 420)                                     # низкий шум потока
    beat = np.zeros(n); per = 60 / bpm
    for k in range(int(d / per) + 1):                         # пульсация потока в такт сердцу
        i0 = int(k * per * SR); w = np.exp(-np.arange(int(0.5 * SR)) / (0.12 * SR)); j = min(n, i0 + len(w)); beat[i0:j] += w[:j - i0]
    x = rush * (0.55 + 0.45 * lp(beat, 8) / max(1e-9, lp(beat, 8).max()))
    gurgle = bp(rng.standard_normal(n), 150, 600) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.37 * t(d)) ** 8)
    return norm(x + 0.15 * gurgle, 0.6)
S['amb_blood_flow'] = stereo(blood_flow(), 1)
def gut_amb(d=12.0):
    n = int(SR * d); x = lp(np.cumsum(rng.standard_normal(n)) * 0.02, 300); x -= lp(x, 3)
    bubbles = np.zeros(n)
    for _ in range(40):                                        # редкие «бульки» перистальтики
        i0 = rng.integers(0, n - SR); f0 = rng.uniform(120, 320); dd = rng.uniform(0.08, 0.25); tt = t(dd)
        b = np.sin(2 * np.pi * (f0 + 400 * tt) * tt) * np.exp(-tt / (dd / 3)); bubbles[i0:i0 + len(b)] += b * rng.uniform(0.3, 1)
    return norm(norm(x) * 0.6 + bubbles * 0.5, 0.6)
S['amb_gut'] = stereo(gut_amb(), 1)
def control_room(d=12.0):
    n = int(SR * d); hum = 0.4 * np.sin(2 * np.pi * 60 * t(d)) + 0.2 * np.sin(2 * np.pi * 120 * t(d))
    air = lp(rng.standard_normal(n), 900) * 0.5
    return norm(hum * 0.5 + norm(air) * 0.5, 0.5)
S['amb_control_room'] = stereo(control_room(), 1)

# --- точечные эффекты ---
def heartbeat():
    def thump(f0, d): tt = t(d); return np.sin(2 * np.pi * f0 * tt * (1 - 0.35 * tt / d)) * np.exp(-tt / (d / 5))
    x = np.zeros(int(SR * 0.9)); a = thump(55, 0.18); b = thump(48, 0.16)
    x[:len(a)] += a; x[int(0.28 * SR):int(0.28 * SR) + len(b)] += 0.75 * b
    return norm(lp(x, 200))
S['heartbeat'] = stereo(heartbeat())
def whoosh(d=0.9, up=True):
    n = int(SR * d); x = rng.standard_normal(n); e = np.sin(np.pi * np.linspace(0, 1, n)) ** 2
    fc = np.linspace(300, 3000, n) if up else np.linspace(3000, 300, n)
    y = np.zeros(n); s = 0.0
    for i in range(n): a = np.exp(-2 * np.pi * fc[i] / SR); s = (1 - a) * x[i] + a * s; y[i] = s
    return norm(y * e)
S['whoosh'] = stereo(whoosh(), 1); S['whoosh_down'] = stereo(whoosh(0.7, False), 1)
def snip():  # ножницы сахаразы: два металлических щелчка
    x = np.zeros(int(SR * 0.35))
    for k, at in enumerate([0.0, 0.11]):
        tt = t(0.06); c = (np.sin(2 * np.pi * 3400 * tt) + 0.6 * np.sin(2 * np.pi * 5200 * tt)) * np.exp(-tt / 0.008) + hp(rng.standard_normal(len(tt)), 2500) * np.exp(-tt / 0.004)
        i0 = int(at * SR); x[i0:i0 + len(c)] += c * (1 if k else 0.8)
    return norm(x)
S['snip'] = stereo(snip())
def pop(f0=600):  # «чпок» — молекула проходит дверь
    tt = t(0.12); return norm(np.sin(2 * np.pi * (f0 + 900 * np.exp(-tt / 0.02)) * tt) * np.exp(-tt / 0.03))
S['pop'] = stereo(pop()); S['pop_high'] = stereo(pop(900))
def door_slam():  # калиевый канал захлопывается
    tt = t(0.6); body = np.sin(2 * np.pi * 70 * tt) * np.exp(-tt / 0.08); click = hp(rng.standard_normal(len(tt)), 1500) * np.exp(-tt / 0.01)
    return norm(lp(body, 400) + 0.5 * click + 0.3 * lp(rng.standard_normal(len(tt)), 600) * np.exp(-tt / 0.15))
S['door_slam'] = stereo(door_slam())
def bell():  # кальций — тревожный колокол (неармонические партиалы)
    tt = t(2.2); x = sum(a * np.sin(2 * np.pi * 520 * r * tt) * np.exp(-tt / d) for r, a, d in [(1, 1, 0.9), (2.76, 0.5, 0.5), (5.4, 0.25, 0.3), (8.93, 0.12, 0.2)])
    return norm(x * env(len(tt), 0.002, 0.3))
S['bell_calcium'] = stereo(bell(), 0.5)
def keys_jingle():  # инсулин — звон ключей
    x = np.zeros(int(SR * 0.8))
    for _ in range(9):
        i0 = rng.integers(0, int(0.5 * SR)); tt = t(0.25); f0 = rng.uniform(2500, 6000)
        c = np.sin(2 * np.pi * f0 * tt) * np.exp(-tt / 0.04) + 0.5 * np.sin(2 * np.pi * f0 * 1.51 * tt) * np.exp(-tt / 0.03)
        x[i0:i0 + len(c)] += c * rng.uniform(0.4, 1)
    return norm(x)
S['keys_jingle'] = stereo(keys_jingle(), 1)
def sparkle():  # дофамин — искорки
    x = np.zeros(int(SR * 1.2))
    for k in range(14):
        i0 = int(k * 0.06 * SR); tt = t(0.3); f0 = 1800 * 2 ** (k / 12 * 1.5)
        x[i0:i0 + len(tt)] += np.sin(2 * np.pi * f0 * tt) * np.exp(-tt / 0.08) * (1 - k / 16)
    return norm(x)
S['sparkle'] = stereo(sparkle(), 1)
def beep(f0=1000, d=0.12, n=1, gap=0.18):  # монитор
    tt = t(d); b = np.sin(2 * np.pi * f0 * tt) * env(len(tt), 0.004, 0.03)
    x = np.zeros(int(SR * (n * gap + d)))
    for k in range(n): i0 = int(k * gap * SR); x[i0:i0 + len(b)] += b
    return norm(x, 0.7)
S['beep'] = stereo(beep()); S['beep_ok'] = stereo(beep(880, 0.15, 2, 0.2)); S['alarm'] = stereo(beep(1400, 0.16, 4, 0.25))
def tick():
    tt = t(0.03); return norm(hp(rng.standard_normal(len(tt)), 3000) * np.exp(-tt / 0.004) + np.sin(2 * np.pi * 2200 * tt) * np.exp(-tt / 0.006))
S['clock_tick'] = stereo(tick())
def splash():  # глюкоза падает в «стакан крови»
    tt = t(0.6); n = len(tt); noise = bp(rng.standard_normal(n), 400, 5000) * np.exp(-tt / 0.07)
    drop = np.sin(2 * np.pi * (300 + 1200 * np.exp(-tt / 0.03)) * tt) * np.exp(-tt / 0.05)
    return norm(noise + 0.8 * drop)
S['splash'] = stereo(splash(), 0.6)
def stomach_churn():
    tt = t(2.0); n = len(tt); x = lp(rng.standard_normal(n), 250) * (0.5 + 0.5 * np.sin(2 * np.pi * 1.3 * tt))
    gl = np.sin(2 * np.pi * (90 + 60 * np.sin(2 * np.pi * 3 * tt)) * tt) * 0.4
    return norm((x + gl) * env(n, 0.2, 0.6))
S['stomach_churn'] = stereo(stomach_churn(), 1)
def zip_up():  # GLUT4 всплывают на поверхность
    tt = t(0.45); f = 200 + 1600 * (tt / tt[-1]) ** 2
    return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(tt), 0.01, 0.12) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 40 * tt))))
S['rise_up'] = stereo(zip_up())
def stack():  # гликоген на полки
    x = np.zeros(int(SR * 0.6))
    for k in range(4):
        tt = t(0.08); c = lp(rng.standard_normal(len(tt)), 1800) * np.exp(-tt / 0.015) + np.sin(2 * np.pi * (330 + 60 * k) * tt) * np.exp(-tt / 0.03)
        i0 = int(k * 0.12 * SR); x[i0:i0 + len(c)] += c
    return norm(x)
S['stack'] = stereo(stack())
def dramatic_hit():  # удар на «Ozempic», «Next:»
    tt = t(1.6); sub = np.sin(2 * np.pi * 45 * tt * (1 - 0.3 * tt / 1.6)) * np.exp(-tt / 0.5)
    return norm(lp(sub + 0.4 * lp(rng.standard_normal(len(tt)), 300) * np.exp(-tt / 0.3), 300))
S['hit_low'] = stereo(dramatic_hit())

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    parts = []
    for k, v in S.items():
        sf.write(os.path.join(OUT, f'{k}.wav'), v.astype(np.float32), SR, subtype='PCM_16')
        seg = v[: int(SR * 4)] if k.startswith('amb_') else v
        parts += [seg, np.zeros((int(SR * 0.6), 2))]
        print(f'{k:18s} {len(v) / SR:5.2f} s')
    pv = os.path.join(OUT, 'preview.wav'); sf.write(pv, np.concatenate(parts).astype(np.float32), SR)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', pv, '-b:a', '192k', pv.replace('.wav', '.mp3')]); os.remove(pv)
    print('preview:', pv.replace('.wav', '.mp3'))
