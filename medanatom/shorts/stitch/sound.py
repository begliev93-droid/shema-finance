#!/usr/bin/env python3
"""Дыбыс: өте бәсең әуен (өз синтезіміз) + жүгіріс қадамдары, тұяқ, су, тыныс, қабаттардың сырғуы, шаншу. Телефон динамигіне есептелген"""
import json, os, re, numpy as np
D0 = os.path.dirname(os.path.abspath(__file__)); src = open(D0 + '/../nasal-cycle/sound.py').read()
src = src.replace('out/nasal-cycle', 'out/stitch'); exec(src[:src.index('# --- тәжірибе')])
s2 = open(D0 + '/../swallow/sound.py').read(); exec(s2[s2.index('def gulp'):s2.index('# --- тәжірибе (үз')])
s3 = open(D0 + '/../piercing/sound.py').read(); exec(s3[s3.index('def cling'):s3.index('# --- хук')])
def step(a, g, f=230):   # кроссовка асфальтқа: жұмсақ соққы + құм сықыры
    q = Q(.16); put(body, a, unit(np.sin(2 * np.pi * f * q * (1 - 1.2 * q)) * np.exp(-q * 34) + .9 * F(nz(.16), 500, 3200) * np.exp(-q * 40) + .35 * F(nz(.16), 1800, 6000) * np.exp(-((q - .05) / .022) ** 2)), g); EV.append(('қадам', a, .1))
def run_(a, b, g, dt=np.pi / 8.6, g1=None):
    x = np.ceil(a / dt) * dt; n = 0
    while x < b: u = (x - a) / (b - a); step(x, (g + ((g1 if g1 is not None else g) - g) * u) * (1 if n % 2 else .85), 240 if n % 2 else 215); x += dt; n += 1
def hoof(a, g, f=640):
    q = Q(.13); put(body, a, unit(np.sin(2 * np.pi * f * q) * np.exp(-q * 55) + .6 * np.sin(2 * np.pi * f * 1.63 * q) * np.exp(-q * 75) + .4 * F(nz(.13), 700, 2800) * np.exp(-q * 70)), g); EV.append(('тұяқ', a, .08))
def stab(a, g):   # шаншу: өткір, бірақ жағымсыз емес
    q = Q(.5); put(body, a, unit((np.sin(2 * np.pi * (1500 * q - 900 * q * q)) + .6 * np.sin(2 * np.pi * (2230 * q - 1400 * q * q))) * np.exp(-q * 11) + .8 * F(nz(.5), 900, 4200) * np.exp(-q * 30)), g); EV.append(('шаншу', a, .3))
def splash(a, g, d=.55):
    q = Q(d); put(body, a, unit(F(nz(d), 500, 4200) * np.minimum(q / .03, 1) * np.exp(-q * 6.5)), g); [bub(a + .12 + .09 * k, g * .5) for k in range(4)]; EV.append(('су', a, .4))
def blow(a, d, g):   # қымтылған еріннен ақырын дем шығару
    q = Q(d); put(body, a, unit(F(nz(d), 900, 3000) * np.sin(np.pi * np.clip(q / d, 0, 1)) ** .7), g); EV.append(('дем', a + .2, d - .4))
def water(a, b, g):
    global body
    body = body + (F(pk, 350, 1200) * .8 + F(wh, 400, 1500) * .35) * (.65 + .35 * np.sin(2 * np.pi * .5 * t)) * g * en(a, b, .3, .3); EV.append(('су асты', a + .3, b - a - .6))
# --- хук
z = W(0, "it's") - .25; run_(.02, z + .5, .20); stab(W(0, 'stabbing') - .12, .15); whoosh(z, .7, .12); stab(W(0, 'think') + .28, .10); chime(W(0, 'not') - .05, 659, .07, 'белгі')
# --- 7/10
c = W(1, 'seven') - .15; m = W(1, 'swimmers') - .25; [pop(S(1) + .05 * i, .08, 380 + 45 * i) for i in range(10)]; run_(S(1) + .5, m - .1, .11); [stab(c + .09 * i, .045) for i in range(7)]
whoosh(m - .15, .6, .10); water(m, S(2) - .2, .03); splash(m + .15, .13); splash(m + .9, .11)
# --- іздеу
swell(S(2) - .1, 1.0, .06); [chime(W(2, "who's") - .05 + .12 * k, f, .06, 'белгі') for k, f in enumerate((523, 622, 784))]; whoosh(W(2, "let's") - .1, 1.1, .08)
# --- 1-күдікті
clap(W(3, 'suspect') - .05, .17, 190, 'белгі'); swell(W(3, 'the') - .1, .9, .08); breath(W(3, 'the') + .1, 1.3, .10); breath(W(3, 'under') - .1, 1.2, .09, False); vanish(W(3, 'running') - .1, .06)
# --- ат, түйе
q0 = W(4, 'even') - .2; n0 = S(5) - .25; G = 2 * np.pi / 7.2
for k in range(4):
    x = S(4) - .15 + G * k
    for dt, g in ((0, .16), (.17, .15), (.34, .19)):
        if x + dt < q0: hoof(x + dt, g, 600 + 90 * rng.random())
whoosh(q0 - .1, .6, .09); [hoof(x, .13, 420 + 40 * rng.random()) for x in np.arange(q0 + .1, n0, .36)]; [cling(q0 + .3 + .72 * k, .035, 1900) for k in range(4)]; pop(W(4, 'barely') - .1, .11, 440)
# --- тыныс сынағы
n = W(5, 'normal') - .15; tick(W(5, 'tested') - .15, .12); breath(S(5) + .1, 1.5, .09); breath(S(5) + 1.7, 1.5, .08, False); [chime(n + .11 * k, f, .07, 'белгі') for k, f in enumerate((784, 1047))]
# --- 2-күдікті
clap(W(6, 'suspect') - .05, .17, 190, 'белгі'); o = W(6, 'organs'); run_(o, S(7) - .3, .15); [bub(x, .07) for x in np.arange(o + .1, W(6, 'tug') - .2, .365)]; creak(W(6, 'tug') - .1, .9, .13, 180, 280, 'байлам'); creak(W(6, 'ligaments') - .05, 1.0, .11, 200, 300, 'байлам')
whoosh(S(7) - .3, .7, .11); water(S(7) - .2, S(8) - .2, .03); [splash(x, .13) for x in np.arange(S(7) + .05, S(8) - .6, .75)]; stab(W(7, 'still') - .12, .13)
# --- екі қабат
w = W(8, 'when') - .2; whoosh(S(8) - .25, 1.0, .11); pop(W(8, 'two') - .1, .11, 520); swell(W(8, 'one') - .15, .8, .06); swell(W(8, 'one', 1) - .15, .8, .06) if W.__code__.co_argcount > 2 else pop(W(8, 'wraps') - .1, .10, 587)
whoosh(w, .6, .10); [rub(x, x + .52, .06, 450, 2000, 'сырғу') for x in np.arange(w + .15, W(9, 'but') + .1, .604)]
pop(W(9, 'full') - .1, .11, 440); [zap(W(9, 'nerves') - .5 + .12 * k, .05) for k in range(5)]
h = W(9, 'rub') - .1; s_ = W(9, 'stabs') - .15; rub(h, h + .7, .13, 600, 2800); rub(h + .6, s_ + .05, .16, 700, 3200); stab(s_, .20); clap(s_, .14, 180, 'соққы'); [zap(s_ + .1 + .1 * k, .06) for k in range(6)]
# --- иық
swell(S(10) - .15, 1.1, .06); chime(W(10, 'strange') - .1, 587, .07, 'белгі'); stab(W(10, 'tip') - .25, .13); nn = W(10, 'nerve') - .4; [zap(nn + .11 * k, .05) for k in range(8)]; whoosh(nn, .9, .07)
# --- түсіндірме
run_(S(11) - .2, S(12) - .3, .11); [chime(W(11, 'best') - .1 + .1 * k, f, .06, 'белгі') for k, f in enumerate((659, 880))]; pop(W(11, 'not') - .1, .13, 300)
# --- тамақ
pop(S(12) - .1, .13, 360); clap(S(12) + .02, .12, 210, 'бургер'); pop(W(12, 'sugary') - .35, .12, 520); [bub(W(12, 'sugary') - .1 + .08 * k, .06) for k in range(9)]; fs = W(12, 'full') - .5; whoosh(fs - .1, .7, .09); swell(fs + .1, W(12, 'push') + .3 - fs, .09); creak(W(12, 'push') - .1, .9, .11, 170, 250, 'қысым')
for k in range(5): tick(W(12, 'give') + .22 * k, .10)
# --- не істеу керек
p1 = W(13, 'press') - .2; run_(S(13) - .1, p1, .15, .55, .10); [chime(W(13, w_) - .12, f, .06, 'белгі') for w_, f in (('slow', 523), ('press', 587), ('bend', 659), ('breathe', 784))]; pop(p1 + .3, .12, 240); whoosh(W(13, 'bend') - .2, .7, .09); blow(W(13, 'out') - .1, S(14) - W(13, 'out') - .1, .18)
vanish(W(14, 'fades') - .2, .06); [chime(W(14, 'soon') + .12 * k, f, .06, 'белгі') for k, f in enumerate((784, 988, 1175))]
run_(S(15) - .1, E(15) + .5, .12); pop(W(15, 'left') - .1, .14, 440); pop(W(15, 'right') - .1, .14, 587); [chime(E(15) - .02 + .08 * k, f, .06, 'белгі') for k, f in enumerate((784, 1047))]
src2 = open(D0 + '/../missing-tendon/sound.py').read(); tail_ = src2[src2.index('# --- әуен'):].replace("S(18) - 1 < x0 < S(22) - 1", "S(8) - 1 < x0 < S(11) - 1").replace('GB, GM = .62, .40', 'GB, GM = .62, .25')
exec(tail_)
