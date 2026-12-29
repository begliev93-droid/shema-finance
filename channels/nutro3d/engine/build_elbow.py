#!/usr/bin/env python3
"""Правая рука целиком (BodyParts3D, CC BY 4.0) → models/elbow.{bin,json}: кожа, рукав, кости, мышцы, артерия + свой локтевой нерв
(в атласе его нет: путь проведён вдоль верхней коллатеральной и возвратной локтевых артерий, за медиальным надмыщелком, до мизинца).
Система: начало — ось локтя, +y вверх по плечу, +z вперёд, +x к телу (медиально). Сгибание считает elbow.js."""
import json, gzip, os, numpy as np, trimesh
from scipy.interpolate import CubicSpline
from scipy.spatial import cKDTree
R = os.path.dirname(os.path.abspath(__file__)) + '/..'; M = R + '/node_modules/@dagno/anatomy-model/model/'
A = json.load(open(M + 'atlas.json')); C = {}
def get(name):
    p = next(p for p in A['parts'] if p['name'] == name); c = p['chunk']; C[c] = C.get(c) or gzip.open(M + A['chunks'][c]['gzip']).read(); b, n = C[c], p['vertexCount']
    return trimesh.Trimesh(np.frombuffer(b, '<f4', n * 3, p['positions']).reshape(-1, 3).astype(float), np.frombuffer(b, '<u4', p['indexCount'], p['indices']).reshape(-1, 3), process=False)
def weld(m): m = m.copy(); m.merge_vertices(merge_norm=True, merge_tex=True, digits_vertex=6); m.update_faces(m.nondegenerate_faces()); m.update_faces(m.unique_faces()); m.remove_unreferenced_vertices(); return m
def sub(m, k):
    m = weld(m)
    try: v, f = trimesh.remesh.subdivide_loop(m.vertices, m.faces, k); return trimesh.Trimesh(v, f, process=False)
    except Exception:
        for _ in range(k): m = m.subdivide()
        trimesh.smoothing.filter_taubin(m, iterations=8); return m
hum = get('Right humerus').vertices; lo = hum[hum[:, 1] < hum[:, 1].min() + .035]; ME, LE = lo[lo[:, 0].argmax()], lo[lo[:, 0].argmin()]
E = hum[hum[:, 1] < 1.124].mean(0); head = hum[hum[:, 1] > 1.38].mean(0); y = head - E; y /= np.linalg.norm(y); x = ME - LE; x -= y * (x @ y); x /= np.linalg.norm(x); z = np.cross(x, y); Q = np.stack([x, y, z]); T = lambda P: (np.asarray(P) - E) @ Q.T
print('E', E.round(4), 'z', z.round(2), 'ME', T(ME).round(4), 'олекранон', T([-.2077, 1.117, -.0552]).round(4))
FN = ['thumb', 'index', 'middle', 'ring', 'little']; ORD = ['first', 'second', 'third', 'fourth', 'fifth']
PH = lambda f: [f'{s} phalanx of right {f}' + ('' if f == 'thumb' else ' finger') for s in (['Proximal', 'Distal'] if f == 'thumb' else ['Proximal', 'Middle', 'Distal'])]
B = {f: [get(f'Right {o} metacarpal bone')] + [get(n) for n in PH(f)] for f, o in zip(FN, ORD)}
def ends(m, near):
    P = np.asarray(m.sample(3000, seed=1)); c = P.mean(0); d = np.linalg.svd(P - c, full_matrices=False)[2][0]; s = (P - c) @ d; a, b = P[s < np.quantile(s, .07)].mean(0), P[s > np.quantile(s, .93)].mean(0); return (a, b) if np.linalg.norm(a - near) < np.linalg.norm(b - near) else (b, a)
J = {}
for f in FN:
    near = get('Right capitate').vertices.mean(0); q = []
    for m in B[f]: a, b = ends(m, near); q += [a] if not q else []; q.append(b); near = b
    J[f] = T(np.array(q))
hz = J['middle'][1] - J['middle'][0]; hz /= np.linalg.norm(hz); hx = J['little'][1] - J['index'][1]; hx -= hz * (hx @ hz); hx /= np.linalg.norm(hx); hy = np.cross(hx, hz)   # hx к мизинцу
pis = T(get('Right pisiform').vertices.mean(0)); hy *= np.sign(hy @ (J['middle'][0] - pis)); print('тыл кисти', hy.round(2), 'к мизинцу', hx.round(2), 'вдоль', hz.round(2))
nails = []
for f in FN:
    d = J[f][-1] - J[f][-2]; d /= np.linalg.norm(d); prev = J[f][-2] - J[f][-3]; prev /= np.linalg.norm(prev); s = hx - d * (hx @ d)
    if f == 'thumb': s = np.cross(prev, d); s = s / np.linalg.norm(s) if np.linalg.norm(s) > .08 else hx; s -= d * (s @ d)
    s /= np.linalg.norm(s); u = np.cross(s, d); u *= np.sign(u @ hy) if f != 'thumb' else 1
    if f == 'thumb': u = -hx * .75 + hy * .65; u -= d * (u @ d); u /= np.linalg.norm(u); s = np.cross(d, u)   # ноготь большого пальца смотрит вбок и к тылу
    P = T(B[f][-1].vertices); tip = P[(P @ d).argmax()]; nails.append(dict(tip=tip.tolist(), d=d.tolist(), s=s.tolist(), u=u.tolist()))
def seg(V, pts):
    D = np.full(len(V), 9.)
    for a, b in zip(pts, pts[1:]): t = np.clip(((V - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1); D = np.minimum(D, np.linalg.norm(V - a - t[:, None] * (b - a), axis=1))
    return D
def terr(V):   # зона локтевого нерва (мизинец + половина безымянного + край кисти), большой палец
    r = J['ring']; r2 = np.vstack([r, r[-1] + (r[-1] - r[-2]) * .6]); n = np.array([seg(V, J[f]) for f in FN]); h = (V - J['middle'][0]) @ hz; k = r2 @ hz; o = np.argsort(k); mid = np.interp(V @ hz, k[o], (r2 @ hx)[o]); side = V @ hx - mid
    near = n.argmin(0); a = np.clip(side / .0015 * .5 + .5, 0, 1); a = np.where(near == 4, 1, np.where(near == 3, a, np.where(near < 3, 0, a))); hand = np.clip((h + .012) / .02, 0, 1); return a * hand, (near == 0) * np.clip((((V - J['thumb'][0]) @ (J['thumb'][1] - J['thumb'][0])) / ((J['thumb'][1] - J['thumb'][0]) ** 2).sum() - .4) / .5, 0, 1)
out = {}
def put(k, m, a): out[k] = [m.vertices.astype('<f4'), np.asarray(m.vertex_normals).astype('<f4'), a.astype('<f4'), m.faces.astype('<u4')]; print(k, len(m.vertices), len(m.faces))
def cat(L):
    o = 0; V, F, a = [], [], []
    for m, q in L: V.append(m.vertices); F.append(m.faces + o); a.append(q); o += len(m.vertices)
    return trimesh.Trimesh(np.concatenate(V), np.concatenate(F), process=False), np.concatenate(a)
def tm(m): m = m.copy(); m.vertices = T(m.vertices); return m
# атрибут a4 = (жёсткость: 0 плечо, 1 предплечье, −1 мягкая ткань; зона нерва; большой палец; номер мышцы)
L = []
for n, r in [('Right humerus', 0), ('Right ulna', 1), ('Right radius', 1)] + [(f'Right {c}', 1) for c in 'capitate hamate lunate pisiform scaphoid trapezium trapezoid triquetral'.split()] + [(m, 1) for f in FN for m in ()]: m = sub(tm(get(n)), 2); L.append((m, np.c_[np.full(len(m.vertices), r), np.zeros((len(m.vertices), 3))]))
for f in FN:
    for m in B[f]: m = sub(tm(m), 2); a, th = terr(m.vertices); L.append((m, np.c_[np.ones(len(a)), a, th, np.zeros(len(a))]))
m, a = cat(L); put('bones', m, a)
def soft(k, names, n=1):
    L = []
    for i, q in enumerate(names): m = sub(tm(get(q)), n); L.append((m, np.c_[np.full(len(m.vertices), -1.), np.zeros((len(m.vertices), 2)), np.full(len(m.vertices), i)]))
    m, a = cat(L); put(k, m, a)
soft('upper', ['Long head of right biceps brachii', 'Short head of right biceps brachii', 'Right brachialis', 'Right coracobrachialis']); soft('triceps', ['Lateral head of right triceps brachii', 'Long head of right triceps brachii', 'Medial head of right triceps brachii', 'Right anconeus'])
soft('fcu', ['Humeral head of right flexor carpi ulnaris', 'Ulnar head of right flexor carpi ulnaris'])
soft('fore', ['Humeral head of right pronator teres', 'Ulnar head of right pronator teres', 'Right palmaris longus', 'Right flexor carpi radialis', 'Right flexor digitorum superficialis', 'Right flexor digitorum profundus', 'Right flexor pollicis longus', 'Right extensor carpi ulnaris', 'Right brachioradialis', 'Right extensor carpi radialis longus', 'Right extensor carpi radialis brevis', 'Right extensor digitorum', 'Right extensor digiti minimi', 'Right extensor pollicis longus', 'Right extensor pollicis brevis', 'Right abductor pollicis longus', 'Right supinator', 'Set of lumbricals of right hand', 'Set of dorsal interossei of right hand', 'Abductor digiti minimi of right hand', 'Right abductor pollicis brevis', 'Right opponens pollicis', 'Transverse head of right adductor pollicis', 'Oblique head of right adductor pollicis'])
soft('art', ['Right brachial artery', 'Right ulnar artery', 'Right radial artery', 'Right superior ulnar collateral artery', 'Right posterior ulnar recurrent artery'])
# --- нерв
pt = lambda f, i, k, s, p: J[f][i] * (1 - k) + J[f][min(i + 1, len(J[f]) - 1)] * k + hx * s - hy * p
body = [[-.020, 1.478, -.045], [-.060, 1.452, -.040], [-.100, 1.412, -.030], [-.132, 1.365, -.022]]
trunk = [[-.150, 1.325, -.018], [-.163, 1.27, -.021], [-.174, 1.22, -.026], [-.181, 1.185, -.032], [-.1835, 1.155, -.038], [-.1845, 1.136, -.0435], [-.1868, 1.121, -.0462], [-.1885, 1.108, -.0425], [-.1925, 1.093, -.034], [-.199, 1.065, -.020], [-.205, 1.03, -.007], [-.212, .985, .004], [-.222, .94, .012], [-.232, .900, .025], [-.239, .877, .0345]]
Bm = cat([(tm(get(n)), np.zeros(1)) for n in ('Right humerus', 'Right ulna')])[0]; tr = T(trunk); c, d, fi = trimesh.proximity.closest_point(Bm, tr); s = trimesh.proximity.signed_distance(Bm, tr); print('нерв–кость, мм', (s * -1000).round(1))
for i in range(len(tr)):
    if s[i] > -.0030 and i > 2: n = Bm.face_normals[fi[i]]; tr[i] = c[i] + n * .0030
for i, q in ((4, [.0195, .036, -.0150]), (5, [.0205, .0200, -.0142]), (6, [.0208, .0070, -.0128]), (7, [.0200, -.0060, -.0105])): tr[i] = q   # желобок сразу за надмыщелком
end = tr[-1]
br = {'l1': [pt('little', 0, .45, .000, .012), pt('little', 1, 0, .005, .009), pt('little', 1, .6, .0055, .006), pt('little', 2, .5, .005, .005), pt('little', 3, 0, .003, .004)], 'l2': [pt('ring', 0, .5, .009, .012), pt('little', 1, 0, -.006, .009), pt('little', 1, .6, -.0055, .006), pt('little', 2, .5, -.005, .005), pt('little', 3, 0, -.003, .004)], 'r': [pt('ring', 0, .5, .008, .012), pt('ring', 1, 0, .007, .009), pt('ring', 1, .6, .0065, .006), pt('ring', 2, .5, .0055, .005), pt('ring', 3, 0, .003, .004)]}
def curve(P, n): P = np.array(P); u = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; f = CubicSpline(u, P); return f(np.linspace(0, u[-1], n))
N = {'trunk': curve(tr, 220)}; N |= {k: curve([N['trunk'][-14], end] + v, 70) for k, v in br.items()}
for k in N: print(k, N[k][0].round(3), N[k][-1].round(3))
Lbody = np.vstack([body, trunk])
# --- кожа и рукав
S = weld(get('Skin')); V = T(S.vertices); YT = .086; fc = V[S.faces].mean(1)
shaft = np.array([T(head), [0, 0, 0], J['middle'][0] * .5, J['middle'][0], J['middle'][-1]]); D = seg(fc, shaft); Dth = seg(fc, J['thumb'])
S.vertices = V; S.update_faces((fc[:, 1] < YT) & (fc[:, 0] < .2)); S.remove_unreferenced_vertices(); cs = [c for c in S.split(only_watertight=False) if len(c.faces) > 800 and c.vertices[:, 0].max() < .10 and c.vertices[:, 1].min() > -.45]; rad_ = [np.median(seg(c.vertices, shaft)) for c in cs]; print('слои кожи', [(len(c.faces), round(r, 4)) for c, r in zip(cs, rad_)]); S = cs[int(np.argmax(rad_))]   # кожа в атласе двухслойная: берём наружную
S = sub(S, 3); trimesh.smoothing.filter_taubin(S, iterations=6)
import scipy.sparse as sp; e = S.edges_unique; n = len(S.vertices); G = sp.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)); G = (G + G.T).tocsr(); P_ = sp.diags(1 / np.asarray(G.sum(1)).ravel()) @ G
# кожа атласа стоит далеко от костей: у локтя подтягиваем её к костям, мышцам и нерву
und = cKDTree(np.vstack([out[k][0] for k in ('bones', 'upper', 'triceps', 'fcu', 'fore')] + [N['trunk']])); y0 = S.vertices[:, 1].copy(); f = np.interp(y0, [-.23, -.19, -.05, .05, YT], [0, .55, 1, 1, 1])
for it in range(16):
    d, ix = und.query(S.vertices, k=12); d = d.mean(1); q = und.data[ix].mean(1); mv = (q - S.vertices) / d[:, None] * ((d - .0065).clip(-.003, .012) * f * .30)[:, None]
    for _ in range(25): mv = .5 * mv + .5 * (P_ @ mv)
    S.vertices = S.vertices + mv; S = trimesh.Trimesh(S.vertices, S.faces, process=False)
    if it % 4 == 3:
        w = (f > .05)[:, None] * .5; S = trimesh.Trimesh(S.vertices * (1 - w) + (P_ @ S.vertices) * w, S.faces, process=False)
a, th = terr(S.vertices)
for _ in range(14): a = .5 * a + .5 * (P_ @ a); th = .5 * th + .5 * (P_ @ th)
dn = cKDTree(np.vstack(list(N.values()))).query(S.vertices)[0] * 1000; put('skin', S, np.c_[np.full(n, -1.), a, th, dn]); print('кожа над нервом у локтя, мм', cKDTree(S.vertices).query(N['trunk'][90:130:5])[0].round(4) * 1000, S.vertices.min(0).round(3), S.vertices.max(0).round(3))
# выше среза: кожа плеча и рукав — лофт по профилю мышц (в атласе плечо сросшееся с телом)
NA = 96; ang = np.linspace(-np.pi, np.pi, NA + 1)[:-1]; MU = np.vstack([out[k][0] for k in ('upper', 'triceps', 'bones')])
def ring(P, y1, h, pc, c=None):
    q = P[abs(P[:, 1] - y1) < h]; c = (q.min(0) + q.max(0)) / 2 if c is None else c; t = np.arctan2(q[:, 2] - c[2], q[:, 0] - c[0]); r = np.hypot(q[:, 2] - c[2], q[:, 0] - c[0]); rr = np.array([np.quantile(r[np.abs((t - a + np.pi) % (2 * np.pi) - np.pi) < .22], pc) if (np.abs((t - a + np.pi) % (2 * np.pi) - np.pi) < .22).any() else np.nan for a in ang])
    if np.isnan(rr).any(): k = ~np.isnan(rr); rr = np.interp(ang, np.r_[ang[k] - 2 * np.pi, ang[k], ang[k] + 2 * np.pi], np.r_[rr[k], rr[k], rr[k]])
    for _ in range(3): rr = np.convolve(np.r_[rr[-6:], rr, rr[:6]], np.ones(13) / 13, 'valid')
    return c, rr
def loft(y0, y1, n, off):
    C, Rr = [], []; ys = np.linspace(y0, y1, n); cs_, rs_ = ring(S.vertices, .073, .005, .5); cm, rm = ring(MU, .073, .010, .95)
    for y_ in ys:
        ce, re = ring(S.vertices, min(y_, .073), .005, .5)
        if y_ > .073: c2, r2 = ring(MU, min(y_, .20), .012, .95); re = r2 + (rs_ - rm) * np.exp(-(y_ - .073) / .04) + .0055 * (1 - np.exp(-(y_ - .073) / .04)); ce = c2 + (cs_ - cm) * np.exp(-(y_ - .073) / .04)
        C.append(ce); Rr.append(re)
    C, Rr = np.array(C), np.array(Rr)
    for _ in range(6): C[1:-1] = (C[:-2] + C[1:-1] * 2 + C[2:]) / 4; Rr[1:-1] = (Rr[:-2] + Rr[1:-1] * 2 + Rr[2:]) / 4
    rr = Rr + off(ang[None], ys[:, None]); rv = np.stack([C[:, [0]] + rr * np.cos(ang), np.repeat(ys[:, None], NA, 1), C[:, [2]] + rr * np.sin(ang)], -1); return rv, C
def tomesh(rv):
    k = len(rv); I = np.arange(k * NA).reshape(k, NA); a_, b_ = I[:-1], I[1:]; return trimesh.Trimesh(rv.reshape(-1, 3), np.concatenate([np.stack([a_, b_, np.roll(a_, -1, 1)], -1).reshape(-1, 3), np.stack([np.roll(a_, -1, 1), b_, np.roll(b_, -1, 1)], -1).reshape(-1, 3)]), process=False)
up = tomesh(loft(.074, .30, 62, lambda a, y: a * 0 - .0004)[0]); q = np.zeros((len(up.vertices), 4)); q[:, 0] = -1; q[:, 3] = 99; out['skin'][0] = np.vstack([out['skin'][0], up.vertices]).astype('<f4'); out['skin'][1] = np.vstack([out['skin'][1], up.vertex_normals]).astype('<f4'); out['skin'][2] = np.vstack([out['skin'][2], q]).astype('<f4'); out['skin'][3] = np.vstack([out['skin'][3], up.faces + n]).astype('<u4')
rv, C_ = loft(.066, .30, 82, lambda a, y: .006 + .0022 * np.sin(a * 3 + y * 55) + .0016 * np.sin(a * 5 - y * 90) + (y - .07) * .05); c = C_[0] * [1, 0, 1] + [0, .067, 0]; SL = tomesh(np.concatenate([(rv[:1] - c) * .93 + c, rv])); put('sleeve', SL, np.zeros((len(SL.vertices), 4)))
print('кожа', S.vertices.min(0).round(3), S.vertices.max(0).round(3), 'у локтя', S.vertices[abs(S.vertices[:, 1]) < .01].min(0).round(3), S.vertices[abs(S.vertices[:, 1]) < .01].max(0).round(3))
H, buf = {}, b''
for k, (p, nn, a, i) in out.items(): H[k] = dict(v=len(p), p=len(buf), n=len(buf) + p.nbytes, a=len(buf) + 2 * p.nbytes, i=len(buf) + 2 * p.nbytes + a.nbytes, c=int(i.size)); buf += p.tobytes() + nn.tobytes() + a.tobytes() + i.tobytes()
os.makedirs(R + '/models', exist_ok=True); open(R + '/models/elbow.bin', 'wb').write(buf)
json.dump(dict(mesh=H, nails=nails, nerve={k: v.round(5).tolist() for k, v in N.items()}, joints={k: v.round(5).tolist() for k, v in J.items()}, me=T(ME).tolist(), le=T(LE).tolist(), body=Lbody.tolist(), E=E.tolist(), Q=Q.tolist(), hand=dict(x=hx.tolist(), y=hy.tolist(), z=hz.tolist())), open(R + '/models/elbow.json', 'w')); print(len(buf) >> 20, 'MB')
