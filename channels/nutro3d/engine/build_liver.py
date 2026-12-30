#!/usr/bin/env python3
"""Печень: сегменты BodyParts3D (CC BY 4.0) склеены в один объём, разрезаны на правую долю и остаток; остаток и трансплантат имеют второе положение (выросли).
→ models/liver.{bin,json}. Единица — см, начало — ворота печени, +z вперёд, +x к левому боку. pos2/nrm2 — после роста, cf — близость к срезу."""
import json, gzip, os, numpy as np, trimesh
from scipy import ndimage as nd
from skimage.measure import marching_cubes
R = os.path.dirname(os.path.abspath(__file__)) + '/..'; M = R + '/node_modules/@dagno/anatomy-model/model/'; A = json.load(open(M + 'atlas.json')); C = {}
O = np.array([-2., 119., 4.5])
def geo(p):
    c = p['chunk']; C[c] = C.get(c) or gzip.open(M + A['chunks'][c]['gzip']).read(); n = p['vertexCount']
    m = trimesh.Trimesh(np.frombuffer(C[c], '<f4', n * 3, p['positions']).reshape(-1, 3).astype(float) * 100 - O, np.frombuffer(C[c], '<u4', p['indexCount'], p['indices']).reshape(-1, 3), process=False)
    m.merge_vertices(merge_norm=True, merge_tex=True, digits_vertex=5); m.update_faces(m.nondegenerate_faces()); m.remove_unreferenced_vertices(); return m
P = lambda f: [geo(p) for p in A['parts'] if f(p['name'])]
# --- объём
h = .16; lo = np.array([-13.5, -11., -13.]); sh = (np.array([26., 20., 21.]) / h).astype(int); vol = np.zeros(sh, bool)
for m in P(lambda n: n.startswith('Hepatovenous segment') or n == 'Caudate lobe of liver'):
    v = m.vertices; f = m.faces; e = 14; a, b, c = v[f[:, 0]], v[f[:, 1]], v[f[:, 2]]
    for i in range(e + 1):
        for j in range(e + 1 - i): u, w = i / e, j / e; q = np.round((a * (1 - u - w) + b * u + c * w - lo) / h).astype(int); vol[tuple(q.T)] = True
vol = nd.binary_closing(vol, iterations=5); vol = nd.binary_fill_holes(vol); 
for ax in range(3): vol = np.stack([nd.binary_fill_holes(s) for s in np.moveaxis(vol, ax, 0)]).transpose(np.argsort([ax] + [i for i in range(3) if i != ax]))
vol = nd.binary_opening(vol, iterations=2); lb, n = nd.label(vol); vol = lb == 1 + np.argmax(nd.sum(vol, lb, range(1, n + 1)))
sd = nd.distance_transform_edt(~vol) - nd.distance_transform_edt(vol); sd = nd.gaussian_filter(sd, 2.0) * h
g = np.stack(np.meshgrid(*[lo[i] + h * np.arange(sh[i]) for i in range(3)], indexing='ij'), -1)
nc = np.array([1., .10, .20]); nc /= np.linalg.norm(nc); c0 = np.array([-1.6, 0, 0]); cut = lambda p: (p - c0) @ nc    # плоскость Кантли: пузырь — полая вена
dc = cut(g) + .14 * np.sin(g[..., 1] * 1.3) * np.sin(g[..., 2] * 1.1)
smax = lambda a, b, k: np.maximum(a, b) + np.maximum(k - np.abs(a - b), 0) ** 2 / (4 * k)
VOL = {k: (f < 0).sum() * h ** 3 for k, f in (('whole', sd), ('left', np.maximum(sd, -dc)), ('right', np.maximum(sd, dc)))}; print(VOL, 'остаток %.0f%%' % (100 * VOL['left'] / VOL['whole']))
H, buf = {}, b''
def add(k, m, **at):
    global buf; H[k] = {'v': len(m.vertices), 'c': int(m.faces.size)}
    for n, x in dict(position=m.vertices, normal=m.vertex_normals, **at).items(): x = np.asarray(x, '<f4'); H[k][n] = [len(buf), x.shape[1] if x.ndim > 1 else 1]; buf += x.tobytes()
    H[k]['i'] = len(buf); buf += np.asarray(m.faces, '<u4').tobytes(); print(k, len(m.vertices), m.vertices.min(0).round(1), m.vertices.max(0).round(1))
def mc(f): p, i, _, _ = marching_cubes(np.pad(f, 1, constant_values=5), 0, step_size=1); m = trimesh.Trimesh((p - 1) * h + lo, i[:, ::-1] if True else i, process=False); m = m if m.volume > 0 else trimesh.Trimesh(m.vertices, m.faces[:, ::-1], process=False); trimesh.smoothing.filter_taubin(m, iterations=10); return m
add('whole', mc(sd))
# рост: масштаб от ворот + срез выпячивается и скругляется
PV = {1: np.array([9., 0, 1.]), -1: np.array([-8., 0, -2.])}   # неподвижная точка роста: дальний край доли
def grown(p, sgn, s, bulge):
    d = cut(p) * sgn; r = np.sqrt((p[:, 1] / 6.) ** 2 + (p[:, 2] / 6.) ** 2); return p * s + PV[sgn] * (1 - s) + np.outer(bulge * sgn * -1 * np.exp(-np.clip(d, 0, 99) / 2.6) * np.exp(-r ** 2 * 1.1), nc)
for k, f, sg, s, bu in (('left', smax(sd, -dc, .5), 1, 1.225, 3.4), ('right', smax(sd, dc, .5), -1, 1.05, 2.2)):
    m = mc(f); cf = np.clip(1 - np.abs(cut(m.vertices)) / .45, 0, 1) * (np.abs(m.vertex_normals @ nc) > .6); q = trimesh.Trimesh(grown(m.vertices, sg, s, bu), m.faces, process=False); add(k, m, pos2=q.vertices, nrm2=q.vertex_normals, cf=cf); print('  объём', round(m.volume), '→', round(q.volume), 'из', round(H and mc(sd).volume))
# линия разреза по передней поверхности
w = mc(sd); s = w.section(plane_origin=c0, plane_normal=nc); L = max(s.discrete, key=len); L = L[:-1]; i0 = np.argmax(L[:, 1]); L = np.roll(L, -i0, 0); H['cutline'] = L[::max(1, len(L) // 120)].round(3).tolist()
# --- сосуды и соседи
def cat(ms, sb=1):
    V, F, o = [], [], 0
    for m in ms:
        try: v, f = trimesh.remesh.subdivide_loop(m.vertices, m.faces, sb) if sb else (m.vertices, m.faces)
        except Exception: m = m.subdivide(); v, f = m.vertices, m.faces
        V.append(v); F.append(f + o); o += len(v)
    return trimesh.Trimesh(np.concatenate(V), np.concatenate(F), process=False)
def lr(k, f):   # делим сосуды по плоскости
    m = cat(P(f)); c = cut(m.vertices)[m.faces].mean(1)
    for s, q in ((k + 'L', c > 0), (k + 'R', c <= 0)): u = trimesh.Trimesh(m.vertices, m.faces[q], process=False); u.remove_unreferenced_vertices(); add(s, u)
lr('port', lambda n: 'portal vein' in n and 'Pre' not in n and n != 'Hepatic portal vein'); lr('hv', lambda n: 'hepatic vein' in n); lr('art', lambda n: 'hepatic artery' in n and 'Common' not in n and 'proper' not in n); lr('bile', lambda n: 'biliary tree' in n or n in ('Left hepatic duct', 'Right hepatic duct', 'Left duct of caudate lobe of liver'))
add('trunk', cat(P(lambda n: n in ('Hepatic portal vein', 'Superior mesenteric vein', 'Splenic vein', 'Ileal vein', 'Ileocolic vein')))); add('gb', cat(P(lambda n: n == 'Gallbladder'), 2)); add('duct', cat(P(lambda n: n in ('Common hepatic duct', 'Cystic duct')))); add('ivc', cat(P(lambda n: n == 'Inferior vena cava')))
add('gut', cat(P(lambda n: 'jejunum' in n or 'ileum' in n), 1)); add('colon', cat(P(lambda n: n in ('Ascending colon', 'Transverse colon', 'Descending colon')), 1)); add('stomach', cat(P(lambda n: n == 'Stomach'), 2)); add('spleen', cat(P(lambda n: n == 'Spleen'), 2))
add('bone', cat(P(lambda n: n.endswith(' rib') or n == 'Body of sternum' or n.endswith('lumbar vertebra') or n.endswith('thoracic vertebra')), 1)); q = cat(P(lambda n: n == 'Skin'), 0); q.update_faces((q.vertices[q.faces][:, :, 1] > -33).all(1)); q.remove_unreferenced_vertices(); add('skin', q)
open(R + '/models/liver.bin', 'wb').write(buf); json.dump(H, open(R + '/models/liver.json', 'w')); print(len(buf) / 1e6, 'МБ')
