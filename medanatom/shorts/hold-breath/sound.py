#!/usr/bin/env python3
"""Дыбыс дизайны толық синтезделген (Content ID тәуекелі жоқ) + дауыс -> out/hold-breath/mix.wav"""
import json, os, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly
D = os.path.dirname(os.path.abspath(__file__)); O = D + '/../../out/hold-breath'; SR = 48000; T = json.load(open(D + '/timing.json')); N = int(T['duration'] * SR); t = np.arange(N) / SR
L = {l['id']: l for l in T['lines']}; REL = L['breathe']['start'] + .45; rng = np.random.default_rng(3); m = np.zeros(N)
bp = lambda x, a, b: sosfilt(butter(2, [a, b], 'band', fs=SR, output='sos'), x)
env = lambda a, b, fi, fo: np.clip((t - a) / fi, 0, 1) * np.clip((b - t) / fo, 0, 1)
noise = rng.standard_normal(N)
def put(at, x, g):
    i = int(at * SR); x = x[:max(0, N - i)]; m[i:i + len(x)] += x * g
# дрон: ұстау ұзарған сайын кернеу өседі
ten = np.clip(t / REL, 0, 1)
for f, a in ((55, .5), (82.5, .28), (110.4, .2), (65.4, .22)): m += a * .11 * np.sin(2 * np.pi * f * t + 2 * np.sin(2 * np.pi * .07 * t + f)) * env(0, REL, 1.5, .25)
m += .03 * ten ** 2 * np.sin(2 * np.pi * 220 * t) * (.6 + .4 * np.sin(2 * np.pi * 5 * t)) * env(8, REL, 2, .2)
for f in (130.8, 196, 261.6, 329.6): m += .035 * np.sin(2 * np.pi * f * t + np.sin(t * .9 + f)) * env(REL + .5, T['duration'], .8, 1.0)
# жүрек соғысы (сахнадағы фазамен бірдей)
q = np.arange(int(.22 * SR)) / SR; th = np.sin(2 * np.pi * (48 * q + 3.2 * (1 - np.exp(-q * 30)))) * np.exp(-q * 20)
for k in np.arange(0, T['duration'], 1.05):
    g = .5 if L['heart']['start'] <= k <= L['heart']['end'] + .4 else .24 + .12 * min(1, k / REL)
    if k > REL + 1: g = .16
    put(k + .09, th, g); put(k + .33, th, g * .6)
# дем
m += bp(noise, 500, 2600) * .5 * env(.15, 1.95, 1.2, .25) * .55
m += bp(noise, 300, 1500) * .75 * env(REL, REL + .65, .06, .5) * .8
m += bp(noise, 500, 2800) * .5 * env(REL + .65, REL + 1.8, .8, .25) * .6
a, b = L['co2']['start'] - .2, L['alarm']['start']; m += bp(noise, 90, 420) * .5 * env(a, b, .4, .4) * (.7 + .3 * np.sin(2 * np.pi * t / 1.05)) # қан ағыны
for k in np.arange(L['alarm']['start'] + 1, L['alarm']['end'] + .1, .7): e = np.arange(int(.16 * SR)) / SR; put(k, np.sin(2 * np.pi * 740 * e) * np.sin(np.pi * e / .16), .10)
a = L['spleen']['start'] + .9; m += bp(noise, 160, 900) * .5 * env(a, a + 1.3, .5, .7) * .5
for k in np.arange(L['diaphragm']['start'] + .8, L['minute']['end'], 1.15): put(k, np.sin(2 * np.pi * 38 * q) * np.exp(-q * 14), .5)
a = L['blackout']['start'] + .5; m += .07 * np.sin(2 * np.pi * np.cumsum(180 + 260 * np.clip((t - a) / (REL - a), 0, 1) ** 2) / SR) * env(a, REL, REL - a, .05)
sw = bp(noise, 700, 5000)
for l in ('lungs', 'heart', 'co2', 'alarm', 'spleen', 'diaphragm', 'danger', 'silent'): c = L[l]['start']; m += sw * .10 * np.exp(-((t - c) / .16) ** 2)
v, r = sf.read(D + '/audio/voice.wav'); v = resample_poly(v, SR, r)[:N]; v = np.pad(v, (0, N - len(v)))
e = np.sqrt(np.convolve(v ** 2, np.ones(4800) / 4800, 'same')); duck = 1 - .45 * np.clip(e / .06, 0, 1)
x = v * .95 + m * duck * .75; x = np.tanh(x * 1.05); f = int(.04 * SR); x[-f:] *= np.linspace(1, 0, f); sf.write(O + '/mix.wav', np.stack([x, x], 1), SR); print('mix ok')
