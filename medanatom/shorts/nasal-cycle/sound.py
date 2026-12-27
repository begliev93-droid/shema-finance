#!/usr/bin/env python3
"""Дыбыс: өте бәсең әуен (өз синтезіміз, Content ID жоқ) + кең/тар танаумен дем алу, қан ағысы, кеуекті тіннің ісінуі, жүйке импульсі, төсек + дауыс. Телефон динамигіне (>300 Гц) есептелген"""
import json, os, numpy as np
D0 = os.path.dirname(os.path.abspath(__file__)); src = open(D0 + '/../missing-tendon/sound.py').read()
i, j = src.index('# --- бастау және тәжірибе'), src.index('# --- әуен')
exec(src[:i].replace("D = os.path.dirname(os.path.abspath(__file__)); O = D + '/../../out/missing-tendon'", "D = D0; O = D + '/../../out/nasal-cycle'"))
DUR = T['duration']
def breath(a, d, g, wide=True, n=None):   # танаумен дем алу: кең — жұмсақ, толық; тар — жіңішке, ысқырықты
    q = Q(d); e = np.sin(np.pi * np.clip(q / d, 0, 1) ** .75) ** 1.3; tu = 1 + .25 * LP(nz(d), 9) / .02
    x = F(nz(d), 380, 1700) + .45 * F(nz(d), 1700, 3600) if wide else .8 * F(nz(d), 1500, 2600, 3) + .35 * F(nz(d), 2600, 4200) + .25 * np.sin(2 * np.pi * np.cumsum(1900 + 120 * np.sin(2 * np.pi * 5 * q)) / SR) * .2 * np.abs(LP(nz(d), 30)) / .03
    put(body, a, unit(x * e * tu.clip(.5, 1.6)), g); EV.append((n or ('кең танау' if wide else 'тар танау'), a, d))
def flow(a, d, g, n='қан ағысы'):   # қан құйылуы: дүрсілмен толқитын шу
    q = Q(d); p = .45 + .55 * np.sin(np.pi * ((q * 1.15) % 1)) ** 2; x = F(nz(d), 260, 900) * p + .6 * LP(nz(d), 200) * p; put(body, a, unit(x) * np.clip(q / .3, 0, 1) * np.clip((d - q) / .4, 0, 1), g); EV.append((n, a, d))
def swell(a, d, g, up=True, n='ісіну'):   # су сіңген губка: созылған сықыр + көтерілетін үн
    q = Q(d); f = 230 + 210 * (q / d if up else 1 - q / d); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * .35 + .3 * np.sin(4 * np.pi * np.cumsum(f) / SR); put(body, a, unit(x * np.sin(np.pi * q / d) + .5 * F(nz(d), 300, 1000) * np.sin(np.pi * q / d)), g); EV.append((n, a, d))
    for u in np.arange(.05, d - .1, .13): bub(a + u + .05 * rng.random(), g * .25)
def drip(a, g=.1, f=900): q = Q(.16); put(body, a, np.sin(2 * np.pi * (f * q + 1800 * q * q)) * np.exp(-q * 26) * np.minimum(q / .002, 1), g); EV.append(('тамшы', a, .08))
def pulses(a, b, g, dt=.42):
    for x in np.arange(a, b, dt): zap(x, g); chime(x, 1320, g * .35, 'импульс', .3)
def heart(a, b, g0=1):
    for x in np.arange(a, b, 60 / 64.):
        for dt, f, g in ((0, 52, .12), (.30, 70, .08)): q = Q(.26); e = np.exp(-q / .055) * np.minimum(q / .006, 1); put(body, x + dt, LP(.35 * np.tanh(3 * np.sin(2 * np.pi * f * q) * e) + 4 * F(nz(.26), 180, 620) * e, 1000), g * g0)
        EV.append(('жүрек', x, .3))
# --- тәжірибе
pop(.12, .14, 300); rub(.05, .5, .06, n='саусақ'); breath(W(0, 'breathe') + .05, E(0) + 1.5 - W(0, 'breathe'), .20)
pop(S(1) - .05, .13, 420); whoosh(S(1) - .1, .6, .07, 400, 1800, 'қол'); tap(W(1, 'other') + .15, .16, 210, 'саусақ'); breath(E(1) + .05, 1.7, .16, False)
breath(W(2, 'wide') - .1, 1.3, .12); breath(W(2, 'slightly') - .1, 1.3, .09, False); pop(W(2, 'wide') - .1, .10, 520); pop(W(2, 'slightly') - .1, .10, 300)
chime(W(3, "doesn't") - .05, 784, .08, 'белгі'); chime(W(3, "doesn't") + .05, 1047, .05, 'белгі')
whoosh(S(4) - .15, 1.2, .09); chime(W(4, 'nasal') - .1, 659, .08, 'белгі'); chime(W(4, 'cycle') - .05, 880, .07, 'белгі'); swell(S(4) + .6, 1.8, .06); swell(S(5) + .6, 1.8, .06, False); vanish(W(5, 'type') - .05, .09)
# --- мұрын іші
whoosh(S(6) - .1, 2.2, .17); i0, i1 = W(6, 'nasal') + .1, S(12) - .3; amb = en(i0, i1, .6, .5) + .8 * en(S(14) - .2, S(16) - .3, .5, .4) + .7 * en(S(17) - .1, S(19) - .2, .5, .4) + .7 * en(S(20) - .2, S(24) - .2, .5, .4)
body += (LP(pk, 420) * .018 + F(wh, 400, 1400) * (.5 + .5 * np.sin(2 * np.pi * .24 * t)) ** 1.5 * .010) * amb   # жұмсақ дем
for a, b, g in ((i0 + .4, i1 - .4, 1), (S(14), S(16) - .8, .7)): heart(a, b, g)
for u in range(3): pop(W(7, 'three') - .1 + u * .42, .10, 380 + 110 * u)
chime(W(7, 'turbinates') - .1, 784, .08, 'белгі'); swell(W(7, 'soft') - .1, 1.2, .08); flow(W(8, 'dense') - .6, E(8) - W(8, 'dense') + .7, .12); pop(W(9, 'erectile') - .05, .15, 220); pop(W(9, 'tissue') - .05, .12, 260)
# --- ми, ісіну
whoosh(S(10) - .1, .9, .08); pulses(W(10, 'sends') - .05, W(10, 'flood') - .4, .06); flow(W(10, 'flood') - .3, S(11) - W(10, 'flood') + 1.2, .17); swell(W(11, 'swells') - .1, 1.6, .12); pop(W(11, 'swells') - .05, .10, 300)
swell(W(11, 'shrinks') - .4, 1.1, .08, False); pop(W(11, 'shrinks') - .05, .10, 560); breath(W(11, 'most') - .2, 1.7, .15)
pop(W(12, "can't") - .05, .14, 220); pop(W(12, 'control') - .05, .10, 260); whoosh(S(13) - .15, .9, .08); chime(W(13, 'hypothalamus') - .1, 659, .09, 'белгі'); chime(W(13, 'hypothalamus') + .1, 988, .06, 'белгі'); pulses(W(13, 'autonomic') - .2, S(14) - .3, .055, .46)
for x in np.arange(S(14), S(15) - .5, .42): tick(x, .08)
flow(W(14, 'drains') - .2, 2.6, .12); swell(W(14, 'fills') - .5, 1.4, .10); breath(W(14, 'trading') - .1, 1.7, .10)
swell(W(15, 'swelling') - .3, 1.1, .11)
for u in range(7): bub(W(15, 'mucus') - .1 + u * .17, .09)
breath(W(15, 'completely') - .1, 1.5, .13, False); pop(W(15, 'completely') - .05, .13, 200)
# --- неге
pop(W(16, 'why') - .05, .15, 330); tap(W(16, 'block') - .05, .18, 160, 'саусақ'); breath(W(16, 'half') - .1, 1.5, .12); chime(W(17, 'maintenance') - .1, 659, .07, 'белгі')
breath(W(18, 'breathing') - .1, 2.4, .13, True, 'құрғақ ауа'); [drip(W(18, 'resting') + .1 + u * .31, .085, 700 + 260 * rng.random()) for u in range(9)]
pop(W(19, 'second') - .05, .11, 420); breath(W(19, 'upgrade') - .1, 1.9, .13); chime(W(19, 'smell') - .1, 880, .06, 'белгі')
whoosh(S(20) - .1, .8, .08); [chime(x, 1047 + 131 * (u % 4), .05, 'жылдам молекула', .5) for u, x in enumerate(np.arange(S(20) + 1.2, S(22) - .3, .30))]; breath(W(20, 'fast-') - .2, 1.8, .15); chime(S(21), 784, .07, 'белгі')
[chime(x, 392 + 65 * (u % 3), .07, 'баяу молекула', .9) for u, x in enumerate(np.arange(S(22) + 1.0, S(24) - .3, .92))]; breath(W(22, 'more') - .1, 2.2, .09, False); chime(S(23), 523, .07, 'белгі')
whoosh(S(24) - .1, .9, .08); [chime(W(24, 'wider') - .1 + u * .09, f, .055, 'белгі') for u, f in enumerate((523, 659, 784, 1047))]
# --- бүйірмен жату
whoosh(W(25, 'lie') - .2, 1.3, .12, 300, 1500, 'аударылу'); rub(W(25, 'lie'), W(25, 'side') + .4, .10, 350, 1500, 'төсек'); swell(W(25, 'clogs') - .4, 1.2, .10); breath(W(25, 'clogs') + .2, 1.1, .10, False); pop(W(26, 'not') - .05, .12, 260)
for u in range(3): tap(W(27, 'pressure') - .05 + u * .75, .30, 190, 'қысым')
pulses(W(27, 'reflex') - .3, W(27, 'opens') + .3, .06, .36); chime(W(27, 'opens') - .05, 784, .08, 'белгі'); breath(W(27, 'upper') - .1, 2.2, .16)
# --- финал
pop(S(28) - .05, .13, 420); tap(S(28) + .45, .15, 210, 'саусақ'); breath(E(28) - .1, 1.1, .16); breath(S(29) + 1.1, 1.0, .11, False)
for w_, f in (('left', 392), ('right', 523), ('equal', 659)): pop(W(30, w_) - .05, .13, f)
tail = src[j:].replace("S(18) - 1 < x0 < S(22) - 1", "S(12) - 1 < x0 < S(17) - 1").replace('GB, GM = .62, .40', 'GB, GM = .62, .28')
exec(tail)
