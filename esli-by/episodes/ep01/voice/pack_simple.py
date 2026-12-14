#!/usr/bin/env python3
"""Простой архив для озвучки: только текст реплики + эмоция; эмоции-звуки — только звук + эмоция."""
import json, sys, zipfile, os
sys.path.insert(0, 'voice')
from emo_lines import EMO, SND
from emotions import E
from tags_en import tags, ACT
from pack import ORDER, sp, EM, efile
L = json.load(open('voice/lines.json'))
z = 'voice/ep01_ozvuchka.zip'
with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED) as zf:
    for o in L:
        zf.writestr(f"ep01_ozvuchka/1_реплики/{o['id']}_{o['key']}.txt", f"{tags(EMO[o['id']])} {sp(o['text'])}\n")
    for e in EM:
        emo, snd = SND[e['slug']]
        zf.writestr(f"ep01_ozvuchka/2_эмоции/{efile(e)[:-4]}.txt", f"[{ACT[e['slug']]}] {tags(emo)} {snd}\n")
print(z, os.path.getsize(z), len(L), len(EM))
