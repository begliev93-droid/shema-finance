#!/usr/bin/env python3
"""Дыбыс: өте бәсең әуен (өз синтезіміз) + түнгі шегіртке, сағат тықылы, аяқ дыбысы, ағын, қысылу, үрлеу, жүрек соғысы, дабыл. Телефон динамигіне есептелген"""
import json, os, re, numpy as np
D0 = os.path.dirname(os.path.abspath(__file__)); src = open(D0 + '/../nasal-cycle/sound.py').read()
src = src.replace('out/nasal-cycle', 'out/prostate'); exec(src[:src.index('# --- тәжірибе')])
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
def cricket(a, b, g):   # түнгі шегіртке
    for x in np.arange(a, b, 1.15):
        for k in range(3): q = Q(.05); put(body, x + .075 * k, np.sin(2 * np.pi * 3900 * q) * np.sin(np.pi * q / .05) ** 2 * (.6 + .4 * np.sin(2 * np.pi * 90 * q)), g)
        EV.append(('шегіртке', x, .2))
def tick(a, b, g, dt=.5):   # сағат
    for k, x in enumerate(np.arange(a, b, dt)): q = Q(.04); put(body, x, np.sin(2 * np.pi * (1900 if k % 2 else 2400) * q) * np.exp(-q * 160) + .4 * F(nz(.04), 1500, 6000) * np.exp(-q * 200), g); EV.append(('сағат', x, .04))
def pee(a, d, g, thin=0):   # ағын: thin=1 — үзік-үзік, жіңішке
    q = Q(d); e = np.minimum(1, np.minimum(q, d - q) / .25).clip(0); m = 1 if not thin else (.25 + .75 * (F(nz(d), 1, 5) > 0)); put(body, a, unit(F(nz(d), 1100 if thin else 700, 4200 if thin else 3000) * e * m), g); [drip(a + d * rng.random(), g * .5, 700 + 500 * rng.random()) for _ in range(int(d * 5))]; EV.append(('ағын', a, d))
def jet(a, d, g, lo, hi):   # үрлеу
    q = Q(d); put(body, a, unit(F(nz(d), lo, hi) * np.minimum(1, q / .12) * np.minimum(1, (d - q) / .5).clip(0)), g); EV.append(('үрлеу', a, d))
def alarm(a, n, g):   # жұмсақ екі үнді дабыл
    for k in range(n): q = Q(.22); put(body, a + .30 * k, np.sin(2 * np.pi * (880 if k % 2 else 660) * q) * np.sin(np.pi * q / .22) ** .5 + .25 * np.sin(2 * np.pi * (1760 if k % 2 else 1320) * q) * np.sin(np.pi * q / .22), g); EV.append(('дабыл', a + .30 * k, .2))
# --- хук: түнгі үш
c_ = W(0, 'culprit') - .2; w_ = W(0, 'about') - .15; r_ = W(0, 'wrapped') - .15
cricket(.0, c_, .045); tick(.05, c_, .10); [step(W(0, 'up') - .1 + .33 * k, .15) for k in range(4)]; whoosh(c_ - .1, 1.0, .11); clap(w_ + .02, .16, 300, 'жаңғақ'); [clap(w_ + .25 + .12 * k, .07, 420 + 60 * k, 'жаңғақ') for k in range(2)]; whoosh(r_ - .15, .6, .09); pee(r_ + .1, 1.2, .07, 1); squeeze(r_ + .5, 1.0, .16); clap(W(0, 'worst') - .05, .12, 180, 'белгі')
# --- танысу
ring(W(1, 'prostate') - .15, (523, 659, 784), .07); pop(W(1, 'fluid') - .3, .11, 494); b = W(1, 'tube') - .2; pee(b, S(2) - b - .4, .11); pop(W(1, 'bladder') - .2, .12, 587); pop(W(1, 'middle') - .3, .13, 440)
# --- пончик
pop(S(2) - .1, .14, 392); pop(W(2, 'straw') - .2, .13, 660); [cling(W(2, 'donut') - .1 + .07 * k, .035, 1500 + 700 * rng.random(), 'себінді') for k in range(7)]; swell(W(2, 'grow') - .45, 1.2, .14); squeeze(W(2, 'grow') - .2, 1.0, .12)
# --- өсу
d = W(3, 'doubles') - .2; pee(S(3) - .1, 2.6, .06); swell(d, .9, .12); [pop(d + .12 * k, .09, 392 * 1.122 ** (2 * k)) for k in range(5)]; ring(W(3, 'normal') - .35, (659, 784), .06); whoosh(W(3, 'later') - .2, .7, .08); swell(W(3, 'growing') - .5, 1.3, .13); clap(W(3, 'again') - .05, .12, 170, 'белгі')
# --- неге
ring(S(4) - .05, (440, 587), .07); h = W(4, 'hormones') - .2; pop(W(4, 'age') - .2, .14, 440); pop(h, .14, 330); [cling(h + .10 * k, .030, 1200 + 700 * rng.random(), 'гормон') for k in range(14)]
# --- қысылу
chime(W(5, 'cruel') - .1, 330, .09, 'белгі'); z = W(5, 'zone') - .4; pee(S(5), W(5, 'squeezed') - .4 - S(5), .06); swell(z, 1.4, .11); q_ = W(5, 'squeezed') - .5; squeeze(q_, 1.1, .20); clap(q_ + .5, .15, 160, 'қысылу'); pee(q_ + .6, .9, .05, 1)
# --- өзің көр
ring(W(6, 'try') - .15, (523, 784), .07); pop(W(6, 'open') - .15, .13, 392); jet(W(6, 'blow') - .02, 1.75, .13, 350, 1500); pop(W(7, 'close') - .15, .12, 587); jet(W(7, 'blow') - .02, 2.0, .15, 1800, 5200); chime(S(8) + .1, 494, .07, 'белгі')
# --- қуық
beat(S(9) - .1, W(9, 'even') - .3, .16, .84); [squeeze(S(9) - .05 + 1.25 * k, .85, .13) for k in range(3)]; w = W(9, 'wall') - .25; swell(w, 1.1, .12); clap(W(9, 'thicker') - .05, .12, 160, 'белгі'); e = W(9, 'even') - .2; [(zap(e + .32 * k, .07), squeeze(e + .1 + .55 * k, .4, .10)) for k in range(4)]; y = W(9, 'why') - .35; ring(y + .05, (659, 784, 1047), .08); cricket(y, S(10) - .3, .045); tick(y + .2, S(10) - .3, .10)
# --- шаршаған қуық
squeeze(S(10), 1.0, .10); squeeze(S(10) + 1.4, .9, .08); pee(S(10) + .2, W(10, 'emptying') - S(10), .07, 1); vanish(W(10, 'emptying') + .3, .07); [drip(W(10, 'way') + .15 * k, .10, 800) for k in range(4)]; s = W(10, 'so') - .15; [step(s + .3 + .30 * k, .15) for k in range(4)]; swell(s + .8, 1.4, .09); pop(W(10, 'has') - .2, .13, 440)
# --- сандар
h = W(11, 'half') - .2; pop(S(11) - .05, .11, 392); [pop(h + .09 * k, .12, 440 * 1.122 ** k) for k in range(5)]; whoosh(W(11, 'past') - .2, .6, .09); n = W(11, 'nine') - .2; [pop(n + .05 * k, .11, 392 * 1.09 ** k) for k in range(9)]
# --- обыр емес
inhale(S(12) - .1, .8, .10); blow(W(12, 'breathe'), 1.0, .08); ring(W(12, 'not') - .1, (659, 784, 1047), .09); chime(W(12, 'but') - .1, 370, .08, 'белгі'); whoosh(W(12, 'but') - .1, .6, .08); pop(W(12, "don't") - .1, .12, 330); ring(W(12, 'checked') - .3, (784, 1047), .08)
# --- суық тию дәрісі
clap(S(13) - .05, .15, 260, 'қорап'); cough(W(13, 'cold') - .5, .15); m = W(13, 'decongestants') - .2; whoosh(m - .1, .6, .09); pee(m + .1, W(13, 'tighten') - m, .07); squeeze(W(13, 'tighten') - .3, 1.3, .20); clap(W(13, 'tighten') + .4, .14, 160, 'қысылу')
# --- көмек
ring(S(14) - .05, (523, 659, 784), .08); pop(W(14, 'pills') - .3, .13, 660); r = W(14, 'relax') - .2; blow(r, 1.2, .08); pee(r + .3, W(14, 'drinking') - r - .8, .10); o = W(14, 'others') - .15; ring(o, (659, 880), .06); vanish(o + .4, .08); d = W(14, 'drinking') - .35; clap(d + .05, .13, 520, 'стақан'); [drip(d + .3 + .22 * k, .11, 650 + 60 * k) for k in range(7)]; cricket(d, S(15) - .3, .04)
# --- жедел
swell(S(15) - .1, 1.4, .10); e = W(15, 'emergency') - .35; alarm(e, 6, .06); beat(S(15), S(16) - .4, .20, .62); clap(W(15, "don't") - .1, .15, 170, 'белгі')
# --- сұрақ
cricket(S(16) - .1, T['duration'] - .5, .045); tick(S(16), W(16, 'zero') - .2, .08); ring(W(16, 'how') - .1, (523, 659), .06); [pop(W(16, w) - .12, .16, f) for w, f in (('zero', 392), ('one', 494), ('more', 659))]
src2 = open(D0 + '/../missing-tendon/sound.py').read(); tail_ = src2[src2.index('# --- әуен'):].replace("S(18) - 1 < x0 < S(22) - 1", "S(4) - 1 < x0 < S(9) - 1").replace('GB, GM = .62, .40', 'GB, GM = .62, .25')
exec(tail_)
