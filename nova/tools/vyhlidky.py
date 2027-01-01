# Ostrá zem kolem vyhlídek: výřezy ortofota (© ČÚZK, CC BY 4.0) 192 × 192 m v osách prstu C, bez balíků slámy a aut (ta stojí jako modely nebo vůbec). → public/nova/t/vyh_*.webp
import sys,subprocess,os,json;from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from geo import *
from frame import *
D=Path(__file__).parent/'ref/okoli';P=Path(__file__).parent.parent.parent/'public/nova/t';N=1536;L=192
# levý horní roh (u, w) a místa k vyčištění: (u, w, poloměr u, poloměr w)
DILY={'K':((-440,-987),[]),'H':((-572,720),[]),'P':((340,-1530),[])}
CIST=json.load(open(Path(__file__).parent/'vyhlidky_cist.json')) if (Path(__file__).parent/'vyhlidky_cist.json').exists() else {}
VAL={'K':((-371.77,-891.51),(.8633,.5046),4.97,1.15,7.3),'H':((-471.8,833.48),(-.3289,-.9444),5.1,1.15,6.5)}
def dil(n):
    (u,w),_=DILY[n];f=D/f'dil_{n}.jpg';x,y=world(u+L/2,w+L/2);H=L/2*1.42;b=(x-H,y-H,x+H,y+H);S=3600
    if not f.exists():print(n,subprocess.run(['curl','-s','-m','240','-o',str(f),'-w','%{http_code} %{size_download}',f"https://ags.cuzk.gov.cz/arcgis1/rest/services/ORTOFOTO/MapServer/export?bboxSR=4326&imageSR=3857&format=jpg&f=image&bbox={bbox(*b)}&size={S},{S}"],capture_output=True,text=True).stdout)
    return rect(load(f),b,u,u+L,w,w+L,.1)
if __name__=='__main__':
    import json
    for n in DILY:
        a=dil(n)[:,:,::-1].copy();m=np.zeros(a.shape[:2],np.uint8);(u,w),_=DILY[n]
        for q in CIST.get(n,[]):cv2.ellipse(m,(int((q[0]-u)*10),int((q[1]-w)*10)),(int(q[2]*10),int(q[3]*10)),0,0,360,255,-1)
        if m.any():
            # výplň z okolní trávy: hladká barva z okraje a kresba z kusu o pár metrů vedle
            v=cv2.inpaint(cv2.resize(a,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA),cv2.resize(m,None,fx=.25,fy=.25,interpolation=cv2.INTER_NEAREST),6,cv2.INPAINT_TELEA);v=cv2.resize(v,(a.shape[1],a.shape[0]),interpolation=cv2.INTER_CUBIC).astype(np.float32)
            z=np.roll(a,(97,61),(0,1)).astype(np.float32);z=z-cv2.GaussianBlur(z,(0,0),12);k=cv2.GaussianBlur((m>0).astype(np.float32),(0,0),4)[:,:,None];a=np.clip(a*(1-k)+(v+z*.9)*k,0,255).astype(np.uint8)
        if n in VAL:
            # svah valu: bez zapečeného stínu a vyschlé plochy, kresba zůstává
            (cu,cw),(nu_,nw_),hl,hw,b=VAL[n];gx,gy=np.meshgrid(u+(np.arange(a.shape[1])+.5)*.1,w+(np.arange(a.shape[0])+.5)*.1);dx,dy=gx-cu,gy-cw;X=dx*nw_-dy*nu_;Z=dx*nu_+dy*nw_;d=np.hypot(np.maximum(np.abs(X)-hl,0),np.maximum(np.abs(Z)-hw,0));k=np.clip((b+2.5-d)/3.5,0,1)[:,:,None].astype(np.float32);f=a.astype(np.float32);jas=f.mean(2);dt=jas-cv2.GaussianBlur(jas,(0,0),14);z=np.random.default_rng(5).normal(0,1,(60,60)).astype(np.float32);z=cv2.resize(z,(a.shape[1],a.shape[0]),interpolation=cv2.INTER_CUBIC)
            base=np.array([72,108,98],np.float32)*(1+.06*z[:,:,None])+np.array([2,2,9],np.float32)*np.maximum(0,z[:,:,None]);a=np.clip(f*(1-k)+(base+np.clip(dt,-14,14)[:,:,None]*.5)*k,0,255).astype(np.uint8)
        a=cv2.resize(a,(N,N),interpolation=cv2.INTER_AREA)
        # barvu drží webp po čtvercích dvou metrů a shader z ní pozná trávu, proto se vyhladí předem
        y=cv2.cvtColor(a,cv2.COLOR_BGR2YCrCb);y[:,:,1:]=cv2.GaussianBlur(y[:,:,1:],(0,0),3.2);a=cv2.cvtColor(y,cv2.COLOR_YCrCb2BGR);cv2.imwrite(f'/tmp/k/d/dil_{n}.jpg',a);Image.fromarray(a[:,:,::-1]).save(P/f'vyh_{n}.webp',quality=80,method=6);print(n,(P/f'vyh_{n}.webp').stat().st_size)
