#!/usr/bin/env python3
"""Әжімденген саусақ: алақан (5 саусақ, көрерменге қарап тұр) және саусақ ұшының ірі моделі. SDF → models/wrinkle.{bin,json}. Өз моделіміз."""
import json, os, numpy as np
R = os.path.dirname(os.path.abspath(__file__)) + '/..'; src = open(R + '/engine/build_piercing.py').read(); exec(src[src.index('import json, os, sys'):src.index('# --- құлақ')].replace('R = os.path.dirname(os.path.abspath(__file__))', 'R0 = R; R = os.path.dirname(os.path.abspath(__file__))'))
# --- алақан: +z көрерменге, +y саусақ ұшына, бас бармақ +x жақта
h = .035; lo, hi = (-2.6, -5.2, -1.1), (3.9, 4.35, 1.35); P = grid(lo, hi, h)
FN = [dict(b=(1.33, -.15, .02), a=6, L=(1.28, .88, .78), r=(.455, .415, .385, .345)), dict(b=(.42, .10, .05), a=1, L=(1.42, 1.0, .82), r=(.47, .43, .395, .355)), dict(b=(-.50, .0, .03), a=-4, L=(1.32, .94, .80), r=(.445, .405, .375, .335)), dict(b=(-1.36, -.42, -.02), a=-11, L=(1.02, .70, .70), r=(.385, .35, .32, .285))]
f = None; TIP = []
pal = np.maximum(np.sqrt((np.maximum(np.abs(P[0] + .02 * P[1] + .02) - (1.33 + .10 * np.clip((P[1] + 3.2) / 3, -1, 1)), 0)) ** 2 + np.maximum(np.abs(P[1] + 1.55) - 1.15, 0) ** 2 + (np.maximum(np.abs(P[2]) - .10, 0)) ** 2) - .44, -9)
f = pal; wr = np.sqrt((P[0] / 1.18) ** 2 + ((P[2] + .02) / .78) ** 2) - 1; wr = np.maximum(wr * .8, P[1] + 2.9); f = su(f, wr, .7)
f = su(f, ell(P, (1.02, -1.95, .34), (.78, 1.12, .50)), .35); f = su(f, ell(P, (-1.02, -2.05, .28), (.60, 1.25, .42)), .35)
for q in FN:
    a = np.radians(q['a']); d0 = np.array([np.sin(a), np.cos(a), 0]); p = np.array(q['b'], float); pts = [p]; curl = [.03, .10, .17]
    for L, c in zip(q['L'], curl): d = d0 * np.cos(c) + np.array([0, 0, np.sin(c)]); p = p + d * L; pts.append(p)
    rr = q['r']; g = cap(P, pts[0], pts[1], rr[0], rr[1]); g = su(g, cap(P, pts[1], pts[2], rr[1], rr[2]), .05); g = su(g, cap(P, pts[2], pts[3], rr[2], rr[3] * .97), .05)
    for k in range(3): m = pts[k] * .5 + pts[k + 1] * .5 + np.array([0, 0, rr[k] * .30]); g = su(g, ell(P, m + (d0 * .06 if k == 2 else 0), (rr[k] * .86, q['L'][k] * .47, rr[k] * .86)), .10)
    n = np.array([np.cos(a), -np.sin(a), 0])
    for k in (1, 2):   # буын сызықтары
        for o in ((-.045, .045) if k == 1 else (0,)): c = pts[k] + d0 * o + np.array([0, 0, rr[k] * 1.17]); g = sub(g, cap(P, c - n * rr[k] * .75 + [0, 0, -.10], c + n * rr[k] * .75 + [0, 0, -.10], .030, .030), .05)
    f = su(f, g, .16); c = pts[0] + d0 * .10 + np.array([0, 0, rr[0] * .98]); f = sub(f, cap(P, c - n * .30, c + n * .30, .030, .030), .06)
    TIP.append((pts[2] * .42 + pts[3] * .58 + [0, 0, rr[3]], d0.tolist(), rr[3], [x.tolist() for x in pts]))
T = [np.array(x) for x in [(.95, -2.35, .12), (1.92, -1.42, .36), (2.62, -.48, .50), (3.02, .30, .54)]]; g = cap(P, T[0], T[1], .60, .47); g = su(g, cap(P, T[1], T[2], .46, .415), .10); g = su(g, cap(P, T[2], T[3], .42, .35), .08); d = (T[3] - T[2]) / np.linalg.norm(T[3] - T[2]); g = su(g, ell(P, T[2] * .42 + T[3] * .58 + [0, 0, .12], (.36, .50, .34)), .12); n = np.array([d[1], -d[0], 0]); c = T[2] + [0, 0, .46]; g = sub(g, cap(P, c - n * .3, c + n * .3, .03, .03), .05); f = su(f, g, .30); TIP.insert(0, (T[2] * .40 + T[3] * .60 + [0, 0, .40], [d[0], d[1], 0], .36, [x.tolist() for x in T]))
f0 = f.copy()
for A in ([(1.62, -.98, .56), (.9, -1.12, .58), (.1, -1.55, .52), (-.55, -2.1, .60)], [(1.55, -1.02, .56), (.75, -1.35, .60), (.35, -2.2, .62), (.40, -3.05, .62)], [(-1.62, -1.0, .50), (-.9, -.72, .52), (0, -.62, .55), (.72, -.28, .56)]):   # алақан сызықтары
    c = CubicSpline(range(4), A)(np.linspace(0, 3, 26)); zz = []
    for q_ in c: ix = [int(round((q_[k] - lo[k]) / h)) for k in (0, 1)]; zz.append(lo[2] + h * np.max(np.nonzero(f0[ix[0], ix[1]] < 0)[0]))
    c[:, 2] = nd.gaussian_filter1d(np.array(zz), 1.5) + .012; g = None
    for k in range(25): r = .036 * np.sin(np.pi * np.clip((k + .5) / 25, .08, .92)) ** .6; x = cap(P, c[k], c[k + 1], r, r); g = x if g is None else np.minimum(g, x)
    f = sub(f, g, .07)
mesh('palm', np.maximum(f, -5.1 - P[1]), lo, h)
# --- саусақ ұшы, ірі
h = .026; lo, hi = (-1.0, -3.0, -.95), (1.0, 1.05, 1.0); P = grid(lo, hi, h); Z = (P[0], P[1], P[2] / .90)
f = cap(Z, (0, -3.4, 0), (0, -1.35, 0), .80, .755); f = su(f, cap(Z, (0, -1.35, 0), (0, .18, .02), .755, .66), .08); f = su(f, ell(P, (0, -.18, .20), (.70, 1.02, .56)), .16); f = su(f, ell(P, (0, -2.45, .18), (.72, .95, .58)), .16)
for o in (-.05, .06): f = sub(f, np.min([cap(P, (x, -1.36 + o - .05 * np.cos(x * 2), .80 - .55 * x * x), (x + .1, -1.36 + o - .05 * np.cos((x + .1) * 2), .80 - .55 * (x + .1) ** 2), .028, .028) for x in np.arange(-.6, .6, .1)], 0), .05)
mesh('tip', np.maximum(f, -2.95 - P[1]), lo, h)
H_, buf = {}, b''
for k, (p, n, i) in out.items(): H_[k] = dict(p=len(buf), v=len(p), n=len(buf) + p.size * 4, i=len(buf) + p.size * 8, c=int(i.size)); buf += p.astype('<f4').tobytes() + n.astype('<f4').tobytes() + i.astype('<u4').tobytes()
H_['tips'] = [dict(c=list(map(float, c)), d=list(map(float, d)), r=float(r), j=j) for c, d, r, j in TIP]
open(R + '/models/wrinkle.bin', 'wb').write(buf); json.dump(H_, open(R + '/models/wrinkle.json', 'w')); print({k: H_[k]['v'] for k in ('palm', 'tip')}, len(buf) / 1e6, 'MB')
