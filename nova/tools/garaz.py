# Střecha parkovacího domu C: rozložení solárních panelů z Ortofota ČR (© ČÚZK, CC BY 4.0), překreslené načisto bez stínů a bez věží, ty jsou modelované.
# Výstup: public/nova/t/garaz.webp, výřez u 398 až 514, w −498 až −356 po 12,5 cm.
import numpy as np,cv2
from PIL import Image
E=(398,514,-498,-356);R=.125
op=np.load('ref/op.npy',mmap_mode='r');o=np.array(op[int((E[2]+700)/R):int((E[3]+700)/R),int((E[0]+520)/R):int((E[1]+520)/R)]).astype(np.float32)   # BGR, počátek jako v ground4.py
H,W=o.shape[:2];l=o.mean(2);X=lambda u:int(round((u-E[0])/R));Y=lambda w:int(round((w-E[2])/R))
# panel je tmavý a skoro šedý; stín od nástavby je taky tmavý, proto se kolem nástaveb kreslí jen bílá
m=(cv2.GaussianBlur(l,(0,0),.7)<172).astype(np.uint8)
for u0,u1,w0,w1 in((424.0,440.5,-424.5,-415.5),(456.5,472,-424.5,-415.5),(487.5,497.5,-424.5,-415.5),(400.4,405.8,-474.2,-464.4),(400.4,406,-386.6,-377.4),(408.8,417.2,-369.6,-362.6),(507,512.6,-488.6,-478.4),(507,512.6,-394,-384.6),(493,512,-381,-356),(420,445,-498,-470),(398,420.5,-498,-474.4),(480,494,-379,-356),(494,500,-481.5,-473),(430.6,434.4,-403.5,-397.5),(415,417.4,-466,-459)):m[Y(w0):Y(w1),X(u0):X(u1)]=0
m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((4,5),np.uint8));m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((6,1),np.uint8));m[:,:X(400.6)]=0
# sloupce panelů s ostrými hranami ve čtyřnásobném měřítku, spáry mezi moduly po 1,04 m
S=4;k=np.zeros((H*S,W*S),np.uint8);n,lab,st,_=cv2.connectedComponentsWithStats(m,connectivity=4);par=0
for i in range(1,n):
    x,y,w,h,a=st[i]
    if a<30 or min(w,h)<5 or w>220:continue
    p=lab[y:y+h,x:x+w]==i;c0=x
    while c0<x+w: # široký kus se rozdělí na sloupce modulů po 2,06 m
        c1=min(x+w,c0+(w if w<21 else int(round(w/round(w/16.5)))));q=p[:,c0-x:c1-x].mean(1)>.5;r=np.flatnonzero(q)
        if x+w-c1<6:c1=x+w
        if len(r)>=5:
            y0,y1=y+r[0],y+r[-1]+1;z=max(1,round((y1-y0)/8.35));par+=z
            for j in range(z):cv2.rectangle(k,(c0*S+2,int((y0+(y1-y0)*j/z)*S)+2),(c1*S-3,int((y0+(y1-y0)*(j+1)/z)*S)-2),255,-1)
        c0=c1
print('modulů',par);b=cv2.resize(o,(W*2,H*2),interpolation=cv2.INTER_CUBIC);k=(cv2.resize(k,(W*2,H*2),interpolation=cv2.INTER_AREA).astype(np.float32)/255)[...,None]
det=l-cv2.GaussianBlur(l,(0,0),5);det=cv2.resize(det,(W*2,H*2),interpolation=cv2.INTER_CUBIC)*(1-cv2.dilate(k[...,0],np.ones((7,7))))
rng=np.random.default_rng(5);g=cv2.resize(rng.normal(0,1,(H//24,W//24)).astype(np.float32),(W*2,H*2),interpolation=cv2.INTER_CUBIC)
bila=np.array((205,206,204),np.float32)[None,None]+g[...,None]*3.+np.clip(det,-22,6)[...,None]*.35
pan=np.array((58,47,40),np.float32)[None,None]+g[...,None]*2.
out=np.clip(bila*(1-k)+pan*k,0,255).astype(np.uint8);out=cv2.resize(out,(W*3//2,H*3//2),interpolation=cv2.INTER_AREA)
Image.fromarray(out[:,:,::-1]).save('../../public/nova/t/garaz.webp',quality=78,method=6);Image.fromarray(np.hstack([o.astype(np.uint8)[:,:,::-1],cv2.resize(out,(W,H))[:,:,::-1]])).save('/tmp/k/gz.jpg',quality=88);print(out.shape,m.mean())
