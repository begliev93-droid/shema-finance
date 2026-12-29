#!/usr/bin/env python3
"""Дыбыс: өте бәсең әуен (өз синтезіміз, Content ID жоқ) + ықылық (көкет соққысы → ауа жұтылуы → дауыс желбезегінің «тарс» жабылуы), дем, жүрек, су асты, жатыр, қан ағысы, жүйке + дауыс. Телефон динамигіне (>300 Гц) есептелген"""
import json, os, re, numpy as np
D0 = os.path.dirname(os.path.abspath(__file__)); src = open(D0 + '/../nasal-cycle/sound.py').read()
src = src.replace('out/nasal-cycle', 'out/hiccup'); exec(src[:src.index('# --- тәжірибе')])
s2 = open(D0 + '/../swallow/sound.py').read(); exec(s2[s2.index('def gulp'):s2.index('# --- тәжірибе (үз')])
def hic(a, g, k=1., n='ықылық'):   # көкет соққысы → кері кеткен дауысты дем → кілт үзілу. k — дауыс жиілігі (сәби жоғары)
    d = .13; q = Q(d); put(body, a - .02, np.sin(2 * np.pi * (150 * Q(.12) - 260 * Q(.12) ** 2)) * np.exp(-Q(.12) * 26), g * .7)
    f = k * (190 + 260 * (q / d) ** 1.4); ph = 2 * np.pi * np.cumsum(f) / SR; v = sum(np.sin(m * ph) * (np.exp(-((m * f - 520 * k) / 220) ** 2) + .55 * np.exp(-((m * f - 1750) / 380) ** 2) + .05) for m in range(1, 14))
    put(body, a, unit((v + .55 * F(nz(d), 700, 3200)) * (q / d) ** .7 * np.clip((d - q) / .004, 0, 1)), g)   # үні көтеріліп, 4 мс-та үзіледі
    c = Q(.09); put(body, a + d, (np.sin(2 * np.pi * 420 * k * c) + .5 * np.sin(2 * np.pi * 1130 * c)) * np.exp(-c * 75) + .5 * F(nz(.09), 900, 3500) * np.exp(-c * 130), g * .55); EV.append((n, a, .25))
def slam(a, g, n='есік'):
    clap(a, g, 190, n); q = Q(.4); put(body, a, (np.sin(2 * np.pi * 330 * q) + .6 * np.sin(2 * np.pi * 512 * q)) * np.exp(-q * 13) * np.minimum(q / .002, 1), g * .35)
def cough(a, g): [put(body, a + u * .26, unit(F(nz(.2), 380, 2000) * np.exp(-Q(.2) * 18) * np.minimum(Q(.2) / .006, 1)), g) for u in range(2)]; EV.append(('жөтел', a, .4))
def sneeze(a, g): breath(a - .05, .30, g * .5, n='түшкіру'); put(body, a + .34, unit(F(nz(.34), 900, 5200) * np.exp(-Q(.34) * 12) * np.minimum(Q(.34) / .008, 1)), g); EV.append(('түшкіру', a + .34, .2))
def under(a, b, g):   # су асты: бәсең гуіл + көпіршік
    global body
    body = body + (LP(pk, 520) * .8 + F(wh, 300, 900) * (.6 + .4 * np.sin(2 * np.pi * .33 * t)) * .25) * g * en(a, b, .4, .4); [bub(x + .3 * rng.random(), g * 2.2) for x in np.arange(a + .3, b - .3, .42)]; EV.append(('су', a + 1, 1.5))
def stream_(a, d, g): put(body, a, unit(F(nz(d), 420, 1500) * (.7 + .3 * np.sin(2 * np.pi * 2.3 * Q(d))) * np.sin(np.pi * Q(d) / d) ** .6), g); EV.append(('ағын', a, d))
# --- хук (сахнадағы HIC() уақыттарымен бірдей)
hic(.28, .30); hic(E(0) + .42, .32); breath(.95, 1.5, .07); heart(1.0, E(0) + .2, .8); tick(W(0, 'minding'), .04); hic(W(1, 'jerks') + .02, .13)
slam(W(1, 'snaps') + .04, .24); chime(W(1, 'stop') - .05, 523, .06, 'белгі')
cough(W(2, 'cough'), .16); chime(W(2, 'clears') + .1, 1047, .06, 'белгі'); sneeze(W(2, 'sneeze'), .15); chime(W(2, 'nose') + .1, 1319, .06, 'белгі'); hic(W(2, 'hiccup') + .25, .20); pop(W(2, 'pointless') - .05, .10, 220)
hic(W(3, 'why') + .9, .24); whoosh(S(4) - .15, 1.4, .10); pulses(W(4, 'brainstem') - .2, W(4, 'more'), .05, .36); swell(W(4, 'glitch') - .2, 1.0, .08); [tick(W(4, 'three') + u * .11, .06) for u in range(12)]; chime(W(4, 'years') - .05, 659, .08, 'белгі')
# --- баяу көрініс
swell(S(5) - .1, 1.8, .10, False); i0, i1 = S(5), E(8); body += (LP(pk, 420) * .012 + F(wh, 380, 1300) * (.5 + .5 * np.sin(2 * np.pi * .24 * t)) ** 1.5 * .006) * en(i0, i1, .6, .4); heart(S(6), E(8) - .2, .8)
pop(W(6, 'diaphragm') - .15, .11, 420); breath(W(6, 'moves') - .1, E(6) - W(6, 'moves') + .1, .15)
pop(W(7, 'eat') - .05, .10, 380); gulp(W(7, 'swallow'), .17); pop(W(7, 'fizzy') - .05, .10, 620); [bub(W(7, 'fizzy') + u * .06, .10) for u in range(22)]; [put(body, W(7, 'fizzy') + .05, unit(F(nz(1.6), 2500, 6500) * np.exp(-Q(1.6) * 2.2)), .035)]; [zap(W(7, 'irritate') + u * .22, .06) for u in range(4)]
pop(W(8, 'phrenic') - .2, .11, 480); pulses(W(8, 'nerve'), W(8, 'jerks') - .1, .075, .16); D8 = W(8, 'jerks') - .05; clap(D8, .30, 120, 'селкіл'); stream_(D8 + .15, E(8) - D8, .16)
SL = W(9, 'slam') - .02; [tick(x, .07) for x in np.arange(W(9, 'thirty'), SL - .1, .13)]; stream_(S(9) - .1, SL - S(9) + .1, .14); slam(SL + .06, .36); pop(W(9, 'like') - .05, .08, 240)
stream_(S(10) - .1, W(10, 'sudden') - S(10) + .2, .12); slam(W(10, 'sudden') + .1, .20); hic(W(10, 'hiccup') - .1, .22)
# --- өзің көр: үзілісте көрермен айтады — тек жұмсақ санақ
chime(S(11) - .05, 784, .07, 'белгі'); u0 = E(11) + .55; pop(u0, .11, 520); pop(u0 + .75, .08, 200); pop(u0 + 1.25, .11, 392)
a = W(12, 'catch') - .1; [clap(a + .05 + 1.5 * u, .12, 260, 'байлам') for u in range(3) if a + 1.5 * u < E(12)]
breath(W(13, 'breathe') - .1, W(13, 'slam') - W(13, 'breathe') + .1, .15); slam(W(13, 'slam') + .03, .24); chime(W(13, 'same') - .05, 523, .06, 'белгі')
# --- итшабақ
whoosh(S(14) - .2, 1.2, .10); under(S(14) - .1, S(17) - .1, .030); chime(W(14, 'tadpole') - .05, 880, .08, 'белгі'); chime(W(14, 'tadpole') + .08, 1175, .07, 'белгі')
pop(W(15, 'gills') - .15, .11, 420); pop(W(15, 'lungs') - .15, .11, 560); stream_(W(15, 'sucks') - .1, 2.0, .15); slam(W(15, 'shuts') + .05, .22); stream_(W(15, 'shuts') + .5, 2.6, .08); chime(W(15, "don't") - .2, 1047, .06, 'белгі')
stream_(W(16, 'water') - .1, W(16, 'door') - W(16, 'water') + .1, .15); slam(W(16, 'door') + .05, .24); chime(W(16, 'sound') - .05, 659, .08, 'белгі')
under(S(17) - .1, W(17, 'we') - .1, .030); breath(W(17, 'air') - .1, .9, .08); whoosh(W(17, 'we') - .3, 1.0, .08); pop(W(17, 'gills') - .1, .12, 220); pulses(W(17, 'old') - .2, E(17), .05, .4)
clap(W(18, "proven") - .05, .16, 170, 'белгі'); pop(W(18, 'another') - .1, .10, 460); gulp(W(18, 'milk') + .1, .10, .5); [bub(W(18, 'get') + u * .12, .11) for u in range(9)]
# --- жатыр
w0, w1 = S(19) - .2, E(19) + .3; body += (LP(pk, 480) * .03 + F(wh, 260, 700) * (.55 + .45 * np.sin(2 * np.pi * 1.1 * t)) * .010) * en(w0, w1, .4, .4); EV.append(('жатыр', w0 + 1, 2)); heart(w0 + .3, w1 - .4, 1.0); h = W(19, 'hiccup'); [hic(h + 1.35 * u, .13 - .02 * u, 1.75, 'сәби ықылығы') for u in range(3)]
# --- амалдар
hic(S(20) + .15, .15); hic(S(20) + 1.3, .14); breath(S(21) - .1, .9, .14); flow(W(21, 'raises') - .2, E(21) - W(21, 'raises') + .3, .15); swell(W(21, 'raises') - .1, 2.2, .08); heart(S(21) + .5, E(21), .9); chime(W(21, 'quiet') - .05, 784, .07, 'белгі')
gulp(S(22) + .15, .18); [bub(S(22) + .4 + u * .11, .07) for u in range(6)]; gulp(W(22, 'spoonful') + .1, .15); pulses(W(22, 'stimulates'), W(22, 'break') - .2, .055, .34); pop(W(22, 'vagus') - .1, .10, 520); swell(W(22, 'break') - .2, .9, .07, False); chime(W(22, 'break') + .3, 1047, .07, 'белгі')
pop(W(23, 'thin') - .05, .10, 240); chime(W(23, 'plenty') - .2, 784, .06, 'белгі')
# --- рекорд
heart(S(24), S(25), .7); c = W(24, 'charles') - .15; e = W(24, 'sixty') + .35; [tick(x, .06) for x in np.arange(c + .2, e, .075)]; [hic(c + .1 + .62 * u, .075) for u in range(int((S(25) - c - .3) / .62)) if c + .1 + .62 * u < E(24)]; clap(e, .20, 240, 'санақ'); chime(e, 880, .09, 'белгі')
pop(W(25, 'more') - .1, .10, 300); chime(W(25, 'see') - .05, 659, .08, 'белгі'); chime(W(25, 'see') + .08, 988, .07, 'белгі')
[hic(S(26) + x, .10) for x in (.4, 1.9, 3.4)]; [pop(W(26, 'that') - .05 + u * .22, .12, 392 + 90 * u) for u in range(4)]
src2 = open(D0 + '/../missing-tendon/sound.py').read(); tail = src2[src2.index('# --- әуен'):].replace("S(18) - 1 < x0 < S(22) - 1", "S(13) - 1 < x0 < S(18) - 1").replace('GB, GM = .62, .40', 'GB, GM = .62, .25')
exec(tail)
