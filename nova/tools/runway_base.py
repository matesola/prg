# Podklad drah a pojezdovek: fotka bez vyfoceného značení, zábran a techniky, úseky přestavby 2026 dostavěné. Výstup public/nova/t/{drahy.webp,pojezd.webp,pasy.json}
# Podklad: Ortofoto ČR © ČÚZK, CC BY 4.0. Spouštět po runway_marks.py a ground3.py
import sys,json,math,pickle
from PIL import Image
from runway_marks import *
OPS=(-520,560,-700,330);rng=np.random.default_rng(4)
D=json.load(open(OUT+'drahy.json'))['c']+json.load(open(OUT+'cary.json'))['c'];SG=json.load(open('napisy.json'));LN=[(c[1],np.array(c[3]).reshape(-1,2)/20) for c in D]
RAW=[(float(l),np.array(p)) for n in REG for l,p in pickle.load(open(f'ref/drahy_{n}.pkl','rb'))['lines']]
# věci, které patřily k výluce nebo jen zrovna projížděly: [oblast, a0, a1, b0, b1]
JUNK=json.load(open('uklid.json'))
def mask(n,r):
    _,_,(A0,A1),(B0,B1)=REG[n];W,H=int((A1-A0)/r),int((B1-B0)/r);m=np.zeros((H,W),np.uint8);z=np.load(f'ref/m_{n}.npz');h,w=np.load(f'ref/{n}.npy',mmap_mode='r').shape[:2]
    P=lambda q:(lambda a,b:(np.stack([(a-A0)/r,(b-B0)/r],1)*8).round().astype(np.int32))(*from_uw(n,q[:,0],q[:,1]))
    aa=A0+(np.arange(W)+.5)*r;bb=(B0+(np.arange(H)+.5)*r)[:,None]
    wh=cv2.dilate(np.unpackbits(z['arr_1'])[:h*w].reshape(h,w),np.ones((7,7),np.uint8));wh=cv2.resize(wh,(W,H),interpolation=cv2.INTER_AREA)>0
    u,v=to_uw(n,aa[None,:],bb);on=(np.abs(bb)<25.5) if n!='spoj' else np.zeros((H,W),bool);on=on&(aa>-75)
    b6=from_uw(N6,u,v)[1] if n!=N6 else bb;b1=from_uw(N1,u,v);on=on|(np.abs(b6)<25.5)|(np.abs(b1[1])<25.5)&(b1[0]>-60)&(b1[0]<3330);m[wh&on]=255
    for wd,p in LN:cv2.polylines(m,[P(p)],False,255,max(2,int(round((wd+.75)/r))),cv2.LINE_8,3)
    for l,p in RAW:cv2.polylines(m,[P(p)],False,255,max(2,int(round(1./r))),cv2.LINE_8,3)
    for u0,w0,th,*c in SG['cervena']+SG['pole']:
        t=math.radians(th);c_=c[0];a,b=(8.,4.2) if isinstance(c_,str) else (3.2*len(c_)+1.,3.6);q=np.array([(u0+x*math.cos(t)-y*math.sin(t),w0+x*math.sin(t)+y*math.cos(t)) for x,y in((-a,-b),(a,-b),(a,b),(-a,b))]);cv2.fillPoly(m,[P(q)],255,cv2.LINE_8,3)
    for k,a0,a1,b0,b1_ in JUNK['maska']:
        q=np.array([to_uw(k,a,b) for a,b in((a0,b0),(a1,b0),(a1,b1_),(a0,b1_))]);cv2.fillPoly(m,[P(q)],255,cv2.LINE_8,3)
    return m
def clean(n,r):
    A=np.load(f'ref/{n}.npy',mmap_mode='r');_,_,(A0,A1),(B0,B1)=REG[n];m=mask(n,r);H,W=m.shape;im=np.zeros((H,W,3),np.float32);st=2000
    for x in range(0,W,st):
        x1=min(W,x+st);im[:,x:x1]=cv2.resize(np.array(A[:,int(x*r/R):int(x1*r/R)]),(x1-x,H),interpolation=cv2.INTER_AREA)
    # krajnice, kde parkovala stavební technika: zrcadlí se z protější strany
    for k,a0,a1,s in JUNK['krajnice']:
        if k!=n:continue
        i0,i1=int((a0-A0)/r),int((a1-A0)/r);j=lambda b:int(round((b-B0)/r));d0,d1=j(22.7),j(31.);src=im[d0:d1,i0:i1][::-1].copy();t=j(-31.+.0);im[t:t+src.shape[0],i0:i1]=src
    g=1-(m>0).astype(np.float32);acc=np.zeros_like(im);ws=np.full((H,W),1e-6,np.float32);left=np.ones((H,W),np.float32)
    # podél drah se dopočítává hlavně ve směru jízdy, aby gumové stopy pokračovaly
    for sg in(.6,1.5,4,10):
        s=max(.6,sg/r);sa=(s*2.2,s*.55) if n!='spoj' else(s,s);d=cv2.GaussianBlur(g,(0,0),sa[0],None,sa[1]);f=cv2.GaussianBlur(im*g[...,None],(0,0),sa[0],None,sa[1])/np.maximum(d,1e-4)[...,None];t=np.clip(d/.25,0,1)*left;acc+=f*t[...,None];ws+=t;left*=1-np.clip(d/.25,0,1)
    k=cv2.GaussianBlur(1-g,(0,0),.6)[...,None];im=im*(1-k)+acc/ws[...,None]*(1+.016*rng.normal(0,1,(H,W)).astype(np.float32))[...,None]*k
    im=finish(np.clip(im,0,255).astype(np.uint8),lambda u,w:(lambda a,b:((a-A0)/r,(b-B0)/r))(*from_uw(n,u,w)),r);print(n,r,im.shape,flush=True);return im
def smooth(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
if __name__=='__main__':
    # ---- dráhy: pásy 80 m po 1430 m pod sebou
    r,HB,WA=.35,40.,4096;S0=WA-8;rows=[];out=[]
    for n,a0,a1 in((N6,-75.,3790.),(N1,-60.,3330.)):
        im=clean(n,r);_,_,(A0,_),(B0,_)=REG[n];h=int(2*HB/r);y=int(round((-HB-B0)/r));L=int((a1-a0)/r);b=-HB+(np.arange(h)+.5)*r;a=a0+(np.arange(L)+.5)*r
        al=np.minimum(1-smooth(34.5,39.5,np.abs(b))[:,None],1-smooth(0,1,(12-np.minimum(a-a0,a1-a))/12)[None,:])
        if n==N1:   # v křížení má přednost pás 06/24
            u,w=to_uw(n,a[None,:],b[:,None]);al=np.minimum(al,smooth(30.5,33.5,np.abs(from_uw(N6,u,w)[1])))
        rgba=np.dstack([im[y:y+h,:L],np.clip(al*255,0,255).astype(np.uint8)])
        for x in range(0,L,S0):
            q=rgba[:,x:x+S0];wd=q.shape[1];pre=rgba[:,max(0,x-4):x];pre=q[:,:1].repeat(4,1) if pre.shape[1]<4 else pre;post=rgba[:,x+S0:x+S0+4];q=np.hstack([pre,q,post]);q=np.hstack([q,q[:,-1:].repeat(WA-q.shape[1],1)]);rows.append(np.vstack([q[:1].repeat(3,0),q,q[-1:].repeat(3,0)]));out.append([n,round(a0+x*r,3),round(a0+(x+wd)*r,3),4,wd,len(rows)-1])
    hh=rows[0].shape[0];at=np.vstack(rows);AH=(at.shape[0]+3)//4*4;at=np.vstack([at,np.zeros((AH-at.shape[0],WA,4),np.uint8)]);Image.fromarray(at[:,:,[2,1,0,3]]).save(OUT+'drahy.webp',quality=74,method=6,alpha_quality=60,exact=True);print('drahy',at.shape)
    meta=dict(osy={n:[*map(float,REG[n][0]),REG[n][1]] for n in(N6,N1)},pas=dict(W=WA,H=AH,h=hh-6,row=hh,hb=HB,q=[[0 if n==N6 else 1,*x] for n,*x in out]))
    # ---- pojezdovky: dlaždice 64 m v osách modelu
    r,T,PAD=.5,64,2;K=T*2;Q=K+2*PAD;ims={n:clean(n,r) for n in REG};gg=json.load(open('../../public/geo.json'))['taxiway'];ax=np.vstack([dens(way(i),3.) for i in range(len(gg))]+[v for v in AX.values()]);tiles=[];pos=[]
    lo,hi=np.floor(ax.min(0)/T).astype(int)-1,np.ceil(ax.max(0)/T).astype(int)+1
    for j in range(lo[1],hi[1]):
        for i in range(lo[0],hi[0]):
            u0,w0=i*T,j*T;c=(u0+T/2,w0+T/2);near=ax[np.hypot(ax[:,0]-c[0],ax[:,1]-c[1])<T*.71+36]
            if not len(near):continue
            uu,ww=np.meshgrid(u0+(np.arange(-PAD,K+PAD)+.5)*r,w0+(np.arange(-PAD,K+PAD)+.5)*r);d=np.full(uu.shape,1e9)
            for p in near:d=np.minimum(d,np.hypot(uu-p[0],ww-p[1]))
            al=1-smooth(24,32,d);a6,b6=from_uw(N6,uu,ww);a1,b1=from_uw(N1,uu,ww)
            inside_=np.minimum.reduce([uu-OPS[0],OPS[1]-uu,ww-OPS[2],OPS[3]-ww]);al=np.minimum(al,1-smooth(0,5,inside_))
            im=np.zeros((Q,Q,3),np.float32);have=np.zeros((Q,Q),np.float32)
            for n in('spoj',N1,N6):
                _,_,(A0,A1),(B0,B1)=REG[n];a,b=from_uw(n,uu,ww);ok=np.clip(np.minimum.reduce([a-A0,A1-a,b-B0,B1-b])/4,0,1).astype(np.float32)
                if ok.max()<=0:continue
                v=cv2.remap(ims[n],((a-A0)/r-.5).astype(np.float32),((b-B0)/r-.5).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE).astype(np.float32);im=im*(1-ok[...,None])+v*ok[...,None];have=np.maximum(have,ok)
            al=np.minimum(al,have);run=np.maximum((np.abs(b6)<33)&(a6>-60)&(a6<3775),(np.abs(b1)<33)&(a1>-45)&(a1<3315))
            if (al*(1-run))[PAD:-PAD,PAD:-PAD].max()<.05:continue
            tiles.append(np.dstack([im,al*255]).clip(0,255).astype(np.uint8));pos.append([u0,w0])
    N=4096//Q;R_=math.ceil(len(tiles)/N);AH=(R_*Q+3)//4*4;at=np.zeros((AH,4096,4),np.uint8)
    for k,t in enumerate(tiles):at[k//N*Q:k//N*Q+Q,k%N*Q:k%N*Q+Q]=t
    Image.fromarray(at[:,:,[2,1,0,3]]).save(OUT+'pojezd.webp',quality=74,method=6,alpha_quality=60,exact=True);meta['dl']=dict(W=4096,H=AH,T=T,K=K,pad=PAD,n=N,q=pos);json.dump(meta,open(OUT+'pasy.json','w'),separators=(',',':'));print('pojezd',at.shape,len(tiles))
