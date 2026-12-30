#!/usr/bin/env python3
"""Решётчатая кость, сошник, носовые раковины, хрящи носа и язык (BodyParts3D, CC BY 4.0) → models/smell.{bin,json}. Единица — см, как в bladder."""
import re, os
src = open(os.path.dirname(os.path.abspath(__file__)) + '/build_bladder.py').read()
exec(src[:src.index("add('bladder'")])   # geo, cat, add
add('ethm', cat('^Ethmoid$|^Vomer$', 1)); add('conc', cat('inferior nasal concha$', 1)); add('cart', cat('(nasal|major alar) cartilage$|^(Left|Right) nasal bone$', 1)); add('tong', cat('^Tongue$', 1))
open(R + '/models/smell.bin', 'wb').write(buf); json.dump(H, open(R + '/models/smell.json', 'w')); print(len(buf) / 1e6, 'МБ')
