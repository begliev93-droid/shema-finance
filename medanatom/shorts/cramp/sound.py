#!/usr/bin/env python3
"""Дыбыс: өте бәсең әуен (өз синтезіміз) + жүрек соғысы, бұлшықеттің сығылуы, қан ағысы, шырыштың ыдырауы, ішек күркілі, жылу, жүгіру. Телефон динамигіне есептелген"""
import json, os, re, numpy as np
D0 = os.path.dirname(os.path.abspath(__file__)); src = open(D0 + '/../nasal-cycle/sound.py').read()
src = src.replace('out/nasal-cycle', 'out/cramp'); exec(src[:src.index('# --- тәжірибе')])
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
# --- хук
beat(.05, W(0, 'muscle') - .6, .22); m = W(0, 'muscle') - .7; whoosh(m - .1, .7, .10); h_ = W(0, 'hard') - .25; squeeze(h_ - .3, 1.3, .15); clap(h_ + .02, .12, 180, 'сығылу'); vanish(W(0, 'cut') - .1, .07)
# --- танысу
ring(W(1, 'uterus') - .15, (523, 659, 784), .06); pop(S(1) + .3, .10, 523); pop(S(1) + .4, .08, 620); p_ = W(1, 'size') - .2; whoosh(p_ - .1, .6, .09); pop(p_ + .05, .15, 392); w_ = W(1, 'walls') - .35; whoosh(w_ - .1, .7, .10); squeeze(W(1, 'mostly') - .1, .9, .10); clap(W(1, 'muscle') - .02, .11, 170, 'белгі')
# --- шырыш
swell(W(2, 'grows') - .2, 1.8, .09); [pop(W(2, 'grows') + .22 * k, .05, 420 + 40 * k) for k in range(8)]; vanish(W(2, 'no') - .1, .06); ring(W(2, 'hormones') - .1, (784, 622, 494), .06, .14); b = W(2, 'breaks') - .5; [tear(x, .08 + .06 * rng.random()) for x in np.sort(b + 1.5 * rng.random(16))]
# --- простагландин
r = W(3, 'releases') - .2; [cling(r + .10 * k, .030, 1300 + 700 * rng.random(), 'сигнал') for k in range(14)]; ring(W(3, 'prosta') - .2, (659, 880), .07); pop(W(3, 'their') - .1, .11, 494); q_ = W(3, 'squeeze') - .12; clap(q_, .20, 170, 'сығылу'); squeeze(q_ - .02, 1.0, .19)
# --- толқын
for k in range(3): squeeze(S(4) - .1 + 1.7 * k, 1.1, .12); flow(S(4) + .35 + 1.7 * k, 1.3, .08)
ring(W(4, 'that') - .1, (659, 784, 1047), .06)
# --- қысылу
[cling(S(5) + .11 * k, .028, 1200 + 700 * rng.random(), 'сигнал') for k in range(12)]; squeeze(W(5, 'squeeze') - .2, 1.4, .18); v_ = W(5, 'blood') - .2; whoosh(v_ - .15, .8, .11); p_ = W(5, 'pinched') - .35; flow(v_ + .1, p_ - v_ + .3, .14); squeeze(p_, 1.0, .20); clap(p_ + .05, .13, 170, 'қысылу'); vanish(W(5, 'less') - .1, .07); beat(W(5, 'less') + .1, S(6) - .5, .17, .95); n_ = W(5, 'nerves') - .2; [zap(n_ + .22 * k, .06) for k in range(6)]
# --- өзің көр
ring(W(6, 'try') - .15, (523, 784), .07); q_ = W(6, 'press') - .2; whoosh(q_, .6, .09); clap(W(6, 'hard') - .05, .14, 190, 'басу'); creak(W(6, 'hard') + .05, 1.1, .07, 160, 210, 'басу'); l_ = W(6, 'let') + .05; vanish(l_, .08); pop(l_ + .1, .14, 660); ring(W(6, 'see') - .1, (784, 988), .06); u = W(6, 'uterus') - .35; whoosh(u - .1, .6, .09)
for k in range(3): squeeze(u + 1.15 * k, .8, .14)
# --- бел, сан
beat(S(7) - .1, S(8) - .4, .15, .9)
for x, f in ((W(7, 'back') - .7, 392), (W(7, 'thighs') - .6, 330)): whoosh(x, .8, .11); pop(x + .5, .13, f)
# --- ішек
[cling(W(8, 'chemicals') - .2 + .10 * k, .028, 1200 + 700 * rng.random(), 'сигнал') for k in range(11)]; g_ = W(8, 'gut') - .3; rumble(g_, 1.3, .10); rumble(W(8, "diarrhea") - .5, 1.2, .09); pop(W(8, 'nausea') - .2, .13, 440); pop(W(8, 'diarrhea') - .2, .13, 370)
# --- көмек
pop(S(9), .13, 523); h_ = W(9, 'heat') - .35; ring(h_, (523, 659, 784), .07); swell(h_, 1.6, .08); x = W(9, 'regular') - .5; ring(x - .2, (587, 740, 880), .06); [step(x + .37 * k, .16) for k in range(5)]; m_ = W(9, 'medicines') - .2; pop(m_, .14, 659); cling(m_ + .1, .05, 1500, 'дәрі'); b = W(9, 'block') - .3; swell(b, 1.0, .08); [pop(b + .5 + .13 * k, .06, 700 - 40 * k) for k in range(6)]; clap(W(9, 'just') - .1, .11, 200, 'белгі')
# --- маңыздысы
swell(S(10) - .1, 1.2, .07); chime(W(10, 'important') - .15, 440, .07, 'белгі'); p_ = W(10, 'pain') - .15; whoosh(p_, .7, .09); beat(p_ + .3, W(10, 'not') - .2, .20, .72); pop(W(10, 'school') - .2, .11, 440); pop(W(10, 'work') - .2, .11, 392); ring(W(10, 'not') - .05, (659, 784, 1047), .07)
# --- дәрігер
[pop(x, .13, f) for x, f in ((S(11), 392), (W(11, 'getting') - .1, 440), (W(11, 'medicine') - .1, 494))]; ring(W(11, 'see') - .1, (784, 988, 1175), .07); e_ = W(11, 'endo') - .25; [bub(e_ + .09 * k, .09) for k in range(10)]; clap(e_ + .05, .10, 170, 'белгі'); f_ = W(11, 'fibroids') - .25; whoosh(f_ - .2, .5, .09); pop(f_ + .1, .18, 262)
# --- шкала
ring(W(12, 'how') - .1, (523, 659), .06); o = W(12, 'one') - .1; n_ = W(12, 'ten') - .1; [pop(o + (n_ - o + .25) * k / 9, .10, 392 * 2 ** (k / 9)) for k in range(10)]
src2 = open(D0 + '/../missing-tendon/sound.py').read(); tail_ = src2[src2.index('# --- әуен'):].replace("S(18) - 1 < x0 < S(22) - 1", "S(4) - 1 < x0 < S(9) - 1").replace('GB, GM = .62, .40', 'GB, GM = .62, .25')
exec(tail_)
