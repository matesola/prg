# Společné funkce pro převod namalovaných čar ze snímku na křivky (používá runway_trace.py; stejný postup jako lines.py a trace.py).
import math;import numpy as np,cv2
from skimage.morphology import skeletonize
from scipy import ndimage as nd
R=.125
def kern(th,L,prof):
    n=int(3*L/R)|1;c=n//2;y,x=np.mgrid[-c:c+1,-c:c+1]*R;t=x*math.cos(th)+y*math.sin(th);d=-x*math.sin(th)+y*math.cos(th);k=np.exp(-t*t/2/L/L)*prof(d);p=np.maximum(k,0);q=np.maximum(-k,0);return (p/p.sum()-q/q.sum()).astype(np.float32)
prof=lambda d:np.exp(-d*d/2/.12**2)-.42*(np.exp(-(np.abs(d)-.62)**2/2/.14**2))
K=[kern(math.pi*i/20,.85,prof) for i in range(20)]

def masks(A,roi):
    """barevné čáry (směrový filtr), bílé plochy a tráva"""
    H,N=A.shape[:2];cont=np.zeros((H,N),bool);white=np.zeros((H,N),bool);grass=np.zeros((H,N),bool);T=4400
    for y0 in range(0,H,T):
        for x0 in range(0,N,T):
            y1,x1=min(H,y0+T),min(N,x0+T)
            if not roi[y0:y1,x0:x1].any():continue
            p=64;a,b,c,d=max(0,y0-p),min(H,y1+p),max(0,x0-p),min(N,x1+p);im=np.array(A[a:b,c:d]);lab=cv2.cvtColor(im.astype(np.float32)/255,cv2.COLOR_BGR2LAB);s=cv2.resize(im,None,fx=.125,fy=.125,interpolation=cv2.INTER_AREA)
            bg=cv2.cvtColor(cv2.resize(cv2.medianBlur(s,17),(d-c,b-a)).astype(np.float32)/255,cv2.COLOR_BGR2LAB);D=lab-bg;g=((bg[...,1]<-3.2)&(bg[...,2]>5))|((bg[...,2]>11)&(bg[...,0]<68))
            ch=np.sqrt(np.maximum(0,D[...,1]*.9)**2+np.maximum(0,D[...,2])**2);r=np.max([cv2.filter2D(ch,-1,q) for q in K],0);w=(D[...,0]>9.5)&(np.abs(D[...,1])<4.5)&(np.abs(D[...,2])<8)&~g
            hi=r>3.0;lb,n=nd.label(r>1.7,np.ones((3,3)));k=np.unique(lb[hi]);m=np.isin(lb,k[k>0]);S=(slice(y0-a,y1-a),slice(x0-c,x1-c));cont[y0:y1,x0:x1]=m[S];white[y0:y1,x0:x1]=w[S];grass[y0:y1,x0:x1]=g[S]
    grass=cv2.morphologyEx(grass.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8));near=cv2.dilate(grass,np.ones((9,9),np.uint8))>0
    return cont&(roi>0)&~near,white&(roi>0)&(grass==0),grass>0
def paths(mask,minpx):
    sk=skeletonize(mask);ys,xs=np.nonzero(sk);idx={(y,x):i for i,(y,x) in enumerate(zip(ys.tolist(),xs.tolist()))};nb=[(-1,0),(0,-1),(0,1),(1,0),(-1,-1),(-1,1),(1,-1),(1,1)]
    def N(p):
        o=[]
        for k,(a,b) in enumerate(nb):
            q=(p[0]+a,p[1]+b)
            if q in idx and not(k>3 and((p[0]+a,p[1]) in idx or (p[0],p[1]+b) in idx)):o.append(q)
        return o
    deg={p:len(N(p)) for p in idx};nodes=[p for p in idx if deg[p]!=2];seen=set();E=[]
    def walk(p,q):
        L=[p,q]
        while deg[L[-1]]==2:
            n=[r for r in N(L[-1]) if r!=L[-2]]
            if not n or n[0]==p:break
            L.append(n[0])
        return L
    for p in nodes:
        for q in N(p):
            if (p,q) in seen:continue
            L=walk(p,q);seen.add((L[0],L[1]));seen.add((L[-1],L[-2]));E.append(L)
    return E,deg
def dirend(L,k=22):
    a=np.array(L[:k],float);d=a[0]-a[-1];n=np.hypot(*d);return d/n if n else d
def merge(E):
    # v uzlech se spojí dvojice, které na sebe nejlíp navazují
    from collections import defaultdict
    E=[L for L in E if len(L)>1];ends=defaultdict(list)
    key=lambda p:(round(p[0]/7),round(p[1]/7))
    alive=dict(enumerate(E));
    for rad,cosm in((9,.94),(14,.97),(60,.992)):
        for _ in range(4):
            g=defaultdict(list);c=max(10,rad)
            for i,L in alive.items():
                if len(L)<5 and rad<20:continue
                for s in(0,1):
                    p=L[0] if s==0 else L[-1];g[(int(p[0]//c),int(p[1]//c))].append((i,s,p,dirend(L if s==0 else L[::-1])))
            cand=[]
            for (a,b),l in g.items():
                near=[e for da in(-1,0,1) for db in(-1,0,1) for e in g.get((a+da,b+db),())]
                for e in l:
                    for f in near:
                        if e[0]>=f[0]:continue
                        v=np.array(f[2],float)-e[2];n=np.hypot(*v)
                        if n>rad:continue
                        co=-float(e[3]@f[3])
                        if n>10:co=min(co,float(e[3]@v)/n+(.004 if rad>20 else .02),-float(f[3]@v)/n+(.004 if rad>20 else .02))
                        if co>cosm:cand.append((co-n*.0006,e[0],e[1],f[0],f[1]))
            cand.sort(reverse=True);used=set();done=0
            for _,i,s,j,t in cand:
                if i in used or j in used:continue
                a=alive[i][::-1] if s==0 else alive[i];b=alive[j] if t==0 else alive[j][::-1];alive[i]=a+b;del alive[j];used|={i,j};done+=1
            if not done:break
    return list(alive.values())
def smooth(L,sg):
    a=np.array(L,float);d=np.r_[0,np.cumsum(np.hypot(*np.diff(a,axis=0).T))];n=max(2,int(d[-1]/2));t=np.linspace(0,d[-1],n);keep=np.r_[True,np.diff(d)>0];q=np.stack([np.interp(t,d[keep],a[keep,i]) for i in(0,1)],1)
    if n<8:return q
    s=min(sg,n/6);p=int(4*s)+1;ext=np.concatenate([2*q[0]-q[1:p+1][::-1],q,2*q[-1]-q[-p-1:-1][::-1]]) if n>p+1 else q
    f=nd.gaussian_filter1d(ext,s,axis=0);return f[p:p+n] if n>p+1 else f
def simp(q,eps):
    k=cv2.approxPolyDP(q.astype(np.float32).reshape(-1,1,2),eps,False).reshape(-1,2);return k if len(k)>1 else q[[0,-1]]
def straight(q):
    # dlouhé rovné úseky: přímka proložená nejmenšími čtverci, zbytek zůstane hladkou křivkou
    k=cv2.approxPolyDP(q.astype(np.float32).reshape(-1,1,2),3.2,False).reshape(-1,2);ix=[int(np.argmin(np.hypot(*(q-p).T))) for p in k];o=q.copy()
    for a,b in zip(ix,ix[1:]):
        if b-a>3 and np.hypot(*(q[b]-q[a]))*R>22:
            m=max(1,(b-a)//12);p=q[a+m:b-m+1];c=np.median(p,0);_,_,V=np.linalg.svd(p-p.mean(0),full_matrices=False);v=V[0];c=p.mean(0);t=(q[a:b+1]-c)@v;f=c+t[:,None]*v
            e=np.clip(np.minimum(np.arange(b-a+1),b-a-np.arange(b-a+1))/8.,0,1)[:,None];o[a:b+1]=q[a:b+1]*(1-e)+f*e
    return o
