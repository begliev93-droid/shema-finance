#!/usr/bin/env python3
"""Пищевод и гипофиз (BodyParts3D, CC BY 4.0) → models/night.{bin,json}. Единица — см, как в bladder."""
import os
src = open(os.path.dirname(os.path.abspath(__file__)) + '/build_bladder.py').read()
exec(src[:src.index("add('bladder'")])
add('eso', cat('^Esophagus$', 2)); add('pit', cat('^Pituitary gland$', 1))
open(R + '/models/night.bin', 'wb').write(buf); json.dump(H, open(R + '/models/night.json', 'w'))
