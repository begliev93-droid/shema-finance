#!/usr/bin/env python3
"""Жүректің жоғары сапалы беткейі (BodyParts3D, CC BY 4.0) -> models/heart.{json,bin}
Төбелік атрибуттар: p, n, d (коронарлық тамырға дейінгі қашықтық, мм), ao (көлеңке 0..1)."""
import json, os, re, numpy as np
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes
import importlib.util
R = os.path.dirname(os.path.abspath(__file__)) + '/..'
src = open(R + '/engine/build_models.py').read().split('H = .002')[0]; exec(src.replace('__file__', repr(R + '/engine/x.py')))
def samples(L, step=.0008):  # үшбұрыш ауданына сай тор
    P, _, I = merge(L); a, b, c = P[I[:, 0]], P[I[:, 1]], P[I[:, 2]]; e = np.max([np.linalg.norm(b - a, axis=1), np.linalg.norm(c - a, axis=1), np.linalg.norm(c - b, axis=1)], 0); ks = np.ceil(e / step).astype(int) + 1; o = []
    for k in np.unique(ks):
        m = ks == k; u, v = np.meshgrid(np.linspace(0, 1, k + 1), np.linspace(0, 1, k + 1)); g = u + v <= 1 + 1e-9; u, v = u[g][:, None, None], v[g][:, None, None]
        o.append((a[m] * (1 - u - v) + b[m] * u + c[m] * v).reshape(-1, 3))
    return np.concatenate(o)
H = .0006; lo = np.array([-.062, 1.235, -.052]); sh = (260, 300, 235)
def vox(L):
    g = np.zeros(sh, bool); s = samples(L, H * .8); i = ((s - lo) / H).round().astype(int); ok = ((i >= 0) & (i < sh)).all(1); g[tuple(i[ok].T)] = 1; return g
def surf(L, sig, close=3, fill=True, step=1):
    g = nd.binary_closing(vox(L), iterations=close)
    if fill: g = nd.binary_fill_holes(g)
    f = nd.gaussian_filter(g.astype(np.float32), sig); return f
def mesh(f, step=1):
    P, I, N, _ = marching_cubes(f, .5, step_size=step); return P * H + lo, N, I
n = lambda r: pick(r)
F = {'vent': surf(n(r'^(Wall of ventricle|Cavity of (left|right) ventricle)$'), 2.0), 'atria': surf(n(r'^(Wall of (left|right) atrium|Cavity of (left|right) atrium)$'), 1.8),
     'svc': surf(n(r'^(Superior vena cava|Left brachiocephalic vein|Right brachiocephalic vein)$'), 1.5), 'ivc': surf(n(r'^Inferior vena cava$'), 1.5),
     'aorta': surf(n(r'^(Ascending aorta|Arch of aorta)$|Trunk of ascending aorta'), 1.5), 'pulm': surf(n(r'^([Pp]ulmonary trunk|Trunk of pulmonary|Trunk of pulmonary artery|Left pulmonary artery|Right pulmonary artery|Trunk of (left|right) pulmonary artery)$'), 1.5)}
cor = pick(r'(left|right) coronary artery'); cv = pick(r'cardiac vein|[Cc]oronary sinus')
C = samples(cor, .0008); tree = cKDTree(C); allv = np.maximum.reduce(list(F.values()))
occ = nd.zoom((allv > .5).astype(np.float32), .25, order=1); blur = [nd.gaussian_filter(occ, s) for s in (2, 5, 10)]
def ao(P, N):
    a = 0
    for b, off in zip(blur, (.004, .009, .018)): a = a + nd.map_coordinates(b, (((P + N * off) - lo) / H * .25).T, order=1, mode='constant')
    return np.clip(1 - a / 3 * 1.7, .05, 1)
out = {k: mesh(f) for k, f in F.items() if f.max() > .5}
out['coronary'] = merge(cor)
if cv: out['cveins'] = merge(cv)
J, buf = {}, b''
for k, (P, N, I) in out.items():
    c = P.mean(0)
    if ((P - c) * N).sum(1).mean() < 0: N = -N
    d = np.minimum(tree.query(P)[0] * 1000, 99).astype('<f4'); q = {}
    for nm, arr in (('p', P.astype('<f4')), ('n', N.astype('<f4')), ('d', d), ('ao', ao(P, N).astype('<f4')), ('i', I.astype('<u4'))): q[nm] = [len(buf), int(arr.size)]; buf += np.ascontiguousarray(arr).tobytes()
    J[k] = q; print(k, len(P), len(I), P.min(0).round(3), P.max(0).round(3))
open(R + '/models/heart.bin', 'wb').write(buf); json.dump(J, open(R + '/models/heart.json', 'w')); print(len(buf) >> 20, 'MB')
