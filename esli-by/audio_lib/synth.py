#!/usr/bin/env python3
"""Мягкая музыка и звуки для «Если бы ты поступил иначе» (numpy, без сэмплов). -> music/*.wav, sfx/*.wav"""
import numpy as np, wave, os
SR = 44100
rng = np.random.default_rng(7)
os.makedirs('music', exist_ok=True); os.makedirs('sfx', exist_ok=True)
def t_(d): return np.arange(int(d * SR)) / SR
def hz(n): return 440 * 2 ** ((n - 69) / 12)
N = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def m(s):  # 'A4', 'C#5', 'Bb3'
    b = N[s[0]]; i = 1
    if s[i] == '#': b += 1; i += 1
    elif s[i] == 'b': b -= 1; i += 1
    return 12 * (int(s[i:]) + 1) + b
def lp(x, fc):  # one-pole lowpass ×2
    a = np.exp(-2 * np.pi * fc / SR)
    for _ in range(2):
        y = np.empty_like(x); z = 0.0
        # vectorized via lfilter-like loop in chunks
        from scipy.signal import lfilter
        y = lfilter([1 - a], [1, -a], x); x = y
    return x
def hp(x, fc): return x - lp(x, fc)
def env(n, a=0.01, d=0.3, s=0.7, r=0.3, dur=None):
    tot = n / SR; dur = dur or tot
    t = np.arange(n) / SR
    e = np.where(t < a, t / a, np.where(t < a + d, 1 - (1 - s) * (t - a) / d, s))
    rel = np.clip((t - (dur - r)) / r, 0, 1); return e * (1 - rel)
def reverb(x, sec=2.2, mix=0.25, seed=1):
    from scipy.signal import fftconvolve
    r = np.random.default_rng(seed); n = int(sec * SR)
    ir = r.standard_normal(n) * np.exp(-np.arange(n) / SR * 6.9 / sec)
    ir = lp(ir, 5000); ir /= np.sqrt(np.sum(ir ** 2))
    w = fftconvolve(x, ir)[:len(x)]
    return x * (1 - mix) + w * mix * 0.9
def stereo(x, width=0.12):
    d = int(0.011 * SR); r = np.concatenate([np.zeros(d), x[:-d]])
    return np.stack([x * (1 - width) + r * width, r * (1 - width) + x * width], 1)
def save(name, x, peak=0.5):
    if x.ndim == 1: x = stereo(x)
    x = x / (np.max(np.abs(x)) + 1e-9) * peak
    with wave.open(name, 'w') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())
def place(buf, x, at):
    i = int(at * SR); j = min(len(buf), i + len(x)); buf[i:j] += x[:j - i]

# ---------- инструменты ----------
def musicbox(f, dur=2.5):
    t = t_(dur); s = 0
    for k, a, dec in [(1, 1, 2.2), (2.76, .35, 5), (5.4, .18, 9), (8.9, .07, 14)]:
        s = s + a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * dec)
    return s * np.minimum(1, t / 0.002)
def pluck(f, dur=2.5, bright=0.5):  # Karplus-Strong
    n = int(dur * SR); p = int(SR / f); buf = rng.uniform(-1, 1, p); buf = lp(buf, 1500 + 4000 * bright)
    out = np.zeros(n); dec = 0.996
    for i in range(n):
        out[i] = buf[i % p]; nxt = buf[(i + 1) % p]; buf[i % p] = dec * 0.5 * (buf[i % p] + nxt)
    return out * np.exp(-np.arange(n) / SR * 0.8)
def saw(f, t, det=0.0):
    ph = (f * (1 + det)) * t; return 2 * (ph - np.floor(ph + 0.5))
def pad(fs, dur, cut=900, det=0.004, att=1.5):
    t = t_(dur); s = 0
    for f in fs:
        for d in (-det, 0, det): s = s + saw(f, t, d)
    s = lp(s, cut) / len(fs); return s * env(len(t), att, 0.5, 1, att, dur)
def reed(fs, dur, cut=1800):  # аккордеон: пульс + вибрато
    t = t_(dur); s = 0; vib = 1 + 0.004 * np.sin(2 * np.pi * 5.2 * t)
    for f in fs:
        ph = f * np.cumsum(vib) / SR; s = s + (np.where((ph % 1) < 0.35, 1, -1) + 0.6 * np.where(((ph * 1.003) % 1) < 0.35, 1, -1))
    s = lp(s, cut) / len(fs); return s * env(len(t), 0.25, 0.3, 0.85, 0.4, dur)
def cello(f, dur):
    t = t_(dur); vib = 1 + 0.003 * np.sin(2 * np.pi * 4.8 * t + 1)
    ph = f * np.cumsum(vib) / SR; s = 2 * (ph - np.floor(ph + .5)); s = lp(s, 700)
    return s * env(len(t), 1.2, 0.5, 0.9, 1.5, dur)
def soft_kick(): t = t_(0.35); return np.sin(2 * np.pi * (50 + 70 * np.exp(-t * 30)) * t) * np.exp(-t * 9)
def snap(): t = t_(0.12); return hp(rng.standard_normal(len(t)), 1500) * np.exp(-t * 60) * 0.6
def shaker(): t = t_(0.08); return hp(rng.standard_normal(len(t)), 5000) * np.exp(-t * 50) * 0.25

MOTIF = ['A5', 'C6', 'E6', 'D6', 'B5']   # пять нот «Развилки»

# ---------- музыка ----------
def razvilka_box(slow=0.55, tail=4):
    out = np.zeros(int((len(MOTIF) * slow + tail) * SR))
    for i, n in enumerate(MOTIF): place(out, musicbox(hz(m(n)), 3), i * slow)
    return reverb(out, 2.8, 0.35)
save('music/razvilka_box.wav', razvilka_box(), 0.45)
save('music/razvilka_box_cold.wav', lp(razvilka_box(0.7), 2500) + 0.0, 0.35)

def title_sting():
    out = razvilka_box(0.42, 5); place(out, soft_kick() * 0.9, 4 * 0.42); place(out, pad([hz(m('A2')), hz(m('E3')), hz(m('A3'))], 4, 700, att=0.05) * 0.5, 4 * 0.42)
    return out
save('music/title_sting.wav', title_sting(), 0.5)

PROG_W = [['C3', 'E3', 'G3'], ['A2', 'C3', 'E3'], ['F2', 'A2', 'C3'], ['G2', 'B2', 'D3']]
PROG_C = [['A2', 'C3', 'E3'], ['F2', 'A2', 'C3'], ['C3', 'E3', 'G3'], ['E2', 'G#2', 'B2']]
def r2_warm(bars=8, bpm=72):
    beat = 60 / bpm; bar = 4 * beat; out = np.zeros(int((bars * bar + 4) * SR))
    for b in range(bars):
        ch = PROG_W[b % 4]; t0 = b * bar
        pat = [0, 2, 1, 2, 0, 2, 1, 2]
        for i, k in enumerate(pat):
            f = hz(m(ch[k]) + 12); place(out, pluck(f, 2.2, 0.35) * (0.8 if i % 2 == 0 else 0.55), t0 + i * beat / 2)
        place(out, pluck(hz(m(ch[0]) - 12 + 12), 3, 0.2) * 0.7, t0)
        if b >= 2: place(out, reed([hz(m(n) + 12) for n in ch], bar + 0.2) * 0.22, t0)
        if b % 4 == 3: 
            for i, n in enumerate(MOTIF): place(out, musicbox(hz(m(n) - 12), 2) * 0.25, t0 + i * beat * 0.5)
    return reverb(out, 1.8, 0.22)
save('music/r2_warm.wav', r2_warm(), 0.4)

def r1_cold(bars=8, bpm=84):
    beat = 60 / bpm; bar = 4 * beat; out = np.zeros(int((bars * bar + 4) * SR))
    for b in range(bars):
        ch = PROG_C[b % 4]; t0 = b * bar
        place(out, pad([hz(m(n)) for n in ch], bar + 1.0, 1100, 0.006, 0.6) * 0.5, t0)
        for i in range(8):  # холодное арпеджио
            n = m(ch[i % 3]) + 24 + (12 if i >= 6 else 0); tt = t_(0.5)
            s = (np.sin(2 * np.pi * hz(n) * tt) + 0.3 * np.sin(2 * np.pi * hz(n) * 2.01 * tt)) * np.exp(-tt * 7)
            place(out, s * 0.18, t0 + i * beat / 2)
        for i in range(4): place(out, soft_kick() * 0.35, t0 + i * beat)
    return reverb(out, 2.5, 0.3)
save('music/r1_cold.wav', r1_cold(), 0.4)

def city_groove(bars=8, bpm=96):
    beat = 60 / bpm; bar = 4 * beat; out = np.zeros(int((bars * bar + 2) * SR))
    bass = ['C2', 'C2', 'A1', 'A1', 'F1', 'F1', 'G1', 'G1']
    for b in range(bars):
        t0 = b * bar
        for i in range(4):
            place(out, pluck(hz(m(bass[(b * 2 + i // 2) % 8]) + 12), 0.6, 0.15) * 0.9, t0 + i * beat)
            if i in (1, 3): place(out, snap(), t0 + i * beat)
            for h in range(2): place(out, shaker(), t0 + i * beat + h * beat / 2)
        ch = PROG_W[b % 4]
        for i, k in enumerate([0, 1, 2, 1]): place(out, pluck(hz(m(ch[k]) + 24), 1.2, 0.5) * 0.3, t0 + beat * (i + 0.5))
    return reverb(out, 1.2, 0.15)
save('music/city_groove.wav', city_groove(), 0.38)

def tension(dur=40):
    out = np.zeros(int(dur * SR))
    for t0 in range(0, dur - 8, 8):
        place(out, cello(hz(m('D2')), 9) * 0.7, t0); place(out, cello(hz(m('A2')), 9) * 0.45, t0 + 2)
        place(out, cello(hz(m('F3') if (t0 // 8) % 2 == 0 else 'E3' and hz(m('E3'))), 6) * 0.3, t0 + 4)
    return reverb(out, 2.5, 0.3)
save('music/tension.wav', tension(), 0.38)

def synth_pulse(dur=32, bpm=100):  # опорный пункт: низкий пульс
    beat = 60 / bpm; out = np.zeros(int(dur * SR)); t = 0
    while t < dur - 1:
        tt = t_(beat); s = lp(saw(hz(m('D2')), tt), 400) * np.exp(-tt * 4); place(out, s * 0.6, t); t += beat / 2
    place(out, pad([hz(m('D3')), hz(m('F3')), hz(m('A3'))], dur, 600, att=3) * 0.35, 0)
    return reverb(out, 2, 0.25)
save('music/synth_pulse.wav', synth_pulse(), 0.36)

def finale_warm(bars=6, bpm=76):
    beat = 60 / bpm; bar = 4 * beat; out = r2_warm(bars, bpm) * 0.8
    for b in range(bars):
        for i, n in enumerate(MOTIF): place(out, (pluck(hz(m(n)), 1.5, 0.6) * 0.5 + musicbox(hz(m(n)), 1.5) * 0.15), b * bar + i * beat * 0.5)
    return out
save('music/finale_warm.wav', finale_warm(), 0.42)

# ---------- звуки (мягкие) ----------
def noise(d): return rng.standard_normal(int(d * SR))
def tick(): t = t_(0.06); return hp(noise(0.06), 2500) * np.exp(-t * 120) * 0.7 + np.sin(2 * np.pi * 3100 * t) * np.exp(-t * 150) * 0.2
save('sfx/clock_tick.wav', reverb(np.concatenate([tick(), np.zeros(int(0.94 * SR))]), 0.6, 0.15), 0.35)
def two_clocks(d=6):
    out = np.zeros(int(d * SR)); L = out.copy(); R = out.copy()
    for i in range(d): place(L, tick(), i + 0.0); place(R, tick() * 0.9, i + 0.47)
    return np.stack([L, R], 1)
save('sfx/two_clocks.wav', two_clocks(), 0.35)
def bell(f=2300, d=2.2):
    t = t_(d); s = sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * dd) for k, a, dd in [(1, 1, 2.5), (2.4, .4, 4), (3.9, .2, 7), (5.4, .1, 9)])
    return reverb(s * np.minimum(1, t / 0.002), 1.2, 0.2)
save('sfx/bell_door.wav', bell(1850), 0.32); save('sfx/bell_bike.wav', bell(2600, 1.4), 0.28)
def bus(d=5):
    t = t_(d); e = np.exp(-((t - 2.3) / 1.2) ** 2)
    eng = lp(saw(55 + 8 * e, t), 300) * 0.6 + lp(noise(d), 500) * 0.8
    spl = np.zeros_like(t); i = int(2.1 * SR); sp = hp(noise(1.2), 800) * np.exp(-t_(1.2) * 3); spl[i:i + len(sp)] += lp(sp, 5000) * 0.6
    return reverb(eng * e + spl, 1, 0.1)
save('sfx/bus_splash.wav', bus(), 0.4)
def chain():
    out = np.zeros(int(1.2 * SR))
    for k, at in enumerate([0.0, 0.07, 0.16, 0.3]):
        t = t_(0.4); s = sum(np.sin(2 * np.pi * f * t) for f in (3200 + k * 230, 4700 + k * 170, 6100)) * np.exp(-t * 25) * 0.3
        place(out, s + hp(noise(0.4), 3000) * np.exp(-t * 60) * 0.3, at)
    place(out, lp(noise(0.3), 300) * np.exp(-t_(0.3) * 15) * 0.6, 0.32)
    return out
save('sfx/chain_off.wav', chain(), 0.3)
def flutter(d=1.4):
    t = t_(d); flap = (np.sin(2 * np.pi * 11 * t) > 0.2).astype(float) * np.exp(-t * 1.5)
    return lp(hp(noise(d), 300), 2500) * lp(flap, 40) * 1.2
save('sfx/pigeon_wings.wav', flutter(), 0.3)
def heartbeat(n=6, bpm=70):
    out = np.zeros(int((n * 60 / bpm + 1) * SR))
    for i in range(n):
        for dt, a in ((0, 1), (0.22, 0.65)):
            t = t_(0.25); place(out, np.sin(2 * np.pi * (45 + 30 * np.exp(-t * 25)) * t) * np.exp(-t * 14) * a, i * 60 / bpm + dt)
    return out
save('sfx/heartbeat.wav', heartbeat(), 0.5)
def rustle(d=1.6):
    t = t_(d); g = np.abs(lp(noise(d), 18)) * 8; g = np.clip(g, 0, 1)
    return hp(lp(noise(d), 6000), 1200) * g * env(len(t), 0.05, 0.2, 0.8, 0.3, d)
save('sfx/cash_rustle.wav', rustle(), 0.25); save('sfx/cash_count.wav', rustle(3.0), 0.22)
def beep(): t = t_(0.25); return np.sin(2 * np.pi * 1760 * t) * env(len(t), 0.005, 0.05, 0.8, 0.05)
save('sfx/terminal_ok.wav', np.concatenate([beep(), np.zeros(4000), beep()]), 0.22)
def ring(d=3):
    out = np.zeros(int(d * SR))
    for r in range(2):
        for i, n in enumerate(['E6', 'G6', 'C7', 'G6']): t = t_(0.3); place(out, np.sin(2 * np.pi * hz(m(n)) * t) * np.exp(-t * 9), r * 1.4 + i * 0.13)
    return reverb(out, 0.6, 0.15)
save('sfx/phone_ring.wav', ring(), 0.25)
def whoosh(d=1.2, up=True):
    t = t_(d); x = noise(d); sw = np.linspace(300, 4000, len(t)) if up else np.linspace(4000, 300, len(t))
    y = np.zeros_like(x); a = 0; 
    from scipy.signal import lfilter
    for i in range(0, len(x), 512):
        fc = sw[i]; aa = np.exp(-2 * np.pi * fc / SR); y[i:i + 512] = lfilter([1 - aa], [1, -aa], x[i:i + 512])
    return reverb(y * np.sin(np.pi * t / d) ** 2, 1, 0.25)
save('sfx/whoosh.wav', whoosh(), 0.3); save('sfx/whoosh_down.wav', whoosh(1.0, False), 0.28)
def crack(d=1.6):
    out = np.zeros(int(d * SR))
    for i in range(40):
        at = (i / 40) ** 1.4 * d * 0.7; t = t_(0.05)
        place(out, hp(noise(0.05), 2000) * np.exp(-t * 90) * rng.uniform(0.3, 1), at)
    t = t_(1.5); place(out, np.sin(2 * np.pi * 70 * t) * np.exp(-t * 4) * 0.6, 0.05)
    return reverb(out, 1.5, 0.3)
save('sfx/crack_split.wav', crack(), 0.33)
def hum(d=10): t = t_(d); return (np.sin(2 * np.pi * 100 * t) * 0.3 + lp(noise(d), 250) * 0.8) * env(len(t), 1, 0.1, 1, 1, d)
save('sfx/oven_hum.wav', hum(), 0.18); save('sfx/fluor_hum.wav', (np.sin(2 * np.pi * 120 * t_(10)) * 0.4 + hp(lp(noise(10), 3000), 1000) * 0.05) * env(int(10 * SR), 1, 0.1, 1, 1, 10), 0.08)
def rain(d=12): t = t_(d); return lp(hp(noise(d), 400), 3500) * (0.8 + 0.2 * lp(noise(d), 2) * 5).clip(0.5, 1.2) * env(len(t), 1.5, 0.1, 1, 1.5, d)
save('sfx/rain.wav', rain(), 0.16)
def street(d=12): t = t_(d); return (lp(noise(d), 400) * 0.6 + lp(hp(noise(d), 1500), 4000) * 0.05) * env(len(t), 1, 0.1, 1, 1, d)
save('sfx/street_amb.wav', street(), 0.14)
def birds(d=10):
    out = np.zeros(int(d * SR))
    for i in range(14):
        at = rng.uniform(0, d - 1); f0 = rng.uniform(2800, 4200); t = t_(0.18)
        place(out, np.sin(2 * np.pi * np.cumsum(f0 + 900 * np.sin(2 * np.pi * 18 * t)) / SR) * np.sin(np.pi * t / 0.18) * 0.3, at)
    return reverb(out, 1.2, 0.3)
save('sfx/birds.wav', birds(), 0.12)
def step(): t = t_(0.15); return lp(noise(0.15), 600) * np.exp(-t * 35)
save('sfx/footstep.wav', step(), 0.25)
def poof(): t = t_(1.0); return lp(noise(1.0), 900) * env(len(t), 0.02, 0.2, 0.4, 0.6) 
save('sfx/flour_poof.wav', reverb(poof(), 0.8, 0.2), 0.3)
def coins():
    out = np.zeros(int(1.6 * SR))
    for i in range(7):
        t = t_(0.4); f = rng.uniform(3000, 5200); place(out, (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.48 * t)) * np.exp(-t * 18) * 0.3, i * 0.17 + rng.uniform(0, .05))
    return out
save('sfx/coins.wav', coins(), 0.22)
def doorbell_knock(): # звонок в дверь (настойчивый)
    t = t_(2.0); s = (np.sin(2 * np.pi * 660 * t) + np.sin(2 * np.pi * 550 * t)) * (np.sin(2 * np.pi * 25 * t) > 0) * env(len(t), 0.01, 0.1, 0.9, 0.1)
    return reverb(lp(s, 2500), 0.8, 0.2)
save('sfx/doorbell_apt.wav', doorbell_knock(), 0.2)
def zipper(): t = t_(0.7); return hp(noise(0.7), 2000) * (np.sin(2 * np.pi * 60 * t) > 0) * env(len(t), 0.02, 0.1, 0.8, 0.1) * 0.5
save('sfx/zipper.wav', zipper(), 0.22)
def fork_drop(): t = t_(0.8); return sum(np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, d in ((2400, 8), (3700, 12), (5100, 16))) * 0.3
save('sfx/fork_drop.wav', np.concatenate([fork_drop(), np.zeros(3000), fork_drop() * 0.4]), 0.25)
def tray_tick(): t = t_(0.2); return np.sin(2 * np.pi * 900 * t) * np.exp(-t * 30) * 0.5
save('sfx/tray_tick.wav', tray_tick(), 0.15)
def money_snow(d=6): return reverb(rustle(d) * 0.7 + lp(noise(d), 200) * 0.0, 1.5, 0.3)
save('sfx/money_snow.wav', money_snow(), 0.2)
def drip(): t = t_(0.5); return np.sin(2 * np.pi * (1200 - 500 * t) * t) * np.exp(-t * 12)
save('sfx/drip.wav', reverb(drip(), 2.5, 0.5), 0.25)
def bike_roll(d=4): t = t_(d); return lp(noise(d), 700) * (0.6 + 0.4 * np.sin(2 * np.pi * 6 * t)) * env(len(t), 0.4, 0.1, 1, 0.6, d)
save('sfx/bike_roll.wav', bike_roll(), 0.18)
def silence_hit(): t = t_(2.5); return np.sin(2 * np.pi * 40 * t) * np.exp(-t * 2) * 0.6
save('sfx/low_hit.wav', reverb(silence_hit(), 2, 0.3), 0.35)
print('ok', sorted(os.listdir('music')), sorted(os.listdir('sfx')))
