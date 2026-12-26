#!/usr/bin/env python3
"""Дыбыс: өте бәсең әуен (өз синтезіміз, Content ID жоқ) + тері, сіңір, қан ағысы, гантель, орман дыбыстары + дауыс. Бәрі телефон динамигіне (>300 Гц) есептелген"""
import json, os, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly
D = os.path.dirname(os.path.abspath(__file__)); O = D + '/../../out/missing-tendon'; SR = 48000; T = json.load(open(D + '/timing.json')); N = int(T['duration'] * SR); t = np.arange(N) / SR
L = {int(l['id'][1:]): l for l in T['lines']}; S = lambda i: L[i]['start']; E = lambda i: L[i]['end']; W = lambda i, w: next(x['s'] for x in L[i]['words'] if x['w'].lower().startswith(w)); rng = np.random.default_rng(11)
F = lambda x, a, b, o=2: sosfilt(butter(o, [a, b], 'band', fs=SR, output='sos'), x); LP = lambda x, a, o=2: sosfilt(butter(o, a, fs=SR, output='sos'), x)
en = lambda a, b, i, o: np.clip((t - a) / i, 0, 1) * np.clip((b - t) / o, 0, 1); wh = rng.standard_normal(N); pk = np.cumsum(rng.standard_normal(N)); pk = F(pk - pk.mean(), 25, 900); pk /= pk.std()
body, mus = np.zeros(N), np.zeros((N, 2)); EV = []
def put(b, at, x, g):
    i = int(at * SR)
    if i < 0 or i >= N: return
    x = x[:N - i]; b[i:i + len(x)] += (x * g if b.ndim == 1 else x[:, None] * g)
nz = lambda d: rng.standard_normal(int(d * SR)); Q = lambda d: np.arange(int(d * SR)) / SR; unit = lambda x: x / (np.abs(x).max() + 1e-9)
def tap(at, g=.3, f=190, n='тық'):   # саусақ ұшының үстелге тигені
    q = Q(.22); f *= .92 + .16 * rng.random(); x = np.sin(2 * np.pi * f * q) * np.exp(-q * 38) + .5 * np.sin(2 * np.pi * f * 2.7 * q) * np.exp(-q * 60) + .22 * F(nz(.22), 500, 2600) * np.exp(-q * 95); put(body, at, unit(x), g); EV.append((n, at, .15))
def rub(a, b, g, lo=500, hi=2600, n='үйкеліс'):   # терінің сырғуы
    d = b - a; q = Q(d); x = F(nz(d), lo, hi) * np.sin(np.pi * q / d) ** 1.2 * (.7 + .3 * LP(nz(d), 14) / .02).clip(.2, 1.6); put(body, a, unit(x), g); EV.append((n, a, d))
def creak(a, d, g, f0=150, f1=230, n='сіңір керілуі'):   # керілген арқанның сықыры: сирек импульстер, резонанс 350–900 Гц
    m = int(d * SR); x = np.zeros(m); p = 0
    while p < m: x[p] = .5 + rng.random(); r = p / m; p += int(SR / (18 + 34 * r) * (.75 + .5 * rng.random()))
    y = sum(k * F(x, f * .93, f * 1.07, 1) for f, k in ((f0 * 2.4, 1), (f1 * 2.6, .8), (f1 * 4.1, .45))); q = Q(d)[:m]; put(body, a, unit(y * np.clip(q / .08, 0, 1) * np.clip((d - q) / .15, 0, 1)), g); EV.append((n, a, d))
def pluck(a, f, g, n='арқан'):   # тартылған сіңір
    q = Q(.9); put(body, a, unit(sum(k * np.sin(2 * np.pi * f * h * q + h) * np.exp(-q * (5 + 4 * h)) for h, k in ((1, 1), (2.01, .6), (3.03, .35), (4.1, .2))) * np.minimum(q / .003, 1)), g); EV.append((n, a, .4))
def pop(a, g=.12, f=520): q = Q(.12); put(body, a, np.sin(2 * np.pi * (f * q + 900 * q * q)) * np.exp(-q * 38) * np.minimum(q / .003, 1), g)
def buzz(a, d, g):   # күш салған бұлшықеттің дірілі (мускулдық гуіл + обертон)
    q = Q(d); x = np.tanh(2.5 * np.sin(2 * np.pi * 46 * q + 3 * np.sin(2 * np.pi * 7 * q))) * (.7 + .3 * np.sin(2 * np.pi * 9 * q)); x = F(x, 90, 900) + .5 * F(nz(d), 200, 600) * (.5 + .5 * np.sin(2 * np.pi * 23 * q)); put(body, a, unit(x) * np.clip(q / .15, 0, 1) * np.clip((d - q) / .2, 0, 1), g); EV.append(('бұлшықет', a, d))
def chime(a, f, g, n='жарық', d=1.2):   # жарықтың шыны үні
    q = Q(d); put(body, a, unit(sum(k * np.sin(2 * np.pi * f * h * q) * np.exp(-q * (3 + 2.2 * h)) for h, k in ((1, 1), (2.76, .35), (5.4, .12))) * np.minimum(q / .004, 1)), g); EV.append((n, a, .4))
def whoosh(a, d, g, lo=300, hi=1700, n='ішке кіру'): q = Q(d); put(body, a, unit(F(nz(d), lo, hi) * np.sin(np.pi * np.clip(q / d, 0, 1) ** 1.4) ** 2), g); EV.append((n, a, d))
def tick(a, g=.12, n='сағат'): q = Q(.09); put(body, a, unit(np.sin(2 * np.pi * 1150 * q) * np.exp(-q * 85) + .6 * np.sin(2 * np.pi * 640 * q) * np.exp(-q * 60)), g); EV.append((n, a, .06))
def zap(a, g=.06, n='жүйке'):   # жүйке импульсі: құлақ төменде естілетін қысқа сытыр
    q = Q(.05); put(body, a, unit(F(nz(.05), 700, 3000) * np.exp(-q * 120) + .5 * np.sin(2 * np.pi * 900 * q) * np.exp(-q * 90)), g); EV.append((n, a, .05))
def swish(a, g, d=.22): g *= 2; q = Q(d); put(body, a, unit(F(nz(d), 500, 2400) * np.sin(np.pi * q / d) ** 2), g); EV.append(('көз қозғалысы', a, d))
def vanish(a, g=.10): q = Q(.5); put(body, a, unit(np.sin(2 * np.pi * (880 * q - 620 * q * q)) * np.sin(np.pi * q / .5) ** 1.5), g); EV.append(('жоғалу', a, .5))
def bub(a, g): q = Q(.13); f = 380 + 500 * rng.random(); put(body, a, np.sin(2 * np.pi * (f * q + 2200 * q * q)) * np.sin(np.pi * q / .13) ** 2, g); EV.append(('көпіршік', a, .13))
# --- бастау және тәжірибе
def clank(a, g=.2): q = Q(.7); put(body, a, unit(sum(k * np.sin(2 * np.pi * f * q) * np.exp(-q * d) for f, k, d in ((612, 1, 9), (1493, .6, 13), (2710, .3, 20))) + .5 * F(nz(.7), 300, 1500) * np.exp(-q * 60)), g); EV.append(('гантель', a, .3))
def bird(a, g):   # алыстағы орман құсы: сырғымалы ысқырық
    f = 1500 + 900 * rng.random()
    for k in range(2 + rng.integers(3)): q = Q(.13); put(body, a + k * .17, np.sin(2 * np.pi * (f * q + 260 * np.sin(np.pi * q / .13) / 6)) * np.sin(np.pi * q / .13) ** 2, g)
    EV.append(('құс', a, .4))
rub(.1, .85, .09, n='тері'); creak(.15, .9, .13); vanish(W(0, 'missing') + .02, .10); pop(S(1) + .05, .11)
for k in (2, 3, 4): pop(S(k) - .05, .13)
whoosh(S(2) - .05, .8, .08, 400, 1800, 'қол'); rub(W(3, 'touch'), W(3, 'finger') + .1, .08, n='тері'); tap(W(3, 'finger') + .12, .26, 210, 'саусақ')
rub(W(4, 'bend'), W(4, 'wrist') + .4, .09, n='тері'); creak(W(4, 'wrist'), 1.2, .17); swish(S(5), .05); pop(W(6, 'cord') - .05, .13, 420)
for k in np.arange(E(6) + .2, S(7) - .5, 1.0): tick(k, .10)
chime(S(7) - .05, 784, .11, 'белгі'); chime(S(7) + .05, 1175, .07, 'белгі'); pop(S(8) - .05, .16, 210)
# --- білек іші
whoosh(S(9) - .1, 1.8, .14); i0, i1 = S(9) + .5, S(15) - .4; amb = en(i0, i1, .9, .5) + .8 * en(S(22) - .1, S(25) - .3, .6, .4); body += LP(pk, 420) * amb * .022
for b in np.r_[np.arange(i0 + .3, i1 - .3, 60 / 66.), np.arange(S(22) + .1, S(25) - .5, 60 / 66.)]:   # білек артериясының соғуы
    k = float(np.interp(b, t[::480], amb[::480]))
    for dt, f, g in ((0, 52, .20), (.30, 70, .13)):
        q = Q(.26); e = np.exp(-q / .055) * np.minimum(q / .006, 1); put(body, b + dt, LP(.35 * np.tanh(3 * np.sin(2 * np.pi * f * q) * e) + 4 * F(nz(.26), 180, 620) * e, 1000), g * k)
    q = Q(.7); put(body, b + .16, F(nz(.7), 280, 1000) * np.sin(np.pi * np.clip(q / .55, 0, 1)) ** 2, .036 * k); EV.append(('жүрек', b, .3))
chime(W(10, 'palmaris') - .05, 659, .08); chime(W(10, 'longus') - .05, 880, .08); creak(W(11, 'muscle') - .1, 1.0, .12); rub(W(11, 'tendon') - .6, W(11, 'tendon') + .4, .10, 700, 2400, 'сіңір сырғуы')
rub(W(12, 'tendons'), W(12, 'tendons') + .9, .10, 600, 2200, 'сіңір сырғуы'); creak(W(12, 'tight') - .1, 1.0, .15); pluck(W(13, 'over') - .05, 196, .15); creak(S(14), 1.3, .15); chime(W(14, 'skin') - .05, 988, .07)
# --- 6-дан 1, қысу күші
for k in range(6): pop(S(15) - .15 + k * .07, .06, 480 + 60 * k)
pop(W(15, 'one') - .1, .16, 210); clank(S(16) - .2, .14); q0 = W(16, 'grip'); rub(q0 - .35, q0 + .15, .09, n='тері'); creak(q0 - .2, .9, .14); buzz(q0, W(17, 'bigger') - q0 - .1, .10); clank(q0 + .15, .16)
creak(W(17, 'bigger') - .1, 1.6, .15); chime(W(17, 'same'), 784, .08, 'белгі'); pop(W(18, 'why') - .1, .15, 330)
# --- орман
o = en(S(19) - .3, S(22) - .1, .5, .4); body += F(wh, 350, 1500) * o * (.55 + .45 * np.sin(2 * np.pi * .23 * t)) * .035; EV.append(('жапырақ', S(19), 3))
for b in np.arange(S(19) - .1, S(22) - .8, 1.15): bird(b + .5 * rng.random(), .045)
creak(S(19) + .1, 1.6, .16, 110, 170, 'бұтақ'); chime(W(19, 'always') - .1, 880, .09, 'белгі'); creak(S(21), 1.4, .15, 110, 170, 'бұтақ')
for w_, f in (('gorillas', 330), ('chimps', 440), ('us', 587)): pop(W(20, w_) - .12, .11, f)
vanish(W(20, 'missing') - .1, .11)
# --- хирургия
whoosh(S(22) - .1, 1.2, .10); chime(W(22, 'love') - .05, 988, .08, 'белгі'); pluck(W(23, 'torn') - .1, 131, .15, 'үзілу'); pop(W(23, 'torn') - .1, .14, 230); rub(W(23, 'ligament') - .1, E(23), .10, 700, 2400, 'сіңір сырғуы'); chime(E(23) - .1, 784, .09, 'белгі')
for k, f in enumerate((523, 659, 784)): chime(W(24, 'spare') - .05 + k * .07, f, .06, 'белгі')
# --- екінші қол, финал
whoosh(S(25) - .1, .7, .08, 400, 1800, 'қол'); tap(S(25) + .9, .24, 210, 'саусақ'); creak(S(25) + 1., 1.1, .15)
for k in np.arange(E(25) + .5, S(26) - .4, .8): tick(k, .10)
pop(S(26) - .1, .11); chime(W(26, 'one') - .02, 784, .08, 'белгі'); pop(W(26, 'one') + .12, .14, 210); pop(S(27) - .05, .10)
for w_, f in (('both', 659), ('one', 523), ('none', 392)): pop(W(28, w_) - .05, .13, f)
swish(S(29), .05); rub(E(29) - .5, T['duration'] - .25, .07, n='тері')
# --- әуен: жұмсақ клавиш + пэд, жылы мажор
def note(m, d=5.):
    f = 440 * 2 ** ((m - 69) / 12); q = Q(d); return sum(a * np.sin(2 * np.pi * f * h * (1 + .0004 * h * h) * q) * np.exp(-q * (.6 + .5 * h) * (f / 260) ** .4) for h, a in ((1, 1), (2, .30), (3, .10), (4, .04))) * np.minimum(q / .012, 1) * np.clip((d - q) / .5, 0, 1)
A = [(48, 64, 67, 71), (45, 60, 67, 72), (41, 60, 64, 69), (43, 62, 67, 71)]; M = [(45, 60, 64, 71), (41, 60, 64, 69), (50, 60, 65, 69), (43, 59, 62, 69)]; bar = 3.9; x0 = .1; k = 0
while x0 < T['duration'] - 1:
    ch = (M if S(18) - 1 < x0 < S(22) - 1 else A)[k % 4]
    for j, m in enumerate((ch[0], ch[1], ch[2], ch[3], ch[2] + (12 if k % 2 else 0))): put(mus[:, j % 2], x0 + j * bar / 8 + .015 * rng.random(), note(m), .07 if j < 4 else .035); put(mus[:, 1 - j % 2], x0 + j * bar / 8, note(m), .042 if j < 4 else .02)
    e = np.clip((t - x0 + .8) / 1.8, 0, 1) * np.clip((x0 + bar + 1 - t) / 1.8, 0, 1)
    for m in ch: f = 440 * 2 ** ((m - 69) / 12); mus[:, 0] += .0075 * e * np.sin(2 * np.pi * f * .9985 * t + .4 * np.sin(.5 * t)); mus[:, 1] += .0075 * e * np.sin(2 * np.pi * f * 1.0015 * t + .4 * np.sin(.43 * t + 1))
    x0 += bar; k += 1
q = Q(2.4); mw = np.stack([(lambda ir: fftconvolve(mus[:, c], ir / np.sqrt((ir ** 2).sum()))[:N])(LP(nz(2.4), 3200) * np.exp(-q * 2.6)) for c in (0, 1)], 1); mus = (LP(mus.T, 3000).T * .75 + mw * .5) * np.clip((T['duration'] - t) / .8, 0, 1)[:, None]
# --- араластыру
q = Q(.35); ir = LP(nz(.35), 3500) * np.exp(-q * 16); ir /= np.sqrt((ir ** 2).sum()); body = body + .16 * fftconvolve(body, ir)[:N]
v, vr = sf.read(D + '/audio/voice.wav'); v = resample_poly(v, SR, vr)[:N]; v = np.pad(v, (0, N - len(v))); v = v / np.sqrt((v[np.abs(v) > .02] ** 2).mean()) * .13; ev = np.sqrt(fftconvolve(v ** 2, np.ones(9600) / 9600, 'same').clip(0)); GB, GM = .62, .40
hb = F(body, 900, 5000); bd = (body - .35 * hb * np.clip(ev / .05, 0, 1)) * (1 - .38 * np.clip(ev / .06, 0, 1)) * GB   # сөз кезінде эффект төмендейді, дауыссыз дыбыстардың жолағы босайды
ms = mus * (1 - .35 * np.clip(ev / .06, 0, 1))[:, None] * GM; x = v[:, None] + bd[:, None] + ms; f = int(.2 * SR); x[-f:] *= np.linspace(1, 0, f)[:, None]; x = np.tanh(x * 1.1) / 1.1; sf.write(O + '/mix.wav', x, SR)
# --- телефон моделі: дауысқа қатысты дБ
ph = lambda y: sosfilt(butter(4, 300, 'high', fs=SR, output='sos'), y); w = lambda y: np.sqrt(np.convolve(y ** 2, np.ones(1920) / 1920, 'same')); bv, vv, mv = w(ph(bd)), ph(v), w(ph(ms.mean(1))); ref = np.sqrt((vv[np.abs(v) > .02] ** 2).mean()); R = lambda y: round(float(20 * np.log10(y / ref + 1e-9)), 1); G = {}
for n, a, d in EV: G.setdefault(n, []).append(R(bv[int(a * SR):int((a + d) * SR) + 1].max()))
print('шың', round(np.abs(x).max(), 2), 'әуен', R(np.sqrt((mv ** 2).mean())), {n: (min(g), max(g)) for n, g in G.items()})
