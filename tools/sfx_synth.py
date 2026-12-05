#!/usr/bin/env python3
"""«ЕГЕР?» дыбыс кітапханасы: барлық фон мен эффектілер кодпен синтезделеді (Content ID жоқ, 100% өзіміздікі).
usage: sfx_synth.py <out_dir> [kz02]   (kz02 — тек жаңа дыбыстар) → <out_dir>/<name>.mp3 (44.1 кГц, моно)"""
import sys, os, subprocess, wave
import numpy as np
OUT = sys.argv[1]; SR = 44100; rng = np.random.default_rng(7)
os.makedirs(OUT, exist_ok=True)
T = lambda s: np.arange(int(SR * s)) / SR
noise = lambda s: rng.standard_normal(int(SR * s))

def lp(x, fc):  # бір полюсті төменгі жиілік сүзгісі (fc — сан немесе массив)
    fc = np.broadcast_to(np.asarray(fc, float), x.shape); a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); s = 0.0
    for i in range(len(x)): s = (1 - a[i]) * x[i] + a[i] * s; y[i] = s
    return y
def lpf(x, fc, n=2):
    for _ in range(n): x = lp_fast(x, fc)
    return x
def lp_fast(x, fc):  # тұрақты fc үшін жылдам нұсқа (FFT)
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 / np.sqrt(1 + (f / fc) ** 2); return np.fft.irfft(X, len(x))
def bp(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[(f < lo) | (f > hi)] *= 0.0; return np.fft.irfft(X, len(x))
def env(n, a, d, sus=0.0, curve=4):  # атака/спад
    t = np.arange(n) / SR; e = np.minimum(1, t / max(a, 1e-4)); e *= np.where(t > a, np.exp(-(t - a) * curve / max(d, 1e-4)), 1); return e
def smooth_rand(s, rate, lo=0.0, hi=1.0):  # баяу өзгеретін кездейсоқ қисық
    k = int(s * rate) + 3; pts = rng.uniform(lo, hi, k); xs = np.linspace(0, s, k); return np.interp(T(s), xs, pts)
def norm(x, peak=0.9): m = np.max(np.abs(x)) or 1; return x / m * peak
def fade(x, a=0.05, b=0.2):
    n = len(x); ea = min(n, int(SR * a)); eb = min(n, int(SR * b)); x = x.copy(); x[:ea] *= np.linspace(0, 1, ea); x[n - eb:] *= np.linspace(1, 0, eb); return x
def save(name, x, peak=0.9, loop=False):
    x = norm(x, peak)
    if loop:  # циклдік фон: соңы мен басы біркелкі қосылады
        c = int(SR * 1.0); x[:c] = x[:c] * np.linspace(0, 1, c) + x[-c:] * np.linspace(1, 0, c); x = x[:-c]
    else: x = fade(x, 0.003, 0.05)
    tmp = f'{OUT}/{name}.wav'; w = wave.open(tmp, 'w'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes()); w.close()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-b:a', '128k', f'{OUT}/{name}.mp3'], check=True); os.remove(tmp); print(name)

AMB = 150  # фондардың ұзындығы, сек

# ---------- ФОНДАР ----------
def wind():
    x = noise(AMB); g = smooth_rand(AMB, 0.4, 0.15, 1.0) ** 2
    lo = lpf(x, 400) * g; whist = bp(noise(AMB), 700, 1400) * smooth_rand(AMB, 0.6, 0, 1) ** 4 * 0.5
    return lo + whist
def rain():
    x = bp(noise(AMB), 800, 9000) * 0.35 + lpf(noise(AMB), 300) * 0.5
    drops = np.zeros(int(SR * AMB)); idx = rng.integers(0, len(drops) - 2000, int(AMB * 90))
    for i in idx: drops[i:i + 400] += rng.uniform(0.2, 1) * np.exp(-np.arange(400) / 60) * np.sin(np.arange(400) * rng.uniform(0.3, 0.8))
    return x + drops * 0.6
def water():  # краннан/арықтан аққан су: бұлдырлаған көпіршіктер
    base = bp(noise(AMB), 300, 4000) * 0.3; b = np.zeros(int(SR * AMB))
    for i in rng.integers(0, len(b) - 3000, int(AMB * 140)):
        n = rng.integers(600, 2500); f0 = rng.uniform(400, 1500); t = np.arange(n) / SR
        b[i:i + n] += np.sin(2 * np.pi * f0 * t * (1 + t * 6)) * np.exp(-t * rng.uniform(30, 80)) * rng.uniform(0.2, 1)
    return base + b * 0.5
def room_night():  # түнгі бөлме: тоңазытқыш гуілі + әлсіз шу
    t = T(AMB); hum = 0.5 * np.sin(2 * np.pi * 50 * t) + 0.25 * np.sin(2 * np.pi * 100 * t) + 0.1 * np.sin(2 * np.pi * 150 * t)
    return hum * smooth_rand(AMB, 0.05, 0.6, 1) * 0.25 + lpf(noise(AMB), 250) * 0.6
def city():  # көше: төмен гуіл + өтіп бара жатқан көліктер + алыстағы сигнал
    x = lpf(noise(AMB), 180) * 0.8 + bp(noise(AMB), 200, 2000) * 0.06; t = T(AMB)
    for c in rng.uniform(0, AMB - 8, 22):
        d = rng.uniform(3, 6); m = (t > c) & (t < c + d); tt = (t[m] - c) / d
        x[m] += bp(rng.standard_normal(m.sum()), 80, 1200) * np.sin(np.pi * tt) ** 2 * rng.uniform(0.4, 1.0)
    for c in rng.uniform(5, AMB - 2, 4):
        m = (t > c) & (t < c + 0.35); x[m] += 0.15 * np.sign(np.sin(2 * np.pi * 420 * t[m])) * np.exp(-(t[m] - c) * 4)
    return x
def birds():
    x = lpf(noise(AMB), 300) * 0.15; t = T(AMB)
    for c in rng.uniform(0, AMB - 1, int(AMB * 1.2)):
        n = int(SR * rng.uniform(0.06, 0.18)); tt = np.arange(n) / SR; f = rng.uniform(2500, 5000)
        ch = np.sin(2 * np.pi * (f * tt + rng.uniform(-3000, 3000) * tt ** 2)) * np.sin(np.pi * tt / tt[-1]) * rng.uniform(0.1, 0.5)
        i = int(c * SR); x[i:i + n] += ch
    return x
def crowd():  # халық күбірі: көп «буын» тәрізді сүзілген шу
    x = np.zeros(int(SR * AMB)); t = T(AMB)
    for v in range(14):
        syl = (np.sin(2 * np.pi * rng.uniform(3, 5.5) * t + rng.uniform(0, 6)) > rng.uniform(-0.2, 0.4)).astype(float)
        syl = lpf(syl, 18, 1) * smooth_rand(AMB, 0.3, 0.2, 1)
        f1 = rng.uniform(350, 800); x += bp(rng.standard_normal(len(t)), f1, f1 * 2.6) * syl
    return x + lpf(noise(AMB), 200) * 0.3
def shop():  # дүкен: тоңазытқыш витринасы + әлсіз дабыр
    return room_night() * 0.7 + crowd() * 0.25
def bank_hall():  # банк залы: кондиционер + жаңғырық + алыстағы дауыстар
    return bp(noise(AMB), 100, 900) * 0.5 + crowd() * 0.18
def construction():
    x = lpf(noise(AMB), 200) * 0.4 + wind() * 0.5; t = T(AMB)
    return x
def garage():
    t = T(AMB); hum = np.sin(2 * np.pi * 60 * t) * 0.15
    x = hum + lpf(noise(AMB), 300) * 0.5
    for c in rng.uniform(0, AMB - 1, 20):  # кілттердің сыңғыры
        n = int(SR * 0.6); tt = np.arange(n) / SR; i = int(c * SR)
        x[i:i + n] += sum(np.sin(2 * np.pi * f * tt) for f in rng.uniform(2000, 6000, 4)) * np.exp(-tt * 9) * 0.06
    return x
def tv_room():  # апаның бөлмесі: сағат тықылы + теледидардың күңгірт дауысы
    t = T(AMB); x = lpf(noise(AMB), 200) * 0.3
    for k in range(int(AMB)):  # сағат: секунд сайын
        i = int(k * SR); n = 900; x[i:i + n] += np.sin(2 * np.pi * 2500 * np.arange(n) / SR) * np.exp(-np.arange(n) / 90) * (0.35 if k % 2 else 0.25)
    tvv = bp(rng.standard_normal(len(t)), 300, 1800) * lpf((np.sin(2 * np.pi * 4 * t) > 0).astype(float), 12, 1) * 0.12
    return x + tvv
def studio_pad():  # Егербек студиясы: жұмсақ электрон фон
    t = T(AMB); x = sum(np.sin(2 * np.pi * f * t + np.sin(2 * np.pi * 0.07 * t) * 2) for f in [110, 164.8, 220]) * 0.2
    return x * smooth_rand(AMB, 0.05, 0.6, 1) + lpf(noise(AMB), 400) * 0.05
def history():  # тарих: шөл желі + алыстағы барабан
    x = wind() * 0.6; t = T(AMB)
    for k in np.arange(0, AMB - 1, 2.4):
        i = int(k * SR); n = int(SR * 0.5); tt = np.arange(n) / SR; x[i:i + n] += np.sin(2 * np.pi * 70 * tt * (1 - tt * 0.4)) * np.exp(-tt * 9) * 0.6
    return x

# ---------- ЭФФЕКТІЛЕР ----------
def whoosh(dur=0.7, up=True):
    t = T(dur); x = noise(dur); fc = np.interp(t, [0, dur * 0.6, dur], [300, 3500, 600] if up else [3000, 600, 200])
    return lp(x, fc) * np.sin(np.pi * t / dur) ** 2
def pop():
    t = T(0.12); return np.sin(2 * np.pi * (600 + 900 * np.exp(-t * 40)) * t) * np.exp(-t * 35)
def ding():
    t = T(1.6); return sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, a, d in [(1320, 1, 3), (2640, 0.4, 5), (3960, 0.2, 7), (1980, 0.3, 4)])
def chime():  # хабарлама: екі нота
    t = T(0.9); a = np.sin(2 * np.pi * 988 * t) * np.exp(-t * 6); b = np.zeros_like(t); k = int(SR * 0.13); b[k:] = np.sin(2 * np.pi * 1319 * t[:-k]) * np.exp(-t[:-k] * 5)
    return a + b
def vibrate():
    t = T(1.4); g = ((t % 0.5) < 0.35).astype(float); return np.sin(2 * np.pi * 150 * t) * (0.6 + 0.4 * np.sin(2 * np.pi * 37 * t)) * lpf(g, 30, 1) + lpf(noise(1.4), 400) * 0.1 * g
def coin():
    out = np.zeros(int(SR * 0.9))
    for k in range(3):
        t = T(0.5); c = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * rng.uniform(8, 14)) for f in [4100, 5650, 7200, 8800]) * rng.uniform(0.5, 1)
        i = int(SR * k * 0.09); out[i:i + len(c)] += c
    return out
def coins_pour():
    out = np.zeros(int(SR * 1.8))
    for c in rng.uniform(0, 1.3, 26):
        t = T(0.3); s = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * 18) for f in rng.uniform(3500, 9000, 3)) * rng.uniform(0.2, 1); i = int(c * SR); out[i:i + len(s)] += s
    return out
def stamp():
    t = T(0.45); return np.sin(2 * np.pi * 85 * t) * np.exp(-t * 14) + lpf(noise(0.45), 1500) * np.exp(-t * 40) * 0.8
def thud():  # ауыр «бум» (драма)
    t = T(2.2); return np.sin(2 * np.pi * (48 + 40 * np.exp(-t * 6)) * t) * np.exp(-t * 2.2) + lpf(noise(2.2), 200) * np.exp(-t * 5) * 0.4
def riser(dur=2.0):
    t = T(dur); f = 200 * (1 + 6 * (t / dur) ** 2); return (lp(noise(dur), f * 3) * 0.5 + np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3) * (t / dur) ** 2
def tick():
    t = T(0.06); return np.sin(2 * np.pi * 3000 * t) * np.exp(-t * 120)
def clock(dur=6):
    out = np.zeros(int(SR * dur))
    for k in range(int(dur * 2)): s = tick() * (1 if k % 2 else 0.6); i = int(k * 0.5 * SR); out[i:i + len(s)] += s
    return out
def heartbeat(dur=4):
    out = np.zeros(int(SR * dur))
    for k in np.arange(0, dur - 0.5, 0.85):
        for o, a in [(0, 1), (0.22, 0.7)]: t = T(0.25); s = np.sin(2 * np.pi * 55 * t) * np.exp(-t * 18) * a; i = int((k + o) * SR); out[i:i + len(s)] += s
    return out
def typing(dur=3):
    out = np.zeros(int(SR * dur))
    for c in np.cumsum(rng.uniform(0.06, 0.22, int(dur * 9))):
        if c > dur - 0.1: break
        t = T(0.04); s = bp(noise(0.04), 1500, 6000) * np.exp(-t * 150) * rng.uniform(0.4, 1); i = int(c * SR); out[i:i + len(s)] += s
    return out
def footsteps(dur=3):
    out = np.zeros(int(SR * dur))
    for k in np.arange(0.1, dur - 0.3, 0.52):
        t = T(0.2); s = lpf(noise(0.2), 700) * np.exp(-t * 30) + np.sin(2 * np.pi * 90 * t) * np.exp(-t * 25) * 0.5; i = int(k * SR); out[i:i + len(s)] += s * rng.uniform(0.7, 1)
    return out
def paper():
    t = T(0.8); return bp(noise(0.8), 1500, 9000) * (smooth_rand(0.8, 40, 0, 1) ** 3) * np.sin(np.pi * t / 0.8)
def buzz_error():
    t = T(0.6); return np.sign(np.sin(2 * np.pi * 120 * t)) * 0.5 * ((t % 0.3) < 0.22)
def door_lock():
    t = T(0.5); a = lpf(noise(0.5), 3000) * np.exp(-t * 50); b = np.zeros_like(t); k = int(SR * 0.15); b[k:] = np.sin(2 * np.pi * 700 * t[:-k]) * np.exp(-t[:-k] * 30)
    return a + b
def engine_fail():  # көлік тұншығады: тарсыл + сыбыр
    t = T(3); x = np.zeros_like(t)
    for c in [0, 0.3, 0.55, 0.9, 1.4, 2.0]: m = (t > c); x[m] += lpf(rng.standard_normal(m.sum()), 400) * np.exp(-(t[m] - c) * 12)
    return x + bp(noise(3), 2000, 7000) * np.exp(-((t - 2.3) ** 2) * 6) * 0.4
def cash_register():
    return np.concatenate([door_lock() * 0.6, ding()])
def crane_stop():  # металл гүрсіл
    t = T(2.5); return sum(np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, d in [(180, 2), (433, 3), (911, 5), (1560, 6)]) + lpf(noise(2.5), 800) * np.exp(-t * 10)
def tension(dur=8):  # драмалық төмен тон
    t = T(dur); return (np.sin(2 * np.pi * 55 * t) + 0.5 * np.sin(2 * np.pi * 58 * t)) * np.sin(np.pi * t / dur) ** 2
def glitch():
    t = T(0.5); return np.sign(np.sin(2 * np.pi * rng.uniform(80, 900) * t)) * ((t * 40).astype(int) % 2) * np.exp(-t * 5)
def bubble_pop():
    t = T(0.15); return np.sin(2 * np.pi * (300 + 1500 * t) * t) * np.exp(-t * 30)
def tea_pour():
    t = T(3); return water()[:len(t)] * np.sin(np.pi * t / 3) ** 0.5

# ---------- kz02: жаңа дыбыстар ----------
def car_pass(dur=2.6):  # көлік өтіп кетеді: доплер + мотор
    t = T(dur); a = np.exp(-((t - dur / 2) / (dur / 5)) ** 2); f0 = np.where(t < dur / 2, 95, 75)
    eng = np.sin(2 * np.pi * np.cumsum(f0 * (1 + 0.04 * np.sin(2 * np.pi * 7 * t))) / SR) + 0.5 * np.sin(4 * np.pi * np.cumsum(f0) / SR)
    return (lpf(noise(dur), np.interp(t, [0, dur / 2, dur], [500, 1800, 400]).mean(), 2) * 1.6 + eng * 0.5) * a
def horn():
    t = T(0.55); sq = lambda f: np.tanh(4 * np.sin(2 * np.pi * f * t)); return lpf(sq(400) + sq(500), 2500, 1) * env(len(t), 0.01, 0.6, curve=1.5) * (t < 0.5)
def bike_bell():
    out = np.zeros(int(SR * 1.2))
    for k in (0, 0.18):
        t = T(1.0); r = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, a, d in [(2650, 1, 5), (3980, 0.5, 7), (5300, 0.3, 9)]); i = int(k * SR); out[i:i + len(r)] += r
    return out
def doorbell():
    t = T(1.6); a = np.sin(2 * np.pi * 659 * t) * np.exp(-t * 2.5); b = np.zeros_like(t); k = int(SR * 0.45); b[k:] = np.sin(2 * np.pi * 523 * t[:-k]) * np.exp(-t[:-k] * 2.5)
    return a + b + 0.2 * (np.sin(2 * np.pi * 1318 * t) * np.exp(-t * 4))
def fridge_open():
    t = T(1.6); pop_ = lpf(noise(1.6), 300) * np.exp(-t * 25) * 3; hum = (np.sin(2 * np.pi * 100 * t) + 0.4 * np.sin(2 * np.pi * 200 * t)) * 0.15 * np.minimum(1, t * 4); return pop_ + hum
def coffee_machine(dur=3.5):
    t = T(dur); grind = bp(noise(dur), 300, 3000) * (0.6 + 0.4 * np.sin(2 * np.pi * 31 * t)) * (t < 1.6)
    hiss = bp(noise(dur), 2500, 9000) * np.clip((t - 1.8) * 3, 0, 1) * 0.5; return grind + hiss
def drill(dur=2.5):
    t = T(dur); f = 2200 + 300 * smooth_rand(dur, 4); return (np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * np.sin(4 * np.pi * np.cumsum(f) / SR)) * env(len(t), 0.05, dur, curve=0.3) * 0.6 + bp(noise(dur), 3000, 8000) * 0.1
def sizzle(dur=3):
    t = T(dur); x = bp(noise(dur), 2500, 10000) * (0.5 + 0.5 * smooth_rand(dur, 12)); cr = np.zeros_like(t)
    for k in rng.uniform(0, dur, 40): i = int(k * SR); n = int(SR * 0.01); cr[i:i + n] += rng.uniform(-1, 1) * np.exp(-np.arange(min(n, len(cr) - i)) / 60)
    return x * 0.6 + cr * 0.8
def cheer(dur=3.5):
    t = T(dur); c = crowd_burst(dur) ; cl = np.zeros_like(t)
    for k in rng.uniform(0, dur, 160): i = int(k * SR); n = int(SR * 0.03); seg = bp(noise(0.03), 800, 6000)[:max(0, min(n, len(cl) - i))] * np.exp(-np.arange(max(0, min(n, len(cl) - i))) / 300); cl[i:i + len(seg)] += seg * rng.uniform(0.3, 1)
    return c * np.sin(np.pi * t / dur) + cl * 0.8 * np.sin(np.pi * t / dur) ** 0.5
def crowd_burst(dur):
    return sum(bp(noise(dur), lo, lo * 1.6) * smooth_rand(dur, 6, 0.2, 1) for lo in (300, 500, 800, 1200))
def amb_cafe():  # кафе: күбір + ыдыс сыңғыры
    t = T(AMB); x = sum(bp(noise(AMB), lo, lo * 1.5) * smooth_rand(AMB, 1.5, 0.3, 1) for lo in (250, 450, 800)) * 0.4
    for k in rng.uniform(0, AMB, 120):
        i = int(k * SR); tt = T(0.4); c = sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt * 12) for f in rng.uniform(2500, 6000, 3)) * 0.25; x[i:i + len(c)] += c[:len(x) - i]
    return x
def amb_office():  # кеңсе: кондиционер + пернетақта
    x = lpf(noise(AMB), 250) * 0.5
    for k in rng.uniform(0, AMB, 900):
        i = int(k * SR); n = int(SR * 0.02); x[i:i + n] += bp(noise(0.02), 1500, 5000)[:len(x[i:i + n])] * np.exp(-np.arange(len(x[i:i + n])) / 150) * 0.5
    return x
def amb_party():  # той: қарапайым домбыра тәрізді әуен + бас (синтез, өзіміздікі)
    bpm = 118; beat = 60 / bpm; x = np.zeros(int(SR * AMB)); notes = [220, 247, 262, 294, 330, 294, 262, 247]
    def pluck(f, d=0.35):
        n = int(SR * d); p = int(SR / f); buf = rng.uniform(-1, 1, p); out = np.empty(n)
        for i in range(n): out[i] = buf[i % p]; buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * 0.996
        return out
    cache = {f: pluck(f) for f in set(notes + [110, 147])}
    k = 0; tt = 0.0
    while tt < AMB - 1:
        i = int(tt * SR); n = cache[notes[k % 8]]; x[i:i + len(n)] += n[:len(x) - i] * 0.5
        if k % 2 == 0: b = cache[110 if (k // 8) % 2 == 0 else 147]; x[i:i + len(b)] += b[:len(x) - i] * 0.6
        if k % 4 == 0: j = int(SR * 0.12); tb = T(0.12); x[i:i + j] += (np.sin(2 * np.pi * 60 * tb) * np.exp(-tb * 30))[:len(x) - i] * 0.9
        k += 1; tt += beat / 2
    return x + crowd_burst(AMB) * 0.08
NEW = [('car_pass', car_pass), ('horn', horn), ('bike_bell', bike_bell), ('doorbell', doorbell), ('fridge_open', fridge_open), ('coffee_machine', coffee_machine),
       ('drill', drill), ('sizzle', sizzle), ('cheer', cheer)]
NEW_AMB = [('amb_cafe', amb_cafe), ('amb_office', amb_office), ('amb_party', amb_party)]

if __name__ == '__main__' and len(sys.argv) > 2 and sys.argv[2] == 'kz02':
    for n, f in NEW: save(n, f())
    for n, f in NEW_AMB: save(n, f(), 0.8, loop=True)
    sys.exit()
if __name__ == '__main__':
    for n, f in [('amb_wind', wind), ('amb_rain', rain), ('amb_water', water), ('amb_room_night', room_night), ('amb_city', city), ('amb_birds', birds),
                 ('amb_crowd', crowd), ('amb_shop', shop), ('amb_bank', bank_hall), ('amb_construction', construction), ('amb_garage', garage),
                 ('amb_tv_room', tv_room), ('amb_studio', studio_pad), ('amb_history', history)]:
        save(n, f(), 0.8, loop=True)
    for n, f in [('whoosh', lambda: whoosh(0.7)), ('whoosh_down', lambda: whoosh(0.6, False)), ('pop', pop), ('ding', ding), ('chime', chime), ('vibrate', vibrate),
                 ('coin', coin), ('coins_pour', coins_pour), ('stamp', stamp), ('thud', thud), ('riser', riser), ('tick', tick), ('clock', clock), ('heartbeat', heartbeat),
                 ('typing', typing), ('footsteps', footsteps), ('paper', paper), ('buzz_error', buzz_error), ('door_lock', door_lock), ('engine_fail', engine_fail),
                 ('cash_register', cash_register), ('crane_stop', crane_stop), ('tension', tension), ('glitch', glitch), ('bubble_pop', bubble_pop), ('tea_pour', tea_pour)]:
        save(n, f())
