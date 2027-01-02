# Vrtulník EC135 (Kryštof 01, Letecká služba Policie ČR) z modelu FlightGear (FGMEMBERS/ec135, Heiko Schulz, GPL v2) v /tmp/fg/ec135.
# python3 vrtulnik.py  ->  /tmp/fg/out/vrt-ec135.glb (surový tvar), public/m4/vrt-ec135.json (míry a osy rotorů), public/m4/vrt-ec135.webp (nátěr)
# Komprese a hrubší verze: node vrt_glb.mjs (v /tmp/fg/node). Nátěr se kreslí v metrech na tvaru (z dozadu od přídě, y nahoru), ne v rozvinuté textuře.
# Předlohou nátěru byly snímky OK-BYA a OK-BYD na Wikimedia Commons (seznam v docs/letadla.md), žádný v nátěru není.
import sys,os,json,struct
import numpy as np
from PIL import Image,ImageDraw,ImageFont
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from ac import load
import stavba as B
FG='/tmp/fg/ec135/Models/';R=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../../..');OUT=R+'/public/m4/'
ZEM=1.67;MAST=3.023                      # vysoké lyžiny dosedají 1,67 m pod počátkem předlohy; počátek tvaru je na zemi pod stěžněm rotoru
TELO='fuselage backdoor.L backdoor.R frontdoor.L frontdoor.R nose reardoor_win.L reardoor_win.R rotorcap nonIBF Plane buckle triangle highskid'.split()
SKLO='windscreen frontdoorglas.L frontdoorglas.R backdoorglas.L backdoorglas.R glas rearwin.L rearwin.R'.split()
KOV={'antenna':(.16,.17,.18),'exhaust':(.20,.19,.18),'engine':(.10,.10,.11)}
hx=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)],float)
def dily(f,jmena):
    m,o=load(f);D={}
    for q in o:
        if q['name'] in jmena and q['surfs']:
            r=B.rohy(q,m)
            if r is not None:D[q['name']]=r
    return D
pos=lambda P:P+np.array([0,ZEM,-MAST])
def tvar():
    A=dily(FG+'ec135.ac',set(TELO)|set(SKLO)|set(KOV)|{'Tblade'});Rr=dily(FG+'rotors/mainrotor.ac',{f'blade{i}{s}' for i in'1234' for s in('','a','b','c','d')}|{'Flexbeam','mastandswashplate','scissor','Cylinder.001'}|{f'pitchlink{i}' for i in'1234'})
    M={}
    def pridej(n,P,N,U=None,C=None):
        k=len(P)*3;u=np.zeros((k,2)) if U is None else np.stack([U[...,0],1-U[...,1]],-1).reshape(-1,2);c=np.ones((k,3)) if C is None else np.repeat(np.array(C,float)[None],k,0)
        a=M.setdefault(n,[[],[],[],[]]);a[0].append(P.reshape(-1,3));a[1].append(N.reshape(-1,3));a[2].append(u);a[3].append(c)
    for n in TELO:P,N,U,_,_=A[n];pridej('telo',pos(P),N,U)
    for n in SKLO:P,N,_,_,_=A[n];pridej('sklo',pos(P),N)
    for n,c in KOV.items():P,N,_,_,_=A[n];pridej('kov',pos(P),N,C=c)
    for n,(P,N,_,_,_) in Rr.items():pridej('rotor',P,N,C=(.11,.115,.12) if n.startswith('blade') else (.30,.31,.32))
    zc=np.array([-.0975705,.8773625,8.863155]);P,N,_,_,_=A['Tblade'];pridej('zadni',P-zc,N,C=(.13,.135,.14))
    M={n:[np.concatenate(x).astype(np.float32) for x in a] for n,a in M.items()}
    T=M['telo'][0];info=dict(L=12.16,SP=10.2,HH=round(float(T[:,1].max()),3),delka=round(float(T[:,2].max()-T[:,2].min()),3),z0=round(float(T[:,2].min()),3),z1=round(float(T[:,2].max()),3),R=.8,FT=round(1.3+ZEM,3),FB=round(-.85+ZEM,3),
        rotor=[0,round(1.801+ZEM,4),0,-5],polomer=round(float(np.hypot(M['rotor'][0][:,0],M['rotor'][0][:,2]).max()),3),zadni=[round(float(zc[0]),4),round(float(zc[1]+ZEM),4),round(float(zc[2]-MAST),4)],polomerZ=round(float(np.hypot(M['zadni'][0][:,1],M['zadni'][0][:,2]).max()),3),troj={n:len(a[0])//3 for n,a in M.items()})
    # surový GLB: jeden uzel na díl, bez indexů (svaří se v vrt_glb.mjs)
    bufs=[];acc=[];views=[];nodes=[];meshes=[];off=0
    def view(a,typ,comp):
        nonlocal off
        b=a.tobytes();views.append(dict(buffer=0,byteOffset=off,byteLength=len(b)));acc.append(dict(bufferView=len(views)-1,componentType=comp,count=len(a),type=typ,**(dict(min=a.min(0).tolist(),max=a.max(0).tolist()) if typ=='VEC3' and comp==5126 else {})));bufs.append(b);off+=len(b);p=(-len(b))%4;bufs.append(b'\0'*p);off+=p;return len(acc)-1
    for n,(P,N,U,C) in M.items():
        at=dict(POSITION=view(P,'VEC3',5126),NORMAL=view(N,'VEC3',5126),COLOR_0=view(C.astype(np.float32),'VEC3',5126))
        if n=='telo':at['TEXCOORD_0']=view(U,'VEC2',5126)
        meshes.append(dict(name=n,primitives=[dict(attributes=at)]));nodes.append(dict(name=n,mesh=len(meshes)-1))
    bin_=b''.join(bufs);J=json.dumps(dict(asset=dict(version='2.0'),scene=0,scenes=[dict(nodes=list(range(len(nodes))))],nodes=nodes,meshes=meshes,accessors=acc,bufferViews=views,buffers=[dict(byteLength=len(bin_))])).encode();J+=b' '*((-len(J))%4)
    open('/tmp/fg/out/vrt-ec135.glb','wb').write(struct.pack('<4sII',b'glTF',2,12+8+len(J)+8+len(bin_))+struct.pack('<I4s',len(J),b'JSON')+J+struct.pack('<I4s',len(bin_),b'BIN\0')+bin_)
    json.dump(info,open(OUT+'vrt-ec135.json','w'),separators=(',',':'));print(info);return A
# ---- nátěr
def poloha(A,W=2048,H=1024):
    """pro každý bod textury poloha na tvaru (x vpravo, y nahoru, z od přídě dozadu v metrech předlohy) a číslo dílu"""
    X=np.full((H,W,3),np.nan,np.float32);K=np.full((H,W),-1,np.int16)
    for ki,n in enumerate(TELO):
        P,_,U,_,_=A[n]
        for p,u in zip(P,U):
            q=np.stack([u[:,0]*W,(1-u[:,1])*H],1);x0,y0=np.floor(q.min(0)-1).astype(int);x1,y1=np.ceil(q.max(0)+1).astype(int);x0,y0=max(x0,0),max(y0,0);x1,y1=min(x1,W-1),min(y1,H-1)
            if x1<x0 or y1<y0:continue
            gx,gy=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5);d=(q[1,1]-q[2,1])*(q[0,0]-q[2,0])+(q[2,0]-q[1,0])*(q[0,1]-q[2,1])
            if abs(d)<1e-9:continue
            a=((q[1,1]-q[2,1])*(gx-q[2,0])+(q[2,0]-q[1,0])*(gy-q[2,1]))/d;b=((q[2,1]-q[0,1])*(gx-q[2,0])+(q[0,0]-q[2,0])*(gy-q[2,1]))/d;c=1-a-b;m=(a>=-.6/max(1,x1-x0))&(b>=-.6/max(1,x1-x0))&(c>=-.6/max(1,x1-x0));e=1.5/ max(3.,np.sqrt(abs(d)));m=(a>=-e)&(b>=-e)&(c>=-e)
            X[y0:y1+1,x0:x1+1][m]=(a[...,None]*p[0]+b[...,None]*p[1]+c[...,None]*p[2])[m];K[y0:y1+1,x0:x1+1][m]=ki
    return X,K
mek=lambda d,w=.012:np.clip(np.nan_to_num(d,nan=-9.)/w+.5,0,1)
def napis(t,vyska,font,barva,obrys=None,so=0):
    f=ImageFont.truetype(font,200);bb=f.getbbox(t,stroke_width=so);im=Image.new('RGBA',(bb[2]-bb[0]+20,bb[3]-bb[1]+20),(0,0,0,0));d=ImageDraw.Draw(im);d.text((10-bb[0],10-bb[1]),t,font=f,fill=tuple(int(v) for v in hx(barva))+(255,),stroke_width=so,stroke_fill=None if obrys is None else tuple(int(v) for v in hx(obrys))+(255,));cap=f.getbbox('H')[3]-f.getbbox('H')[1];return im,vyska/cap
def nater(A):
    W,H=2048,1024;X,K=poloha(A,W,H);zn=~np.isnan(X[...,0]);x,y,z=(np.nan_to_num(X[...,i]) for i in range(3));B=np.asarray(Image.open(FG+'WhiteDefault.png').convert('RGB')).astype(float)/255;base=B.mean(2)
    # předloha má v bílém nátěru barevné čmáranice (ukázka pro malíře): co je syté, bereme jako bílou, černé rámy oken a spáry zůstávají
    from scipy.ndimage import maximum_filter
    base=np.where(maximum_filter((B.max(2)-B.min(2)>.28).astype(float),7)>0,1.,base);l=np.clip(base/np.percentile(base[zn],90),0,1.04)[...,None]
    MODRA,STRIBRO,BILA=hx('#1f5aa8'),hx('#cdd2d8'),hx('#e9ebee');o=np.tile(MODRA,(H,W,1))
    def vrstva(m,c):
        nonlocal o
        m=np.clip(m,0,1)[...,None];o=o*(1-m)+np.asarray(c,float)*m
    bok=np.abs(x)>.22
    # stříbrný pás po boku: od přídě pod okny dozadu, za zadními dveřmi klesá k břichu pod ocasním nosníkem
    yc=np.interp(z,[-.2,.3,1.2,2.8,3.6,4.5,5.3],[-.30,-.27,-.23,-.22,-.36,-.56,-.74]);w=np.interp(z,[-.2,.2,1.0,2.8,4.5,5.3],[.02,.09,.16,.18,.15,.10])
    vrstva(mek(w-np.abs(y-yc),.01)*bok*(z<5.35)*(z>-.12),STRIBRO)
    # kýl: bílá špička; koncové desky vodorovné plochy světlé
    vrstva(mek(y-2.36,.01)*(z>8.2),BILA);vrstva((np.abs(x)>1.27)*(z>6.6)*(z<8.0)*1.,BILA)
    for n,c in(('highskid','#b4b8bd'),('rotorcap','#c3c7cc')):vrstva((K==TELO.index(n))*1.,hx(c))
    # znak letectva na kořeni ocasního nosníku: modrá výseč míří ve směru letu
    dz,dy=z-5.78,y-.67;r=np.hypot(dz,dy);a=np.degrees(np.arctan2(dy,-dz))%360;kruh=mek(.135-r,.008)*(np.abs(x)>.1)
    vrstva(kruh,BILA);vrstva(kruh*((a<60)|(a>=300)),hx('#11457e'));vrstva(kruh*((a>=180)&(a<300)),hx('#d7141a'))
    o=o*l
    # nápis POLICIE po obou bocích nad zadními dveřmi (čte se zleva doprava na obou stranách)
    im,k=napis('POLICIE',.105,'/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf','#ffffff');T=np.asarray(im).astype(float)/255;th,tw=T.shape[:2];z0,yt=2.555,1.155
    for s in(-1,1):
        u=((z-z0)/k if s<0 else (z0+tw*k-z)/k);v=(yt-y)/k;m=(np.sign(x)==s)*(np.abs(x)>.42)*(K==TELO.index('fuselage'))*(u>=0)*(u<tw-1)*(v>=0)*(v<th-1)*zn;ui=np.clip(u,0,tw-1).astype(int);vi=np.clip(v,0,th-1).astype(int);al=T[vi,ui,3]*m;o=o*(1-al[...,None])+T[vi,ui,:3]*255*al[...,None]
    o[~zn]=MODRA*.9;Image.fromarray(np.clip(o,0,255).astype(np.uint8)).save(OUT+'vrt-ec135.webp',quality=88,method=6);print('nátěr',os.path.getsize(OUT+'vrt-ec135.webp')//1024,'kB, pokryto',round(float(zn.mean()),3))
if __name__=='__main__':
    A=tvar()
    if '--tvar' not in sys.argv:nater(A)
