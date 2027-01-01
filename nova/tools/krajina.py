# Krajina kolem drah: z DMR 5G (© ČÚZK) udělá hrubou mřížku po 25 m pro nova/src/teren.js. Dráhy, pojezdovky a odbavovací plochy zůstávají v modelu rovné (y = 0),
# ve skutečnosti se dráha 06/24 liší mezi konci o 14 m a 12/30 o 23 m. Od terénu se proto odečítá výška nejbližších zpevněných ploch, takže svah za plotem má proti dráze správný sklon i výšku.
# Vstupy v nova/tools/ref (mimo repo): dmr5g_far.tif, okoli/osm.json
import sys,base64,json;from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from frame import *
from scipy.spatial import cKDTree
R=Path(__file__).parent/'ref';OUT=Path(__file__).parent.parent/'src/krajina_data.js';PUB=Path(__file__).parent.parent.parent/'public/nova/t'
U0,W0,K,NU,NW=-2800,-2300,25,233,213;FINE=(276,980,-960,340);r=5     # r: pracovní rastr
AX=[(90,-1270.6,math.atan2(3201.7,-1871.5)),(-1054.9,591.9,math.atan2(115.6,3238.2))]
def run(n,a,b):
    u,w,t=AX[n];c,s=math.cos(t),math.sin(t);return u+a*c-b*s,w+a*s+b*c
nu,nw=(NU-1)*K//r+1,(NW-1)*K//r+1;uu,ww=np.meshgrid(U0+np.arange(nu)*r,W0+np.arange(nw)*r);uu=uu.astype(np.float32);ww=ww.astype(np.float32)
T=np.array(Image.open(R/'dmr5g_far.tif')).astype(np.float32);x,y=world(uu,ww);x0,y0,x1,y1=FAR;H,Wd=T.shape;bad=T<100
if bad.any():T=cv2.inpaint(np.where(bad,T[~bad].mean(),T).astype(np.float32),bad.astype(np.uint8),3,cv2.INPAINT_NS) if bad.sum()<200000 else T
D=cv2.remap(T,(((x-(x0+x1)/2)/(x1-x0)/ASP+.5)*Wd-.5).astype(np.float32),((y-y0)/(y1-y0)*H-.5).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);D=cv2.GaussianBlur(D,(0,0),2)
F=np.zeros((nw,nu),np.uint8);px=lambda P:np.array([[((u-U0)/r),((w-W0)/r)] for u,w in P]);poly=lambda P:cv2.fillPoly(F,[np.round(px(P)).astype(np.int32)],1)
P=json.load(open(PUB/'pasy.json'))
for n,a0,a1,*_ in P['pas']['q']:poly([run(n,a0-10,-46),run(n,a1+10,-46),run(n,a1+10,46),run(n,a0-10,46)])
S=P['dl']['T']
for u,w in P['dl']['q']:poly([(u-4,w-4),(u+S+4,w-4),(u+S+4,w+S+4),(u-4,w+S+4)])
O=json.load(open(R/'okoli/osm.json'));N=O['N']
for t,q in O['W'].values():
    if t.get('aeroway') in('apron','taxiway','helipad') and len(q)>1:
        p=[N[i] for i in q if i in N]
        if t['aeroway']=='apron' and len(p)>2:poly(p)
        else:cv2.polylines(F,[np.round(px(p)).astype(np.int32)],False,1,7)
poly([(-130,-700),(345,-700),(345,340),(-130,340)])
a,b,c,d=FINE;poly([(a,c),(b,c),(b,d),(a,d)])
# výška zpevněných ploch rozprostřená do okolí váhou nepřímé vzdálenosti
j,i=np.nonzero(F);m=(j%5==0)&(i%5==0);j,i=j[m],i[m];tr=cKDTree(np.c_[i,j]);gu,gw=np.meshgrid(np.arange(0,nu,5),np.arange(0,nw,5));dist,ix=tr.query(np.c_[gu.ravel(),gw.ravel()],k=40);v=1/(dist+2)**2.5;B=((D[j,i][ix]*v).sum(1)/v.sum(1)).reshape(gu.shape).astype(np.float32);B=cv2.GaussianBlur(B,(0,0),2)
dt=cv2.distanceTransform(1-F,cv2.DIST_L2,5)*r;s=lambda t:(lambda q:q*q*(3-2*q))(np.clip(t,0,1))
Dk=cv2.GaussianBlur(D,(0,0),1.8)[::5,::5];M=s((dt[::5,::5]-40)/90);h=(Dk-B);h=np.sign(h)*np.maximum(0,np.abs(h)-.25);h*=M
# u kraje mapy se krajina vrátí do roviny, dál je jen obzor
ex,ey=world(uu[::5,::5],ww[::5,::5]);e=np.minimum.reduce([ex-FAR[0],FAR[2]-ex,ey-FAR[1],FAR[3]-ey]);h*=s((e-30)/350)
q=np.clip(np.round(np.sign(h)*np.sqrt(np.abs(h)/.0022)),-127,127).astype(np.int8);assert q.shape==(NW,NU)
OUT.write_text(f"// Vygeneroval nova/tools/krajina.py z DMR 5G (© ČÚZK, CC BY 4.0). Výška = q·|q|·0,0022 m.\nexport const k0={U0},l0={W0},kk={K},ku={NU},kw={NW},kraj='{base64.b64encode(q.tobytes()).decode()}'\n")
hh=q.astype(float)*np.abs(q)*.0022;print(hh.min(),hh.max(),len(OUT.read_text()));A=lambda u,w:hh[round((w-W0)/K),round((u-U0)/K)]
for n,u,w in(('K',-372,-891),('H',-472,833),('24',446,-1435),('pod24',200,-1500),('jih',-343,1635)):print(n,A(u,w))
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as pl;pl.figure(figsize=(11,10));pl.imshow(hh,cmap='RdBu_r',vmin=-16,vmax=16,extent=(U0,U0+K*NU,W0+K*NW,W0));pl.colorbar();pl.contour(uu[0],ww[:,0],F,[.5],colors='k',linewidths=.4);pl.savefig('/tmp/k/d/kraj.png',dpi=80)
