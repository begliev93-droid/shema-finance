#!/usr/bin/env python3
"""Дыбыс: өте бәсең әуен (өз синтезіміз, Content ID жоқ) + күн күркірі, бұлшықет гуілі, қан ағысы, шайнау + дауыс. Күркілдің 300–900 Гц обертондары бар, телефоннан да естіледі"""
import json, os, re, numpy as np
D = os.path.dirname(os.path.abspath(__file__)); src = open(D + '/../missing-tendon/sound.py').read()
i, j, k = src.index('# --- бастау және тәжірибе'), src.index('# --- әуен'), src.index('def clank'); D0 = D
pre = src[:i].replace("D = os.path.dirname(os.path.abspath(__file__)); O = D + '/../../out/missing-tendon'", "D = D0; O = D + '/../../out/ear-rumble'").replace('import json, os, numpy as np, soundfile as sf', 'import json, os, numpy as np, soundfile as sf')
exec(pre)
def rumble(a, d, g, hz=25, n='күркіл', atk=.5, rel=.7):   # бұлшықет күркілі: ~25 Гц дүбір, оның соғысы модульдейтін 60–900 Гц шу
    m = int(d * SR); q = np.arange(m) / SR; ph = 2 * np.pi * np.cumsum(hz * (1 + .10 * LP(nz(d), 3)[:m] / .012)) / SR
    am = (.5 + .5 * np.sin(ph)) ** 2 * (.65 + .35 * np.clip(.5 + LP(nz(d), 5)[:m] / .02, 0, 1.6))
    x = 1.0 * unit(F(nz(d)[:m], 45, 170)) * (.4 + .6 * am) + 1.1 * unit(F(nz(d)[:m], 260, 780)) * am + .5 * unit(np.tanh(3 * np.sin(ph * 4))) * am
    put(body, a, unit(LP(x, 1100)) * np.clip(q / atk, 0, 1) ** 1.3 * np.clip((d - q) / rel, 0, 1), g); EV.append((n, a, d))
def thunder(a, d, g, n='найзағай'):   # жақын күн күркірі: сытыр + домалақ дүбір
    m = int(d * SR); q = np.arange(m) / SR; r = np.zeros(m)
    for z in np.r_[0, np.sort(rng.random(9)) * d * .75]: r += np.where(q > z, np.exp(-(q - z).clip(0) * 4.5), 0) * (.4 + .6 * rng.random()) * np.exp(-z * .9)
    x = unit(F(nz(d)[:m], 40, 260)) * r + .95 * unit(F(nz(d)[:m], 250, 1000)) * r ** 1.4 + .35 * unit(F(nz(d)[:m], 900, 3200)) * np.exp(-q * 14); put(body, a, unit(x) * np.minimum(q / .006, 1) * np.clip((d - q) / .6, 0, 1), g); EV.append((n, a, min(d, .9)))
def chew(a, g):   # бас ішінен естілетін шайнау
    q = Q(.2)
    for u in range(5): put(body, a + .035 * u * (1 + .3 * rng.random()), unit(F(nz(.06), 350, 1900) * np.exp(-Q(.06) * 70)), g * (1 - .13 * u))
    put(body, a, np.sin(2 * np.pi * 120 * q) * np.exp(-q * 30), g * .6); EV.append(('шайнау', a, .18))
DUR = T['duration']
# --- хук
thunder(.28, 2.3, .34); thunder(1.22, 1.5, .24); rumble(.1, 2.2, .10, atk=.2)
pop(S(1) + .05, .11); body += F(wh, 300, 900) * en(S(2) - .3, S(3), .4, .4) * .006
pop(S(2) - .05, .15, 330); pop(S(3) - .05, .15, 330); rub(W(3, 'squeeze'), W(3, 'shut') + .4, .07, n='қабақ'); creak(W(3, 'tight') - .05, .9, .10, n='қабақ')
for u in range(3): tick(E(4) + .15 + u, .05)   # тыныштық: көрермен өз күркілін естісін, видео өзі күркілдемейді
rumble(W(5, 'low') - .15, 1.5, .27, atk=.25); whoosh(S(6) - .1, 1.2, .07, 400, 1800, 'бөлме'); vanish(W(6, 'not') - .02, .10)
chime(W(7, 'inside') - .05, 659, .09, 'белгі'); rumble(W(7, 'inside'), 1.5, .13)
# --- құлақ іші
whoosh(S(8) - .15, 1.9, .16); i0, i1 = S(9) - .2, S(17) - .3; amb = en(i0, i1, .8, .5) + .7 * en(S(22) - .1, S(23) - .3, .5, .4); body += LP(pk, 420) * amb * .020
for b in np.r_[np.arange(i0 + .3, i1 - .3, 60 / 64.), np.arange(S(22) + .1, S(23) - .5, 60 / 64.)]:   # ұйқы артериясының соғуы
    kk = float(np.interp(b, t[::480], amb[::480]))
    for dt, f, g in ((0, 52, .12), (.30, 70, .08)):
        q = Q(.26); e = np.exp(-q / .055) * np.minimum(q / .006, 1); put(body, b + dt, LP(.35 * np.tanh(3 * np.sin(2 * np.pi * f * q) * e) + 4 * F(nz(.26), 180, 620) * e, 1000), g * kk)
    q = Q(.7); put(body, b + .16, F(nz(.7), 280, 1000) * np.sin(np.pi * np.clip(q / .55, 0, 1)) ** 2, .032 * kk); EV.append(('жүрек', b, .3))
tap(W(9, 'eardrum') - .02, .24, 150, 'дабыл')
for u in range(3): tap(W(10, 'three') - .05 + u * .42, .15, 620 + 170 * u, 'сүйекше')
creak(W(11, 'pulls') - .1, 1.0, .13); chime(W(12, 'tensor') - .1, 659, .08); chime(W(12, 'tympani') - .1, 880, .08); pop(W(12, 'less') - .1, .12, 420)
creak(W(13, 'tightens') - .1, 1.3, .16); creak(W(13, 'pulls') - .1, 1.0, .17); pluck(E(13) - .45, 147, .17, 'дабыл керілуі')
rumble(W(14, 'trembles') - .1, S(15) - W(14, 'trembles') + .1, .20, atk=.3); rumble(S(15) + .2, S(16) - S(15), .10)
chime(W(15, 'inner') - .1, 784, .08); thunder(W(16, 'thunder') - .12, 1.7, .30); rumble(S(16), 1.8, .12)
# --- көз, есінеу, шайнау
pop(S(17) - .05, .13, 330); creak(S(17) + .05, .9, .11, n='қабақ'); rumble(S(17) + .3, S(90) - S(17) - .3, .16, atk=.25)
q = Q(1.7); yw = F(nz(1.7), 330, 1500) * np.sin(np.pi * np.clip(q / 1.7, 0, 1)) ** 1.3; put(body, S(90) + .1, unit(yw), .12); EV.append(('есінеу', S(90) + .1, 1.6)); rumble(W(90, 'big'), 1.4, .13)
pop(S(18) - .05, .14, 330); c0, n0 = W(18, 'turn') - .2, W(18, 'scientists') - .15
for b in np.arange(np.ceil(c0 * 9 / 2 / np.pi) * 2 * np.pi / 9, n0, 2 * np.pi / 9): chew(b, .17 * (1 if b < W(18, 'chewing') - .5 else .6))
chime(n0 + .1, 523, .08, 'белгі')
# --- жұдырық
pop(S(19), .12, 300); chime(W(19, 'normal') - .1, 784, .09, 'белгі'); chime(W(19, 'normal'), 1047, .06, 'белгі')
pop(S(20) - .05, .15, 330); whoosh(W(20, 'close') - .3, .9, .08, 400, 1800, 'қол'); tap(W(20, 'ears') + .15, .20, 170, 'саусақ'); rub(W(20, 'ears') + .1, W(20, 'thumbs') + .1, .06, 300, 1100, 'саусақ')
pop(S(21) - .05, .15, 330); creak(W(21, 'tight') - .1, 1.1, .15); [tick(E(21) + .15 + u * .95, .05) for u in range(3)]
rumble(S(22), 1.7, .27, 23, atk=.25); rumble(S(22) + 1.5, S(23) - S(22) - 1.6, .13, 23); chime(W(22, 'muscles') - .1, 659, .08, 'белгі'); buzz(W(22, 'muscles'), 1.8, .07)
# --- өз еркімен, соңы
c = W(23, 'command') - .1
for u in range(4): rumble(c + .1 + u * .898, .75, .17, 27, atk=.18, rel=.3)
pop(S(24), .10, 420); pop(S(25) - .05, .16, 210); pop(S(26), .10)
for w_, f in (('eyes', 392), ('fists', 523), ('command', 659)): pop(W(26, w_) - .05, .13, f)
swish(S(27), .05); rumble(E(27) - .9, DUR - E(27) + .85, .15, atk=.7, rel=.15)
tail = src[j:].replace("S(18) - 1 < x0 < S(22) - 1", "S(9) - 1 < x0 < S(17) - 1")
# тыңдау үзілістерінде әуен азаяды: көрермен өз күркілін естісін
tail = tail.replace("# --- араластыру", "mus = mus * (1 - .92 * np.clip(en(E(4) - .2, S(5), .6, .5) + en(E(21) - .1, S(22), .6, .5), 0, 1))[:, None]\n# --- араластыру", 1)
tail = tail.replace('GB, GM = .62, .40', 'GB, GM = .62, .25')
exec(tail)
