#!/usr/bin/env python3
"""Артерии мозга и шеи (BodyParts3D, CC BY 4.0), оболочка мозга (сглаженная выпуклая форма вокруг коры) и ветви тройничного нерва по ней (схема) → models/hang.{bin,json}. Единица — см, как в bladder."""
import re, os
src = open(os.path.dirname(os.path.abspath(__file__)) + '/build_bladder.py').read()
exec(src[:src.index("add('bladder'")])   # geo, cat, add
import numpy as np
add('art', cat('(cerebral|cerebellar|temporal|vertebral|basilar|[Bb]asilar|internal carotid|communicating) artery|angular gyrus$', 1))
BJ = json.load(open(R + '/models/bladder.json')); BB = open(R + '/models/bladder.bin', 'rb').read()
P = np.concatenate([np.frombuffer(BB, '<f4', BJ[k]['v'] * 3, BJ[k]['position'][0]).reshape(-1, 3) for k in ('cortex', 'cereb')]); C = np.array([0, 162., -3.5]); Q = P - C
def sup(d):   # опорная функция: расстояние до касательной плоскости
    return np.concatenate([(x @ Q.T).max(1) for x in np.array_split(d, 60)])
nu, nv = 128, 72; th = np.linspace(.001, np.pi - .001, nv + 1); ph = np.linspace(0, 2 * np.pi, nu, endpoint=False); TH, PH = np.meshgrid(th, ph, indexing='ij')
d = np.stack([np.sin(TH) * np.cos(PH), np.cos(TH), np.sin(TH) * np.sin(PH)], -1).reshape(-1, 3)
D = d[::3]; h = sup(D)
def rad(x):   # радиус выпуклой оболочки в направлении x
    return np.concatenate([np.where((c := y @ D.T) > .15, h / np.maximum(c, .15), 99).min(1) for y in np.array_split(np.atleast_2d(x), 40)]) + .12
V = C + d * rad(d)[:, None]; I = [q for a in range(nv) for b in range(nu) for i, j, k, l in [(a * nu + b, a * nu + (b + 1) % nu, (a + 1) * nu + b, (a + 1) * nu + (b + 1) % nu)] for q in (i, j, k, j, l, k)]
I = np.array(I).reshape(-1, 3); fn = np.cross(V[I[:, 1]] - V[I[:, 0]], V[I[:, 2]] - V[I[:, 0]]); N = np.zeros_like(V); [np.add.at(N, I[:, j], fn) for j in range(3)]; N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9
if (N * d).sum() < 0: N = -N; I = I[:, ::-1]
H['dura'] = dict(v=len(V), c=I.size); 
for n, a in (('position', V.astype('<f4')), ('normal', N.astype('<f4')), ('i', I.astype('<u4'))):
    H['dura'][n] = [len(buf), 3] if n != 'i' else len(buf); buf += a.tobytes()
un = lambda x: np.array(x, float) / np.linalg.norm(x); paths = []
for s in (-1, 1):
    a = un([s * .62, -.62, .55])
    for e in ([s * .55, .75, .62], [s * .85, .6, .05], [s * .7, .62, -.55], [s * .25, .95, .2], [s * .95, .12, -.35]):
        e = un(e); w = np.arccos(a @ e); u = np.linspace(0, 1, 26)[:, None]; b = (np.sin((1 - u) * w) * a + np.sin(u * w) * e) / np.sin(w); b += .035 * np.sin(u * 9 + s + e[1] * 5) * np.cross(a, e); b /= np.linalg.norm(b, axis=1)[:, None]
        paths.append(np.concatenate([[[s * .9, 158.6, -2.2], [s * 1.9, 159.1, -.6]], C + b * (rad(b) + .05)[:, None]]).round(3).tolist())
H['nerves'] = paths
open(R + '/models/hang.bin', 'wb').write(buf); json.dump(H, open(R + '/models/hang.json', 'w')); print(len(buf) / 1e6, 'МБ', V.min(0), V.max(0), paths[0][:4])
