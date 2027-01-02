# Spouštět z nova/tools (ref/ je tam). Staré letiště (Jih) na historických ortofotomapách IPR Praha: 1966 (30 cm na bod) a 1975 (50 cm). Použití: python3 fetch_jih_hist.py 1966 | 1975 | dnes (ČÚZK, pro shodné body) [cele | sever]  →  ref/jihROK.npy (osy scény)
import os,subprocess,time,glob,sys
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
from geo import *
from frame import *
ROK=sys.argv[1] if len(sys.argv)>1 else "1966"
CELE=len(sys.argv)>2 and sys.argv[2]=='cele'  # celé letiště v hrubším kroku (1 m), jinak starý areál Jih (0,3 m)
SEV=len(sys.argv)>2 and sys.argv[2]=='sever'  # nový areál Sever (terminál, hangár, technické budovy) v kroku 0,4 m
U0,U1,W0,W1,R=(-3000,3000,-3000,2400,1.) if CELE else (100,1050,-780,-60,.4) if SEV else (900,2300,-700,900,.3)
D='ref/oh'+ROK+('c' if CELE else 's' if SEV else '');os.makedirs(D,exist_ok=True);SL={'dnes':'','1966':'ort_hist_1966','1975':'ort_hist_1975','1953':'ort_hist_1953','1988':'ort_hist_1988_9'}[ROK];PX=1500 if CELE else 4000 if ROK=='dnes' else 2000
Q=[world(u,w) for u,w in((U0,W0),(U1,W0),(U1,W1),(U0,W1))];x0,x1=min(p[0] for p in Q),max(p[0] for p in Q);y0,y1=min(p[1] for p in Q),max(p[1] for p in Q);S=1500 if CELE else 500;T=[]
for i in range(int(x0//S),int(x1//S)+1):
    for j in range(int(y0//S),int(y1//S)+1):
        c=[uw(i*S+a*S/20,j*S+b*S/20) for a in range(21) for b in range(21)]
        if not any(U0<=u<=U1 and W0<=w<=W1 for u,w in c):continue
        o=f'{D}/{i}_{j}.jpg';T.append(o)
        if os.path.exists(o) and os.path.getsize(o)>5000:continue
        b=(i*S,j*S,i*S+S,j*S+S);r=subprocess.run(['curl','-s','-m','180','-o',o,'-w','%{http_code} %{size_download}',(f"https://ags.cuzk.gov.cz/arcgis1/rest/services/ORTOFOTO/MapServer/export?bboxSR=4326&imageSR=3857&format=jpg&f=image&bbox={bbox(*b)}&size={PX},{PX}" if ROK=="dnes" else f"https://gp-dc.iprpraha.cz/arcgis/rest/services/ort/{SL}/ImageServer/exportImage?bboxSR=4326&imageSR=3857&format=jpg&f=image&bbox={bbox(*b)}&size={PX},{PX}")],capture_output=True,text=True);print(o,r.stdout,flush=True);time.sleep(1)
nu,nw=int((U1-U0)/R),int((W1-W0)/R);out=np.zeros((nw,nu,3),np.uint8);uu,ww=np.meshgrid(U0+(np.arange(nu)+.5)*R,W0+(np.arange(nw)+.5)*R);x,y=world(uu,ww)
for f in T:
    i,j=map(int,os.path.basename(f)[:-4].split('_'));im=load(f)[:,:,::-1].copy();mx=(((x-i*S-S/2)/S/ASP+.5)*PX-.5).astype(np.float32);my=((y-j*S)/S*PX-.5).astype(np.float32);m=(mx>-.6)&(mx<PX-.4)&(my>-.6)&(my<PX-.4);v=cv2.remap(im,mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);out[m]=v[m]
np.save(('ref/cele' if CELE else 'ref/sever' if SEV else 'ref/jih')+ROK+'.npy',out);print(out.shape,(out.sum(2)>0).mean())
