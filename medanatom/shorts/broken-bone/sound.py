import os; exec(open(os.path.dirname(os.path.abspath(__file__)) + '/../../engine/sfx.py').read())
clink = lambda a, g: [chime(a + .005 * k, 1400 * (1 + .5 * k), g, 'балға соғу', .15) for k in range(2)]
snap(.40, .22); crunch(.40, .30, .26); clap(.42, .26, 260, 'сыну'); [tap(.75 + .09 * k, .09) for k in range(4)]; grow(W(0, 'body') - .2, 1.2, .08, 300); ring(W(0, 'watch') - .1, (523, 659, 784), .07)
flow(S(1) + .1, 3.0, .15); [drip(S(1) + .3 + .33 * k, .10, 500 + 200 * rng.random()) for k in range(9)]; beat(W(1, 'alive') - .2, W(1, 'fills') - .3, .13, .8); squeeze(W(1, 'fills') - .2, 1.3, .12)
c_ = W(2, 'construction') - .3; clap(c_, .16, 220, 'белгі'); [clink(c_ + .35 + .32 * k, .06) for k in range(5)]; [chime(W(2, 'calling') + .5 * k, 784, .06, 'шақыру') for k in range(3)]
[step(S(3) + .12 * k, .10) for k in range(16)]; [pop(S(3) + .16 * k + .6, .10, 587 + 60 * k) for k in range(5)]; grow(W(3, 'bridge') - .4, 1.3, .09, 260); ring(W(3, 'nose') - .4, (659, 784, 988), .06)
[squeeze(S(4) + .1 + .75 * k, .7, .12) for k in range(3)]; c_ = W(4, 'cast') - .5; whoosh(c_, .5, .10); clap(c_ + .5, .17, 170, 'гипс'); r_ = W(4, 'tear') - .2; tear(r_, .22); crunch(r_, .3, .14); clap(r_ + .15, .13, 180, 'жоқ')
clock(S(5), W(5, 'calcium') - .5, .12, .3); p_ = W(5, 'calcium') - .3; [chime(p_ + .11 * k, 1500 + 800 * rng.random(), .035, 'кальций', .2) for k in range(18)]; crunch(W(5, 'rough') - .2, .7, .10); clap(W(5, 'on') - .2, .15, 320, 'рентген'); ring(W(5, 'knot') - .2, (523, 659, 784), .06)
ring(S(6) + .1, (523, 659, 784), .06); d_ = W(6, 'demolition') - .2; [step(d_ + .22 * k, .14) for k in range(5)]; giggle(d_ + 1.2, .08, 4, 380); hiss(W(6, 'acid') - .2, 2.4, .13); [bub(W(6, 'acid') + .17 * k, .09) for k in range(9)]; crunch(W(6, 'eat') - .1, 1.8, .11); [clink(W(6, 'builders') + .3 * k, .06) for k in range(6)]
clock(S(7), W(7, 'carve') - .4, .11, .3); [crunch(WN(7, 'carve', k) - .1, .5, .12) for k in range(2)]; [(clink(WN(7, 'refill', k) - .05, .07), clink(WN(7, 'refill', k) + .2, .07)) for k in range(2)]; ring(W(7, 'old') - .2, (523, 659, 784, 1047), .07)
tear(W(8, 'cut') - .05, .15) if any(w['w'].lower().startswith('cut') for w in T['lines'][8]['words']) else None; clap(W(8, 'get') + .1, .13, 190, 'белгі'); snap(W(8, 'break') - .05, .16); whoosh(W(8, 'new') - .6, .8, .08); ring(W(8, 'new') - .1, (659, 784, 1047), .07)
air_(W(9, 'smokers') - .1, 1.6, .10); hiss(W(9, 'smokers') - .1, 1.2, .07); grow(W(9, 'twice') - .5, .4, .07, 330); grow(W(9, 'twice') - .2, .6, .08, 330); clap(W(9, 'twice') + .4, .14, 180, 'белгі')
ring(S(10) + .05, (523, 659, 784), .07); [air_(x, .8, .08) for x in np.arange(W(10, 'run') - .1, W(10, 'bump') - .6, 1.6)]; pop(W(10, 'one') - .1, .11, 440); boing(W(10, 'bump') - .05, .15, 300)
whoosh(S(11) - .1, .6, .08); [pop(W(11, 'which') - .6 + .14 * k, .13, 494 + 70 * k) for k in range(4)]
music(tr=-1, bar=3.5, minor=(4, 5))
