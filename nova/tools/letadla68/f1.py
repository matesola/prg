# Záběr F1: z naměřených bodů fotografie spočítá kameru a polohu obou letadel. Měřítko letadel je pevné (výrobní listy), ladí se jen kamera a polohy.
# Soustava: kamera stojí v počátku (x doprava, y nahoru, z k divákovi), plocha je y = 0. Výstup: data/f1.json pro letadla.js.
import json,math,sys,os
import numpy as np
from scipy.optimize import least_squares
SVAH='-svah' in sys.argv      # dovolí Tu-104A stát na jinak vysoké ploše než Caravelle (kontrola sklonu plochy)
T_=(38.85,-4.40);C_=(32.01,-2.64);w=lambda y,R:-math.sqrt(R*R-y*y)
TU=[((0,-.19,0),(26,339.7),1.)]+[((w(.6,1.75),.60,s),p,1.) for s,p in((7.46,(136.5,328.7)),(8.56,(150.5,328.6)),(10.07,(169.5,329.)),(11.17,(182.6,329.)),(16.02,(243.1,329.4)),(17.09,(255.,329.8)),(18.81,(275.5,330.)),(19.94,(287.5,330.2)),(21.07,(298.8,330.2)),(22.17,(309.9,330.4)),(23.24,(321.6,330.6)),(24.35,(332.4,330.7)),(25.45,(343.2,330.9)))]+[((0,7.44,36.9),(451.5,250.6),1.),((0,7.38,38.46),(469.3,251.6),1.),((-2.36,-1.10,10.56),(179.2,350.5),1.),((-.27,-3.93,4.20),(81.2,389.3),.7),((-5.8,-3.87,18.2),(295,383.8),.5)]
CA=[((0,-.33,0),(458.8,353.2),1.)]+[((w(.27,1.6),.275,s),(x,340.8),1.) for s,x in((7.25,591),(8.13,605.2),(9.09,619.3),(10.01,633.3),(10.93,646.5),(11.92,660),(12.86,674),(13.79,687.5),(14.62,701),(15.54,714),(16.47,727),(17.5,739.5),(18.4,752),(19.3,765),(20.18,778))]+[((0,6.01,30.1),(885.3,251.2),1.),((0,5.45,31.0),(896.3,256.),1.),((-2.70,.33,20.56),(792.3,340.),1.),((0,.80,31.47),(903.6,333.5),1.)]
HOR=[(-502,346.),(488,333.)]
def proj(p,f,pit,rol,h):
    c,s=math.cos(pit),math.sin(pit);x,y,z=p;y=y-h;y2=y*c-z*s*1;z2=y*s+z*c      # pit>0: pohled nahoru
    u=f*x/-z2;v=f*y2/-z2;cr,sr=math.cos(rol),math.sin(rol);return 512+u*cr+v*sr,341.5-(-u*sr+v*cr)
def svet(q,L,g,x,z,hd,dy=0):X,Y,s=q;Z=s-L/2;c,n=math.cos(hd),math.sin(hd);return(x+X*c+Z*n,Y-g+dy,z-X*n+Z*c)
def rez(v,det=False):
    f,pit,rol,h=v[:4];o=[]
    for P,(L,g),k,dy in((TU,T_,4,v[10] if len(v)>10 else 0),(CA,C_,7,0)):
        for q,px,wt in P:a=proj(svet(q,L,g,*v[k:k+3],dy),f,pit,rol,h);o+=[(a[0]-px[0])*wt,(a[1]-px[1])*wt]
    for x_,y_ in HOR:                            # obzor: okraj louky proti obloze vlevo a vpravo
        a=proj((x_/v[0]*9e4,h,-9e4),f,pit,rol,h);b=proj(((x_/v[0]+.01)*9e4,h,-9e4),f,pit,rol,h);X=x_+512;o.append((a[1]+(b[1]-a[1])/(b[0]-a[0])*(X-a[0])-y_)*.8)
    if len(v)>10:o.append(v[10]*3)
    return np.array(o)
best=None
for f0 in(1100,1500,2200):
    for h0 in(3,8):
        v=[f0,0,0,h0,-28*f0/1100,-95*f0/1100,-1.4,18*f0/1100,-75*f0/1100,-1.4]+([0.] if SVAH else []);r=least_squares(rez,v,x_scale=[300,.02,.02,2,10,30,.1,10,30,.1]+([.3] if SVAH else []),loss='soft_l1',max_nfev=4000)
        if best is None or r.cost<best.cost:best=r
v=best.x;ee=rez(v);print('obzor',ee[(len(TU)+len(CA))*2:].round(1),'výškový rozdíl plochy',v[10:]);e=ee[:(len(TU)+len(CA))*2].reshape(-1,2);print('f %.0f px (fov svisle %.1f°) nahoru %.2f° náklon %.2f° výška oka %.2f m'%(v[0],2*math.degrees(math.atan(341.5/v[0])),-math.degrees(v[1]),math.degrees(v[2]),v[3]));print('Tu-104A x %.1f z %.1f směr %.1f°'%(v[4],v[5],math.degrees(v[6])),'Caravelle x %.1f z %.1f směr %.1f°'%(v[7],v[8],math.degrees(v[9])));n=len(TU)
print('odchylky px: Tu-104A střední %.2f největší %.2f, Caravelle střední %.2f největší %.2f'%(np.hypot(*e[:n].T).mean(),np.hypot(*e[:n].T).max(),np.hypot(*e[n:].T).mean(),np.hypot(*e[n:].T).max()));print(e[:n].round(1).tolist());print(e[n:].round(1).tolist())
if '-uloz' in sys.argv:
    R=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../../..');json.dump(dict(popis='Poloha podle F1. Kamera v počátku, x doprava, z k divákovi, plocha y = 0. sklon kladný = nahoru, naklon = camera.rotateZ po lookAt, oba v radiánech. hd: otočení skupiny kolem svislé osy, příď míří do −z.',sirka=1024,vyska=683,fov=round(2*math.degrees(math.atan(341.5/v[0])),3),oko=round(v[3],3),sklon=round(-v[1],5),naklon=round(v[2],5),letadla=[dict(k='Tu-104A|ČSA|OK-LDC',x=round(v[4],2),z=round(v[5],2),hd=round(v[6],4)),dict(k='SE-210|Air France|F-BHRN',x=round(v[7],2),z=round(v[8],2),hd=round(v[9],4))],kontrola=dict(body='příď 26,340; ocas 463,251; příď 458,359; ocas 892,252',odchylka_px=round(float(np.hypot(*e.T).max()),2))),open(R+'/nova/src/ruzyne1968/data/f1.json','w'),ensure_ascii=False,indent=1)
