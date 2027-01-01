# Střechy domů v okolí: výřezy z Ortofota ČR 12,5 cm (© ČÚZK, CC BY 4.0) složené do jednoho obrázku public/nova/t/strechy.webp, 30 cm na bod.
# Dřív braly střechy barvu z desky okolí (75 cm na bod) nebo z krajiny (2 m na bod). Do okoli.json se u každého domu zapíše s=[x,y,u0,w0] (místo výřezu v obrázku
# a jeho roh ve scéně) a nahoře sR, sW, sH. Po novém běhu around.py nebo domy.py je potřeba pustit znovu. Domy u terminálů a za Aviatickou se neberou (mají ostrou
# desku), domy s vlastním modelem taky ne. Snímek není překreslený na výšku střechy: u vysokých domů je střecha proti půdorysu o metr až dva posunutá.
import os,subprocess,time,json,math
from geo import *
from frame import *
from PIL import Image
R,S,PAD,SIRKA=.3,500,1.0,2048
OK='../../public/nova/t/okoli.json';D=json.load(open(OK));B=D['b']
BEZ={23,55,33,32,36,15,14,35,81,379,3,10,63,65,390,391,392,62,64,208,395,421}   # DOMY, TECH, SEVER
AX=[(90,-1270.6,math.atan2(3201.7,-1871.5),3709),(-1054.9,591.9,math.atan2(115.6,3238.2),3240)];J=[-300,1150,-1500,350]
def od(u,w):
    d=math.hypot(max(J[0]-u,0,u-J[1]),max(J[2]-w,0,w-J[3]))
    for a,b,t,l in AX:
        c,s=math.cos(t),math.sin(t);x=min(max((u-a)*c+(w-b)*s,0),l);d=min(d,math.hypot(u-a-x*c,w-b-x*s))
    return d
def plocha(p):
    n=len(p)//2;return abs(sum(p[2*i]*p[(2*i+3)%(2*n)]-p[(2*i+2)%(2*n)]*p[2*i+1] for i in range(n)))/2
V=[]
for n,b in enumerate(B):
    b.pop('s',None);p=b['p'];U,W=p[::2],p[1::2]
    if not b.get('h') or n in BEZ or od(p[0],p[1])>900 or plocha(p)>6000:continue
    if all(-118<u<558 for u in U) and all(-418<w<238 for w in W):continue
    if all(541<u<852 for u in U) and all(-756<w<-60 for w in W):continue
    V.append((n,min(U)-PAD,max(U)+PAD,min(W)-PAD,max(W)+PAD))
print('domů',len(V),'plocha výřezů',round(sum((a[2]-a[1])*(a[4]-a[3]) for a in V)))
os.makedirs('ref/op',exist_ok=True);DL={}
def dlazdice(i,j):
    if (i,j) not in DL:
        o=f'ref/op/{i}_{j}.jpg'
        if not(os.path.exists(o) and os.path.getsize(o)>200000):
            b=(i*S,j*S,i*S+S,j*S+S);r=subprocess.run(['curl','-s','-m','180','-o',o,'-w','%{http_code} %{size_download}',f"https://ags.cuzk.gov.cz/arcgis1/rest/services/ORTOFOTO/MapServer/export?bboxSR=4326&imageSR=3857&format=jpg&f=image&bbox={bbox(*b)}&size=4000,4000"],capture_output=True,text=True);print(o,r.stdout,flush=True);time.sleep(1)
        DL.clear();DL[(i,j)]=load(o)[:,:,::-1].copy()   # v paměti jen poslední dlaždice
    return DL[(i,j)]
V.sort(key=lambda a:(world((a[1]+a[2])/2,(a[3]+a[4])/2)[0]//S,world((a[1]+a[2])/2,(a[3]+a[4])/2)[1]//S));C={}
for n,u0,u1,w0,w1 in V:
    nu,nw=int(math.ceil((u1-u0)/R)),int(math.ceil((w1-w0)/R));uu,ww=np.meshgrid(u0+(np.arange(nu)+.5)*R,w0+(np.arange(nw)+.5)*R);x,y=world(uu,ww);out=np.zeros((nw,nu,3),np.uint8)
    for i in range(int(x.min()//S),int(x.max()//S)+1):
        for j in range(int(y.min()//S),int(y.max()//S)+1):
            im=dlazdice(i,j);mx=(((x-i*S-S/2)/S/ASP+.5)*4000-.5).astype(np.float32);my=((y-j*S)/S*4000-.5).astype(np.float32);m=(mx>-.6)&(mx<3999.6)&(my>-.6)&(my<3999.6)
            if m.any():v=cv2.remap(im,mx,my,cv2.INTER_AREA if R>.2 else cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);out[m]=v[m]
    C[n]=(out,u0,w0)
# barvy srovnané s deskou okolí, aby střechy neuhnuly od země kolem
ko=np.array(Image.open('../../public/nova/t/kolem.webp').convert('RGB'))[:,:,::-1].astype(np.float32);KO=[-900,1300,-1150,650];a=[];r=[]
for n,(o,u0,w0) in C.items():
    h,w=o.shape[:2];u1,w1=u0+w*R,w0+h*R
    if u0>KO[0] and u1<KO[1] and w0>KO[2] and w1<KO[3]:
        q=ko[int((w0-KO[2])/(KO[3]-KO[2])*ko.shape[0]):int((w1-KO[2])/(KO[3]-KO[2])*ko.shape[0]),int((u0-KO[0])/(KO[1]-KO[0])*ko.shape[1]):int((u1-KO[0])/(KO[1]-KO[0])*ko.shape[1])]
        if q.size:a.append(cv2.resize(o,(q.shape[1],q.shape[0]),interpolation=cv2.INTER_AREA).reshape(-1,3));r.append(q.reshape(-1,3))
a=np.concatenate(a).astype(np.float32);r=np.concatenate(r);KB=[]
for c in range(3):
    a1,a9=np.percentile(a[:,c],(10,90));b1,b9=np.percentile(r[:,c],(10,90));k=(b9-b1)/(a9-a1);KB.append((k,b1-k*a1));print('kanál',c,round(float(k),3),round(float(b1-k*a1),1))
# skládání do pásů podle výšky
por=sorted(C,key=lambda n:-C[n][0].shape[0]);x=y=rad=0;M={}
for n in por:
    h,w=C[n][0].shape[:2]
    if x+w+2>SIRKA:x=0;y+=rad+2;rad=0
    M[n]=(x,y);x+=w+2;rad=max(rad,h)
H=y+rad;H2=H;A=np.zeros((H2,SIRKA,3),np.float32)
for n,(x,y) in M.items():
    o=C[n][0].astype(np.float32);h,w=o.shape[:2]
    for c in range(3):o[...,c]=o[...,c]*KB[c][0]+KB[c][1]
    A[y:y+h,x:x+w]=o;B[n]['s']=[x,y,round(C[n][1],2),round(C[n][2],2)]
Image.fromarray(np.clip(A,0,255).astype(np.uint8)[:,:,::-1]).save('../../public/nova/t/strechy.webp',quality=82,method=6)
D['sR'],D['sW'],D['sH']=R,SIRKA,H2;json.dump(D,open(OK,'w'),separators=(',',':'));print('obrázek',SIRKA,H2,'využito řádků',H,os.path.getsize('../../public/nova/t/strechy.webp'))
