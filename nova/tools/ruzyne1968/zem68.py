# Zem staré Ruzyně pro Květen 1968. Spouštět z nova/tools po fetch_jih_hist.py 1966 a 1966 cele.
# Z ortofotomapy 1966 (IPR Praha, snímky VGHMÚř Dobruška) se bere jen měření: kde je beton a jak světlá jsou pole.
# Barvy, spáry a skvrny jsou naše kresba, fotografie se do obrázků nezapéká. Čáry na ploše jsou odečtené z fotografie F1.
#   → public/nova/r68/zem.webp  (celé letiště, osy scény u −3000..3000, w −3000..2400, 2048 × 1843)
#   → public/nova/r68/jih.webp  (starý areál, u 1700..2314,4, w −420..194,4, krok 0,3 m)
#   → public/nova/r68/plocha.webp (123 × 123 m kolem zábrany a stání z F1, krok 6 cm)
#   → nova/src/ruzyne1968/data/zem68.json (pokrytí mapy 1966, čáry z F1)
import numpy as np,cv2,json,os,math
OUT='../../public/nova/r68';os.makedirs(OUT,exist_ok=True);rng=np.random.default_rng(1968)
def sum2(h,w,s,o=3):
    a=np.zeros((h,w),np.float32)
    for i in range(o):
        k=2**i;n=cv2.resize(rng.random((max(2,int(h/s*k)+2),max(2,int(w/s*k)+2)),dtype=np.float32),(w,h),interpolation=cv2.INTER_CUBIC);a+=n/k
    return a/ (2-2**(1-o))
# ---------- kamera F1 (nova/tools/ruzyne1968/f1_kamera.py): z bodů obrazu na zem
O=np.array([1990.,-202.]);t=np.array([.776,.631]);t/=np.hypot(*t);n=np.array([-t[1],t[0]])
KAM=dict(c=[1982.0,-182.7],h=3.548,f=1139.9,p=-.003,th=math.radians(156.3))
def zem_z_f1(u,v):
    a=(u-512)/KAM['f'];b=(341.5-v)/KAM['f'];c,s=math.cos(KAM['p']),math.sin(KAM['p']);h=KAM['h']
    z=h*(c-b*s)/(-s-b*c);zc=z*c-h*s;x=a*zc;d=np.array([math.cos(KAM['th']),math.sin(KAM['th'])]);r=np.array([-d[1],d[0]])
    return (np.array(KAM['c'])+z*d+x*r).round(2).tolist()
CARY={'bila':[zem_z_f1(0,555),zem_z_f1(1024,435)],'okr':[zem_z_f1(520,470),zem_z_f1(1020,437)],'spara':[zem_z_f1(175,400),zem_z_f1(560,490),zem_z_f1(1000,590)]}
# co je vidět na F1, je doložené; čáry za okrajem snímku pokračují rovně (prodloužení je odhad)
def prodluz(P,a,b):
    P=[np.array(p) for p in P];d0=(P[0]-P[1])/np.hypot(*(P[0]-P[1]));d1=(P[-1]-P[-2])/np.hypot(*(P[-1]-P[-2]));return [(P[0]+d0*a).round(2).tolist()]+[p.tolist() for p in P]+[(P[-1]+d1*b).round(2).tolist()]
CARY_V={'bila':prodluz(CARY['bila'],25,25),'okr':prodluz(CARY['okr'],12,25),'spara':prodluz(CARY['spara'],45,6)}
# ---------- celé letiště
a=cv2.cvtColor(np.load('ref/cele1966.npy'),cv2.COLOR_BGR2GRAY);H,W=a.shape
nd=cv2.morphologyEx((a>=251).astype(np.uint8),cv2.MORPH_OPEN,np.ones((41,41),np.uint8))
g=cv2.GaussianBlur(a,(0,0),1.5);loc=cv2.GaussianBlur(a.astype(np.float32),(0,0),60)
m=((g>168)&(g.astype(np.float32)>loc+18)&(nd==0)).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
k,lab,st,_=cv2.connectedComponentsWithStats(m,8);beton=np.zeros_like(m)
for u,w in [(0,650),(800,655),(1900,650),(-500,-300),(150,-200),(1560,-500),(1900,-450),(2100,520),(60,200)]:
    l=lab[int(w+3000)-6:int(w+3000)+7,int(u+3000)-6:int(u+3000)+7]
    if (l>0).any():beton|=(lab==np.bincount(l[l>0]).argmax()).astype(np.uint8)
# pojezdovka od jihozápadního rohu plochy k dráze 13/31: práh ji na 150 m ztratil, oba konce na sebe ale navazují (vlákno LETADLA)
cv2.polylines(beton,[np.int32([(u+3000,w+3000) for u,w in((1752,196),(1728,232),(1710,264),(1703,294),(1711,322),(1728,352))])],False,1,24)
# starý areál v jemném kroku
j=cv2.cvtColor(np.load('ref/jih1966.npy'),cv2.COLOR_BGR2GRAY);R=.3;U0,W0,N=1700,-420,2048
c=j[int((W0+700)/R):int((W0+700)/R)+N,int((U0-900)/R):int((U0-900)/R)+N];c=cv2.copyMakeBorder(c,0,N-c.shape[0],0,N-c.shape[1],cv2.BORDER_REPLICATE)
mj=(cv2.GaussianBlur(c,(0,0),2.5)>150).astype(np.uint8);mj=cv2.morphologyEx(cv2.morphologyEx(mj,cv2.MORPH_OPEN,np.ones((9,9),np.uint8)),cv2.MORPH_CLOSE,np.ones((15,15),np.uint8))
L=int(N*R);mm=cv2.resize(mj*255,(L,L),interpolation=cv2.INTER_AREA)>110;x0,y0=U0+3000,W0+3000;vy=beton[y0:y0+L,x0:x0+L];vy[:]=mm[:vy.shape[0],:vy.shape[1]]
# asfaltová část dráhy 04/22 (tmavá, práh hledání ji nezachytí): osa odečtená z mapy
asf=np.zeros_like(m);A,B=np.array([1558.,-690.]),np.array([1503.,1600.]);d=(B-A)/np.hypot(*(B-A));q=np.array([-d[1],d[0]])
P0,P1=A+d*480,B;cv2.fillPoly(asf,[np.int32([(p+3000) for p in (P0+q*24,P1+q*24,P1-q*24,P0-q*24)])],1);asf&=(1-beton)
pole=cv2.GaussianBlur(a.astype(np.float32),(0,0),9);lo,hi=np.percentile(pole[nd==0],[4,96]);pole=np.clip((pole-lo)/(hi-lo),0,1);pole[nd>0]=.42
def barvy(pole,beton,asf,h,w,jemne):
    s=sum2(h,w,140 if not jemne else 260)
    tr=np.stack([58+92*pole,80+70*pole,44+52*pole],2)*(.86+.28*s[...,None])          # tráva a pole: tmavá zeleň až světlé osení
    be=np.array([138.,137,131])*(.86+.28*sum2(h,w,60)[...,None]);asc=np.array([88.,88,88])*(.88+.24*s[...,None])
    o=tr*(1-beton[...,None])+be*beton[...,None];o=o*(1-asf[...,None])+asc*asf[...,None];return o
SW,SH=2048,1843;f=lambda x:cv2.resize(x.astype(np.float32),(SW,SH),interpolation=cv2.INTER_AREA)
zem=barvy(f(pole),f(beton),f(asf),SH,SW,False)+rng.normal(0,3,(SH,SW,1))
cv2.imwrite(OUT+'/zem.webp',np.clip(zem,0,255).astype(np.uint8)[:,:,::-1],[cv2.IMWRITE_WEBP_QUALITY,84])
# pokrytí mapy 1966: za hranicí Prahy mapa není, tam zůstane dnešní zem
ok=cv2.morphologyEx((nd==0).astype(np.uint8),cv2.MORPH_ERODE,np.ones((31,31),np.uint8));cn,_=cv2.findContours(ok,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE);cn=max(cn,key=cv2.contourArea)
pok=[[int(p[0][0]-3000),int(p[0][1]-3000)] for p in cv2.approxPolyDP(cn,25,True)]
# ---------- starý areál zblízka: základ (beton, tráva, skvrny) v kroku 0,3 m, spáry a čáry se kreslí zvlášť v kroku každé desky
yy,xx=np.mgrid[0:N,0:N].astype(np.float32);uu=U0+(xx+.5)*R;ww=W0+(yy+.5)*R
SQ=lambda uu,ww:((uu-O[0])*t[0]+(ww-O[1])*t[1],(uu-O[0])*n[0]+(ww-O[1])*n[1])
s,qq=SQ(uu,ww)
# před průčelím je na mapě 1966 stín budov, práh by tam viděl trávu: podle P1 a P4 je plocha zpevněná až k budově
mj[(s>-64)&(s<72)&(qq>-1)&(qq<62)]=1
mj[(s>-34)&(s<40)&(qq>-62)&(qq<-16)]=1  # před vstupem je podle P3 parkoviště
bm=cv2.GaussianBlur(mj.astype(np.float32),(0,0),1.2)
tr=np.stack([70+26*sum2(N,N,300),96+24*sum2(N,N,300),52+16*sum2(N,N,300)],2)*(.88+.24*sum2(N,N,24,2)[...,None])
be=np.full((N,N,3),1.,np.float32)*np.array([141.,139,133])*(.84+.32*sum2(N,N,90)[...,None])*(.95+.1*sum2(N,N,9,1)[...,None])
# patina: kde stojí letadla a kudy se jezdí podél zábrany
for ss,q2 in [(-36,75.7),(45,78),(124,68),(-19.6,114.3),(57,119)]:be*=(1-.13*np.exp(-(((s-ss)/16)**2+((qq-q2)/7)**2)))[...,None]
be*=(1-.07*np.exp(-((qq-33)/6)**2)*(s>-70)*(s<90))[...,None]
def dokresli(be,tr,bm,uu,ww,R,jemne):
    """spáry desek 5 × 5 m (rozměr je odhad), čáry a opravená spára z F1, stání aut podle P3"""
    s,qq=SQ(uu,ww);h,w=s.shape;be=be.copy()
    dx,dy=np.floor(s/5),np.floor(qq/5);hsh=np.modf(np.sin(dx*12.9898+dy*78.233)*43758.5453)[0];be*=(.985+.03*np.abs(hsh))[...,None]
    sp=np.minimum(np.abs(s/5-np.round(s/5)),np.abs(qq/5-np.round(qq/5)))*5
    if jemne:
        be*=(1-.19*np.clip(1-sp/.022,0,1)-.04*np.clip(1-sp/.09,0,1))[...,None]                       # úzká tmavá spára a světlejší lem
        be*=(.93+.14*sum2(h,w,26,3)[...,None])*(.965+.07*rng.random((h,w,1),dtype=np.float32))        # drobné skvrny a zrno betonu
        k=sum2(h,w,420,2);be*=(1-.10*np.clip((k-.62)/.1,0,1))[...,None]                                # sem tam tmavší flek po oleji
    else:be*=(1-.11*np.clip(1-sp/.14,0,1))[...,None]
    img=tr*(1-bm[...,None])+be*bm[...,None]
    def cara(img,P,b,sirka,sila,roztres=0):
        P=[((p[0]-uu[0,0])/R+.5,(p[1]-ww[0,0])/R+.5) for p in P];v=np.zeros((h,w),np.uint8);cv2.polylines(v,[np.int32(np.array(P)*16)],False,255,max(1,int(round(sirka/R))),cv2.LINE_AA,4)
        k=cv2.GaussianBlur(v,(0,0),.7 if not jemne else 1.1)/255.
        if roztres:k=np.clip(k*(.55+.9*sum2(h,w,roztres,2)),0,1)                                       # vybledlá barva, místy ošoupaná
        k=(k*sila*bm)[...,None];return img*(1-k)+np.array(b,np.float32)*k
    img=cara(img,CARY_V['spara'],(70,70,68),.32,.78);img=cara(img,CARY_V['bila'],(196,196,188),.15,.66,40 if jemne else 0);img=cara(img,CARY_V['okr'],(192,150,66),.15,.6,40 if jemne else 0)
    for i in range(-12,13):                                                                            # šikmá stání před vstupem (P3), rozteč odhad
        a0=O+(i*2.6)*t-31*n;a1=O+(i*2.6+1.2)*t-36*n;img=cara(img,[a0,a1],(188,188,180),.1,.5)
    return img
img=dokresli(be,tr,bm,uu,ww,R,False)+rng.normal(0,2.5,(N,N,1));cv2.imwrite(OUT+'/jih.webp',np.clip(img,0,255).astype(np.uint8)[:,:,::-1],[cv2.IMWRITE_WEBP_QUALITY,86])
# ---------- plocha tam, kde divák stojí: 6 cm na bod, stejný základ zvětšený z hrubé desky
RJ=.06;c0=O+(-8)*t+52*n;PU0,PW0=round(float(c0[0])-N*RJ/2,2),round(float(c0[1])-N*RJ/2,2)
yy,xx=np.mgrid[0:N,0:N].astype(np.float32);uj=PU0+(xx+.5)*RJ;wj=PW0+(yy+.5)*RJ;mx=((uj-U0)/R-.5).astype(np.float32);my=((wj-W0)/R-.5).astype(np.float32)
zv=lambda a:cv2.remap(a.astype(np.float32),mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
img=dokresli(zv(be),zv(tr),np.clip(zv(bm),0,1),uj,wj,RJ,True);cv2.imwrite(OUT+'/plocha.webp',np.clip(img,0,255).astype(np.uint8)[:,:,::-1],[cv2.IMWRITE_WEBP_QUALITY,88])
json.dump({'pokryti':pok,'cary':CARY,'jih':[U0,round(U0+N*R,2),W0,round(W0+N*R,2)],'predni':[PU0,round(PU0+N*RJ,2),PW0,round(PW0+N*RJ,2)]},open('../src/ruzyne1968/data/zem68.json','w'),separators=(',',':'))
print('zem.webp',os.path.getsize(OUT+'/zem.webp')//1024,'kB  plocha.webp',os.path.getsize(OUT+'/plocha.webp')//1024,'kB  jih.webp',os.path.getsize(OUT+'/jih.webp')//1024,'kB  pokrytí bodů',len(pok),'\nčáry z F1',CARY)
