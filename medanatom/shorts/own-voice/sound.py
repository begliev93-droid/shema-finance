"""Дыбыс: өте бәсең әуен (өз синтезіміз) + байлам тербелісі, ауа/сүйек жолы, хабарлама дыбысы. Диктор дауысына әсер: «бас ішінде» — жуан, «жазбада» — жіңішке. Телефон динамигіне есептелген"""
import json, os, re, numpy as np
D0 = os.path.dirname(os.path.abspath(__file__)); src = open(D0 + '/../nasal-cycle/sound.py').read()
src = src.replace('out/nasal-cycle', 'out/own-voice'); exec(src[:src.index('# --- тәжірибе')])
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
def buzz(a, b, g, f=150):   # дауыс байламының дірілі
    d = b - a; q = Q(d); ph = 2 * np.pi * np.cumsum(f * (1 + .03 * np.sin(2 * np.pi * 4 * q))) / SR; x = sum(np.sin(k * ph) / k ** .6 for k in range(1, 14)); e = np.minimum(1, np.minimum(q, d - q) / .15).clip(0); put(body, a, unit(F(x, 280, 2200) * e), g); EV.append(('діріл', a, d))
def air_(a, d, g): q = Q(d); put(body, a, unit(F(nz(d), 700, 3200) * np.sin(np.pi * np.clip(q / d, 0, 1)) ** 1.2), g); EV.append(('ауа', a, d))
def hum(a, b, g):   # сүйек арқылы гуіл
    d = b - a; q = Q(d); x = np.sin(2 * np.pi * 330 * q) + .6 * np.sin(2 * np.pi * 440 * q + .5 * np.sin(2 * np.pi * 3 * q)); put(body, a, .7 * unit(x * (.6 + .4 * np.sin(2 * np.pi * 5 * q)) * np.minimum(1, np.minimum(q, d - q) / .2).clip(0)), g); EV.append(('сүйек', a, d))
def tap(a, g): q = Q(.06); put(body, a, unit(np.sin(2 * np.pi * 1100 * q) * np.exp(-q * 90) + .5 * F(nz(.06), 1500, 5000) * np.exp(-q * 150)), g); EV.append(('түрту', a, .05))
# --- хук
tap(.06, .16); x = W(0, 'no') - .1; clap(x, .15, 220, 'белгі'); whoosh(x - .05, .5, .09); b_ = W(0, 'bad') - .12; chime(b_, 330, .08, 'белгі'); chime(b_ + .2, 277, .08, 'белгі'); e_ = W(0, 'exactly') - .3; whoosh(e_, .5, .10); ring(e_ + .1, (523, 659, 784), .07)
# --- жеке нұсқа
a_ = W(1, 'private') - .3; hum(a_, S(2) - .3, .05); ring(a_, (440, 554, 659), .07); pop(W(1, 'only') - .15, .13, 587)
# --- сынақ: көрермен сөйлейтін үзілістерде тыныштық
ring(S(2) - .05, (523, 784), .07); pop(W(2, 'hello') - .1, .11, 587); chime(T['lines'][2]['end'] + .05, 880, .07, 'белгі')
whoosh(S(3) - .15, .5, .09); p_ = W(3, 'plug') + .5; tap(p_, .16); clap(p_ + .02, .10, 200, 'белгі'); chime(T['lines'][3]['end'] + .05, 880, .07, 'белгі')
clap(W(4, 'louder') - .08, .13, 190, 'белгі'); clap(W(4, 'deeper') - .08, .14, 140, 'белгі'); hum(W(4, 'like'), S(5) - .1, .05)
# --- байламдар, екі жол
whoosh(S(5) - .15, .7, .09); f_ = W(5, 'vocal') - .15; buzz(f_, W(5, 'two') - .5, .060); ring(W(5, 'more') - .15, (659, 880), .06); r_ = W(5, 'two') - .5; whoosh(r_, .8, .10); [pop(r_ + .15 + .2 * k, .13, 494 * (1 + .33 * k)) for k in range(2)]
pop(S(6) - .05, .12, 659); m_ = W(6, 'mouth') - .7; air_(m_, 1.6, .10); e_ = W(6, 'onto') - .15; whoosh(e_, .4, .08); clap(W(6, 'eardrum') - .05, .16, 240, 'дабыл'); clap(W(6, 'eardrum') + .18, .10, 260, 'дабыл'); [pop(W(6, "that's") - .15 + .13 * k, .11, 494 * 1.15 ** k) for k in range(4)]
pop(S(7) - .05, .12, 494); hum(W(7, 'buzz') - .1, W(7, 'and') - .2, .055); ring(W(7, 'inner') - .1, (523, 659, 784), .07); [pop(W(7, 'deep') - .1 + .09 * k, .11, 523 * .89 ** k) for k in range(4)]
# --- жуан / жіңішке
whoosh(S(8) - .15, .6, .08); hum(W(8, 'rich') - .1, S(9) - .3, .045)
tap(S(9) + .05, .14); air_(S(9) + .2, 1.5, .08); clap(W(9, 'air') - .1, .15, 300, 'белгі'); o_ = W(9, 'so') - .1; tap(o_, .15); whoosh(o_, .4, .08); vanish(o_ + .7, .07); s_ = W(9, 'shock') - .2; chime(s_, 370, .07, 'белгі'); clap(W(9, 'voice') - .1, .13, 200, 'белгі'); clap(W(9, 'confrontation') - .05, .14, 160, 'белгі')
# --- құлаққап
ring(S(10) - .05, (523, 659), .06); tap(W(10, 'headphones') + .1, .13); clap(W(10, 'skip') - .2, .13, 300, 'белгі'); buzz(W(10, 'buzz') - .1, S(11) - .2, .055, 190)
# --- зерттеу
r_ = W(11, 'rated') - .7; [pop(r_ + .12 * k, .13, 494 * 1.12 ** k) for k in range(4)]; ring(W(11, 'hidden') - .25, (659, 784, 988), .07); w_ = W(11, 'they') + .1; [tap(w_ + .1 * k, .10) for k in range(9)]; ring(w_ + 1.0, (784, 988, 1175), .07)
# --- соңы
b_ = W(12, 'still') - .3; whoosh(b_, .5, .08); ring(b_ + .1, (440, 554, 659), .07); hum(b_, W(12, 'without') - .3, .04); vanish(W(12, 'without') - .3, .09)
tap(S(13), .14); [pop(W(13, w) - .12, .16, f) for w, f in (('love', 659), ('hate', 392), ('even', 523))]
# --- диктор дауысына әсер
def seg(v, a, b, f):
    i, j = int(a * SR), int(b * SR); x = v[i:j]; y = f(x); y = y * np.sqrt((x ** 2).mean() / ((y ** 2).mean() + 1e-12)); k = int(.03 * SR); m = np.ones(j - i); m[:k] = np.linspace(0, 1, k); m[-k:] = np.linspace(1, 0, k); v[i:j] = x * (1 - m) + y * m; return v
def rich(x, r=.0):
    y = LP(x, 2600) + 1.9 * F(x, 110, 480) + .18 * x
    if r: q = Q(.28); ir = F(nz(.28), 180, 1500) * np.exp(-q * 15); ir /= np.sqrt((ir ** 2).sum()); y = y + r * fftconvolve(y, ir)[:len(x)]
    return y * 1.12
def thin(x): y = F(F(x, 750, 3600), 750, 3600); y = y / (np.abs(y).max() + 1e-9); return np.tanh(y * 2.2)
def VFX(v):
    E = lambda i: T['lines'][i]['end'] + .12
    seg(v, W(4, 'louder') - .05, E(4), lambda x: rich(x, .55)); seg(v, W(8, 'sound') - .05, E(8), lambda x: rich(x, .22)); seg(v, W(9, 'sound') - .05, W(9, 'psych') - .12, thin); seg(v, W(12, 'just') - .05, E(12), thin); return v
src2 = open(D0 + '/../missing-tendon/sound.py').read(); tail_ = src2[src2.index('# --- әуен'):].replace("S(18) - 1 < x0 < S(22) - 1", "S(5) - 1 < x0 < S(8) - 1").replace('GB, GM = .62, .40', 'GB, GM = .62, .25')
k_ = "v = np.pad(v, (0, N - len(v)));"; assert k_ in tail_; exec(tail_.replace(k_, k_ + " v = VFX(v);"))
