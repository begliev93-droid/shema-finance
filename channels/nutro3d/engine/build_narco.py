#!/usr/bin/env python3
"""Вены левой руки до сердца, отделы коры по долям, таламус (BodyParts3D, CC BY 4.0) → models/narco.{bin,json}. Единица — см, как в bladder."""
import re, os
src = open(os.path.dirname(os.path.abspath(__file__)) + '/build_bladder.py').read()
exec(src[:src.index("add('bladder'")])   # geo, cat, add
import numpy as np
no = '^(?!.*(artery|nerve|branch|tributar))'
add('vein', cat(no + '.*([Ll]eft (median cubital|basilic|cephalic|axillary|subclavian|brachiocephalic) vein|Superior vena cava)$', 0))
for k, rx in dict(front='(superior|middle|inferior) frontal gyrus$', par='superior parietal lobule$|angular gyrus$|supramarginal gyrus$|[Pp]recuneus$', temp='(superior|middle|inferior) temporal gyrus$', occ='(occipital gyrus|[Cc]uneus|occipital lobe|occipital gyri)$', thal='(Left|Right) thalamus$').items():
    try: add(k, cat(no + '.*(' + rx + ')', 1 if k == 'thal' else 0))
    except Exception as e: print(k, 'нет', e)
M_ = R + '/node_modules/@dagno/anatomy-model/model/'; A_ = json.load(open(M_ + 'atlas.json')); Cc = {}
for p in A_['parts']:
    if re.search('[Ll]eft (median cubital|basilic|cephalic|axillary|subclavian|brachiocephalic) vein$|Superior vena cava$', p['name']):
        m = geo(p); print(p['name'], m.vertices.min(0).round(1), m.vertices.max(0).round(1))
open(R + '/models/narco.bin', 'wb').write(buf); json.dump(H, open(R + '/models/narco.json', 'w')); print(len(buf) / 1e6, 'МБ')
