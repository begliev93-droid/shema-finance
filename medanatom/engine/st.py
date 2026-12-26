#!/usr/bin/env python3
"""st.py <slug> t1,t2,… [ені] [баған]: дайын still-дерден бір парақ (out/<slug>/st.jpg)"""
import sys; from PIL import Image
D=f'out/{sys.argv[1]}/'; T=sys.argv[2].split(','); w=int(sys.argv[3]) if len(sys.argv)>3 else 440; n=int(sys.argv[4]) if len(sys.argv)>4 else 5; h=w*16//9
im=Image.new('RGB',(w*n,h*((len(T)+n-1)//n)))
for i,t in enumerate(T): im.paste(Image.open(D+'still_'+t.rjust(5,'0')+'.jpg').resize((w,h),Image.LANCZOS),(i%n*w,i//n*h))
im.save(D+(sys.argv[5] if len(sys.argv)>5 else 'st.jpg'),quality=88)
