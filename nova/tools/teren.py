# Výška terénu na straně města: z výškového modelu DMR 5G (© ČÚZK) udělá mřížku po 4 m pro nova/src/teren.js.
# Letištní plocha zůstává v modelu rovná (y = 0). Ve skutečnosti se k západu mírně svažuje, proto se od terénu odečítá výška plochy, ke které místo přiléhá.
import sys,base64;from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from frame import *
R=Path(__file__).parent/'ref';OUT=Path(__file__).parent.parent/'src/teren_data.js'
U0,U1,W0,W1,K=276,980,-960,340,4;LSB=.04;ZEM=357.0
MESTO,T2=5.2,2.8      # úroveň příjezdu před Terminálem 1 a před Terminálem 2 nad plochou
s=lambda t:(lambda q:q*q*(3-2*q))(np.clip(t,0,1))
def tif(p):return np.array(Image.open(p)).astype(np.float32)
nu=(U1-U0)//K+1;nw=(W1-W0)//K+1;uu,ww=np.meshgrid(U0+np.arange(nu)*K,W0+np.arange(nw)*K);uu=uu.astype(np.float32);ww=ww.astype(np.float32)
# jemný výřez u terminálů, dál pětimetrový
def vzorek(t,box,r):
    im=rect(tif(t),box,U0-12,U1+12,W0-12,W1+12,r,cv2.INTER_LINEAR);return im
def bod(im,r):return cv2.remap(im,((uu-U0+12)/r-.5).astype(np.float32),((ww-W0+12)/r-.5).astype(np.float32),cv2.INTER_LINEAR)
D1=bod(cv2.GaussianBlur(vzorek(R/'dmr5g_term.tif',TERM,1),(0,0),1.6),1);D2=bod(vzorek(R/'dmr5g_far.tif',FAR,2),2)
x,y=world(uu,ww);q=np.minimum.reduce([x-TERM[0],TERM[2]-x,y-TERM[1],TERM[3]-y]);t=s((q-10)/60);D=D1*t+D2*(1-t)-ZEM
k=s((ww+215)/115);P=2.5*k+.0075*np.maximum(0,uu-380)*k+.0075*np.maximum(0,ww-60)
Z=MESTO+(T2-MESTO)*k
# zahloubený dvůr před spojkou (u 308 až 345, w −205 až −85) je v modelu zarovnaný s příjezdem
m=(uu>296)&(uu<348)&(ww>-208)&(ww<-84);D[m]=(P+Z)[m]
d=D-P-Z;H=Z+np.sign(d)*np.maximum(0,np.abs(d)-.5)      # drobné nerovnosti do půl metru se srovnají
H=np.maximum(H,0);H*=s((H-.5)/.9)
# hrana letištní plochy schovaná pod budovami: od ní k městu je plná výška, 10 m dovnitř nula
A=[(293,340),(293,-60),(293,-386),(345.4,-479)];ed=np.full(uu.shape,-1.)
line=lambda w:np.interp(w,[-479,-386,-60],[345.4,293,293]);M=s((uu-(line(ww)-10))/10);M[(ww<-479)]=1
# severně od terminálu zůstává rovná i obslužná silnice a parkoviště autobusů, svah k městu začíná až za nimi
sev=s((uu-np.interp(ww,[-700,-680,-640,-600,-560,-520,-479],[380,386,380,364,354,346,336]))/14);nad=s((uu-330)/60)*s((-698-ww)/26)
M=np.where(ww<-479,np.maximum(sev,nad),M)
M=np.where((uu<476)&(ww>-52),1-s((ww+52)/10),M)
# stojánka prstu D a její jihovýchodní roh
M*=np.where(ww>38,s((uu-np.interp(ww,[112,120,130,140,152,164,240],[540,556,572,580,580,560,560]))/5),1)
# k dráze 04/22 a k pojezdové dráze na jihu se louka plynule srovná s plochou, na severu a východě se terén vytratí
M*=s((230-ww)/80)*s((ww-W0)/100)*s((np.interp(ww,[-960,-300,-265,-70,90,260],[980,980,955,845,755,655])-uu)/110)
H*=M
H[H<.06]=0
b=np.round(H/LSB).clip(0,255).astype(np.uint8);H=b*LSB
OUT.write_text(f"// Vygeneroval nova/tools/teren.py z DMR 5G (© ČÚZK, CC BY 4.0).\nexport const u0={U0},w0={W0},krok={K},nu={nu},nw={nw},lsb={LSB},data='{base64.b64encode(b.tobytes()).decode()}'\n")
import zlib;print(b.shape,len(OUT.read_text()),len(zlib.compress(OUT.read_bytes(),9)),H.max())
np.save('/tmp/k/H.npy',H)
g=lambda u,w:round(float(H[(w-W0)//K,(u-U0)//K]),2)
for u in(300,312,340,380,440,500,528,560,640,760,900):print(u,[(w,g(u,w)) for w in range(-700,130,40)])
if '--obr' in sys.argv:
    m=cv2.applyColorMap((H/8*255).clip(0,255).astype(np.uint8),cv2.COLORMAP_TURBO);m=cv2.resize(m,None,fx=5,fy=5,interpolation=cv2.INTER_NEAREST)
    for u in range(300,960,50):cv2.putText(m,str(u),(int((u-U0)/K*5),12),0,.4,(255,255,255),1);cv2.line(m,(int((u-U0)/K*5),0),(int((u-U0)/K*5),m.shape[0]),(90,90,90),1)
    for w in range(-950,330,50):cv2.putText(m,str(w),(2,int((w-W0)/K*5)-2),0,.4,(255,255,255),1);cv2.line(m,(0,int((w-W0)/K*5)),(m.shape[1],int((w-W0)/K*5)),(90,90,90),1)
    cv2.imwrite('/tmp/k/H.png',m)
