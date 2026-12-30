#!/usr/bin/env python3
"""Дыбыс: өте бәсең әуен (өз синтезіміз) + омыртқалардың тізбектеліп өсуі, шашырау, құрсақ ішіндегі жүрек соғысы, жасушалардың жарылуы, орындық сықыры, ДНҚ, тышқандар. Телефон динамигіне есептелген"""
import json, os, re, numpy as np
D0 = os.path.dirname(os.path.abspath(__file__)); src = open(D0 + '/../nasal-cycle/sound.py').read()
src = src.replace('out/nasal-cycle', 'out/tail'); exec(src[:src.index('# --- тәжірибе')])
s2 = open(D0 + '/../swallow/sound.py').read(); exec(s2[s2.index('def gulp'):s2.index('# --- тәжірибе (үз')])
s3 = open(D0 + '/../piercing/sound.py').read(); exec(s3[s3.index('def cling'):s3.index('# --- хук')])
def knock(a, g, f=620, n='омыртқа'):   # сүйектің сүйекке тигені: ағаш ксилофон
    q = Q(.14); put(body, a, unit(np.sin(2 * np.pi * f * q) * np.exp(-q * 42) + .5 * np.sin(2 * np.pi * f * 2.76 * q) * np.exp(-q * 70) + .25 * F(nz(.14), 1200, 5000) * np.exp(-q * 160)), g); EV.append((n, a, .08))
def grow(a, d, g, up=True, k=22):
    [knock(a + d * i / k, g * (.6 + .4 * i / k), 430 * 2 ** ((i if up else k - i) / k * 1.35)) for i in range(k)]
def womb(a, b, g):   # құрсақ іші: бәсең су + ұрықтың жылдам жүрек соғысы
    global body
    body = body + (F(pk, 300, 800) * .6 + F(wh, 350, 1100) * .5) * (.7 + .3 * np.sin(2 * np.pi * .4 * t)) * g * en(a, b, .4, .4); EV.append(('құрсақ', a + .4, b - a - .8))
    for x in np.arange(a + .1, b - .25, .46):
        for dt, f, k in ((0, 340, 1.), (.15, 430, .6)): q = Q(.12); put(body, x + dt, np.sin(2 * np.pi * f * q * (1 - .9 * q)) * np.exp(-q * 34) * np.minimum(q / .004, 1), g * 3.4 * k)
def burst(a, g): bub(a, g); q = Q(.10); put(body, a + .05, unit(F(nz(.10), 700, 3600) * np.exp(-q * 55)), g * .8); EV.append(('жарылу', a, .15))
def squeak(a, g, f=2300):
    for k in range(2): q = Q(.09); put(body, a + .13 * k, np.sin(2 * np.pi * (f * q + 700 * np.sin(np.pi * q / .09) * .03)) * np.sin(np.pi * q / .09) ** 1.5, g)
    EV.append(('тышқан', a, .25))
# --- хук
grow(.02, .72, .15); whoosh(.02, .8, .09); chime(W(0, 'tail') - .1, 784, .08, 'белгі'); pop(W(1, 'real') - .05, .12, 440)
d = W(1, 'destroyed') - .15; grow(d, .8, .15, False, 18); clap(d, .16, 180, 'қирау'); [cling(d + .1 + .09 * k, .035, 1700 + 500 * rng.random(), 'ұнтақ') for k in range(8)]
# --- ұрық
whoosh(S(2) - .3, 1.1, .12); womb(S(2) - .1, S(4) - .1, .022); m = W(2, 'were') - .45; pop(m + .1, .13, 300); chime(W(2, 'pea') - .1, 988, .06, 'белгі')
whoosh(S(3) - .1, .9, .08); chime(W(3, 'tail') - .1, 784, .08, 'белгі'); s0 = W(3, 'segments') - .3; [knock(s0 + .09 * i, .10, 520 * 2 ** (i / 12)) for i in range(9)]
# --- жасушалар
whoosh(S(4) - .1, 1.2, .11); pop(W(4, 'flips') - .05, .12, 260); c = W(4, 'start') - .1; [burst(c + .45 + .028 * o * 2.6, .10 + .04 * rng.random()) for o in range(24) if c + .45 + .073 * o < S(5)]; clap(W(4, 'self') - .1, .13, 200, 'бұзылу')
womb(S(5) - .1, S(6) - .3, .020); swell(S(5) - .1, 1.2, .08, False, 'кішірею'); vanish(W(5, 'gone') - .15, .12)
# --- құйымшақ
pop(W(6, 'almost') - .05, .11, 520); clap(W(6, 'down') + .05, .20, 170, 'отыру'); creak(W(6, 'down') + .1, .5, .10, 190, 280, 'орындық'); creak(W(6, 'lean') - .05, 1.0, .16, 170, 260, 'орындық'); whoosh(W(6, "you're") - .2, .8, .08); pop(W(6, 'pressing') - .02, .15, 330); [chime(W(6, 'tailbone') - .1 + .10 * k, f, .07, 'белгі') for k, f in enumerate((659, 880))]
pop(W(7, 'useless') - .1, .11, 440); creak(W(7, 'muscles') - .3, 1.1, .14, 200, 290, 'бұлшықет'); pop(W(7, 'anchors') - .1, .11, 520); swell(W(7, 'hold') - .1, 1.0, .06, True, 'тіреу')
# --- ДНҚ
grow(W(8, 'tails') - .1, .7, .12, False, 16); pop(S(8), .10, 330); whoosh(W(8, 'about') - .3, 1.1, .10); [chime(W(8, 'twenty') + .14 * k, f, .05, 'белгі') for k, f in enumerate((1047, 880, 698, 523))]
a = W(8, 'tiny') - .2; b = W(8, 'slipped') + .35; creak(a, .7, .10, 260, 380, 'ажырау'); whoosh(b - .75, .8, .10); knock(b, .22, 480, 'сырт ету'); knock(b + .06, .16, 720, 'сырт ету'); chime(b + .02, 1047, .09, 'белгі'); pop(W(8, 'builds') - .05, .13, 210)
# --- тышқандар
squeak(S(9) - .12, .07); squeak(W(9, 'mice') + .3, .06, 2700); s1 = W(9, 'short') - .5; vanish(s1, .09); pop(s1 + .4, .11, 440); s4 = W(9, 'none') - .5; vanish(s4, .10); pop(s4 + .42, .12, 330)
# --- сирек
swell(S(10) - .1, 1.2, .06); [chime(W(10, 'baby') - .15 + .10 * k, f, .07, 'белгі') for k, f in enumerate((784, 988, 1319))]; whoosh(W(10, 'usually') - .3, .7, .08)
[pop(W(10, w) - .15, .13, f) for w, f in (('skin', 523), ('fat', 440), ('muscle', 349))]; clap(W(10, 'no') - .05, .17, 200, 'белгі')
grow(S(11) - .1, 1.1, .11); [pop(W(11, w) - .1, .14, f) for w, f in (('yes', 587), ('no', 392))]; [chime(E(11) - .05 + .08 * k, f, .06, 'белгі') for k, f in enumerate((784, 1047))]
src2 = open(D0 + '/../missing-tendon/sound.py').read(); tail_ = src2[src2.index('# --- әуен'):].replace("S(18) - 1 < x0 < S(22) - 1", "S(2) - 1 < x0 < S(6) - 1").replace('GB, GM = .62, .40', 'GB, GM = .62, .25')
exec(tail_)
