# Z masek (lines.py) na lomené čáry: osa, spojení přes křižovatky ve směru jízdy, vyhlazení, barva ze snímku, doplnění krátkých mezer.
import math,pickle,json;from frame import *
from skimage.morphology import skeletonize
from scipy import ndimage as nd
U0,W0,R=-520,-700,.125;A=np.load('ref/op.npy',mmap_mode='r');S=A.shape[:2]
z=np.load('ref/masky.npz');M=[np.unpackbits(z[f'arr_{i}'])[:S[0]*S[1]].reshape(S).astype(bool) for i in range(3)]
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
# místa, kde snímek ukazuje letadla, mosty, tahače nebo stavbu: tam se značení nebere
X=np.zeros(S,np.uint8);PX=lambda u,w:(int((u-U0)/R),int((w-W0)/R))
def ex(*q):cv2.fillPoly(X,[np.array([PX(*p) for p in q],np.int32)],255)
box=lambda a,b,c,d:ex((a,c),(b,c),(b,d),(a,d))
def scr(x0,y0,x1,y1):k=.22*8;box(U0+x0/k,U0+x1/k,W0+y0/k,W0+y1/k)   # souřadnice z kontrolního náhledu v měřítku .22
for q in ((130,1385,240,1480),(400,1265,492,1345),(400,1372,492,1432),(655,725,682,765),(1145,815,1250,905),(1090,555,1160,610),(1170,325,1235,385),(1290,150,1350,195),(400,1700,492,1775),(960,605,1012,662),(1052,600,1100,662),(1130,608,1190,662),(1216,600,1260,662),(900,735,975,822),(1048,735,1085,820),(1140,735,1190,815),(1085,165,1395,330),(1180,325,1220,330),(1262,290,1345,380),(1500,110,1600,215),(660,1160,770,1212),(0,600,60,800),(0,1650,215,1813),(130,650,215,730),(100,725,365,860),(270,840,345,945),(20,1090,130,1700),(130,1130,225,1168),(1270,500,1310,680),(1262,680,1296,1050),(1040,1560,1700,1700),(790,60,1030,75)):scr(*q)
Q=np.zeros(S,np.uint8)
for y in range(0,S[0],1000):
    im=np.array(A[y:y+1000]).astype(np.float32)/255;l=cv2.cvtColor(im,cv2.COLOR_BGR2LAB);Q[y:y+1000]=((l[...,2]>24)&(l[...,0]>60))
Q=cv2.morphologyEx(Q,cv2.MORPH_OPEN,np.ones((9,9),np.uint8));qn,ql,qs,qc=cv2.connectedComponentsWithStats(cv2.dilate(Q,np.ones((13,13),np.uint8)));SG=[]
for i in range(1,qn):
    if qs[i,4]>900 and M[2][int(qc[i][1]),int(qc[i][0])]==0:SG.append([round(U0+qc[i][0]*R,1),round(W0+qc[i][1]*R,1),round(qs[i,2]*R,1),round(qs[i,3]*R,1),int(qs[i,4])]);X[ql==i]=255
print('žlutá pole',len(SG));json.dump(SG,open('ref/pole.json','w'))
def prof(q):
    q=np.asarray(q);n=len(q);T=np.gradient(q,axis=0);T/=np.maximum(np.hypot(*T.T),1e-6)[:,None];k=np.arange(-8,9);yy=np.clip(q[:,0,None]+T[:,1,None]*k,0,S[0]-1).astype(int);xx=np.clip(q[:,1,None]-T[:,0,None]*k,0,S[1]-1).astype(int)
    l=cv2.cvtColor(np.asarray(A[yy,xx],np.uint8).astype(np.float32)/255,cv2.COLOR_BGR2LAB);bg=(l[:,:3].mean(1)+l[:,-3:].mean(1))/2;return l-bg[:,None]
def dens(q,st=1.):
    d=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];t=np.arange(0,d[-1],st);return np.stack([np.interp(t,d,q[:,i]) for i in(0,1)],1)
def kind(a,b):return 'B' if b<-2.5 and a<3.5 else 'R' if a>3.5 and b<a*.95 else 'O' if a>.6*b and a>3 else 'Y'
def runs(on):
    e=np.flatnonzero(np.diff(np.r_[0,on.astype(int),0]));return list(zip(e[::2],e[1::2]))
def straight(q):
    # dlouhé rovné úseky: přímka proložená nejmenšími čtverci, zbytek zůstane hladkou křivkou
    k=cv2.approxPolyDP(q.astype(np.float32).reshape(-1,1,2),3.2,False).reshape(-1,2);ix=[int(np.argmin(np.hypot(*(q-p).T))) for p in k];o=q.copy()
    for a,b in zip(ix,ix[1:]):
        if b-a>3 and np.hypot(*(q[b]-q[a]))*R>22:
            m=max(1,(b-a)//12);p=q[a+m:b-m+1];c=np.median(p,0);_,_,V=np.linalg.svd(p-p.mean(0),full_matrices=False);v=V[0];c=p.mean(0);t=(q[a:b+1]-c)@v;f=c+t[:,None]*v
            e=np.clip(np.minimum(np.arange(b-a+1),b-a-np.arange(b-a+1))/8.,0,1)[:,None];o[a:b+1]=q[a:b+1]*(1-e)+f*e
    return o
out=[];E,deg=paths(M[0],0)
E=[L for L in E if not(len(L)<14 and (deg[L[0]]==1 or deg[L[-1]]==1))];C=merge(E);print(len(E),len(C))
pt=lambda s:[(round(U0+(x+.5)*R,2),round(W0+(y+.5)*R,2)) for y,x in s]
def emit(q,k):
    ln=np.hypot(*np.diff(q,axis=0).T).sum()*R
    if ln<4:return
    chord=np.hypot(*(q[-1]-q[0]))*R;turn=np.abs(np.diff(np.unwrap(np.arctan2(*np.diff(q[::4],axis=0).T)))).sum() if len(q)>12 else 0
    if ln<16 and (chord/ln<.93 or turn>1.2) or turn/ln>.35:return
    d=dens(q);p=prof(d);c=np.hypot(p[:,6:11,1],p[:,6:11,2]).max(1);c=nd.uniform_filter1d(c,3);hi=np.percentile(c,85);on=c>hi*.45;r=runs(on);dash=0
    if hi>5 and len(r)>=4 and .25<on.mean()<.8:
        ll=np.array([b-a for a,b in r[1:-1]]);gg=np.array([r[i+1][0]-r[i][1] for i in range(len(r)-1)])
        if len(ll) and ll.std()/ll.mean()<.45 and gg.std()/gg.mean()<.5 and 4<ll.mean()<45:dash=(round(float(ll.mean()*R),2),round(float(gg.mean()*R),2))
    w=float(np.median((np.hypot(p[:,:,1],p[:,:,2])>c[:,None]/2)[on][:,4:13].sum(1))*R);out.append((k,round(w,2),round(float(ln),1),pt(simp(straight(q),.45)),dash))
for L in C:
    q=smooth(L,5);iy=np.clip(q.astype(int),0,np.array(S)-1);ok=X[iy[:,0],iy[:,1]]==0
    for a,b in runs(ok):
        g=q[a:b]
        if len(g)<6 or np.hypot(*np.diff(g,axis=0).T).sum()*R<4:continue
        d=dens(g,2.);p=prof(d);i=np.hypot(p[:,5:12,1],p[:,5:12,2]).argmax(1)+5;ab=p[np.arange(len(d)),i,1:];ab=nd.median_filter(ab,(min(33,len(d)|1),1),mode='nearest')
        if np.abs(ab).max()<2.2:continue
        kk=np.array([kind(*v) for v in ab]);ch=np.r_[0,np.flatnonzero(kk[1:]!=kk[:-1])+1,len(kk)];sg=[(kk[x],x,y) for x,y in zip(ch,ch[1:])]
        m=[]
        for s_ in sg:
            if m and (s_[2]-s_[1])*2*R<7:m[-1]=(m[-1][0],m[-1][1],s_[2])
            elif m and m[-1][0]==s_[0]:m[-1]=(s_[0],m[-1][1],s_[2])
            else:m.append(s_)
        for k,x,y in m:emit(d[x:min(len(d),y+1)],k)
# modrá je jen trasa J BLUE; červená mezi křižovatkami trasy J je J ORANGE, jen vybledlá
def fix(o):
    k,w,l,p,ds=o;u=np.mean([a for a,b in p]);v=np.mean([b for a,b in p])
    if k=='B' and not(-245<u<215 and -170<v<-88):return None
    if k=='B' and (-151<v<-142 or abs(u+96.5)<3 and np.ptp([a for a,b in p])<2 or l<9):return None   # stín na hraně asfaltu, ne barva
    if k=='R' and -235<u<-20 and -187<v<-125 and not(-150<u<-92 and v<-180):k='O'
    return (k,w,l,p,ds)
out=[o for o in map(fix,out) if o]
# mezera po zaparkovaném letadle nebo poli s nápisem: spojí se rovné konce v jedné přímce
def join(o):
    o=[list(x) for x in o];go=True
    while go:
        go=False
        for i in range(len(o)):
            for j in range(len(o)):
                if i==j or o[i][0]!=o[j][0] or o[i][4] or o[j][4]:continue
                for s1 in(0,1):
                    for s2 in(0,1):
                        p=o[i][3] if s1 else o[i][3][::-1];q=o[j][3] if s2 else o[j][3][::-1];a,b,c,d=(np.array(v) for v in(p[-2],p[-1],q[0],q[1]));g=np.hypot(*(c-b))
                        if not .3<g<46:continue
                        e=(b-a)/max(np.hypot(*(b-a)),1e-6);f=(d-c)/max(np.hypot(*(d-c)),1e-6);h=(c-b)/g
                        if e@h<.9995-.02/max(g,1) or f@h<.9995-.02/max(g,1) or min(np.hypot(*(b-a)),np.hypot(*(d-c)))<4:continue
                        m=[(b+h*t) for t in np.arange(.5,g,.5)];hit=np.mean([X[min(S[0]-1,int((v[1]-W0)/R)),min(S[1]-1,int((v[0]-U0)/R))]>0 for v in m]) if m else 1
                        if g>7 and hit<.55:continue
                        o[i][3]=list(p)+list(q);o[i][2]+=o[j][2]+g;del o[j];go=True;break
                    if go:break
                if go:break
            if go:break
    return [tuple(x) for x in o]
n0=len(out);out=join(out);print('spojeno',n0,'na',len(out))
wl,n=nd.label(M[1]&(X==0),np.ones((3,3)));sl=nd.find_objects(wl);wo=[];big=np.zeros(S,bool)
for i,s in enumerate(sl,1):
    h,w=s[0].stop-s[0].start,s[1].stop-s[1].start
    if max(h,w)<5:continue
    m=wl[s]==i;c=int(m.sum())
    if max(h,w)>44:
        if c/max(h,w)<7:big[s]|=m
        continue
    ys,xs=np.nonzero(m);p=np.stack([ys,xs],1).astype(float);mu=p.mean(0);ev,V=np.linalg.eigh(np.cov((p-mu).T)+1e-6*np.eye(2));t=(p-mu)@V[:,1];f=(p-mu)@V[:,0];L,W=np.ptp(t)+1,np.ptp(f)+1
    if L*R<.6 or L/W<2.2 or W*R>.75:continue
    a,b=mu+V[:,1]*t.min(),mu+V[:,1]*t.max();wo.append([[round(U0+(q[1]+.5)*R+s[1].start*R,2),round(W0+(q[0]+.5)*R+s[0].start*R,2)] for q in(a,b)])
# osamělé bílé čárky (technika, tráva) pryč: čárka musí mít souseda ve svém směru
c=np.array([np.mean(d,0) for d in wo]);v=np.array([np.subtract(d[1],d[0]) for d in wo]);v/=np.hypot(*v.T)[:,None];ok=[]
for i in range(len(wo)):
    e=c-c[i];n_=np.hypot(*e.T);k=(n_>0)&(n_<9);al=np.abs(e@v[i]);la=np.abs(e@np.array([-v[i][1],v[i][0]]));ok.append(((k&(la<.7)&(np.abs(v@v[i])>.94)).sum())>=2)
print('čárky',len(wo),sum(ok));wo=[d for d,o in zip(wo,ok) if o]
E,deg=paths(big,0);E=[L for L in E if not(len(L)<10 and (deg[L[0]]==1 or deg[L[-1]]==1))];wl=[]
for L in merge(E):
    q=smooth(L,4);ln=np.hypot(*np.diff(q,axis=0).T).sum()*R
    if ln<5:continue
    q8=smooth(L,22);a=np.array(L,float);zz=0
    if len(q8)>10 and len(L)>80:
        T=np.gradient(q8,axis=0);T/=np.maximum(np.hypot(*T.T),1e-6)[:,None];j=np.clip((np.arange(len(a))/(len(a)-1)*(len(q8)-1)).round().astype(int),0,len(q8)-1);j=np.array([max(0,x-6)+int(np.argmin(np.hypot(*(q8[max(0,x-6):x+7]-p).T))) for x,p in zip(j,a)]);zz=float(np.std(((a-q8[j])*np.stack([T[j,1],-T[j,0]],1)).sum(1)))
    wl.append((pt(simp(straight(q8 if zz>.62 else q),.45)),zz>.62))
from collections import Counter;print(Counter(o[0] for o in out),sum(o[2] for o in out),'m; bodů',sum(len(o[3]) for o in out),'bílé čárky',len(wo),'plné',len(wl),'zip',sum(z for _,z in wl),'přeruš.',sum(bool(o[4]) for o in out))
pickle.dump((out,wo,wl),open('ref/cary.pkl','wb'))
