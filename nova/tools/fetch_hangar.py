# Podklady pro okolí za Aviatickou: ortofoto 12,5 cm → ref/hangar.npy, výšky povrchu a terénu → ref/vy_dmp.npy, ref/vy_dmr.npy (osy prstu C). © ČÚZK, CC BY 4.0
import os,subprocess,time,glob
from geo import *
from frame import *
U0,U1,W0,W1,R=846,1126,-726,-434,.125
os.makedirs('ref/op',exist_ok=True)
Q=[world(u,w) for u,w in((U0,W0),(U1,W0),(U1,W1),(U0,W1))];x0,x1=min(p[0] for p in Q),max(p[0] for p in Q);y0,y1=min(p[1] for p in Q),max(p[1] for p in Q);S=500;T=[]
for i in range(int(x0//S),int(x1//S)+1):
    for j in range(int(y0//S),int(y1//S)+1):
        c=[uw(i*S+a*S/20,j*S+b*S/20) for a in range(21) for b in range(21)]
        if not any(U0<=u<=U1 and W0<=w<=W1 for u,w in c):continue
        o=f'ref/op/{i}_{j}.jpg';T.append(o)
        if os.path.exists(o) and os.path.getsize(o)>200000:continue
        b=(i*S,j*S,i*S+S,j*S+S);r=subprocess.run(['curl','-s','-m','180','-o',o,'-w','%{http_code} %{size_download}',f"https://ags.cuzk.gov.cz/arcgis1/rest/services/ORTOFOTO/MapServer/export?bboxSR=4326&imageSR=3857&format=jpg&f=image&bbox={bbox(*b)}&size=4000,4000"],capture_output=True,text=True);print(o,r.stdout,flush=True);time.sleep(1)
nu,nw=int((U1-U0)/R),int((W1-W0)/R);out=np.zeros((nw,nu,3),np.uint8);uu,ww=np.meshgrid(U0+(np.arange(nu)+.5)*R,W0+(np.arange(nw)+.5)*R);x,y=world(uu,ww)
for f in T:
    i,j=map(int,os.path.basename(f)[:-4].split('_'));im=load(f)[:,:,::-1].copy();mx=(((x-i*S-S/2)/S/ASP+.5)*4000-.5).astype(np.float32);my=((y-j*S)/S*4000-.5).astype(np.float32);m=(mx>-.6)&(mx<3999.6)&(my>-.6)&(my<3999.6);v=cv2.remap(im,mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);out[m]=v[m]
np.save('ref/hangar.npy',out);print(out.shape,(out.sum(2)>0).mean())
