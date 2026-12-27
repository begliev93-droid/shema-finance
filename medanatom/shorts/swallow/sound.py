#!/usr/bin/env python3
"""Дыбыс: өте бәсең әуен (өз синтезіміз, Content ID жоқ) + дем, қылқ етіп жұту, көмей сырғуы, қақпақша мен байламның жабылуы, жүйке импульсі + дауыс. Телефон динамигіне (>300 Гц) есептелген"""
import json, os, numpy as np
D0 = os.path.dirname(os.path.abspath(__file__)); src = open(D0 + '/../nasal-cycle/sound.py').read()
src = src.replace('out/nasal-cycle', 'out/swallow'); exec(src[:src.index('# --- тәжірибе')])
def gulp(a, g, d=.62, n='жұту'):   # қылқ: тіл шертуі → сұйық «глуг» → төмен сырғу
    g = g * .6
    put(body, a, F(nz(.05), 700, 2600) * np.exp(-Q(.05) * 90), g * 2.2)
    for u, (dt, f0, f1, k) in enumerate(((.07, 240, 620, 1.), (.20, 330, 250, .8), (.33, 520, 300, .45))):
        q = Q(.17); f = f0 + (f1 - f0) * (q / .17) ** .7; x = np.sin(2 * np.pi * np.cumsum(f) / SR) + .45 * np.sin(4 * np.pi * np.cumsum(f) / SR); put(body, a + dt * d / .62, x * np.sin(np.pi * q / .17) ** 1.3, g * k)
    for u in range(5): bub(a + .12 + u * .07 * d / .62, g * .35)
    put(body, a + .3 * d / .62, unit(F(nz(.45), 350, 1100) * np.sin(np.pi * Q(.45) / .45) ** 2), g * .3); EV.append((n, a, d))
def clap(a, g, f=230, n='есік'):   # жұмсақ қақпақ жабылуы
    q = Q(.16); put(body, a, (np.sin(2 * np.pi * f * q) + .6 * np.sin(2 * np.pi * f * 2.3 * q)) * np.exp(-q * 34) + .8 * F(nz(.16), 500, 2200) * np.exp(-q * 70), g); EV.append((n, a, .1))
def hum(a, b, g, n='үн'):   # дауыс байламының дірілі: «а-а» форманттары
    d = b - a; q = Q(d); f = 118 * (1 + .012 * np.sin(2 * np.pi * 5 * q)); ph = 2 * np.pi * np.cumsum(f) / SR; x = sum(np.sin(k * ph) * (np.exp(-((k * 118 - 700) / 160) ** 2) + .6 * np.exp(-((k * 118 - 1150) / 180) ** 2) + .12) / 1.0 for k in range(1, 16)); put(body, a, unit(x * np.sin(np.pi * q / d)), g); EV.append((n, a, d))
# --- тәжірибе (үзіліс 5–8 с тыныш)
pop(.12, .14, 300); whoosh(.1, 1.2, .08); breath(W(1, 'take') - .1, 1.7, .19); pop(W(1, 'swallow') - .1, .13, 420)
pop(S(2) - .05, .15, 200); breath(W(3, 'moment') - .1, W(3, 'swallow') - W(3, 'moment') + .1, .13); gulp(W(3, 'swallow') + .15, .20, .8); clap(W(3, 'freezes') - .05, .16)
hum(W(4, 'talk') - .9, E(4) + .35, .08); chime(W(4, 'price') - .1, 659, .07, 'белгі')
# --- қиылыс
whoosh(S(5) - .1, 1.6, .12); i0, i1 = S(5) + .8, S(16) - .4; amb = en(i0, S(9), .6, .4) + .6 * en(S(9), i1, .4, .5) + .5 * en(S(21) - .2, S(26) - .3, .5, .4)
body += (LP(pk, 420) * .015 + F(wh, 400, 1400) * (.5 + .5 * np.sin(2 * np.pi * .24 * t)) ** 1.5 * .007) * amb
heart(i0 + .6, S(8) - .4, .7); heart(S(12), S(15), .7)
pop(W(6, 'trachea') - .25, .11, 520); breath(W(6, 'trachea') - .1, 1.0, .10); pop(W(6, 'esophagus') - .25, .11, 380); chime(W(6, 'share') + .2, 784, .07, 'белгі'); breath(W(6, 'share') + .3, 1.3, .11)
gulp(W(7, 'bite') + .05, .18, .8); drip(W(7, 'sip') - .05, .11); [bub(W(7, 'sip') + .3 + u * .13, .07) for u in range(8)]; pop(W(7, 'entrance') - .2, .11, 520); breath(W(7, 'entrance') + .1, 1.4, .10)
whoosh(S(8) - .1, .9, .09); clap(W(8, 'choke') - .03, .26, 150, 'тұншығу'); [put(body, W(8, 'choke') + .28 + u * .24, unit(F(nz(.16), 350, 1600) * np.exp(-Q(.16) * 22) * np.minimum(Q(.16) / .006, 1)), .15) for u in range(2)]
# --- рефлекс
clap(W(9, 'lockdown') - .05, .20, 180); swell(W(10, 'pushes') - .3, 1.3, .10); [zap(W(10, 'sensors') + u * .16, .06) for u in range(4)]; pulses(W(10, 'fire') - .1, E(10), .065, .30); chime(W(10, 'brainstem') - .1, 880, .08, 'белгі')
breath(S(11) - .1, W(11, 'pause') - S(11), .13); clap(W(11, 'pause') - .08, .22, 260); pulses(W(11, 'pause') + .1, S(12), .05, .34); chime(W(12, 'swallow') - .1, 523, .07, 'белгі')
swell(W(13, 'pulls') - .3, 1.2, .13); rub(W(13, 'pulls') - .2, W(13, 'upward') + .5, .06, n='көмей'); pop(W(13, 'epiglottis') - .1, .11, 480); whoosh(W(13, 'folds') - .2, .7, .10); clap(W(13, 'folds') + .55, .26, 210); 
whoosh(S(14) - .1, 1.0, .07); swell(W(14, 'vocal') + .2, .5, .07); clap(W(14, 'snap') + .12, .20, 330, 'байлам'); pop(W(14, 'second') - .05, .11, 300)
gulp(W(15, 'food') - .3, .22, 1.1); swell(W(15, 'slide') - .1, 1.6, .09, False); breath(S(16) - .1, 1.8, .14); [tick(S(16) + u * .25, .09) for u in range(5)]
# --- сәби
chime(W(17, 'newborn') - .1, 1047, .07, 'белгі'); chime(W(17, 'newborn') + .08, 1319, .06, 'белгі'); breath(W(17, 'breathe') - .1, 1.3, .09)
[gulp(x, .10, .5, 'сәби жұтуы') for x in (W(17, 'swallow'), S(18) + 1.0)]
t0 = S(19) - .1; [gulp(t0 + (i + .62) * 1.55 - .15, .12, .5, 'сәби жұтуы') for i in range(4) if t0 + (i + .62) * 1.55 < S(21) - .4]; [breath(t0 + i * 1.55 + .05 + (.1 if i else 0), .75, .07) for i in range(4)]
clap(W(19, 'paused') - .05, .24, 170, 'миф')
chime(S(21) - .05, 784, .08, 'белгі'); chime(S(21) + .07, 1047, .07, 'белгі'); pop(W(21, 'voice') - .2, .10, 620); pop(W(21, 'touching') - .4, .10, 720)
swell(W(22, 'child') - .1, W(22, 'neck') + .5 - W(22, 'child'), .11, False); whoosh(W(22, 'moves') - .2, 1.2, .08, 400, 1500)
whoosh(W(23, 'longer') - .2, .9, .08); hum(W(23, 'shape') - .2, E(23) + .2, .085); swell(W(24, 'crossing') - .3, 1.0, .08); clap(W(24, 'wrong') - .05, .22, 150, 'қате жол'); chime(W(25, 'why') - .1, 523, .07, 'белгі'); chime(W(25, 'still') - .1, 587, .06, 'белгі')
# --- 3 жұту: өзіңіз сынаңыз — жұту дыбысы жоқ, тек санақ
[pop(W(26, 'three') - .1 + u * .1, .09, 380 + 110 * u) for u in range(3)]; a3 = E(26) + .05; chime(a3, 1047, .09, 'бастау'); [pop(a3 + 1.15 * (u + .5), .10, 480 + 120 * u) for u in range(2)]; pop(a3 + 2.65, .13, 190)
pop(W(28, 'nothing') - .1, .09, 300); [zap(W(28, 'reflex') - .3 + u * .5, .03) for u in range(3)]; clap(W(28, 'harder') - .05, .13, 170)
gulp(S(29) + .5, .12)
for w_, f in (('two', 392), ('three', 523), ('four', 659)): pop(W(30, w_) - .05, .13, f)
src2 = open(D0 + '/../missing-tendon/sound.py').read(); tail = src2[src2.index('# --- әуен'):].replace("S(18) - 1 < x0 < S(22) - 1", "S(8) - 1 < x0 < S(16) - 1").replace('GB, GM = .62, .40', 'GB, GM = .62, .25')
exec(tail)
