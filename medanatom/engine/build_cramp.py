#!/usr/bin/env python3
"""Етеккір ауыруы: жатыр (бүтін және қиылған), түтіктер, аналық без, шаш, жылытқыш → models/cramp.{bin,json}. Өз SDF моделіміз. Бірлік: 1 ≈ 1,7 см (жатыр ~7,5 см)"""
import json, os, numpy as np
from skimage.measure import marching_cubes
from scipy import ndimage as nd
R = os.path.dirname(os.path.abspath(__file__)) + '/..'
s2 = open(R + '/engine/build_hiccup.py').read(); exec(s2[s2.index('def grid'):s2.index('# --- сәби')])
at = {}
def V3(*a): return np.array(a, float)
# --- жатыр
h = .038; lo, hi = (-4.0, -3.3, -1.5), (4.0, 3.0, 1.5); P = grid(lo, hi, h)
body = ell(P, (0, 1.0, 0), (1.72, 1.22, 1.04)); body = su(body, cap(P, (0, .75, 0), (0, -1.75, 0), 1.22, .70), .40); body = np.maximum(body, -2.05 - P[1]); body = su(body, ell(P, (0, -1.92, 0), (.80, .26, .72)), .16)
def tri(P):   # қуыс: жоғарысы кең үшбұрыш + жіңішке түтік
    x, y = np.abs(P[0]), P[1]; a, b = np.array([.74, 1.52]), np.array([0, -.35]); d = b - a; t = np.clip(((x - a[0]) * d[0] + (y - a[1]) * d[1]) / (d @ d), 0, 1); e = np.hypot(x - a[0] - t * d[0], y - a[1] - t * d[1]); top = np.hypot(np.maximum(x - .74, 0), y - 1.52 + .10 * (1 - (x / .74) ** 2).clip(0))
    ins = (y < 1.52 - .10 * (1 - (x / .74) ** 2).clip(0)) & (y > -.35) & (x < .74 * (y + .35) / 1.87); return np.where(ins, -np.minimum(e, top), np.minimum(e, top)) - .10
cav2 = su(tri(P), np.hypot(P[0], np.maximum(np.maximum(-.3 - P[1] - 9, P[1] + .3), 0)) - .10 - .05 * np.exp(-((P[1] + 1.75) / .5) ** 2), .08)
def tubes():
    f = np.full(P[0].shape, 9., np.float32)
    for s in (1, -1):
        c = [V3(1.05 * s, 1.72, 0), V3(1.65 * s, 2.10, -.02), V3(2.35 * s, 2.28, 0), V3(3.0 * s, 1.98, .06), V3(3.30 * s, 1.38, .14)]; r = [.20, .165, .18, .25, .36]
        for i in range(4): f = su(f, cap(P, c[i], c[i + 1], r[i], r[i + 1]), .10)
        d = V3(-.16 * s, -1, .22); d /= np.linalg.norm(d); u = np.cross(d, [0, 0, 1]); u /= np.linalg.norm(u); v = np.cross(d, u)
        for k in range(11): a = k / 11 * 6.283; q = u * np.cos(a) + v * np.sin(a); p0 = c[4] + q * .24; f = su(f, cap(P, p0, p0 + d * .30 + q * .14, .12, .10), .05); f = su(f, cap(P, p0 + d * .30 + q * .14, p0 + d * (.52 + .10 * (k % 3)) + q * (.12 + .10 * (k % 2)), .10, .055), .05)
        f = sub(f, cap(P, c[4] - d * .05, c[4] + d * .9, .14, .26), .06)
    return f
def ova():
    f = np.full(P[0].shape, 9., np.float32)
    for s in (1, -1): f = np.minimum(f, ell(P, (2.35 * s, .72, -.12), (.58, .37, .38))); f = su(f, cap(P, (1.2 * s, 1.0, -.15), (1.9 * s, .78, -.12), .11, .09), .12)
    return f
def put(n, f, k=.7): p, i, nn, _ = marching_cubes(nd.gaussian_filter(f.astype(np.float32), k), 0); out[n] = (p * h + np.array(lo), -nn, i); print(n, len(p)); return p
T_ = tubes(); put('tube', T_); put('ova', ova()); put('full', body)
lt = 1.95 - .10 * (np.abs(P[0]) - 2.0) ** 2; lb = -1.5 + 1.05 * np.maximum(np.abs(P[0]) - .7, 0) ** 1.05; put('lig', np.maximum(np.maximum(np.abs(P[2] + .10) - .045, np.maximum(P[1] - lt, lb - P[1])), np.maximum(np.abs(P[0]) - 3.0, .55 - np.abs(P[0]))) * .8, .6)
cut = np.maximum(np.maximum(body, P[2]), -np.maximum(cav2, -P[2] - .42)); q = put('cut', cut, .55); at['cut'] = nd.map_coordinates(cav2, q.T, order=1)
# --- шаш (T координаты: бас сүйегі x±.75, y 5.6–7.75, z −.9…1.3)
h = .05; lo, hi = (-1.5, 3.9, -1.7), (1.5, 8.4, 1.9); P = grid(lo, hi, h)
o = ell(P, (0, 6.95, .12), (.98, 1.12, 1.24)); o = su(o, ell(P, (0, 5.75, -.35), (.98, 1.35, .72)), .35); o = su(o, ell(P, (0, 4.95, -.55), (.80, .70, .40)), .3); face = ell(P, (0, 6.35, 1.25), (.80, 1.05, 1.05)); hd = ell(P, (0, 6.85, .18), (.80, .96, 1.10)); f = sub(o, face, .12); f = sub(f, hd, .05); f = sub(f, cap(P, (0, 6.2, .05), (0, 3.5, .10), .50, .62), .1); put('hair', f)
# --- жылытқыш (резеңке су құйғыш)
h = .04; lo, hi = (-1.5, -1.9, -.7), (1.5, 2.3, .7); P = grid(lo, hi, h)
bx = np.sqrt(np.maximum(np.abs(P[0]) - .72, 0) ** 2 + np.maximum(np.abs(P[1] + .3) - .95, 0) ** 2 + (P[2] * 1.35) ** 2) - .42; f = bx * .8; f = su(f, cap(P, (0, .9, 0), (0, 1.45, 0), .34, .24), .2); f = su(f, cap(P, (0, 1.45, 0), (0, 1.72, 0), .30, .36), .06)
for k in range(9): x = -.8 + .2 * k; f = su(f, cap(P, (x, -1.1, .32), (x, .5, .32), .045, .045), .04)
put('bag', f)
H_, buf = {}, b''
for k, (p, n, i) in out.items():
    H_[k] = dict(p=len(buf), v=len(p), n=len(buf) + p.size * 4, i=len(buf) + p.size * 8, c=int(i.size)); buf += p.astype('<f4').tobytes() + n.astype('<f4').tobytes() + i.astype('<u4').tobytes()
    if k in at: H_[k]['d'] = len(buf); buf += at[k].astype('<f4').tobytes()
open(R + '/models/cramp.bin', 'wb').write(buf); json.dump(H_, open(R + '/models/cramp.json', 'w')); print(len(buf) / 1e6, 'MB')
