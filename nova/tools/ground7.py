# Okolí za Aviatickou: Airport Business Centre, APC, parkovací domy, Jana Kašpara a K Letišti.
# Hrany zeleně a cest z OpenStreetMap (ODbL), stání, povrchy a značení podle Ortofota ČR, okraj a louka jsou přímo ortofoto, © ČÚZK, CC BY 4.0.
# Ve snímku tu leží stíny domů a zaparkovaná auta, proto je střed překreslený. Která stání jsou plná, se čte ze snímku. Výstup: public/nova/t/vychod.webp a vychod.json (auta, stromy, lampy).
from ground2 import *
import json
E=[541,852,-756,-60];R=.2
OSM=json.load(open('ref/osm_vy.json'));V=np.load('ref/vy.npy',mmap_mode='r');VU,VW=520,-770
ZEL=lambda t:t.get('landuse') in('grass','village_green','forest','flowerbed') or t.get('natural') in('grassland','scrub','wood') or t.get('leisure') in('garden','park')
B=lambda u0,u1,w0,w1:[(u0,w0),(u1,w0),(u1,w1),(u0,w1)]
def vychod():
    s=Sheet(*E,R,117);rng=np.random.default_rng(31);i0,i1=int((E[2]-VW)*8),int((E[3]-VW)*8);o=np.array(V[i0:i1,int((E[0]-VU)*8):int((E[1]-VU)*8)]).astype(np.float32);o=cv2.resize(o,(s.W,s.H),interpolation=cv2.INTER_AREA)
    # vyfocená auta na silnicích, které zůstávají ze snímku: přes ně se zkopíruje kus téže vozovky o dvě délky čar dál, u křižovatky jen barva asfaltu
    for u,w,l,b,du,dw in((755.6,-148.9,7.6,4.4,9.12,-15.4),(796.6,-218.4,13,5,-9.12,15.4),(831.5,-694.9,8,4,0,0),(548.6,-91.4,8,4,0,0)):
        r=np.arctan2(-.867,.498) if du else (-.3 if u>800 else 0);X=(s.u-u)*np.cos(r)+(s.w-w)*np.sin(r);Y=-(s.u-u)*np.sin(r)+(s.w-w)*np.cos(r);k=np.clip((l/2-np.abs(X))/.5,0,1)*np.clip((b/2-np.abs(Y))/.5,0,1);k=k[...,None].astype(np.float32)
        if du:q=np.roll(o,(-int(round(dw/R)),-int(round(du/R))),(0,1))
        else:z=(np.abs(X)<l)&(np.abs(Y)<b*.5)&(k[...,0]==0);q=np.median(o[z],0)[None,None]*(1+.03*s.g+.03*s.n3)[...,None]
        o=o*(1-k)+q*k
    louka=np.median(o[(s.u>690)&(s.u<770)&(s.w>-280)&(s.w<-220)],0);print('louka',louka)
    road=s.asphalt((110,112,113));dark=s.asphalt((97,98,100));mid=s.asphalt((126,129,131));pav=s.concrete((160,168,175),.8,1.);lot=s.asphalt((144,151,156));red=s.concrete((126,134,164),.8,.6);bet=s.concrete((150,157,160),1.1,3.)
    grass=np.array((79,114,107),np.float32)[None,None]*(1+.05*s.n1+.045*s.n2+.05*s.n3+.045*s.g)[...,None];bed=grass*.78
    # zeleň: vše, co je v mapě, a co v ní chybí
    G=np.zeros((s.H,s.W),np.float32)
    for t,p in OSM['cesty']:
        if ZEL(t) and len(p)>3 and p[0]==p[-1]:G=np.maximum(G,s.poly_mask(p))
    for p in([(541,-700),(604,-694),(609,-688),(616,-679),(626,-675),(631,-668),(633.5,-656),(638,-645),(645,-631),(652,-621),(657,-606),(658.5,-590.5),(632,-590.5),(606,-588),(541,-588)],B(667,680,-690,-645),B(686.5,691,-650.5,-646.6),B(697,744,-650.5,-646.6),B(752,764,-650.5,-646.6),B(700,820,-637.4,-634.4),
        [(701,-592),(714,-592),(714,-564),(720,-564),(719,-545),(712,-540),(706,-542),(701,-552)],B(723,741,-564,-549),[(560,-515),(572,-515),(572,-505),(580,-503),(579,-499),(566,-500.6),(560,-506)],[(541,-519),(556,-497),(556,-490),(541,-490)],[(551,-314),(554.4,-310),(554.4,-290),(551,-294)],[(551,-268),(554.4,-264),(554.4,-254),(551,-258)],B(572,587,-408.6,-400),
        [(829,-496),(833,-494),(840,-488),(840,-330),(836,-315),(829,-301),(822,-322),(829,-340),(831,-480)],B(688,691.5,-491,-480.4),B(697.4,700,-491,-480.4),B(783.6,786,-491,-480.4),B(689.6,692,-474.6,-464.6),B(698,700.6,-474.6,-464.6),B(781.4,784,-474.6,-464.6),B(669,674,-459,-450),B(689.4,692,-458,-451),B(789,798.6,-476.6,-474.4),B(804.6,814,-476.6,-474.4),B(789,798.6,-330.8,-327.8),B(804.6,814,-330.8,-327.8),B(789,798.6,-322,-319.6),B(804.6,814,-322,-319.6)):G=np.maximum(G,s.poly_mask(p))
    s.base=road.copy();hi=np.zeros((s.H,s.W),np.float32)
    def area(c,p,h=0):m=s.poly_mask(p);s.put(c,m);hi[:]=hi*(1-m)+m*h
    def pas(c,p,wd,h=1,cap=True):
        m=np.zeros((s.H,s.W),np.uint8);q=[(int((u-s.u0)/R*16),int((w-s.w0)/R*16)) for u,w in p]
        for a,b in zip(q,q[1:]):cv2.line(m,a,b,255,max(1,int(round(wd/R))),cv2.LINE_AA,4)
        m=m.astype(np.float32)/255;s.put(c,m);hi[:]=hi*(1-m)+m*h
    # ---- zpevněné plochy
    area(mid,[(699,-634.4),(846,-634.4),(846,-519),(724,-519),(699,-534)]);area(dark,[(667,-497),(792,-499),(797,-483),(827,-483),(827,-304),(776,-304),(776,-446),(700,-446),(692,-447),(676,-447),(667,-452)])
    area(lot,[(667.5,-446),(676,-447),(697,-446),(699,-453),(770,-453),(770,-441),(775.6,-441),(775.6,-306),(766,-299),(691,-299),(691,-312),(688,-318),(694,-323),(690,-330),(676,-333),(669,-345)],1);area(mid,B(541,608,-361,-345));area(mid,B(604,620,-345,-206));area(mid,[(594,-590),(630,-590),(630,-503),(594,-503)])
    area(pav,B(541,555,-343,-217),1);area(red,B(541,552,-340,-222),1);area(pav,B(552.5,606,-224,-214),1);area(mid,B(541,560,-155,-60))
    s.put(grass,G);hi*=1-G
    # keře a záhony
    for p in(B(700,770,-453.6,-451.4),B(686,706,-435.6,-432.4),B(701,762,-315.8,-314.2),B(775.6,778,-440,-306),B(827,829.6,-482,-304),B(610.1,611.3,-579,-503),B(592,620,-495.6,-493),B(669.4,672.8,-433,-376),B(678,766,-649.6,-647.4),B(541,644,-193,-187)):s.put(bed,s.poly_mask(p)*G)
    # ---- cesty přes zeleň: vozidla, pak pěší
    pas(road,[(647,-634),(637,-628),(622,-618.5),(612,-613.6),(596,-611)],6,0);pas(mid,[(614,-684),(615,-656),(616,-640),(617,-622)],3.4,0)
    for p,wd in(([(663,-525),(683,-516),(703.5,-505.5)],8.5),([(701,-508.6),(760,-509.6),(800,-510)],5.4)):pas(bet,p,wd)
    for t,p in OSM['cesty']:
        h=t.get('highway')
        if h in('footway','path','steps') and t.get('footway')!='crossing' and not t.get('tunnel') and t.get('layer','0')=='0' and t.get('indoor')!='yes':
            if t.get('surface') in('ground','dirt','grass') or h=='path':
                m=np.zeros((s.H,s.W),np.uint8);q=[(int((u-s.u0)/R),int((w-s.w0)/R)) for u,w in p]
                for a,b in zip(q,q[1:]):cv2.line(m,a,b,255,3,cv2.LINE_AA)
                s.put(np.array((104,124,140),np.float32)[None,None]*(1+.08*s.n3+.08*s.g)[...,None],cv2.GaussianBlur(m,(0,0),1.6).astype(np.float32)/255*.7)
            else:pas(pav,p,2.2)
    # ---- obrubníky: přechod vozovky a zeleně nebo chodníku
    Z=np.maximum(G,0);tv=np.clip(np.maximum(cv2.GaussianBlur(Z,(0,0),.5),hi),0,1);g=cv2.GaussianBlur(tv,(0,0),.7);s.put(np.array((186,190,192),np.float32)[None,None]*(1+.05*s.g)[...,None],np.clip(1-np.abs(g-.5)/.36,0,1)*.62)
    # ---- značení
    L=lambda p,d=None,wd=.17,a=235:s.line(p,WHT,wd,d,a)
    def zebra(a,b,sir=4.):
        a,b=np.array(a,float),np.array(b,float);l=np.hypot(*(b-a))
        if l>26:return
        d=(b-a)/l;n=np.array((-d[1],d[0]));k=int(l/1.);
        for i in range(k):c=a+d*(i+.5)*l/k;s.line([c-n*sir/2,c+n*sir/2],WHT,.5,None,220)
    for t,p in OSM['cesty']:
        if t.get('footway')=='crossing' and (t.get('crossing') in('marked','zebra','uncontrolled','traffic_signals') or t.get('crossing:markings') in('yes','zebra')):
            a,b=np.array(p[0],float),np.array(p[-1],float);l=np.hypot(*(b-a))
            if E[0]+2<a[0]<826 and -701<a[1]<-104 and l>3:d=(b-a)/l*.4;zebra(a+d,b-d)
    osy=[[(662.4,-604),(662.4,-560),(662.2,-460),(662.2,-384)],[(662,-366),(662.6,-352)],[(660.6,-606),(657,-617),(651,-629),(645.5,-641),(641,-652)],[(653,-694.8),(700,-696.6),(790,-696.4),(826,-696.6)],[(676,-643.4),(760,-642.8),(786,-644.6),(790,-650)],[(560,-203.4),(600,-203.6),(640,-203.6)],[(600,-149.4),(640,-149),(650,-152),(654.6,-160),(655,-190)],[(541,-397),(560,-388),(580,-377.5),(602,-364.5),(622,-355),(640,-343),(651,-329),(658,-314),(661.6,-296),(662.6,-270),(663.4,-216)],[(664.4,-196),(664.8,-160),(666,-140),(666,-124),(661,-109),(652,-99)]]
    for p in osy:L(p,(3,4.5))
    for p in([(658.9,-600),(658.9,-384)],[(665.4,-600),(665.4,-384)],[(653,-691.2),(826,-692.8)],[(660,-701),(826,-700.6)],[(667.6,-300),(668.8,-260),(668.6,-206)]):L(p,None,.12,190)
    for a in(-336,-322,-308):pass
    s.hatch([(663.4,-236),(665.4,-236),(665.6,-214),(663.2,-214)],WHT,1.1,.38);s.hatch([(663.4,-205),(665.6,-205),(665.4,-184),(663.8,-184)],WHT,1.1,.38);s.hatch([(607,-366),(622,-360),(632,-352),(618,-357)],WHT,1.2,.4);s.hatch([(783,-662),(796,-664),(792,-659.6),(782,-655)],WHT,1.2,.42)
    # ---- stání; která jsou plná, prozradí snímek: auto je proti asfaltu vedle výrazně světlejší, tmavší nebo barevné
    cars=[];lum=o.sum(2)/3
    def plne(u,w,rot):
        a,b=(.75,1.8) if rot else (1.8,.75);x0,x1,y0,y1=[int(round(q/R)) for q in(u-b-s.u0,u+b-s.u0,w-a-s.w0,w+a-s.w0)];q=o[y0:y1,x0:x1]
        if not q.size:return False
        k=int(7/R);z=o[max(0,y0-k):y1+k,max(0,x0-k):x1+k];l=z.sum(2)/3;ref=np.percentile(l,35);c=q.sum(2)/3
        return float(((np.abs(c-ref)>19)|(q.max(2)-q.min(2)>34)).mean())>.42
    def car(u,w,r):cars.append((round(float(u+rng.normal(0,.10)),2),round(float(w+rng.normal(0,.10)),2),round(float(r+rng.normal(0,.02)),3),int(rng.integers(0,10**6))))
    def rada(u0,n,w0,w1,st=2.5):   # stání vedle sebe ve směru u
        for i in range(n+1):L([(u0+i*st,w0),(u0+i*st,w1)],None,.16)
        for i in range(n):
            c=(u0+(i+.5)*st,(w0+w1)/2)
            if plne(*c,0):car(*c,0 if rng.random()<.5 else 3.142)
    def sloupec(w0,n,u0,u1,st=2.5):
        for i in range(n+1):L([(u0,w0+i*st),(u1,w0+i*st)],None,.16)
        for i in range(n):
            c=((u0+u1)/2,w0+(i+.5)*st)
            if plne(*c,1):car(*c,1.571 if rng.random()<.5 else -1.571)
    for a in((668.6,8,-490.2,-485.3),(668.6,8,-485.3,-480.4),(700.4,33,-490.2,-485.3),(700.4,33,-485.3,-480.4),(668.6,8,-474.4,-469.5),(668.6,8,-469.5,-464.6),(700.8,32,-474.4,-469.5),(700.8,32,-469.5,-464.6),(674.2,6,-459,-454.1),(700.2,30,-459,-454.1),(700.2,28,-451.4,-446.5),(685.4,7,-440.4,-435.6),(685.4,7,-432.4,-427.6),(701,24,-320.8,-315.9),(701,24,-314.2,-309.3),(694,29,-303.7,-298.9)):rada(*a)
    for a in((-440,45,770.2,775),(-319.6,6,770.2,775),(-434.6,43,777.8,782.6),(-319.6,6,777.8,782.6),(-474,57,788.6,793.4),(-474,57,793.4,798.2),(-319.4,5,788.6,793.4),(-319.4,5,793.4,798.2),(-474,57,804.6,809.4),(-474,57,809.4,814.2),(-319.4,5,804.6,809.4),(-319.4,5,809.4,814.2),(-481,70,821,825.8),(-497,5,791.4,796),(-436.4,30,744.4,749.2),(-437,27,757.4,762.2),(-581,10,605.3,610),(-549,8,605.3,610),(-524,8,605.3,610),(-581,8,611.4,616),(-553,8,611.4,616),(-524,8,611.4,616),(-578.6,30,623,627.7),(-460.5,9,600.2,605)):sloupec(*a)
    # podélná a šikmá stání: poloha ze snímku
    for u,w,r in((597.6,-562,.9),(597.4,-548,.9),(597.6,-543,.9),(598,-536,.9),(598,-530,.9),(598.6,-524,.9),(598.6,-518,.9),(598.4,-513,.9),(602.6,-495.6,1.571),(609,-495.6,1.571),(615,-495.6,1.571),(624.6,-495.6,1.571),(630.4,-495.6,1.571),(636,-495.6,1.571),(612.4,-453,0),(612.4,-445,0),(612.4,-437,0),(612.4,-415,0),(571,-402.6,1.571),(577,-402.6,1.571),(617.4,-304,.5),(616.6,-296,.5),(617.4,-287,.5),(617,-250,.5),(616.6,-238,.5),(616.8,-231,.5)):car(u,w,r)
    for i in range(24):w=-338+i*4.9;L([(615,w+2.2),(619.4,w)],None,.16)
    def sipka(u,w,r,l=3.6):
        d=np.array((np.sin(r),np.cos(r)));n=np.array((d[1],-d[0]));c=np.array((u,w),float);s.line([c-d*l/2,c+d*l*.15],WHT,.16);s.fill([c+d*l*.1+n*.42,c+d*l*.1-n*.42,c+d*l/2],WHT)
    for u in(706,775):
        for w,r in((-494.6,-1.571),(-491.8,1.571),(-478.8,-1.571),(-475.8+.2,1.571),(-462.8,-1.571),(-459.9,1.571)):sipka(u,w,r)
    for u,r in((784.8,0),(787,3.142),(800.4,0),(802.6,3.142),(816.4,0),(818.8,3.142)):
        for w in(-470,-400,-336):sipka(u,w,r)
    s.ink()
    for p in osy:
        for d in(-2.6,-1.2,1.2,2.6):
            q=[np.array(a,float) for a in p];f=[]
            for i,a in enumerate(q):t=(q[min(i+1,len(q)-1)]-q[max(i-1,0)]);t/=np.hypot(*t);f.append(a+np.array((-t[1],t[0]))*d)
            s.soot(f,.5,.08)
    for q in cars:
        for k in range(2):s.spot(q[0]+rng.normal(0,.9),q[1]+rng.normal(0,.9),abs(rng.normal(.16,.1))+.05,rng.uniform(.10,.28))
    # ---- okraj: ortofoto. Překreslený je jen zastavěný střed.
    K=s.poly_mask([(541,-692),(606,-701),(640,-703),(826,-703),(826,-640),(846,-634),(846,-519),(806,-518),(797,-505),(812,-497),(828.4,-484),(828.4,-304),(776,-303),(766,-296),(676,-290),(674,-212),(672,-104),(541,-104)]);K=np.maximum(K,s.poly_mask([(541,-104),(640,-104),(560,-60),(541,-60)])*0)
    d=cv2.distanceTransform((K>.5).astype(np.uint8),cv2.DIST_L2,5)*R;k=np.clip(d/2.5,0,1);k=(k*k*(3-2*k))[...,None];s.base=o*(1-k)+s.base*k
    # pod domy jedna barva: soubor je menší
    for b in(B(572,586,-335,-222),B(700,716,-395,-345),B(716,733,-405,-360),B(550,645,-180,-159),B(684,758,-678,-656),):s.base[s.poly_mask(b)>.5]=(128,132,134)
    # střechy domů, které se kreslí ze snímku (policie, rozvodna, catering a malé domy)
    for i,p in DOMY.items():
        if i in(33,32,14,34,56,57,58,59,60,118):m=cv2.GaussianBlur(cv2.dilate(s.poly_mask(p),np.ones((7,7),np.uint8)),(0,0),1.)[...,None];s.base=s.base*(1-m)+np.clip(o*1.06,0,255)*m
    # auta na střeše parkovacího domu PA Smart: obsazená místa ze snímku
    pa=[]
    for w in(-181.3,-172.2,-165.4,-156.3):
        for i in range(45):
            u=547.4+i*2.36
            if w in(-172.2,-165.4) and (u<560.5 or 635.6<u<647.4) or not plne(u,w,0):continue
            pa+=[round(u+rng.normal(0,.08),2),round(w-(.8 if w>-160 else 0)+rng.normal(0,.12),2),0 if rng.random()<.5 else 3.142,int(rng.integers(0,97))]
    s.save('vychod',76);return s,cars,o,pa
OK_=OUT+'okoli.json';DOMY={i:list(zip(b['p'][::2],b['p'][1::2])) for i,b in enumerate(json.load(open(OK_))['b']) if VU<min(b['p'][::2]) and max(b['p'][::2])<VU+364 and VW<min(b['p'][1::2]) and max(b['p'][1::2])<-20}
def vysky():
    # výšky malých domů bez vlastního modelu z rozdílu povrchu a terénu; do okoli.json se píše jen h
    D=np.load('ref/vy_dmp.npy')-np.load('ref/vy_dmr.npy');q=json.load(open(OK_));z=[]
    for i,p in DOMY.items():
        m=np.zeros(D.shape,np.uint8);cv2.fillPoly(m,[np.array([[(a-VU)*2,(b-VW)*2] for a,b in p],np.int32)],1);m=cv2.erode(m,np.ones((3,3),np.uint8));h=D[m>0]
        if len(h)>8 and np.median(h)>1.8:z.append((i,q['b'][i]['h'],round(float(np.median(h)),1)));q['b'][i]['h']=z[-1][2]
    print('výšky',z);json.dump(q,open(OK_,'w'),separators=(',',':'),ensure_ascii=False)
def rostliny(cars):
    # stromy: vrcholy korun z rozdílu povrchu a terénu; domy z OSM se vynechají
    D=np.load('ref/vy_strom.npy');T=np.load('ref/vy_dmr.npy');H=D-T;v=np.zeros(H.shape,np.uint8);P=lambda p:np.array([[(a-VU)*2,(b-VW)*2] for a,b in p],np.int32)
    for t,p in OSM['cesty']:
        if t.get('building') and len(p)>3:cv2.fillPoly(v,[P(p)],1)
    for b in(B(566,592,-581,-503),B(676,770,-688,-646),B(700,806,-622,-540),B(549,608,-343,-214),B(690,740,-416,-328),B(540,658,-188,-152),B(738,784,-770,-730),B(798,842,-770,-730),B(815,842,-690,-630),B(853,884,-770,-300),B(541,610,-108,-60),B(698,765,-216,-106),B(720,742,-532,-518),B(630,654,-300,-243),B(804,816,-590,-560),B(738,806,-528,-515),B(520,562,-770,-700),B(600,622,-600,-560)):cv2.fillPoly(v,[P(b)],1)
    from mosty import M1,M2
    for b in(M1,M2):cv2.fillPoly(v,[P(b)],1)
    v=cv2.dilate(v,np.ones((5,5),np.uint8));a=cv2.resize(np.array(V[::4,::4]),(H.shape[1],H.shape[0]),interpolation=cv2.INTER_AREA).astype(np.float32);zel=(a[...,1]-a[...,0])/(a.sum(2)/3+3)
    Q=np.where((v==0)&(H<24),H,0).astype(np.float32);Q=cv2.GaussianBlur(Q,(0,0),1.5);out=[]
    M=cv2.dilate(Q,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11)));y,x=np.nonzero((Q>=M-1e-4)&(Q>2.4))
    for i,j in zip(y,x):
        u,w=VU+(j+.5)/2,VW+(i+.5)/2;n=(Q[max(0,i-3):i+4,max(0,j-3):j+4]>1.6).mean()
        if n<.6 or cv2.GaussianBlur(zel[max(0,i-4):i+5,max(0,j-4):j+5],(0,0),2)[min(4,i),min(4,j)]<-.02:continue
        out.append((round(u,1),round(w,1),round(float(min(H[max(0,i-1):i+2,max(0,j-1):j+2].max(),19)),1)))
    out.sort(key=lambda q:-q[2]);keep=[]
    for q in out:
        r=max(2.6,q[2]*.33)
        if all((q[0]-k[0])**2+(q[1]-k[1])**2>r*r for k in keep) and not any((q[0]-c[0])**2+(q[1]-c[1])**2<4 for c in cars):keep.append(q)
    return keep
def lampy_():
    # paty lamp z OSM; vyložení míří k nejbližší vozovce. Výška 10 m u ulic a 7,5 m na parkovištích je odhad z panoramat.
    out=[];S=[(t.get('highway'),np.array(p,float)) for t,p in OSM['cesty'] if t.get('highway') in('primary','primary_link','secondary','secondary_link','tertiary','residential','unclassified','service') and not t.get('tunnel')]
    for t,p in OSM['body']:
        if t.get('highway')!='street_lamp' or not(541<p[0]<884 and -770<p[1]<-20):continue
        q=np.array(p,float);best=(1e9,None,'')
        for h,l in S:
            a,b=l[:-1],l[1:];d=b-a;k=np.clip(((q-a)*d).sum(1)/np.maximum((d*d).sum(1),1e-6),0,1)[:,None];c=a+d*k;r=np.hypot(*(c-q).T);i=int(r.argmin())
            if r[i]<best[0]:best=(float(r[i]),c[i],h)
        d,c,h=best;ul=h!='service' and d<14;out.append([p[0],p[1],round(float(np.arctan2(c[0]-q[0],c[1]-q[1])),2),1 if ul else .7,round(float(np.clip(d-2.2,1.1,3.8)),1) if ul else 1.1])
    return out
if __name__=='__main__':
    s,cars,o,pa=vychod();T=rostliny(cars);lampy=lampy_()
    print(len(cars),'aut',len(T),'stromů',len(lampy),'lamp');json.dump(dict(auta=[v for c in cars for v in c],stromy=[v for q in T for v in q],lampy=lampy,smart=pa),open(OUT+'vychod.json','w'),separators=(',',':'))
    q=cv2.imread('/tmp/vychod.jpg');k=q.shape[1]/(E[1]-E[0])
    for u,w,_,_ in cars:cv2.circle(q,(int((u-E[0])*k),int((w-E[2])*k)),4,(0,0,255),-1)
    for u,w,h in T:cv2.circle(q,(int((u-E[0])*k),int((w-E[2])*k)),max(3,int(h*.33*k)),(0,255,0),1)
    for u,w,*_ in lampy:cv2.circle(q,(int((u-E[0])*k),int((w-E[2])*k)),5,(0,255,255),-1)
    cv2.imwrite('/tmp/k/vy_kontrola.jpg',q)
    print(len(pa)//4,'aut na střeše');vysky()
