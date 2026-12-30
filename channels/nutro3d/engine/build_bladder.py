#!/usr/bin/env python3
"""Таз, почки, надпочечники, толстая кишка с координатой хода, лобная кора, миндалины, мост (BodyParts3D, CC BY 4.0) → models/bladder.{bin,json}.
Единица — см, начало — пол под ногами (y вверх), +z вперёд, +x к левому боку. Мочевой пузырь в разрезе процедурный: engine/bladder.js."""
import json, gzip, os, re, numpy as np, trimesh
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
R = os.path.dirname(os.path.abspath(__file__)) + '/..'; M = R + '/node_modules/@dagno/anatomy-model/model/'; A = json.load(open(M + 'atlas.json')); C = {}
def geo(p):
    c = p['chunk']; C[c] = C.get(c) or gzip.open(M + A['chunks'][c]['gzip']).read(); n = p['vertexCount']
    m = trimesh.Trimesh(np.frombuffer(C[c], '<f4', n * 3, p['positions']).reshape(-1, 3).astype(float) * 100, np.frombuffer(C[c], '<u4', p['indexCount'], p['indices']).reshape(-1, 3), process=False)
    m.merge_vertices(merge_norm=True, merge_tex=True, digits_vertex=4); m.update_faces(m.nondegenerate_faces()); m.remove_unreferenced_vertices(); return m
def cat(rx, sb=1, one=False):
    V, F, o, seen = [], [], 0, set()
    for p in A['parts']:
        if not re.search(rx, p['name']) or (one and p['name'] in seen): continue
        seen.add(p['name']); m = geo(p)
        try: v, f = trimesh.remesh.subdivide_loop(m.vertices, m.faces, sb) if sb else (m.vertices, m.faces)
        except Exception: v, f = m.vertices, m.faces
        V.append(v); F.append(f + o); o += len(v)
    return trimesh.Trimesh(np.concatenate(V), np.concatenate(F), process=False)
H, buf = {}, b''
def add(k, m, **at):
    global buf; H[k] = {'v': len(m.vertices), 'c': int(m.faces.size)}
    for n, x in dict(position=m.vertices, normal=m.vertex_normals, **at).items(): x = np.asarray(x, '<f4'); H[k][n] = [len(buf), x.shape[1] if x.ndim > 1 else 1]; buf += x.tobytes()
    H[k]['i'] = len(buf); buf += np.asarray(m.faces, '<u4').tobytes(); print(k, len(m.vertices), m.vertices.min(0).round(1), m.vertices.max(0).round(1))
add('bladder', cat('^Urinary bladder$', 3)); add('kidney', cat('^(Left|Right) kidney$', 2)); add('ureter', cat('ureter$', 1)); add('adrenal', cat('^(Left|Right) adrenal gland$', 1))
add('pelvis', cat('^(Left|Right) hip bone$|^Sacrum$', 1)); add('spine', cat('(lumbar|thoracic|cervical) vertebra$|^Atlas$|^Axis$', 0)); add('ribs', cat(r' rib$|^Body of sternum$|^Manubrium', 1))
# толстая кишка: u — путь от слепой кишки к выходу, 0..1; ax — ближайшая точка оси
V, F, U, o, base, end = [], [], [], 0, 0., np.array([-9, 95, 2.])
for n in ('Ascending colon', 'Transverse colon', 'Descending colon', 'Rectum'):
    m = geo(next(p for p in A['parts'] if p['name'] == n)); v, f = trimesh.remesh.subdivide_loop(m.vertices, m.faces, 1); e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); w = np.linalg.norm(v[e[:, 0]] - v[e[:, 1]], axis=1); g = coo_matrix((w, (e[:, 0], e[:, 1])), (len(v),) * 2)
    d = dijkstra(g, directed=False, indices=np.argsort(np.linalg.norm(v - end, axis=1))[:25]).min(0); d = np.where(np.isfinite(d), d, np.nanmax(d[np.isfinite(d)])); far = d > d.max() - 1.2; end = v[far].mean(0); V.append(v); F.append(f + o); U.append(base + d); o += len(v); base += d.max(); print(n, round(d.max(), 1), end.round(1))
m = trimesh.Trimesh(np.concatenate(V), np.concatenate(F), process=False); U = np.concatenate(U); ax = np.zeros_like(m.vertices); b = np.round(U / 1.2).astype(int)
cen = np.array([m.vertices[np.abs(U - i * 1.2) < 1.8].mean(0) if (np.abs(U - i * 1.2) < 1.8).any() else [0, 0, 0] for i in range(b.max() + 2)]); x = U / 1.2; i = np.floor(x).astype(int); k = (x - i)[:, None]; ax = cen[i] * (1 - k) + cen[i + 1] * k
add('colon', m, u=U / U.max(), ax=ax); H['axis'] = cen[:b.max() + 1].round(2).tolist()
add('gut', cat('(jejunum|ileum)$', 1)); add('amyg', cat('amygdala$', 2)); add('pons', cat('^Pons$', 1)); add('stem', cat('^(Midbrain|Medulla oblongata|Peduncle of midbrain)$', 1)); add('cereb', cat('^Cerebellum$', 1))
add('cortex', cat('(gyrus|lobule|cuneus|[Pp]recuneus|gyri|occipital lobe)$|^White matter of (left|right) cerebral', 0)); add('heart', cat('^Wall of |^Cavity of right', 1, True)); add('skull', cat('^(Frontal bone|Occipital bone|(Left|Right) (parietal|temporal|zygomatic) bone|(Left|Right) maxilla|Mandible|Sphenoid bone)$', 0))
q = cat('^Skin$', 0); q.update_faces((q.vertices[q.faces][:, :, 1] > 88).all(1)); q.remove_unreferenced_vertices(); add('skin', q)
open(R + '/models/bladder.bin', 'wb').write(buf); json.dump(H, open(R + '/models/bladder.json', 'w')); print(len(buf) / 1e6, 'МБ')
