# Domy a stromy kolem drah: skutečné výšky z výškových modelů povrchu a stavby, které v okoli.json chyběly.
# Vstup: public/nova/t/okoli.json, ref/okoli/osm.json (OpenStreetMap, ODbL) a DMP 1G, DMP z leteckých snímků a DMR 5G (© ČÚZK, CC BY 4.0) stažené do ref/okoli.
# Pořadí domů se nesmí změnit (DOMY a TECH na ně ukazují čísly), nové se proto jen přidávají; dům, který už na novějším modelu povrchu nestojí, dostane h = 0.
import sys,json,os,math,subprocess
import numpy as np,cv2
from PIL import Image
sys.path.insert(0,os.path.dirname(__file__))
from geo import *
from frame import *
T=os.path.dirname(os.path.abspath(__file__))+'/';REF=T+'ref/okoli/';CIL=T+'../../public/nova/t/okoli.json'
U0,U1,W0,W1=-3150,3100,-2450,3150;r=2.0
def dil(n,s,u0,u1,w0,w1):
    c=[world(u,w) for u in(u0,u1) for w in(w0,w1)];b=(min(p[0] for p in c)-4,min(p[1] for p in c)-4,max(p[0] for p in c)+4,max(p[1] for p in c)+4);f=f'{REF}{n}_{s}.tif'
    if not os.path.exists(f) or os.path.getsize(f)<9999:
        subprocess.run(['curl','-s','-m','180','-o',f,f"https://ags.cuzk.gov.cz/arcgis2/rest/services/{s}/ImageServer/exportImage?bboxSR=4326&imageSR=3857&format=tiff&pixelType=F32&interpolation=RSP_BilinearInterpolation&f=image&bbox={bbox(*b)}&size={int((b[2]-b[0])/r)},{int((b[3]-b[1])/r)}"])
    return rect(np.array(Image.open(f)).astype(np.float32),b,u0,u1,w0,w1,r,cv2.INTER_LINEAR)
def vse(s):
    o=np.zeros((int((W1-W0)/r),int((U1-U0)/r)),np.float32)
    for i,(a,b) in enumerate(((U0,-25),(-25,U1))):
        for j,(c,d) in enumerate(((W0,350),(350,W1))):
            q=dil(f'kraj{i}{j}',s,a,b,c,d)[:int((d-c)/r),:int((b-a)/r)];y=int((c-W0)/r);x=int((a-U0)/r);h=min(q.shape[0],o.shape[0]-y);w=min(q.shape[1],o.shape[1]-x);o[y:y+h,x:x+w]=q[:h,:w]
    return o
g=vse('dmr5g');D1=vse('dmp1g')-g;D2=vse('dmp')-g
def vyska(P,D):
    q=((np.array(P)-[U0,W0])/r).astype(np.float32);x0,y0=np.floor(q.min(0)).astype(int)-2;x1,y1=np.ceil(q.max(0)).astype(int)+3
    if x0<0 or y0<0 or x1>=D.shape[1] or y1>=D.shape[0]:return None
    m=np.zeros((y1-y0,x1-x0),np.uint8);cv2.fillPoly(m,[np.round((q-[x0,y0])*16).astype(np.int32)],1,shift=4);v=D[y0:y1,x0:x1][m>0]
    if len(v)<4:return None
    n=len(v);v=v[v>1.5];return(round(float(np.percentile(v,60)),1),len(v)/n) if len(v)>3 else (0,0)
def zjisti(P):
    a,b=vyska(P,D1),vyska(P,D2)
    if a is None or b is None:return None
    return a[0] if a[1]>.5 else b[0] if b[1]>.5 else 0 if b[1]<.12 else None
d=json.load(open(CIL));d['b']=[b for b in d['b'] if not b.get('n')];zmen=zmiz=0
dvoj=lambda p:[(p[i],p[i+1]) for i in range(0,len(p),2)]
for b in d['b']:
    P=dvoj(b['p']);c=(sum(p[0] for p in P)/len(P),sum(p[1] for p in P)/len(P));h=zjisti(P)
    if h is None or -130<c[0]<1150 and -900<c[1]<300 and (not h or abs(h-b['h'])<2):continue # v jádru letiště jen hrubé chyby, zbytek tam má přesnější podklad
    if h==0:zmiz+=1
    elif abs(h-b['h'])>.5:zmen+=1
    b['h']=h if h==0 else max(2.4,h)
# ---- chybějící stavby
maska=np.zeros(D1.shape,np.uint8)
kresli=lambda P,m:cv2.fillPoly(m,[np.round((np.array(P)-[U0,W0])/r*16).astype(np.int32)],1,shift=4)
for b in d['b']:kresli(dvoj(b['p']),maska)
o=json.load(open(REF+'osm.json'));N=o['N'];plocha=lambda P:abs(sum(P[i][0]*P[(i+1)%len(P)][1]-P[(i+1)%len(P)][0]*P[i][1] for i in range(len(P))))/2
HALA={'warehouse','industrial','hangar','barn','farm_auxiliary','transportation','service','garages'};BODY=[(-371.8,-891.5),(-471.8,833.5),(446,-1435.5)];nove=[]
def pridej(P,k,a):
    c=(sum(p[0] for p in P)/len(P),sum(p[1] for p in P)/len(P))
    if not(U0+60<c[0]<U1-60 and W0+60<c[1]<W1-60):return
    if -130<c[0]<1150 and -900<c[1]<300:return # jádro letiště má vlastní podklady
    if a<(90 if min(math.dist(c,q) for q in BODY)<1000 else 260):return
    m=np.zeros_like(maska);kresli(P,m)
    if (maska[m>0]>0).mean()>.15:return
    h=zjisti(P)
    if not h:return
    q=cv2.approxPolyDP(np.array(P,np.float32).reshape(-1,1,2),.6,True).reshape(-1,2)
    if len(q)<3:return
    kresli(P,maska);nove.append({'k':k,'h':max(2.4,h),'p':[round(float(v),1) for p in q for v in p],'n':1})
# tři nové haly za dálnicí D7 v mapě ještě nejsou, půdorys je odečtený z ortofota
for P in([(131.6,-2016.3),(170.9,-1989.7),(110.1,-1900),(70.5,-1925.6)],[(208.6,-1963.8),(250.1,-1936.4),(189,-1846.2),(148.6,-1874.5)],[(-27.7,-1991.6),(36.9,-1948.5),(90.7,-2029.2),(28.8,-2069.6)]):pridej(P,1,9999)
for t,nd in o['W'].values():
    if 'building' not in t or t['building'] in('roof','no','ruins'):continue
    P=[N[n] for n in nd if n in N]
    if len(P)>1 and P[0]==P[-1]:P=P[:-1]
    if len(P)<3:continue
    a=plocha(P);pridej(P,1 if t['building'] in HALA or a>2400 else 2,a)
d['b']+=nove
# ---- stromy u drah: co v modelu z leteckých snímků přečnívá nad stavbami
V=cv2.GaussianBlur(np.clip(D2-np.clip(D1,0,None),0,24),(0,0),1.2);V[cv2.dilate(maska,np.ones((5,5),np.uint8))>0]=0
puv=d['t'][:d.get('t0',len(d['t']))];d['t0']=len(puv)
AX=[(90,-1270.6,math.atan2(3201.7,-1871.5),3710),(-1054.9,591.9,math.atan2(115.6,3238.2),3241)]
uu,ww=np.meshgrid(U0+(np.arange(V.shape[1])+.5)*r,W0+(np.arange(V.shape[0])+.5)*r);blizko=np.zeros(V.shape,bool)
for u,w,t,L in AX:
    a=(uu-u)*math.cos(t)+(ww-w)*math.sin(t);b=-(uu-u)*math.sin(t)+(ww-w)*math.cos(t);blizko|=(a>-800)&(a<L+500)&(np.abs(b)<560);V[(a>-70)&(a<L+70)&(np.abs(b)<75)]=0
blizko&=~((uu>-130)&(uu<1150)&(ww>-900)&(ww<300))
V[(uu>150)&(uu<430)&(ww>-1870)&(ww<-1670)]=0 # staveniště mostu přes D7: jeřáby a hromady nejsou stromy
# u drah, pojezdovek a na plochách stromy nejsou, přečnívají tam jen letadla, stožáry a antény
beton=np.zeros(V.shape,np.uint8);px=lambda P:np.round((np.array(P)-[U0,W0])/r).astype(np.int32)
for t_,nd in o['W'].values():
    P=[N[n] for n in nd if n in N]
    if len(P)>1 and t_.get('aeroway') in('apron','taxiway','runway','helipad'):
        if t_['aeroway']=='apron' and len(P)>2:cv2.fillPoly(beton,[px(P)],1)
        else:cv2.polylines(beton,[px(P)],False,1,6)
for u,w,t,L in AX:cv2.line(beton,*[tuple(int(v) for v in px([(u+a*math.cos(t),w+a*math.sin(t))])[0]) for a in(0,L)],1,int(150/r))
V[cv2.distanceTransform(1-beton,cv2.DIST_L2,5)*r<75]=0
haly=np.zeros(V.shape,np.uint8)
for b in nove[:3]:kresli(dvoj(b['p']),haly)
V[cv2.dilate(haly,np.ones((15,15),np.uint8))>0]=0 # nové haly zná jen novější model, jejich okraje by vypadaly jako živý plot
for q in BODY:V[np.hypot(uu-q[0],ww-q[1])<32]=0 # val z roku 2019 starší model nezná, jeho vrchol není strom
M=(V>=cv2.dilate(V,np.ones((3,3),np.uint8))-1e-6)&(V>3.2)&blizko
j,i=np.nonzero(M);p=np.argsort(-V[j,i]);ma=[(puv[k],puv[k+1]) for k in range(0,len(puv),3)];mriz={}
def volno(u,w,R):
    c=(int(u//20),int(w//20));return all(math.dist(q,(u,w))>=R for x in range(c[0]-1,c[0]+2) for y in range(c[1]-1,c[1]+2) for q in mriz.get((x,y),()))
def zapis(u,w):mriz.setdefault((int(u//20),int(w//20)),[]).append((u,w))
for q in ma:zapis(*q)
nt=[]
for k in p:
    u,w,h=float(uu[j[k],i[k]]),float(ww[j[k],i[k]]),float(V[j[k],i[k]])
    if volno(u,w,max(5.5,h*.62)):zapis(u,w);nt+=[round(u),round(w),round(h)]
# osamělý bod je nejspíš stožár, strom u drah roste ve skupině nebo v řadě
vs=np.array([puv[k:k+2] for k in range(0,len(puv),3)]+[nt[k:k+2] for k in range(0,len(nt),3)],float);nt=[v for k in range(0,len(nt),3) if (np.hypot(vs[:,0]-nt[k],vs[:,1]-nt[k+1])<75).sum()>2 for v in nt[k:k+3]]
d['t']=puv+nt
json.dump(d,open(CIL,'w'),separators=(',',':'))
print('výšky změněné',zmen,'zmizelo',zmiz,'nových staveb',len(nove),'stěn',sum(len(b['p'])//2 for b in nove),'nových stromů',len(nt)//3,'velikost',os.path.getsize(CIL))
