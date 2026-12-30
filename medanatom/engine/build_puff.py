#!/usr/bin/env python3
"""«Бір тартым түтін» ролигінің моделі: кеңірдек пен бронх ағашы, жүрек, қолқа/ұйқы артериялары, ми (BodyParts3D, CC BY 4.0) + альвеола шоғыры (өз моделіміз) → models/puff.{bin,json}. Координаттар stitch моделімен бірдей (10 = 1 м)"""
import json, os, re, numpy as np
from skimage.measure import marching_cubes
from scipy import ndimage as nd
R = os.path.dirname(os.path.abspath(__file__)) + '/..'
src = open(R + '/engine/build_models.py').read().split('H = .002')[0]; exec(src[src.index('import json'):].replace("os.path.dirname(os.path.abspath(__file__)) + '/..'", 'R'))
s2 = open(R + '/engine/build_hiccup.py').read(); exec(s2[s2.index('def grid'):s2.index('# --- сәби')])
C0 = np.array([0, .94, -.05]); T = lambda p: (p - C0) * 10
def org(n, L): p, nn, i = merge(L); out[n] = (T(p), nn, i); q = out[n][0]; print(n, len(p), q.min(0).round(2), q.max(0).round(2))
org('trach', pick(r'^(Trachea|Left main bronchus|Right main bronchus proper)$')); org('tree', pick(r'bronchial tree$|^(Left|Right) (superior|middle|inferior) lob\w* bronch|^Intermediate bronchus|lobar bronch'))
org('heart', [q for q in pick(r'.', ('cardiac',)) if q[0][:, 1].max() < 1.42]); org('art', pick(r'^(Arch of aorta|Ascending aorta|(Left|Right) common carotid artery|(Left|Right) internal carotid artery|Brachiocephalic (trunk|artery)|Descending thoracic aorta|Descending aorta)$')); org('pul', pick(r'^(Pulmonary trunk|(Left|Right) pulmonary artery|(Left|Right) (superior|inferior) pulmonary vein)$'))
org('brain', pick(r'gyrus|parietal lobule|insula$|cuneus|occipital lobe|lateral occipital|temporal pole')); org('stem', pick(r'^(Pons|Medulla oblongata|Midbrain|Cerebellum)$'))
for k in ('Mandible', 'Maxilla'):
    for p in A['parts']:
        if k.lower() in p['name'].lower() and p['system'] == 'skeletal': q = T(get(p)[0]); print(p['name'], q.min(0).round(2), q.max(0).round(2)); break
print('ұйқы арт.', [(p['name'], T(get(p)[0]).min(0).round(2).tolist(), T(get(p)[0]).max(0).round(2).tolist()) for p in A['parts'] if re.search(r'common carotid artery$|internal carotid artery$', p['name'])])
# --- альвеола шоғыры: түтік + тығыз көпіршіктер
rng = np.random.default_rng(5); h = .05; lo, hi = (-2.7, -2.9, -2.4), (2.7, 4.3, 2.4); P = grid(lo, hi, h)
f = cap(P, (0, 4.6, 0), (0, 1.2, 0), .42, .40); ax = [((0, 1.4, 0), (0, -.9, 0)), ((0, .9, 0), (-1.15, -.2, .3)), ((0, .6, 0), (1.2, -.3, .1)), ((0, 0, 0), (.1, -.6, 1.0))]
for a, b in ax: f = su(f, cap(P, a, b, .38, .32), .15)
C = []
for i in range(6000):
    a, b = ax[rng.integers(len(ax))]; q = np.array(a) + (np.array(b) - np.array(a)) * rng.random(); d = rng.normal(size=3); d /= np.linalg.norm(d); r = .40 + .10 * rng.random(); c = q + d * (.58 + .34 * rng.random())
    if c[1] > 1.55 or abs(c[0]) + r > 2.5 or abs(c[2]) + r > 2.2: continue
    if all(np.linalg.norm(c - x[:3]) > (r + x[3]) * .74 for x in C): C.append([*c, r])
print('альвеола', len(C)); g = np.full(P[0].shape, 9., np.float32)
for c in C: g = np.minimum(g, np.sqrt(sum((P[k] - c[k]) ** 2 for k in range(3))) - c[3])
f = su(f, g, .10); P_, I_, N_, _ = marching_cubes(nd.gaussian_filter(f, .7), 0); out['aci'] = (P_ * h + np.array(lo), -N_, I_)
H_, buf = {'C': [[round(float(v), 3) for v in c] for c in C]}, b''
for k, (p, n, i) in out.items(): H_[k] = dict(p=len(buf), v=len(p), n=len(buf) + p.size * 4, i=len(buf) + p.size * 8, c=int(i.size)); buf += p.astype('<f4').tobytes() + n.astype('<f4').tobytes() + i.astype('<u4').tobytes()
open(R + '/models/puff.bin', 'wb').write(buf); json.dump(H_, open(R + '/models/puff.json', 'w')); print(len(buf) / 1e6, 'MB')
