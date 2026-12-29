#!/usr/bin/env python3
"""Дыбыс: өте бәсең әуен (өз синтезіміз) + құлаққаптан шыққан ырғақ, түкше сыбдыры, дауыл, жіпшелердің үзілуі, сынық, құлаудан кейінгі шың, құс. Телефон динамигіне есептелген"""
import json, os, re, numpy as np
D0 = os.path.dirname(os.path.abspath(__file__)); src = open(D0 + '/../nasal-cycle/sound.py').read()
src = src.replace('out/nasal-cycle', 'out/loud-music'); exec(src[:src.index('# --- тәжірибе')])
s2 = open(D0 + '/../swallow/sound.py').read(); exec(s2[s2.index('def gulp'):s2.index('# --- тәжірибе (үз')])
s3 = open(D0 + '/../piercing/sound.py').read(); exec(s3[s3.index('def cling'):s3.index('# --- хук')])
def song(a, b, g, lo=380, hi=2600, dt=.3125, up=False, n='құлаққап'):   # құлаққаптан сығымдалып естілетін өз ырғағымыз (96 соққы/мин)
    M = [392, 494, 587, 494, 440, 523, 659, 523]
    for k, x in enumerate(np.arange(a, b, dt)):
        e = g * (mixv(.45, 1, (x - a) / (b - a)) if up else 1); q = Q(.28); f = M[k % 8]
        put(body, x, F(np.sign(np.sin(2 * np.pi * f * q)) * np.exp(-q * 13) * .5 + np.sin(2 * np.pi * f * 2 * q) * np.exp(-q * 18) * .4, lo, hi), e)
        put(body, x, unit(F(nz(.07), 2500, 7000) * np.exp(-Q(.07) * 60)), e * .30)
        if k % 2 == 0: h = Q(.16); put(body, x, (np.sin(2 * np.pi * (110 * h + 9 * (1 - np.exp(-h * 40)))) + .5 * np.sin(2 * np.pi * 330 * h)) * np.exp(-h * 22), e * 1.1)
    EV.append((n, a, b - a))
mixv = lambda a, b, k: a + (b - a) * k
def sway(a, b, g, r=1., n='түкше'):   # сұйықтықтағы түкшелердің сыбдыры
    global body
    body = body + (F(wh, 600, 2200) * (.5 + .5 * np.sin(2 * np.pi * 1.05 * r * t)) ** 2 + F(pk, 350, 900) * .5 * (.5 + .5 * np.sin(2 * np.pi * .8 * r * t + 1))) * g * en(a, b, .25, .25); EV.append((n, a + .3, b - a - .4))
def storm(a, b, g):
    global body
    body = body + (F(wh, 420, 2400) * (.45 + .55 * np.abs(np.sin(2 * np.pi * 1.7 * t)) ** 1.5) + F(pk, 300, 800) * .8 * (.6 + .4 * np.sin(2 * np.pi * 5.3 * t))) * g * en(a, b, .3, .2); EV.append(('дауыл', a + .3, b - a - .4))
def snap(a, g, f=1500): q = Q(.10); put(body, a, (np.sin(2 * np.pi * f * q * (1 - 1.6 * q)) * np.exp(-q * 55) + .8 * F(nz(.10), 1200, 6000) * np.exp(-q * 120)), g)
def crack(a, g): snap(a, g, 700 + 500 * rng.random()); clap(a, g * .5, 260 + 120 * rng.random(), 'сынық')
def ring(a, d, g): put(body, a, np.sin(2 * np.pi * 3150 * Q(d)) * np.minimum(Q(d) / .3, 1) * np.clip((d - Q(d)) / .8, 0, 1), g); EV.append(('шың', a, d))
def tweet(a, g): 
    for k, (f0, f1, d) in enumerate(((2600, 3600, .09), (3500, 2700, .10), (2900, 3900, .07), (3800, 3000, .13))): q = Q(d); put(body, a + k * .13, np.sin(2 * np.pi * (f0 * q + (f1 - f0) * q * q / (2 * d))) * np.sin(np.pi * q / d), g)
    EV.append(('құс', a, .5))
# --- хук
br = W(0, 'something') - .15; song(.05, br, .13, up=True); whoosh(br - .25, .6, .10); storm(br, S(1), .030); [crack(br + .55 + .11 * k + .05 * rng.random(), .16 - .008 * k) for k in range(11)]
ring(S(1) - .2, S(2) - S(1), .016); pop(W(1, 'hurt') - .1, .10, 300); pop(W(1, 'never') - .05, .15, 180)
# --- ішке
whoosh(S(2) - .2, 1.2, .11); d0 = W(2, 'eardrum') - .1; [clap(d0 + .42 * k, .13, 170, 'дабыл') for k in range(3)]
x = W(2, 'three') - .05; [(pop(x + .2 * k, .12, 440 + 110 * k), clap(x + .2 * k, .10, 520 + 90 * k, 'сүйек')) for k in range(3)]; whoosh(W(2, 'snail') - .4, 1.1, .09); chime(W(2, 'snail') - .05, 784, .07, 'белгі'); chime(W(2, 'pea') - .2, 1047, .06, 'белгі')
sway(S(3) - .2, S(4) - .1, .012); swell(W(3, 'crown') - .8, 1.3, .07); [chime(W(3, 'crown') + .09 * k, f, .06, 'белгі') for k, f in enumerate((659, 784, 988))]
# --- би
song(S(4) - .1, S(5) - .3, .075, 420, 2200, n='би'); sway(S(4) - .1, S(5), .018); pop(W(4, 'dance') - .05, .12, 520); sway(S(5) - .1, S(6), .012); pulses(W(5, 'signal') - .3, E(5) + .2, .07, .20); chime(W(5, 'signal') - .05, 880, .08, 'белгі'); pop(W(5, 'sway') - .1, .10, 392)
# --- дауыл
song(W(6, 'turn') - .2, S(7) - .2, .13, up=True); [tick(W(6, 'turn') + .1 * k, .06) for k in range(16)]; storm(W(6, 'volume'), W(7, 'threads'), .034); clap(W(6, 'storm'), .22, 120, 'дүрсіл')
sn = W(7, 'snap') - .05; put(body, W(7, 'threads'), unit(F(nz(sn - W(7, 'threads')), 700, 1800) * Q(sn - W(7, 'threads')) ** 1.5), .05); [snap(sn - .33 + .056 * k + .03 * rng.random(), .15 + .05 * rng.random(), 1100 + 900 * rng.random()) for k in range(11)]; EV.append(('жіпше', sn - .3, .7))
# --- демалу
sway(S(8) - .1, S(9) - .1, .010, .4); chime(W(8, 'rest') - .05, 523, .07, 'белгі'); r = W(8, 'threads') - .1; [chime(r + .13 * k, 660 * 2 ** (k / 12 * 2), .035, 'өсу') for k in range(8)]
# --- құлау
song(S(9) - .1, W(9, 'bend') - .1, .10, up=True); storm(S(9) - .1, W(9, 'collapse') + .3, .034); swell(W(9, 'bend') - .2, .6, .10, False); [crack(W(9, 'break') - .1 + .08 * k + .04 * rng.random(), .19) for k in range(7)]; [crack(W(9, 'collapse') + .09 * k, .13 - .012 * k) for k in range(7)]; clap(W(9, 'collapse') + .25, .24, 110, 'құлау')
ring(W(10, 'then') if 0 else S(10) - .2, 2.6, .016); clap(W(10, 'dies') - .05, .16, 120, 'өлу'); [pop(W(10, 'and') + .22 * k, .07, 330 - 28 * k) for k in range(6)]; pop(W(10, 'never') - .05, .14, 180)
# --- жоғары дыбыс
[chime(W(11, 'high') + .16 * k, f, .06, 'белгі') for k, f in enumerate((1568, 1319, 1047, 784))]; tweet(W(11, 'birdsong') + .55, .10); put(body, W(11, 'letter') + .1, unit(F(nz(.30), 4200, 8000) * np.sin(np.pi * Q(.30) / .30)), .035)
# --- тексеру
pop(W(12, 'try') - .05, .12, 520); song(W(12, 'play'), W(12, 'take'), .12); clap(W(12, 'take') + .12, .12, 420, 'алу'); song(W(12, 'take') + .3125, S(13) - .1, .085, 700, 3200); whoosh(W(12, 'hold') - .1, .9, .08); pop(W(12, "arm's") - .05, .11, 392)
song(S(13) - .1, S(14) - .3, .075, 800, 3400); pop(W(13, 'still') - .05, .10, 440); pop(W(13, 'loud') - .35, .16, 200)
pop(W(14, 'number') - .25, .13, 392); [tick(W(14, 'volume') + .11 * k, .06) for k in range(12)]; [chime(E(14) - .1 + .08 * k, f, .06, 'белгі') for k, f in enumerate((784, 1047))]
src2 = open(D0 + '/../missing-tendon/sound.py').read(); tail = src2[src2.index('# --- әуен'):].replace("S(18) - 1 < x0 < S(22) - 1", "S(6) - 1 < x0 < S(11) - 1").replace('GB, GM = .62, .40', 'GB, GM = .62, .25')
exec(tail)
