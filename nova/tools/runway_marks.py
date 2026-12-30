# Dráhy 06/24 a 12/30: bílé značení složené z naměřených poloh, pojezdovky z trace, dokončené úseky B, C, J, L podle os z mapy.
# Výstup public/nova/t/drahy.json, dlaždice drahy.webp (0,3 m) a pojezd.webp (0,5 m). Podklad: Ortofoto ČR © ČÚZK (CC BY 4.0), osy © OpenStreetMap
import json,math,pickle,sys
from runway_fetch import *
from vec import nd,paths
OUT='../../public/nova/t/';GEO=json.load(open('../../public/geo.json'));N6,N1='d0624','d1230'
C=[];J=lambda p:[int(round(float(v)*20)) for a in p for v in a]
def add(k,w,p,ds=0):C.append([k,round(float(w),2),ds,J(p)])
# ---- bílé dráhové značení [m v ose dráhy]; střed se proti ose z mapy po délce mírně stáčí
MID={N6:lambda a:.6-(a-24)/3663*.3,N1:lambda a:.78-(a-162)/2917*1.28}
def seg(n,a0,a1,off,w,clip=None):
    c=MID[n];a=np.arange(a0,a1+.01,.5) if clip else np.array([a0,a1]) if a1-a0<60 else np.linspace(a0,a1,int((a1-a0)/60)+2);p=np.array([to_uw(n,x,c(x)+off) for x in a])
    if clip:
        ok=np.array([not clip(*q) for q in p]);e=np.flatnonzero(np.diff(np.r_[0,ok.astype(int),0]))
        for i,j in zip(e[::2],e[1::2]):
            if j-i>3:add('W',w,p[[i,j-1]])
    else:add('W',w,p)
cross=lambda u,w:abs(from_uw(N6,u,w)[1]-MID[N6](2200))<24.2   # dráha 06/24 má v křížení přednost
def ends(n,far,L,spec,w3,wa,oa,ta,clip=None,sh=0):
    f=(lambda a,b:(a,b)) if not far else (lambda a,b:(L-b,L-a))
    for o in ta[1]:
        for s in(-1,1):seg(n,*f(ta[0],ta[0]+30),s*o,ta[2],clip)
    for a,k in spec:
        for i in range(k):
            for s in(-1,1):seg(n,*f(a,a+22.5),sh+s*(9.85+3.27*i),w3)
    for s in(-1,1):seg(n,*f(*oa[:2]),sh+s*oa[2],wa)
T6=[2.43,5.67,8.9,12.15,15.4,18.6]
ends(N6,False,0,[(152.4,3),(302,3),(451.7,2),(601.3,2),(751,1),(900.6,1)],1.65,5.8,(401.6,446.6,11.9),(8.8,T6,1.65))
ends(N6,True,0,[(-3558.5,3),(-3408.9,3),(-3259.4,2),(-3109.7,2),(-2960.1,1),(-2810.5,1)],1.65,5.8,(-3234.2,-3189.1,11.9),(-3702.2,T6,1.6))
ends(N1,False,0,[(151.3,3),(300.8,3),(450.1,2),(599.8,2),(749.3,1),(898.8,1)],1.95,6.3,(374.7,420,11.8),(7.9,[12.05,15.4,18.6,22],1.5),cross)
ends(N1,True,0,[(-3090,3),(-2940.7,3),(-2791.4,2),(-2641.9,2),(-2492.4,1),(-2342.9,1)],1.95,6.3,(-2755.5,-2710.5,11.7),(-3233.5,[2.7,6.3,9.8,13.3,16.9,20.4],1.75),None,-.6)
for s in(-1,1):seg(N6,8.7,3702.2,s*21.9,.9);seg(N1,60,3239.3,s*22,.9,lambda u,w:abs(from_uw(N6,u,w)[1]+3)<31 or from_uw(N1,u,w)[0]<60)
for n,s0,s1,meas in((N6,71.6,3620,[71.6,131.5,191.3,251.1,310.9,370.8,430.7,490.5,550.5,1268.7,1328.6,1388.4,1448.3,1508.1,1567.9,1627.9,1687.7,1747.5,1807.4,1867.2,1927.1,1988.5,2050,2111.9,2173.1,2232.9,2292.8,2352.7,2412.5,2471.9,2531,2591,2651.5,2712.3,2771.6,2831.3,2891.3,3309.9,3369.7,3429.6,3489.8,3549.5,3609.4]),(N1,91,3140,[91,149.6,209.6,269.5,329.4,389.3,449.3,1107.9,1167.6,1466.6,1526.4,1586.2,1646,1705.7,1765.6,1825.4,2542.6,2961.1,3021.2,3081.1,3138.7])):
    a=[meas[0]]
    for m in meas[1:]:
        k=max(1,round((m-a[-1])/59.9));b=a[-1];a+=[b+(m-b)*i/k for i in range(1,k+1)]
    for x in a:seg(n,x,x+30,0,.9)
# číslice z rovných tahů, tak jak jsou na betonu: výška h, šířka b
DG={'0':[[(0,0),(1,0),(1,1),(0,1),(0,0)]],'1':[[(.5,0),(.5,1)]],'2':[[(0,1),(1,1),(1,.55),(0,.3),(0,0),(1,0)]],'3':[[(0,1),(1,1),(1,0),(0,0)],[(.3,.52),(1,.52)]],'4':[[(.62,0),(.62,1),(0,.32),(1,.32)]],'6':[[(1,1),(0,1),(0,0),(1,0),(1,.52),(0,.52)]]}
def number(n,s,a,h,b,gap,w,sg,clip=None):   # a = pata číslic, sg = směr letu po ose
    c=MID[n](a);tot=len(s)*b+(len(s)-1)*gap
    for i,ch in enumerate(s):
        for q in DG[ch]:
            p=[to_uw(n,a+sg*(w/2+y*(h-w)),c+sg*(-tot/2+i*(b+gap)+w/2+x*(b-w))) for x,y in q]
            if len(q)==2 or not clip:add('W',w,p)
            else:add('W',w,p)
number(N6,'24',50.5,9.1,3.4,1.9,.95,1);number(N6,'06',3660.3,9.1,3.4,1.9,.95,-1);number(N1,'30',3191.5,9.1,3.4,1.9,.95,-1);number(N1,'12',7.9,17.2,5.4,2.2,1.5,1)
nW=len(C)
# ---- dokončené pojezdovky: osy z mapy, vyhlazené
def chaikin(p,k=3):
    p=np.array(p,float)
    for _ in range(k):
        q=[p[0]]
        for a,b in zip(p,p[1:]):q+=[a*.75+b*.25,a*.25+b*.75]
        q.append(p[-1]);p=np.array(q)
    return p
way=lambda i:[tuple(map(float,uw(GEO['taxiway'][i]['p'][j],GEO['taxiway'][i]['p'][j+1]))) for j in range(0,len(GEO['taxiway'][i]['p']),2)]
def chain(*ids):
    P=way(ids[0])
    for i in ids[1:]:
        q=way(i);d=[math.dist(P[-1],q[0]),math.dist(P[-1],q[-1]),math.dist(P[0],q[0]),math.dist(P[0],q[-1])];k=int(np.argmin(d))
        if k==0:P=P+q[1:]
        elif k==1:P=P+q[::-1][1:]
        elif k==2:P=q[::-1]+P[1:]
        else:P=q+P[1:]
    return chaikin(P)
NEW=dict(C=(chain(1,85,84),12.,17.5,'b'),J=(chain(193),12.,17.5,'b'),J2=(chain(207),12.,17.5,'b'),J3=(chain(206),12.,17.5,'b'),J4=(chain(192),12.,0,''),J5=(chain(140),12.,0,''),L=(chain(48,188,66,65),11.5,19.,'a'),B=(chain(8,70),12.,18.,'b'))
Zp=[(235,232),(290,150),(400,135),(470,105),(600,50),(700,95),(720,165),(790,170),(880,160),(1000,150),(1085,60),(1110,-60),(1260,-60),(1400,90),(1560,215),(1660,290),(1700,318),(1600,332),(240,332),(225,262)]
ZONE=np.array([to_uw(N6,850+x/1.44,-262+y/1.44) for x,y in Zp])   # rozsah staveniště z dubna až srpna 2026
def thick(sh,P,hw,to,r):
    m=np.zeros(sh,np.uint8);a,b=to(P[:,0],P[:,1]);cv2.polylines(m,[np.stack([a*8,b*8],1).round().astype(np.int32)],False,255,max(1,int(2*hw/r)),cv2.LINE_AA,3);return m
def finish(im,to,r,seed=5):
    """dostaví staveniště v poli im; to: (u,w) -> body pole, r = metrů na bod"""
    H,N=im.shape[:2];z=np.zeros((H,N),np.uint8);a,b=to(ZONE[:,0],ZONE[:,1]);cv2.fillPoly(z,[np.stack([a*8,b*8],1).round().astype(np.int32)],255,cv2.LINE_AA,3)
    if not z.any():return im
    ys,xs=np.nonzero(z);p=int(40/r);y0,y1,x0,x1=max(0,ys.min()-p),min(H,ys.max()+p),max(0,xs.min()-p),min(N,xs.max()+p);I=np.array(im[y0:y1,x0:x1]).astype(np.float32);z=z[y0:y1,x0:x1];t2=lambda u,w:(lambda q:(q[0]-x0,q[1]-y0))(to(u,w));rng=np.random.default_rng(seed);h,n=z.shape
    k=4;s=cv2.resize(I,(n//k,h//k),interpolation=cv2.INTER_AREA);lab=cv2.cvtColor(cv2.GaussianBlur(s,(0,0),.6/r)/255,cv2.COLOR_BGR2LAB);g=((lab[...,1]<-2.7)&(lab[...,0]<54)).astype(np.uint8);g=cv2.morphologyEx(cv2.erode(g,np.ones((3,3),np.uint8)),cv2.MORPH_OPEN,np.ones((9,9),np.uint8)).astype(np.float32)
    sg=14/r/k;d=cv2.GaussianBlur(g,(0,0),sg);f=cv2.GaussianBlur(s*g[...,None],(0,0),sg)/np.maximum(d,1e-3)[...,None];mean=s[g>0].mean(0) if g.any() else np.float32((66,88,82));w=np.clip(d/.05,0,1)[...,None];f=f*w+mean*(1-w);f=f*.3+np.float32((92,106,102))*.7   # stejný odstín ve všech listech
    noise=lambda m,a:cv2.resize(rng.normal(0,a,(max(2,int(h*r/m)),max(2,int(n*r/m)))).astype(np.float32),(n,h),interpolation=cv2.INTER_CUBIC)
    G=cv2.resize(f,(n,h),interpolation=cv2.INTER_LINEAR)*(1+noise(26,.03)+noise(6,.022)+noise(1.1,.03)+noise(.4,.035))[...,None];keep=cv2.GaussianBlur(cv2.resize(cv2.erode(g,np.ones((3,3),np.uint8)),(n,h),interpolation=cv2.INTER_LINEAR),(0,0),1/r)
    zz=cv2.GaussianBlur(z,(0,0),.8/r).astype(np.float32)/255;m=(zz*(1-keep))[...,None];I=I*(1-m)+G*m
    con=np.array((186,192,198),np.float32)*(1+noise(18,.012)+noise(4,.012)+noise(.4,.014))[...,None];asf=np.array((118,120,122),np.float32)*(1+noise(20,.02)+noise(4,.02)+noise(.3,.035))[...,None];new=asf*.82
    lim=cv2.dilate(z,np.ones((int(6/r)|1,)*2,np.uint8)).astype(np.float32)/255
    rw=thick((h,n),np.array([to_uw(N6,a,0) for a in(0,3700)]),30.2,t2,r).astype(np.float32)/255;lim*=1-rw
    U=lambda kind,wide:np.max([thick((h,n),P,(o if wide else c+.4),t2,r) for P,c,o,t in NEW.values() if t==kind],0);ck=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(9/r)|1,)*2);cl=lambda m:cv2.morphologyEx(m,cv2.MORPH_CLOSE,ck)
    for m_,tex in((U('a',True),new),(cl(U('b',True)),asf),(cl(U('b',False)),con)):mm=(m_/255.*lim)[...,None];I=I*(1-mm)+tex*mm
    im[y0:y1,x0:x1]=np.clip(I,0,255).astype(np.uint8);return im
from matplotlib.path import Path as MP
inz=MP(ZONE);LNK=[(-522,-396,268,336),(-385,-290,-215,-60)];inl=lambda q:inz.contains_points(q)|np.logical_or.reduce([(q[:,0]>a)&(q[:,0]<b)&(q[:,1]>c)&(q[:,1]<d) for a,b,c,d in LNK])
def dens(p,st=1.):
    p=np.array(p,float);d=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];t=np.arange(0,d[-1]+.01,st);return np.stack([np.interp(t,d,p[:,i]) for i in(0,1)],1)
def runs(on):
    e=np.flatnonzero(np.diff(np.r_[0,on.astype(int),0]));return zip(e[::2],e[1::2])
AX={k:dens(v[0]) for k,v in NEW.items()}
def dist(p,q):return np.min(np.hypot(p[:,None,0]-q[None,:,0],p[:,None,1]-q[None,:,1]),1)
inOPS=lambda q:(q[:,0]>-520)&(q[:,0]<560)&(q[:,1]>-700)&(q[:,1]<330)
if __name__=='__main__':
    OLD=np.vstack([dens(np.array(c[3]).reshape(-1,2)/20,1.) for c in json.load(open(OUT+'cary.json'))['c'] if len(c[3])>=4]);OLD=OLD[(OLD[:,0]<-280)&(OLD[:,0]>-520)]
    OLD=OLD[~inz.contains_points(OLD)]
    for k,(P,c,o,t) in NEW.items():
        q=dens(P,1.);on=(inl(q)|(np.abs(from_uw(N6,q[:,0],q[:,1])[1])<31))&(dist(q,OLD)>1.2)
        for i,j in runs(on):
            if j-i>6:add('Y',.3,q[i:j:3] if (j-i)%3==1 else np.vstack([q[i:j:3],q[j-1:j]]))
        n=np.gradient(q,axis=0);n/=np.hypot(*n.T)[:,None];n=np.stack([-n[:,1],n[:,0]],1)
        if not o:continue
        for s in(-1,1):
            e=q+n*s*c;on=(inz.contains_points(e)|(e[:,0]>-522)&(e[:,0]<-396)&(e[:,1]>268)&(e[:,1]<336))&(dist(e,OLD)>2.5)&(np.abs(from_uw(N6,e[:,0],e[:,1])[1])>24)
            for k2,a2 in AX.items():
                if k2!=k:on&=dist(e,a2)>NEW[k2][1]-.3
            for i,j in runs(on):
                if j-i>6:add('Y',.3,np.vstack([e[i:j:3],e[j-1:j]]))
    TW=np.vstack([dens(way(i),4.) for i in range(len(GEO['taxiway']))])
    IM={n:np.load(f'ref/{n}.npy',mmap_mode='r') for n in REG}
    def probe(n,q):   # barva napříč čárou po 0,125 m, +-2 m
        _,_,(A0,_),(B0,_)=REG[n];g=np.gradient(q,axis=0);g/=np.maximum(np.hypot(*g.T),1e-6)[:,None];o=np.arange(-16,17)*.125
        u=q[:,0,None]-g[:,1,None]*o;w=q[:,1,None]+g[:,0,None]*o;a,b=from_uw(n,u,w);y=np.clip(((b-B0)*8).astype(int),0,IM[n].shape[0]-1);x=np.clip(((a-A0)*8).astype(int),0,IM[n].shape[1]-1)
        y0,x0=y.min(),x.min();return cv2.cvtColor(np.array(IM[n][y0:y.max()+1,x0:x.max()+1])[y-y0,x-x0].astype(np.float32)/255,cv2.COLOR_BGR2LAB)
    inside=lambda q,B,n:(lambda a,b:((a>B[0])&(a<B[1])&(b>B[2])&(b<B[3])).all())(*from_uw(n,q[:,0],q[:,1]))
    why={};drop=lambda k:why.__setitem__(k,why.get(k,0)+1)
    for n in REG:
        for l,p in pickle.load(open(f'ref/drahy_{n}.pkl','rb'))['lines']:
            q=dens(p,.45)
            if len(q)<5:continue
            a,b=from_uw(N6,q[:,0],q[:,1]);a1,b1=from_uw(N1,q[:,0],q[:,1])
            if inz.contains_points(q).mean()>.5:drop('staveniště');continue
            if np.median(np.min(np.hypot(q[::4,0,None]-TW[None,:,0],q[::4,1,None]-TW[None,:,1]),1))>48:drop('mimo dráhy');continue
            on6=(np.abs(b)<24)&(a>-70)&(a<3790);on1=(np.abs(b1)<25)&(a1>0)&(a1<3245);d=(p[-1][0]-p[0][0],p[-1][1]-p[0][1])
            if inside(q,(1200,1700,-40,-20),N6) or inside(q,(150,205,-215,-160),N1):drop('staveniště');continue
            sp=from_uw('spoj',q[:,0],q[:,1]);
            if l<16 and ((sp[0]>503)&(sp[0]<543)&(sp[1]>340)&(sp[1]<402)).all() or ((sp[0]>403)&(sp[0]<427)&(sp[1]>500)&(sp[1]<522)).all():drop('ručně');continue
            if l<16 and inside(q,(325,420,425,465),'spoj'):drop('nápis');continue
            f=lambda t:abs(math.cos(math.atan2(d[1],d[0])-REG[t][1]))
            if on6.mean()>.8 and f(N6)<.3 or on1.mean()>.8 and f(N1)<.3:drop('zábrana');continue
            if on1.mean()>.8 and f(N1)>.998 and l<60 and np.median(np.abs(b1))>4:drop('bílá');continue
            L=probe(n,q);mid=L[:,14:19,2].max(1);side=(np.median(L[:,:6,2],1)+np.median(L[:,-6:,2],1))/2;yel=mid-side>7
            grass=np.maximum(np.median(L[:,3:8,1],1)<-4.2,np.median(L[:,-8:-3,1],1)<-4.2)&True
            if yel.mean()<.3:drop('není žlutá');continue
            if grass.mean()>.5:drop('okraj trávy');continue
            wd=np.median((L[:,:,2]>((mid+side)/2)[:,None])[yel].sum(1))*.125;e=np.flatnonzero(np.diff(yel.astype(int)));da=0
            if .3<yel.mean()<.78 and len(e)>=6 and 10<l<45:da=(.9,.9)
            C.append(['Y',.45 if l<9 and wd>.6 else .42 if wd>=.5 else .3,da,J(p)])
    print('vyřazeno',why)
    S_=lambda p:[to_uw('spoj',480+x/8,340+y/8) for x,y in p]   # klín mezi D a F, odečteno z výřezu
    for p in([(228,474),(410,172)],[(228,474),(470,215)]):add('Y',.42,S_(p))
    for p in([(410,172),(425,220),(470,218)],[(388,212),(400,255),(440,250)],[(363,258),(372,293),(405,290)],[(340,290),(350,322),(378,318)],[(316,326),(324,355),(345,352)],[(295,365),(302,388),(318,385)],[(272,405),(280,418),(290,413)]):add('Y',.9,S_(p))
    add('Y',.3,[to_uw('spoj',408.1,504.1),to_uw('spoj',423.5,518.8)],(.9,.9))
    sg=json.load(open('napisy.json'));R_=[]
    for n,a,b in json.load(open('drahy_mista.json')):
        m=np.load(f'ref/{n}.npy',mmap_mode='r');_,t,(A0,_),(B0,_)=REG[n];x,y=int((a-A0)*8),int((b-B0)*8);v=np.array(m[y-110:y+110,x-110:x+110]);l=cv2.cvtColor(v.astype(np.float32)/255,cv2.COLOR_BGR2LAB);k=cv2.morphologyEx((l[...,1]>13).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((15,15),np.uint8));cc=max(cv2.findContours(k,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0],key=cv2.contourArea);(cx,cy),(w_,h_),an=cv2.minAreaRect(cc)
        an=an if w_>=h_ else an+90;R_.append((n,a+(cx-110)/8,b+(cy-110)/8,an))
    app=[180,-138,-138,138,-136,180,172,-125,-163,-154,28,40];ce=[]
    for (n,a,b,an),g in zip(R_,app):
        an=min((an+180*k for k in range(-3,4)),key=lambda x:abs(x-g));t=REG[n][1];u,w=to_uw(n,a,b);th=an+math.degrees(t);ce.append([round(float(u),2),round(float(w),2),round(float(th),1),'RWY AHEAD'])
        r=math.radians(th);d=np.array([math.cos(r),math.sin(r)]);dn=np.array([-d[1],d[0]]);c0=np.array([u,w])
        L=[np.array(p[3]).reshape(-1,2)/20 for p in C[nW:]]
        def reach(s):
            best=12.
            for q in L:
                if np.min(np.hypot(*(q-c0).T))>400:continue
                q=dens(q,.5);v=q-(c0+dn*5.4);x=(v@d)*s;y=np.abs(v@dn);k=(y<.6)&(x>7)&(x<20)
                if k.any():best=min(best if best<12 else 99,float(x[k].min()))
            return min(best,14.)
        lo,hi=-reach(-1),reach(1)
        ax=[c0-dn*x for x in(-3.6,)]
        for q in L:
            v=q-c0;m=(np.hypot(*v.T)<70)
            if len(q)<4 or m.sum()<4:continue
            z=dens(q,.5);v=z-c0;y=v@dn;x=v@d
            if not((np.abs(x)<1.)&(y>6.4)&(y<10)).any():continue
            i=int(np.argmin(np.hypot(x,y-6.6)));t=z[min(len(z)-1,i+2)]-z[max(0,i-2)];sgn=1 if t@dn>0 else -1;e=z[i::sgn][:92]
            if len(e)>30:
                g=np.gradient(e,axis=0);g/=np.hypot(*g.T)[:,None];g=np.stack([-g[:,1],g[:,0]],1)
                for o in(-.42,.42):add('Y',.15,(e+g*o)[::3],(2.7,.9))
                break
        for o,ds in((6.0,0),(5.4,0),(4.75,(.9,.9)),(4.15,(.9,.9))):add('Y',.3,[c0+dn*o+d*lo,c0+dn*o+d*hi],ds)
    sg['cervena']=[s for s in sg['cervena'] if s[0]>-520 and s[0]<560 and -700<s[1]<330]+ce
    sg['pole']=[p for p in sg['pole'] if p[1]<700]+[[-952.7,1078,110,['←D','↖F','*D']],[-889.8,1077.7,66,['*D']],[-889,1084.7,85,['F']]]
    json.dump(sg,open('napisy.json','w'),ensure_ascii=False,indent=0)
    # příčné stopy vyčkávacích míst z trace nahrazuje přesný vzor
    H_=np.array([c[:2] for c in ce])
    def cross_(c):
        p=np.array(c[3]).reshape(-1,2)/20
        if c[0]!='Y' or c[2] or math.dist(p[0],p[-1])>30:return False
        for u,w,th,_ in ce:
            r=math.radians(th);d=np.array([math.cos(r),math.sin(r)]);dn=np.array([-d[1],d[0]]);v=p-(u,w)
            if (np.abs(v@d)<7.6).all() and (np.abs(v@dn)<3.4).all():return True
            if np.abs(v@dn).max()<8 and abs((p[-1]-p[0])@d)>.8*math.dist(p[0],p[-1]) and np.abs(v@d).max()<17:return True
        return False
    k0=nW;C[:]=C[:k0]+[c for c in C[k0:] if c[2] or not cross_(c)]
    json.dump({'c':C},open(OUT+'drahy.json','w'),separators=(',',':'));print('čar',len(C),'z toho bílých',nW,'nápisů',len(ce))
