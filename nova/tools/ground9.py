# Nadjezd Aviatické přes ulici K Letišti: nahoře snímek obou mostovek, dole vozovka pod nimi, která na snímku vidět není (šířka a poloha z OpenStreetMap, povrchy jsou domalované).
# Výstup public/nova/t/nadjezd.webp: levá polovina mostovky, pravá polovina země. Podklad Ortofoto ČR © ČÚZK (CC BY 4.0), osy ulic © přispěvatelé OpenStreetMap (ODbL)
import glob,os,json
from ground2 import *
E=[492,592,-752,-672];R=.1
from mosty import M1,M2,OSY
def foto():
    nu,nw=int((E[1]-E[0])/R),int((E[3]-E[2])/R);uu,ww=np.meshgrid(E[0]+(np.arange(nu)+.5)*R,E[2]+(np.arange(nw)+.5)*R);x,y=world(uu,ww);out=np.zeros((nw,nu,3),np.uint8);S=500
    for f in glob.glob('ref/op/*.jpg'):
        i,j=map(int,os.path.basename(f)[:-4].split('_'));mx=(((x-i*S-S/2)/S/ASP+.5)*4000-.5).astype(np.float32);my=((y-j*S)/S*4000-.5).astype(np.float32);m=(mx>-.6)&(mx<3999.6)&(my>-.6)&(my<3999.6)
        if m.any():im=load(f)[:,:,::-1].copy();v=cv2.remap(im,mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);out[m]=v[m]
    print('chybí',float((out.sum(2)==0).mean()));return out.astype(np.float32)
def bez_aut(o):   # vyfocená auta: přes každé se zkopíruje kus téhož pruhu o 9 m dál po směru jízdy
    u,w=np.meshgrid(E[0]+(np.arange(o.shape[1])+.5)*R,E[2]+(np.arange(o.shape[0])+.5)*R)
    for a,b,l,du,dw in((525.2,-699.8,10,5.6,-7.1),(508.2,-683.4,9,5.6,-7.1),(536.6,-689,9,2.4,-8.7),(535.2,-674.6,9,1.6,-8.8),(498.4,-737,8,-3.6,-8.2)):
        h=np.hypot(du,dw);c,e=du/h,dw/h;X=(u-a)*c+(w-b)*e;Y=-(u-a)*e+(w-b)*c;k=(np.clip((l/2-np.abs(X))/.6,0,1)*np.clip((1.75-np.abs(Y))/.4,0,1))[...,None].astype(np.float32);o=o*(1-k)+np.roll(o,(-int(round(dw/R)),-int(round(du/R))),(0,1))*k
    return o
o=bez_aut(foto());s=Sheet(*E,R,19);s.base=o.copy();rng=np.random.default_rng(4)
svah=s.concrete((124,128,130),1.3,1.);road=s.asphalt((96,97,99));pav=s.concrete((138,146,152),.9,1.2)
k=np.zeros_like(s.u)
for m,(a,b) in((M1,OSY[0]),(M2,OSY[1])):   # do stran o kousek víc, na koncích jen po hranu mostovky, ať tam nekouká pruh dlažby
    d=np.array(b)-np.array(a);t=((s.u-a[0])*d[0]+(s.w-a[1])*d[1])/(d@d);z=cv2.dilate(s.poly_mask(m),np.ones((25,25),np.uint8))*np.clip(np.minimum(t-.05,.95-t)/.02,0,1);k=np.maximum(k,cv2.GaussianBlur(z,(0,0),4))
a,b=np.array((595.73,-702.68)),np.array((503.68,-725.26));d=(b-a)/np.hypot(*(b-a));n=np.array((-d[1],d[0]));t=(s.u-a[0])*d[0]+(s.w-a[1])*d[1];q=(s.u-a[0])*n[0]+(s.w-a[1])*n[1]
f=lambda h:np.clip((h-np.abs(q))/.15+.5,0,1)[...,None];c=svah*(1-f(7.4))+pav*f(7.4);c=c*(1-f(4.6))+road*f(4.6)
z=np.clip((.07-np.abs(q))/.05+.5,0,1)*((t%9)<3);z=np.maximum(z,np.clip((.07-np.abs(np.abs(q)-4.1))/.05+.5,0,1));c=c*(1-z[...,None]*.8)+np.array((222,226,226),np.float32)*z[...,None]*.8
dole=o*(1-k[...,None])+c*k[...,None];v=np.hstack([o,dole]).clip(0,255).astype(np.uint8);Image.fromarray(v[:,:,::-1]).save('../../public/nova/t/nadjezd.webp',quality=80,method=6);cv2.imwrite('/tmp/k/nad.jpg',cv2.resize(v,None,fx=.8,fy=.8));print(v.shape)
