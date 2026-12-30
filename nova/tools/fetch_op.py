# Ortofoto provozní plochy po dlaždicích 500 m (12,5 cm) a mozaika v osách prstu C: ref/op.npy. Podklad: Ortofoto ČR © ČÚZK, CC BY 4.0
import os,subprocess,time,glob
from geo import *
from frame import *
os.makedirs('ref/op',exist_ok=True)
Q=[world(u,w) for u,w in((-520,-700),(560,-700),(560,330),(-520,330))]
x0,x1=min(p[0] for p in Q),max(p[0] for p in Q);y0,y1=min(p[1] for p in Q),max(p[1] for p in Q);print(x0,x1,y0,y1)
S=500;n=0
for i in range(int(x0//S),int(x1//S)+1):
    for j in range(int(y0//S),int(y1//S)+1):
        c=[uw(i*S+a*S/6,j*S+b*S/6) for a in range(7) for b in range(7)]
        if not any(-520<=u<=560 and -700<=w<=330 for u,w in c):continue
        o=f'ref/op/{i}_{j}.jpg';n+=1
        if os.path.exists(o) and os.path.getsize(o)>200000:continue
        b=(i*S,j*S,i*S+S,j*S+S);u=f"https://ags.cuzk.gov.cz/arcgis1/rest/services/ORTOFOTO/MapServer/export?bboxSR=4326&imageSR=3857&format=jpg&f=image&bbox={bbox(*b)}&size=4000,4000"
        r=subprocess.run(['curl','-s','-m','180','-o',o,'-w','%{http_code} %{size_download}',u],capture_output=True,text=True);print(o,r.stdout,flush=True);time.sleep(1)
print(n)

U0,U1,W0,W1,R=-520,560,-700,330,.125
nu,nw=int((U1-U0)/R),int((W1-W0)/R);out=np.zeros((nw,nu,3),np.uint8);have=np.zeros((nw,nu),bool)
uu,ww=np.meshgrid(U0+(np.arange(nu)+.5)*R,W0+(np.arange(nw)+.5)*R);uu=uu.astype(np.float32);ww=ww.astype(np.float32)
x=O[0]+uu*U[0]+ww*W[0];y=O[1]+uu*U[1]+ww*W[1];del uu,ww
for f in sorted(glob.glob('ref/op/*.jpg')):
    i,j=map(int,os.path.basename(f)[:-4].split('_'));im=load(f)[:,:,::-1].copy();mx=(((x-i*500-250)/500/ASP+.5)*4000-.5).astype(np.float32);my=((y-j*500)/500*4000-.5).astype(np.float32)
    m=(mx>-.6)&(mx<3999.6)&(my>-.6)&(my<3999.6);r=np.nonzero(m.any(1))[0];a,b=r[0],r[-1]+1
    for s in range(a,b,1000):
        e=min(b,s+1000);v=cv2.remap(im,mx[s:e],my[s:e],cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);out[s:e][m[s:e]]=v[m[s:e]];have[s:e]|=m[s:e]
print(out.shape,have.mean());np.save('ref/op.npy',out)
