# Z výšek spodku a vršku každého letadla a vozu (podhled.py) spočítá, kolik oblohy stíní zemi pod nimi a kolem nich.
# Pro každý bod země se ve 32 směrech projde okolí a sečte se zakrytá část polokoule (s vahou kosinu). Výstup: public/nova/t/dotyk.webp + dotyk.json
import json
import numpy as np
from PIL import Image
D=np.load('nova/tools/ref/dotyk.npz');M=json.loads(str(D['meta']))
def pool(a,f,n):h,w=[(s//n)*n for s in a.shape];return f(f(a[:h,:w].reshape(h//n,n,w//n,n),3),1)
def zastin(lo,hi,x0,z0,krok,X,Z,dosah,az=32,preskoc=0):
    """podíl zakryté oblohy v bodech X×Z (mřížka) nad výškovým polem lo..hi"""
    XX,ZZ=np.meshgrid(X,Z);urov=[(lo,hi,krok)]
    for n in(2,4):urov.append((pool(lo,np.min,n),pool(hi,lambda a,k:np.max(np.where(a>90,-1,a),k),n),krok*n))
    urov=[(np.pad(l,1,constant_values=99.),np.pad(np.where(h>90,-1,h),1,constant_values=-1.),k) for l,h,k in urov];cel=np.zeros(XX.shape);r=[krok*.35]
    while r[-1]<dosah:r.append(r[-1]+max(krok*.9,r[-1]*.07))
    for a in range(az):
        c,s=np.cos((a+.5)/az*2*np.pi),np.sin((a+.5)/az*2*np.pi);m=np.zeros(XX.shape,np.uint64)
        for q in r:
            l,h,k=urov[0 if q<krok*22 else 1 if q<krok*55 else 2];i=np.clip(((XX+c*q-x0)/k).astype(int)+1,0,l.shape[1]-1);j=np.clip(((ZZ+s*q-z0)/k).astype(int)+1,0,l.shape[0]-1);L=l[j,i];H=h[j,i];ok=(L<90)&(H>L)
            if not ok.any():continue
            L=np.clip(L[ok],0,None);H=np.clip(H[ok],0,None);b1=np.round(64*L*L/(L*L+q*q)).astype(np.uint64);b2=np.round(64*H*H/(H*H+q*q)).astype(np.uint64)
            pl=lambda b:np.where(b>=64,np.uint64(0xFFFFFFFFFFFFFFFF),(np.uint64(1)<<np.minimum(b,63).astype(np.uint64))-np.uint64(1));m[ok]|=pl(b2)&~pl(b1)
        cel+=np.bitwise_count(m)
    o=cel/64/az;j=np.clip(((ZZ-z0)/krok).astype(int),0,lo.shape[0]-1);i=np.clip(((XX-x0)/krok).astype(int),0,lo.shape[1]-1);pod=lo[j,i]<.05;o[pod]=np.maximum(o[pod],.98);return o
okraj=lambda v,k,d:np.clip((k-np.abs(v))/d,0,1)
# strana x = konst: souměrná polovina
def dlazba(lo,hi,x0,z0,krok,hx,hz,bod,dosah,mekko):
    """polovina dlaždice (x od středu ven, souměrná), hx a hz jsou její poloviční rozměry v metrech"""
    nx,nz=int(np.ceil(hx/bod)),int(np.ceil(2*hz/bod));X=(np.arange(nx)+.5)*hx/nx;Z=-hz+(np.arange(nz)+.5)*2*hz/nz
    a=(zastin(lo,hi,x0,z0,krok,X,Z,dosah)+zastin(lo,hi,x0,z0,krok,-X,Z,dosah))/2;f=lambda t:t*t*(3-2*t);return a*f(okraj(X,hx,mekko))[None,:]*f(okraj(Z,hz,mekko))[:,None]
def pole(w,h,krok):n=int(w/krok);m=int(h/krok);X,Z=np.meshgrid(-w/2+(np.arange(n)+.5)*krok,-h/2+(np.arange(m)+.5)*krok);return X,Z,np.full(X.shape,99.),np.full(X.shape,-1.)
def pridej(l,h,kde,a,b):l[kde]=np.minimum(l[kde],a);h[kde]=np.maximum(h[kde],b)
dil={};vyr={}
# kolo: válec o poloměru 1 a šířce .7, jeden pro všechna letadla
X,Z,l,h=pole(8,8,1/16);kde=(np.abs(X)<.35)&(np.abs(Z)<1);y=1-np.sqrt(np.clip(1-Z**2,0,1));l[kde]=y[kde];h[kde]=(2-y)[kde];dil['kolo']=(1.7,2.4,dlazba(l,h,-4,-4,1/16,1.7,2.4,1/14,4,.9))
# člověk: boty, nohy, trup
# člověk: trup s nohama nad zemí, pod ním zvlášť každá bota
X,Z,l,h=pole(5,5,.02);pridej(l,h,(X/.24)**2+(Z/.14)**2<1,.78,1.72)
for s in(-1,1):pridej(l,h,((X-s*.10)/.085)**2+(Z/.10)**2<1,.10,.85)
dil['clovek']=(1.1,1.1,dlazba(l,h,-2.5,-2.5,.02,1.1,1.1,.035,2.2,.6))
X,Z,l,h=pole(2,2,.01);pridej(l,h,(X/.050)**4+(Z/.145)**4<1,0,.09);pridej(l,h,(X/.055)**2+((Z+.07)/.06)**2<1,0,.4);dil['bota']=(.32,.42,dlazba(l,h,-1,-1,.01,.32,.42,.012,.8,.2))
# patka rotundy mostu: betonový blok, sloup a nad ním rotunda
X,Z,l,h=pole(16,16,.05);pridej(l,h,X**2+Z**2<2.2**2,4.2,8);pridej(l,h,(np.abs(X)<1)&(np.abs(Z)<1),0,.6);pridej(l,h,X**2+Z**2<.48**2,0,4.2);dil['patka']=(4.5,4.5,dlazba(l,h,-8,-8,.05,4.5,4.5,.09,6,2))
# hranol o hraně 1 a výšce 1: sloupky, pouzdra, paty stožárů
X,Z,l,h=pole(8,8,1/16);pridej(l,h,(np.abs(X)<.5)&(np.abs(Z)<.5),0,1);dil['blok']=(1.8,1.8,dlazba(l,h,-4,-4,1/16,1.8,1.8,1/16,4,.9))
X,Z,l,h=pole(8,40,1/8);pridej(l,h,np.abs(X)<.35,0,1);a=dlazba(l,h,-4,-20,1/8,2.4,1,1/12,6,1.2);dil['zed']=(2.4,1.0,np.repeat(a[len(a)//2][None],8,0))
R={}
import re
T=open('nova/src/planes.js').read();LG=eval('{'+re.sub(r"(\b[a-z]\w*):",r"'\1':",re.search(r'const LEGS=\{(.*?)\}',T,re.S)[1])+'}')
from scipy import ndimage as nd
# poloměry kol typů, které v LEGS nejsou, z jejich popisu v public/m4
DALSI={k:(lambda q:(q['rn'],q['rm']))(json.load(open(f'public/m4/si-{v}.json'))['kola']) for k,v in dict(at72='AT7',at42='AT4',b763='763',q400='DH4',crj900='CR9',b190='B19',d328='D38').items()}
STARA,STOBR=json.load(open('public/nova/t/dotyk.json')),np.asarray(Image.open('public/nova/t/dotyk.webp').convert('L')).astype(float)/255
for k,m in M.items():
    if (D[k+'|lo']>90).all():continue           # nevyfocené (vozy) se převezmou z dosavadního archu
    t,n=k.split(':');lo=D[k+'|lo'].astype(float);hi=D[k+'|hi'].astype(float);sp=lo<-.05;lo[sp]=99 if sp.sum()<4 else 0;hi[hi>90]=-1
    kr,x0,z0=m['krok'],m['x0'],m['z0'];jj,ii=np.nonzero(lo<90)
    if t=='L':
        hx=min(m['SP']/2+4.5,-x0);hz=min(m['L']/2+4.5,-z0);dil[k]=(hx,hz,dlazba(lo,hi,x0,z0,kr,hx,hz,.27,16,4.2));w=[]
        l,c=nd.label(lo<.12,np.ones((3,3)));rn,rm=(LG[n][4],LG[n][5]) if n in LG else DALSI[n];P=[]
        for i in range(1,c+1):
            a,b=np.nonzero(l==i)
            if len(a)>2:P.append((x0+(b.mean()+.5)*kr,z0+(a.mean()+.5)*kr))
        zp=min(p[1] for p in P)
        for p in P:w+=[round(p[0],2),round(p[1],2),rn if p[1]<zp+3 else rm]
        R[k]=w
    else:
        hx=max(abs(x0+ii.min()*kr),abs(x0+(ii.max()+1)*kr))+1.9;hz=max(abs(z0+jj.min()*kr),abs(z0+(jj.max()+1)*kr))+1.9
        if n in('kuzel','klin'):hx=hz=.7
        hx,hz=min(hx,-x0),min(hz,-z0);dil[k]=(hx,hz,dlazba(lo,hi,x0,z0,kr,hx,hz,.03 if n in('kuzel','klin') else .09,8,.35 if n in('kuzel','klin') else 1.6))
    print(k,dil[k][2].shape,'%.2f'%dil[k][2].max(),flush=True)
maji={k.split(':')[-1] for k in dil}
for k,q in STARA['d'].items():
    if k in maji:continue
    x_,y_,w_,h_=q['r'];dil[k]=(*q['h'],STOBR[y_:y_+h_,x_:x_+w_]);print('převzato',k)
    if 'k' in q:R[k]=q['k']
# složení do archu po policích; kolem každé dlaždice bod okraje
W=1024;x=y=v=0;kam={}
for k in sorted(dil,key=lambda k:-dil[k][2].shape[0]):
    h,w=dil[k][2].shape
    if x+w+2>W:y+=v;x=v=0
    kam[k]=(x+1,y+1);x+=w+2;v=max(v,h+2)
H=int(np.ceil((y+v)/4)*4);A=np.zeros((H,W));J={}
for k,(px,py) in kam.items():
    hx,hz,a=dil[k];h,w=a.shape;b=np.pad(a,1,mode='edge');A[py-1:py+h+1,px-1:px+w+1]=b;q=dict(r=[px,py,w,h],h=[round(float(hx),3),round(float(hz),3)])
    if k in R:q['k']=R[k]
    J[k.split(':')[-1]]=q
im=(np.clip(A,0,1)*255+.5).astype(np.uint8);Image.fromarray(np.dstack([im]*3)).save('public/nova/t/dotyk.webp',quality=88,method=6);json.dump(dict(a=[W,H],d=J),open('public/nova/t/dotyk.json','w'),separators=(',',':'))
import os;print('arch',W,H,os.path.getsize('public/nova/t/dotyk.webp')//1024,'kB',os.path.getsize('public/nova/t/dotyk.json')//1024,'kB')
