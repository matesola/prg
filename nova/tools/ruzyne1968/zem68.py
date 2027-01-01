# Zem staré Ruzyně pro Květen 1968. Spouštět z nova/tools po fetch_jih_hist.py 1966 a 1966 cele.
# Z ortofotomapy 1966 (IPR Praha, snímky VGHMÚř Dobruška) se bere jen měření: kde je beton a jak světlá jsou pole.
# Barvy, spáry a skvrny jsou naše kresba, fotografie se do obrázků nezapéká. Čáry na ploše jsou odečtené z fotografie F1.
#   → public/nova/r68/zem.webp  (celé letiště, osy scény u −3000..3000, w −3000..2400, 2048 × 1843)
#   → public/nova/r68/jih.webp  (starý areál, u 1700..2314,4, w −420..194,4, krok 0,3 m)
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
# ---------- starý areál zblízka
yy,xx=np.mgrid[0:N,0:N].astype(np.float32);uu=U0+(xx+.5)*R;ww=W0+(yy+.5)*R
s=(uu-O[0])*t[0]+(ww-O[1])*t[1];qq=(uu-O[0])*n[0]+(ww-O[1])*n[1]
# před průčelím je na mapě 1966 stín budov, práh by tam viděl trávu: podle P1 a P4 je plocha zpevněná až k budově
mj[(s>-64)&(s<72)&(qq>-1)&(qq<62)]=1
mj[(s>-34)&(s<40)&(qq>-62)&(qq<-16)]=1  # před vstupem je podle P3 parkoviště
bm=cv2.GaussianBlur(mj.astype(np.float32),(0,0),1.2)
tr=np.stack([70+26*sum2(N,N,300),96+24*sum2(N,N,300),52+16*sum2(N,N,300)],2)*(.88+.24*sum2(N,N,24,2)[...,None])
be=np.full((N,N,3),1.,np.float32)*np.array([141.,139,133])*(.84+.32*sum2(N,N,90)[...,None])*(.95+.1*sum2(N,N,9,1)[...,None])
# desky 5 × 5 m rovnoběžné s výpravnou (rozměr desek je odhad), každá má trochu jiný odstín
dx,dy=np.floor(s/5),np.floor(qq/5);hsh=np.modf(np.sin(dx*12.9898+dy*78.233)*43758.5453)[0];be*=(.985+.03*np.abs(hsh))[...,None]
sp=np.minimum(np.abs(s/5-np.round(s/5)),np.abs(qq/5-np.round(qq/5)))*5;be*=(1-.11*np.clip(1-sp/.14,0,1))[...,None]
# patina: kde stojí letadla a kudy se jezdí podél zábrany
for ss,q2 in [(-36,75.7),(45,78),(124,68),(-19.6,114.3),(39,119)]:be*=(1-.13*np.exp(-(((s-ss)/16)**2+((qq-q2)/7)**2)))[...,None]
be*=(1-.07*np.exp(-((qq-33)/6)**2)*(s>-70)*(s<90))[...,None]
img=tr*(1-bm[...,None])+be*bm[...,None]
def cara(P,b,sirka,sila):
    P=[((p[0]-U0)/R,(p[1]-W0)/R) for p in P];v=np.zeros((N,N),np.uint8);cv2.polylines(v,[np.int32(P)],False,255,max(1,int(round(sirka/R))),cv2.LINE_AA);k=(cv2.GaussianBlur(v,(0,0),.7)/255.*sila*bm)[...,None];return img*(1-k)+np.array(b,np.float32)*k
img=cara(CARY_V['spara'],(70,70,68),.32,.75);img=cara(CARY_V['bila'],(196,196,188),.15,.62);img=cara(CARY_V['okr'],(192,150,66),.15,.6)
img+=rng.normal(0,2.5,(N,N,1));cv2.imwrite(OUT+'/jih.webp',np.clip(img,0,255).astype(np.uint8)[:,:,::-1],[cv2.IMWRITE_WEBP_QUALITY,86])
json.dump({'pokryti':pok,'cary':CARY,'jih':[U0,U0+N*R,W0,W0+N*R]},open('../src/ruzyne1968/data/zem68.json','w'),separators=(',',':'))
print('zem.webp',os.path.getsize(OUT+'/zem.webp')//1024,'kB  jih.webp',os.path.getsize(OUT+'/jih.webp')//1024,'kB  pokrytí bodů',len(pok),'\nčáry z F1',CARY)
