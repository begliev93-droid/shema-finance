#!/usr/bin/env python3
"""npm пакеттен (BodyParts3D, CC BY 4.0) керек бөліктерді алып, өкпе көлемін құрады -> models/extra.{json,bin}.
BodyParts3D-де өкпе ұлпасы жоқ, тек бронх/тамыр ағашы бар: көлем сол ағаштың сыртқы қабығынан есептеледі."""
import json, gzip, re, os
import numpy as np
from scipy import ndimage as nd
from skimage.measure import marching_cubes
R = os.path.dirname(os.path.abspath(__file__)) + '/..'; M = R + '/node_modules/@dagno/anatomy-model/model/'
A = json.load(open(M + 'atlas.json')); B = [gzip.open(M + c['gzip']).read() for c in A['chunks']]
def get(p):
    b, n = B[p['chunk']], p['vertexCount']
    return (np.frombuffer(b, '<f4', n * 3, p['positions']).reshape(-1, 3), np.frombuffer(b, '<i2', n * 3, p['normals']).reshape(-1, 3) / 32767, np.frombuffer(b, '<u4', p['indexCount'], p['indices']).reshape(-1, 3))
def pick(rx, sysn=None): return [get(p) for p in A['parts'] if re.search(rx, p['name']) and (not sysn or p['system'] in sysn)]
def merge(L):
    o = 0; P, N, I = [], [], []
    for p, n, i in L: P.append(p); N.append(n); I.append(i + o); o += len(p)
    return np.concatenate(P), np.concatenate(N), np.concatenate(I)
def samples(L, step=.0015):
    P, _, I = merge(L); a, b, c = P[I[:, 0]], P[I[:, 1]], P[I[:, 2]]; k = max(3, int(np.ceil(np.median(np.linalg.norm(b - a, axis=1)) / step)) + 3)
    return np.concatenate([a * (1 - u - v) + b * u + c * v for u in np.linspace(0, 1, k) for v in np.linspace(0, 1, k) if u + v <= 1])
H = .002; lo = np.array([-.16, 1.05, -.13]); sh = (160, 210, 130)
def grid(L):
    g = np.zeros(sh, bool); i = ((samples(L) - lo) / H).astype(int); ok = ((i >= 0) & (i < sh)).all(1); g[tuple(i[ok].T)] = 1; return g
def dil(g, r): return nd.distance_transform_edt(~g) <= r / H
def ero(g, r): return nd.distance_transform_edt(g) > r / H
tree = grid(pick(r'bronchial tree', ('respiratory',)))
solid = lambda g: nd.binary_fill_holes(nd.binary_closing(g, iterations=3))
heart = dil(solid(grid(pick(r'.', ('cardiac',)))), .003)
dia = dil(grid(pick(r'[Dd]iaphragm', ('muscular',))), .002)
x = np.arange(sh[0]) * H + lo[0]; out = {}
for side, s in (('l', 1), ('r', -1)):
    t = tree & ((x * s > .012)[:, None, None]); lab, n = nd.label(dil(t, .006)); lab = lab == 1 + np.argmax(nd.sum(np.ones(sh), lab, range(1, n + 1)))
    v = ero(dil(t & lab, .048), .038) & ~heart & ~dia & ((x * s > .010)[:, None, None])
    v = nd.binary_opening(v, iterations=2); lb, n = nd.label(v); v = lb == 1 + np.argmax(nd.sum(v, lb, range(1, n + 1)))
    f = nd.gaussian_filter(v.astype(np.float32), 2.6); P, I, N, _ = marching_cubes(f, .5, step_size=2); out['lungvol_' + side] = (P * H + lo, N, I[:, ::1]); print(side, len(I), 'көлем л', round(v.sum() * H ** 3 * 1000, 2), P.min(0) * H + lo, P.max(0) * H + lo)
sel = {'skin': r'^Skin$', 'cartilage': r'costal cartilage$', 'throat': r'^(Trachea|Thyroid cartilage|Cricoid cartilage|Left main bronchus|Right main bronchus proper)$', 'spleen': r'^Spleen$', 'stomach': r'^Stomach$'}
for k, r in sel.items(): out[k] = merge(pick(r))
os.makedirs(R + '/models', exist_ok=True); H_, buf = {}, b''
for k, (p, n, i) in out.items():
    H_[k] = dict(p=len(buf), v=len(p), n=len(buf) + p.size * 4, i=len(buf) + p.size * 8, c=int(i.size)); buf += p.astype('<f4').tobytes() + n.astype('<f4').tobytes() + i.astype('<u4').tobytes()
open(R + '/models/extra.bin', 'wb').write(buf); json.dump(H_, open(R + '/models/extra.json', 'w')); print({k: v['c'] // 3 for k, v in H_.items()}, len(buf) >> 20, 'MB')
