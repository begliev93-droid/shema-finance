#!/usr/bin/env python3
"""Дыбыс: өте бәсең әуен (өз синтезіміз) + су тамшылары, көпіршік, жүйке сытыры, тамырдың қысылуы, терінің бүктелуі, жаңбырдағы шина, шыны шарлар, сағат. Телефон динамигіне есептелген"""
import json, os, re, numpy as np
D0 = os.path.dirname(os.path.abspath(__file__)); src = open(D0 + '/../nasal-cycle/sound.py').read()
src = src.replace('out/nasal-cycle', 'out/wrinkles'); exec(src[:src.index('# --- тәжірибе')])
s2 = open(D0 + '/../swallow/sound.py').read(); exec(s2[s2.index('def gulp'):s2.index('# --- тәжірибе (үз')])
s3 = open(D0 + '/../piercing/sound.py').read(); exec(s3[s3.index('def cling'):s3.index('# --- хук')])
def water(a, b, g, k=5):   # ыдыстағы су: толқын шайқалысы + көпіршік
    global body
    body = body + F(wh, 420, 1700) * (.35 + .65 * np.sin(2 * np.pi * .55 * t) ** 2) * g * en(a, b, .3, .3); [bub(x + .15 * rng.random(), g * 3.2) for x in np.arange(a + .2, b - .2, 1 / k)]; EV.append(('су', a + .3, b - a - .5))
def splash(a, g): put(body, a, unit(F(nz(.8), 450, 4200) * np.exp(-Q(.8) * 6) * np.minimum(Q(.8) / .015, 1)), g); [bub(a + .10 + .07 * k, g * .7) for k in range(7)]; EV.append(('шалп', a, .5))
def rain(a, b, g):
    global body
    body = body + F(wh, 900, 5200) * g * en(a, b, .3, .3); [put(body, x, unit(F(nz(.03), 1200, 5000) * np.exp(-Q(.03) * 160)), g * (1.5 + 2 * rng.random())) for x in rng.uniform(a, b, int((b - a) * 26))]; EV.append(('жаңбыр', a + .3, b - a - .5))
def tire(a, b, g):   # су жарып айналған шина
    global body
    body = body + F(wh, 500, 2300) * (.55 + .45 * np.sin(2 * np.pi * 11 * t)) * g * en(a, b, .5, .3); EV.append(('шина', a + .4, b - a - .6))
def zaps(a, b, r, g): [zap(x + .03 * rng.random(), g) for x in np.arange(a, b, 1 / r)]
def fold(a, d, g): crawl(a, a + d, g, .09); rub(a, a + d, g * .8, 500, 2300, 'қатпар')
def squeeze(a, d, g): creak(a, d, g, 160, 260, 'қысылу'); swell(a, d, g * .5, False, 'қысылу')
def glass(a, g): cling(a, g, 1750 + 600 * rng.random(), 'шар'); put(body, a, unit(np.sin(2 * np.pi * 1180 * Q(.1)) * np.exp(-Q(.1) * 60)), g * .7)
# --- хук: су тамшылары, саусақ әжімденеді
splash(.02, .13); [drip(x, .10, 700 + 500 * rng.random()) for x in (.55, 1.15, 1.7, 2.35)]; fold(.25, 1.9, .07); pop(W(0, 'soggy') - .1, .14, 230)
whoosh(S(1) - .25, .6, .09); zaps(S(1), S(2) - .3, 9, .055); chime(W(1, 'nerves') - .05, 880, .07, 'белгі')
# --- дәлел
c = W(2, 'cut') - .05; zaps(S(2), c, 7, .045); put(body, c, unit(F(nz(.12), 900, 5000) * np.exp(-Q(.12) * 40)), .16); clap(c + .02, .18, 300, 'кесілу'); vanish(c + .12, .09)
splash(W(2, 'fingers') - .3, .11); water(W(2, 'fingers'), S(3) - .1, .016); chime(W(2, 'stay') - .05, 988, .07, 'белгі'); pop(W(2, 'stay') + .2, .09, 392)
# --- тері асты
whoosh(W(3, 'under') - .55, 1.4, .13); water(S(4) - .3, S(6), .013, 4); [drip(x, .085, 620 + 500 * rng.random()) for x in np.arange(S(4), E(4) + .3, .34)]; pop(W(4, 'sweat') - .1, .10, 440)
zaps(W(5, 'nerves') - .1, W(5, 'scientists') - .2, 9, .055); [pop(W(5, 'scientists') - .1 + .16 * k, .08, 520 - 60 * k) for k in range(3)]
# --- бұйрық, қысылу
q = W(6, 'squeeze') - .05; pulses(S(5), q, .07, .52); zaps(W(6, 'order') - .1, q, 16, .06); clap(q, .20, 170, 'қысу'); squeeze(q + .02, 1.0, .17)
pulses(S(7) - .1, W(7, 'fingertip') - .3, .075, .36); squeeze(W(7, 'tighten') - .15, 1.0, .15); swell(W(7, 'fingertip') - .3, 1.6, .10, False, 'кішірею'); [tick(W(7, 'shrinks') + .16 * k, .05) for k in range(5)]
pop(W(8, "doesn't") - .1, .09, 392); f0 = W(8, 'folds') - .45; fold(f0, 1.3, .14); chime(f0 + .3, 659, .07, 'белгі'); [chime(W(8, 'hills') + .16 * k, f, .05, 'белгі') for k, f in enumerate((784, 988))]
# --- шина, ұстау
pop(W(9, 'why') - .05, .11, 330); rain(S(9) - .2, S(10), .022); tire(W(9, 'look'), S(10) - .05, .040); r = W(10, 'push') - .3; stream_(r, 1.9, .12, 'су ағуы'); rain(S(10) - .1, W(10, 'grip'), .010); [drip(r + .3 * k, .08, 800 + 90 * k) for k in range(6)]; pop(W(10, 'grip') - .1, .11, 440)
[glass(S(11) + x, .12) for x in (-.1, .28, .95)]; glass(W(11, 'others') + .25, .11); chime(W(11, 'yes') - .05, 988, .08, 'белгі'); pop(W(11, 'others') - .1, .13, 230)
# --- бірдей әжім
swell(S(12) - .1, 1.4, .06); d = W(12, 'day') - .2; [tick(d - .5 + .13 * k, .06) for k in range(6)]; whoosh(d - .2, .8, .09); fold(d + .3, W(12, 'very') - d - .1, .09); [chime(W(12, 'same') - .2 + .10 * k, f, .07, 'белгі') for k, f in enumerate((659, 784, 1047))]
# --- байқап көр
pop(W(13, 'try') - .05, .12, 520); splash(W(13, 'hand') + .1, .15); water(W(13, 'hand') + .2, S(14) - .1, .018, 7); [tick(x, .085) for x in np.arange(W(13, 'warm'), S(14) - .2, .22)]
[pop(W(14, 'which') + .05 + .12 * k, .11, 392 + 70 * k) for k in range(5)]; [chime(E(14) - .1 + .08 * k, f, .06, 'белгі') for k, f in enumerate((784, 1047))]
src2 = open(D0 + '/../missing-tendon/sound.py').read(); tail = src2[src2.index('# --- әуен'):].replace("S(18) - 1 < x0 < S(22) - 1", "S(4) - 1 < x0 < S(8) - 1").replace('GB, GM = .62, .40', 'GB, GM = .62, .25')
exec(tail)
