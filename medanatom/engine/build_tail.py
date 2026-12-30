#!/usr/bin/env python3
"""«Құйрық» ролигінің моделі: қаңқа бөліктері (BodyParts3D, CC BY 4.0) + өз SDF модельдеріміз (4 және 8 апталық ұрық, тышқан, құйрық омыртқасы) → models/tail.{bin,json}"""
import json, os, re, numpy as np
from skimage.measure import marching_cubes
from scipy import ndimage as nd
R = os.path.dirname(os.path.abspath(__file__)) + '/..'
src = open(R + '/engine/build_models.py').read().split('H = .002')[0]; exec(src[src.index('import json'):].replace("os.path.dirname(os.path.abspath(__file__)) + '/..'", 'R'))
s2 = open(R + '/engine/build_hiccup.py').read(); exec(s2[s2.index('def grid'):s2.index('# --- сәби')])
# --- қаңқа: 10 есе үлкейтілген, жамбас ортасы (0,.94,-.05) → 0
C0 = np.array([0, .94, -.05]); SK = [p for p in A['parts'] if p['system'] == 'skeletal' and not re.search(r'fibularis|tract|tibialis|subscap|levator|Gingiva|alar|Hyoid|cuneiform cart|arytenoid|corniculate|Thyroid|Cricoid', p['name'])]
def grp(n, f):
    L = []
    for p in SK:
        P_, N_, I_ = get(p); c = (P_.min(0) + P_.max(0)) / 2
        if f(p['name'], c): L.append((P_, N_, I_))
    P_, N_, I_ = merge(L); out[n] = ((P_ - C0) * 10, N_, I_); print(n, len(P_))
arm = lambda n, c: c[1] > .6 and abs(c[0]) > .15 and bool(re.search(r'humerus|radius|ulna|carp|phalanx|lunate|scaphoid|capitate|hamate|trapez|triquetral|pisiform', n))
for s, k in ((1, 'L'), (-1, 'R')):
    grp('thigh' + k, lambda n, c: 'femur' in n and c[0] * s > 0); grp('shank' + k, lambda n, c: c[1] < .5 and 'femur' not in n and c[0] * s > 0); grp('arm' + k, lambda n, c: arm(n, c) and c[0] * s > 0)
grp('axial', lambda n, c: c[1] > .5 and not arm(n, c) and 'femur' not in n and n != 'Sacrum' and 'hip bone' not in n); grp('hip', lambda n, c: 'hip bone' in n)
P_, N_, I_ = get(next(p for p in A['parts'] if p['name'] == 'Sacrum')); low = P_[I_].mean(1)[:, 1] < .9015
for k, m in (('sacrum', ~low), ('coccyx', low)):
    u, i = np.unique(I_[m], return_inverse=True); out[k] = ((P_[u] - C0) * 10, N_[u], i.reshape(-1, 3)); print(k, len(u))
P_, N_, I_ = merge([get(p) for p in A['parts'] if re.search(r'^(Left|Right) (coccygeus|iliococcygeus|pubococcygeus|puborectalis)$', p['name'])]); out['floor'] = ((P_ - C0) * 10, N_, I_)
# --- 4 апталық ұрық (бүйірден: +x — құрсақ жағы, +y — бас, z — ені). Құйрықтың өзі JS-те (ұзындығы өзгереді)
h = .018; lo, hi = (-1.05, -1.42, -.62), (1.0, 1.50, .62); P = grid(lo, hi, h)
AX = [(.60, .62, .27), (.42, .98, .33), (.02, 1.02, .33), (-.32, .74, .29), (-.52, .36, .27), (-.60, -.05, .28), (-.54, -.46, .27), (-.34, -.80, .24), (-.05, -1.00, .20), (.20, -1.05, .155)]
f = None
for a, b in zip(AX, AX[1:]): c = cap(P, (a[0], a[1], 0), (b[0], b[1], 0), a[2], b[2]); f = c if f is None else su(f, c, .07)
f = su(f, ell(P, (.10, .20, 0), (.34, .32, .34)), .10); f = su(f, ell(P, (-.08, -.28, 0), (.42, .40, .33)), .12)
from scipy.interpolate import CubicSpline
cs = CubicSpline(range(len(AX)), np.array(AX)); T_ = np.linspace(3.1, 9, 21)
for s in (-1, 1):
    for u in T_: x, y, r = cs(u); d = cs(u, 1)[:2]; d /= np.linalg.norm(d); nx, ny = -d[1], d[0]; nx, ny = (-nx, -ny) if nx * x + ny * y < 0 else (nx, ny); f = su(f, ell(P, (x + nx * r * .62, y + ny * r * .62, s * r * .55), (.075 + .1 * r,) * 2 + (.12 + .2 * r,)), .035)
    for k in range(3): f = su(f, cap(P, (.40 - .17 * k, .55 - .02 * k, s * .20), (.33 - .15 * k, .34 + .03 * k, s * .20), .072, .055), .025)
    f = sub(f, ell(P, (.52, .88, s * .335), (.115, .115, .05)), .03); f = su(f, ell(P, (.52, .88, s * .285), (.07, .07, .045)), .012)
    f = su(f, ell(P, (-.20, .04, s * .37), (.20, .15, .11)), .05); f = su(f, ell(P, (.02, -.72, s * .26), (.17, .13, .10)), .05)
mesh('e4', f, lo, h)
# --- 8 апталық: үлкен бас, қол-аяқ саусақтарымен, құйрықсыз
h = .02; lo, hi = (-1.0, -1.55, -.95), (1.15, 1.55, .95); P = grid(lo, hi, h)
f = ell(P, (-.02, .74, 0), (.66, .64, .56)); f = su(f, ell(P, (.34, .48, 0), (.33, .34, .36)), .12); f = su(f, ell(P, (.66, .50, 0), (.07, .06, .07)), .06); f = su(f, ell(P, (.52, .24, 0), (.14, .09, .15)), .06)
f = su(f, cap(P, (-.22, .30, 0), (-.34, -.10, 0), .26, .30), .12); f = su(f, ell(P, (-.22, -.38, 0), (.42, .56, .40)), .14); f = su(f, ell(P, (-.12, -.92, 0), (.36, .32, .32)), .12)
for s in (-1, 1):
    f = sub(f, ell(P, (.44, .66, s * .37), (.13, .11, .08)), .05); f = su(f, ell(P, (.43, .655, s * .35), (.10, .085, .07)), .015); f = su(f, ell(P, (-.12, .36, s * .50), (.09, .12, .05)), .03)
    f = su(f, cap(P, (-.26, -.06, s * .36), (-.10, -.34, s * .52), .125, .10), .06); f = su(f, cap(P, (-.10, -.34, s * .52), (.34, -.14, s * .38), .10, .07), .03); f = su(f, ell(P, (.42, -.09, s * .35), (.11, .11, .055)), .03)
    for q in range(5): a = -.75 + .42 * q; f = su(f, cap(P, (.44, -.08, s * .35), (.44 + .20 * np.cos(a), -.08 + .20 * np.sin(a) + .03, s * .35), .034, .027), .012)
    f = su(f, cap(P, (-.06, -.98, s * .28), (.36, -.86, s * .40), .15, .115), .06); f = su(f, cap(P, (.36, -.86, s * .40), (.34, -1.18, s * .26), .11, .075), .03); f = su(f, ell(P, (.44, -1.24, s * .24), (.17, .07, .09)), .04)
    for q in range(5): f = su(f, cap(P, (.52, -1.24, s * .24 + .032 * (q - 2) * 1.3), (.635 - .012 * q, -1.235, s * .24 + .040 * (q - 2) * 1.3), .030, .024), .010)
mesh('e8', f, lo, h)
# --- тышқан (+x — басы)
h = .02; lo, hi = (-.95, -.62, -.55), (1.25, .75, .55); P = grid(lo, hi, h)
f = ell(P, (-.22, 0, 0), (.60, .46, .42)); f = su(f, ell(P, (.28, -.02, 0), (.40, .34, .32)), .14); f = su(f, ell(P, (.68, .06, 0), (.30, .24, .23)), .10); f = su(f, cap(P, (.80, .0, 0), (1.06, -.05, 0), .15, .06), .07)
for s in (-1, 1):
    e = ell(P, (.52, .36, s * .23), (.075, .20, .18)); e = sub(e, ell(P, (.60, .37, s * .24), (.06, .145, .13)), .02); f = su(f, e, .02)
    f = su(f, cap(P, (.34, -.22, s * .20), (.44, -.47, s * .20), .09, .05), .04); f = su(f, ell(P, (.50, -.50, s * .20), (.10, .04, .055)), .02); f = su(f, ell(P, (-.38, -.22, s * .30), (.27, .24, .14)), .05); f = su(f, ell(P, (-.24, -.50, s * .30), (.20, .045, .07)), .03)
mesh('mouse', f, lo, h)
# --- құйрық омыртқасы (бойы ±.5, y осі)
h = .02; lo, hi = (-.62, -.62, -.62), (.62, .62, .62); P = grid(lo, hi, h); rr = np.sqrt(P[0] ** 2 + P[2] ** 2); f = np.maximum(rr - (.24 + .62 * P[1] ** 2), np.abs(P[1]) - .44)
for s in (-1, 1): f = su(f, ell(P, (s * .30, .18, 0), (.24, .10, .10)), .06)
f = su(f, ell(P, (0, .16, -.30), (.09, .15, .20)), .06); mesh('vert', f, lo, h)
H_, buf = {}, b''
for k, (p, n, i) in out.items(): H_[k] = dict(p=len(buf), v=len(p), n=len(buf) + p.size * 4, i=len(buf) + p.size * 8, c=int(i.size)); buf += p.astype('<f4').tobytes() + n.astype('<f4').tobytes() + i.astype('<u4').tobytes()
open(R + '/models/tail.bin', 'wb').write(buf); json.dump(H_, open(R + '/models/tail.json', 'w')); print(len(buf) / 1e6, 'MB')
