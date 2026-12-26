#!/usr/bin/env python3
"""Бас пен құлақ → models/ear.{bin,json}.
head-жүйе (м×10, басы [0,1.6,0]): тері, құлақ қалқаны, шаш, қас, ерін, бас сүйек (BodyParts3D, CC BY 4.0).
mid-жүйе (мм): +x сыртқа (құлақ тесігіне), +y жоғары, +z алға; дабыл жарғағы x≈0. Сүйекшелер, иірім, бұлшықет — SDF-пен өзіміз салған, анатомиялық өлшемде."""
import json, gzip, os, numpy as np, trimesh
from skimage.measure import marching_cubes
from scipy.spatial import cKDTree
R = os.path.dirname(os.path.abspath(__file__)) + '/..'; M = R + '/node_modules/@dagno/anatomy-model/model/'; A = json.load(open(M + 'atlas.json')); C = {}; H, buf = {}, b''
def get(name):
    p = next(p for p in A['parts'] if p['name'] == name); c = p['chunk']; C.setdefault(c, None); C[c] = C[c] or gzip.open(M + A['chunks'][c]['gzip']).read(); n = p['vertexCount']
    m = trimesh.Trimesh((np.frombuffer(C[c], '<f4', n * 3, p['positions']).reshape(-1, 3).astype(float) - [0, 1.6, 0]) * 10, np.frombuffer(C[c], '<u4', p['indexCount'], p['indices']).reshape(-1, 3), process=False)
    m.merge_vertices(merge_norm=True, merge_tex=True, digits_vertex=5); m.update_faces(m.nondegenerate_faces()); m.update_faces(m.unique_faces()); m.remove_unreferenced_vertices(); return m
def sub(m, k):
    try: v, f = trimesh.remesh.subdivide_loop(m.vertices, m.faces, k); return trimesh.Trimesh(v, f, process=False)
    except Exception:
        for _ in range(k): m = m.subdivide()
        trimesh.smoothing.filter_taubin(m, iterations=8); return m
def put(k, m, e=None):   # e: 2 қосымша атрибут
    global buf; v, n = m.vertices.astype('<f4'), m.vertex_normals.astype('<f4'); e = (np.zeros((len(v), 2)) if e is None else e).astype('<f4')
    H[k] = dict(v=len(v), p=len(buf), n=len(buf) + v.nbytes, e=len(buf) + 2 * v.nbytes, i=len(buf) + 2 * v.nbytes + e.nbytes, c=int(m.faces.size)); buf += v.tobytes() + n.tobytes() + e.tobytes() + m.faces.astype('<u4').tobytes(); print(k, len(m.faces), v.min(0).round(2), v.max(0).round(2))
# --- бас
S = get('Skin'); c = S.vertices[S.faces]; S.update_faces((c[:, :, 1].min(1) > -3.4) & (np.abs(c[:, :, 0]).max(1) < 2.7)); S.remove_unreferenced_vertices(); S = max(S.split(only_watertight=False), key=lambda m: len(m.faces)); S = sub(S, 2); trimesh.smoothing.filter_taubin(S, iterations=14)
lip = get('Lip'); hr = sub(get('Hair of head'), 1); q = lambda m, P: cKDTree(np.vstack([m.vertices, m.triangles_center])).query(P)[0]
put('skin', S, np.stack([q(lip, S.vertices), q(get('Eyebrow'), S.vertices)], 1)); E = sub(get('External ear'), 2); trimesh.smoothing.filter_taubin(E, iterations=5); put('ext', E); hb = trimesh.grouping.group_rows(hr.edges_sorted, require_count=1); hb = hr.vertices[np.unique(hr.edges_sorted[hb])]; put('hair', hr, np.stack([cKDTree(hb).query(hr.vertices)[0], np.zeros(len(hr.vertices))], 1))
L = [sub(get(n), 1) for n in ['Frontal bone', 'Left parietal bone', 'Right parietal bone', 'Left temporal bone', 'Right temporal bone', 'Occipital bone', 'Sphenoid bone', 'Left zygomatic bone', 'Right zygomatic bone', 'Left maxilla', 'Right maxilla', 'Left nasal bone', 'Right nasal bone']]; put('skull', trimesh.util.concatenate(L)); put('jaw', sub(get('Mandible'), 2))
put('teeth', trimesh.util.concatenate([get(p['name']) for p in A['parts'] if any(w in p['name'].lower() for w in ('incisor', 'molar', 'canine')) and p['vertexCount'] < 4000])) if any('incisor' in p['name'].lower() for p in A['parts']) else None
# --- ортаңғы құлақ (мм), SDF
def grid(lo, hi, h): g = [np.arange(a, b, h) for a, b in zip(lo, hi)]; return np.stack(np.meshgrid(*g, indexing='ij'), -1)
smin = lambda a, b, k: (lambda h: b * (1 - h) + a * h - k * h * (1 - h))(np.clip(.5 + .5 * (b - a) / k, 0, 1))
def cap(P, a, b, ra, rb): a, b = np.array(a, float), np.array(b, float); d = b - a; t = np.clip(((P - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(P - a - t[..., None] * d, axis=-1) - (ra + (rb - ra) * t)
def ell(P, c, r): r = np.array(r, float); k = np.linalg.norm((P - c) / r, axis=-1); return (k - 1) * r.min()
def wob(P, a, f): return a * (np.sin(P[..., 0] * f + 1.3 * P[..., 1]) * np.sin(P[..., 1] * f * 1.1 + 2) + np.sin(P[..., 2] * f * .9 + P[..., 0] * 1.7)) * .5
def mesh(lo, hi, h, f, it=6):
    P = grid(lo, hi, h); d = f(P); v, fc, _, _ = marching_cubes(d.astype('f4'), 0, spacing=(h,) * 3); m = trimesh.Trimesh(v + lo, fc[:, ::-1], process=False); trimesh.smoothing.filter_taubin(m, iterations=it)
    if m.volume < 0: m.invert()
    return m
def chain(P, pts, k=.35):   # [(нүкте, радиус)]
    d = None
    for (a, ra), (b, rb) in zip(pts, pts[1:]): c = cap(P, a, b, ra, rb); d = c if d is None else smin(d, c, k)
    return d
put('malleus', mesh((-4.5, -1.5, -2.5), (1.5, 10.2, 2.8), .09, lambda P: smin(smin(chain(P, [((-1.75, -.2, 0), .42), ((-1.35, 1.2, .05), .40), ((-.75, 3.0, .12), .52), ((-.75, 4.2, .15), .68), ((-1.35, 5.6, .15), .72), ((-1.6, 6.6, .1), 1.0)]), ell(P, (-1.65, 7.7, .1), (1.25, 1.65, 1.3)), .7), chain(P, [((-.75, 3.9, .15), .5), ((.15, 4.0, .1), .28)]), .4) + wob(P, .05, 3.1)))
put('incus', mesh((-5.8, .4, -8.2), (.6, 10, -.6), .09, lambda P: smin(smin(ell(P, (-1.75, 7.3, -2.45), (1.15, 1.7, 1.35)), chain(P, [((-1.8, 7.5, -3), 1.0), ((-1.9, 7.2, -4.8), .72), ((-2.0, 6.9, -6.6), .34)]), .8), chain(P, [((-1.8, 6.4, -2.9), .95), ((-2.1, 4.8, -3.1), .62), ((-2.6, 3.1, -3.0), .46), ((-3.2, 2.1, -2.8), .40), ((-3.95, 1.9, -2.7), .42)]), .6) + wob(P, .05, 2.9)))
def stap(P):
    arch = lambda s: chain(P, [((-4.75, 1.9, -2.7), .36), ((-5.3, 1.88, -2.7 + s * .75), .25), ((-6.2, 1.85, -2.7 + s * 1.22), .21), ((-7.35, 1.8, -2.7 + s * 1.3), .25)], .15); fp = ell(P, (-7.45, 1.8, -2.7), (.24, .78, 1.62)); return smin(smin(smin(ell(P, (-4.55, 1.9, -2.7), (.42, .5, .5)), arch(1), .15), arch(-1), .15), fp, .15) + wob(P, .02, 4)
put('stapes', mesh((-8.2, .6, -4.8), (-3.8, 3.2, -.6), .055, stap, 4))
# иірім (кохлея): 2,6 айналым, осі алға-сыртқа; жартылай шеңбер түтіктер
def tube_sdf(P, pts, r):
    pts = np.array(pts); T = cKDTree(pts); d, i = T.query(P.reshape(-1, 3), workers=2); return (d - np.asarray(r)[i]).reshape(P.shape[:-1])
u = np.linspace(0, 1, 900); th = 2.62 * 2 * np.pi * u; rr = 3.5 * (1 - u) ** .85 + .75; ax = np.array([.72, -.10, .69]); ax /= np.linalg.norm(ax); e1 = np.cross([0, 1, 0], ax); e1 /= np.linalg.norm(e1); e2 = np.cross(ax, e1); c0 = np.array([-12.2, .2, 3.0]); a0 = 2.6
co = c0 + (rr * np.cos(th + a0))[:, None] * e1 + (rr * np.sin(th + a0))[:, None] * e2 + (4.4 * u ** 1.05)[:, None] * ax; cr = 1.12 * (1 - u) + .55 * u
np.save('/tmp/claude-0/coch.npy', co) if os.path.isdir('/tmp/claude-0') else None
ve = np.array([-10.2, 2.4, -2.7])
def loop(c, n, r, a=0): n = np.array(n, float); n /= np.linalg.norm(n); p = np.cross(n, [.3, .8, .5]); p /= np.linalg.norm(p); q_ = np.cross(n, p); t = np.linspace(0, 2 * np.pi, 260); return np.array(c) + r * (np.cos(t)[:, None] * p + np.sin(t)[:, None] * q_)
def laby(P):
    d = tube_sdf(P, co, cr); d = smin(d, ell(P, ve, (2.2, 2.0, 2.8)), .5); d = smin(d, cap(P, co[0], ve, 1.1, 1.3), .5)
    for c, n, r in (((-10.8, 6.4, -4.2), (.62, .1, .75), 3.3), ((-12.2, 5.0, -7.2), (.70, .05, -.72), 3.2), ((-9.0, 3.6, -6.0), (.05, 1, .15), 2.9)): d = smin(d, tube_sdf(P, loop(c, n, r), np.full(260, .52)), .35)
    return d + wob(P, .04, 2.2)
put('laby', mesh((-20, -7, -14), (-4, 12.5, 11), .17, laby))
# tensor tympani: етті бөлігі ~20 мм, сіңірі cochleariform өсіндіден бұрылып, балғаның мойнына
B = [(-13.5, .2, 24), (-11.6, 1.0, 19.5), (-9.4, 2.1, 13), (-7.6, 3.1, 6.6), (-6.5, 3.75, 2.4), (-5.9, 3.9, .7)]; from scipy.interpolate import CubicSpline
s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(B, axis=0), axis=1))]; w = np.linspace(0, 1, 400); ct = CubicSpline(s, B)(w * s[-1]); prof = lambda w: .30 + 1.32 * np.sin(np.pi * np.clip(w * .93 + .035, 0, 1)) ** .62 * (1 - .25 * w); print('TT ұзындығы мм', round(s[-1], 1))
def swept(ct, rad, k=48, flat=.78):
    T = np.gradient(ct, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; n = np.cross(T, [0, 1, 0]); n /= np.linalg.norm(n, axis=1)[:, None]; b = np.cross(n, T); a = np.linspace(0, 2 * np.pi, k, endpoint=False); V = ct[:, None] + rad[:, None, None] * (np.cos(a)[None, :, None] * n[:, None] + flat * np.sin(a)[None, :, None] * b[:, None]); N = len(ct); i, j = np.meshgrid(np.arange(N - 1), np.arange(k), indexing='ij'); j2 = (j + 1) % k; q0, q1, q2, q3 = i * k + j, i * k + j2, (i + 1) * k + j, (i + 1) * k + j2
    m = trimesh.Trimesh(V.reshape(-1, 3), np.concatenate([np.stack([q0, q1, q2], -1).reshape(-1, 3), np.stack([q1, q3, q2], -1).reshape(-1, 3)]), process=False); return m, np.stack([np.repeat(np.linspace(0, 1, N), k), np.tile(a, N)], 1)
put('ttm', *swept(ct, prof(w)))
C2 = CubicSpline([0, 1, 2, 3], [(-5.9, 3.9, .7), (-5.0, 4.0, .2), (-2.8, 3.95, .12), (-.95, 3.9, .15)])(np.linspace(0, 3, 90)); put('ttt', *swept(C2, .34 + .10 * np.abs(np.linspace(-1, 1, 90)) ** 3, 24, .8))
C3 = CubicSpline([0, 1, 2, 3], [(-4.9, .2, -12), (-5.0, .9, -8.5), (-4.9, 1.7, -5.2), (-4.65, 1.9, -3.1)])(np.linspace(0, 3, 160)); w3 = np.linspace(0, 1, 160); put('stm', *swept(C3, .16 + .75 * np.sin(np.pi * np.clip(w3 * 1.45, 0, 1)) ** .8, 28))
open(R + '/models/ear.bin', 'wb').write(buf); json.dump(H, open(R + '/models/ear.json', 'w')); print(len(buf) >> 20, 'MB')
