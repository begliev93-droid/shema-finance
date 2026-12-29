#!/usr/bin/env python3
"""Дыбыс: өте бәсең әуен (өз синтезіміз) + сырға сыңғыры, ине, жүрек, қан ағысы, жасуша жорғалауы, туннель, түлеу, ірімшік. Телефон динамигіне (>300 Гц) есептелген"""
import json, os, re, numpy as np
D0 = os.path.dirname(os.path.abspath(__file__)); src = open(D0 + '/../nasal-cycle/sound.py').read()
src = src.replace('out/nasal-cycle', 'out/piercing'); exec(src[:src.index('# --- тәжірибе')])
s2 = open(D0 + '/../swallow/sound.py').read(); exec(s2[s2.index('def gulp'):s2.index('# --- тәжірибе (үз')])
def cling(a, g, f=2100, n='сырға'):   # ұсақ алтын сыңғыры
    q = Q(.7); put(body, a, sum(h * np.sin(2 * np.pi * f * r * q) * np.exp(-q * (7 + 5 * k)) for k, (r, h) in enumerate(((1, 1), (1.51, .6), (2.37, .4), (.5, .35)))) * np.minimum(q / .001, 1), g); EV.append((n, a, .2))
def stream_(a, d, g, n='қан ағысы'): put(body, a, unit(F(nz(d), 380, 1400) * (.6 + .4 * np.sin(2 * np.pi * 1.3 * Q(d))) * np.sin(np.pi * Q(d) / d) ** .6), g); EV.append((n, a, d))
def crawl(a, b, g, st=.13):   # жасушалар: жұмсақ дымқыл тықырлар, біртіндеп жоғарылайды
    for x in np.arange(a, b, st):
        u = (x - a) / (b - a); y = x + .05 * rng.random(); q = Q(.09); put(body, y, (np.sin(2 * np.pi * (380 + 260 * u + 90 * rng.random()) * q * (1 + 2.2 * q)) + .5 * F(nz(.09), 500, 1800)) * np.exp(-q * 48) * np.minimum(q / .004, 1), g * (.7 + .5 * rng.random()))
    EV.append(('жасуша', a, b - a))
def amb_(a, b, g): 
    global body
    body = body + (F(wh, 350, 1100) * (.55 + .45 * np.sin(2 * np.pi * 1.1 * t)) + LP(pk, 500) * .6) * g * en(a, b, .4, .4)
# --- хук
cling(W(0, 'hole') - .2, .16); whoosh(W(0, 'hole') + .1, .9, .08); chime(W(0, 'hole') + .75, 1047, .06, 'белгі'); swell(W(0, 'refuses') - .5, 1.0, .08); pop(W(0, 'refuses') - .05, .13, 300)
for i in range(6): pop(S(1) + .15 + i * (W(1, 'days') - S(1)) / 6, .07, 420 + 60 * i)
chime(W(1, 'days') + .1, 1319, .08, 'белгі'); whoosh(W(1, 'why') - .4, .6, .09); pop(W(1, 'not') - .05, .13, 260)
# --- ине
pin = W(2, 'needle') + .15; put(body, pin - .5, unit(F(nz(.55), 2200, 6000) * (Q(.55) / .55) ** 2), .07); clap(pin, .24, 230, 'ине'); put(body, pin + .02, unit(F(nz(.5), 700, 2600) * np.exp(-Q(.5) * 7)), .12); EV.append(('ине', pin, .3))
pop(W(2, 'injury') - .05, .14, 200); heart(W(2, 'needle') + .9, S(4) - .3, 1.); stream_(W(2, 'races') - .3, E(2) - W(2, 'races') + .5, .15); amb_(pin, S(8), .014)
cling(S(3) + .05, .13, 1850); whoosh(S(3) - .05, .7, .08); stream_(W(3, 'hole') - .2, 1.7, .11); pop(W(3, 'close') - .05, .13, 230)
# --- жасушалар
cling(S(4) + .15, .14); clap(W(4, 'in') + .3, .12, 420, 'ілгек'); swell(W(4, 'something') - .4, 1.3, .08); [chime(W(4, 'something') + .09 * k, f, .06, 'белгі') for k, f in enumerate((659, 784, 988))]
crawl(S(5), E(5) + .2, .10); pop(W(5, 'both') - .1, .10, 400); pop(W(5, 'both') + .1, .10, 520); heart(S(5), S(7), .7)
cling(W(6, 'metal') - .05, .17, 1500); pop(W(6, 'metal') - .05, .11, 220); m = W(7, 'meet') + .05; crawl(S(7), m, .12, .10); swell(m - .9, .95, .10)
[chime(m + .07 * k, f, .09, 'кездесу') for k, f in enumerate((523, 659, 784, 1047))]; cling(m + .1, .08, 2400, 'кездесу')
# --- туннель
whoosh(S(8) - .25, 1.6, .13); stream_(S(8) + .5, S(9) - S(8) - .5, .10, 'туннель'); chime(W(8, 'tunnel') - .05, 880, .07, 'белгі'); heart(S(8) + .2, S(9) + .2, .8)
whoosh(S(9) - .2, .6, .06); a = W(9, 'it') - .05
swell(a - .5, .9, .07); [chime(a + .08 * k, f, .07, 'белгі') for k, f in enumerate((587, 880))]; cling(a + .3, .08)
# --- түлеу, иіс
pop(W(10, 'weird') - .05, .10, 300); [put(body, W(10, 'sheds') + .11 * k + .06 * rng.random(), unit(F(nz(.09), 1600, 5200) * np.exp(-Q(.09) * 45)), .05 + .04 * rng.random()) for k in range(24)]; EV.append(('қабыршақ', W(10, 'sheds'), 2)); pop(W(10, 'dead') - .05, .12, 230)
cling(S(11) - .05, .12); pop(W(11, 'oil') - .05, .12, 480); [bub(W(11, 'oil') + .2 + .1 * k, .10) for k in range(16)]; pop(W(11, 'bacteria') - .05, .12, 380); c = W(11, 'cheesy') - .15; pop(c, .18, 170); clap(c + .06, .14, 160, 'ірімшік')
pop(S(12), .12, 300); [chime(W(12, "that's") + .1 * k, f, .08, 'белгі') for k, f in enumerate((784, 988))]
stream_(W(13, 'shrink') - .2, 1.1, .08); pop(W(13, 'shrink') - .1, .10, 330); chime(W(13, 'stay') - .1, 784, .07, 'белгі'); heart(S(13), E(13), .6)
# --- сұрақ
cling(W(14, 'take') + .1, .16); whoosh(W(14, 'take') - .1, .8, .07); breath(W(14, 'smell') - .15, .6, .12, n='иіскеу'); pop(W(14, 'cheese') - .05, .14, 392); pop(W(14, 'no') - .05, .14, 523); cling(E(14) + .1, .10, 2400)
src2 = open(D0 + '/../missing-tendon/sound.py').read(); tail = src2[src2.index('# --- әуен'):].replace("S(18) - 1 < x0 < S(22) - 1", "S(2) - 1 < x0 < S(4) - 1").replace('GB, GM = .62, .40', 'GB, GM = .62, .25')
exec(tail)
