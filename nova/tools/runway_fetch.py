# Dráhy 06/24 a 12/30 a pojezdovky k nim: ortofoto 12,5 cm po dlaždicích a tři mozaiky natočené podél drah. Podklad: Ortofoto ČR © ČÚZK, CC BY 4.0
import os,sys,subprocess,time,glob,math
from geo import *
from frame import *
# oblast: počátek [u,w], směr osy a (rad v rovině u,w), rozsah a, rozsah b
REG={'d1230':((-1054.9,591.9),math.atan2(115.6,3238.2),(-60,3330),(-372,46)),
     'd0624':((90.,-1270.6),math.atan2(3201.7,-1871.5),(-75,3790),(-262,46)),
     'spoj':((-1300.,630.),0.,(0,860),(0,720))}
R=.125
def to_uw(n,a,b):
    o,t,_,_=REG[n];c,s=math.cos(t),math.sin(t);return o[0]+a*c-b*s,o[1]+a*s+b*c
def from_uw(n,u,w):
    o,t,_,_=REG[n];c,s=math.cos(t),math.sin(t);x,y=u-o[0],w-o[1];return x*c+y*s,-x*s+y*c
def main():
    os.makedirs('ref/op',exist_ok=True);S=500;need=set()
    for n,(o,t,A,B) in REG.items():
        aa,bb=np.meshgrid(np.arange(A[0],A[1]+20,20),np.arange(B[0],B[1]+20,20));u,w=to_uw(n,aa,bb)
        # uvnitř OPS už ostrý podklad je
        k=~((u>-505)&(u<545)&(w>-685)&(w<315));x,y=world(u[k],w[k]);need|=set(zip((x//S).astype(int).tolist(),(y//S).astype(int).tolist()))
    print('dlaždic',len(need),flush=True)
    for i,j in sorted(need):
        f=f'ref/op/{i}_{j}.jpg'
        if os.path.exists(f) and os.path.getsize(f)>100000:continue
        b=(i*S,j*S,i*S+S,j*S+S);u=f"https://ags.cuzk.gov.cz/arcgis1/rest/services/ORTOFOTO/MapServer/export?bboxSR=4326&imageSR=3857&format=jpg&f=image&bbox={bbox(*b)}&size=4000,4000"
        for k in range(3):
            r=subprocess.run(['curl','-s','-m','180','-o',f,'-w','%{http_code} %{size_download}',u],capture_output=True,text=True)
            if r.stdout.startswith('200') and os.path.getsize(f)>100000:break
            time.sleep(10)
        print(i,j,r.stdout,flush=True);time.sleep(1.2)
def mosaic():
    for n,(o,t,A,B) in REG.items():
        na,nb=int((A[1]-A[0])/R),int((B[1]-B[0])/R);out=np.lib.format.open_memmap(f'ref/{n}.npy','w+',np.uint8,(nb,na,3));cache={}
        for a0 in range(0,na,1600):
            for b0 in range(0,nb,1600):
                a1,b1=min(na,a0+1600),min(nb,b0+1600);aa,bb=np.meshgrid(A[0]+(np.arange(a0,a1)+.5)*R,B[0]+(np.arange(b0,b1)+.5)*R);x,y=world(*to_uw(n,aa,bb));blk=np.zeros((b1-b0,a1-a0,3),np.uint8);ti,tj=np.floor(x/500).astype(int),np.floor(y/500).astype(int)
                for i,j in {(int(p),int(q)) for p,q in zip(ti[::40,::40].ravel(),tj[::40,::40].ravel())}|{(int(ti[p,q]),int(tj[p,q])) for p in(0,-1) for q in(0,-1)}:
                    f=f'ref/op/{i}_{j}.jpg'
                    if not os.path.exists(f):continue
                    if f not in cache:
                        if len(cache)>6:cache.pop(next(iter(cache)))
                        cache[f]=load(f)[:,:,::-1].copy()
                    m=(ti==i)&(tj==j);v=cv2.remap(cache[f],(((x-i*500-250)/500/ASP+.5)*4000-.5).astype(np.float32),((y-j*500)/500*4000-.5).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);blk[m]=v[m]
                out[b0:b1,a0:a1]=blk
        print(n,out.shape,'pokryto',float((np.asarray(out[::16,::16]).sum(2)>0).mean()),flush=True);out.flush()
if __name__=='__main__':(main if sys.argv[1]=='tiles' else mosaic)()
