# Značení provozní plochy jako křivky: z ortofota 12,5 cm (© ČÚZK, CC BY 4.0) se podle barvy vyberou čáry, ztenčí na osu a převedou na lomené čáry v metrech.
# Vstup ref/op.npy (mozaika u −520..560, w −700..330), výstup ref/cary.pkl: [barva, šířka, [[u,w],…]]
import sys,json,math,pickle;from frame import *
from skimage.morphology import skeletonize
from scipy import ndimage as nd
U0,U1,W0,W1,R=-520,560,-700,330,.125
A=np.load('ref/op.npy',mmap_mode='r');H,N=A.shape[:2];P=lambda u,w:(int((u-U0)/R),int((w-W0)/R))
# kde se hledá: zpevněné plochy bez budov, stavby a listů, které jsou už překreslené
roi=np.zeros((H,N),np.uint8);full=lambda q,v:cv2.fillPoly(roi,[np.array([P(*p) for p in q],np.int32)],v)
full([(-520,-700),(370,-700),(372,-615),(330,-590),(215,-460),(208,-330),(208,40),(560,40),(560,330),(-520,330)],255)
for q in ([(96,-622),(112,-602),(238,-520),(300,-470),(370,-560),(130,-640)],[(-9,-326),(210,-326),(210,-281),(-9,-281)],[(-520,-250),(-395,-210),(-345,-150),(-345,-60),(-460,-45),(-460,240),(-520,240)],[(-312,172),(-240,172),(-240,240),(-312,240)],
          [(-40,-104),(216,-104),(216,106),(-40,106)],[(216,46),(536,46),(536,160),(216,160)],[(216,-420),(560,-420),(560,46),(216,46)],[(80,165),(212,165),(212,250),(80,250)],[(-520,-700),(-60,-700),(-110,-600),(-215,-470),(-330,-370),(-520,-290)]):full(q,0)
def kern(th,L,prof):
    n=int(3*L/R)|1;c=n//2;y,x=np.mgrid[-c:c+1,-c:c+1]*R;t=x*math.cos(th)+y*math.sin(th);d=-x*math.sin(th)+y*math.cos(th);k=np.exp(-t*t/2/L/L)*prof(d);p=np.maximum(k,0);q=np.maximum(-k,0);return (p/p.sum()-q/q.sum()).astype(np.float32)
prof=lambda d:np.exp(-d*d/2/.12**2)-.42*(np.exp(-(np.abs(d)-.62)**2/2/.14**2))
K=[kern(math.pi*i/20,.85,prof) for i in range(20)]
def chan(y0,y1):
    pad=48;a,b=max(0,y0-pad),min(H,y1+pad);im=np.array(A[a:b]);lab=cv2.cvtColor(im.astype(np.float32)/255,cv2.COLOR_BGR2LAB);s=cv2.resize(im,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA)
    bg=cv2.cvtColor(cv2.resize(cv2.medianBlur(s,17),(N,b-a)).astype(np.float32)/255,cv2.COLOR_BGR2LAB);d=lab-bg;return d,bg,slice(y0-a,y0-a+y1-y0)
col=np.zeros((H,N),np.uint8);sig=np.zeros((H,N),np.float32)
for y in range(0,H,700):
    e=min(H,y+700);d,bg,k=chan(y,e);best=np.zeros(d.shape[:2],np.float32)
    ch=np.sqrt(np.maximum(0,d[...,1]*.9)**2+np.maximum(0,d[...,2])**2);bl=np.maximum(0,-d[...,2]);wh=np.where((np.abs(d[...,1])<4)&(np.abs(d[...,2])<6),np.maximum(0,d[...,0]),0)
    for i in (0,1):
        c=(ch,bl)[i];r=np.max([cv2.filter2D(c,-1,q) for q in K],0);best=np.maximum(best,r)
    sig[y:e]=best[k];g=((bg[...,1]<-3.2)&(bg[...,2]>5))
    w=((wh>9)&~g).astype(np.uint8);col[y:e]=np.where(g[k],9,0)+np.where(w[k]>0,1,0)
grass=nd.binary_opening(col>=9,iterations=2);sig[(roi==0)|nd.binary_dilation(grass,iterations=6)]=0;white=((col==1)&(roi>0))
hi=sig>3.2;lo=sig>1.7;lab,n=nd.label(lo,np.ones((3,3)));keep=np.unique(lab[hi]);cont=np.isin(lab,keep[keep>0]);print('chroma',cont.mean(),'bílá',white.mean())
np.savez_compressed('ref/masky.npz',np.packbits(cont),np.packbits(white),np.packbits(grass))
