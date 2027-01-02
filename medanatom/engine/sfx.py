"""sfx.py — ортақ дыбыс жинағы. Роликте: import os; exec(open(os.path.dirname(os.path.abspath(__file__)) + '/../../engine/sfx.py').read()); … ; music(tr=-2, bar=4.2, minor=(5, 8))"""
import json, os, re, numpy as np
D0 = os.path.dirname(os.path.abspath(__file__)); SLUG = os.path.basename(D0); src = open(D0 + '/../nasal-cycle/sound.py').read()
src = src.replace('out/nasal-cycle', 'out/' + SLUG); exec(src[:src.index('# --- тәжірибе')])
s2 = open(D0 + '/../swallow/sound.py').read(); exec(s2[s2.index('def gulp'):s2.index('# --- тәжірибе (үз')])
s3 = open(D0 + '/../piercing/sound.py').read(); exec(s3[s3.index('def cling'):s3.index('# --- хук')])
def blow(a, d, g):   # қымтылған еріннен ақырын дем шығару
    q = Q(d); put(body, a, unit(F(nz(d), 900, 3000) * np.sin(np.pi * np.clip(q / d, 0, 1)) ** .7), g); EV.append(('дем', a + .2, d - .4))
def sizzle(a, d, g):   # шоқтың шытырлауы
    q = Q(d); put(body, a, unit(F(nz(d), 1400, 6000) * np.sin(np.pi * np.clip(q / d, 0, 1)) ** .6 * (.45 + .55 * (F(nz(d), 5, 60) > 0))), g); [put(body, a + d * rng.random(), unit(F(nz(.02), 1500, 7000) * np.exp(-Q(.02) * 260)), g * (.8 + 1.2 * rng.random())) for _ in range(int(d * 22))]; EV.append(('шоқ', a, d))
def inhale(a, d, g):   # ауыз арқылы ішке тарту: биіктей түсетін ауа
    q = Q(d); e = np.sin(np.pi * np.clip(q / d, 0, 1)) ** .8; x = F(nz(d), 500, 1500) * (1 - q / d) + F(nz(d), 1000, 3200) * (q / d); put(body, a, unit(x * e), g); EV.append(('ішке тарту', a, d))
def brush(a, b, g, dt=.70):   # кірпікшелер: жұмсақ сыпыру
    for x in np.arange(a, b - .2, dt): q = Q(dt * .8); put(body, x, unit(F(nz(dt * .8), 900, 4200) * np.sin(np.pi * q / (dt * .8)) ** 2), g); EV.append(('сыпыру', x, dt * .8))
def cough(a, g):
    for k, (dt, w_) in enumerate(((0, 1.), (.30, .8))):
        d = .24; q = Q(d); v_ = np.sin(2 * np.pi * (260 * q - 260 * q * q)) + .6 * np.sin(2 * np.pi * (520 * q - 500 * q * q)); put(body, a + dt, unit(F(nz(d), 450, 3400) * np.exp(-q * 14) + .28 * v_ * np.exp(-q * 18) * (.6 + .4 * F(nz(d), 20, 90))) * np.minimum(q / .004, 1), g * w_); EV.append(('жөтел', a + dt, .12))
def beat(a, b, g, dt=.84):
    for x in np.arange(a, b, dt):
        for o, f, k in ((0, 330, 1.), (.17, 420, .65)): q = Q(.15); put(body, x + o, np.sin(2 * np.pi * f * q * (1 - 1.1 * q)) * np.exp(-q * 27) * np.minimum(q / .004, 1) + .25 * F(nz(.15), 300, 1100) * np.exp(-q * 34), g * k)
        EV.append(('жүрек', x, .3))
def tear(a, g): q = Q(.12); put(body, a, unit(F(nz(.12), 700, 4200) * np.exp(-q * 42)), g); bub(a + .02, g * .8); EV.append(('қабырға', a, .1))
def snap(a, g): q = Q(.10); put(body, a, unit(np.sin(2 * np.pi * 880 * q * (1 - q)) * np.exp(-q * 50) + .5 * F(nz(.1), 1200, 5000) * np.exp(-q * 110)), g); EV.append(('жабысу', a, .08))
ring = lambda a, fs, g, d=.12: [chime(a + d * k, f, g, 'белгі') for k, f in enumerate(fs)]
def squeeze(a, d, g):   # бұлшықеттің сығылуы: серпімді, төмендейтін созылма дыбыс
    q = Q(d); e = np.sin(np.pi * np.clip(q / d, 0, 1)) ** .8; f = 300 + 90 * np.sin(np.pi * q / d); ph = 2 * np.pi * np.cumsum(f) / SR_; x = np.sign(np.sin(ph)) * .35 + np.sin(ph * 1.5) * .4; x = F(x * (.5 + .5 * np.abs(F(nz(d), 8, 40)) / .1).clip(0, 1.4), 300, 1500) + .5 * unit(F(nz(d), 500, 2400)) * .25; put(body, a, unit(x * e), g); EV.append(('сығылу', a, d))
def flow(a, d, g):   # қан ағысы: толқынды су сыбдыры
    q = Q(d); put(body, a, unit(F(nz(d), 350, 1500) * (.45 + .55 * np.sin(2 * np.pi * 1.2 * q) ** 2) * np.minimum(1, np.minimum(q, d - q) / .3).clip(0)), g); EV.append(('ағыс', a, d))
def rumble(a, d, g):   # ішек күркілі: көпіршікті, ирек
    q = Q(d); f = 330 + 120 * np.sin(2 * np.pi * 2.3 * q) + 60 * np.sin(2 * np.pi * 5.1 * q); x = np.sin(2 * np.pi * np.cumsum(f) / SR_) * (F(nz(d), 6, 22) > 0) ; x = F(x, 250, 1400); put(body, a, unit(x * np.sin(np.pi * q / d) ** .7), g); [bub(a + d * rng.random(), g * .5) for _ in range(8)]; EV.append(('ішек', a, d))
def step(a, g): q = Q(.10); put(body, a, unit(F(nz(.10), 300, 1600) * np.exp(-q * 55)), g); EV.append(('қадам', a, .08))
SR_ = len(Q(1.0))
def air_(a, d, g): q = Q(d); put(body, a, unit(F(nz(d), 700, 3200) * np.sin(np.pi * np.clip(q / d, 0, 1)) ** 1.2), g); EV.append(('ауа', a, d))
def rain(a, b, g):   # жаңбыр: жұмсақ сыбдыр + тамшылар
    d = b - a; q = Q(d); put(body, a, unit(F(nz(d), 1100, 5200) * np.minimum(1, np.minimum(q, d - q) / .5).clip(0)), g * .5); [put(body, x, unit(F(nz(.03), 1200, 5000) * np.exp(-Q(.03) * 160)), g * (.8 + 1.2 * rng.random())) for x in rng.uniform(a, b - .1, int(d * 16))]; EV.append(('жаңбыр', a + .5, d - 1))
def strike(a, g, d=1.6):   # найзағай: шарт еткен сытыр, артынан күркір (телефонда естілетін 200–1200 Гц)
    q = Q(.30); put(body, a, unit(F(nz(.30), 900, 6500) * np.exp(-q * 16) * (.35 + .65 * (F(nz(.30), 20, 140) > 0))), g)
    for o in (.05, .11, .19): r = Q(.05); put(body, a + o, unit(F(nz(.05), 1200, 6000) * np.exp(-r * 90)), g * .6)
    thunder(a + .10, d, g * .62); EV.append(('найзағай', a, .25))
def thunder(a, d, g):
    q = Q(d); e = np.minimum(q / .05, 1) * np.exp(-q * 2.6 / d) * (.55 + .45 * np.clip(F(nz(d), 2, 9) / .05, -1, 1)) * np.minimum(1, (d - q) / .3).clip(0); put(body, a, unit((F(nz(d), 170, 700) + .35 * F(nz(d), 600, 1500)) * e), g); EV.append(('күркір', a + .1, d * .5))
def crackle(a, b, g):   # тері бетімен жүгірген ток
    d = b - a; q = Q(d); put(body, a, unit(F(nz(d), 1500, 6500) * (F(nz(d), 30, 160) > .0) * (.5 + .5 * np.sin(2 * np.pi * 7 * q) ** 2) * np.minimum(1, np.minimum(q, d - q) / .12).clip(0)), g); EV.append(('ток', a, d))
def hiss(a, d, g): q = Q(d); put(body, a, unit(F(nz(d), 2200, 7500) * np.minimum(q / .06, 1) * np.exp(-q * 2.2 / d * 1.6) * np.minimum(1, (d - q) / .2).clip(0)), g); EV.append(('бу', a, d * .6))
def knock(x, g, k=1.):
    for o, f, m in ((0, 330, 1.), (.20, 420, .65)): q = Q(.15); put(body, x + o, np.sin(2 * np.pi * f * q * (1 - 1.1 * q)) * np.exp(-q * 27) * np.minimum(q / .004, 1) + .25 * F(nz(.15), 300, 1100) * np.exp(-q * 34), g * m * k)
    EV.append(('жүрек', x, .3))
BT_, PH_ = .9, .33
def pulse(a, b, g, org=0., k=lambda x: 1.): [knock(x, g, k(x)) for x in org + PH_ + BT_ * np.arange(0, 200) if a <= x < b]
def flat(a, b, g): q = Q(b - a); put(body, a, .7 * np.sin(2 * np.pi * 740 * q) * np.minimum(1, np.minimum(q, (b - a) - q) / .06).clip(0), g); EV.append(('түзу сызық', a, b - a))
WN = lambda i, w, n: [x['s'] for x in L[i]['words'] if x['w'].lower().startswith(w)][n]
def boing(a, g, f=300): q = Q(.34); put(body, a, np.sin(2 * np.pi * np.cumsum(f * (1 + .9 * q / .34) * (1 + .10 * np.sin(2 * np.pi * 15 * q))) / SR_) * np.exp(-q * 9) * np.minimum(q / .004, 1), g); EV.append(('серпу', a, .2))
def giggle(a, g, n=4, f=620):   # кейіпкердің күлкісі
    for k in range(n): q = Q(.10); fr = f * (1.12 - .05 * k) * (1 + .18 * np.sin(np.pi * q / .10)); ph = 2 * np.pi * np.cumsum(fr) / SR_; put(body, a + .125 * k, (np.sin(ph) + .5 * np.sin(2 * ph) + .25 * np.sin(3 * ph)) * np.sin(np.pi * q / .10) ** .7, g)
    EV.append(('күлкі', a, .125 * n))
def crunch(a, d, g):   # сүйек қытырлауы
    for x in np.arange(a, a + d, .055): x += .03 * rng.random(); q = Q(.045); put(body, x, unit(F(nz(.045), 700, 4200) * np.exp(-q * 110)), g * (.5 + .7 * rng.random()))
    EV.append(('қытыр', a, d))
def pour(a, d, g):   # су құйылуы
    q = Q(d); put(body, a, unit(F(nz(d), 500, 2600) * (.6 + .4 * F(nz(d), 5, 30) / .1).clip(0, 1.6) * np.minimum(1, np.minimum(q, d - q) / .15).clip(0)), g); [bub(a + d * rng.random(), g * .8) for _ in range(int(d * 9))]; EV.append(('су', a, d))
def splash(a, g): q = Q(.7); put(body, a, unit(F(nz(.7), 500, 5000) * np.exp(-q * 6) * np.minimum(q / .01, 1)), g); [drip(a + .15 + .5 * rng.random(), g * .5, 700 + 600 * rng.random()) for _ in range(7)]; EV.append(('шалп', a, .4))
def clock(a, b, g, dt=.5): [tap(x, g * (1 if k % 2 else .7)) for k, x in enumerate(np.arange(a, b, dt))]
def phone(a, g, n=2):
    for k in range(n):
        for j in range(8): chime(a + .9 * k + .045 * j, 1480 if j % 2 else 1175, g, 'телефон', .12)
def grow(a, d, g, f=300):   # өсу: көтерілетін жұмсақ үн
    q = Q(d); put(body, a, (np.sin(2 * np.pi * np.cumsum(f * (1 + 1.0 * q / d)) / SR_) + .3 * np.sin(4 * np.pi * np.cumsum(f * (1 + 1.0 * q / d)) / SR_)) * np.sin(np.pi * q / d) ** .8, g); EV.append(('өсу', a, d))
def music(tr=0, bar=3.9, minor=(5, 8), gm=.25):
    s = open(D0 + '/../missing-tendon/sound.py').read(); s = s[s.index('# --- әуен'):].replace('S(18) - 1 < x0 < S(22) - 1', f'S({minor[0]}) - 1 < x0 < S({minor[1]}) - 1').replace('GB, GM = .62, .40', f'GB, GM = .62, {gm}').replace('bar = 3.9', f'bar = {bar}; A = [tuple(m + ({tr}) for m in c) for c in A]; M = [tuple(m + ({tr}) for m in c) for c in M]'); exec(s, globals())
