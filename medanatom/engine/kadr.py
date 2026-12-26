#!/usr/bin/env python3
"""kadr.py <slug> t1,t2,…: дайын still-дерден 3×3 парақтар (out/<slug>/kadr_N.jpg)"""
import sys; from PIL import Image
D = f'out/{sys.argv[1]}/'; T = sys.argv[2].split(',')
for k in range((len(T) + 8) // 9):
    im = Image.new('RGB', (3 * 720 + 16, 3 * 1280 + 16))
    for i, t in enumerate(T[k * 9:k * 9 + 9]): im.paste(Image.open(D + 'still_' + str(float(t)).rjust(5, '0') + '.jpg').resize((720, 1280), Image.LANCZOS), ((i % 3) * 728, (i // 3) * 1288))
    im.save(D + f'kadr_{k + 1}.jpg', quality=88)
