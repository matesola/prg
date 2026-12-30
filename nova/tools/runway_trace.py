# Dráhy a pojezdovky k nim: žluté čáry jako křivky, bílé dráhové značení jako obdélníky a mnohoúhelníky. Výstup ref/drahy_{oblast}.pkl v osách modelu
import sys,pickle,json;from vec import *;from runway_fetch import REG,to_uw,from_uw
from frame import *
def roi(n,shape):
    o,t,A,B=REG[n];h,w=shape;st=8;aa,bb=np.meshgrid(A[0]+(np.arange(0,w,st)+st/2)*R,B[0]+(np.arange(0,h,st)+st/2)*R);u,v=to_uw(n,aa,bb);m=~((u>-519)&(u<559)&(v>-699)&(v<329))
    if n=='d1230':
        a2,b2=from_uw('d0624',u,v);m&=np.abs(b2)>32.5
    if n=='d0624':
        a1,b1=from_uw('d1230',u,v);m&=(np.abs(bb)<=32.5)|~((a1>-60)&(a1<3330)&(b1>-372)&(b1<46))
    if n=='spoj':
        a1,b1=from_uw('d1230',u,v);a2,b2=from_uw('d0624',u,v);m&=~((a1>-60)&(a1<3330)&(b1>-372)&(b1<46))&~((b2>-262)&(b2<46)&(a2>-75)&(a2<3790))
    return cv2.resize(m.astype(np.uint8),(w,h),interpolation=cv2.INTER_NEAREST)
for n in sys.argv[1:] or REG:
    A=np.load(f'ref/{n}.npy',mmap_mode='r');H,N=A.shape[:2];ro=roi(n,(H,N));cont,white,grass=masks(A,ro);_,_,(a0,_),(b0,_)=REG[n];P=lambda q:[tuple(round(float(v),2) for v in to_uw(n,a0+(x+.5)*R,b0+(y+.5)*R)) for y,x in q]
    np.savez_compressed(f'ref/m_{n}.npz',np.packbits(cont),np.packbits(white),np.packbits(grass),np.packbits(ro>0))
    # bílé plochy: složky větší než 1,5 m², tvar skoro obdélník se vyrovná na obdélník
    wm=cv2.morphologyEx(white.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8));wm=cv2.morphologyEx(wm,cv2.MORPH_OPEN,np.ones((3,3),np.uint8));q,lb,stt,ce=cv2.connectedComponentsWithStats(wm);rects=[];polys=[]
    for i in range(1,q):
        x,y,w,h,ar=stt[i]
        if ar<96 or w*h>4e6 and ar/(w*h)<.02 and max(w,h)<800:continue
        c,_=cv2.findContours((lb[y:y+h,x:x+w]==i).astype(np.uint8),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE);c0=max(c,key=cv2.contourArea);(cx,cy),(rw,rh),an=cv2.minAreaRect(c0);f=ar/max(1,(rw+1)*(rh+1));L,W=max(rw,rh)*R,min(rw,rh)*R
        if f>.72 and L>2.2 and W>.45:rects.append([(cx+x,cy+y),L+R,W+R,an if rw>=rh else an+90,round(f,2)])
        elif ar*R*R>6 and f>.12 and L<40:polys.append([[tuple(p[0]+[x,y]) for p in cv2.approxPolyDP(k,2.2,True)] for k in c if cv2.contourArea(k)>40])
    E,deg=paths(cont,0);E=[L for L in E if not(len(L)<14 and (deg[L[0]]==1 or deg[L[-1]]==1))];C=merge(E);lines=[]
    for L in C:
        q=smooth(L,5);ln=np.hypot(*np.diff(q,axis=0).T).sum()*R
        if ln<5:continue
        turn=np.abs(np.diff(np.unwrap(np.arctan2(*np.diff(q[::4],axis=0).T)))).sum() if len(q)>12 else 0
        if turn/ln>.35 or ln<16 and np.hypot(*(q[-1]-q[0]))*R/ln<.93:continue
        lines.append((round(float(ln),1),P(simp(straight(q),.45))))
    pickle.dump(dict(lines=lines,rects=[[P([(c[1],c[0])])[0],round(L,2),round(W,2),round(an+math.degrees(REG[n][1]),2),f] for c,L,W,an,f in rects],polys=[[P([(b,a) for a,b in k]) for k in p] for p in polys]),open(f'ref/drahy_{n}.pkl','wb'))
    print(n,'čar',len(lines),round(sum(l for l,_ in lines)),'m, obdélníků',len(rects),'tvarů',len(polys),flush=True)
