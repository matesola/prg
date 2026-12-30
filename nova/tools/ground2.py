# Terminál 2: plocha před prstem D (stání 26 až 31) a vozovka estakády. Osy, linie, šrafy a čísla obkreslené z Ortofota ČR, © ČÚZK, CC BY 4.0,
# letadla a technika ze snímku jsou pryč. Výstup: public/nova/t/{prstd,most,prijezd}.webp a parkoviste.json (auta a stromy)
from frame import *
OUT='../../public/nova/t/';YEL,WHT,RED,BLU,BLK=(52,176,226),(232,234,234),(66,66,196),(178,120,52),(40,40,40)
class Sheet:
    def __init__(s,u0,u1,w0,w1,r,seed):
        s.u0,s.u1,s.w0,s.w1,s.r=u0,u1,w0,w1,r;s.rng=np.random.default_rng(seed);s.W,s.H=int(round((u1-u0)/r)),int(round((w1-w0)/r));u,w=np.meshgrid(u0+(np.arange(s.W)+.5)*r,w0+(np.arange(s.H)+.5)*r);s.u,s.w=u.astype(np.float32),w.astype(np.float32)
        s.n1,s.n2,s.n3=s.noise(40),s.noise(6),s.noise(.9,3);s.g=s.rng.normal(0,1,(s.H,s.W)).astype(np.float32);K=s.K=2;s.lay=np.zeros((s.H*K,s.W*K,3),np.uint8);s.cov=np.zeros((s.H*K,s.W*K),np.uint8)
    def noise(s,size,oct=5,gain=.55):
        o=np.zeros((s.H,s.W),np.float32);a=1.;L=max(s.u1-s.u0,s.w1-s.w0)
        for i in range(oct):
            n=int(L/size*2**i)+2;h=max(2,int(n*s.H/max(s.W,s.H))+1);w=max(2,int(n*s.W/max(s.W,s.H))+1)
            if w>s.W:break
            o+=a*cv2.resize(s.rng.random((h,w),dtype=np.float32),(s.W,s.H),interpolation=cv2.INTER_CUBIC);a*=gain
        return (o-o.mean())/o.std()
    def box(s,u0,u1,w0,w1,soft=.5):
        f=lambda d:np.clip(d/soft+.5,0,1);return f(s.u-u0)*f(u1-s.u)*f(s.w-w0)*f(w1-s.w)
    def poly_mask(s,pts,soft=1):
        m=np.zeros((s.H,s.W),np.uint8);cv2.fillPoly(m,[np.array([((u-s.u0)/s.r*16,(w-s.w0)/s.r*16) for u,w in pts],np.int32)],255,cv2.LINE_AA,4);return m.astype(np.float32)/255
    def concrete(s,col,old=1.,q=5.,ou=0,ow=0):
        iu=np.floor((s.u-ou)/q).astype(int)%97;iw=np.floor((s.w-ow)/q).astype(int)%89;t=s.rng.normal(0,1,(89,97)).astype(np.float32)[iw,iu]
        c=np.array(col,np.float32)[None,None]*(1+.018*t+.022*s.n1*old+.018*s.n2*old+.012*s.n3+.012*s.g)[...,None];d=np.minimum(np.abs((s.u-ou+q/2)%q-q/2),np.abs((s.w-ow+q/2)%q-q/2))
        return c*(1-.28*np.clip(1-d/.06,0,1)-.05*old*np.clip(1-d/.5,0,1)*np.clip(s.n2+.6,0,1))[...,None]
    def asphalt(s,col):return np.array(col,np.float32)[None,None]*(1+.035*s.n1+.03*s.n2+.035*s.n3+.05*s.g)[...,None]
    def put(s,c,m):m=m[...,None];s.base=s.base*(1-m)+c*m
    def P(s,u,w):return(int(round((u-s.u0)/s.r*s.K*16)),int(round((w-s.w0)/s.r*s.K*16)))
    def line(s,pts,col,wd,dash=None,a=235):
        pts=[np.array(p,float) for p in pts];t=max(1,int(round(wd/s.r*s.K)))
        def seg(p,q):cv2.line(s.lay,s.P(*p),s.P(*q),col,t,cv2.LINE_AA,4);cv2.line(s.cov,s.P(*p),s.P(*q),a,t,cv2.LINE_AA,4)
        o=0
        for p,q in zip(pts,pts[1:]):
            if not dash:seg(p,q);continue
            on,off=dash;L=np.hypot(*(q-p));d=(q-p)/max(L,1e-6);k=-o
            while k<L:
                if min(L,k+on)>max(0,k):seg(p+d*max(0,k),p+d*min(L,k+on))
                k+=on+off
            o=(o+L)%(on+off)
    def fill(s,pts,col,a=235):
        q=np.array([s.P(*p) for p in pts],np.int32);cv2.fillPoly(s.lay,[q],col,cv2.LINE_AA,4);cv2.fillPoly(s.cov,[q],a,cv2.LINE_AA,4)
    def hatch(s,pts,col,step,wd,a=190,sg=1):
        m=np.zeros_like(s.cov);cv2.fillPoly(m,[np.array([s.P(*p) for p in pts],np.int32)],255,cv2.LINE_AA,4);y,x=np.nonzero(m);d=(x+sg*y)/s.K*s.r/1.414;k=np.clip((wd/2-np.abs((d+step/2)%step-step/2))/.03+.5,0,1);i=k>.02
        s.lay[y[i],x[i]]=col;s.cov[y[i],x[i]]=np.maximum(s.cov[y[i],x[i]],(k[i]*a).astype(np.uint8))
    def text(s,t,u,w,h,col,rot=0,a=235):
        f=cv2.FONT_HERSHEY_DUPLEX;sc=h/s.r*s.K/21.;th=max(1,int(sc*2.6));(tw,hh),_=cv2.getTextSize(t,f,sc,th);m=int(max(tw,hh)*1.6)+8;im=np.zeros((m,m),np.uint8);cv2.putText(im,t,((m-tw)//2,(m+hh)//2),f,sc,255,th,cv2.LINE_AA);im=cv2.warpAffine(im,cv2.getRotationMatrix2D((m/2,m/2),rot,1),(m,m))
        x,y=int((u-s.u0)/s.r*s.K-m/2),int((w-s.w0)/s.r*s.K-m/2)
        if x<0 or y<0 or x+m>s.W*s.K or y+m>s.H*s.K:return
        k=(im/255.)[...,None];l=s.lay[y:y+m,x:x+m];l[:]=(l*(1-k)+np.array(col)*k).astype(np.uint8);c=s.cov[y:y+m,x:x+m];np.maximum(c,(im*(a/255.)).astype(np.uint8),out=c)
    def soot(s,pts,wd,a):
        m=np.zeros((s.H,s.W),np.uint8);q=lambda p:(int((p[0]-s.u0)/s.r*16),int((p[1]-s.w0)/s.r*16))
        for p,r in zip(pts,pts[1:]):cv2.line(m,q(p),q(r),255,max(1,int(wd/s.r)),cv2.LINE_AA,4)
        m=cv2.GaussianBlur(m,(0,0),wd/s.r*.45).astype(np.float32)/255;s.base*=(1-a*m*np.clip(.75+.35*s.n2,0,1.3))[...,None]
    def spot(s,u,w,r,a):
        m=np.zeros((61,61),np.float32);cv2.circle(m,(30,30),max(1,int(r/s.r)),1,-1,cv2.LINE_AA);m=cv2.GaussianBlur(m,(0,0),1.2);x,y=int((u-s.u0)/s.r)-30,int((w-s.w0)/s.r)-30
        if 0<x<s.W-62 and 0<y<s.H-62:s.base[y:y+61,x:x+61]*=(1-m*a)[...,None]
    def ink(s):
        S=(s.W,s.H);cv=cv2.resize(s.cov,S,interpolation=cv2.INTER_AREA).astype(np.float32)/255;l=cv2.resize(s.lay.astype(np.float32)*(s.cov[...,None]>0),S,interpolation=cv2.INTER_AREA);t=cv2.resize((s.cov>0).astype(np.float32),S,interpolation=cv2.INTER_AREA);l/=np.maximum(t,1e-3)[...,None]
        cv=cv*np.clip(.93+.10*s.n3-.10*np.clip(s.n2-.6,0,2),0,1);s.base=s.base*(1-cv[...,None])+l*cv[...,None]
    def save(s,n,q=82):
        i=np.clip(s.base,0,255).astype(np.uint8);Image.fromarray(i[:,:,::-1]).save(OUT+n+'.webp',quality=q,method=6);v=cv2.resize(i,(1900,int(1900*s.H/s.W)),interpolation=cv2.INTER_AREA);cv2.imwrite('/tmp/'+n+'.jpg',v)
STANDS={26:284.3,27:330.1,28:375.8,29:421.4,30:467.1,31:512.6};ROOT=[240.7,288,335.7,380.7,425.7,470.7]
def apron():
    s=Sheet(216,536,46,160,.078125,21);s.base=rect(load('ref/prstd.jpg')[:,:,::-1],PRSTD,s.u0,s.u1,s.w0,s.w1,s.r).astype(np.float32);con=s.concrete((184,189,194),.8);asf=s.asphalt((112,114,115));old=s.asphalt((128,128,126))
    s.put(con,s.box(216.8,536,62,157));s.put(asf,s.box(238,512,40,62.2,.3));s.put(old,s.box(222,360,153.2,157.2,.2));s.put(asf,s.box(216,217,46,150,.2)*0)
    # obslužná komunikace podél prstu D
    s.line([(239,61.3),(512,61.3)],WHT,.15);s.line([(242,56.8),(512,56.8)],WHT,.13,(3,3.4));s.line([(242,51.6),(512,51.6)],WHT,.13,(3,3.4))
    for u in(268,360,452):s.text('30',u,59,1.3,WHT,90);s.text('30',u+8,54.2,1.3,WHT,-90)
    s.line([(216,119.4),(536,119.4)],RED,.30);s.line([(216,119.0),(536,119.0)],WHT,.10)
    for w in(145,):s.line([(216,w),(512.6,w)],YEL,.17);s.line([(216,w-.24),(512.6,w-.24)],BLK,.09,a=110);s.line([(216,w+.24),(512.6,w+.24)],BLK,.09,a=110)
    s.line([(216,152.6),(360,152.6),(360,157),(426,157),(433,160)],YEL,.2);s.line([(481,157),(535,157),(535,120)],YEL,.2)
    t=np.linspace(0,1,24)
    for a,b,c,d in(((430,145),(443,146.5),(452,156),(454,160)),((476,145),(464,146.5),(456,156),(454,160))):
        s.line([tuple((1-k)**3*np.array(a)+3*k*(1-k)**2*np.array(b)+3*k*k*(1-k)*np.array(c)+k**3*np.array(d)) for k in t],YEL,.17)
    for (n,c),r in zip(STANDS.items(),ROOT):
        s.line([(c,145),(c,75.4)],YEL,.17);s.line([(c-.22,145),(c-.22,76)],BLK,.09,a=110);s.line([(c+.22,145),(c+.22,76)],BLK,.09,a=110)
        for w,tx in((75.9,'B738'),(78.8,'A321'),(80.4,'E190')):s.line([(c-1.1,w),(c+1.1,w)],YEL,.2);s.text(tx,c+2.8,w,.42,YEL)
        for d in(-2.4,2.4):s.fill([(c+d-1.05,140.2),(c+d+1.05,140.2),(c+d+1.05,137.4),(c+d,136),(c+d-1.05,137.4)],BLU);s.text(str(n),c+d,139,1.25,WHT,180)
        # pojezd mostu, hranice stání a místo pro techniku
        z=[(c-22.4,71.5),(c-16.4,67.4),(c-8.2,73),(c-8.2,88),(c-20.3,88),(c-22.4,78)];s.hatch(z,RED,1.0,.15);s.line(z+[z[0]],RED,.18)
        s.line([(r+4.5,70.6),(r+15.8,83.4),(c-20.5,83.4)],RED,.2);s.line([(r+4.5,70.6),(r+15.8,83.4),(c-20.5,83.4)],WHT,.2,(1.4,1.4));s.line([(c-20,67),(c-13.6,66.4)],RED,.2)
        q=[(c-17,77.2)];u,w=q[0];a=np.linspace(0,2*np.pi,40);s.fill([(u+1.5*np.cos(k),w+1.5*np.sin(k)) for k in a],(150,150,205));s.line([(u+1.5*np.cos(k),w+1.5*np.sin(k)) for k in a],WHT,.2);s.line([(u-1,w),(u+1,w)],YEL,.45);s.line([(u,w-1),(u,w+1)],YEL,.45)
        s.line([(c-20.3,88),(c-20.3,107.6),(c-11,107.6)],BLU,.13,(.6,.6));s.line([(c-18,89),(c-18,99),(c-11,99)],BLU,.13,(.6,.6));s.line([(c+22.6,90),(c+22.6,119)],RED,.12)
    s.line([(252,79.2),(257,84),(259,99),(259,118.4),(250,117),(222,111.5)],WHT,.16);s.line([(222,79.2),(252,79.2)],WHT,.16)
    for u,w in((258.2,92),(258.6,101),(258.6,109)):s.text('EPA',u-1.2,w,.8,WHT,90)
    s.text('PUSH 4',316.5,140,1.2,YEL,90);s.text('PUSH 5',315,149,1.2,YEL,-90);s.text('PUSH 7',508.5,149,1.2,YEL,-90)
    s.ink()
    for c in STANDS.values():
        for d in(-3.8,3.8):s.soot([(c+d,145),(c+d,90)],1.1,.10);s.soot([(c+d,97),(c+d,90)],1.,.16)
        s.soot([(c,145),(c,78)],.5,.12)
        for k in range(60):
            u,w=(c+s.rng.choice([-5.7,5.7])+s.rng.normal(0,1.1),89+s.rng.normal(0,1.8)) if k<30 else (c+s.rng.normal(0,2.6),96+s.rng.normal(0,9));s.spot(u,w,abs(s.rng.normal(.12,.14))+.05,s.rng.uniform(.12,.42))
    for w in(59,54.2):
        for d in(-.8,.8):s.soot([(240,w+d),(512,w+d)],.4,.10)
    for u in range(230,530,32):s.spot(u,118.4,.3,.5);s.spot(u+12,122,.4,.35)
    s.save('prstd')
def deck():
    s=Sheet(312,604,-101.6,-60,.0859375,33);s.base=s.asphalt((104,106,107));pav=s.concrete((178,184,188),.7,1.2);cur=s.concrete((196,200,202),.4,3)
    s.put(cur,s.box(312,604,-101.6,-99.6,.15));s.put(pav,s.box(312,478,-72.2,-60,.15));s.put(pav,s.box(389,459,-87,-83.6,.15));s.put(pav,s.box(322.5,327,-94,-83.6,.2));s.put(pav,s.box(373,377,-94.5,-83.6,.2));s.put(cur,s.box(388.7,459.3,-87.3,-87,.1)+s.box(388.7,459.3,-83.6,-83.3,.1));s.put(cur,s.box(312,478,-72.5,-72.2,.1))
    # šikmá stání u obrubníku a na druhé straně
    for u in np.arange(400,481,3.1):s.line([(u,-93),(u+3,-98.4)],WHT,.12)
    s.line([(400,-93),(481,-93)],WHT,.12,(.7,.7));
    for u in np.arange(330,366,3.4):s.line([(u,-89),(u+3,-94.6)],WHT,.12)
    for u in np.arange(329,346,4.9):s.line([(u,-89),(u,-83.8)],WHT,.12)
    for u in np.arange(352,366,3.4):s.line([(u+3,-84),(u,-89)],WHT,.12)
    s.line([(329,-89),(366,-89)],WHT,.12);s.line([(329,-94.6),(366,-94.6)],WHT,.12,(.7,.7));s.line([(320,-83.6),(372,-83.6)],WHT,.12)
    for u in np.arange(322,476,3.6):s.line([(u,-79),(u+3.4,-72.8)],WHT,.12)
    s.line([(320,-79),(480,-79)],WHT,.12,(.7,.7));s.line([(389,-81.3),(478,-81.3)],WHT,.12,(3,4.5));s.line([(330,-97.4),(372,-97.4)],WHT,.12,(3,4.5));s.line([(389,-90),(478,-90)],WHT,.12,(3,4.5))
    for w in np.arange(-98.6,-72.6,1.0):
        if not -87<w<-83.6:s.line([(395.4,w),(398.6,w)],WHT,.5)
    s.hatch([(385,-98.5),(394,-98.5),(394,-93)],WHT,1.1,.4);s.hatch([(480,-93),(489,-98.4),(480,-98.4)],WHT,1.1,.4);s.hatch([(486,-91),(504,-94.6),(504,-92.6),(492,-89)],WHT,1.1,.4)
    for u in(400,440,470):s.text('TAXI' if u==440 else 'P',u+2,-81.5+2,1.1,WHT,90) if False else None
    s.line([(504,-93),(600,-92.6)],WHT,.13,(3,4.5));s.line([(504,-97.8),(604,-97.6)],WHT,.13);s.line([(504,-88.8),(604,-87.6)],WHT,.13)
    s.ink()
    for w in(-97.4+1.6,-91.5,-88.3,-82.4,-80.2):
        for d in(-.7,.7):s.soot([(330,w+d),(600 if w<-88 else 478,w+d)],.4,.10)
    for k in range(120):s.spot(s.rng.uniform(325,475),s.rng.choice([-76,-96,-91])+s.rng.normal(0,1),abs(s.rng.normal(.14,.1))+.05,s.rng.uniform(.1,.35))
    s.save('most',80)
Q=lambda x,y:(300+.17*x,-205+.17*y)   # body odečtené z výřezu ortofota 17 cm na bod
# řady stání: (x, y0, y1) svislé a (y, x0, x1) vodorovné, krok v metrech, obsazenost
COLS=[(622,140,330,.45),(690,180,370,.9),(720,180,370,.9),(783,180,415,.9),(813,180,415,.9),(877,180,435,.9),(907,180,435,.9),(975,140,435,.9),(1135,180,390,.35),(1198,120,390,.4),(1225,120,390,.45),(1287,170,405,.65),(1395-1395+300,180,330,.0)]
ROWS=[(117,655,955,.92),(499,880,1205,.95),(530,880,1205,.95),(597,870,1200,.55),(107,320,430,.5)]
def arrival():
    import json
    s=Sheet(304,541,-200,-60,.0925,51);rng=np.random.default_rng(8);s.base=s.asphalt((108,109,110));lot=s.asphalt((122,122,121));pav=s.concrete((168,176,182),.8,1.0);grass=np.array((70,116,106),np.float32)[None,None]*(1+.05*s.n1+.045*s.n2+.09*s.n3+.10*s.g)[...,None]
    poly=lambda p:s.poly_mask([Q(*a) for a in p]);far=[(600,100),(1010,100),(1000,440),(600,430)]
    s.put(lot,poly(far));s.put(lot,poly([(1130,100),(1330,100),(1330,430),(1130,440)]));s.put(lot,poly([(860,480),(1215,480),(1215,615),(860,615)]));s.put(lot,poly([(195,95),(455,90),(455,370),(195,340)]))
    G=[[(28,30),(235,30),(240,70),(300,85),(300,110),(180,130),(185,330),(100,400),(78,430),(60,430)],[(285,410),(452,335),(455,540),(440,585),(290,590)],[(553,110),(598,110),(598,410),(553,415)],[(590,62),(1005,58),(1005,95),(600,95)],[(560,490),(600,500),(700,490),(735,535),(800,600),(590,600),(560,570)],[(1085,120),(1130,98),(1130,440),(1095,430),(1083,300)],[(1145,72),(1332,68),(1332,96),(1150,100)],[(1292,322),(1345,332),(1332,430),(1292,440)],[(1385,108),(1418,118),(1418,310),(1390,310)],[(1350,350),(1418,350),(1418,440),(1380,440),(1340,400)]]
    for g in G:s.put(grass,poly(g));q=[Q(*a) for a in g];s.line(q+[q[0]],(188,192,194),.18)
    for p in([(600,414),(745,398),(745,416),(690,424),(600,424)],[(692,488),(830,484),(830,592),(800,592),(735,535)],[(1187,394),(1250,412),(1240,442),(1190,432)],[(1205,488),(1230,488),(1330,570),(1255,577)],[(996,108),(1020,108),(1006,442),(994,442)],[(100,415),(290,415),(290,565),(100,565)],[(400,440),(440,470),(400,560),(385,560)]):s.put(pav,poly(p))
    s.put(pav,s.box(314,476,-64,-59.8,.15));s.put(pav,s.box(318,476,-86.5,-83,.15))
    cars=[]
    for x,a,b,k in COLS:
        if not k:continue
        n=int((b-a)*.17/2.5);u=Q(x,0)[0]
        for i in range(n+1):
            w=Q(0,a)[1]+i*2.5;s.line([(u-2.4,w-1.25),(u+2.4,w-1.25)],WHT,.11)
            if i<n and rng.random()<k:cars.append((round(u+rng.normal(0,.15),2),round(w,2),round((1.571 if rng.random()<.5 else -1.571)+rng.normal(0,.02),3),int(rng.integers(0,10**6))))
    for y,a,b,k in ROWS:
        n=int((b-a)*.17/2.55);w=Q(0,y)[1]
        for i in range(n+1):
            u=Q(a,0)[0]+i*2.55;s.line([(u-1.27,w-2.4),(u-1.27,w+2.4)],WHT,.11)
            if i<n and rng.random()<k:cars.append((round(u,2),round(w+rng.normal(0,.15),2),round((0 if rng.random()<.5 else 3.142)+rng.normal(0,.02),3),int(rng.integers(0,10**6))))
    L=lambda p,d=None,wd=.13:s.line([Q(*a) for a in p],WHT,wd,d)
    L([(560,45),(1418,40)],(3,4.5));L([(560,62),(1140,58)]);L([(835,475),(1690,468)],(1.5,1.5));L([(600,462),(1640,452)],(3,4.5));L([(640,480),(860,478)]);L([(1030,120),(1020,460)],(3,4.5));L([(1365,60),(1350,330)],(3,4.5));L([(1230,560),(1418,575)],(1.5,1.5));L([(1250,485),(1418,480)],(3,4.5));L([(500,420),(530,590)],(3,4.5))
    for x0,x1,y0,y1 in((592,617,418,478),(1200,1226,448,486),(1012,1055,90,110),(1330,1364,205,233),(1262,1290,572,612)):
        for i in range(int((y1-y0)*.17/1.0)+1):
            a=Q(x0,y0+i/.17);b=Q(x1,y0+i/.17)
            if a[1]<Q(0,y1)[1]:s.line([a,b],WHT,.5)
    for i in range(9):L([(1235+i*23,560),(1262+i*23,490)])
    for w in np.arange(-80,-66,3.4):s.line([(330,w),(470,w)],WHT,.12,(3,4.5)) if False else None
    s.line([(318,-76),(536,-76)],WHT,.13,(3,4.5));s.line([(318,-69.5),(536,-69.5)],WHT,.13,(3,4.5));s.line([(318,-93),(541,-93)],WHT,.13,(3,4.5));s.hatch([(420,-82),(450,-82),(450,-79.5),(420,-79.5)],YEL,1.2,.2)
    s.put(grass,s.box(477.5,541,-73.5,-59,.3));s.put(s.asphalt((108,109,110)),s.box(498,512,-101,-59,.2))
    s.ink()
    for x,a,b,k in COLS:
        for i in range(40):s.spot(Q(x,0)[0]+rng.normal(0,.8),Q(0,rng.uniform(a,b))[1],abs(rng.normal(.13,.1))+.04,rng.uniform(.12,.35))
    for w in(-93+1.8,-93-1.8,-76+1.7,-76-1.7):
        for d in(-.7,.7):s.soot([(320,w+d),(540,w+d)],.4,.10)
    s.save('prijezd',80)
    T=[(572,y) for y in range(125,412,41)]+[(x,78) for x in range(615,1000,48)]+[(1106,y) for y in range(140,430,46)]+[(1312,345),(1300,405),(1290,82),(1240,86),(1170,88),(380,530),(425,545),(432,478),(400,505),(642,575),(692,562),(575,535),(100,60),(130,105),(98,180),(150,165),(112,335),(90,250),(1400,150),(1402,220),(1400,280)]+[(x,396) for x in range(1400,1700,44)]+[(x,88) for x in range(1430,1824,44)]+[(1355,425),(1718,540),(1760,500),(1790,455),(1745,585)]
    tr=[]
    for x,y in T:
        u,w=Q(x,y);tr+= [round(u+rng.normal(0,.8),1),round(w+rng.normal(0,.8),1),round(float(rng.uniform(5.5,9.5) if y!=78 else rng.uniform(4,6.5)),1)]
    json.dump(dict(auta=[v for c in cars for v in c],stromy=tr),open(OUT+'parkoviste.json','w'),separators=(',',':'));print(len(cars),'aut',len(tr)//3,'stromů')
def yard():
    # pruh za jihovýchodním štítem: na snímku ho celý kryje stín haly
    m=np.array(Image.open(OUT+'mid.webp').convert('RGB'))[:,:,::-1].astype(np.float32);u0,w0,r=-120,-420,.25;H,W=m.shape[:2];rng=np.random.default_rng(4);n=cv2.resize(rng.random((H//10,W//10),dtype=np.float32),(W,H),interpolation=cv2.INTER_CUBIC)+cv2.resize(rng.random((H//3,W//3),dtype=np.float32),(W,H),interpolation=cv2.INTER_CUBIC)
    def fill(p,c):
        k=np.zeros((H,W),np.uint8);cv2.fillPoly(k,[np.array([((u-u0)/r,(w-w0)/r) for u,w in p],np.int32)],255,cv2.LINE_AA);k=cv2.GaussianBlur(k,(0,0),1.2).astype(np.float32)[...,None]/255;m[:]=m*(1-k)+np.array(c,np.float32)*(.75+.25*n)[...,None]*k
    fill([(476,-61),(507,-61),(501,-20),(499,0),(476,0)],(70,116,106));fill([(476,0),(499,0),(499,30),(492,46),(476,46)],(126,126,124));fill([(483,30),(492,30),(492,45),(486,45)],(70,116,106))
    Image.fromarray(np.clip(m,0,255).astype(np.uint8)[:,:,::-1]).save(OUT+'mid.webp',quality=82,method=6)
if __name__=='__main__':
    import sys
    for f in(sys.argv[1:] or ['apron','deck','arrival','yard']):globals()[f]()
