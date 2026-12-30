# Zem kolem prstu C. Podklad: Ortofoto ČR, © ČÚZK, CC BY 4.0. Stání 17 až 20 jsou namalovaná znovu podle plánu Letiště Praha
# (uspořádání po rekonfiguraci), protože letecký snímek je starší. Výstup: public/nova/t/{near,mid,far}.webp
import sys;from frame import *
OUT='../../public/nova/t/';rng=np.random.default_rng(7)
R=.0625;U0,U1,W0,W1=-40,216,-150,106;N=int((U1-U0)/R)
px=lambda u,w:((u-U0)/R,(w-W0)/R)
uu,ww=np.meshgrid(U0+(np.arange(N)+.5)*R,W0+(np.arange(N)+.5)*R);uu=uu.astype(np.float32);ww=ww.astype(np.float32)
def noise(size,oct=5,gain=.55):   # hladký šum přes celý list, size v metrech
    o=np.zeros((N,N),np.float32);a=1.;t=0
    for i in range(oct):
        n=max(2,int(256/size*2**i));
        if n>N:break
        o+=a*cv2.resize(rng.random((n,n),dtype=np.float32),(N,N),interpolation=cv2.INTER_CUBIC);t+=a;a*=gain
    o/=t;return (o-o.mean())/o.std()
def box(u0,u1,w0,w1,soft=.6):
    f=lambda d:np.clip(d/soft+.5,0,1);return f(uu-u0)*f(u1-uu)*f(ww-w0)*f(w1-ww)
base=rect(load('ref/near.jpg')[:,:,::-1],NEAR,U0,U1,W0,W1,R).astype(np.float32)
n1,n2,n3=noise(40),noise(6),noise(.9,3);grain=rng.normal(0,1,(N,N)).astype(np.float32)
# beton: desky 5 × 5 m, každá o chlup jiná
def concrete(col,old=1.,su=5.,sw=5.,ou=0,ow=0):
    iu=np.floor((uu-ou)/su).astype(int)%97;iw=np.floor((ww-ow)/sw).astype(int)%89;tone=rng.normal(0,1,(89,97)).astype(np.float32)[iw,iu]
    c=np.array(col,np.float32)[None,None]*(1+.018*tone+.022*n1*old+.018*n2*old+.012*n3+.012*grain)[...,None]
    du=np.abs((uu-ou+su/2)%su-su/2);dw=np.abs((ww-ow+sw/2)%sw-sw/2);d=np.minimum(du,dw)
    c*=(1-.30*np.clip(1-d/.05,0,1)-.05*old*np.clip(1-d/.5,0,1)*np.clip(n2+.6,0,1))[...,None];return c
def asphalt(col):
    c=np.array(col,np.float32)[None,None]*(1+.035*n1+.03*n2+.035*n3+.05*grain)[...,None]
    s=np.abs((ww+13.4+3.5/2)%3.5-3.5/2);return c*(1-.12*np.clip(1-s/.05,0,1))[...,None]
new=concrete((184,190,195),.45);old=concrete((186,191,196),1.1);asf=asphalt((112,114,115));patch=asphalt((132,134,134))
def lay(c,m):
    global base;m=m[...,None];base=base*(1-m)+c*m
lay(new,box(-7,200.5,-91,-23.6));lay(patch,box(-33,76.6,-98,-90.8,.15)*0+box(76.6,200,-98.5,-90.5)*0)
lay(old,box(76.7,200.5,-104,-90.6));lay(patch,box(-32.6,76.6,-104,-90.8,.2))
lay(old,box(-21,-7,-60,-23.6));lay(asf,box(-14.5,213.5,-24,-12.6,.15));lay(asf,box(190.8,200.6,-150,-23.8,.2)*.0)
lay(old,box(-16,192,33.8,101,.4));lay(asf,box(-15.5,197,22.6,34,.15));lay(patch,box(-14.5,6,40,71,.2));lay(patch,box(60.5,192,95.8,101.5,.3)*0)
lay(patch,box(-8.5,214,-13.5,23.5,.2))
base*=(1+.010*grain*(1-box(-21,200,-104,101)))[...,None]
# ---- barva: maluje se ve dvojnásobku a zmenší
K=2;ink=np.zeros((N*K,N*K,4),np.float32) if False else None
layer=np.zeros((N*K,N*K,3),np.uint8);cov=np.zeros((N*K,N*K),np.uint8)
P=lambda u,w:(int(round((u-U0)/R*K*16)),int(round((w-W0)/R*K*16)))
YEL,WHT,RED,BLU,BLK=(52,176,226),(232,234,234),(66,66,196),(178,120,52),(40,40,40)
def line(pts,col,wd,dash=None,a=235):
    pts=[np.array(p,float) for p in pts]
    def seg(p,q):
        t=max(1,int(round(wd/R*K)));cv2.line(layer,P(*p),P(*q),col,t,cv2.LINE_AA,4);cv2.line(cov,P(*p),P(*q),a,t,cv2.LINE_AA,4)
    if not dash:
        for p,q in zip(pts,pts[1:]):seg(p,q)
        return
    on,off=dash;s=0
    for p,q in zip(pts,pts[1:]):
        L=np.hypot(*(q-p));d=(q-p)/L;t=-s
        while t<L:
            a0,a1=max(0,t),min(L,t+on)
            if a1>a0:seg(p+d*a0,p+d*a1)
            t+=on+off
        s=(s+L)%(on+off)
def poly(pts,col,a=235):
    q=np.array([P(*p) for p in pts],np.int32);cv2.fillPoly(layer,[q],col,cv2.LINE_AA,4);cv2.fillPoly(cov,[q],a,cv2.LINE_AA,4)
def text(s,u,w,h,col,rot=0,bg=None,a=235):
    f=cv2.FONT_HERSHEY_DUPLEX;sc=h/R*K/21.;th=max(1,int(sc*2.6));(tw,t),_=cv2.getTextSize(s,f,sc,th);m=int(max(tw,t)*1.6)+8;im=np.zeros((m,m),np.uint8);cv2.putText(im,s,((m-tw)//2,(m+t)//2),f,sc,255,th,cv2.LINE_AA)
    if bg:
        b=np.zeros((m,m),np.uint8);p=int(.35/R*K);cv2.rectangle(b,((m-tw)//2-p,(m-t)//2-p),((m+tw)//2+p,(m+t)//2+p),255,-1);stamp(b,u,w,rot,bg,a)
    stamp(im,u,w,rot,col,a)
def stamp(im,u,w,rot,col,a):
    m=im.shape[0];im=cv2.warpAffine(im,cv2.getRotationMatrix2D((m/2,m/2),rot,1),(m,m));x,y=int((u-U0)/R*K-m/2),int((w-W0)/R*K-m/2)
    if x<0 or y<0 or x+m>N*K or y+m>N*K:return
    k=(im/255.)[...,None];s=layer[y:y+m,x:x+m];s[:]=(s*(1-k)+np.array(col)*k).astype(np.uint8);c=cov[y:y+m,x:x+m];np.maximum(c,(im*(a/255.)).astype(np.uint8),out=c)
# plán po rekonfiguraci: obrázek Letiště Praha, 1 bod = 0,3925 m
q=lambda x,y:(-8+(x-495)*.3925,-11.5-(320-y)*.3925)
ST={20:q(588,0)[0],19:q(704,0)[0],18:q(820,0)[0],17:q(936,0)[0]}
line([q(529,207),q(529,118),q(995,116),q(995,207)],RED,.22);line([q(529,118),(-20,-93),(-20,-60)],RED,.0) if False else None
for x in(645,762,878):line([q(x,117),q(x,212)],RED,.18)
def funnel(p):line([q(*a) for a in p],RED,.2);line([(q(*a)[0],q(*a)[1]+.24) for a in p],WHT,.12,(1.2,1.2))
funnel([(529,207),(544,207),(583,257),(583,267),(603,267)]);funnel([(629,212),(658,212),(700,258),(700,264),(708,264),(708,256),(722,240)])
funnel([(748,212),(775,212),(816,258),(816,264),(824,264),(824,256),(839,240)]);funnel([(866,212),(891,212),(933,257),(933,267),(956,267)]);funnel([(995,207),(980,207),(968,221)])
# prostor pojezdu mostů: červeně šrafovaný
ZON=[[(598,232),(604,226),(621,221),(631,238),(631,270),(612,278),(598,247)],[(720,229),(740,223),(782,272),(770,278),(764,278),(720,243)],[(837,231),(855,224),(898,271),(885,278),(837,246)],[(947,248),(956,221),(980,224),(981,251),(968,278),(962,278)]]
for z in ZON:
    pt=[q(*a) for a in z];mask=np.zeros_like(cov);cv2.fillPoly(mask,[np.array([P(*p) for p in pt],np.int32)],255,cv2.LINE_AA,4)
    yy,xx=np.nonzero(mask);d=(xx+yy*1.0)/K*R/1.414;s=np.abs((d+.45)%.9-.45);k=np.clip((.075-s)/.03+.5,0,1);ii=k>.02
    layer[yy[ii],xx[ii]]=RED;cov[yy[ii],xx[ii]]=np.maximum(cov[yy[ii],xx[ii]],(k[ii]*190).astype(np.uint8));line(pt+[pt[0]],RED,.18)
for n,u in ST.items():
    line([(u,-150),(u,-46.5)],YEL,.17);line([(u-.22,-150),(u-.22,-47)],BLK,.09,a=110);line([(u+.22,-150),(u+.22,-47)],BLK,.09,a=110)
    for i,(d,t) in enumerate(((0,'B738'),(1.3,'A320'),(2.6,'A321'))):line([(u-1.1,-48.2-d),(u+1.1,-48.2-d)],YEL,.2);text(t,u-2.6,-48.2-d,.42,YEL)
    text(str(n),u+2.6,-88,2.2,WHT,180,BLU);text(str(n),u-2.4,-64,1.6,YEL,180);text(str(n),u+2.6,-104,2.2,WHT,180,BLU)
# obslužná komunikace
line([(-20,-24.1),(200,-24.1)],WHT,.15);line([(-14,-13.9),(213,-13.9)],WHT,.12);line([(-20,-19),(208,-19)],WHT,.13,(3,3.4));line([(-15,33.6),(196,33.6)],WHT,.15);line([(-12,28),(196,28)],WHT,.13,(3,3.4))
for u in(5,110,196):text('30',u,-16.5,1.2,WHT,90);
for u in(60,150):text('20',u,30.6,1.2,WHT,-90)
line([(200.6,-150),(200.6,-24)],WHT,.15);line([(212.4,-150),(212.4,-25)],WHT,.12)
# sektor C2: původní značení, od října 2026 mimo provoz
for u in(33.5,99,158.5):line([(u,101),(u,46)],YEL,.17,a=150)
cv=cv2.resize(cov,(N,N),interpolation=cv2.INTER_AREA).astype(np.float32)/255;lc=cv2.resize((layer.astype(np.float32)*(cov[...,None]>0)),(N,N),interpolation=cv2.INTER_AREA);wt=cv2.resize((cov>0).astype(np.float32),(N,N),interpolation=cv2.INTER_AREA)
lc/=np.maximum(wt,1e-3)[...,None];cv*=np.clip(.93+.10*n3-.10*np.clip(n2-.6,0,2),0,1);base=base*(1-cv[...,None])+lc*cv[...,None]
# ---- stopy provozu: pneumatiky, olej, skvrny pod motory
def soot(pts,wd,a):
    m=np.zeros((N,N),np.uint8);
    for p,s in zip(pts,pts[1:]):cv2.line(m,tuple(int(round(v*16)) for v in px(*p)),tuple(int(round(v*16)) for v in px(*s)),255,max(1,int(wd/R)),cv2.LINE_AA,4)
    m=cv2.GaussianBlur(m,(0,0),wd/R*.45).astype(np.float32)/255;global base;base*=(1-a*m*np.clip(.75+.35*n2,0,1.3))[...,None]
for n,u in ST.items():
    for d in(-3.8,3.8):soot([(u+d,-104),(u+d,-64)],1.1,.10);soot([(u+d,-70),(u+d,-62.5)],1.,.16)
    soot([(u,-104),(u,-49)],.5,.12);soot([(u,-53),(u,-48)],.6,.18)
    for k in range(70):
        s=rng.normal(0,1);au,aw=(u+rng.choice([-5.7,5.7])+rng.normal(0,1.1),-61+rng.normal(0,1.8)) if k<34 else (u+rng.normal(0,2.6),-66+rng.normal(0,9))
        r=abs(rng.normal(.12,.14))+.05;x,y=px(au,aw);t=np.array([22,26,30])*1.;m=np.zeros((61,61),np.float32);cv2.circle(m,(30,30),max(1,int(r/R)),1,-1,cv2.LINE_AA);m=cv2.GaussianBlur(m,(0,0),1.2)
        x,y=int(x)-30,int(y)-30
        if 0<x<N-62 and 0<y<N-62:base[y:y+61,x:x+61]*=(1-m*rng.uniform(.12,.42))[...,None]
for w in(-21.6,-16.4,25.6,30.8):
    for d in(-.8,.8):soot([(-20 if w<0 else -14,w+d),(208 if w<0 else 196,w+d)],.4,.10)
for k in range(26):
    a=rng.uniform(-15,195);b=rng.uniform(-60,-26);c=[(a+t*rng.uniform(3,6)*t/3,b+t*rng.uniform(-3,3)) for t in range(5)];soot(c,.22,.10)
# kanálové vpusti a poklopy
for u in range(0,200,25):
    x,y=[int(v) for v in px(u+6,-25.2)];cv2.rectangle(base,(x,y),(x+14,y+9),(70,72,72),-1);cv2.rectangle(base,(x,y),(x+14,y+9),(45,46,46),1)
Image.fromarray(np.clip(base,0,255).astype(np.uint8)[:,:,::-1]).save(OUT+'near.webp',quality=82,method=6)
# ---- střední plán: terminál, prst B, plocha
mu0,mu1,mw0,mw1,mr=-120,560,-420,240,.25;m=rect(load('ref/term.jpg')[:,:,::-1],TERM,mu0,mu1,mw0,mw1,mr,cv2.INTER_AREA if False else cv2.INTER_LINEAR).astype(np.float32)
def clone(u0,u1,w0,w1,du,dw,f=2.):
    a=lambda u,w:(int((u-mu0)/mr),int((w-mw0)/mr));x0,y0=a(u0,w0);x1,y1=a(u1,w1);sx,sy=int(du/mr),int(dw/mr);src=m[y0+sy:y1+sy,x0+sx:x1+sx].copy();h,w=src.shape[:2]
    e=lambda n:np.clip(np.minimum(np.arange(n),n-1-np.arange(n))/(f/mr),0,1);k=np.minimum.outer(e(h),e(w))[...,None];d=m[y0:y1,x0:x1];m[y0:y1,x0:x1]=d*(1-k)+src*k
for b in((98,146,-395,-333,-50,0),(126,196,-258,-186,-66,0),(262,306,72,112,45,0),(398,452,70,120,-88,0),(356,402,70,120,-45,0),(440,492,70,120,-130,0),(-12,34,72,118,60,0)):clone(*b)
Image.fromarray(np.clip(m,0,255).astype(np.uint8)[:,:,::-1]).save(OUT+'mid.webp',quality=80,method=6)
f=load('ref/far.jpg');Image.fromarray(f).save(OUT+'far.webp',quality=76,method=6)
v=cv2.resize(np.clip(base,0,255).astype(np.uint8),(1600,1600),interpolation=cv2.INTER_AREA);cv2.imwrite('ref/near_v.jpg',v);x,y=[int(t) for t in px(100,-70)];cv2.imwrite('ref/near_z.jpg',np.clip(base,0,255).astype(np.uint8)[y:y+800,x:x+1200])
