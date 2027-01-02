# Zem staré Ruzyně pro Květen 1968. Spouštět z nova/tools po fetch_jih_hist.py 1966 a 1966 cele.
# Z ortofotomapy 1966 (IPR Praha, snímky VGHMÚř Dobruška) se bere jen měření: kde je beton a jak světlá jsou pole.
# Barvy, spáry a skvrny jsou naše kresba, fotografie se do obrázků nezapéká. Čáry na ploše jsou odečtené z fotografie F1.
#   → public/nova/r68/zem.webp  (celé letiště, osy scény u −3000..3000, w −3000..2400, 2048 × 1843)
#   → public/nova/r68/jih.webp  (starý areál, u 1700..2314,4, w −420..194,4, krok 0,3 m)
#   → public/nova/r68/okoli.webp (2,46 × 2,46 km kolem starého areálu, krok 1,2 m)
#   → public/nova/r68/plocha.webp (123 × 123 m kolem zábrany a stání z F1, krok 6 cm)
#   → nova/src/ruzyne1968/data/zem68.json (pokrytí mapy 1966, čáry z F1)
import numpy as np,cv2,json,os,math
OUT='../../public/nova/r68';os.makedirs(OUT,exist_ok=True);rng=np.random.default_rng(1968)
def sum2(h,w,s,o=3):
    a=np.zeros((h,w),np.float32)
    for i in range(o):
        k=2**i;n=cv2.resize(rng.random((max(2,int(h/s*k)+2),max(2,int(w/s*k)+2)),dtype=np.float32),(w,h),interpolation=cv2.INTER_CUBIC);a+=n/k
    return a/ (2-2**(1-o))
def uhlad(m,R,eps=2.5,ostrov=600,dira=2500):
    """hrany zpevněných ploch rovné a čisté: práh z fotografie dává okousané okraje a ostrůvky trávy, které na betonu nebyly"""
    k=lambda v:np.ones((max(3,int(v/R))|1,)*2,np.uint8);m=cv2.morphologyEx(cv2.morphologyEx(m,cv2.MORPH_CLOSE,k(9)),cv2.MORPH_OPEN,k(5))
    cn,hi=cv2.findContours(m,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_SIMPLE);o=np.zeros_like(m)
    if hi is None:return o
    for i,c in enumerate(cn):
        if hi[0][i][3]<0 and cv2.contourArea(c)*R*R>=ostrov:cv2.fillPoly(o,[cv2.approxPolyDP(c,eps/R,True)],1)
    for i,c in enumerate(cn):
        if hi[0][i][3]>=0 and cv2.contourArea(c)*R*R>=dira:cv2.fillPoly(o,[cv2.approxPolyDP(c,eps/R,True)],0)
    return o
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
# Zpevněné plochy na západním okraji, odečtené z mapy 1966 (krok 0,3 m, čtení ±1 m). Asfalt je tu skoro stejně tmavý jako tráva,
# takže ho práh nenajde: pojezdovka od plochy k dráze 04/22, odbočka k betonovému pásu na 13/31 a asfaltový roh odbavovací plochy.
_p=lambda l:[(1690+.3*a,-420+.3*b) for a,b in l]                                                       # body výřezu mapy → scéna
BETON_M=[_p([(408,-20),(487,-20),(487,318),(476,332),(652,503),(470,735),(385,735),(386,640),(394,300),(403,145)]),                     # pojezdovka od severu
 [(1612,-162),(1700,-167.5),(1750,-177),(1781.5,-181),(1784.5,-155.4),(1765,-156),(1720,-152),(1612,-142)]]                            # západní pojezdovka
ASFALT_M=[_p([(652,503),(788,640),(478,967),(440,935),(385,897),(315,882),(303,797),(386,770),(386,735),(470,735)]),
 _p([(595,1093),(602,1160),(585,1215),(530,1310),(470,1430),(400,1570),(330,1710)])+[(1763,145),(1738,195),(1700,270),(1650,370),(1600,466),(1587,493),(1578,518),(1560,534),(1540,532),(1540,640),(1561,625),(1570,590),(1590,545),(1610,507),(1660,414),(1699,333),(1705,350),(1727,335),(1716,312),(1714,297),(1745,232)]+_p([(240,2050),(275,1985),(305,1935),(340,1860),(375,1790),(395,1740),(435,1660),(455,1625),(490,1560),(510,1510),(545,1460),(555,1410),(580,1380),(610,1310),(625,1260),(660,1237),(752,1240)]),
 [(1540,-215),(1578,-215),(1600,-186),(1612,-181),(1612,-142),(1590,-138),(1575,-120),(1540,-120)]]                                    # spojka západní pojezdovky s dráhou
# jihozápadní část plochy s příčkami: celá zpevněná, ostrůvky trávy se vyříznou (mapa 1966)
BETON_M+=[_p([(560,1420),(600,1340),(625,1262),(660,1237),(752,1240),(790,1240),(800,1700),(640,2050),(505,2060),(430,2110),(285,1975),(300,1935),(340,1860),(375,1790),(395,1740),(435,1660),(455,1625),(490,1560),(510,1510)]),
 [(1841,198),(1822,213),(1845,232),(1880,232),(1905,222),(1885.7,195),(1937,141),(1960,100),(1927,54),(1900,108),(1858,162)]]
TRAVA_M=[_p(l) for l in([(620,1275),(660,1244),(715,1256),(750,1275),(758,1360),(690,1374),(640,1357),(610,1320)],[(588,1386),(690,1410),(765,1396),(776,1538),(700,1543),(640,1513),(580,1476),(554,1456),(556,1420)],
 [(516,1510),(570,1521),(650,1568),(688,1588),(655,1610),(648,1640),(674,1682),(671,1744),(530,1615),(493,1577)],[(716,1652),(778,1612),(778,1650),(716,1712)],
 [(457,1625),(505,1641),(653,1780),(615,1845),(600,1834),(470,1714),(437,1690)],[(397,1741),(440,1756),(558,1870),(500,1929),(381,1830),(373,1800)],
 [(342,1858),(365,1866),(524,2010),(518,2052),(470,2068),(400,2030),(318,1935)])]
_LOUKA=_p([(0,907),(315,886),(405,935),(440,980),(576,1118),(588,1160),(576,1215),(524,1310),(462,1430),(392,1570),(322,1710),(232,1890),(155,2054),(0,2054)])    # krajnice podél rohu plochy asi 10 m, ať na ni vyjdou kola
# trávník za plotem vedle hangáru, stojí na něm malá letadla: obrys odečtený z mapy 1966 v osách výpraven (s, q)
TRAVA_M.append([(1990+s*.7759-q*.6309,-202+s*.6309+q*.7759) for s,q in((75.3,-47.3),(112.8,-47.1),(117,-41.7),(116.2,-25),(118.3,-20),(105.3,-10),(92,-1.7),(77.8,1.7),(72.4,-1.7),(72.8,-15),(73.8,-35))])
OKOLI_M=[_p([(0,760),(300,600),(408,-20),(300,-20),(0,-20)]),_p([(0,780),(305,770),(386,735),(394,300),(360,300),(0,760)]),_LOUKA]
def _maska(h,w,P,u0,w0,r):
    o=np.zeros((h,w),np.uint8);vyplne(o,P,u0,w0,r);return o
def vyplne(m_,polygony,u0,w0,r,hodnota=1):
    for P in polygony:cv2.fillPoly(m_,[np.int32([((u-u0)/r,(w-w0)/r) for u,w in P])],hodnota)
# starý areál v jemném kroku
j=cv2.cvtColor(np.load('ref/jih1966.npy'),cv2.COLOR_BGR2GRAY);R=.3;U0,W0,N=1700,-420,2048
c=j[int((W0+700)/R):int((W0+700)/R)+N,int((U0-900)/R):int((U0-900)/R)+N];c=cv2.copyMakeBorder(c,0,N-c.shape[0],0,N-c.shape[1],cv2.BORDER_REPLICATE)
mj=(cv2.GaussianBlur(c,(0,0),2.5)>150).astype(np.uint8);mj=cv2.morphologyEx(cv2.morphologyEx(mj,cv2.MORPH_OPEN,np.ones((9,9),np.uint8)),cv2.MORPH_CLOSE,np.ones((15,15),np.uint8))
# jemný práh platí jen v jádru odbavovací plochy; mimo ni (město, hangáry, louky) by za beton bral i střechy a světlá pole
jadro=np.zeros((N,N),np.uint8);cv2.fillPoly(jadro,[np.int32([((u-U0)/R,(w-W0)/R) for u,w in((1835,-265),(1965,-265),(2120,-150),(2125,60),(2040,215),(1900,215),(1835,60))])],1)
L=int(N*R);x0,y0=U0+3000,W0+3000;dalsi=cv2.resize(beton[y0:y0+L,x0:x0+L],(N,N),interpolation=cv2.INTER_NEAREST)[:N,:N]
_y,_x=np.mgrid[0:N,0:N];_u=U0+(_x+.5)*R;_w=W0+(_y+.5)*R;jadro[((_u-O[0])*n[0]+(_w-O[1])*n[1]>4)&((_u-O[0])*t[0]+(_w-O[1])*t[1]<150)]=1;del _y,_x,_u,_w        # letištní strana plochy: tam žádné střechy nejsou a jemný práh drží pojezdovky i stání malých letadel (požadavek LETADEL 2. 1.)
mj=np.where(jadro>0,mj,dalsi).astype(np.uint8)
# pojezdovka podél jihozápadního okraje plochy a západní roh plochy: na mapě 1966 jsou, práh je místy trhá (LETADLA, tabule 2. 1.)
POJ_JZ=[(1875,-62),(1835,22),(1792,110),(1752,196)];ROH=(1795,1835,-265,-110)
cv2.polylines(mj,[np.int32([((u-U0)/R,(w-W0)/R) for u,w in POJ_JZ])],False,1,int(24/R));
for P in(json.load(open('../src/ruzyne1968/data/okruh68.json'))[k] for k in('kPlose','naDrahu','linka')):cv2.polylines(mj,[np.int32([((u-U0)/R,(w-W0)/R) for u,w in P])],False,1,int(20/R))
cv2.rectangle(mj,(int((ROH[0]-U0)/R),int((ROH[2]-W0)/R)),(int((ROH[1]-U0)/R),int((ROH[3]-W0)/R)),1,-1)
mm=cv2.resize(mj*255,(L,L),interpolation=cv2.INTER_AREA)>110;vy=beton[y0:y0+L,x0:x0+L];vy[:]=mm[:vy.shape[0],:vy.shape[1]]
beton=uhlad(beton,1.,3.,1500,4000)
# asfaltová část dráhy 04/22 (tmavá, práh hledání ji nezachytí): osa odečtená z mapy
asf=np.zeros_like(m);A,B=np.array([1558.,-690.]),np.array([1503.,1600.]);d=(B-A)/np.hypot(*(B-A));q=np.array([-d[1],d[0]])
P0,P1=A+d*480,B;cv2.fillPoly(asf,[np.int32([(p+3000) for p in (P0+q*24,P1+q*24,P1-q*24,P0-q*24)])],1);asf&=(1-beton)
# okruh pojezdů letadel (data/okruh68.json) leží vždy na zpevněném pásu: práh z fotografie místy ubral vnitřek oblouků
for P in(json.load(open('../src/ruzyne1968/data/okruh68.json'))[k] for k in('kPlose','naDrahu','linka')):
    m_=np.zeros_like(beton);cv2.polylines(m_,[np.int32([(u+3000,w+3000) for u,w in P])],False,1,20,cv2.LINE_AA);beton|=(m_&(1-asf))
# beton a asfalt dráhy 04/22 na sebe navazují (vyhlazení hran mezi nimi nechávalo deset metrů trávy)
# Sever v květnu 1968: mapa 1966 ho zastihla jako staveniště, snímky ze 4. 7. 1968 ukazují hotovou plochu s asfaltovým pruhem u budovy.
# Plocha je proto celá betonová, u budovy asfaltový pruh, před halou zpevněný pás a smyčka příjezdu (osa z mapy 1966). Co bylo jinde kolem budovy, nevíme: tráva.
U=lambda u:int(u+3000);beton[U(-650):U(60),U(93):U(196)]=1;asf[U(-480):U(-140),U(196):U(205)]=1;beton[U(-360):U(-215),U(310):U(326)]=1
_m=np.zeros_like(beton);cv2.ellipse(_m,(U(350),U(-328)),(35,122),0,0,360,1,8,cv2.LINE_AA);asf|=(_m&(1-beton))
_k=np.ones((27,27),np.uint8);asf|=(cv2.dilate(beton,_k)&cv2.dilate(asf,_k)&(1-beton))
D68=json.load(open('../src/ruzyne1968/data/domy68.json'));UW=lambda s_,q_:(O[0]+s_*t[0]+q_*n[0],O[1]+s_*t[1]+q_*n[1])
for P,sirka in D68['silnice']:cv2.polylines(asf,[np.int32([(UW(*p)[0]+3000,UW(*p)[1]+3000) for p in P])],False,1,int(round(sirka)),cv2.LINE_AA)
asf&=(1-beton)
# okruh pojezdů letadel (data/okruh68.json) leží vždy na zpevněném pásu: práh z fotografie místy ubral vnitřek oblouků
for P in(json.load(open('../src/ruzyne1968/data/okruh68.json'))[k] for k in('kPlose','naDrahu','linka')):
    m_=np.zeros_like(beton);cv2.polylines(m_,[np.int32([(u+3000,w+3000) for u,w in P])],False,1,20,cv2.LINE_AA);beton|=(m_&(1-asf))
# beton a asfalt dráhy 04/22 na sebe navazují (vyhlazení hran mezi nimi nechávalo deset metrů trávy)
# Sever v květnu 1968: mapa 1966 ho zastihla jako staveniště, snímky ze 4. 7. 1968 ukazují hotovou plochu s asfaltovým pruhem u budovy.
# Plocha je proto celá betonová, u budovy asfaltový pruh, před halou zpevněný pás a smyčka příjezdu (osa z mapy 1966). Co bylo jinde kolem budovy, nevíme: tráva.
U=lambda u:int(u+3000);beton[U(-650):U(60),U(93):U(196)]=1;asf[U(-480):U(-140),U(196):U(205)]=1;beton[U(-360):U(-215),U(310):U(326)]=1
_m=np.zeros_like(beton);cv2.ellipse(_m,(U(350),U(-328)),(35,122),0,0,360,1,8,cv2.LINE_AA);asf|=(_m&(1-beton))
_k=np.ones((27,27),np.uint8);asf|=(cv2.dilate(beton,_k)&cv2.dilate(asf,_k)&(1-beton))
# západní okraj plochy přesně podle mapy, přes hrubší práh i pás okruhu
_z=_maska(H,W,OKOLI_M,-3000,-3000,1.)>0;beton[_z]=0;vyplne(beton,BETON_M,-3000,-3000,1.);vyplne(beton,TRAVA_M,-3000,-3000,1.,0);vyplne(beton,ASFALT_M,-3000,-3000,1.,0);vyplne(asf,TRAVA_M,-3000,-3000,1.,0);vyplne(asf,ASFALT_M,-3000,-3000,1.);asf&=(1-beton)
beton|=cv2.dilate(beton,np.ones((5,5),np.uint8))&asf                                                    # beton zajede pod asfalt, ať ve spáře neprosvítá tráva
pole=cv2.GaussianBlur(a.astype(np.float32),(0,0),5);lo,hi=np.percentile(pole[nd==0],[4,96]);pole=np.clip((pole-lo)/(hi-lo),0,1);pole[nd>0]=.42
# Krajina má dvě třídy, ne plynulou škálu: zeleň (louky letiště, ozimy) a holou půdu čerstvě osetých polí. Třídu určuje jas pole
# na mapě 1966 vyhlazený mediánem přes 40 m, takže hranice jdou po mezích polí a ne po vrstevnicích jasu (ty dělaly maskáčový vzor).
# Uvnitř třídy se mění jen světlost. Úzké světlé pruhy (polní cesty) se kreslí zvlášť. Které pole bylo v květnu 1968 oseté čím, nevíme.
KH,KW=H//2,W//2;_p=cv2.resize(pole,(KW,KH),interpolation=cv2.INTER_AREA);_m=cv2.medianBlur((_p*255).astype(np.uint8),21).astype(np.float32)/255
_t=(cv2.medianBlur(((_m>.74)*255).astype(np.uint8),11)>127).astype(np.uint8)
_t[(-450+3000)//2:(300+3000)//2,(1750+3000)//2:(2350+3000)//2]=0
_t[(-520+3000)//2:(80+3000)//2,(190+3000)//2:(430+3000)//2]=0        # Sever: světlá místa na mapě 1966 jsou staveniště, ne pole      # technický areál: světlé jsou tam střechy a dvory, ne pole
_h=cv2.GaussianBlur(uhlad(_t,2.,9.,12000,10000).astype(np.float32),(0,0),.9)[...,None]   # pole mají rovné meze, ne oblé skvrny
_j=cv2.GaussianBlur(_m,(0,0),2.5)
_z=np.stack([np.interp(_j,[.1,.45,.78],c) for c in ([50,78,102],[73,99,122],[39,51,60])],2);_s=np.stack([np.interp(_j,[.7,1.],c) for c in ([142,170],[124,150],[90,114])],2)
_c=cv2.GaussianBlur(np.clip((_p-cv2.medianBlur((_p*255).astype(np.uint8),9).astype(np.float32)/255-.10)/.10,0,1),(0,0),.6)[...,None]*(1-_h)*.8
KRAJ=((_z*(1-_h)+_s*_h)*(1-_c)+np.array([150.,136,104])*_c).astype(np.float32)*(.93+.14*sum2(KH,KW,70)[...,None])*(.98+.04*sum2(KH,KW,9,2)[...,None])
BET=(np.array([143.,141,135],np.float32)*(.94+.12*sum2(KH,KW,45)[...,None])).astype(np.float32);ASF=(np.array([92.,92,91],np.float32)*(.93+.14*sum2(KH,KW,60)[...,None])).astype(np.float32)
def svet(pole3,uu,ww,i=cv2.INTER_CUBIC):
    """čtení pole v bodech scény (uu, ww jsou mřížky souřadnic)"""
    return cv2.remap(pole3,((uu+3000)/2-.5).astype(np.float32),((ww+3000)/2-.5).astype(np.float32),i,borderMode=cv2.BORDER_REPLICATE)
def barvy(uu,ww,beton,asf):
    o=svet(KRAJ,uu,ww)*(1-beton[...,None])+svet(BET,uu,ww)*beton[...,None];return o*(1-asf[...,None])+svet(ASF,uu,ww)*asf[...,None]
SW,SH=2048,1843;f=lambda x:cv2.resize(x.astype(np.float32),(SW,SH),interpolation=cv2.INTER_AREA)
zy,zx=np.mgrid[0:SH,0:SW].astype(np.float32);zem=barvy(-3000+(zx+.5)*W/SW,-3000+(zy+.5)*H/SH,f(beton),f(asf))+rng.normal(0,2.5,(SH,SW,1))
cv2.imwrite(OUT+'/zem.webp',np.clip(zem,0,255).astype(np.uint8)[:,:,::-1],[cv2.IMWRITE_WEBP_QUALITY,84])
# ---------- okolí starého areálu v jemnějším kroku (1,2 m): pole, cesty a pojezdy kolem, ať krajina u letiště není z kostek
RS=1.2;NS=2048;SU0,SW0=round(1770-NS*RS/2,1),round(-150-NS*RS/2,1)
gy,gx=np.mgrid[0:NS,0:NS].astype(np.float32);mx=(SU0+(gx+.5)*RS+3000-.5).astype(np.float32);my=(SW0+(gy+.5)*RS+3000-.5).astype(np.float32)
zs=lambda v,i=cv2.INTER_LINEAR:cv2.remap(v.astype(np.float32),mx,my,i,borderMode=cv2.BORDER_REPLICATE)
stred=barvy(SU0+(gx+.5)*RS,SW0+(gy+.5)*RS,zs(cv2.GaussianBlur(beton.astype(np.float32),(0,0),.7)).clip(0,1),zs(cv2.GaussianBlur(asf.astype(np.float32),(0,0),.7)).clip(0,1))+rng.normal(0,2.5,(NS,NS,1))
cv2.imwrite(OUT+'/okoli.webp',np.clip(stred,0,255).astype(np.uint8)[:,:,::-1],[cv2.IMWRITE_WEBP_QUALITY,84])
# ---------- stromy: tmavé a skvrnité ostrůvky na mapě 1966 (pole jsou hladká). Poloha je z mapy, druh a výška jsou odhad.
af=a.astype(np.float32);m1=cv2.GaussianBlur(af,(0,0),2.5);sd=np.sqrt(np.maximum(cv2.GaussianBlur(af*af,(0,0),2.5)-m1*m1,0))
tm=((m1<loc-20)&(m1<112)&(sd>9)&(nd==0)&(beton==0)&(asf==0)).astype(np.uint8);tm=cv2.morphologyEx(tm,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
kk,lb,stt,ce=cv2.connectedComponentsWithStats(tm,8);STROMY=[]
for i in range(1,kk):
    ar=stt[i,4];cx,cy=ce[i]
    if ar<7 or np.hypot(cx-3000-1960,cy-3000+150)>2700:continue
    if ar<=140:STROMY.append([round(cx-3000,1),round(cy-3000,1),round(float(np.clip(np.sqrt(ar/3.14)*1.15,2.6,6.5)),1)])
    else:
        x0,y0,w0,h0=stt[i,:4]
        for yy in np.arange(y0+3,y0+h0,8.5):
            for xx in np.arange(x0+3,x0+w0,8.5):
                px,py=xx+rng.uniform(-3,3),yy+rng.uniform(-3,3)
                if 0<=int(py)<H and 0<=int(px)<W and lb[int(py),int(px)]==i:STROMY.append([round(px-3000,1),round(py-3000,1),round(float(rng.uniform(3.6,5.8)),1)])
# kolem výpraven a hangárů jemněji (krok 0,3 m): koruny jsou tmavé skvrnité ostrůvky, střechy a jejich stíny se vynechají podle půdorysů
def jemne_stromy():
    g=j.astype(np.float32);k=lambda m_:cv2.GaussianBlur(g,(0,0),m_/R);g1,g3=k(1.2),k(14.);sdj=np.sqrt(np.maximum(k(2.)*0+cv2.GaussianBlur(g*g,(0,0),2./R)-cv2.GaussianBlur(g,(0,0),2./R)**2,0))
    mm_=(((g1<127)&(g1<g3-5))|(g1<119)|((g1<134)&(sdj>9)&(cv2.GaussianBlur(g,(0,0),6./R)<131))).astype(np.uint8);mm_=cv2.morphologyEx(mm_,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(3.3/R)|1,)*2))
    Hh,Ww=mm_.shape;y_,x_=np.mgrid[0:Hh,0:Ww];u_=900+x_*R;w_=-700+y_*R;s_=(u_-O[0])*t[0]+(w_-O[1])*t[1];q_=(u_-O[0])*n[0]+(w_-O[1])*n[1]
    mm_[(s_<-330)|(s_>560)|(q_<-360)|(q_>420)|((q_>-5)&(s_<165))|((q_>230)&(s_>400))]=0                       # jen areál; letištní plocha a stojánky stromy nemají
    for b in D68['hangary']+D68['domy']+[[-64,70,-26,12]]:mm_[(s_>b[0]-9)&(s_<b[1]+9)&(q_>b[2]-9)&(q_<b[3]+9)]=0
    nn_,lb_,st_,ce_=cv2.connectedComponentsWithStats(mm_,8);P=[]
    for i in range(1,nn_):
        ar=st_[i,4]*R*R
        if ar<9 or ar>16000:continue
        x0,y0,w0,h0=st_[i,:4]
        if ar<=110:
            c=cv2.findContours((lb_[y0:y0+h0,x0:x0+w0]==i).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)[0][0];(_,_),(rw,rh),_=cv2.minAreaRect(c)
            if max(rw,rh)>2.6*max(1,min(rw,rh)):continue                                                       # protáhlé = stín, ne koruna
            P.append([ce_[i][0],ce_[i][1],float(np.clip(np.sqrt(ar/3.14)*1.1,2.4,6.2))])
        else:
            if ar>2600 and sdj[lb_==i].mean()<8:continue                                                       # velká hladká tmavá plocha není porost
            kr=7.5/R
            for y in np.arange(y0+kr/2,y0+h0,kr):
                for x in np.arange(x0+kr/2,x0+w0,kr):
                    px,py=x+rng.uniform(-2.5,2.5)/R,y+rng.uniform(-2.5,2.5)/R
                    if 0<=int(py)<Hh and 0<=int(px)<Ww and lb_[int(py),int(px)]==i:P.append([px,py,float(rng.uniform(3.4,5.6))])
    return [[round(900+x*R,1),round(-700+y*R,1),round(r,1)] for x,y,r in P]
def v_arealu(u,w):
    s_=(u-O[0])*t[0]+(w-O[1])*t[1];q_=(u-O[0])*n[0]+(w-O[1])*n[1];return -330<=s_<=560 and -360<=q_<=420 and 900<=u<=2300 and -700<=w<=900
JS=jemne_stromy();STROMY=[p for p in STROMY if not v_arealu(p[0],p[1])]+JS
if len(STROMY)>3200:STROMY=[STROMY[i] for i in sorted(rng.choice(len(STROMY),3200,replace=False))]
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
for s0,q0,s1,q1 in D68['parkoviste']:mj[(s>s0)&(s<s1)&(qq>q0)&(qq<q1)]=1
mj=uhlad(mj,R,2.,500,1800);mj[(mj>0)&(_maska(N,N,OKOLI_M,U0,W0,R)>0)]=0;vyplne(mj,BETON_M,U0,W0,R);vyplne(mj,TRAVA_M,U0,W0,R,0);vyplne(mj,ASFALT_M,U0,W0,R,0)
ma=np.zeros((N,N),np.uint8);vyplne(ma,ASFALT_M,U0,W0,R,255)
for P,sirka in D68['silnice']:cv2.polylines(ma,[np.int32([((UW(*p)[0]-U0)/R,(UW(*p)[1]-W0)/R) for p in P])],False,255,int(round(sirka/R)),cv2.LINE_AA)
ma=np.where(mj>0,cv2.dilate(ma,np.ones((13,13),np.uint8)),ma)                                         # asfalt zajede pod okraj betonu, ať ve spáře neprosvítá tráva
ma=cv2.GaussianBlur(ma,(0,0),1.2).astype(np.float32)/255
bm=cv2.GaussianBlur(mj.astype(np.float32),(0,0),1.2)
tr=svet(KRAJ,uu,ww)*(.95+.10*sum2(N,N,24,2)[...,None])
be=svet(BET,uu,ww)*(.97+.06*sum2(N,N,90)[...,None])*(.96+.08*sum2(N,N,9,1)[...,None])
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
tr=tr*(1-ma[...,None])+svet(ASF,uu,ww)*1.12*ma[...,None]      # silnice leží v trávě, ne v betonu
img=dokresli(be,tr,bm,uu,ww,R,False)+rng.normal(0,2.5,(N,N,1));cv2.imwrite(OUT+'/jih.webp',np.clip(img,0,255).astype(np.uint8)[:,:,::-1],[cv2.IMWRITE_WEBP_QUALITY,86])
# ---------- plocha tam, kde divák stojí: 6 cm na bod, stejný základ zvětšený z hrubé desky
RJ=.06;c0=O+(-8)*t+52*n;PU0,PW0=round(float(c0[0])-N*RJ/2,2),round(float(c0[1])-N*RJ/2,2)
yy,xx=np.mgrid[0:N,0:N].astype(np.float32);uj=PU0+(xx+.5)*RJ;wj=PW0+(yy+.5)*RJ;mx=((uj-U0)/R-.5).astype(np.float32);my=((wj-W0)/R-.5).astype(np.float32)
zv=lambda a:cv2.remap(a.astype(np.float32),mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
img=dokresli(zv(be),zv(tr),np.clip(zv(bm),0,1),uj,wj,RJ,True);cv2.imwrite(OUT+'/plocha.webp',np.clip(img,0,255).astype(np.uint8)[:,:,::-1],[cv2.IMWRITE_WEBP_QUALITY,88])
json.dump({'pokryti':pok,'cary':CARY,'jih':[U0,round(U0+N*R,2),W0,round(W0+N*R,2)],'stred':[SU0,round(SU0+NS*RS,1),SW0,round(SW0+NS*RS,1)],'stromy':STROMY,'predni':[PU0,round(PU0+N*RJ,2),PW0,round(PW0+N*RJ,2)]},open('../src/ruzyne1968/data/zem68.json','w'),separators=(',',':'))
print('stromů',len(STROMY),'z toho jemně',len(JS),'okoli.webp',os.path.getsize(OUT+'/okoli.webp')//1024,'kB');print('zem.webp',os.path.getsize(OUT+'/zem.webp')//1024,'kB  plocha.webp',os.path.getsize(OUT+'/plocha.webp')//1024,'kB  jih.webp',os.path.getsize(OUT+'/jih.webp')//1024,'kB  pokrytí bodů',len(pok),'\nčáry z F1',CARY)
