#!/usr/bin/env python3
"""Дыбыс: өте бәсең әуен (өз синтезіміз, Content ID жоқ) + вирус, кірпікше, қан, жүрек, жөтел дыбыстары + дауыс. Бәрі телефон динамигіне (>300 Гц) есептелген"""
import json, os, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly
D = os.path.dirname(os.path.abspath(__file__)); O = D + '/../../out/alko'; SR = 48000; T = json.load(open(D + '/timing.json')); N = int(T['duration'] * SR); t = np.arange(N) / SR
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
def breath(a, d, g, wide=True, n=None):   # танаумен дем алу: кең — жұмсақ, толық; тар — жіңішке, ысқырықты
    q = Q(d); e = np.sin(np.pi * np.clip(q / d, 0, 1) ** .75) ** 1.3; tu = 1 + .25 * LP(nz(d), 9) / .02
    x = F(nz(d), 380, 1700) + .45 * F(nz(d), 1700, 3600) if wide else .8 * F(nz(d), 1500, 2600, 3) + .35 * F(nz(d), 2600, 4200) + .25 * np.sin(2 * np.pi * np.cumsum(1900 + 120 * np.sin(2 * np.pi * 5 * q)) / SR) * .2 * np.abs(LP(nz(d), 30)) / .03
    put(body, a, unit(x * e * tu.clip(.5, 1.6)), g); EV.append((n or ('кең танау' if wide else 'тар танау'), a, d))
def flow(a, d, g, n='қан ағысы'):   # қан құйылуы: дүрсілмен толқитын шу
    q = Q(d); p = .45 + .55 * np.sin(np.pi * ((q * 1.15) % 1)) ** 2; x = F(nz(d), 260, 900) * p + .6 * LP(nz(d), 200) * p; put(body, a, unit(x) * np.clip(q / .3, 0, 1) * np.clip((d - q) / .4, 0, 1), g); EV.append((n, a, d))
def swell(a, d, g, up=True, n='ісіну'):   # су сіңген губка: созылған сықыр + көтерілетін үн
    q = Q(d); f = 230 + 210 * (q / d if up else 1 - q / d); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * .35 + .3 * np.sin(4 * np.pi * np.cumsum(f) / SR); put(body, a, unit(x * np.sin(np.pi * q / d) + .5 * F(nz(d), 300, 1000) * np.sin(np.pi * q / d)), g); EV.append((n, a, d))
    for u in np.arange(.05, d - .1, .13): bub(a + u + .05 * rng.random(), g * .25)
def drip(a, g=.1, f=900): q = Q(.16); put(body, a, np.sin(2 * np.pi * (f * q + 1800 * q * q)) * np.exp(-q * 26) * np.minimum(q / .002, 1), g); EV.append(('тамшы', a, .08))
def pulses(a, b, g, dt=.42):
    for x in np.arange(a, b, dt): zap(x, g); chime(x, 1320, g * .35, 'импульс', .3)
def heart(a, b, g0=1):
    for x in np.arange(a, b, 60 / 64.):
        for dt, f, g in ((0, 52, .12), (.30, 70, .08)): q = Q(.26); e = np.exp(-q / .055) * np.minimum(q / .006, 1); put(body, x + dt, LP(.35 * np.tanh(3 * np.sin(2 * np.pi * f * q) * e) + 4 * F(nz(.26), 180, 620) * e, 1000), g * g0)
        EV.append(('жүрек', x, .3))
def gulp(a, g, d=.62, n='жұту'):   # қылқ: тіл шертуі → сұйық «глуг» → төмен сырғу
    g = g * .6
    put(body, a, F(nz(.05), 700, 2600) * np.exp(-Q(.05) * 90), g * 2.2)
    for u, (dt, f0, f1, k) in enumerate(((.07, 240, 620, 1.), (.20, 330, 250, .8), (.33, 520, 300, .45))):
        q = Q(.17); f = f0 + (f1 - f0) * (q / .17) ** .7; x = np.sin(2 * np.pi * np.cumsum(f) / SR) + .45 * np.sin(4 * np.pi * np.cumsum(f) / SR); put(body, a + dt * d / .62, x * np.sin(np.pi * q / .17) ** 1.3, g * k)
    for u in range(5): bub(a + .12 + u * .07 * d / .62, g * .35)
    put(body, a + .3 * d / .62, unit(F(nz(.45), 350, 1100) * np.sin(np.pi * Q(.45) / .45) ** 2), g * .3); EV.append((n, a, d))
def clap(a, g, f=230, n='есік'):   # жұмсақ қақпақ жабылуы
    q = Q(.16); put(body, a, (np.sin(2 * np.pi * f * q) + .6 * np.sin(2 * np.pi * f * 2.3 * q)) * np.exp(-q * 34) + .8 * F(nz(.16), 500, 2200) * np.exp(-q * 70), g); EV.append((n, a, .1))
def hum(a, b, g, n='үн'):   # дауыс байламының дірілі: «а-а» форманттары
    d = b - a; q = Q(d); f = 118 * (1 + .012 * np.sin(2 * np.pi * 5 * q)); ph = 2 * np.pi * np.cumsum(f) / SR; x = sum(np.sin(k * ph) * (np.exp(-((k * 118 - 700) / 160) ** 2) + .6 * np.exp(-((k * 118 - 1150) / 180) ** 2) + .12) / 1.0 for k in range(1, 16)); put(body, a, unit(x * np.sin(np.pi * q / d)), g); EV.append((n, a, d))
def hic(a, g, k=1., n='ықылық'):   # көкет соққысы → кері кеткен дауысты дем → кілт үзілу. k — дауыс жиілігі (сәби жоғары)
    d = .13; q = Q(d); put(body, a - .02, np.sin(2 * np.pi * (150 * Q(.12) - 260 * Q(.12) ** 2)) * np.exp(-Q(.12) * 26), g * .7)
    f = k * (190 + 260 * (q / d) ** 1.4); ph = 2 * np.pi * np.cumsum(f) / SR; v = sum(np.sin(m * ph) * (np.exp(-((m * f - 520 * k) / 220) ** 2) + .55 * np.exp(-((m * f - 1750) / 380) ** 2) + .05) for m in range(1, 14))
    put(body, a, unit((v + .55 * F(nz(d), 700, 3200)) * (q / d) ** .7 * np.clip((d - q) / .004, 0, 1)), g)   # үні көтеріліп, 4 мс-та үзіледі
    c = Q(.09); put(body, a + d, (np.sin(2 * np.pi * 420 * k * c) + .5 * np.sin(2 * np.pi * 1130 * c)) * np.exp(-c * 75) + .5 * F(nz(.09), 900, 3500) * np.exp(-c * 130), g * .55); EV.append((n, a, .25))
def slam(a, g, n='есік'):
    clap(a, g, 190, n); q = Q(.4); put(body, a, (np.sin(2 * np.pi * 330 * q) + .6 * np.sin(2 * np.pi * 512 * q)) * np.exp(-q * 13) * np.minimum(q / .002, 1), g * .35)
def cough(a, g): [put(body, a + u * .26, unit(F(nz(.2), 380, 2000) * np.exp(-Q(.2) * 18) * np.minimum(Q(.2) / .006, 1)), g) for u in range(2)]; EV.append(('жөтел', a, .4))
def sneeze(a, g): breath(a - .05, .30, g * .5, n='түшкіру'); put(body, a + .34, unit(F(nz(.34), 900, 5200) * np.exp(-Q(.34) * 12) * np.minimum(Q(.34) / .008, 1)), g); EV.append(('түшкіру', a + .34, .2))
def under(a, b, g):   # су асты: бәсең гуіл + көпіршік
    global body
    body = body + (LP(pk, 520) * .8 + F(wh, 300, 900) * (.6 + .4 * np.sin(2 * np.pi * .33 * t)) * .25) * g * en(a, b, .4, .4); [bub(x + .3 * rng.random(), g * 2.2) for x in np.arange(a + .3, b - .3, .42)]; EV.append(('су', a + 1, 1.5))
def stream_(a, d, g): put(body, a, unit(F(nz(d), 420, 1500) * (.7 + .3 * np.sin(2 * np.pi * 2.3 * Q(d))) * np.sin(np.pi * Q(d) / d) ** .6), g); EV.append(('ағын', a, d))
def thud(a, g, n='соққы'):   # шынтақ үстелге тиді: ағаш дүңкілі + қысқа шерту
    q = Q(.4); put(body, a, unit(np.sin(2 * np.pi * (165 * q - 60 * q * q)) * np.exp(-q * 16) + .7 * np.sin(2 * np.pi * 372 * q) * np.exp(-q * 24) + .4 * np.sin(2 * np.pi * 690 * q) * np.exp(-q * 40) + .7 * F(nz(.4), 500, 2800) * np.exp(-q * 85)) * np.minimum(q / .001, 1), g); EV.append((n, a, .2))
def shock(a, d, g, n='ток'):   # ток: 100 Гц ырылдың жоғары гармоникалары + ретсіз сытыр
    q = Q(d); x = F(np.sign(np.sin(2 * np.pi * 100 * q)) * (.6 + .4 * np.sin(2 * np.pi * 13 * q)), 500, 2600) + .8 * F(nz(d), 1200, 4500) * (LP(nz(d), 40) > .012); put(body, a, unit(x * np.minimum(q / .01, 1) * np.clip((d - q) / (d * .6), 0, 1)), g); EV.append((n, a, d))
# --- уақыттар сахнамен бірдей
def squish(a, g, n='бөліну'): q = Q(.22); f = 210 + 260 * q / .22; put(body, a, unit(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * q / .22) ** 2 + .5 * F(nz(.22), 350, 1300) * np.sin(np.pi * q / .22) ** 3), g); EV.append((n, a, .2))
def beats(a, b, bpm, g):   # жүрек, жиілігі берілген
    for x in np.arange(a, b, 60 / bpm):
        for dt, f, k in ((0, 52, .12), (.24 * 90 / max(bpm, 90), 70, .08)): q = Q(.26); e = np.exp(-q / .055) * np.minimum(q / .006, 1); put(body, x + dt, LP(.35 * np.tanh(3 * np.sin(2 * np.pi * f * q) * e) + 4 * F(nz(.26), 180, 620) * e, 1000), k * g)
        EV.append(('жүрек', x, .3))
stream_(0, 1.05, .10); [bub(u * .11, .05) for u in range(9)]; chime(.02, 1568, .06, 'шыны'); chime(1.05, 1760, .05, 'шыны'); clap(W(0,'сто') - .1, .12, 260, 'белгі'); whoosh(W(0,'алкоголь') - .4, .6, .09)
gulp(S(1) - .1, .14); [tick(S(1) + u * .5, .05) for u in range(3)]; pop(W(1,'желудке') - .15, .11, 440); whoosh(W(1,'тонкой') - .4, .8, .07); pop(W(1,'тонкой') - .15, .11, 520)
stream_(S(2), E(2) - S(2), .06); [bub(W(2,'быстрее') - .4 + u * .07, .06) for u in range(10)]
beats(S(3), E(3), 92, .7); flow(S(3), E(3) - S(3), .08); chime(W(3,'мозга') - .2, 988, .06, 'белгі')
pulses(S(4), W(4,'слабее'), .04); vanish(W(4,'слабее') - .15, .10); pop(W(4,'мозжечок') - .15, .11, 480); creak(W(4,'шатается') - .5, 1.0, .10)
beats(S(5), W(5,'морозе'), 96, .7); flow(S(5), 1.8, .09); swell(W(5,'тепло') - .3, .7, .05); breath(W(5,'морозе') - .3, 2.4, .08, False, 'жел'); [chime(W(5,'морозе') + u * .33, 2093 + 90 * (u % 3), .025, 'қар', .4) for u in range(6)]
[tick(S(6) - .1 + u * .5, .07) for u in range(3)]; chime(W(6,'гормону') - .2, 880, .06, 'белгі'); clap(W(6,'гормону') + .45, .11, 180, 'тежеу'); stream_(W(6,'почки'), E(6) - W(6,'почки'), .08); [drip(W(6,'почки') + .2 + u * .35, .08, 800 + 60 * u) for u in range(6)]
whoosh(S(7) - .2, .8, .08); pop(W(7,'печень') - .15, .11, 420); swell(W(7,'медленно') - .15, .9, .05, False); [tick(x, .09) for x in np.arange(W(7,'сто') - .3, E(7) + .1, .25)]; chime(W(7,'трёх') - .15, 784, .07, 'белгі')
pop(W(8,'кофе') - .1, .11, 400); pop(W(8,'душ') - .35, .11, 520); clap(W(8,'не') - .15, .14, 170, 'белгі'); clap(W(8,'не') - .03, .14, 160, 'белгі')
whoosh(S(9) - .3, .9, .10); [bub(S(9) + .3 + u * .24, .04) for u in range(14)]; clap(W(9,'токсичное') - .2, .15, 160, 'белгі'); chime(W(9,'обезвредить') - .5, 1047, .07, 'белгі')
[tick(S(10) - .1 + u * .5, .07) for u in range(3)]; breath(S(10) + .6, 1.8, .06, n='дем'); [zap(W(10,'теперь') + .2 + u * .42, .06) for u in range(7)]; vanish(W(10,'отдых') - .1, .08)
chime(S(11), 1319, .07, 'таң'); chime(S(11) + .3, 1568, .06, 'таң'); beats(S(11) + .6, E(11), 88, .7); thud(W(11,'похмелье') - .15, .20, 'соққы')
drip(W(12,'потеря') - .1, .12); vanish(W(12,'плохой') - .1, .08); squish(W(12,'раздражённый') - .1, .12, 'асқазан'); swell(W(12,'воспаление') - .1, .9, .06); [pop(W(12, w) - .1, .09, f) for w, f in (('потеря', 440), ('плохой', 480), ('раздражённый', 520), ('воспаление', 560))]
gulp(W(13,'много') - .1, .13); thud(W(13,'быстро') - .1, .18, 'соққы'); breath(S(13), 1.3, .07, n='дем'); breath(W(13,'подавить'), 1.8, .06, False, 'әлсіз дем')
beats(S(14), E(14), 48, .8); [clap(W(14, w) - .15, .14, f, 'белгі') for w, f in (('разбудить', 240), ('редко', 210), ('кожа', 185))]; pop(W(14,'звони') - .3, .12, 520); [chime(x['s'] - .1, 1047, .07, 'белгі') for x in L[14]['words'] if x['w'].lower() == 'сто']
whoosh(W(15,'бок') - .55, .9, .11); chime(W(15,'бок') + .2, 988, .07, 'белгі'); breath(W(15,'бок') + .5, 1.6, .05, n='дем'); swell(W(15,'алкоголь'), E(15) - W(15,'алкоголь'), .06)
clap(W(16,'безопасной') - .2, .13, 180, 'белгі'); stream_(W(16,'меньше') - .3, 1.1, .07); clap(W(16,'руль') - .3, .17, 160, 'белгі'); pop(W(16,'утром') - .3, .10, 420)
chime(W(17,'ты') - .1, 784, .06, 'белгі'); pop(W(17,'алкоголем') - .15, .11, 440); pop(W(17,'без') - .15, .11, 520); pop(W(17,'напиши'), .11, 380)
# --- әуен: жұмсақ клавиш + пэд, жылы мажор
def note(m, d=5.):
    f = 440 * 2 ** ((m - 69) / 12); q = Q(d); return sum(a * np.sin(2 * np.pi * f * h * (1 + .0004 * h * h) * q) * np.exp(-q * (.6 + .5 * h) * (f / 260) ** .4) for h, a in ((1, 1), (2, .30), (3, .10), (4, .04))) * np.minimum(q / .012, 1) * np.clip((d - q) / .5, 0, 1)
A = [(48, 64, 67, 71), (45, 60, 67, 72), (41, 60, 64, 69), (43, 62, 67, 71)]; M = [(45, 60, 64, 71), (41, 60, 64, 69), (50, 60, 65, 69), (43, 59, 62, 69)]; bar = 3.9; x0 = .1; k = 0
while x0 < T['duration'] - 1:
    ch = (M if S(9) - 1 < x0 < S(16) - 1 else A)[k % 4]
    for j, m in enumerate((ch[0], ch[1], ch[2], ch[3], ch[2] + (12 if k % 2 else 0))): put(mus[:, j % 2], x0 + j * bar / 8 + .015 * rng.random(), note(m), .07 if j < 4 else .035); put(mus[:, 1 - j % 2], x0 + j * bar / 8, note(m), .042 if j < 4 else .02)
    e = np.clip((t - x0 + .8) / 1.8, 0, 1) * np.clip((x0 + bar + 1 - t) / 1.8, 0, 1)
    for m in ch: f = 440 * 2 ** ((m - 69) / 12); mus[:, 0] += .0075 * e * np.sin(2 * np.pi * f * .9985 * t + .4 * np.sin(.5 * t)); mus[:, 1] += .0075 * e * np.sin(2 * np.pi * f * 1.0015 * t + .4 * np.sin(.43 * t + 1))
    x0 += bar; k += 1
q = Q(2.4); mw = np.stack([(lambda ir: fftconvolve(mus[:, c], ir / np.sqrt((ir ** 2).sum()))[:N])(LP(nz(2.4), 3200) * np.exp(-q * 2.6)) for c in (0, 1)], 1); mus = (LP(mus.T, 3000).T * .75 + mw * .5) * np.clip((T['duration'] - t) / .8, 0, 1)[:, None]
# --- араластыру
q = Q(.35); ir = LP(nz(.35), 3500) * np.exp(-q * 16); ir /= np.sqrt((ir ** 2).sum()); body = body + .16 * fftconvolve(body, ir)[:N]
v, vr = sf.read(D + '/audio/voice.wav'); v = resample_poly(v, SR, vr)[:N]; v = np.pad(v, (0, N - len(v))); v = v / np.sqrt((v[np.abs(v) > .02] ** 2).mean()) * .13; ev = np.sqrt(fftconvolve(v ** 2, np.ones(9600) / 9600, 'same').clip(0)); GB, GM = .62, .25
hb = F(body, 900, 5000); bd = (body - .35 * hb * np.clip(ev / .05, 0, 1)) * (1 - .38 * np.clip(ev / .06, 0, 1)) * GB   # сөз кезінде эффект төмендейді, дауыссыз дыбыстардың жолағы босайды
ms = mus * (1 - .35 * np.clip(ev / .06, 0, 1))[:, None] * GM; x = v[:, None] + bd[:, None] + ms; f = int(.2 * SR); x[-f:] *= np.linspace(1, 0, f)[:, None]; x = np.tanh(x * 1.1) / 1.1; sf.write(O + '/mix.wav', x, SR)
# --- телефон моделі: дауысқа қатысты дБ
ph = lambda y: sosfilt(butter(4, 300, 'high', fs=SR, output='sos'), y); w = lambda y: np.sqrt(np.convolve(y ** 2, np.ones(1920) / 1920, 'same')); bv, vv, mv = w(ph(bd)), ph(v), w(ph(ms.mean(1))); ref = np.sqrt((vv[np.abs(v) > .02] ** 2).mean()); R = lambda y: round(float(20 * np.log10(y / ref + 1e-9)), 1); G = {}
for n, a, d in EV: G.setdefault(n, []).append(R(bv[int(a * SR):int((a + d) * SR) + 1].max()))
print('шың', round(np.abs(x).max(), 2), 'әуен', R(np.sqrt((mv ** 2).mean())), {n: (min(g), max(g)) for n, g in G.items()})
