# Nápis SWISS na A220: předloha ho má vystřižený od ruky (zubaté hrany, chybějící kusy). Přepíše se čistým tučným písmem na stejné místo, okénka zůstanou.
# python3 nova/tools/letadla/swiss_napis.py   (po a220.sh, které archy znovu vyrobí)
import numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
F='/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'
for v in('300','100'):
    p=f'public/m4/l/bcs-{v}-SWR.webp';i=Image.open(p).convert('RGB');a=np.asarray(i).astype(float)
    for lo,hi,preklop in((0,352,Image.FLIP_TOP_BOTTOM),(352,704,Image.FLIP_LEFT_RIGHT)):
        b=a[lo:hi];cer=(b[...,0]>170)&(b[...,1]<90)&(b[...,2]<90);ys,xs=np.where(cer);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
        z=b[y0-6:y1+6,x0-6:x1+6];tma=z.max(2)<70;rudy=(z[...,0]-z[...,1]>14);poz=np.median(z[~tma&~rudy],0)
        # okénka v předloze leží na písmenech, drží se i s hranou
        m=Image.fromarray((tma*255).astype('uint8')).filter(ImageFilter.GaussianBlur(.6));okna=np.asarray(m)[...,None]/255.
        n=8;f=ImageFont.truetype(F,900);bb=f.getbbox('SWISS',stroke_width=24);t=Image.new('L',(bb[2]-bb[0],bb[3]-bb[1]));ImageDraw.Draw(t).text((-bb[0],-bb[1]),'SWISS',255,font=f,stroke_width=24)
        t=t.resize((x1-x0,y1-y0),Image.LANCZOS).transpose(preklop);k=np.zeros(z.shape[:2]);k[6:-6,6:-6]=np.asarray(t)/255.;k=k[...,None]
        c=poz*(1-k)+np.array([224.,6.,8.])*k;b[y0-6:y1+6,x0-6:x1+6]=c*(1-okna)+np.array([22.,26.,28.])*okna
        print(v,lo,x0,x1,y0,y1,poz)
    Image.fromarray(a.clip(0,255).astype('uint8')).save(p,quality=93,method=6)
