import os; exec(open(os.path.dirname(os.path.abspath(__file__)) + '/../../engine/sfx.py').read())
def hit(a, g=.2): clap(a, g, 210, 'балға'); q = Q(.12); put(body, a, unit(F(nz(.12), 350, 1800) * np.exp(-q * 38)), g)
def kick_(a, g=.14): whoosh(a + .02, .30, g)
for h in (.55, W(0, 'kicks') - .28, W(0, 'found')): hit(h); kick_(h)
clap(W(0, 'brain') - .1, .14, 180, 'жоқ'); ring(W(0, 'found') + .45, (659, 784, 988), .06)
p_ = W(1, 'tap') - .05; hit(p_, .22); hit(p_ + 2.2, .14); whoosh(W(1, 'tendon') - .5, .4, .06); pop(W(1, 'tendon') - .45, .12, 587); squeeze(W(1, 'thigh') - .2, 1.0, .11)
whoosh(S(2) - .1, .5, .07); [boing(W(2, 'like') - .1 + .22 * k, .09, 330 + 60 * k) for k in range(3)]; squeeze(W(2, 'feel') - .2, .8, .14); [zap(x, .11) for x in np.arange(W(2, 'fire') - .1, S(3) - .1, .28)]
[zap(x, .07) for x in np.arange(S(3) + .2, W(3, 'there') - .2, .55)]; clap(W(3, 'calling') + .1, .15, 180, 'жоқ'); [zap(x, .09) for x in np.arange(W(3, 'one'), S(4) - .3, .7)]; ring(W(3, 'one') - .1, (523, 784, 1047), .07)
zap(S(4) + .1, .11); k_ = W(4, 'kick'); kick_(k_, .2); clap(k_, .14, 260, 'тебу'); m_ = W(4, 'twenty') - .2; grow(m_, .25, .09, 660); b_ = W(4, 'blink') - .3; grow(b_, 1.2, .07, 330); [tap(b_ + .45, .15)]; ring(W(4, 'five') if any(w['w'].startswith('five') for w in T['lines'][4]['words']) else b_ + 1.3, (659, 784, 988), .05)
squeeze(S(5) + .2, .8, .13); air_(W(5, 'let') - .1, .9, .09); pop(W(5, 'let') - .15, .12, 440); [clap(W(5, 'fight') - .2 + .22 * k, .10, 200 + 50 * (k % 2), 'тартыс') for k in range(4)]
[step(S(6) + .3 + .6 * k, .09) for k in range(3)]; squeeze(W(6, 'buckle') - .2, .6, .14); clap(W(6, 'catches') - .1, .15, 240, 'ұстау'); ring(W(6, 'catches') + .1, (523, 659, 784), .07)
n_, w_ = W(7, 'no') - .1, W(7, 'wild') - .15; [hit(x, .18) for x in (S(7) + .5, n_ + .55, w_ + .45, w_ + 1.35)]; clap(n_ + .9, .14, 170, 'жоқ'); [kick_(w_ + x, .18) for x in (.45, 1.35)]
hit(S(8) + .9, .16); boing(S(8) + 1.3, .11, 240); ring(W(8, 'secret') - .2, (523, 659, 784, 988), .06)
n_ = W(9, 'tap') - .25; pop(S(9), .12, 523); [tap(W(9, 'hook') + .1 * k, .12) for k in range(3)]; squeeze(W(9, 'pull') - .1, 1.0, .15); [(hit(n_ + x, .17), kick_(n_ + x, .11)) for x in (.45, 1.5, 2.5)]
b_ = W(10, 'bigger') - .15; hit(S(10) + .35, .16); hit(b_ + .35, .2); kick_(b_ + .35, .24); v_ = W(10, 'volume') - .3; [pop(v_ + .12 * k, .10, 440 * 1.08 ** k) for k in range(9)]; hit(v_ + .8, .2); kick_(v_ + .8, .22)
pop(W(11, 'did') - .1, .15, 659); pop(W(11, 'nothing') - .25, .15, 440)
music(tr=-3, bar=3.3, minor=(7, 8))
