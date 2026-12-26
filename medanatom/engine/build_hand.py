#!/usr/bin/env python3
"""Оң қол (BodyParts3D, CC BY 4.0) → models/hand.{bin,json}: тері, сүйек, жазғыш сіңірлер + саусақ буындары (hand.js топсалы риг).
Жүйе: басы — 3-саусақтың MCP буыны, −z — саусақ бағыты, y — қол сырты, x — бас бармаққа қарай(-)."""
import json, gzip, re, os, sys, numpy as np, trimesh
from scipy.spatial import cKDTree
from scipy import sparse
from scipy.sparse.csgraph import connected_components
R = os.path.dirname(os.path.abspath(__file__)) + '/..'; M = R + '/node_modules/@dagno/anatomy-model/model/'
PALM = 'palm' in sys.argv   # palm: алақан жағы, бүгуші сіңірлер бөлек → models/palm.{bin,json}
A = json.load(open(M + 'atlas.json')); C = {}
def get(name, sysn=None):
    p = next(p for p in A['parts'] if p['name'] == name)
    c = p['chunk']; C.setdefault(c, None); C[c] = C[c] or gzip.open(M + A['chunks'][c]['gzip']).read(); b, n = C[c], p['vertexCount']
    return trimesh.Trimesh(np.frombuffer(b, '<f4', n * 3, p['positions']).reshape(-1, 3).astype(float), np.frombuffer(b, '<u4', p['indexCount'], p['indices']).reshape(-1, 3), process=False)
def weld(m):
    m = m.copy(); m.merge_vertices(merge_norm=True, merge_tex=True, digits_vertex=6); m.update_faces(m.nondegenerate_faces()); m.update_faces(m.unique_faces()); m.remove_unreferenced_vertices(); return m
def sub(m, k):
    m = weld(m)
    try:
        v, f = trimesh.remesh.subdivide_loop(m.vertices, m.faces, k); return trimesh.Trimesh(v, f, process=False)
    except Exception:
        for _ in range(k): m = m.subdivide()
        trimesh.smoothing.filter_taubin(m, iterations=8); return m
F = ['thumb', 'index', 'middle', 'ring', 'little']; ORD = ['first', 'second', 'third', 'fourth', 'fifth']
B = {f: [get(f'Right {o} metacarpal bone')] + [get(f'{s} phalanx of right {f}' + ('' if f == 'thumb' else ' finger')) for s in (['Proximal', 'Distal'] if f == 'thumb' else ['Proximal', 'Middle', 'Distal'])] for f, o in zip(F, ORD)}
wrist = get('Right capitate').vertices.mean(0)
def ends(m, near):   # сүйектің екі ұшының ортасы (near-ге жақыны бірінші)
    P = np.asarray(m.sample(4000, seed=1)); c = P.mean(0); d = np.linalg.svd(P - c, full_matrices=False)[2][0]; s = (P - c) @ d; a, b = P[s < np.quantile(s, .07)].mean(0), P[s > np.quantile(s, .93)].mean(0)
    return (a, b) if np.linalg.norm(a - near) < np.linalg.norm(b - near) else (b, a)
J = {}
for f in F:
    near = wrist; E = []
    for m in B[f]: a, b = ends(m, near); E.append((a, b)); near = b
    J[f] = dict(base=E[0][0], j=[(E[i][1] * .62 + E[i + 1][0] * .38) for i in range(len(E) - 1)], tip=E[-1][1])
j3 = J['middle']['j'][0]; z = j3 - J['middle']['base']; z /= np.linalg.norm(z); x = J['little']['j'][0] - J['index']['j'][0]; x -= z * (x @ z); x /= np.linalg.norm(x); y = np.cross(z, x)
if y @ (np.array([0, 0, -1.])) < 0: print('ось аударылды'); y = -y
Q = np.stack([x, y, -z]); T = lambda P: (np.asarray(P) - j3) @ Q.T; print('det', np.linalg.det(Q))
rig = {}
for f in F:
    js = [T(p) for p in J[f]['j']]; tip = T(J[f]['tip']); base = T(J[f]['base'])
    if f == 'thumb': js = [base] + js
    pts = js + [tip]; prox = base if f != 'thumb' else T(wrist); seg = [js[0] - prox] + [b - a for a, b in zip(pts, pts[1:])]; seg = [s / np.linalg.norm(s) for s in seg]
    ax = sum(np.cross(a, b) for a, b in zip(seg, seg[1:])); 
    d = (seg[1] if f != 'thumb' else tip - js[0]) * [1, 0, 1]; d /= np.linalg.norm(d); ax = np.cross([0, 1, 0], d)   # оң айналу = бүгу (төмен)
    ax = np.asarray(ax) / np.linalg.norm(ax)
    rig[f] = dict(base=prox.tolist(), j=[p.tolist() for p in js], tip=tip.tolist(), axis=ax.tolist(), dir=[((a + b) / np.linalg.norm(a + b)).tolist() for a, b in zip(seg, seg[1:])], pitch=[float(np.degrees(np.arctan2(-s[1], np.hypot(s[0], s[2])))) for s in seg])
    print(f, 'буын', np.round(js, 4).tolist(), 'еңіс°', np.round(rig[f]['pitch'], 0), 'ось', np.round(ax, 2))
out = {}
def fld(m):  # u: 5 саусаққа тиесілік
    V = m.vertices; D = []
    for f in F:
        r = rig[f]; pts = np.array([r['base']] + r['j'] + [r['tip']]); d = np.full(len(V), 9.)
        for a, b in zip(pts, pts[1:]): t = np.clip(((V - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1); d = np.minimum(d, np.linalg.norm(V - a - t[:, None] * (b - a), axis=1))
        D.append(d)
    D = np.array(D); D[0][(V[:, 2] > .066) | ((V[:, 0] > .004) & (V[:, 2] > .02))] = 8; return np.argmin(D, 0), D
def put(k, m, u, rigid=None):
    n = m.vertex_normals; out[k] = [m.vertices.astype('<f4'), n.astype('<f4'), u.astype('<f4'), (np.full(len(u), -1.) if rigid is None else rigid).astype('<f4'), m.faces.astype('<u4')]
one = lambda i, n: np.eye(5)[np.full(n, i)]
def cat(L): o = 0; r = [[], [], [], []];\
    [(r[0].append(m.vertices), r[1].append(m.faces + sum(len(a) for a in r[0][:-1])), r[2].append(u), r[3].append(k)) for m, u, k in L]; return trimesh.Trimesh(np.concatenate(r[0]), np.concatenate(r[1]), process=False), np.concatenate(r[2]), np.concatenate(r[3])
def tm(m): m = m.copy(); m.vertices = T(m.vertices); return m
# --- сүйектер (қатты)
L = []
for i, f in enumerate(F):
    for k, m in enumerate(B[f]): s = sub(tm(m), 2); L.append((s, one(i, len(s.vertices)), np.full(len(s.vertices), float(k + (f == 'thumb')))))
for nme in 'capitate hamate lunate pisiform scaphoid trapezium trapezoid triquetral radius ulna'.split(): s = sub(tm(get('Right ' + nme)), 2); L.append((s, one(2, len(s.vertices)), np.zeros(len(s.vertices))))
m, u, k = cat(L); put('bones', m, u, k)
# --- жазғыш сіңірлер/бұлшықеттер
def soft(k, names, n=2, f=None):
    L = []
    for q in names: s = sub(tm(get(q)), n); a = fld(s)[0] if f is None else np.full(len(s.vertices), 0 if 'pollicis' in q else f); L.append((s, np.eye(5)[a], np.full(len(a), -1.)))
    m, u, r = cat(L); put(k, m, u, r); print(k, len(m.faces), 'шек', m.vertices.min(0).round(3), m.vertices.max(0).round(3))
if not PALM:
    soft('edc', ['Right extensor digitorum']); soft('ei', ['Right extensor indicis']); soft('edm', ['Right extensor digiti minimi'])
    soft('others', ['Right extensor pollicis longus', 'Right extensor pollicis brevis', 'Right abductor pollicis longus', 'Right extensor carpi ulnaris', 'Right extensor carpi radialis longus', 'Right extensor carpi radialis brevis', 'Right brachioradialis', 'Right anconeus'], 1)
    soft('deep', ['Set of dorsal interossei of right hand', 'Set of lumbricals of right hand', 'Right flexor digitorum profundus', 'Right flexor digitorum superficialis', 'Humeral head of right flexor carpi ulnaris', 'Ulnar head of right flexor carpi ulnaris', 'Right flexor carpi radialis', 'Right palmaris longus', 'Abductor digiti minimi of right hand', 'Right abductor pollicis brevis', 'Right opponens pollicis', 'Transverse head of right adductor pollicis', 'Oblique head of right adductor pollicis', 'Right supinator', 'Right pronator quadratus', 'Right flexor pollicis longus'], 1)
    soft('veins', ['Dorsal venous network of right hand'], 1)
else:
    soft('pl', ['Right palmaris longus'], 2, 2); soft('ret', ['Flexor retinaculum of right wrist'], 2, 2); soft('fcr', ['Right flexor carpi radialis'], 2, 2); soft('fcu', ['Humeral head of right flexor carpi ulnaris', 'Ulnar head of right flexor carpi ulnaris'], 1, 2)
    soft('fds', ['Right flexor digitorum superficialis', 'Right flexor digitorum profundus']); soft('fpl', ['Right flexor pollicis longus'], 1, 0)
    soft('edc', ['Right extensor digitorum', 'Right extensor indicis', 'Right extensor digiti minimi'], 1)
    soft('others', ['Right extensor pollicis longus', 'Right extensor pollicis brevis', 'Right abductor pollicis longus', 'Right extensor carpi ulnaris', 'Right extensor carpi radialis longus', 'Right extensor carpi radialis brevis', 'Right brachioradialis', 'Right anconeus', 'Humeral head of right pronator teres', 'Ulnar head of right pronator teres', 'Right supinator'], 1, 2)
    soft('deep', ['Set of dorsal interossei of right hand', 'Set of lumbricals of right hand', 'Right pronator quadratus']); soft('thenar', ['Right abductor pollicis brevis', 'Right opponens pollicis', 'Transverse head of right adductor pollicis', 'Oblique head of right adductor pollicis', 'Abductor digiti minimi of right hand'], 1)
    soft('art', ['Right ulnar artery', 'Right radial artery'], 1, 2); s = sub(tm(get('Right humerus')), 1); put('hum', s, one(2, len(s.vertices)), np.zeros(len(s.vertices))); print('hum', s.vertices.min(0).round(3), s.vertices.max(0).round(3))
# --- тері
S = weld(tm(get('Skin'))); c = S.triangles_center; w0 = get('Skin').vertices; Vw = S.vertices @ Q + j3; fc = Vw[S.faces].mean(1); S.update_faces((fc[:, 0] < -.165) & (fc[:, 1] < 1.16) & (fc[:, 1] > .70)); S.remove_unreferenced_vertices(); S = max(S.split(only_watertight=False), key=lambda m: len(m.faces)); S = sub(S, 2); trimesh.smoothing.filter_taubin(S, iterations=6)
a, D = fld(S); V = S.vertices; e = S.edges_unique; n = len(V); G = sparse.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)); G = (G + G.T).tocsr()
fix = np.zeros(n, bool)
for i, f in enumerate(F):
    r = rig[f]; j0, j1 = np.array(r['j'][0 if f != 'thumb' else 1]), np.array(r['j'][1 if f != 'thumb' else 2]); d = (j1 - j0); s = ((V - j0) @ d) / (d @ d); fix |= (a == i) & (s > (.62 if f != 'thumb' else .75))
sub_ = G[fix][:, fix]; nc, lab = connected_components(sub_); ix = np.where(fix)[0]
for q in range(nc):
    h = ix[lab == q]; v, ct = np.unique(a[h], return_counts=True); a[h] = v[ct.argmax()]
    if len(h) > 200: print('саусақ терісі', F[v[ct.argmax()]], len(h), dict(zip([F[t] for t in v], ct.tolist())))
u = np.eye(5)[a]; W = sparse.diags(1 / np.asarray(G.sum(1)).ravel()) @ G; u0 = u.copy()
for _ in range(260): u = .5 * u + .5 * (W @ u); u[fix] = u0[fix]
put('skin', S, u / u.sum(1, keepdims=True)); print('тері', n, len(S.faces), V.min(0).round(3), V.max(0).round(3))
if not PALM:
    # тері асты рельеф: вена мен сіңірге дейінгі қашықтық (мм)
    vt = tm(get('Dorsal venous network of right hand')).subdivide().subdivide().vertices; tt = np.concatenate([out[k][0] for k in ('edc', 'ei', 'edm')]); tt = tt[tt[:, 2] < .09]
    ext = {'skin': np.stack([cKDTree(vt).query(V)[0], cKDTree(tt).query(V)[0]], 1).astype('<f4') * 1000}
    # сіңір арасындағы жолақтар (juncturae tendinum): EDC-тің орта сызықтары
    E, Ue = out['edc'][0], out['edc'][2].argmax(1); line = {}
    for i in (1, 2, 3, 4):
        q = []
        for z0 in np.arange(.002, .050, .003):
            h = E[(Ue == i) & (abs(E[:, 2] - z0) < .003)]
            if len(h): q.append([float(np.median(h[:, 0])), float(np.quantile(h[:, 1], .8)), float(z0)])
        line[i] = q; print('сіңір', F[i], np.round(q[::3], 3).tolist())
else:   # сіңірдің орта сызығы: теріден бүйірлік қашықтық (мм, таңбалы) — hand.js тері бетін көтереді
    line = {}; col = []
    for k in ('pl', 'fcr'):
        P = out[k][0]; q = []
        for z0 in np.arange(P[:, 2].min() + .002, P[:, 2].max(), .004):
            h = P[abs(P[:, 2] - z0) < .004]
            if len(h): q.append([float(z0), float(np.median(h[:, 0])), float(np.median(h[:, 1])), float(np.ptp(h[:, 0]))])
        line[k] = q; q = np.array(q); print(k, np.round(q[::3], 4).tolist()); col.append((V[:, 0] - np.interp(V[:, 2], q[:, 0], q[:, 1])) * 1000)
    ext = {'skin': np.stack(col, 1).astype('<f4')}; print('білезік', T(wrist).round(4))
H, buf = {}, b''
for k, (p, nn, u, r, i) in out.items():
    q = np.concatenate([u, r[:, None]], 1).astype('<f4'); H[k] = dict(v=len(p), p=len(buf), n=len(buf) + p.nbytes, u=len(buf) + 2 * p.nbytes, i=len(buf) + 2 * p.nbytes + q.nbytes, c=int(i.size)); buf += p.tobytes() + nn.tobytes() + q.tobytes() + i.tobytes()
    if k in ext: H[k]['e'] = len(buf); buf += ext[k].tobytes()
open(R + f'/models/{"palm" if PALM else "hand"}.bin', 'wb').write(buf); json.dump(dict(mesh=H, rig=[rig[f] for f in F], line=line), open(R + f'/models/{"palm" if PALM else "hand"}.json', 'w')); print({k: v['c'] // 3 for k, v in H.items()}, len(buf) >> 20, 'MB')
