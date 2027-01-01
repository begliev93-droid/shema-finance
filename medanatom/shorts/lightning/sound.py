"""Дыбыс: өте бәсең әуен (өз синтезіміз) + жаңбыр, найзағай, күркір, ток сытыры, бу, жүрек (ЭКГ-мен дәл), CPR. Телефон динамигіне есептелген"""
import json, os, re, numpy as np
D0 = os.path.dirname(os.path.abspath(__file__)); src = open(D0 + '/../nasal-cycle/sound.py').read()
src = src.replace('out/nasal-cycle', 'out/lightning'); exec(src[:src.index('# --- тәжірибе')])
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
# --- хук
rain(0, S(1) + .1, .030); strike(.0, .30, 1.9); ring(W(0, 'five') - .15, (523, 659, 784), .06); h_ = W(0, 'hit') - .45; strike(h_, .32, 1.7); crackle(h_ + .1, h_ + 1.3, .07); [pop(W(0, 'nine') - .15 + .05 * k, .09, 494 * 1.06 ** k) for k in range(10)]
# --- тері бетімен
rain(S(1), S(2) - .1, .024); strike(S(1) + .3, .24, 1.1); r_ = W(1, 'race') - .2; crackle(r_, W(1, 'instead') + 1.1, .08); pop(W(1, 'instead') - .1, .12, 587)
[bub(S(2) + .1 + .16 * k, .09) for k in range(6)]; e_ = W(2, 'steam') - .25; crackle(e_ - .35, e_ + .5, .09); hiss(e_, 2.0, .15)
# --- күркір, құлақ жарғағы
rain(S(3), W(3, 'shock') - .1, .024); strike(S(3) + .25, .30, 2.4); w_ = W(3, 'shock') - .1; whoosh(w_, .9, .12); b_ = W(3, 'burst') - .1; tear(b_, .20); clap(b_, .18, 260, 'жарғақ'); [chime(b_ + .25 + .01 * k, 2093 * (1 + .004 * k), .022, 'шыңыл') for k in range(3)]
# --- папоротник
whoosh(S(4) - .15, .5, .07); f_ = W(4, 'within') + .4; [snap(f_ + .13 * k, .045) for k in range(14)]; ring(W(4, 'red') - .15, (440, 554, 659), .07); pop(W(4, 'burn') - .5, .12, 587); tap(W(4, 'doctors') - .1, .12); vanish(W(4, 'two') - .1, .09)
# --- аяқ
whoosh(S(5) - .15, .5, .07); c_ = W(5, 'cold') - .15; air_(c_, 1.8, .07); ring(c_, (1319, 1175, 988, 880), .045, .14); clap(W(5, 'refuse') - .1, .13, 200, 'белгі'); ring(W(5, 'usually') - .1, (523, 659, 784), .06); [step(W(5, 'wake') + .32 * k, .10) for k in range(4)]
# --- жүрек: экрандағы ЭКГ-мен дәл
s_, x_, r_ = W(6, 'giant') - .2, W(6, 'stop') - .1, W(6, 'restarts') - .2; pulse(S(6), x_, .20); strike(s_, .24, .9); clap(x_, .18, 180, 'тоқтау'); flat(x_ + .25, W(6, 'strange') - .1, .035); pulse(r_, S(7), .24, r_); ring(r_, (523, 659, 784), .05)
w_, x_ = W(7, 'without') - .2, W(7, 'stop') - .15; pulse(S(7), x_, .17, 0., lambda x: 1. if x < w_ else .6); pop(W(7, "brain's") - .15, .11, 494); clap(W(7, 'knocked') - .1, .12, 190, 'белгі'); clap(x_, .18, 170, 'тоқтау'); flat(x_ + .2, S(8) - .25, .035)
# --- CPR: 111 рет/мин, қолмен бірге
n_ = W(8, 'and') - .1; [(clap(x, .15, 210, 'массаж'), knock(x + .02, .09)) for x in (np.arange(0, 300) + .25) / 1.85 if S(8) < x < n_]; zap(n_ + .1, .07) if 'zap' in globals() else crackle(n_ + .1, n_ + .5, .06); tap(W(8, 'touch') - .05, .17); ring(W(8, 'touch') + .02, (659, 784, 988), .06)
# --- жеті рет
rain(S(9), S(10) - .1, .024); a_ = W(9, 'struck') - .9; [(strike(a_ + .34 * k, .17, .5), pop(a_ + .34 * k + .02, .09, 440 * 1.1 ** k)) for k in range(7)]; ring(W(9, 'he') - .1, (523, 659, 784, 1047), .07)
# --- жер тогы
rain(S(10), S(12) - .1, .024); n_ = W(10, 'nearby') - .45; strike(n_, .30, 1.7); crackle(W(10, 'reach') - .15, S(11) - .3, .08)
strike(S(11) + .2, .16, 1.0); i_ = W(11, 'inside') - .3; whoosh(i_, .5, .08); clap(W(11, 'house') - .1, .13, 240, 'есік'); tap(W(11, 'car') - .1, .15); n_ = W(11, 'never') - .1; strike(n_ + .15, .26, .9); clap(W(11, 'under') - .1, .12, 170, 'белгі')
# --- сана
rain(S(12), S(13) - .1, .020); pop(S(12) - .05, .12, 659); strike(W(12, 'see'), .20, .35); [tap(W(12, w) - .06, .16) for w in ('one', 'two', 'three', 'four', 'five')]; thunder(W(12, "that's") - .42, 1.8, .15); ring(W(12, "that's") - .1, (523, 659, 784), .06)
# --- соңы
rain(S(13), DUR - .2, .022); [pop(W(13, w) - .2, .15, f) for w, f in (('run', 659), ('watch', 523))]; [step(W(13, 'run') + .12 * k, .09) for k in range(4)]; strike(W(13, 'storm') - .05, .18, .9); strike(W(13, 'watch') + .05, .16, 1.3)
src2 = open(D0 + '/../missing-tendon/sound.py').read(); tail_ = src2[src2.index('# --- әуен'):].replace("S(18) - 1 < x0 < S(22) - 1", "S(5) - 1 < x0 < S(8) - 1").replace('GB, GM = .62, .40', 'GB, GM = .62, .25')
exec(tail_)
