#!/usr/bin/env python3
"""Дыбыс: өте бәсең әуен (өз синтезіміз, Content ID жоқ) + көз, қан ағысы, жарық, жүйке сигналы, сегізаяқ дыбыстары + дауыс. Бәрі телефон динамигіне (>300 Гц) есептелген"""
import json, os, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly
D = os.path.dirname(os.path.abspath(__file__)); O = D + '/../../out/blind-spot'; SR = 48000; T = json.load(open(D + '/timing.json')); N = int(T['duration'] * SR); t = np.arange(N) / SR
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
# --- бастау және бірінші тәжірибе
chime(.05, 660, .11, 'нүкте'); vanish(W(0, 'disappear') + .02, .11); swish(1.95, .05); pop(W(0, 'disappear') + 1.15, .12)
pop(S(2) - .25, .13); tap(W(2, 'left'), .28, 170, 'алақан'); pop(W(3, 'cross') - .1, .14, 700); swish(W(4, 'cross'), .05)
rub(S(5) + .1, S(5) + 1.0, .11, n='телефон'); rub(S(6) + .2, S(7) - .1, .11, n='телефон')
for k in np.arange(E(7) + .55, S(8) - .3, 1.0): tick(k, .10)
vanish(W(8, 'gone') - .05, .11)
for k in range(3): pop(S(9) + k * 1.1, .09, 560)
# --- көздің ішіне
whoosh(S(10) - .1, 2.1, .14); chime(W(11, 'light') - .05, 784, .10); chime(W(11, 'lens'), 988, .10); chime(W(11, 'retina'), 1175, .12)
i0, i1 = S(10) + .6, S(19) - .5; amb = en(i0, i1, .9, .5); body += LP(pk, 420) * amb * .022
B = np.arange(i0 + .4, i1 - .3, 60 / 64.)
for b in B:   # торқабық артериясындағы қан: алыс жүрек + тамыр сыбыры
    k = float(np.interp(b, t[::480], amb[::480]))
    for dt, f, g in ((0, 52, .20), (.30, 70, .13)):
        q = Q(.26); e = np.exp(-q / .055) * np.minimum(q / .006, 1); put(body, b + dt, LP(.35 * np.tanh(3 * np.sin(2 * np.pi * f * q) * e) + 4 * F(nz(.26), 180, 620) * e, 1000), g * k)
    q = Q(.7); put(body, b + .16, F(nz(.7), 280, 1000) * np.sin(np.pi * np.clip(q / .55, 0, 1)) ** 2, .036 * k); EV.append(('жүрек', b, .3))
whoosh(W(12, 'packed') - .5, .9, .10); a = W(12, 'hundred') - .2
for k in range(26): q = Q(.3); put(body, a + k * .055 + rng.random() * .04, np.sin(2 * np.pi * (1100 + 1700 * rng.random()) * q) * np.exp(-q * 18) * np.minimum(q / .004, 1), .016)
pop(W(13, 'problem'), .13, 210)
for k in np.arange(S(14) + .3, W(14, 'sensors'), .30): chime(k + .08 * rng.random(), (880, 988, 1175, 1319)[rng.integers(4)], .030, 'фотон', .6)
for lo, hi, g in ((W(14, 'fibers'), W(14, 'sensors'), .035), (S(15) - .1, W(15, 'exit'), .055), (W(15, 'exit'), S(17), .03)):
    k = lo
    while k < hi: zap(k, g * (.6 + .6 * rng.random())); k += .05 + .09 * rng.random()
whoosh(W(15, 'leave') - .2, 1.7, .10, 350, 1500, 'талшықтар'); pop(W(15, 'exit'), .13, 300)
pop(W(16, 'no'), .13, 230); tap(S(17) - .02, .48, 105, 'нөл')
chime(S(18) + .15, 784, .10); tap(W(18, 'landed') + .15, .34, 150, 'түсу'); vanish(W(18, 'right'), .10)
# --- ми болжамы
pop(W(19, 'hole') - .1, .16, 200); pop(S(20) + .05, .10, 420); 
for k, f in enumerate((523, 659, 784)): chime(W(20, 'covers') + k * .07, f, .07, 'бүтін')
whoosh(W(21, 'fills') - .15, W(21, 'guess') - W(21, 'fills') + .1, .11, 500, 2200, 'толтыру'); chime(W(21, 'guess'), 880, .10, 'бүтін')
swish(S(22) + .5, .05); pop(S(23) - .1, .13); pop(W(24, 'gap'), .13, 300); rub(S(25), S(25) + 1.6, .11, n='телефон')
for k in np.arange(E(25) + .55, S(26) - .3, 1.0): tick(k, .10)
q = Q(.6); put(body, W(26, 'line') - .05, np.sin(2 * np.pi * (440 * q + 370 * q * q)) * np.sin(np.pi * q / .6) ** 1.5, .10); EV.append(('сызық', W(26, 'line') - .05, .6)); chime(W(26, 'whole') + .1, 988, .10, 'бүтін')
pop(S(27) - .05, .16, 210); chime(W(27, 'your'), 660, .08, 'бүтін')
# --- сегізаяқ
o = en(S(28) - .25, S(29) - .1, .3, .3); body += F(wh, 250, 700) * o * (.6 + .4 * np.sin(2 * np.pi * .5 * t)) * .07; EV.append(('су', S(28), 2)); whoosh(S(28) - .3, .8, .10, 250, 1100, 'су')
for k in range(16): bub(S(28) - .1 + k * .15 + .08 * rng.random(), .04 + .05 * rng.random())
swish(S(29) - .1, .06); k = W(29, 'behind') - .1
while k < E(29): zap(k, .025 + .02 * rng.random()); k += .07 + .1 * rng.random()
for k, f in enumerate((523, 784)): chime(W(29, 'no') + k * .1, f, .08, 'бүтін')
g_, s_ = W(30, 'gone'), W(30, 'still'); vanish(g_ - .05, .10); pop(g_ - .05, .12, 210); pop(s_ - .05, .14, 600); chime(s_, 660, .08, 'нүкте'); swish(S(31), .05); swish(E(31) - .4, .05)
# --- әуен: жұмсақ клавиш + пэд, жылы мажор
def note(m, d=5.):
    f = 440 * 2 ** ((m - 69) / 12); q = Q(d); return sum(a * np.sin(2 * np.pi * f * h * (1 + .0004 * h * h) * q) * np.exp(-q * (.6 + .5 * h) * (f / 260) ** .4) for h, a in ((1, 1), (2, .30), (3, .10), (4, .04))) * np.minimum(q / .012, 1) * np.clip((d - q) / .5, 0, 1)
A = [(48, 64, 67, 71), (45, 60, 67, 72), (41, 60, 64, 69), (43, 62, 67, 71)]; M = [(45, 60, 64, 71), (41, 60, 64, 69), (50, 60, 65, 69), (43, 59, 62, 69)]; bar = 3.9; x0 = .1; k = 0
while x0 < T['duration'] - 1:
    ch = (M if S(13) - 1 < x0 < S(19) - 1 else A)[k % 4]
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
