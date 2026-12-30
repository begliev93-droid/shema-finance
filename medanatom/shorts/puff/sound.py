#!/usr/bin/env python3
"""Дыбыс: өте бәсең әуен (өз синтезіміз) + шылым шоғы, тыныс, кірпікшелердің сыбдыры, жөтел, жүрек соғысы, көпіршіктердің жарылуы, бұлт. Телефон динамигіне есептелген"""
import json, os, re, numpy as np
D0 = os.path.dirname(os.path.abspath(__file__)); src = open(D0 + '/../nasal-cycle/sound.py').read()
src = src.replace('out/nasal-cycle', 'out/puff'); exec(src[:src.index('# --- тәжірибе')])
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
# --- хук
sizzle(.02, 1.15, .13); inhale(.10, 1.4, .11); whoosh(1.3, 1.3, .10); beat(W(0, 'reaches') - .7, S(1) - .3, .20); b = W(0, 'brain') - .1; zap(b, .07); ring(b, (784, 1175), .07); whoosh(W(0, "let's") - .1, 1.0, .10)
# --- кірпікшелер
inhale(S(1) - .15, 1.6, .08); m = W(1, 'lined') - .2; whoosh(m - .3, .8, .11); brush(m + .2, S(2) - .1, .085); pop(W(1, 'called') - .1, .12, 587); swell(W(1, 'up') - .25, .9, .08); ring(W(1, 'out') - .1, (784, 988), .05)
sl = W(2, 'slows') - .3; blow(S(2) - .15, 1.8, .11); brush(S(2) + .2, sl, .07, .8); brush(sl + .2, W(2, 'keep'), .045, 1.15); vanish(W(2, 'die') - .25, .07); clap(W(2, 'die') + .1, .13, 170, 'өшу'); creak(W(2, 'dirt') - .1, .8, .09, 150, 210, 'күйе'); cough(W(2, 'cough') - .06, .24)
# --- терең тыныс
h_ = W(3, 'hundreds') - .3; inhale(W(3, 'take') - .1, 1.9, .15); whoosh(h_ - .2, .8, .11); [pop(h_ + .25 + .11 * k, .06, 420 + 45 * k) for k in range(9)]; o = W(3, 'oxygen') - .2; [bub(o + .13 * k, .07) for k in range(11)]; ring(o, (659, 880, 1047), .06)
# --- CO
c = W(4, 'carbon') - .2; blow(S(4) - .1, 1.6, .09); chime(c + .05, 330, .09, 'белгі'); gr = W(4, 'grabs') - .3
for x in (gr + .02, gr + 1.38, gr + 2.62): whoosh(x - .55, .6, .07); snap(x, .20); pop(x + .10, .10, 700)
clap(W(4, 'harder') - .9, .13, 190, 'белгі'); vanish(W(4, 'less') - .15, .06)
# --- никотин, ми
pop(W(5, 'nicotine') - .15, .13, 440); beat(S(5) + .6, W(5, 'up') - .1, .24); u = W(5, 'up') - .15; whoosh(u, 1.0, .12); b = W(5, 'brain') - .15; [zap(b + .1 * k, .05) for k in range(5)]; d = W(5, 'dopamine') - .4; ring(d, (784, 988, 1175, 1568), .07, .10); [cling(d + .4 + .12 * k, .03, 1700 + 500 * rng.random(), 'ұшқын') for k in range(7)]
m = W(5, 'wants') - .2; [pop(m + .698 * k, .13, 330) for k in range(2)]; beat(m, S(6) - .3, .20, .698)
# --- эмфизема
w_ = W(6, 'walls') - .1; h_ = W(6, 'big') + .2; swell(S(6) - .15, 1.1, .06); [tear(x, .09 + .06 * rng.random()) for x in np.sort(w_ + (h_ + .3 - w_) * rng.random(20))]; creak(w_ + .5, 1.6, .09, 150, 230, 'созылу'); clap(W(6, "emphysema") - .1, .19, 150, 'белгі'); blow(W(6, 'emphysema') + .3, 1.4, .08); clap(W(6, "don't") - .4, .13, 170, 'белгі')
# --- вейп
n = W(7, 'nothing') - .15; pop(S(7) - .05, .12, 523); inhale(S(7), n - S(7), .10); [bub(S(7) + .1 + .1 * k, .04) for k in range(10)]; blow(n + .2, 3.4, .13); ring(W(7, 'fewer') - .2, (659, 784), .05); chime(W(7, 'but') - .1, 440, .08, 'белгі')
whoosh(S(8) - .25, .9, .10); pop(W(8, 'nicotine') - .2, .14, 440); [pop(W(8, 'ultrafine') - .2 + .05 * k, .06, 700 + 60 * k) for k in range(8)]; cling(W(8, 'metals') - .28, .09, 900, 'металл'); cling(W(8, 'metals') - .10, .07, 700, 'металл'); q_ = W(8, 'and', 1) if W.__code__.co_argcount > 2 else W(8, 'long') - .15
vanish(q_ - .1, .06); swell(q_, 1.2, .07); pop(W(8, 'scientists') - .1, .11, 587)
# --- тоқтау
ring(W(9, 'good') - .15, (523, 659, 784), .07); s_ = W(9, 'stop') - .15; clap(s_ + .02, .20, 210, 'белгі'); whoosh(s_ + .1, .6, .10); d = W(9, 'days') - .15; [(pop(x, .12, 600), chime(x + .05, 1047, .05, 'белгі')) for x in (d + .75, d + 1.2, d + 1.65)]
m = W(9, 'months') - .35; whoosh(m - .2, .8, .09); brush(m + .7, S(10) - .3, .085); ring(W(9, 'hairs') - .05, (784, 988, 1175), .06)
swell(S(10) - .15, 1.3, .06); inhale(S(10) + .2, 1.5, .07); pop(W(10, 'risk') - .2, .11, 440); ring(W(10, 'half') - .45, (659, 880, 1047), .07)
sizzle(S(11) - .1, 1.1, .08); b = W(11, 'but') - .15; whoosh(b, .8, .10); inhale(b + .2, 1.6, .10); ring(W(11, 'stop') - .1, (784, 1047), .06)
[pop(W(12, w) - .1, .15, f) for w, f in (('smoke', 392), ('vape', 494), ('neither', 659))]; ring(E(12) - .02, (784, 1047), .06, .08)
src2 = open(D0 + '/../missing-tendon/sound.py').read(); tail_ = src2[src2.index('# --- әуен'):].replace("S(18) - 1 < x0 < S(22) - 1", "S(4) - 1 < x0 < S(9) - 1").replace('GB, GM = .62, .40', 'GB, GM = .62, .25')
exec(tail_)
