#!/usr/bin/env python3
"""Бас-мойынның ортаңғы (сагитталь) кесіндісі, BodyParts3D: тері, сүйек, ми, ми бағанасы → models/throat.{bin,json} (4 арналы SDF, engine/throat.js үшін). Қозғалатын бөліктер (тіл, таңдай, көмей) — throat.js ішінде"""
import json, os, re, numpy as np
from scipy import ndimage as nd
from PIL import Image, ImageDraw
R0 = os.path.dirname(os.path.abspath(__file__)); src = open(R0 + '/build_ear.py').read(); exec(src[:src.index('# --- бас')].replace('os.path.dirname(os.path.abspath(__file__))', 'R0'))
Z0, Z1, Y0, Y1, S = -1.45, 1.25, -2.35, 1.35, .0025; W, H, Q = round((Z1 - Z0) / S), round((Y1 - Y0) / S), 2
px = lambda z, y: ((z - Z0) / S * Q, (Y1 - y) / S * Q)
def mask(names, xs=(.001, -.021, .021), close=0, biggest=False, one=True):
    im = Image.new('L', (W * Q, H * Q)); d = ImageDraw.Draw(im); seen = set()
    for p in A['parts']:
        n = p['name']
        if n in seen or not re.fullmatch(names, n, re.I): continue
        seen.add(n); m = get(n)
        for x in xs:
            try: s = m.section([1, 0, 0], [x, 0, 0])
            except Exception: s = None
            if s is None: continue
            L = [l for l in s.discrete if len(l) > 3]
            if not L: continue
            if biggest: L = [max(L, key=lambda l: np.ptp(l[:, 1]) * np.ptp(l[:, 2]))]
            for l in L: d.polygon([px(a[2], a[1]) for a in l], fill=255)
            if one: break
    a = np.asarray(im) > 127
    if close: a = nd.binary_closing(np.pad(a, 60), iterations=close * Q)[60:-60, 60:-60]
    return nd.binary_fill_holes(a)
def sdf(a, sm=1.2):   # ішінде оң
    f = (nd.distance_transform_edt(a) - nd.distance_transform_edt(~a)) * S / Q
    return nd.gaussian_filter(f, sm * Q)[Q // 2::Q, Q // 2::Q]
skin = mask('Skin', biggest=True)
bone = mask(r'(Left|Right) (parietal|nasal|palatine) bone|(Left|Right) maxilla|Frontal bone|Occipital bone|Sphenoid bone|Mandible|Atlas|Axis|\w+ (cervical|thoracic) vertebra|Manubrium|(Left|Right) (upper|lower) central secondary incisor tooth', close=3)
brain = mask(r'(Left|Right) (cingulate|postcentral|precentral|superior frontal|orbital) gyrus|Orbital gyrus|(Left|Right) occipital lobe|(Left|Right) superior parietal lobule|Corpus callosum|Septum of telencephalon|(Left|Right) thalamus|Hypothalamus', one=False)
stem = mask('Medulla oblongata|Pons|Midbrain|Cerebellum')
z = lambda P: [px(*p) for p in P]
im = Image.fromarray(stem.astype('uint8') * 255); ImageDraw.Draw(im).line(z([(-.415, -.50), (-.385, -.75), (-.365, -1.0), (-.37, -1.25), (-.41, -1.5), (-.48, -1.8), (-.56, -2.1), (-.65, -2.4)]), fill=255, width=int(.085 / S * Q), joint='curve'); stem = np.asarray(im) > 127
F = np.stack([sdf(m) for m in (skin, bone, brain & ~stem, stem)], -1).astype('float32'); np.clip(F, -.3, .3, F); F[::-1].tofile(R0 + '/../models/throat.bin')
json.dump(dict(w=W, h=H, z0=Z0, z1=Z1, y0=Y0, y1=Y1), open(R0 + '/../models/throat.json', 'w'))
o = np.zeros((H, W, 3), 'uint8'); o[F[..., 0] > 0] = (200, 150, 130); o[F[..., 2] > 0] = (220, 180, 180); o[F[..., 3] > 0] = (230, 210, 140); o[F[..., 1] > 0] = (240, 235, 210); Image.fromarray(o).resize((W // 2, H // 2)).save(R0 + '/../out/swallow/build.png'); print(W, H)
