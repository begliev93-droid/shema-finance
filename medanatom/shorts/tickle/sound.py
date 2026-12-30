"""Дыбыс: өте бәсең әуен (өз синтезіміз) + саусақтың теріге үйкелуі, қытық, күлкі, робот қозғалтқышы, өрмекші аяғы, егеуқұйрық шиқылы. Телефон динамигіне есептелген"""
import json, os, re, numpy as np
D0 = os.path.dirname(os.path.abspath(__file__)); src = open(D0 + '/../nasal-cycle/sound.py').read()
src = src.replace('out/nasal-cycle', 'out/tickle'); exec(src[:src.index('# --- тәжірибе')])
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
def squeeze(a, d, g):   # бұлшықеттің сығылуы: серпімді, төмендейтін созылма дыбыс
    q = Q(d); e = np.sin(np.pi * np.clip(q / d, 0, 1)) ** .8; f = 300 + 90 * np.sin(np.pi * q / d); ph = 2 * np.pi * np.cumsum(f) / SR_; x = np.sign(np.sin(ph)) * .35 + np.sin(ph * 1.5) * .4; x = F(x * (.5 + .5 * np.abs(F(nz(d), 8, 40)) / .1).clip(0, 1.4), 300, 1500) + .5 * unit(F(nz(d), 500, 2400)) * .25; put(body, a, unit(x * e), g); EV.append(('сығылу', a, d))
def flow(a, d, g):   # қан ағысы: толқынды су сыбдыры
    q = Q(d); put(body, a, unit(F(nz(d), 350, 1500) * (.45 + .55 * np.sin(2 * np.pi * 1.2 * q) ** 2) * np.minimum(1, np.minimum(q, d - q) / .3).clip(0)), g); EV.append(('ағыс', a, d))
def rumble(a, d, g):   # ішек күркілі: көпіршікті, ирек
    q = Q(d); f = 330 + 120 * np.sin(2 * np.pi * 2.3 * q) + 60 * np.sin(2 * np.pi * 5.1 * q); x = np.sin(2 * np.pi * np.cumsum(f) / SR_) * (F(nz(d), 6, 22) > 0) ; x = F(x, 250, 1400); put(body, a, unit(x * np.sin(np.pi * q / d) ** .7), g); [bub(a + d * rng.random(), g * .5) for _ in range(8)]; EV.append(('ішек', a, d))
def step(a, g): q = Q(.10); put(body, a, unit(F(nz(.10), 300, 1600) * np.exp(-q * 55)), g); EV.append(('қадам', a, .08))
SR_ = len(Q(1.0))
def rub(a, b, g, f=2.6):   # саусақ теріні сипайды: жұмсақ сыбдыр
    d = b - a; q = Q(d); e = np.minimum(1, np.minimum(q, d - q) / .2).clip(0); put(body, a, unit(F(nz(d), 900, 4200) * (.25 + .75 * np.abs(np.sin(np.pi * f * q / 2))) * e), g); EV.append(('сипау', a, d))
def tick_(a, b, g, dt=.11):   # қытық: жылдам жеңіл тықырлар
    for k, x in enumerate(np.arange(a, b, dt)): q = Q(.07); put(body, x, np.sin(2 * np.pi * (620 + 180 * (k % 3)) * q) * np.exp(-q * 60) + .35 * F(nz(.07), 1200, 5000) * np.exp(-q * 70), g * (.75 + .25 * rng.random())); EV.append(('қытық', x, .07))
def giggle(a, n, g, f0=300, up=1.0):   # күлкі: «ха-ха» форманттары
    x = a
    for k in range(n):
        d = .13; q = Q(d); f = f0 * (1.18 - .035 * k) * (1 + .05 * np.sin(2 * np.pi * 7 * q)); ph = 2 * np.pi * np.cumsum(f) / SR; v = sum(np.exp(-((h_ * f0 - 850) / 420) ** 2) * np.sin(h_ * ph) + .6 * np.exp(-((h_ * f0 - 1350) / 380) ** 2) * np.sin(h_ * ph) for h_ in range(1, 9)); e = np.minimum(1, q / .02) * np.exp(-q * 14)
        put(body, x, unit(v * e + .22 * F(nz(d), 1200, 5000) * np.exp(-q * 30)), g * (1 - .05 * k)); EV.append(('күлкі', x, d)); x += .185
def motor(a, b, g):   # робот: сервомотор
    d = b - a; q = Q(d); f = 330 + 90 * np.sin(2 * np.pi * .54 * q); ph = 2 * np.pi * np.cumsum(f) / SR; e = np.minimum(1, np.minimum(q, d - q) / .2).clip(0); put(body, a, unit((np.sin(ph) + .4 * np.sin(2 * ph) + .25 * np.sin(3 * ph)) * (.45 + .55 * np.abs(np.cos(2 * np.pi * .54 * q))) * e), g); EV.append(('робот', a, d))
def legs(a, b, g, dt=.075):   # өрмекші аяқтары
    for x in np.arange(a, b, dt): q = Q(.03); put(body, x, unit(F(nz(.03), 1800, 7000) * np.exp(-q * 160)), g * (.6 + .4 * rng.random())); EV.append(('өрмекші', x, .03))
def squeak(a, g, f=3100):   # егеуқұйрық (естілетін етіп төмендетілген)
    q = Q(.10); put(body, a, np.sin(2 * np.pi * np.cumsum(f * (1 + .22 * np.sin(np.pi * q / .10))) / SR) * np.sin(np.pi * q / .10) ** .7, g); EV.append(('шиқыл', a, .1))
# --- хук
n = W(0, 'nothing') - .15; b = W(0, 'but') - .1; x = W(0, 'torture') - .35
rub(.05, n, .13); clap(n + .05, .10, 220, 'белгі'); whoosh(b - .05, .6, .11); tick_(b + .3, S(1) - .15, .12); giggle(W(0, 'someone') + .3, 5, .10); clap(x + .1, .16, 160, 'белгі'); giggle(x + .3, 6, .15, 340)
# --- кім кінәлі
rub(S(1), W(1, 'who') - .2, .09); tick_(S(1) + .3, W(1, 'who') - .2, .07); pop(S(1) + .1, .12, 494); pop(S(1) + .3, .12, 587); w = W(1, 'who') - .1; whoosh(w, .7, .10); b = W(1, 'brain') - .35; clap(b + .05, .15, 170, 'белгі'); ring(b + .1, (440, 554, 659), .07)
# --- сынақ: үзілісте тек жұмсақ сыбдыр
ring(S(2) - .05, (523, 784), .07); rub(W(2, 'drag'), S(3) - .4, .09, 1.6); whoosh(S(3) - .15, .6, .10); tick_(S(3) + .6, S(4) - .3, .12); giggle(W(3, 'much') + .1, 6, .11, 330)
# --- мишық
whoosh(S(4) - .1, .9, .10); c = W(4, 'cerebellum') - .3; ring(c, (523, 659, 784), .08); [zap(c + .5 + .4 * k, .06) for k in range(3)]; ring(W(4, 'predict') - .25, (659, 880), .07)
# --- болжам
rub(S(5), S(5) + .9, .05); a = W(5, 'already') - .2; chime(a, 988, .08, 'белгі'); chime(a + .55, 988, .06, 'белгі'); s = W(5, 'turns') - .2; [pop(s + .2 + .11 * k, .11, 784 * .89 ** k) for k in range(7)]; clap(s + .1, .08, 260, 'тию'); vanish(s + .8, .07)
# --- өрмекші
pop(W(6, 'your') - .15, .12, 494); rub(S(6), W(6, 'someone') - .2, .08); e = W(6, 'someone') - .1; whoosh(e, .5, .09); tick_(e + .3, W(6, 'spider') - .5, .09); s = W(6, 'spider') - .45; legs(s, S(7) - .3, .24); chime(s + .1, 311, .08, 'белгі'); chime(s + .25, 294, .08, 'белгі')
# --- робот
r = W(7, 'robot') - .9; i0 = W(7, 'copied') - .3; d = W(7, 'delay') - .3; rub(S(7), r, .06); clap(W(7, 'cheat') - .1, .11, 330, 'белгі'); motor(r - .1, W(7, 'prediction') - .2, .038); clap(r + .5, .12, 520, 'робот'); chime(i0 - .1, 880, .07, 'белгі'); pop(d, .13, 587); chime(d + .2, 659, .06, 'белгі'); tick_(W(7, 'more') - .5, W(7, 'prediction') - .2, .11); giggle(W(7, 'ticklish') + .2, 5, .11, 320); clap(W(7, 'prediction') - .1, .13, 170, 'белгі'); vanish(W(7, 'match') - .2, .07)
# --- екі түрі
ring(S(8) - .05, (523, 659), .06); l = W(8, 'light') - .2; pop(l, .12, 659); rub(S(8) + .1, W(8, 'deep') - .3, .06, 1.4); d = W(8, 'deep') - .2; whoosh(d, .5, .11); tick_(d + .2, S(9) - .3, .13, .09); giggle(d + .5, 7, .12, 300); giggle(W(8, 'laughter') - .3, 7, .15, 340)
# --- бірдей күлкі
giggle(S(9) + .1, 6, .11, 280); o = W(9, 'one') - .1; whoosh(o, .5, .09); pop(W(9, "didn't") - .2, .12, 330); s = W(9, 'smiled') - .2; ring(s, (523, 659, 784), .07); giggle(s + .4, 5, .09, 260); giggle(s + .5, 5, .09, 350); m = W(9, 'and') - .1; whoosh(m, .5, .09); motor(m, S(10) - .2, .035); tick_(m + .3, S(10) - .3, .09); giggle(W(9, 'still') - .1, 7, .14, 320)
# --- егеуқұйрық
n = W(10, 'nervous') - .3; [squeak(S(10) + .2 + .27 * k + .05 * rng.random(), .075, 2700 + 500 * rng.random()) for k in range(int((n - S(10) - .4) / .27))]; tick_(S(10) + .1, n - .2, .07); chime(n, 294, .09, 'белгі'); whoosh(n, .7, .08); vanish(W(10, 'stops') - .3, .09); clap(W(10, 'stops') - .05, .12, 170, 'белгі')
# --- құпия
rub(S(11), W(11, 'because') - .2, .08); ring(S(11) - .05, (440, 554), .07); c = W(11, 'because') - .1; whoosh(c, .7, .09); ring(W(11, 'surprise') - .1, (523, 659, 784, 1047), .08)
# --- сұрақ
ring(W(12, 'where') - .1, (523, 659), .06); [pop(W(12, w) - .12, .16, f) for w, f in (('feet', 392), ('ribs', 494), ('neck', 659))]; giggle(W(12, 'neck') + .5, 5, .10, 330)
src2 = open(D0 + '/../missing-tendon/sound.py').read(); tail_ = src2[src2.index('# --- әуен'):].replace("S(18) - 1 < x0 < S(22) - 1", "S(2) - 1 < x0 < S(4) - 1").replace('GB, GM = .62, .40', 'GB, GM = .62, .25')
exec(tail_)
