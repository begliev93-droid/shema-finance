#!/usr/bin/env python3
"""Шынайы органдар -> models/organs.{json,bin}: тілінген жүрек (қуыстарымен), бүйрек, бүйрекүсті безі, ми. Атрибут: p n d ao"""
import os
R = os.path.dirname(os.path.abspath(__file__)) + '/..'
exec(open(R + '/engine/build_heart.py').read().split("n = lambda r")[0])
cor = pick(r'(left|right) coronary artery'); tree = cKDTree(samples(cor, .0008))
def remesh(L, h, sig, cl=2):
    P = samples(L, h * .8); l = P.min(0) - 6 * h; s = ((P.max(0) - l) / h + 7).astype(int); g = np.zeros(s, bool); g[tuple(((P - l) / h).round().astype(int).T)] = 1
    f = nd.gaussian_filter(nd.binary_fill_holes(nd.binary_closing(g, iterations=cl)).astype(np.float32), sig); P, I, N, _ = marching_cubes(f, .5); return P * h + l, N, I
def aoof(P, N, L, h=.001, offs=((1, .002), (3, .005), (6, .010))):
    S = samples(L, h); l = np.minimum(S.min(0), P.min(0)) - .02; s = ((np.maximum(S.max(0), P.max(0)) + .02 - l) / h + 1).astype(int); g = np.zeros(s, bool); g[tuple(((S - l) / h).round().astype(int).T)] = 1; g = nd.binary_fill_holes(nd.binary_closing(g)).astype(np.float32); a = 0
    for b, o in offs: a = a + nd.map_coordinates(nd.gaussian_filter(g, b), ((P + N * o - l) / h).T, order=1)
    return np.clip(1 - a / 3 * 1.5, .05, 1)
def orient(P, N): 
    return N if ((P - P.mean(0)) * N).sum(1).mean() > 0 else -N
out = {}
# --- тілінген жүрек: кесу жазықтығы сол қарынша осі арқылы
sol = lambda r: nd.binary_fill_holes(nd.binary_closing(vox(pick(r)), iterations=3))
ven, lv, rv = sol(r'^(Wall of ventricle|Cavity of (left|right) ventricle)$'), sol('^Cavity of left ventricle$'), sol('^Cavity of right ventricle$')
atr, la, ra = sol(r'^(Wall of (left|right) atrium|Cavity of (left|right) atrium)$'), sol('^Cavity of left atrium$'), sol('^Cavity of right atrium$')
AP, BA = np.array([.071, 1.258, .052]), np.array([.014, 1.326, .004]); ax = (AP - BA) / np.linalg.norm(AP - BA); v = np.array([.25, .05, 1.]); nn = v - ax * (v @ ax); nn /= np.linalg.norm(nn); mid = lv.nonzero(); mid = np.array(mid).mean(1) * H + lo; print('LV орта', mid, 'көлем мл', lv.sum() * H ** 3 * 1e6)
X = np.stack(np.meshgrid(*[np.arange(s) * H + lo[i] for i, s in enumerate(sh)], indexing='ij'), -1); keep = ((X - mid) @ nn) < .001
lvd = nd.distance_transform_edt(~(lv | rv | la | ra)) * H * 1000
for k, g in (('cutv', ven & ~lv & ~rv & keep), ('cuta', atr & ~la & ~ra & ~ven & keep)):
    f = nd.gaussian_filter(g.astype(np.float32), 1.3); P, I, N, _ = marching_cubes(f, .5); d = nd.map_coordinates(lvd, P.T, order=1); P = P * H + lo; N = -N if (lambda c: np.mean((nd.map_coordinates(f, ((P + N * .001 - lo) / H).T, order=1)) > .5))(0) > .5 else N
    c = np.abs((P - mid) @ nn - .0005) < .0011; d = np.where(c & (d > 1.2), 50 + np.minimum(d, 40), d)  # >50 = кесілген бет
    out[k] = (P, N, I, d, np.clip(1 - nd.map_coordinates(nd.gaussian_filter(g.astype(np.float32), 8), ((P + N * .006 - lo) / H).T, order=1) * 1.1, .1, 1))
def add(k, m, L, d=None, **q):
    P, N, I = m; N = orient(P, N); out[k] = (P, N, I, np.full(len(P), 99.) if d is None else d, aoof(P, N, L, **q))
va = pick(r'mitral valve'); add('mitral', remesh(va, .0005, 1.), va); av = pick(r'cusp of aortic valve'); add('aovalve', remesh(av, .0005, 1.), av)
K = pick('^(Left|Right) kidney$'); Ad = pick('adrenal gland$'); add('kidney', remesh(K, .0009, 2.2), K + Ad); add('adrenal', remesh(Ad, .0005, 1.4), K + Ad)
rv_ = pick(r'^(Left|Right) renal (artery|vein)$|^Abdominal aorta$|^Inferior vena cava$|^(Left|Right) ureter$'); print('бүйрек тамыры', len(rv_)); 
rx = r'gyrus|[Ll]obule|[Cc]uneus|occipital|[Cc]erebell|[Ii]nsula|pole|[Pp]recuneus|[Mm]edulla oblongata|^Pons|lobe'
GB = [get(p) for p in A['parts'] if p['system'] == 'nervous' and re.search(rx, p['name']) and 'nerve' not in p['name'] and p['bounds'][0][1] > 1.53]; P, N, I = merge(GB); print('ми бөліктері', len(GB), len(I)); out['brain'] = (P, N, I, np.full(len(P), 99.), aoof(P, N, GB, offs=((1, .0015), (2, .003), (4, .006))))
Am = pick('^(Left|Right) amygdala$|^Hypothalamus$'); add('amyg', merge(Am), Am)
J, buf = {}, b''
for k, (P, N, I, d, a) in out.items():
    q = {}
    for nm, arr in (('p', P), ('n', N), ('d', d), ('ao', a)): arr = np.ascontiguousarray(arr, '<f4'); q[nm] = [len(buf), int(arr.size)]; buf += arr.tobytes()
    arr = np.ascontiguousarray(I, '<u4'); q['i'] = [len(buf), int(arr.size)]; buf += arr.tobytes(); J[k] = q; print(k, len(P), P.min(0).round(3), P.max(0).round(3))
open(R + '/models/organs.bin', 'wb').write(buf); json.dump(J, open(R + '/models/organs.json', 'w')); print(len(buf) >> 20, 'MB')
