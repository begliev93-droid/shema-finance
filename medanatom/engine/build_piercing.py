#!/usr/bin/env python3
"""Сырға тесігі: құлақ қалқаны, сырғалықтың кесіндісі, ірімшік тілімі. SDF → marching cubes → models/piercing.{bin,json}. Өз моделіміз."""
import json, os, sys, numpy as np
from skimage.measure import marching_cubes
from scipy import ndimage as nd
from scipy.interpolate import CubicSpline
R = os.path.dirname(os.path.abspath(__file__)) + '/..'; src = open(R + '/engine/build_hiccup.py').read(); exec(src[src.index('def grid'):src.index('# --- сәби')])
def tube(P, pts, rs, k=None):   # бойымен радиусы өзгеретін түтік
    pts = np.array(pts, float); u = np.linspace(0, 1, len(pts)); q = np.linspace(0, 1, 40); c = CubicSpline(u, pts)(q); r = np.interp(q, np.linspace(0, 1, len(rs)), rs); f = np.full(P[0].shape, 9., np.float32)
    for i in range(39):
        lo_ = np.minimum(c[i], c[i + 1]) - .75; hi_ = np.maximum(c[i], c[i + 1]) + .75; s = tuple(slice(max(0, int((a - o) / h)), max(1, int((b - o) / h) + 1)) for a, b, o in zip(lo_, hi_, lo)); f[s] = np.minimum(f[s], cap([x[s] for x in P], c[i], c[i + 1], r[i], r[i + 1]))
    return f
# --- құлақ: +z көрерменге, +y жоғары, −x бетке қарай
h = .034; lo, hi = (-3.1, -3.7, -.75), (3.1, 3.7, 1.75); P = grid(lo, hi, h)
f = ell(P, (.25, .70, .28), (1.62, 2.25, .30)); f = su(f, ell(P, (-.35, -.2, .05), (1.0, 1.7, .45)), .3)
f = sub(f, ell(P, (.02, .22, .85), (.92, 1.15, .62)), .22)                                    # қалқан шұңқыры
hel = tube(P, [(-.35, .28, .42), (-1.05, .62, .62), (-1.42, 1.55, .72), (-.95, 2.60, .82), (.25, 3.02, .92), (1.38, 2.55, 1.0), (1.90, 1.35, 1.0), (1.82, .05, .88), (1.42, -1.05, .70), (1.0, -1.7, .55)], [.13, .20, .25, .28, .30, .30, .29, .27, .25, .20])
f = su(f, hel, .20)
ant = np.minimum(tube(P, [(.95, 2.05, .62), (1.12, 1.25, .78), (1.10, .35, .82), (.88, -.45, .78), (.48, -.98, .70)], [.16, .25, .27, .26, .22]), tube(P, [(-.25, 1.98, .55), (.45, 1.72, .68), (1.05, 1.15, .78)], [.12, .19, .24])); f = su(f, ant, .24)
f = su(f, ell(P, (.42, -1.02, .74), (.36, .26, .26)), .16); f = su(f, ell(P, (-.92, -.30, .60), (.30, .46, .30)), .24)   # антитрагус, трагус
f = sub(f, ell(P, (-.45, -.18, .10), (.42, .46, .75)), .18)                                   # есту түтігі
f = su(f, ell(P, (.10, -2.02, .50), (.98, 1.05, .36)), .34)                                   # сырғалық
head = P[2] + .05 + .035 * (P[0] + .8) ** 2 + .02 * P[1] ** 2 + .42 * np.clip((P[0] - .1) / 2.2, 0, 1) ** 2; head = np.maximum(head, -(P[2] + .62)); f = su(f, head, .34)
f = sub(f, cap(P, (.10, -2.10, -.6), (.10, -2.10, 1.5), .085, .085), .05); f = np.maximum(f, np.sqrt((P[0] / 3.02) ** 2 + (P[1] / 3.62) ** 2) * 3 - 3) ; mesh('ear', f, lo, h)
# --- сырғалық кесіндісі: x — қалыңдығы (сол жақ — алды), кесу жазықтығы z=0, арна x бойымен
HX, RR, YB = .95, .80, -2.35; h = .030; lo, hi = (-1.15, -2.55, -1.75), (1.15, 3.45, .10); P = grid(lo, hi, h)
hx = HX + .10 * np.sin((P[1] + 1.3) * .75) * np.clip((P[1] + 2.4) / 1.2, 0, 1); qx, qy = np.abs(P[0]) - (hx - RR), -(P[1] - (YB + RR)); d = np.sqrt(np.maximum(qx, 0) ** 2 + np.maximum(qy, 0) ** 2) + np.minimum(np.maximum(qx, qy), 0) - RR
f = np.maximum(np.maximum(d, P[2]), np.maximum(P[1] - 3.3, -1.6 - P[2])); f = sub(f, np.sqrt(P[1] ** 2 + P[2] ** 2) - .36, .02); mesh('lobe', f, lo, h)
# --- ірімшік тілімі
h = .028; lo, hi = (-1.2, -.6, -.95), (1.2, .6, .95); P = grid(lo, hi, h); w = np.maximum(np.maximum(np.abs(P[1]) - .36, P[0] - .85), np.maximum((-P[0] - .95 + 1.9 * P[2] * 1.25) / 2.55, (-P[0] - .95 - 1.9 * P[2] * 1.25) / 2.55)) + .04
for c, r in [((.45, .36, .25), .20), ((.05, .38, -.12), .14), ((.55, .36, -.35), .13), ((.80, -.05, .30), .17), ((.86, .10, -.25), .20), ((.15, .02, .42), .17), ((.55, -.12, .66), .13), ((-.38, .05, .20), .10), ((.32, .12, -.52), .15)]: w = sub(w, ell(P, c, (r, r, r)), .02)
w = np.where(np.isfinite(w), w, 1); mesh('cheese', w - .02, lo, h)
H_, buf = {}, b''
for k, (p, n, i) in out.items(): H_[k] = dict(p=len(buf), v=len(p), n=len(buf) + p.size * 4, i=len(buf) + p.size * 8, c=int(i.size)); buf += p.astype('<f4').tobytes() + n.astype('<f4').tobytes() + i.astype('<u4').tobytes()
open(R + '/models/piercing.bin', 'wb').write(buf); json.dump(H_, open(R + '/models/piercing.json', 'w')); print(len(buf) / 1e6, 'MB')
