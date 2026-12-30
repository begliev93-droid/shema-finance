#!/usr/bin/env python3
"""Шея: позвонки C1–T3, диски, мышцы сзади и сбоку, лопатки с ключицами (BodyParts3D, CC BY 4.0) → models/neck.{bin,json}. Единица — см, как в bladder."""
import re, os
src = open(os.path.dirname(os.path.abspath(__file__)) + '/build_bladder.py').read()
exec(src[:src.index("add('bladder'")])   # geo, cat, add
add('vert', cat('^(Third|Fourth|Fifth|Sixth|Seventh) cervical vertebra$|^(First|Second|Third|Fourth) thoracic vertebra$|^Atlas$|^Axis$', 1))
add('disc', cat('^Intervertebral disk of (axis|(third|fourth|fifth|sixth|seventh) cervical|(first|second|third) thoracic)', 1))
add('trap', cat('^(Descending|Transverse|Ascending) part of (left|right) trapezius$', 1)); add('deep', cat('(semispinalis (capitis|cervicis)|splenius (capitis|cervicis)|[Ll]evator scapulae)$', 1))
add('scm', cat('(sternocleidomastoid|scalenus (anterior|medius))$', 1)); add('girdle', cat('^(Left|Right) (clavicle|scapula|humerus)$', 1))
open(R + '/models/neck.bin', 'wb').write(buf); json.dump(H, open(R + '/models/neck.json', 'w')); print(len(buf) / 1e6, 'МБ')
