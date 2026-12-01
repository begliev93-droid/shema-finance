import numpy as np
from PIL import Image
I='/tmp/claude-0/-home-user-shema-finance/19051a18-41d0-54dd-9a0d-beb75fe2c4e7/images/'
def key(path):
    a=np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    r,g,b=a[...,0],a[...,1],a[...,2]
    d=g-np.maximum(r,b)
    alpha=np.clip(1-(d-12)/28,0,1)
    # подавление зелёного: g не выше среднего r и b (+8%)
    lim=(r+b)/2*1.08
    g2=np.where(g>lim,lim,g)
    # затемнить полупрозрачный край (ореол)
    alpha=np.where(alpha<0.98, alpha**1.6, alpha)
    return Image.fromarray(np.dstack([r,g2,b,alpha*255]).astype(np.uint8),'RGBA')
parts=key(I+'3.jpg'); base=key(I+'2.jpg'); happy=key(I+'4.jpg'); side=key(I+'5.jpg')
def crop(im,b,pad=6): return im.crop((b[0]-pad,b[1]-pad,b[2]+pad,b[3]+pad))
out={}
out['torso']=crop(parts,(511,249,865,692))
out['head']=crop(parts,(321,48,508,237))
out['scarf']=crop(parts,(597,74,847,206))
out['armR']=crop(parts,(133,298,433,444)).rotate(90,expand=True)   # плечо сверху
out['armL']=crop(parts,(946,299,1251,443)).rotate(-90,expand=True)
out['footR']=crop(base,(515,697,660,748),0)
out['footL']=crop(base,(715,697,860,748),0)
hb=happy.getbbox(); h=happy.crop(hb); k=(out['head'].width-12)/h.width
out['head_happy']=h.resize((round(h.width*k),round(h.height*k)),Image.LANCZOS)
out['side']=side.crop(side.getbbox())
from PIL import ImageFilter
def clean(im):
    r,g,b,a=im.split(); a=a.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.7)); return Image.merge('RGBA',(r,g,b,a))
def fadeTop(im,n=34):
    a=np.asarray(im).copy(); ramp=np.linspace(0,1,n)**1.5
    a[:n,:,3]=(a[:n,:,3]*ramp[:,None]).astype(np.uint8); return Image.fromarray(a,'RGBA')
for k2 in list(out): out[k2]=clean(out[k2])
for k2 in ['armR','armL']:
    im=out[k2]; im=im.resize((round(im.width*0.74),round(im.height*0.98)),Image.LANCZOS); out[k2]=im
import os; os.makedirs('/home/user/shema-finance/video/public/toon/bear',exist_ok=True)
for k2,v in out.items():
    v.save(f'/home/user/shema-finance/video/public/toon/bear/{k2}.png'); print(k2, v.size)
