#!/usr/bin/env python3
"""Глубокие отделы мозга: хвостатое ядро, островок, гипоталамус (BodyParts3D, CC BY 4.0) → models/love.{bin,json}. Единица — см, как в bladder."""
import os
src = open(os.path.dirname(os.path.abspath(__file__)) + '/build_bladder.py').read()
exec(src[:src.index("add('bladder'")])
add('caud', cat('caudate nucleus$', 1)); add('ins', cat('^(Left|Right) insula$', 1)); add('hyp', cat('^Hypothalamus$', 1))
open(R + '/models/love.bin', 'wb').write(buf); json.dump(H, open(R + '/models/love.json', 'w'))
