# Stavebnice letadel pro Květen 1968: plášť trupu, křídla s kormidly, gondoly, podvozek a skla přímo z naměřených stanic výkresu.
# Souřadnice: s = metry od přídě dozadu, x doprava, y nahoru od osy trupu (střed válcové části). Ve scéně je z = s − L/2, příď tedy míří do −z.
import json,math
import numpy as np
from scipy.interpolate import PchipInterpolator
W,HT,HK,HG=3072,896,640,256;H=HT+HK+HG          # stejné rozvržení archu jako dnešní letadla (nova/tools/letadla/siroke.py): trup, kýl, gondoly, dole drobnosti
DR=dict(lak=0,det=0,kov=1,guma=4,sklo=5,vetrak=6,vir=7,vrtule=8)
deg=math.pi/180
nrm=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def r_(p,c,a,t):a=np.array(a,float);a/=np.linalg.norm(a);return dict(k='r',p=p,c=[round(float(v),5) for v in c],a=a.round(6).tolist(),t=[[x,round(y*deg,5)] for x,y in t])
def t_(p,a,t):a=np.array(a,float);l=np.linalg.norm(a);return dict(k='t',p=p,a=(a/l).round(6).tolist(),t=[[x,round(y*l,5)] for x,y in t])
def toc(p,c,a=(-1,0,0)):return dict(k='r',p=p,c=[round(float(v),5) for v in c],a=list(a),t=[[0,0],[1,1]])
class Hladka:                                     # hladká křivka po délce; u špičky a ocasu se chová jako odmocnina, takže konce jsou oblé
    def __init__(s,b,L,ob=(1,1)):b=np.array(b,float);s.L=L;s.ob=ob;s.f=PchipInterpolator(s.m(b[:,0]),b[:,1])
    def m(s,x):x=np.clip(np.asarray(x,float),0,s.L);return s.ob[0]*np.sqrt(x)+s.ob[1]*(math.sqrt(s.L)-np.sqrt(s.L-x))+.05*x
    def __call__(s,x):return s.f(s.m(x))
class Trup:
    """Plášť: stanice (s, vršek, spodek, půl šířky, výška největší šířky nebo None)."""
    def __init__(s,st,ob=(1,1),sup=None):
        st=[(a,b,c,d,(b+c)/2 if e is None else e) for a,b,c,d,e in st];s.L=st[-1][0];s.S=[q[0] for q in st];f=lambda i:Hladka([(q[0],q[i]) for q in st],s.L,ob);s.top,s.bot,s.hw,s.ym=f(1),f(2),f(3),f(4);s.sup=sup or (lambda x:2.+0*x)
    def bod(s,S,F):                               # F = úhel od břicha: 0 břicho, π/2 vpravo... záporné vlevo, π hřbet
        S,F=np.broadcast_arrays(np.asarray(S,float),np.asarray(F,float));a=np.maximum(s.hw(S),1e-4);y0=s.ym(S);sn,cs=np.sin(F),-np.cos(F);b=np.maximum(np.where(cs>0,s.top(S)-y0,y0-s.bot(S)),1e-4);n=s.sup(S);r=(np.abs(sn/a)**n+np.abs(cs/b)**n)**(-1/n);return np.stack([r*sn,y0+r*cs,S],-1)
    def nor(s,S,F,e=4e-3):
        S=np.asarray(S,float);d1=s.bod(np.minimum(S+e,s.L),F)-s.bod(np.maximum(S-e,0),F);d2=s.bod(S,F+e)-s.bod(S,F-e);return nrm(np.cross(d2,d1))
    def uhelY(s,S,y,strana):                      # úhel, pod kterým má povrch danou výšku
        F=np.linspace(0,math.pi,721);P=s.bod(np.full(721,S),F);return strana*float(np.interp(y,P[:,1],F))
    def uv(s,S,F):return np.stack([S/s.L,((np.asarray(F)/(2*math.pi)+.5)*(HT-8)+4)/H],-1)   # y=0 v archu je břicho zleva... viz uhel()
class Dil:
    def __init__(s):s.T=dict(P=[],N=[],uv=[],b=[],k=[],C=[],lak=[],name=[]);s.b=[('trup',[])];s._k={}
    def kost(s,jm,ops):
        if not ops:return 0
        key=jm+json.dumps(ops)
        if key not in s._k:s.b.append((jm,ops));s._k[key]=len(s.b)-1
        return s._k[key]
    def tri(s,jm,P,N,uv=None,mat='det',b=0,col=(1,1,1),lak=False):
        P=np.asarray(P,float);N=np.asarray(N,float);a=np.linalg.norm(np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]),axis=1);ok=a>1e-8
        # otočení trojúhelníku podle normál
        fn=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);z=(fn*N.sum(1)).sum(1)<0;P=P.copy();N=N.copy();uv=np.full((len(P),3,2),-1.) if uv is None else np.asarray(uv,float).copy()
        for q in(P,N,uv):q[z]=q[z][:,[0,2,1]]
        P,N,uv=P[ok],N[ok],uv[ok];m=len(P);T=s.T;T['P'].append(P);T['N'].append(N);T['uv'].append(uv);T['b'].append(np.full(m,b));T['k'].append(np.full(m,DR[mat]));T['C'].append(np.ones((m,3))*np.array(col));T['lak'].append(np.full(m,lak));T['name'].append(np.array([jm]*m,dtype=object))
    def sit(s,jm,P,N=None,uv=None,ven=None,**k):  # síť bodů [i,j,3]; ven: bod uvnitř, od kterého míří normály ven
        P=np.asarray(P,float)
        if N is None:N=normaly(P)
        if ven is not None and ((P-np.asarray(ven))*N).sum()<0:N=-N
        q=lambda A:np.concatenate([np.stack([A[:-1,:-1],A[1:,:-1],A[1:,1:]],2).reshape(-1,3,A.shape[-1]),np.stack([A[:-1,:-1],A[1:,1:],A[:-1,1:]],2).reshape(-1,3,A.shape[-1])])
        s.tri(jm,q(P),q(N),None if uv is None else q(np.asarray(uv,float)),**k)
    def vejir(s,jm,stred,kraj,n,uv=None,**k):     # plocha z vějíře (čelo, víko)
        K=np.asarray(kraj,float);m=len(K);P=np.stack([np.broadcast_to(stred,(m-1,3)),K[:-1],K[1:]],1);N=np.broadcast_to(nrm(np.asarray(n,float)),(m-1,3,3));u=None
        if uv is not None:u=np.stack([np.broadcast_to(uv[0],(m-1,2)),uv[1][:-1],uv[1][1:]],1)
        s.tri(jm,P,N,u,**k)
    # ---- jednoduchá tělesa
    def valec(s,jm,p0,p1,r0,r1=None,n=14,vik=True,**k):
        a,b=np.array(p0,float),np.array(p1,float);r1=r0 if r1 is None else r1;d=nrm(b-a);u=nrm(np.cross(d,[0,0,1.] if abs(d[2])<.9 else [1.,0,0]));v=np.cross(d,u);w=np.linspace(0,2*np.pi,n+1);e=np.cos(w)[:,None]*u+np.sin(w)[:,None]*v
        sk=(r0-r1)/max(1e-6,np.linalg.norm(b-a));N=nrm(e+d*sk);s.sit(jm,np.stack([a+e*r0,b+e*r1]),np.stack([N,N]),**k)
        if vik:s.vejir(jm,a,a+e*r0,-d,**k);s.vejir(jm,b,b+e*r1,d,**k)
    def rot(s,jm,stred,osa,prof,n=24,w0=0,w1=2*np.pi,**k):   # rotační těleso: profil [(podél osy, poloměr)]; hrany se dělají zdvojením bodu
        c=np.array(stred,float);d=nrm(np.array(osa,float));u=nrm(np.cross(d,[0,1.,0] if abs(d[1])<.9 else [1.,0,0]));v=np.cross(d,u);w=np.linspace(w0,w1,n+1);e=np.cos(w)[:,None]*u+np.sin(w)[:,None]*v
        kus=[[prof[0]]]
        for p in prof[1:]:
            if p==kus[-1][-1]:kus.append([p])
            else:kus[-1].append(p)
        for q in kus:
            q=np.array(q,float)
            if len(q)<2:continue
            t=np.gradient(q,axis=0);nn=nrm(np.stack([-t[:,1],t[:,0]],1));P=c+q[:,0][:,None,None]*d+q[:,1][:,None,None]*e[None];N=nn[:,0][:,None,None]*d+nn[:,1][:,None,None]*e[None];s.sit(jm,P,N,**k)
    def kvadr(s,jm,c,r,R=None,**k):
        c,r=np.array(c,float),np.array(r,float)/2;R=np.eye(3) if R is None else R
        for ax in range(3):
            for z in(-1,1):
                n=np.zeros(3);n[ax]=z;u=np.zeros(3);u[(ax+1)%3]=1;v=np.zeros(3);v[(ax+2)%3]=1;P=np.array([[c+R@((n+i*u+j*v)*r) for j in(-1,1)] for i in(-1,1)]);s.sit(jm,P,np.broadcast_to(R@n,P.shape),**k)
    def deska(s,jm,body,tl,n,uv=None,**k):         # tenká deska z rovinného mnohoúhelníku, tl = tloušťka ve směru normály
        K=np.asarray(body,float);n=nrm(np.array(n,float));c=K.mean(0);K2=np.vstack([K,K[:1]]);h=n*tl/2
        for z in(1,-1):s.vejir(jm,c+z*h,K2+z*h,z*n,**k)
        for a,b in zip(K2[:-1],K2[1:]):
            t=nrm(np.cross(b-a,n));t=-t if (((a+b)/2-c)@t)<0 else t;s.sit(jm,np.array([[a-h,a+h],[b-h,b+h]]),np.broadcast_to(t,(2,2,3)),**k)
    def hotovo(s):return {k:np.concatenate(v) for k,v in s.T.items()},s.b
def normaly(P,ob=False):
    a=np.gradient(P,axis=0);b=np.gradient(P,axis=1)
    if np.allclose(P[:,0],P[:,-1],atol=1e-6):t=(P[:,1]-P[:,-2])/2;b[:,0]=b[:,-1]=t
    n=np.cross(a,b);l=np.linalg.norm(n,axis=-1)
    bad=l<1e-9
    if bad.any():
        for i,j in zip(*np.nonzero(bad)):
            i2=min(max(i,1),P.shape[0]-2);n[i,j]=n[i2,j] if l[i2,j]>1e-9 else n[i2].sum(0)
    return nrm(n)
def hust(a,b,n,k=1.):t=np.linspace(0,1,n);return a+(b-a)*t**k
# ---- křídlo: řezy (x, náběžka s, odtokovka s, výška, tloušťka/hloubka, zkroucení ve stupních); mezi řezy rovně
def profil(n=15):return .5-.5*np.cos(np.linspace(0,np.pi,n))
def tl(u):return 5*(.2969*np.sqrt(u)-.1260*u-.3516*u*u+.2843*u**3-.1036*u**4)   # NACA čtyřmístná tloušťka na jednotku t/c, odtoková hrana uzavřená
class Kridlo:
    def __init__(s,rez,prohnuti=.012,svisle=False,strana=1,zaklad=(0,0)):
        s.r=np.array([tuple(q)+(0,)*(6-len(q)) for q in rez],float);s.cam=prohnuti;s.sv=svisle;s.st=strana;s.z0=zaklad
    def g(s,x):return [np.interp(x,s.r[:,0],s.r[:,i]) for i in range(1,6)]
    def bod(s,x,u,h):                             # h: +1 horní, −1 spodní povrch, 0 tětiva
        x,u=np.broadcast_arrays(np.asarray(x,float),np.asarray(u,float));a,b,y,t,tw=s.g(x);c=b-a;dy=c*(h*t*tl(u)+s.cam*4*u*(1-u));S=a+u*c;tw=tw*deg;Y=y+dy-(u-.3)*c*np.tan(tw)
        return np.stack([s.z0[0]+dy*1.,y*0+x,S],-1) if s.sv else np.stack([s.st*x,Y,S],-1)
    def kus(s,d,jm,x0,x1,u0=0.,u1=1.,nx=2,nu=13,uv=None,nos=False,vika=(1,1),uh=None,**k):
        xs=np.array([x0]+[q for q in s.r[:,0] if x0+1e-3<q<x1-1e-3]+[x1]);xs=np.unique(np.concatenate([np.linspace(a,b,max(2,int(np.ceil((b-a)/3.5))+1)) for a,b in zip(xs[:-1],xs[1:])]))
        if u0==0:us=profil(2*nu-1)[:nu]*2;us=us*u1
        else:us=np.linspace(u0,u1,max(4,nu//2))
        X,U=np.meshgrid(xs,us,indexing='ij');PH,PD=s.bod(X,U,1),s.bod(X,U,-1);mid=(PH+PD).reshape(-1,3).mean(0)/2;dn=np.array([1.,0,0]) if s.sv else np.array([0,1.,0])
        for P,z in((PH,1),(PD,-1)):
            n=normaly(P);n=np.where(((n@dn)*z)[...,None]<0,-n,n)
            if u0==0:n[:,0]=nrm(np.array([0,0,-1.])+0*n[:,0])
            s_=uv(X,U,z,P) if uv else None;d.sit(jm,P,n,s_,**k)
        if u0>0:                                  # čelo: oblý nos klapky, nebo rovná stěna
            if nos:
                w=np.linspace(-np.pi/2,np.pi/2,7);c=(PH[:,0]+PD[:,0])/2;h=(PH[:,0]-PD[:,0])/2;r=np.linalg.norm(h,axis=-1);P=c[:,None]+h[:,None]*np.sin(w)[None,:,None]+np.array([0,0,-1.])*(r*1.3)[:,None,None]*np.cos(w)[None,:,None];d.sit(jm,P,None,uv(np.broadcast_to(xs[:,None],P.shape[:2]),u0+0*P[...,0],1,P) if uv else None,ven=mid,**k)
            else:P=np.stack([PH[:,0],PD[:,0]],1);d.sit(jm,P,np.broadcast_to([0,0,-1.],P.shape),uv(np.stack([xs,xs],1),u0+0*P[...,0],1,P) if uv else None,**k)
        if u1<1:P=np.stack([PH[:,-1],PD[:,-1]],1);d.sit(jm,P,np.broadcast_to([0,0,1.],P.shape),uv(np.stack([xs,xs],1),u1+0*P[...,0],1,P) if uv else None,**k)
        ax=np.array([0,1.,0]) if s.sv else np.array([s.st,0,0.])
        for i,z in((0,-1),(-1,1)):
            if vika[0 if i==0 else 1]:P=np.stack([PH[i],PD[i]],1);d.sit(jm,P,np.broadcast_to(z*ax,P.shape),uv(np.stack([X[i],X[i]],1),np.stack([us,us],1),1,P) if uv else None,**k)
    def osa(s,x0,x1,u,h=0.):a,b=s.bod(x0,u,h),s.bod(x1,u,h);return a,nrm(b-a)
def zakonci(rez,dx,n=5,zkos=.35):                 # oblý konec křídla: řezy se k hraně čtvrtelipsou zúží a ztenčí
    r=[tuple(q)+(0,)*(6-len(q)) for q in rez];x,a,b,y,t,w=r[-1];x0,a0,b0,y0,t0,w0=r[-2];ka,kb,ky=(a-a0)/(x-x0),(b-b0)/(x-x0),(y-y0)/(x-x0);r[-1]=(x-dx,a-ka*dx,b-kb*dx,y-ky*dx,t,w);X,A,B,Y,T_,Q=r[-1]
    for f in np.sin(np.linspace(0,np.pi/2,n+1))[1:]:
        q=math.sqrt(max(0,1-f*f));c=B-A+ (kb-ka)*dx*f;le=A+ka*dx*f+c*zkos*(1-q)**1.0;te=B+kb*dx*f-c*.10*(1-q);r.append((X+dx*f,le,te,Y+ky*dx*f,max(T_*q,.004)*c/max(.05,te-le)*1.,Q))
    return r
