#!/usr/bin/env python3
"""Қытықтау: көрсетіп тұрған қол (сырты көрерменге, сұқ саусағы созылған, тырнақпен). SDF → models/tickle.{bin,json}. Өз моделіміз."""
import json, os, numpy as np
R = os.path.dirname(os.path.abspath(__file__)) + '/..'; src = open(R + '/engine/build_piercing.py').read(); exec(src[src.index('import json, os, sys'):src.index('# --- құлақ')].replace('R = os.path.dirname(os.path.abspath(__file__))', 'R0 = R; R = os.path.dirname(os.path.abspath(__file__))'))
# +y — сұқ саусақ бағыты, +z — қолдың сырты (көрерменге), бас бармақ +x жақта (сол қол)
h = .035; lo, hi = (-2.3, -5.3, -2.0), (2.6, 4.0, 1.2); P = grid(lo, hi, h)
f = np.sqrt((np.maximum(np.abs(P[0] - .02 * P[1]) - (1.22 + .10 * np.clip((P[1] + 3.2) / 3, -1, 1)), 0)) ** 2 + np.maximum(np.abs(P[1] + 1.65) - 1.10, 0) ** 2 + np.maximum(np.abs(P[2] - .02 * (P[0] ** 2) * -1) - .14, 0) ** 2) - .46
wr = np.maximum((np.sqrt((P[0] / 1.08) ** 2 + ((P[2] + .02) / .76) ** 2) - 1) * .8, P[1] + 2.9); f = su(f, wr, .7)
def seg(pts, rr, k=.06):
    g = None
    for a in range(len(pts) - 1): x = cap(P, np.array(pts[a], float), np.array(pts[a + 1], float), rr[a], rr[a + 1]); g = x if g is None else su(g, x, k)
    return g
IX = [(.98, -.25, .06), (1.02, 1.20, .16), (1.02, 2.28, .02), (1.00, 3.10, -.22)]; g = seg(IX, (.47, .42, .385, .315)); g = su(g, ell(P, (1.02, 1.20, .30), (.40, .36, .34)), .16)
nl = ell(P, (1.00, 3.02, .06), (.245, .34, .17)); ng = ell(P, (1.00, 2.98, .10), (.30, .42, .16))
f = su(f, g, .20); f = su(f, ell(P, (.98, -.28, .32), (.44, .42, .34)), .25)
# қалған үш саусақ: буыны алға-төмен, қайта бүгілген
for x, y, r in ((.08, -.10, .46), (-.72, -.28, .435), (-1.40, -.68, .39)):
    g = seg([(x, y - .1, .02), (x, y + .78, -.62), (x, y + .02, -1.36), (x, y - .55, -.98)], (r, r * .93, r * .88, r * .78)); f = su(f, g, .10); f = su(f, ell(P, (x, y - .05, .28), (r * .92, .40, .34)), .20)
# бас бармақ: сұқ саусақ жанында, жинақы
f = su(f, seg([(1.05, -2.35, -.20), (1.72, -1.35, -.42), (1.74, -.40, -.62), (1.52, .38, -.72)], (.56, .45, .41, .33)), .22)
for q, k in (((1.02, 1.20), .40), ((1.02, 2.28), .36)):   # буын қыртыстары
    for o in (-.09, 0, .09):
        zz = .62 if k == .40 else .43; g = cap(P, np.array([q[0] - .17, q[1] + o, zz - .03]), np.array([q[0] + .17, q[1] + o, zz - .03]), .020, .020); f = sub(f, g, .05)
f = sub(f, np.maximum(np.abs(ng) - .012, -(P[2] - .02)), .03)
mesh('point', np.maximum(f, -5.2 - P[1]), lo, h)
h2 = .02; lo2, hi2 = (.6, 2.5, -.3), (1.4, 3.5, .4); P = grid(lo2, hi2, h2); nl = ell(P, (1.00, 3.02, .00), (.225, .32, .165)); mesh('nail', nl, lo2, h2)
H_, buf = {}, b''
for k, (p, n, i) in out.items(): H_[k] = dict(p=len(buf), v=len(p), n=len(buf) + p.size * 4, i=len(buf) + p.size * 8, c=int(i.size)); buf += p.astype('<f4').tobytes() + n.astype('<f4').tobytes() + i.astype('<u4').tobytes()
open(R + '/models/tickle.bin', 'wb').write(buf); json.dump(H_, open(R + '/models/tickle.json', 'w')); print({k: v['v'] for k, v in H_.items()}, len(buf) / 1e6, 'MB')
