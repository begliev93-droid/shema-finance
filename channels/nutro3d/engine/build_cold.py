#!/usr/bin/env python3
"""Кожа целиком и артериальное дерево: аорта, шея, руки до пальцев, ноги (BodyParts3D, CC BY 4.0) → models/cold.{bin,json}. Единица — см, как в bladder."""
import re, os
src = open(os.path.dirname(os.path.abspath(__file__)) + '/build_bladder.py').read()
exec(src[:src.index("add('bladder'")])   # geo, cat, add
import numpy as np
M_ = R + '/node_modules/@dagno/anatomy-model/model/'; A_ = json.load(open(M_ + 'atlas.json'))
pat = r'^(?!.*(vein|nerve|foot|plantar|cerebral|cerebellar|coronary)).*(aorta|aortic arch|brachiocephalic (artery|trunk)|common carotid|external carotid|internal carotid|subclavian artery|axillary artery|brachial artery|radial artery|ulnar artery|palmar arch|palmar digital arter|dorsal digital arter|metacarpal arter|interosseous artery|iliac artery|femoral artery|popliteal artery|tibial artery|facial artery|temporal artery)'
print(sorted({p['name'] for p in A_['parts'] if re.search(pat, p['name'], re.I)}))
add('skin', cat('^Skin$', 0)); add('tree', cat('(?i)' + pat, 0))
open(R + '/models/cold.bin', 'wb').write(buf); json.dump(H, open(R + '/models/cold.json', 'w')); print(len(buf) / 1e6, 'МБ')
