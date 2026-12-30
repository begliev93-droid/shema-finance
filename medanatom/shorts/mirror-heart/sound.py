#!/usr/bin/env python3
"""Дыбыс: өте бәсең әуен (өз синтезіміз) + жүрек соғысы, ағзалардың аударылуы, айна сыңғыры, кірпікшелер мен ағын, тиын, рентген. Телефон динамигіне есептелген"""
import json, os, re, numpy as np
D0 = os.path.dirname(os.path.abspath(__file__)); src = open(D0 + '/../nasal-cycle/sound.py').read()
src = src.replace('out/nasal-cycle', 'out/mirror-heart'); exec(src[:src.index('# --- тәжірибе')])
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
def turn(a, g=.12):   # ағзаның аударылуы: сырғу + жұмсақ «плюх»
    whoosh(a, .6, g); squeeze(a + .1, .5, g * .8); clap(a + .55, g, 210, 'аударылу')
def cilia(a, b, g):   # айналған кірпікшелер: дірілдеген су
    d = b - a; q = Q(d); e = np.minimum(1, np.minimum(q, d - q) / .3).clip(0); put(body, a, unit(F(nz(d), 500, 2600) * (.45 + .55 * np.sin(2 * np.pi * 9 * q) ** 2) * e), g); [drip(a + d * rng.random(), g * .5, 800 + 600 * rng.random()) for _ in range(int(d * 4))]; EV.append(('кірпікше', a, d))
def shutter(a, g):   # рентген: зуыл + сырт
    q = Q(.5); put(body, a, unit((np.sin(2 * np.pi * 420 * q) + .5 * np.sin(2 * np.pi * 840 * q)) * np.minimum(1, q / .1) * np.minimum(1, (.5 - q) / .05).clip(0)), g * .5); clap(a + .5, g, 900, 'рентген'); clap(a + .58, g * .7, 600, 'рентген')
# --- хук
q_ = W(0, 'wrong') - .45
clap(W(0, 'hand') - .05, .13, 180, 'алақан'); beat(.15, q_, .22, .87); pop(W(0, 'one') - .2, .13, 494); ring(W(0, 'twelve') - .2, (523, 659), .06); turn(q_, .14); beat(q_ + .7, S(1) - .1, .20, .87)
# --- құпия
ring(S(1) - .05, (659, 784, 988), .06); beat(S(1) + .4, S(2) - .2, .13, .87); pop(W(1, 'almost') - .2, .13, 440); whoosh(W(1, 'tip') - .3, .5, .09); clap(W(1, 'left', 1) - .1, .11, 260, 'белгі')
# --- декстрокардия
e = W(2, 'tip') - .1; turn(e, .13); beat(S(2) + 1.4, S(3) - .2, .13, .87); whoosh(e + .45, .4, .07); ring(W(2, 'dextro') - .2, (440, 554, 659), .07)
# --- айна
turn(S(3) + .5, .12); whoosh(W(3, 'but') - .1, .7, .08); turn(W(3, 'liver') - .2, .14); turn(W(3, 'stomach') - .2, .14); rumble(W(3, 'stomach') + .5, .7, .10); w = W(3, 'whole') - .15; whoosh(w, .5, .10); [cling(w + .15 + .06 * k, .045, 1500 * 1.12 ** k, 'айна') for k in range(9)]; ring(W(3, 'mirror') - .2, (784, 988, 1175), .07)
# --- ұрық
ring(S(4) - .05, (440, 587), .06); e = W(4, 'embryo') - .25; pop(e, .13, 587); swell(e + .1, .9, .08); beat(e + 1.0, S(5) - .3, .07, .55); r = W(4, 'grain') - .4; whoosh(r, .5, .09); clap(r + .4, .13, 700, 'күріш'); clap(r + .52, .07, 820, 'күріш')
# --- кірпікшелер
h = W(5, 'spinning') - .2; f = W(5, 'push') - .2; vanish(S(5), .08); cilia(h, f, .10); cilia(f, S(6) - .2, .15); whoosh(f, .8, .10); ring(W(5, 'side') - .8, (659, 880), .07)
# --- тышқан
r = W(6, 'reversed') - .3; [cling(S(6) + .1 + .11 * k, .05, 2300 + 350 * (k % 2), 'тышқан') for k in range(4)]; cilia(S(6), r + .2, .11); swell(r, .7, .11); cilia(r + .4, W(6, 'organs') - .2, .15); turn(W(6, 'organs') + .1, .15); ring(W(6, 'flipped') + .1, (523, 659, 784), .07)
# --- тиын
c = W(7, 'coin') - .45; cilia(S(7) - .1, S(7) + 1.3, .11); vanish(S(7) + .8, .09); cling(c, .13, 1900, 'тиын'); [cling(c + .18 + .10 * k, .045, 1700 + 120 * (k % 2), 'тиын') for k in range(11)]; h = W(7, 'half') - .25; clap(h - .05, .13, 520, 'тиын'); pop(h + .2, .13, 440); pop(h + .4, .13, 587); beat(h + .6, S(8) - .2, .12, .87)
# --- қауіпті ме
chime(S(8), 330, .08, 'белгі'); beat(S(8) + .6, W(8, 'some') - .2, .12, .87); ring(W(8, 'everything') - .2, (523, 659, 784), .07); x = W(8, 'some') - .1; shutter(x, .13); ring(W(8, 'x-ray') - .1, (988, 1175), .06)
# --- тек жүрек
beat(S(9), S(10) - .3, .17, .87); chime(W(9, 'other') - .2, 294, .08, 'белгі'); whoosh(W(9, 'doctors') - .2, .5, .09); cling(W(9, 'doctors'), .05, 1500, 'лупа')
# --- соқырішек
a = W(10, 'appendix') - .1; h = W(10, 'here') - .1; clap(W(10, 'fool') - .05, .12, 200, 'белгі'); rumble(S(10), 1.4, .07); [zap(a + .55 * k, .07) for k in range(4)]; turn(h, .14); [zap(h + .7 + .5 * k, .06) for k in range(2)]; ring(W(10, 'tell') - .15, (659, 784, 1047), .07)
# --- өзің тексер: үзілісте тек баяу соғыс
ring(S(11) - .05, (523, 784), .07); pop(W(11, 'press') - .2, .13, 440); clap(W(11, 'press') + .3, .10, 180, 'алақан'); u = W(11, 'hold') - .15; pop(u, .11, 392); beat(u + .7, S(12) - .3, .15, 1.0); ring(S(12) - .3, (659, 988), .07)
beat(S(12) + .1, S(13) - .2, .18, .87); [pop(W(12, 'tap') - .05 + .3 * k, .10, 330) for k in range(2)]; ring(W(12, 'normal') - .3, (659, 784, 1047), .08)
# --- сұрақ
ring(S(13) - .05, (523, 659), .06); [pop(W(13, w) - .12, .16, f) for w, f in (('left', 494), ('right', 392), ('or', 659))]; beat(S(13) + 2.2, T['duration'] - .3, .12, .87)
src2 = open(D0 + '/../missing-tendon/sound.py').read(); tail_ = src2[src2.index('# --- әуен'):].replace("S(18) - 1 < x0 < S(22) - 1", "S(4) - 1 < x0 < S(8) - 1").replace('GB, GM = .62, .40', 'GB, GM = .62, .25')
exec(tail_)
