#!/usr/bin/env python3
"""«Бүйір шаншуы» ролигінің моделі: сүйектенген (skinning) адам — тері, қаңқа, ағзалар (BodyParts3D, CC BY 4.0) + өз модельдеріміз (бауыр, екі ішперде, ат, түйе) → models/stitch.{bin,json}
Сүйектер: 0 жамбас 1 кеуде 2 бас 3/4 сан L/R 5/6 балтыр 7/8 табан 9/10 тоқпан 11/12 білек"""
import json, os, re, numpy as np
from skimage.measure import marching_cubes
from scipy import ndimage as nd
from scipy.spatial import cKDTree
R = os.path.dirname(os.path.abspath(__file__)) + '/..'
src = open(R + '/engine/build_models.py').read().split('H = .002')[0]; exec(src[src.index('import json'):].replace("os.path.dirname(os.path.abspath(__file__)) + '/..'", 'R'))
s2 = open(R + '/engine/build_hiccup.py').read(); exec(s2[s2.index('def grid'):s2.index('# --- сәби')])
C0 = np.array([0, .94, -.05]); W = {}
T = lambda p: (p - C0) * 10
SK = [p for p in A['parts'] if p['system'] == 'skeletal' and not re.search(r'fibularis|tract|tibialis|subscap|levator|Gingiva|alar|Hyoid|cuneiform cart|arytenoid|corniculate|Thyroid|Cricoid', p['name'])]
def bone_of(n, c):
    s = 0 if c[0] > 0 else 1
    if re.search(r'humerus', n): return 9 + s
    if c[1] > .6 and abs(c[0]) > .15 and re.search(r'radius|ulna|carp|phalanx|lunate|scaphoid|capitate|hamate|trapez|triquetral|pisiform', n): return 11 + s
    if 'femur' in n: return 3 + s
    if c[1] < .09: return 7 + s
    if c[1] < .5: return 5 + s
    if 'hip bone' in n or n == 'Sacrum': return 0
    return 2 if c[1] > 1.47 else 1
L, BN = [], []
for p in SK:
    q = get(p); c = (q[0].min(0) + q[0].max(0)) / 2; L.append(q); BN.append(np.full(len(q[0]), bone_of(p['name'], c)))
P_, N_, I_ = merge(L); BO = np.concatenate(BN); out['bone'] = (T(P_), N_, I_)
def spine(y): t = np.clip((y - .975) / .15, 0, 1); return t * t * (3 - 2 * t)     # жамбас→кеуде біртіндеп иіледі
def onehot(b, y):
    w = np.zeros((len(b), 13)); w[np.arange(len(b)), b] = 1; m = b == 1; t = spine(y[m]); w[m] = 0; w[m, 1] = t; w[m, 0] = 1 - t
    m = b == 2; u = np.clip((y[m] - 1.45) / .06, 0, 1); w[m] = 0; w[m, 2] = u; w[m, 1] = 1 - u; return w
W['bone'] = onehot(BO, P_[:, 1])
# --- тері: воксельге айналдырып, жамбас тұсын киім секілді тегістейміз
S = get(next(p for p in A['parts'] if p['name'] == 'Skin')); h = .0065; lo = np.array([-.37, -.03, -.19]); sh = tuple(((np.array([.37, 1.76, .19]) - lo) / h).astype(int))
g = np.zeros(sh, bool); i = ((samples([S], h * .6) - lo) / h).round().astype(int); g[tuple(np.clip(i, 0, np.array(sh) - 1).T)] = 1; g = nd.binary_closing(np.pad(g, 4), iterations=2); full = nd.binary_fill_holes(g)
for k in range(full.shape[1]): full[:, k] |= nd.binary_fill_holes(g[:, k])
st3 = nd.generate_binary_structure(2, 2)
for k in range(full.shape[1]): full[:, k] |= nd.binary_erosion(nd.binary_fill_holes(nd.binary_dilation(g[:, k], st3, 2)), st3, 2)   # ішкі қуыс қалмасын
full = full[4:-4, 4:-4, 4:-4]
_y = np.arange(sh[1]) * h + lo[1]; _x = np.abs(np.arange(sh[0]) * h + lo[0])
for k in np.nonzero((_y > 1.14) & (_y < 1.325))[0]: full[np.abs(_x - np.interp(_y[k], [1.14, 1.38], [.156, .168])) < .0085, k] = 0
full[np.ix_(_x < .0075, _y < .785, np.ones(sh[2], bool))] = 0
f = nd.gaussian_filter(full.astype(np.float32), 1.35); y = np.arange(sh[1]) * h + lo[1]; f2 = nd.gaussian_filter(nd.binary_dilation(full, iterations=1).astype(np.float32), 3.6); m = np.exp(-((y - .87) / .10) ** 2)[None, :, None]; x = np.abs(np.arange(sh[0]) * h + lo[0]); m = m * np.clip((.20 - x) / .05, 0, 1)[:, None, None]
f = f * (1 - m) + f2 * m; P_, I_, N_, _ = marching_cubes(np.pad(f, 2), .5); P_ = (P_ - 2) * h + lo; print('тері', len(P_), 'көлем', full.sum() * h ** 3)
D = np.stack([cKDTree(np.concatenate([q[0] for q, b in zip(L, [bone_of(p['name'], (get(p)[0].min(0) + get(p)[0].max(0)) / 2) for p in SK]) if b == k])).query(P_)[0] for k in range(13)], 1)
XB = []   # қол мен тұлға арасындағы саңылау: әр биіктікте маскадағы бос аралықтың ортасы
for yy in np.arange(.78, 1.40, .02):
    k = int((yy - lo[1]) / h); r = full[:, k].any(1); xs = np.arange(sh[0]) * h + lo[0]; e = xs[(xs > .10) & (xs < .26) & ~r]; XB.append((yy, e.mean() if len(e) else np.nan))
XB = np.array(XB); print(np.round(XB, 3).tolist()); XB[XB[:, 0] > 1.15, 1] = np.interp(XB[XB[:, 0] > 1.15, 0], [1.14, 1.38], [.156, .168]); ok = ~np.isnan(XB[:, 1]); xb = np.interp(P_[:, 1], XB[ok, 0], XB[ok, 1]); isarm = (np.abs(P_[:, 0]) > xb) & (P_[:, 1] > .70)
sx = np.sign(P_[:, 0]); w = np.exp(-(D - D.min(1, keepdims=True)) / .011)
for k in (3, 5, 7, 9, 11): w[sx < 0, k] = 0; w[sx > 0, k + 1] = 0
up_ = P_[:, 1] > 1.36; w[~isarm & ~up_, 9:13] = 0; w[np.ix_(isarm & ~up_, range(9))] = 0; w[P_[:, 1] > 1.0, 3:9] = 0; w[(np.abs(P_[:, 0]) < .12), 9:13] = 0
t = spine(P_[:, 1]); ax = w[:, 0] + w[:, 1]; w[:, 0] = ax * (1 - t); w[:, 1] = ax * t; z0 = w.sum(1) < 1e-9; w[z0 & ~isarm, 0] = 1; w[z0 & isarm, 11] = (P_[z0 & isarm, 0] > 0); w[z0 & isarm, 12] = (P_[z0 & isarm, 0] < 0); w /= w.sum(1, keepdims=True)
adj = np.concatenate([I_[:, [0, 1]], I_[:, [1, 2]], I_[:, [2, 0]]]); from scipy.sparse import coo_matrix; M_ = coo_matrix((np.ones(len(adj)), (adj[:, 0], adj[:, 1])), shape=(len(P_),) * 2).tocsr(); M_ = M_ + M_.T; M_.data[:] = 1; dg = np.asarray(M_.sum(1)).ravel()[:, None]
for _ in range(14): w = .4 * w + .6 * (M_ @ w) / dg
out['skin'] = (T(P_), -N_, I_); W['skin'] = w
# --- ағзалар
soft_ = lambda P_: np.pad(np.stack([1 - spine(P_[:, 1]), spine(P_[:, 1])], 1), ((0, 0), (0, 11)))
def org(n, q): out[n] = (T(q[0]), q[1], q[2]); W[n] = soft_(q[0])
org('stomach', merge(pick(r'^Stomach$'))); org('spleen', merge(pick(r'^Spleen$'))); org('colon', merge(pick(r'^(Ascending colon|Descending colon|Transverse colon|Rectum|Appendix)$'))); org('bowel', merge(pick(r'(ileum|jejunum)$|^Duodenum$|^Ileocecal'))); org('dia', merge(pick(r'^Diaphragm$')))
J_ = json.load(open(R + '/models/extra.json')); Bx = open(R + '/models/extra.bin', 'rb').read()
for s in 'lr': H0 = J_['lungvol_' + s]; org('lung' + s, (np.frombuffer(Bx, '<f4', H0['v'] * 3, H0['p']).reshape(-1, 3), np.frombuffer(Bx, '<f4', H0['v'] * 3, H0['n']).reshape(-1, 3), np.frombuffer(Bx, '<u4', H0['c'], H0['i']).reshape(-1, 3)))
def vol(n, f, lo, h, ks=1): P_, I_, N_, _ = marching_cubes(nd.gaussian_filter(f, ks), 0); org(n, (P_ * h + np.array(lo), -N_, I_)); print(n, len(P_), P_.min(0) * h + lo, P_.max(0) * h + lo)
h = .0035; lo, hi = np.array([-.17, .86, -.12]), np.array([.17, 1.30, .14]); P = grid(lo, hi, h)
lv = su(ell(P, (-.062, 1.165, .012), (.078, .070, .076)), ell(P, (.012, 1.185, .040), (.070, .036, .046)), .03); lv = np.maximum(lv, -(1.108 + .42 * (P[0] + .12) - P[1]) * -1 * .9) if 0 else su(lv, ell(P, (-.085, 1.13, .015), (.050, .065, .060)), .03)
vol('liver', lv, lo, h)
# екі қабат: ағзаларды орайтын ішкі қабат, қабырғаны астарлайтын сыртқы қабат
pts = np.concatenate([out[k][0] / 10 + C0 for k in ('stomach', 'spleen', 'colon', 'bowel', 'liver')]); g = np.ones(P[0].shape, bool); i = ((pts - lo) / h).round().astype(int); ok = ((i >= 0) & (i < g.shape)).all(1); g[tuple(i[ok].T)] = 0; d = nd.distance_transform_edt(g) * h
cl = nd.binary_closing(np.pad(d < .018, 14), iterations=11)[14:-14, 14:-14, 14:-14]; cl = nd.binary_fill_holes(cl); sd = (nd.distance_transform_edt(~cl) - nd.distance_transform_edt(cl)) * h
vol('inner', sd + .010, lo, h, 2.2); vol('outer', sd - .001, lo, h, 2.6)
# --- ат пен түйе (+z алға), ер-тоқым
def beast(n, cam):
    global P
    h = .035; lo, hi = (-1.1, -3.3, -3.4), (1.1, 3.6, 4.1); P = grid(lo, hi, h); z = 1.
    f = ell(P, (0, 0, 0), (.80, .92, 1.75)); f = su(f, ell(P, (0, .10, 1.1), (.70, .85, .80)), .3); f = su(f, ell(P, (0, .12, -1.15), (.78, .88, .80)), .3)
    if cam:
        f = su(f, ell(P, (0, 1.05, -.55), (.42, .75, .62)), .35); f = su(f, cap(P, (0, -.1, 1.6), (0, .15, 2.5), .46, .34), .3); f = su(f, cap(P, (0, .15, 2.5), (0, 1.95, 2.75), .32, .22), .2); f = su(f, ell(P, (0, 2.12, 2.95), (.25, .27, .40)), .12); f = su(f, ell(P, (0, 1.98, 3.38), (.19, .19, .33)), .12)
        for s in (-1, 1): f = su(f, ell(P, (s * .22, 2.38, 2.72), (.07, .14, .08)), .04)
    else:
        f = su(f, cap(P, (0, .45, 1.35), (0, 1.75, 2.30), .52, .31), .3); f = su(f, ell(P, (0, 1.98, 2.52), (.25, .33, .40)), .15); f = su(f, cap(P, (0, 1.88, 2.65), (0, 1.32, 3.30), .25, .17), .12)
        for s in (-1, 1): f = su(f, ell(P, (s * .14, 2.42, 2.30), (.07, .21, .09)), .04)
    for s in (-1, 1):
        f = su(f, ell(P, (s * .46, -.35, -1.35), (.34, .72, .50)), .2)
    if n: mesh(n, f, lo, h)
beast('horse', 0); beast('camel', 1); W['horse'] = W['camel'] = None
H_, buf = {}, b''
for k, (p, n, i) in out.items():
    H_[k] = dict(p=len(buf), v=len(p), n=len(buf) + p.size * 4, i=len(buf) + p.size * 8, c=int(i.size)); buf += p.astype('<f4').tobytes() + n.astype('<f4').tobytes() + i.astype('<u4').tobytes()
    if W.get(k) is not None:
        o = np.argsort(-W[k], 1)[:, :4]; v = np.take_along_axis(W[k], o, 1); v /= v.sum(1, keepdims=True); H_[k]['si'] = len(buf); buf += o.astype('<f4').tobytes(); H_[k]['sw'] = len(buf); buf += v.astype('<f4').tobytes()
open(R + '/models/stitch.bin', 'wb').write(buf); json.dump(H_, open(R + '/models/stitch.json', 'w')); print(len(buf) / 1e6, 'MB')
q = get(next(p for p in A['parts'] if p['name'] == 'Left humerus'))[0]; print('иық', q[q[:, 1] > 1.38].mean(0), 'шынтақ', q[q[:, 1] < 1.13].mean(0))
