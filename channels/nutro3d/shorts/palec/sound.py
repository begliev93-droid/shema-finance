#!/usr/bin/env python3
"""Дыбыс: өте бәсең әуен (өз синтезіміз, Content ID жоқ) + үстел/саусақ, сіңір, бұлшықет, жүрек дыбыстары + дауыс. Бәрі телефон динамигіне (>300 Гц) есептелген"""
import json, os, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly
D = os.path.dirname(os.path.abspath(__file__)); O = D + '/../../out/palec'; SR = 48000; T = json.load(open(D + '/timing.json')); N = int(T['duration'] * SR); t = np.arange(N) / SR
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
# --- тәжірибе
creak(.35, 1.2, .16); creak(1.95, 1.1, .13); tap(3.0, .16)
tap(S(2) + .55, .42, 120, 'алақан'); tap(S(2) + .60, .2, 210); a = W(3,'согни'); rub(a, W(3,'подожми') + .4, .11); tap(W(3,'подожми') + .45, .40, 160, 'буын')
for s, e, f in ((5, 6, 150), (7, 8, 195), (9, 10, 230)): rub(S(s) + .1, S(s) + .5, .06); pop(S(e) - .05); tap(E(e) + .10, .36, f)
creak(W(11,'безымянн') + .1, 1.0, .15); a = E(11) + .05
for k in range(3): q = Q(.09); put(body, a + k * .55, unit(np.sin(2 * np.pi * 1150 * q) * np.exp(-q * 85) + .6 * np.sin(2 * np.pi * 640 * q) * np.exp(-q * 60)), .15); EV.append(('санақ', a + k * .55, .06))
buzz(E(11) + .1, 1.55, .09); pop(S(12) - .05, .15, 210); creak(S(13) - .1, 1.0, .11)
# --- ішке кіру
a = S(15) - .1; q = Q(1.9); x = F(nz(1.9), 300, 1500) * np.sin(np.pi * q / 1.9) ** 2; put(body, a, unit(x), .13); EV.append(('тері ашылуы', a, 1.6))
for k in range(14): q = Q(.25); put(body, a + .15 + k * .09 + rng.random() * .05, np.sin(2 * np.pi * (1300 + 1700 * rng.random()) * q) * np.exp(-q * 22) * np.minimum(q / .004, 1), .012)
i0, i1 = S(15) + .3, S(31) - .4; sep = 1 - .8 * en(S(27) - .4, S(30) + .2, .5, .5); amb = en(i0, i1, .9, .6) * sep; body += LP(pk, 420) * amb * .022
B = np.arange(i0 + .4, i1 - .3, 60 / 66.)
for i, b in enumerate(B):   # алыстағы жүрек және білек артериясындағы қан толқыны
    k = float(np.interp(b, t[::480], amb[::480]))
    for dt, f, g in ((0, 52, .20), (.30, 70, .13)):
        q = Q(.26); e = np.exp(-q / .055) * np.minimum(q / .006, 1); put(body, b + dt, LP(.35 * np.tanh(3 * np.sin(2 * np.pi * f * q) * e) + 4 * F(nz(.26), 180, 620) * e, 1000), g * k)
    q = Q(.7); put(body, b + .16, F(nz(.7), 280, 1000) * np.sin(np.pi * np.clip(q / .55, 0, 1)) ** 2, .036 * k); EV.append(('жүрек', b, .3))
buzz(W(17,'вот') - .1, 1.7, .12)
s = S(18); w = (t - s) * 4.2; g = np.zeros(N)
for i in range(4): g += np.abs(np.cos(w - i * .9))
body += F(wh, 380, 1700) * (g / 4) ** 2 * en(s, E(18) + .2, .4, .4) * .085; EV.append(('сіңір сырғуы', s + .3, 3))
for k in range(5): pluck(s + .5 + k * .62, (196, 220, 247, 262, 294)[k], .035)
for w_, f in (('указательного', 294), ('мизинца', 330)): pluck(W(19, w_), f, .13)
buzz(W(19,'собственной') - .1, 1.2, .08); pop(W(20,'нет') - .05, .15, 210)
pluck(W(22,'связаны'), 175, .15); pluck(W(22,'связаны') + .22, 208, .13); rub(W(23,'согнёшь'), W(23,'палец') + .4, .07, 350, 1500); creak(W(23,'зажат') - .2, 1.0, .17); creak(W(24,'перемычка') - .1, 1.1, .17); pop(W(24,'держит'), .10, 200)
a = W(25,'поднять') - .1; q = Q(.5)
for k in range(3): put(body, S(25) + .15 + k * .33, np.sin(2 * np.pi * (420 * q + 900 * q * q)) * np.sin(np.pi * q / .5) ** 2, .035)
buzz(a, S(26) - a + .5, .15); creak(S(26) - .05, 1.4, .17); pop(W(26,'не') - .05, .15, 210)
# --- 1884: ескі пластинка сытыры, скальпель, мөр
o = en(S(27) - .3, S(30), .4, .4); cr = np.zeros(N); cr[rng.integers(0, N, int(T['duration'] * 9))] = 1; body += F(cr * rng.standard_normal(N), 700, 4500) * o * .55
for k in (0, .35): a = W(27,'разрезал') + k; q = Q(.2); put(body, a + .05, unit(F(nz(.2), 2200, 6500) * np.sin(np.pi * q / .2) ** 3), .07); EV.append(('скальпель', a + .05, .2))
tap(S(29) - .02, .50, 105, 'мөр'); 
for k, f in enumerate((262, 330, 392)): pluck(W(30,'удерживать') + k * .12, f, .06)
# --- босау
rub(W(31,'выпрями'), W(31,'палец') + .4, .10); tap(W(31,'палец') + .45, .28); pluck(E(31) + .4, 220, .14, 'босау')
for k, f in enumerate((523, 659, 784)): pluck(S(32) + k * .09, f, .05)
rub(E(31) + .35, E(31) + .9, .06); m = W(34,'поднялся'); st = W(34,'застрял'); tap(m + .55, .30); pop(m - .05, .13, 600); pop(st - .05, .15, 210); creak(st + .15, .9, .14); tap(S(35) + .3, .2); creak(S(37) - .05, 1.9, .15)
# --- әуен: жұмсақ клавиш + пэд, жылы мажор
def note(m, d=5.):
    f = 440 * 2 ** ((m - 69) / 12); q = Q(d); return sum(a * np.sin(2 * np.pi * f * h * (1 + .0004 * h * h) * q) * np.exp(-q * (.6 + .5 * h) * (f / 260) ** .4) for h, a in ((1, 1), (2, .30), (3, .10), (4, .04))) * np.minimum(q / .012, 1) * np.clip((d - q) / .5, 0, 1)
A = [(48, 64, 67, 71), (45, 60, 67, 72), (41, 60, 64, 69), (43, 62, 67, 71)]; M = [(45, 60, 64, 71), (41, 60, 64, 69), (50, 60, 65, 69), (43, 59, 62, 69)]; bar = 3.9; x0 = .1; k = 0
while x0 < T['duration'] - 1:
    ch = (M if S(14) - 1 < x0 < S(31) - 2 else A)[k % 4]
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
