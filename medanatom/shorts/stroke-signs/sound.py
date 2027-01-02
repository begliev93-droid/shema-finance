import os; exec(open(os.path.dirname(os.path.abspath(__file__)) + '/../../engine/sfx.py').read())
ring(.05, (659, 784), .07); whoosh(W(0, 'raise') - .15, .6, .12); pop(W(0, 'say') - .1, .15, 587); [(pop(W(0, 'three') - .3 + .14 * k, .12, 494 + 80 * k), tap(W(0, 'three') + .14 * k, .12)) for k in range(3)]; ring(W(0, 'save') - .15, (523, 659, 784), .06)
beat(S(1) + .05, S(2) - .1, .20, .9); flow(S(1), 3.5, .08)
st_ = W(2, 'stuck') - .15; flow(S(2), st_ - S(2) + .1, .17); clap(st_, .20, 150, 'кептелу'); squeeze(st_, .6, .10); [chime(W(2, 'behind') + .5 * k, 440, .05, 'қауіп') for k in range(3)]; clap(W(2, 'stroke') - .25, .18, 120, 'соққы'); ring(W(2, 'stroke') - .2, (622, 587, 466), .07); [pop(W(2, 'nine') - .3 + .08 * k, .09, 440 * 1.05 ** k) for k in range(9)]
clock(S(3) + .05, S(4) - .2, .13, .5); [vanish(S(3) + .25 + .3 * k, .06) for k in range(14)]
pop(W(4, 'hurt') - .35, .12, 494); [air_(W(4, 'lie') + 1.0 * k, .9, .08) for k in range(2)]; clap(W(4, 'pass') - .1, .18, 180, 'жоқ')
clap(S(5) + .05, .18, 220, 'белгі'); d_ = W(5, 'droops') - .2; ring(d_, (784, 698, 622, 523), .06, .14); whoosh(W(5, 'drifts') - .1, .9, .11); ring(W(5, 'drifts') - .1, (659, 587, 494), .05, .2); [boing(W(5, 'speech') + .05 + .25 * k, .08, 220 + 30 * k) for k in range(3)]; [whoosh(W(5, 'balance') - .5 + .5 * k, .45, .07) for k in range(2)]; clap(W(5, 'vision') - .15, .13, 200, 'белгі')
h_ = W(6, 'half') - .3; zap(h_ + .2, .09); zap(h_ + .8, .09); clap(W(6, 'clot') - .25, .17, 150, 'кептелу'); ring(W(6, 'arm') - .2, (587, 523, 440), .06, .16); clap(W(6, 'arm') + .6, .14, 140, 'құлау')
phone(W(7, 'call') - .1, .07, 3); clap(W(7, 'right') - .1, .15, 250, 'белгі'); clock(W(7, 'clock') - .2, S(8) - .3, .15, .5)
beat(S(8), W(8, 'blood') - .2, .11, .9); ring(W(8, 'ring') - .15, (523, 659, 784), .06); ring(W(8, 'saved') - .2, (659, 784, 988), .06); flow(W(8, 'blood') - .2, 1.7, .15)
[drip(x, .10, 800 + 300 * rng.random()) for x in np.arange(S(9) + .1, W(9, 'big') - .6, .36)]; flow(S(9) + 2.2, 2.2, .11); tap(W(9, 'four') - .2, .14); whoosh(W(9, 'big') + .1, 1.4, .07); p_ = W(9, 'pull') - .25; snap(p_ - .1, .14); whoosh(p_, 1.0, .15); flow(p_ + .5, 1.0, .17)
ring(S(10) + .2, (523, 587, 659), .05); phone(W(10, 'call') - .2, .07, 1); [chime(W(10, 'warning') - .2 + .16 * k, (988, 784)[k % 2], .05, 'дабыл') for k in range(6)]
[(pop(W(11, w) - .12, .15, f), clap(W(11, w) - .12, .10, 260, 'белгі')) for w, f in (('face', 523), ('arms', 587), ('speech', 659), ('time', 784))]; beat(W(11, 'teach'), DUR - .3, .13, .85); ring(W(11, 'who') - .1, (523, 659, 784, 1047), .06)
music(tr=-4, bar=4.0, minor=(2, 7))
