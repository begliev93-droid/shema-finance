import os; exec(open(os.path.dirname(os.path.abspath(__file__)) + '/../../engine/sfx.py').read())
boing(.05, .17, 300); y_ = W(0, 'seven') - .3; [pop(y_ + .14 * k, .12, 440 * 1.1 ** k) for k in range(7)]; giggle(y_ + 1.2, .07); ring(W(0, 'follow') - .2, (523, 659, 784), .06)
s_ = W(1, 'splash') - .05; squeeze(S(1) + .2, s_ - S(1) - .6, .13); [bub(S(1) + .3 + .3 * k, .09) for k in range(int((s_ - S(1) - .4) / .3))]; whoosh(s_ - .35, .4, .10); splash(s_ + .15, .24)
hiss(S(2), S(3) - S(2) - .2, .06); [bub(x, .09) for x in np.arange(S(2), S(3), .19)]; [(pop(W(2, w) - .1, .12, f), vanish(W(2, w) + .35, .10), clap(W(2, w) + .3, .11, 200, 'белгі')) for w, f in (('sugar', 659), ('flavor', 587), ('softeners', 523))]
[bub(x, .06) for x in np.arange(S(3), S(4), .33)]; [giggle(x, .10, 5) for x in (W(3, 'laughing') - .1, W(3, 'tool') + .9)]; boing(W(3, 'rubber') - .1, .17, 260); [(boing(x, .10, 380 + 90 * (k % 3))) for k, x in enumerate(np.arange(W(3, 'tool') - .1, S(4) - .5, .45))]
clap(W(4, 'nope') - .05, .16, 220, 'жоқ'); [[tap(W(4, w) - .1 + .05 * k, .12) for k in range(4)] for w in ('corn', 'seeds', 'fiber')]; whoosh(W(4, 'push') - .1, 1.0, .16); giggle(W(4, 'push') + .5, .08)
c_ = W(5, 'cleaning') - .2; squeeze(c_, 1.3, .13); clock(W(5, 'hour') - .2, W(5, 'growling') - .5, .10, .35); rumble(W(5, 'growling') - .3, 1.5, .18); [air_(W(5, 'broom') - .3 + .6 * k, .5, .13) for k in range(3)]
rumble(W(6, 'small') - .4, 1.0, .09); [bub(x, .09) for x in np.arange(S(6) + .2, W(6, 'well') - .5, .26)]; squeeze(W(6, 'large') - .3, 1.0, .11); w_ = W(6, 'well') - .3; drip(w_, .15, 500); pour(w_ + .5, 1.2, .09)
[air_(x, .9, .10) for x in np.arange(S(7), S(8) - .9, 1.5)]; giggle(W(7, 'mucus') + .3, .08); [bub(x, .08) for x in np.arange(S(7), S(8), .4)]
pop(W(8, 'days') - .4, .15, 659); ring(W(8, 'days') - .05, (659, 784, 988), .06); clap(W(8, 'seven') - .05, .18, 180, 'жоқ')
[pop(S(9) + .55 * k, .11, 523 + 40 * k) for k in range(6)]; squeeze(W(9, 'lump') - .5, 1.2, .14); clap(W(9, 'blocked') - .05, .18, 160, 'кептелу'); [chime(W(9, 'coins') - .1 + .11 * k, 1760 + 330 * (k % 3), .07, 'тиын', .4) for k in range(7)]
air_(W(10, 'relax') - .1, 1.0, .09); ring(W(10, 'relax') - .1, (659, 784, 1047), .07); e_ = W(10, 'every') - .1; whoosh(e_ + .5, .6, .10); clap(e_ + 1.4, .16, 260, 'жәшік'); rumble(W(10, 'belly') - .2, 1.3, .15)
pop(W(11, 'never') - .1, .15, 523); pop(W(11, 'once') - .1, .15, 587); pop(W(11, 'single') - .5, .15, 659); giggle(W(11, 'single') + .1, .09, 5)
music(tr=4, bar=3.0, minor=(9, 10))
