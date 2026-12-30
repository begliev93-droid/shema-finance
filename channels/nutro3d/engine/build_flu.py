#!/usr/bin/env python3
"""Дыхательные пути (нос, глотка, гортань, трахея, бронхи), гипоталамус и мышцы торса (BodyParts3D, CC BY 4.0) → models/flu.{bin,json}. Единица — см, как в bladder."""
import re, os
src = open(os.path.dirname(os.path.abspath(__file__)) + '/build_bladder.py').read()
exec(src[:src.index("add('bladder'")])   # geo, cat, add
add('trachea', cat('^Trachea$|main bronchus', 1)); add('bronchi', cat('segmental bronchial tree$|lingular bronchial tree$', 1)); add('larynx', cat('^(Thyroid|Cricoid) cartilage$|^Epiglottis$', 1, True))
add('pharynx', cat('pharyngeal constrictor$|palatopharyngeus$', 0)); add('concha', cat('inferior nasal concha$|^Ethmoid$|^Vomer$', 1)); add('nosecart', cat('nasal cartilage$', 1)); add('hypo', cat('^Hypothalamus$', 1))
add('muscle', cat('^(?!.*(artery|vein|nerve)).*(pectoralis major|deltoid|biceps brachii|trapezius|rectus abdominis|external oblique|sternocleidomastoid|triceps brachii|brachialis|latissimus dorsi)', 0))
open(R + '/models/flu.bin', 'wb').write(buf); json.dump(H, open(R + '/models/flu.json', 'w')); print(len(buf) / 1e6, 'МБ')
