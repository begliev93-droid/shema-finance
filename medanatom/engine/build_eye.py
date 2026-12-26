#!/usr/bin/env python3
"""Оң көздің бұлшықеттері, жас безі (BodyParts3D, CC BY 4.0) → models/eye.{bin,json}. Бірлік см, бас нүкте — көз ортасы, +z алға, +x мұрынға қарай. Көз алмасының өзі eye.js ішінде процедуралық."""
import json, gzip, os, numpy as np, trimesh
R = os.path.dirname(os.path.abspath(__file__)) + '/..'; M = R + '/node_modules/@dagno/anatomy-model/model/'; A = json.load(open(M + 'atlas.json')); C = {}; c0 = np.array([-.0306, 1.5962, .0505])
def get(i):
    p = next(p for p in A['parts'] if p['id'] == i); c = p['chunk']; C.setdefault(c, None); C[c] = C[c] or gzip.open(M + A['chunks'][c]['gzip']).read(); n = p['vertexCount']
    m = trimesh.Trimesh((np.frombuffer(C[c], '<f4', n * 3, p['positions']).reshape(-1, 3).astype(float) - c0) * 100, np.frombuffer(C[c], '<u4', p['indexCount'], p['indices']).reshape(-1, 3), process=False)
    m.merge_vertices(merge_norm=True, merge_tex=True, digits_vertex=4); m.update_faces(m.nondegenerate_faces()); m.update_faces(m.unique_faces()); m.remove_unreferenced_vertices()
    try: v, f = trimesh.remesh.subdivide_loop(m.vertices, m.faces, 2); return trimesh.Trimesh(v, f, process=False)
    except Exception:
        for _ in range(2): m = m.subdivide()
        trimesh.smoothing.filter_taubin(m, iterations=10); return m
S = dict(lateral='FJ1355', medial='FJ1359', inferior='FJ1346', superior='FJ1374', supob='FJ1373', infob='FJ1345'); H, buf = {}, b''
for k, i in S.items():
    m = get(i); P = m.vertices; q = P - P.mean(0); d = np.linalg.svd(q, full_matrices=False)[2][0]; d *= np.sign(d[2]) or 1; s = q @ d; s = (s - s.min()) / np.ptp(s)   # талшық бойы: 0 артқы, 1 алдыңғы (сіңір)
    r = np.linalg.norm(P, axis=1); t = np.clip((s - .62) / .33, 0, 1); t = t * t * (3 - 2 * t); r2 = np.where(r < 1.6, 1.203 + (r - 1.203) * (1 - .97 * t) , r); P *= (r2 / r)[:, None]; r = r2; bad = r < 1.203; P[bad] *= (1.203 / r[bad])[:, None]
    m = trimesh.Trimesh(P, m.faces, process=False); n = m.vertex_normals.astype('<f4'); H[k] = dict(p=len(buf), v=len(P), n=len(buf) + P.size * 4, s=len(buf) + P.size * 8, i=len(buf) + P.size * 8 + len(P) * 4, c=int(m.faces.size), d=d.tolist())
    buf += P.astype('<f4').tobytes() + n.tobytes() + s.astype('<f4').tobytes() + m.faces.astype('<u4').tobytes(); print(k, len(m.faces), P.min(0).round(2), P.max(0).round(2), d.round(2))
open(R + '/models/eye.bin', 'wb').write(buf); json.dump(H, open(R + '/models/eye.json', 'w')); print(len(buf) >> 10, 'KB')
