#!/bin/bash
# two.sh <slug> <cols> <width> <t1,..(≤9)> [<t10,..(≤9)>] — кадр парақтары a.jpg, b.jpg + превью th.jpg
cd "$(dirname "$0")/.."; SL=$1 bash engine/w.sh $2 $3 a.jpg $4; [ -n "$5" ] && SL=$1 bash engine/w.sh $2 $3 b.jpg $5
node engine/render.mjs $1 --thumb A,B 2>&1 | grep -A3 page.eval; python3 -c "
from PIL import Image
a=[Image.open(f'out/$1/thumb_{k}.jpg').resize((450,800)) for k in 'AB'];o=Image.new('RGB',(900,800));[o.paste(x,(450*i,0)) for i,x in enumerate(a)];o.save('out/$1/th.jpg')"
