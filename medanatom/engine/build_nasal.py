#!/usr/bin/env python3
"""Ми, гипоталамус, дене (тері, қабырға) → models/nasal.{bin,json}. Бірлігі head() жүйесімен бір."""
import os, re; R0 = os.path.dirname(os.path.abspath(__file__)); src = open(R0 + '/build_ear.py').read(); exec(src[:src.index('# --- бас')].replace('os.path.dirname(os.path.abspath(__file__))', 'R0'))
N = [p['name'] for p in A['parts']]; cat = lambda L, k=0: trimesh.util.concatenate([sub(m, k) if k else m for m in L])
def allget(rx, ex='artery|branch|vein|nerve|ligament|cartilage|muscle|tributary|disc|costal|membrane'):
    out = []
    for i, p in enumerate(A['parts']):
        if re.search(rx, p['name'], re.I) and not re.search(ex, p['name'], re.I):
            q = dict(p); A['parts'][i] = q; nm = q['name']; q['name'] = '__t'; out.append(get('__t')); q['name'] = nm
    return out
put('brain', cat(allget(r'gyrus|parietal lobule|insula$|cuneus|occipital lobe|lateral occipital|temporal pole'), 1)); put('stem', cat(allget(r'^(pons|medulla oblongata|midbrain|cerebellum|peduncle of midbrain)$'), 1)); put('hyp', cat(allget(r'^hypothalamus$'), 2)); put('thal', cat(allget(r'^(left|right) thalamus$|pituitary gland'), 1))
S = get('Skin'); S.update_faces(S.vertices[S.faces][:, :, 1].min(1) > -8); S.remove_unreferenced_vertices(); S = max(S.split(only_watertight=False), key=lambda m: len(m.faces)); put('body', sub(S, 1))
put('ribs', cat(allget(r' rib$|sternum|clavicle$|scapula$|vertebra$|humerus$|^sacrum|hip bone'), 1))
open(R + '/models/nasal.bin', 'wb').write(buf); json.dump(H, open(R + '/models/nasal.json', 'w')); print(len(buf) >> 20, 'MB')
