import os; exec(open(os.path.dirname(os.path.abspath(__file__)) + '/../../engine/sfx.py').read())
glitter = lambda a, n, g: [chime(a + .05 * k, 1500 + 900 * rng.random(), g, 'кристалл', .25) for k in range(n)]
glitter(.1, 8, .03); pop(W(0, 'rice') - .4, .12, 523); k_ = W(0, 'bring') - .2; clap(k_ + .45, .18, 150, 'тізе'); ring(k_, (622, 587, 523), .06); beat(k_, S(1) - .1, .12, .7)
[pop(S(1) + .05 * k, .09, 494 * 1.05 ** k) for k in range(10)]; clap(W(1, 'ten') - .2, .15, 190, 'белгі')
flow(S(2) + .2, W(2, 'wash') - S(2), .11); [drip(x, .10, 700 + 300 * rng.random()) for x in np.arange(W(2, 'wash'), W(2, "isn't") - .4, .32)]; [tap(x, .09) for x in np.arange(W(2, "isn't"), S(3) - .2, .17)]; squeeze(W(2, 'crowded') - .2, .8, .12)
snap(S(3) + .3, .16); glitter(W(3, 'ten') - .1, 10, .04); b_ = W(3, 'thousands') - .1; glitter(b_, 26, .04); crunch(b_, 1.3, .07); ring(W(3, 'calcium') - .1, (523, 659, 784), .05); [snap(W(3, 'blades') - .4 + .12 * k, .12) for k in range(4)]
air_(S(4) + .3, 1.5, .06); [air_(W(4, 'hurt') - .3 + 1.1 * k, .9, .06) for k in range(1)]; tap(S(4) + .5, .11)
d_, s_ = W(5, 'drops'), W(5, 'stuck') - .15; drip(d_, .16, 600); squeeze(d_ + .2, 1.6, .09); pop(W(5, 'ureter') - .1, .13, 587); clap(s_, .2, 170, 'кептелу'); crunch(s_, .25, .12)
flow(S(6) + .1, 2.2, .14); [bub(S(6) + .3 * k, .10) for k in range(9)]; squeeze(W(6, 'swells') - .3, 1.0, .12); squeeze(W(6, 'stretches') - .4, 1.0, .13); [squeeze(W(6, 'squeeze') - .2 + 1.15 * k, .95, .15 + .02 * k) for k in range(3)]
clap(W(7, 'edges') - .2, .14, 190, 'жоқ'); p_ = W(7, 'pressure') - .25; grow(p_, .6, .10, 330); [chime(p_ + .6 + .16 * k, (880, 740)[k % 2], .05, 'дабыл') for k in range(6)]
beat(S(8), W(8, 'still') - .5, .13, .7); [step(x, .10) for x in np.arange(W(8, 'still') - .2, W(8, 'curl') - .2, .63)]; clap(W(8, 'curl') + .2, .14, 150, 'тізе'); beat(W(8, 'curl'), S(9) - .2, .12, .62)
ring(S(9) + .05, (523, 659, 784), .06); flow(S(9) + .6, 2.5, .09); drip(W(9, 'bigger') - .4, .16, 900); s_ = W(9, 'shattered') - .05; [clap(s_ - .3 + .27 * k, .15, 230, 'толқын') for k in range(5)]; crunch(s_ + .25, .9, .14); glitter(s_ + .3, 10, .03); crackle(W(9, 'laser') - .2, S(10) - .2, .08)
clap(S(10) + .05, .13, 200, 'белгі'); grow(W(10, 'fever') - .2, .9, .08, 440); w_ = W(10, 'wait') - .2; [chime(w_ + .16 * k, (988, 784)[k % 2], .06, 'дабыл') for k in range(6)]
[drip(W(11, 'color') - .1 + .12 * k, .13, 900 - 120 * k) for k in range(4)]; ring(W(11, 'pale') + .2, (659, 784, 988), .06); clap(W(11, 'dark') + .1, .14, 180, 'жоқ')
pour(S(12) + .1, W(12, 'many') + .9 - S(12), .09); ring(W(12, 'many') - .1, (523, 659, 784), .05)
music(tr=-5, bar=4.2, minor=(5, 9))
