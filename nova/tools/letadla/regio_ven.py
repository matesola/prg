# Hotové regionální typy do public/m4, čistý arch do nova/src/natery_mal_si.js (siroke_ven.py by přepsal seznam ostatních nátěrů)
import json,os,re,shutil,sys
import numpy as np
from PIL import Image
from siroke_cfg import VAR
from siroke_nat import REG
O='/tmp/fg/out/';R=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../../..');D=R+'/public/m4/';f=R+'/nova/src/natery_mal_si.js';t=open(f).read();K=json.loads(re.search(r'NATMALSI=(\{.*\})',t)[1])
for v in sys.argv[1:] or('CR9','B19','D38'):
    for l in'01':shutil.copy(O+f'si-{v}-{l}.glb',D)
    shutil.copy(O+f'si-{v}.rig.json',D+f'si-{v}.json');Image.open(O+f'si-{v}-detail.png').convert('RGB').save(D+VAR[v]['detail']+'.webp',quality=84,method=6)
    a=np.load(f'/tmp/wb/o/{v}-cisty.npy').astype(float)
    if v=='B19':q=a[896:1536,:1920];l=q.mean(2);q[l>200]=244;q[(q.max(2)-q.min(2))>40]=244   # na kýlu prosvítají písmena z předloh
    if v=='D38':                                        # typové označení a nápisy pod křídlem na čistý trup nepatří
        for x0,x1 in((2205,2450),):
            for y0,y1 in((170,290),(606,726)):a[y0:y1,x0:x1]=250
    Image.fromarray(a.astype(np.uint8)).save(D+f'l/si-{v}-cisty.webp',quality=86,method=6);b,c=REG[v+'-cisty'];K[v+'-cisty']=[b,[b[0],896-b[3],b[2],896-b[1]],c];print(v,[os.path.getsize(D+x)//1024 for x in(f'si-{v}-0.glb',f'si-{v}-1.glb',VAR[v]['detail']+'.webp',f'l/si-{v}-cisty.webp')],'kB')
open(f,'w').write(t[:t.index('NATMALSI=')]+'NATMALSI='+json.dumps(dict(sorted(K.items())),separators=(',',':'))+'\n')
