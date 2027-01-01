# Nátěry širokotrupých letadel: textura předlohy se přenese na arch 3072 × 1792 (trup podle úhlu, kýl, gondoly, konce křídel). Spouští se po siroke.py.
import sys,os,json,re
import numpy as np
from PIL import Image,ImageDraw,ImageFont
from scipy import ndimage as nd
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import siroke as S
from siroke_cfg import VAR
Image.MAX_IMAGE_PIXELS=None
OUT,W,H,HT,HK,HG,FG=S.OUT,S.W,S.H,S.HT,S.HK,S.HG,S.FG;SS=2;os.makedirs(OUT+'l',exist_ok=True)
_z={};_t={}
def zdroj(v):
    if v not in _z:z=np.load(OUT+f'si-{v}.npz');l=z['lak'];_z[v]=dict(U=z['uv'][l],s=z['U0'][l],tex=z['tex'][l],name=z['name'][l],N=z['N'][l].mean(1),P=z['P'][l],ok=z['P'][z['name']=='okno'],J=json.load(open(OUT+f'si-{v}.rig.json')))
    return _z[v]
def textura(f,mx=4096,pod=(238,238,238)):       # pod: barva pod průhlednými místy, u 777 tmavé sklo kabiny
    f=f if f.startswith('/') else FG+f
    if f not in _t:
        i=Image.open(f).convert('RGBA');b=Image.new('RGBA',i.size,(*pod,255));b.alpha_composite(i);i=b.convert('RGB')
        if max(i.size)>mx:i=i.resize((i.size[0]*mx//max(i.size),i.size[1]*mx//max(i.size)),Image.LANCZOS)
        _t[f]=np.asarray(i)
    return _t[f]
def raster(dst,Ud,Us,src):                       # bilineární vzorek, souřadnice předlohy mají počátek vlevo dole
    h,w=dst.shape[:2];sh,sw=src.shape[:2];src=src.astype(np.float32)
    for a,s in zip(Ud*[w,h],Us):
        x0,y0=np.floor(a.min(0)-1).astype(int);x1,y1=np.ceil(a.max(0)+1).astype(int);x0,y0=max(0,x0),max(0,y0);x1,y1=min(w,x1),min(h,y1)
        if x1<=x0 or y1<=y0:continue
        d=(a[1,1]-a[2,1])*(a[0,0]-a[2,0])+(a[2,0]-a[1,0])*(a[0,1]-a[2,1])
        if abs(d)<1e-9:continue
        X=np.arange(x0,x1)+.5;Y=(np.arange(y0,y1)+.5)[:,None];l0=((a[1,1]-a[2,1])*(X-a[2,0])+(a[2,0]-a[1,0])*(Y-a[2,1]))/d;l1=((a[2,1]-a[0,1])*(X-a[2,0])+(a[0,0]-a[2,0])*(Y-a[2,1]))/d;l2=1-l0-l1;t=.9/max(1,np.sqrt(abs(d)));m=(l0>-t)&(l1>-t)&(l2>-t)
        if not m.any():continue
        u=((l0*s[0,0]+l1*s[1,0]+l2*s[2,0])[m]%1)*sw-.5;v=((1-(l0*s[0,1]+l1*s[1,1]+l2*s[2,1])[m])%1)*sh-.5;i=np.floor(u).astype(int);j=np.floor(v).astype(int);fu=(u-i)[:,None];fv=(v-j)[:,None];i0=np.clip(i,0,sw-1);i1=np.clip(i+1,0,sw-1);j0=np.clip(j,0,sh-1);j1=np.clip(j+1,0,sh-1)
        q=(src[j0,i0]*(1-fu)+src[j0,i1]*fu)*(1-fv)+(src[j1,i0]*(1-fu)+src[j1,i1]*fu)*fv;yy,xx=np.nonzero(m);dst[yy+y0,xx+x0,:3]=q;dst[yy+y0,xx+x0,3]=255
def vypln(d):i=nd.distance_transform_edt(d[...,3]==0,return_distances=False,return_indices=True);return d[i[0],i[1],:3]
def pec(v,mapa,casti=None):                      # mapa: název textury předlohy -> soubor nátěru
    z=zdroj(v);d=np.zeros((H*SS,W*SS,4),np.float32);rad=np.argsort(np.where(z['name']=='fuselage',1,0)+np.where(np.char.find(np.char.lower(z['name']),'door')>=0,2,0)+(np.array([3 if re.search(VAR[v]['nahore'],n) else 0 for n in z['name']]) if 'nahore' in VAR[v] else 0),kind='stable')
    for t in np.unique(z['tex']):
        m=(z['tex'][rad]==t);f=mapa.get(t) or mapa.get('*');
        if not m.any():continue
        raster(d,z['U'][rad][m],z['s'][rad][m],textura(f,pod=(18,22,28) if t=='AFR1.png' else (238,238,238)))
    o=np.zeros((H*SS,W*SS,3),np.float32);a,b=HT*SS,(HT+HK)*SS
    for y0,y1,x0,x1 in((0,a,0,W*SS),(a,b,0,960*SS),(a,b,960*SS,1920*SS),(a,b,1920*SS,2496*SS),(a,b,2496*SS,W*SS),(b,H*SS,0,W*SS)):
        q=d[y0:y1,x0:x1]
        if x0>=1920*SS:g=(q[...,1]>q[...,0]+22)&(q[...,1]>q[...,2]+22)&(q[...,3]>0);q[nd.binary_dilation(g,iterations=4),3]=0   # zelený základ uvnitř krytů nepatří ven
        o[y0:y1,x0:x1]=vypln(q) if (q[...,3]>0).any() else 238
    return np.asarray(Image.fromarray(np.clip(o,0,255).astype(np.uint8)).resize((W,H),Image.BOX)).astype(np.float32)
def uloz(k,o):Image.fromarray(np.clip(o,0,255).astype(np.uint8)).save(OUT+f'l/si-{k}.png')
# ---- úpravy archu
def zr(b):return[b[0],HT-b[3],b[2],HT-b[1]]      # týž obdélník na druhém boku
def smaz(o,b,prah=26,okraj=7):                   # odstraní nápis: body odlišné od okolí vyplní nejbližší barvou podkladu
    x0,y0,x1,y1=[int(v) for v in(b[0]-okraj,b[1]-okraj,b[2]+okraj,b[3]+okraj)];q=o[y0:y1,x0:x1];im=np.asarray(Image.fromarray(np.clip(q,0,255).astype(np.uint8)))
    ring=np.ones(q.shape[:2],bool);ring[okraj-2:-okraj+2,okraj-2:-okraj+2]=False;C=q[ring];K=[];zb=C
    for _ in range(4):                           # podklad může mít víc barev (pruh, oblouk)
        if len(zb)<.06*len(C):break
        m=np.median(zb,0);m=zb[np.argmin(abs(zb-m).sum(1))];K.append(m);zb=zb[abs(zb-m).max(1)>prah]
    d=np.min([abs(q-k).max(2) for k in K],0);m=nd.binary_dilation(d>prah,iterations=2)&~ring;i=nd.distance_transform_edt(m,return_distances=False,return_indices=True);q[:]=q[i[0],i[1]]
def maska(c,prah=228):return nd.binary_dilation(c.min(2)<prah,iterations=2)
def vrstva(o,cist):                              # nátěr bez okének, dveří a spár: místa, kde je kresba i na čistém archu, se dobarví z okolí
    m=maska(cist);i=nd.distance_transform_edt(m,return_distances=False,return_indices=True);r=o[i[0],i[1]].copy();f=nd.uniform_filter(r,(3,3,0));r[m]=f[m];return r
def prenes(k,o,cist1,v1,v2,cist2,za,zb,dy=0):    # nátěr z jednoho trupu na jiný: příď a záď drží vzdálenost od nosu a ocasu, mezi za a zb (metry od nosu) se roztáhne nebo stlačí
    J1,J2=zdroj(v1)['J'],zdroj(v2)['J'];L1,L2=J1['z1']-J1['z0'],J2['z1']-J2['z0'];x=(np.arange(W)+.5)/W*L2;s=np.interp(x,[0,za,L2-(L1-zb),L2],[0,za,zb,L1])/L1*W-.5;l=vrstva(o,cist1);r=l.copy()
    i=np.clip(np.floor(s).astype(int),0,W-2);f=np.clip(s-i,0,1)[None,:,None];r[:HT]=l[:HT,i]*(1-f)+l[:HT,i+1]*f
    t=cist2[:HT]/np.array([255.,255,255]);d=cist2[:HT].min(2)<120;out=o.copy();out[:HT]=r[:HT]*np.clip(t,0,1);out[:HT][d]=cist2[:HT][d];return out,lambda b:[float(np.interp(b[0]/W*L1,[0,za,zb,L1],[0,za,L2-(L1-zb),L2])/L2*W),b[1],float(np.interp(b[2]/W*L1,[0,za,zb,L1],[0,za,L2-(L1-zb),L2])/L2*W),b[3]]
