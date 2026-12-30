#!/usr/bin/env python3
"""Диафрагма, поджелудочная, двенадцатиперстная кишка (BodyParts3D, CC BY 4.0) и места кусочков еды внутри желудка → models/feast.{bin,json}. Единица — см, как в bladder."""
import os
src = open(os.path.dirname(os.path.abspath(__file__)) + '/build_bladder.py').read()
exec(src[:src.index("add('bladder'")])
import numpy as np, trimesh
from scipy import ndimage as nd
add('dia', cat('^Diaphragm$', 1)); add('pan', cat('^(Pancreas|Parenchyma of pancreas)$', 1)); add('duo', cat('^Duodenum$', 1))
m = cat('^Stomach$', 0); m = m[0] if isinstance(m, tuple) else m; v, f = np.asarray(m.vertices), np.asarray(m.faces); h = .15; lo = v.min(0) - .6; sh = ((v.max(0) - lo + .6) / h).astype(int) + 1; vol = np.zeros(sh, bool)
a, b, c = v[f[:, 0]], v[f[:, 1]], v[f[:, 2]]; e = max(4, int(np.ceil(np.linalg.norm(np.concatenate([a - b, b - c, c - a]), axis=1).max() / h * 1.3)))
e = min(e, 24)
for i in range(e + 1):
    for j in range(e + 1 - i): u, w = i / e, j / e; vol[tuple(np.round((a * (1 - u - w) + b * u + c * w - lo) / h).astype(int).T)] = True
vol = nd.binary_closing(vol, iterations=2); fill = nd.binary_fill_holes(vol); d = nd.distance_transform_edt(fill) * h; print('объём желудка', fill.sum() * h ** 3, 'мл', 'макс глубина', d.max())
rng = np.random.default_rng(3); cand = np.argwhere(d > .55); rng.shuffle(cand); P = []
for q in cand:
    p = q * h + lo
    if not P or np.linalg.norm(np.array(P) - p, axis=1).min() > .62: P.append(p)
    if len(P) >= 900: break
P = np.array(P); P = P[np.argsort(P[:, 1])]; print('кусочков', len(P)); H['food'] = P.round(2).tolist()
open(R + '/models/feast.bin', 'wb').write(buf); json.dump(H, open(R + '/models/feast.json', 'w'))
