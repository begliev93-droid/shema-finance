#!/usr/bin/env python3
"""Дыбыс: өте бәсең әуен (өз синтезіміз, Content ID жоқ) + ашық аспан желі мен құстар, тамыр ішіндегі ағыс, жүрек соғысы, жарық үні, жасушалар кептелісі + дауыс. Телефон динамигіне (>300 Гц) есептелген"""
import json, os, re, numpy as np
D0 = os.path.dirname(os.path.abspath(__file__)); src = open(D0 + '/../nasal-cycle/sound.py').read()
src = src.replace('out/nasal-cycle', 'out/blood-dots'); exec(src[:src.index('# --- тәжірибе')])
BT = 60 / 66
def beats(a, b, g):   # экрандағы ЭКГ-мен дәл: тіс әр BT сайын, фазасы .10
    for n in range(int(a / BT), int(b / BT) + 1):
        x = (n + .10) * BT
        if a <= x < b:
            for dt, f, k in ((0, 52, .12), (.28, 70, .08)): q = Q(.26); e = np.exp(-q / .055) * np.minimum(q / .006, 1); put(body, x + dt, LP(.35 * np.tanh(3 * np.sin(2 * np.pi * f * q) * e) + 4 * F(nz(.26), 180, 620) * e, 1000), k * g)
            EV.append(('жүрек', x, .3))
def bird(a, g):
    for u in range(2 + int(rng.random() * 3)):
        q = Q(.09); f0 = 2600 + 900 * rng.random(); put(body, a + u * .13, np.sin(2 * np.pi * np.cumsum(f0 + 700 * np.sin(np.pi * q / .09)) / SR) * np.sin(np.pi * q / .09) ** 2, g)
    EV.append(('құс', a, .4))
def spark(a, g=.03): f = rng.choice([1568, 1760, 2093, 2349, 2637]); q = Q(.35); put(body, a, np.sin(2 * np.pi * f * q) * np.exp(-q * 14) * np.minimum(q / .004, 1), g); EV.append(('нүкте', a, .1))
def beam(a, d, g):   # жарық: жұмсақ жоғары аккорд
    q = Q(d); put(body, a, unit(sum(np.sin(2 * np.pi * f * q + i) for i, f in enumerate((523, 784, 1047, 1568))) * np.sin(np.pi * q / d) ** 1.2), g); EV.append(('жарық', a, d))
def squish(a, g): swell(a, .7, g, False, 'қысылу'); [bub(a + u * .1, g * .5) for u in range(5)]
def sky(a, b):
    global body
    body = body + F(wh, 350, 1300) * (.6 + .4 * np.sin(2 * np.pi * .19 * t + 1)) * .010 * en(a, b, .4, .4)
    for x in np.arange(a + .5, b - .4, 1.9): bird(x + .6 * rng.random(), .035)
def dots_(a, b, k=4): [spark(x + .15 * rng.random(), .028) for x in np.arange(a, b, 1 / k)]
# --- аспан
pop(.12, .13, 420); dots_(.1, S(2) - .3); sky(0, W(5, 'racing') - .5); chime(S(1) - .05, 1047, .08, 'белгі')
whoosh(S(2) - .15, 1.1, .07); chime(W(2, 'bright') - .1, 784, .07, 'белгі'); pop(W(2, "don't") - .1, .11, 330); dots_(S(3) - .1, S(4) - .2, 6)
pop(S(4) - .05, .12, 260); [pop(W(4, 'floaters') + .1 + u * .12, .13, 200 - 30 * u) for u in range(2)]
whoosh(W(5, 'white') - .9, 1.5, .17); flow(W(5, 'racing') - .1, S(6) - W(5, 'racing') - .1, .15); beats(W(5, 'racing'), S(6) - .2, 1)
whoosh(S(6) - .15, .8, .08); chime(W(6, 'until') - .1, 659, .08, 'белгі'); chime(W(6, 'until') + .08, 988, .06, 'белгі')
# --- көз құрылымы
whoosh(S(7) - .2, 1.2, .09); beam(S(8) - .3, 2.2, .07); pop(W(8, 'retina') - .15, .12, 520); chime(W(8, 'captures') - .3, 1047, .06, 'белгі')
whoosh(S(9) - .2, 1.0, .08); pop(W(9, 'vessels') - .15, .12, 380); pop(W(9, 'light') - .15, .11, 560); flow(S(9) + .3, S(10) - S(9), .06); chime(W(10, 'front') - .15, 784, .09, 'белгі')
# --- тамыр іші
whoosh(S(11) - .2, .9, .11); flow(S(11), E(11) - S(11) + .3, .14); beats(S(11), S(12) - .3, .9); a = W(11, 'absorb') - .3; beam(a - .5, 1., .05); [bub(a + .3 + u * .15, .08) for u in range(9)]
whoosh(S(12) - .2, .9, .08); swell(W(12, 'cast') - .1, 1.2, .10, False, 'көлеңке'); pop(W(12, 'shadows') - .1, .12, 220)
sky(S(13) - .1, S(14) - .5); vanish(W(13, 'edits') - .05, .13); chime(W(13, 'edits') + .1, 523, .06, 'белгі')
whoosh(S(14) - .4, 1.0, .11); flow(S(14) - .2, S(16) - S(14), .13); beats(S(14), S(16) - .3, .9); squish(W(14, 'squeezes') - .05, .13); pop(W(15, 'bigger') - .05, .13, 240); pop(W(15, 'rarer') - .2, .11, 440); beam(W(15, 'lets') - .2, 1.9, .08)
whoosh(S(16) - .2, .8, .07); flow(S(16), E(17) - S(16), .07); chime(W(16, 'bright') - .1, 1047, .08, 'белгі'); beam(W(17, 'light') - .1, 1.7, .10); pop(W(17, 'hits') - .02, .15, 620); chime(W(17, 'hits'), 1319, .08, 'белгі'); pop(W(17, 'brain') - .1, .10, 480); dots_(W(17, 'bright') - .2, E(17) + .3, 3)
# --- құйрық, кептеліс
sky(S(18) - .2, S(19) - .3); whoosh(S(18) + .1, 1.8, .06); pop(W(18, 'dark') - .05, .12, 200)
whoosh(S(19) - .2, .8, .09); flow(S(19), E(19) - S(19), .10); [pop(W(19, 'traffic') - .1 + u * .42, .12, 170 + 25 * (u % 3)) for u in range(8)]; squish(W(19, 'piling') - .1, .12)
# --- екі құпия
sky(S(20) - .2, S(22) - .3); dots_(S(20), S(21) - .3, 4); chime(W(20, 'blue') - .1, 659, .08, 'белгі'); chime(W(20, 'entoptic') - .1, 784, .08, 'белгі'); chime(W(20, 'phenomenon') - .1, 988, .08, 'белгі'); pop(W(20, 'two') - .1, .14, 260)
beats(S(21) - .1, S(24) - .3, 1.9); whoosh(S(22) - .2, .8, .08); flow(S(22), S(24) - S(22) - .3, .12)
for n in range(int(S(21) / BT), int(S(24) / BT)): [spark((n + .12) * BT + u * .06, .022) for u in range(3)]
sky(S(24) - .2, S(25) - .2); dots_(S(24), W(24, 'dead') - .2, 6); swell(W(24, 'dead') - .1, .9, .09, False, 'орта'); pop(W(24, 'center') - .05, .11, 230)
whoosh(S(25) - .2, 1.4, .12); flow(S(25), E(26) - S(25), .08); beats(S(25), S(27) - .4, .8); chime(W(25, 'fovea') - .1, 880, .09, 'белгі'); pop(W(26, 'keeps') - .1, .11, 300)
# --- тест: 9 с тыныштық, тек бәсең әуен
chime(S(27) - .05, 659, .10, 'белгі'); chime(S(27) + .1, 988, .08, 'белгі'); whoosh(S(28) - .15, 1.0, .12); pop(W(28, 'stare') - .1, .10, 420)
chime(S(29) - .1, 1047, .09, 'белгі'); dots_(S(29), S(30) - .2, 6); sky(S(30) - .2, T['duration']); dots_(S(30), W(30, 'never') - .2, 4); [pop(W(30, 'never') - .1 + u * .13, .15, 190) for u in range(2)]
whoosh(S(31) - .2, 1.0, .07)
for x, f in ((W(31, 'noticed'), 392), (W(31, 'noticed') + .9, 523), (W(31, 'what') - .1, 659)): pop(x, .13, f)
src2 = open(D0 + '/../missing-tendon/sound.py').read(); tail = src2[src2.index('# --- әуен'):].replace("S(18) - 1 < x0 < S(22) - 1", "S(11) - 1 < x0 < S(20) - 1").replace('GB, GM = .62, .40', 'GB, GM = .62, .25')
exec(tail)
