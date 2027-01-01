# Malování archu: nátěr se kreslí v metrech na boku letadla a teprve pak promítne na rozvinutý plášť. Nápisy jdou po povrchu, pruhy podle výšky.
import math,os
import numpy as np
from PIL import Image,ImageDraw,ImageFont
from scipy import ndimage as nd
from tvar import W,H,HT,HK,HG
PF=os.environ.get('PISMA68','/tmp/f68/t/')      # písma z balíčků @fontsource (OFL), převedená z woff2; latin a latin-ext jsou zvlášť
def pis(jm,rez=400):
    from fontTools.ttLib import TTFont
    fs=[PF+f'{jm}-{k}-{rez}-normal.ttf' for k in('latin','latin-ext','cyrillic')] if jm[0]!='/' else [jm];fs=[f for f in fs if os.path.exists(f)];cm=[set(TTFont(f).getBestCmap()) for f in fs]
    def g(v):
        L=[ImageFont.truetype(f,v) for f in fs];return lambda c:next((l for l,k in zip(L,cm) if ord(c) in k),L[0])
    return g
def napis(t,f,mez=0.,sklon=0.,v=400,velke=1.):     # maska nápisu, výška odpovídá verzálkám; mez = prostrkání v násobku verzálky; velke: větší první písmeno slova
    F=f(v);F2=f(int(v*velke));b=F('H').getbbox('H');cap=b[3]-b[1];x=40.;m=Image.new('L',(int(sum(F2(c).getlength(c) for c in t)+len(t)*mez*cap)+400,int(v*3)),0);d=ImageDraw.Draw(m);Y=int(v*1.2);zac=True
    for c in t:
        G=(F2 if zac and velke!=1 else F)(c);bb=(F2 if zac and velke!=1 else F)('H').getbbox('H')[3];d.text((x,Y-bb),c,font=G,fill=255);x+=G.getlength(c)+mez*cap;zac=c==' '
    if sklon:m=m.transform(m.size,Image.AFFINE,(1,sklon,-sklon*Y,0,1,0),Image.BICUBIC)
    a=np.asarray(m);xs=np.flatnonzero(a.max(0)>30);y0=Y-cap;pad=int(cap*.55);return a[y0-pad:Y+pad,xs[0]:xs[-1]+1],cap,pad
class Arch:
    def __init__(s,tr,zak=(232,232,228)):
        s.tr=tr;s.o=np.ones((H,W,3),np.float32)*np.array(zak,np.float32);s.kov=np.zeros((H,W),np.float32);s.dr=np.full((H,W),.42,np.float32)
        S=(np.arange(W)+.5)/W*tr.L;w=(np.arange(HT)+.5-4)/(HT-8);F=-2*np.pi*w;S_,F_=np.meshgrid(S,F);P=tr.bod(S_,F_);s.S,s.X,s.Y=S_,P[...,0],P[...,1];s.ll=s.X<0
        d=np.linalg.norm(np.diff(P[...,:2],axis=0),axis=-1);a=np.concatenate([np.zeros((1,W)),np.cumsum(d,0)]);s.A=a;s.px=tr.L/W
        s.r=(slice(0,HT),slice(0,W))
    def obl(s,y0):                                 # délka po povrchu od výšky y0 nahoru, na obou bocích
        o=np.zeros_like(s.Y)
        for strana in(True,False):
            h=HT//2;ys=s.Y[:h] if strana else s.Y[h:];a=s.A[:h] if strana else s.A[h:]
            j=np.abs(ys-y0);br=np.argmin(j,0);a0=a[br,np.arange(W)];q=(a-a0)*(1 if strana else -1)
            if strana:o[:h]=q
            else:o[h:]=q
        return o
    def dej(s,m,c,kov=None,dr=None,r=None):        # m: krytí 0..1
        r=r or s.r;m=np.clip(m,0,1);o=s.o[r];o[:]=o*(1-m[...,None])+np.array(c,np.float32)*m[...,None]
        if kov is not None:k=s.kov[r];k[:]=k*(1-m)+kov*m
        if dr is not None:k=s.dr[r];k[:]=k*(1-m)+dr*m
    hr=staticmethod(lambda v,p=.011:np.clip(v/p+.5,0,1))
    def pod(s,f):return s.hr(f(s.S)-s.Y if callable(f) else f-s.Y)
    def pas(s,a,b,s0=-1,s1=99):                    # pruh mezi výškami a,b (čísla nebo funkce délky)
        fa=a(s.S) if callable(a) else a;fb=b(s.S) if callable(b) else b;return s.hr(s.Y-fa)*s.hr(fb-s.Y)*s.hr(s.S-s0)*s.hr(s1-s.S)
    def mnoh(s,body,strana=0,ss=3,m=260):           # mnohoúhelník v (s, y) na boku; vyhlazené krytí
        B=np.array(body,float);a,b=B.min(0)-.05,B.max(0)+.05;I=Image.new('L',(int((b[0]-a[0])*m)+2,int((b[1]-a[1])*m)+2));ImageDraw.Draw(I).polygon([((x-a[0])*m,(b[1]-y)*m) for x,y in B],fill=255);g=nd.gaussian_filter(np.asarray(I).astype(np.float32)/255,1.4)
        q=nd.map_coordinates(g,[(b[1]-s.Y)*m,(s.S-a[0])*m],order=1,cval=0);return q*(1 if not strana else (s.ll if strana<0 else ~s.ll))
    def text(s,t,f,s0,y0,cap,c,strana=0,zarov='l',sirka=None,mez=0.,sklon=0.,velke=1.,kryti=1.,tuk=0.):
        """Nápis po povrchu: s0 = okraj nebo střed podle zarov, y0 = výška účaří na boku, cap = výška verzálek v metrech. Vpravo se čte od přídě dozadu zrcadlově správně."""
        m,cp,pad=napis(t,f,mez,sklon,velke=velke);m=nd.grey_dilation(m,(1+2*int(tuk*cp),)*2) if tuk else m;k=cp/cap;w=m.shape[1]/k;kx=k if sirka is None else m.shape[1]/sirka;w=w if sirka is None else sirka;g=nd.gaussian_filter(m.astype(np.float32)/255,max(.1,k*s.px*.36));A=s.obl(y0)
        for st in(-1,1):
            if strana and st!=strana:continue
            l=s0 if zarov=='l' else s0-w/2 if zarov=='c' else s0-w
            u=(s.S-l)*kx if st<0 else (l+w-s.S)*kx;v=(m.shape[0]-pad)-A*k;q=nd.map_coordinates(g,[v,u],order=1,cval=0)*(s.ll if st<0 else ~s.ll);s.dej(q*kryti,c,0,.42)
        return l,w
    def obr(s,im,s0,y0,vys,strana=0,zrc=True):      # obrázek RGBA (levý dolní roh s0,y0); vpravo se nezrcadlí obsah
        q=np.asarray(im.convert('RGBA')).astype(np.float32);k=q.shape[0]/vys;w=q.shape[1]/k;A=s.obl(y0);q=nd.gaussian_filter(q,(max(.1,k*s.px*.36),)*2+(0,))
        for st in(-1,1):
            if strana and st!=strana:continue
            u=(s.S-s0)*k if (st<0 or not zrc) else (s0+w-s.S)*k;v=q.shape[0]-A*k;M=(s.ll if st<0 else ~s.ll);a=nd.map_coordinates(q[...,3],[v,u],order=1,cval=0)*M/255;c=np.stack([nd.map_coordinates(q[...,i],[v,u],order=1,mode='nearest') for i in range(3)],-1);a=np.clip(a,0,1);o=s.o[s.r];o[:]=o*(1-a[...,None])+c*a[...,None]
    def okraj(s,S0,y,tvar,sir=.03,c=(150,150,150),strana=0,kov=.5):   # rámeček okna
        K=np.array(tvar);R=np.hypot(*K.T).max()+sir;A=s.obl(y);d=np.hypot(s.S-S0,A);an=np.arctan2(A,s.S-S0);T=np.arctan2(K[:,1],K[:,0]);i=np.argsort(T);r=np.interp(an,np.r_[T[i]-2*np.pi,T[i],T[i]+2*np.pi],np.tile(np.hypot(*K[i].T),3));m=s.hr(d-r+.02)*s.hr(r+sir-d)*(d<R+.1);s.dej(m*(1 if not strana else (s.ll if strana<0 else ~s.ll)),c,kov,.4)
    def cary(s,S0=None,y=None,s0=0,s1=99,y0=-9,y1=9,c=.80,sir=.012):   # spára: ztmaví podklad
        m=(s.hr(sir/2+.006-np.abs(s.S-S0))*s.hr(s.Y-y0)*s.hr(y1-s.Y)) if S0 is not None else s.hr(sir/2+.006-np.abs(s.Y-y))*s.hr(s.S-s0)*s.hr(s1-s.S);s.o[s.r]*=(1-(1-c)*m)[...,None]
    def dvere(s,S0,y0,w,h,r=.14,strana=-1,c=.62,sir=.016):
        A=s.obl(y0+h/2);x=np.abs(s.S-S0)-(w/2-r);z=np.abs(A)-(h/2-r);d=np.hypot(np.maximum(x,0),np.maximum(z,0))+np.minimum(np.maximum(x,z),0)-r;m=s.hr(sir/2+.006-np.abs(d))*(s.ll if strana<0 else ~s.ll) if strana else s.hr(sir/2+.006-np.abs(d));s.o[s.r]*=(1-(1-c)*m)[...,None]
    # ---- kýl
    def kyl(s,box):
        y0,y1,a,b=box;s.kb=box;X=(np.arange(960)+.5-4)/952*(b-a)+a;Y=y1-(np.arange(HK)+.5-4)/(HK-8)*(y1-y0);s.KS,s.KY=np.meshgrid(X,Y);s.kr=[(slice(HT,HT+HK),slice(x,x+960)) for x in(0,960)]
    def kdej(s,m,c,kov=None,dr=None,strana=0):
        for i,r in enumerate(s.kr):
            if not strana or (strana>0)==bool(i):s.dej(m,c,kov,dr,r)
    def kmnoh(s,body,m=260):
        B=np.array(body,float);a,b=B.min(0)-.05,B.max(0)+.05;I=Image.new('L',(int((b[0]-a[0])*m)+2,int((b[1]-a[1])*m)+2));ImageDraw.Draw(I).polygon([((x-a[0])*m,(b[1]-y)*m) for x,y in B],fill=255);g=nd.gaussian_filter(np.asarray(I).astype(np.float32)/255,1.2);return nd.map_coordinates(g,[(b[1]-s.KY)*m,(s.KS-a[0])*m],order=1,cval=0)
    def ktext(s,t,f,s0,y0,cap,c,sirka=None,mez=0.,sklon=0.,zarov='c',strana=0):
        m,cp,pad=napis(t,f,mez,sklon);k=cp/cap;w=m.shape[1]/k if sirka is None else sirka;kx=m.shape[1]/w;px=(s.kb[3]-s.kb[2])/952;g=nd.gaussian_filter(m.astype(np.float32)/255,max(.1,k*px*.36));l=s0-w/2 if zarov=='c' else s0
        for i,st in enumerate((-1,1)):
            if strana and st!=strana:continue
            u=(s.KS-l)*kx if st<0 else (l+w-s.KS)*kx;v=(m.shape[0]-pad)-(s.KY-y0)*k;s.dej(nd.map_coordinates(g,[v,u],order=1,cval=0),c,0,.45,s.kr[i])
    def kcara(s,a,b,c=.72,sir=.014):                # spára na kýlu z bodu do bodu
        a,b=np.array(a,float),np.array(b,float);d=b-a;l=np.hypot(*d);t=np.clip(((s.KS-a[0])*d[0]+(s.KY-a[1])*d[1])/l**2,0,1);q=np.hypot(s.KS-a[0]-t*d[0],s.KY-a[1]-t*d[1]);m=s.hr(sir/2+.005-q)
        for r in s.kr:s.o[r]*=(1-(1-c)*m)[...,None]
    def vlajka(s,s0,y0,w,h,strana=0,kreslit=None): # československá vlajka: klín vždy k přídi (žerďová strana)
        m=(s.KS-s0)/w;n=(s.KY-y0)/h;px=(s.kb[3]-s.kb[2])/952;q=lambda v,d:np.clip(v*d/px+.5,0,1);I=q(m,w)*q(1-m,w)*q(n,h)*q(1-n,h);s.kdej(I,(238,238,234),0,.45,strana);s.kdej(I*q(.5-n,h),(206,32,40),0,.45,strana);s.kdej(I*q(.5-m-np.abs(n-.5),w*.7),(28,52,110),0,.45,strana)
    # ---- gondoly: x po délce 0..1, v po obvodu (0 dole, .5 nahoře)
    def gond(s):q=(np.arange(576)+.5-4)/568;w=(np.arange(HK)+.5-4)/(HK-8);s.GQ,s.GW=np.meshgrid(q,w);s.gr=[(slice(HT,HT+HK),slice(x,x+576)) for x in(1920,2496)]
    def gdej(s,m,c,kov=None,dr=None,strana=0):
        for i,r in enumerate(s.gr):
            if not strana or (strana>0)==bool(i):s.dej(m,c,kov,dr,r)
    def gtext(s,t,f,q0,w0,L,obv,cap,c,sirka=None,mez=0.,sklon=0.,vnejsi=True):   # L délka gondoly, obv obvod v metrech; nápis na vnějším boku
        m,cp,pad=napis(t,f,mez,sklon);k=cp/cap;w=m.shape[1]/k if sirka is None else sirka;kx=m.shape[1]/w;g=nd.gaussian_filter(m.astype(np.float32)/255,max(.1,k*L/568*.36))
        for i,st in enumerate((-1,1)):             # vlevo je vnější bok v=.25, vpravo v=.75
            u=(s.GQ*L-q0)*kx if st<0 else (q0+w-s.GQ*L)*kx;up=(s.GW-.25)*obv if st<0 else (.75-s.GW)*obv;v=(m.shape[0]-pad)-(up-w0)*k;s.dej(nd.map_coordinates(g,[v,u],order=1,cval=0),c,0,.42,s.gr[i])
    # ---- plechy: jemné rozdíly mezi plechy, špína podél spodku, spáry po obvodu
    def plechy(s,spary,podel=(),sila=.05,seed=3):
        rng=np.random.default_rng(seed);k=s.kov[s.r];S=s.S;v=np.r_[0,sorted(spary),99];w=np.r_[-99,sorted(podel),99];i=np.searchsorted(v,S);j=np.searchsorted(w,s.Y);t=rng.normal(0,1,(len(v)+1,len(w)+1,2));q=t[i,j,(s.ll).astype(int)];s.o[s.r]*=(1+q*sila*(.25+.75*k))[...,None];s.dr[s.r]+=q*.035*k
        for a in spary:s.cary(a,c=.86)
        for b in podel:s.cary(None,b,c=.90,s0=spary[0],s1=spary[-1])
    def spina(s,m,c=(92,88,80),kryti=.3):
        rng=np.random.default_rng(5);n=nd.gaussian_filter(rng.normal(0,1,(HT,W)),(3,60));n=n/n.std();s.dej(np.clip(m*(.6+.35*n),0,1)*kryti,c)
    def uloz(s,cesta,q=86):
        o=np.clip(s.o,0,255).astype(np.uint8);Image.fromarray(o).save(cesta+'.webp',quality=q,method=6);k=np.stack([np.full((H,W),255.),np.clip(s.dr,.05,1)*255,np.clip(s.kov,0,1)*255],-1).astype(np.uint8);Image.fromarray(k).resize((W//4,H//4),Image.BOX).save(cesta+'-kov.webp',quality=80,method=6);return o
# ---- arch detailů 2048 × 1536: křídlo shora a zdola, výškovka shora a zdola, vpravo dole políčka povrchů
class Detaily:
    A=(2048,1536)
    def __init__(s,k,v,barva=(186,189,192),kov=.80,dr=.34):        # k: (x1, s0, s1) křídla, v: totéž výškovky
        from casti import TR;s.k,s.v=k,v;w,h=s.A;s.o=np.ones((h,w,3),np.float32)*np.array(barva,np.float32);s.m=np.full((h,w),kov,np.float32);s.d=np.full((h,w),dr,np.float32);s.R=dict(kh=(0,0,1024,960),kd=(1024,0,1024,960),vh=(0,960,700,540),vd=(700,960,700,540))
        for i,(n,(r,m)) in enumerate(TR.items()):x=w-(i+1)*24;s.o[h-24:,x:x+24]=255;s.d[h-24:,x:x+24]=r;s.m[h-24:,x:x+24]=m
        s.G={}
        for n,(x0,y0,a,b) in s.R.items():
            X1,S0,S1=k if n[0]=='k' else v;X=(np.arange(a)+.5-3)/(a-6)*X1;S=(np.arange(b)+.5-3)/(b-6)*(S1-S0)+S0;s.G[n]=np.meshgrid(X,S)
    def uv(s,jm):
        X1,S0,S1=s.k if jm=='k' else s.v;w,h=s.A
        def f(X,U,z,P):x0,y0,a,b=s.R[jm+('h' if z>0 else 'd')];return np.stack([(x0+3+np.clip(np.abs(P[...,0])/X1,0,1)*(a-6))/w,(y0+3+np.clip((P[...,2]-S0)/(S1-S0),0,1)*(b-6))/h],-1)
        return f
    def r(s,n):x0,y0,a,b=s.R[n];return slice(y0,y0+b),slice(x0,x0+a)
    def px(s,n):return (s.k if n[0]=='k' else s.v)[0]/s.R[n][2]
    def dej(s,n,m,c,kov=None,dr=None):
        r=s.r(n);m=np.clip(m,0,1);o=s.o[r];o[:]=o*(1-m[...,None])+np.array(c,np.float32)*m[...,None]
        for p,v in((s.m,kov),(s.d,dr)):
            if v is not None:q=p[r];q[:]=q*(1-m)+v*m
    def cara(s,n,a,b,c=.7,sir=.03):
        X,S=s.G[n];a,b=np.array(a,float),np.array(b,float);d=b-a;t=np.clip(((X-a[0])*d[0]+(S-a[1])*d[1])/(d@d),0,1);q=np.hypot(X-a[0]-t*d[0],S-a[1]-t*d[1]);p=s.px(n);m=np.clip((sir/2-q)/p+.9,0,1)*min(1,sir/p*1.1);s.o[s.r(n)]*=(1-(1-c)*m)[...,None]
    def plechy(s,n,kr,zebra,podelu=(.12,.40,.62),sila=.05,seed=1):   # kr: Kridlo, zebra: řezy x, podelu: spáry podle hloubky
        X,S=s.G[n];a,b=kr.g(X)[:2];u=(S-a)/np.maximum(b-a,.01);rng=np.random.default_rng(seed);z=np.r_[-9,sorted(zebra),99];i=np.searchsorted(z,X);j=np.searchsorted(np.r_[-9,podelu,99],u);t=rng.normal(0,1,(len(z)+1,len(podelu)+3));s.o[s.r(n)]*=(1+t[i,j]*sila)[...,None];s.d[s.r(n)]+=t[j,i%(t.shape[1])]*.02 if False else 0
        for x in zebra:g=kr.g(x);s.cara(n,(x,g[0]),(x,g[1]),.84,.02)
        xs=np.linspace(kr.r[0,0],kr.r[-1,0],24)
        for q in podelu:
            for x0,x1 in zip(xs[:-1],xs[1:]):A,B=kr.g(x0),kr.g(x1);s.cara(n,(x0,A[0]+q*(A[1]-A[0])),(x1,B[0]+q*(B[1]-B[0])),.84,.02)
    def sparau(s,n,kr,x0,x1,u,c=.45,sir=.05):
        xs=np.linspace(x0,x1,8)
        for a,b in zip(xs[:-1],xs[1:]):A,B=kr.g(a),kr.g(b);s.cara(n,(a,A[0]+u*(A[1]-A[0])),(b,B[0]+u*(B[1]-B[0])),c,sir)
    def sparax(s,n,kr,x,u0,u1,c=.45,sir=.05):g=kr.g(x);s.cara(n,(x,g[0]+u0*(g[1]-g[0])),(x,g[0]+u1*(g[1]-g[0])),c,sir)
    def nabezka(s,n,kr,u=.05,c=(206,208,211),kov=.9,dr=.22):X,S=s.G[n];a,b=kr.g(X)[:2];q=(S-a)/np.maximum(b-a,.01);s.dej(n,np.clip((u-q)/.006,0,1),c,kov,dr)
    def uloz(s,cesta,q=86):
        Image.fromarray(np.clip(s.o,0,255).astype(np.uint8)).save(cesta+'.webp',quality=q,method=6);k=np.stack([np.full(s.d.shape,255.),np.clip(s.d,.05,1)*255,np.clip(s.m,0,1)*255],-1).astype(np.uint8);Image.fromarray(k).resize((s.A[0]//2,s.A[1]//2),Image.NEAREST).save(cesta+'-kov.webp',quality=88,method=6)
