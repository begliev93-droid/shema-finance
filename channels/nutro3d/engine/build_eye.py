#!/usr/bin/env python3
"""Слёзный аппарат, глазодвигательные мышцы и зрительный нерв правого глаза (BodyParts3D, CC BY 4.0) → models/eye.{bin,json}.
Единица — см, начало — центр глаза, +z вперёд, +x к носу. Сам глаз, веки и ресницы процедурные: engine/eye.js."""
import json, gzip, os, numpy as np, trimesh
R = os.path.dirname(os.path.abspath(__file__)) + '/..'; M = R + '/node_modules/@dagno/anatomy-model/model/'; A = json.load(open(M + 'atlas.json')); C = {}
def get(name):
    p = max((p for p in A['parts'] if p['name'] == name), key=lambda p: p['vertexCount']); c = p['chunk']; C[c] = C.get(c) or gzip.open(M + A['chunks'][c]['gzip']).read(); n = p['vertexCount']
    m = trimesh.Trimesh(np.frombuffer(C[c], '<f4', n * 3, p['positions']).reshape(-1, 3).astype(float), np.frombuffer(C[c], '<u4', p['indexCount'], p['indices']).reshape(-1, 3), process=False)
    m.merge_vertices(merge_norm=True, merge_tex=True, digits_vertex=6); m.update_faces(m.nondegenerate_faces()); m.update_faces(m.unique_faces()); m.remove_unreferenced_vertices(); return m
co = get('Right cornea').vertices; co = co[co[:, 0] < 0]; ctr = np.r_[(co[:, :2].max(0) + co[:, :2].min(0)) / 2, .0515]; print('центр', ctr)
S = {'gland': ['Right lacrimal gland'], 'duct': ['Right lacrimal canaliculus', 'Right lacrimal sac', 'Right nasolacrimal duct'], 'mus': ['Right lateral rectus', 'Right medial rectus', 'Right superior rectus', 'Right inferior rectus'], 'nerve': ['Right optic nerve']}
H, b = {}, b''
for k, names in S.items():
    V, F, o = [], [], 0
    for q in names:
        m = get(q)
        try: v, f = trimesh.remesh.subdivide_loop(m.vertices, m.faces, 2)
        except Exception: m = m.subdivide().subdivide(); trimesh.smoothing.filter_taubin(m, iterations=8); v, f = m.vertices, m.faces
        V.append((v - ctr) * 100); F.append(f + o); o += len(v)
    m = trimesh.Trimesh(np.concatenate(V), np.concatenate(F), process=False); p = m.vertices.astype('<f4'); n = np.asarray(m.vertex_normals).astype('<f4'); i = m.faces.astype('<u4')
    H[k] = dict(v=len(p), p=len(b), n=len(b) + p.nbytes, i=len(b) + 2 * p.nbytes, c=int(i.size)); b += p.tobytes() + n.tobytes() + i.tobytes(); print(k, len(p), p.min(0).round(2), p.max(0).round(2))
os.makedirs(R + '/models', exist_ok=True); open(R + '/models/eye.bin', 'wb').write(b); json.dump(H, open(R + '/models/eye.json', 'w'))
