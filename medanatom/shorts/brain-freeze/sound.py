import os; exec(open(os.path.dirname(os.path.abspath(__file__)) + '/../../engine/sfx.py').read())
whoosh(0, .7, .10); tap(.95, .12); o_ = W(0, 'forehead') - .15; [chime(o_ + .01 * k, 1760 * (1 + .006 * k), .03, 'мұз') for k in range(3)]; clap(o_, .18, 240, 'ауыру'); ring(o_ + .05, (988, 932, 880), .05); clap(W(0, 'nothing') + .1, .14, 190, 'белгі')
[bub(S(1) + .2 * k, .07) for k in range(5)]; pop(W(1, 'cold') - .45, .13, 659)
whoosh(S(2) - .1, .5, .07); pop(W(2, 'roof') - .1, .13, 587); beat(W(2, 'packed') - .1, S(3) - .1, .12)
l_, c_, o_ = W(3, 'lands') + .05, W(3, 'clamp') - .1, W(3, 'snap') + .1; clap(l_, .16, 170, 'қону'); air_(l_, 1.2, .08); ring(l_ + .1, (1319, 1175, 988), .05); squeeze(c_, .7, .16); clap(c_ + .3, .15, 260, 'қысылу'); boing(o_, .18, 260); flow(o_ + .2, S(4) - o_ - .3, .15)
[zap(x, .09) for x in np.arange(S(4) + .1, W(4, 'travels') - .2, .42)]; clap(W(4, 'alarm') - .1, .14, 300, 'дабыл'); [chime(W(4, 'alarm') + .15 * k, (988, 784)[k % 2], .06, 'дабыл') for k in range(6)]; [zap(x, .08) for x in np.arange(W(4, 'travels'), S(5) - .2, .6)]
pop(W(5, 'forehead') - .15, .13, 587); phone(W(5, 'call') - .1, .05, 1); zap(W(5, 'call') + .2, .08); clap(W(5, 'blames') + .6, .16, 190, 'қате')
beat(S(6) + .1, S(7) - .3, .15, .9); pop(W(6, 'arm') - .2, .12, 440)
whoosh(S(7) - .1, .5, .07); grow(W(7, 'thirty') - .3, .5, .06, 330); grow(W(7, 'under') - .2, .6, .07, 440); ring(W(7, 'doubled') - .1, (659, 784, 988), .07)
[pop(W(8, 'survey') - .3 + .06 * k, .08, 494 * 1.05 ** k) for k in range(10)]; [pop(W(8, 'four') - .1 + .12 * k, .13, 880 - 60 * k) for k in range(4)]; [chime(W(8, 'migraines') + .5 * k, 622, .05, 'мигрень') for k in range(3)]
ring(S(9) + .05, (523, 659, 784), .07); squeeze(W(9, 'press') - .1, .8, .14); [hiss(W(9, 'hold') + 1.2 * k, .9, .05) for k in range(3)]; flow(W(9, 'tiny') - .2, 2.0, .09)
hiss(S(10) + .1, 2.4, .07); tap(S(10) + .05, .14); ring(W(10, 'five') - .15, (659, 784, 1047), .06)
[pop(W(11, w) - .15, .14, f) for w, f in (('spheno', 494), ('ganglio', 587))]; boing(W(11, 'try') - .05, .15, 330)
[(pop(W(12, w) - .12, .14, f)) for w, f in (('ice', 659), ('slushies', 587), ('cold', 523))]; [drip(W(12, 'cold') + .1 * k, .08, 900 + 200 * k) for k in range(4)]
music(tr=2, bar=3.6, minor=(3, 6))
