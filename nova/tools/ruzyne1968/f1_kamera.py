# Kamera fotografie F1 (Míla Daniel, květen 1968): z bodů odečtených na obou letadlech a z jejich skutečných rozměrů
# Sklon kamery je svázaný s obzorem, který je na snímku vidět ve výšce 338 bodů (bez toho vychází oko o metr níž a obzor o 20 bodů jinde).
# vyjde ohnisko, výška oka a poloha obou strojů vůči kameře. Spuštění: python3 f1_kamera.py
import numpy as np
from scipy.optimize import least_squares
CX,CY=512,341.5
# body: b dozadu od přídě, l k levému křídlu (k fotografovi), y výška
TU={'pricka':(0,0,3.3,26,341),'kyl':(38.0,0,11.9,468,252),'kolo_hl':(19.6,5.65,0,298,389.5),'kolo_pr':(5.3,0,0,81,394.5),'kridlo':(27.8,17.27,2.7,443,357)}
CA={'pricka':(0,0,2.9,460.5,357),'kyl':(30.6,0,8.72,890,251.5),'ocas':(32.0,0,3.7,903.6,334),'vop':(31.2,5.3,5.95,956,303),'kridlo':(19.8,17.15,2.5,987.7,353.6),'kolo_L':(15.6,2.6,0,741,391.8),'kolo_P':(15.6,-2.6,0,684,391.8)}
def proj(P,f,h,p,X,Z,a):
    b,l,y=P;fx,fz=np.sin(a),np.cos(a)       # směr přídě ve světě (x doprava, z od kamery)
    # vlevo od směru přídě: (-fz, fx)
    x=X-b*fx+l*(-fz);z=Z-b*fz+l*fx;yy=y-h
    c,s=np.cos(p),np.sin(p);zc=z*c+yy*s;yc=-z*s+yy*c
    return CX+f*x/zc,CY-f*yc/zc
def res(q,vah=1):
    f,h,p,Xt,Zt,at,Xc,Zc,ac=q;r=[]
    for D,(X,Z,a) in ((TU,(Xt,Zt,at)),(CA,(Xc,Zc,ac))):
        for k,(b,l,y,u,v) in D.items():
            pu,pv=proj((b,l,y),f,h,p,X,Z,a);r+=[pu-u,pv-v]
    return np.array(r)
best=None
for f0 in (1000,1400,2000):
    for a0 in (-1.57,-1.2,-1.9):
        q0=[f0,3.5,-.003,-20,f0/11.6,a0,0,f0/15,a0]
        s=least_squares(res,q0,bounds=([600,1,-.0035,-200,20,-3.1,-200,20,-3.1],[4000,8,-.0025,200,500,0,200,500,0]))
        if best is None or s.cost<best.cost:best=s
q=best.x;r=res(q).reshape(-1,2);print('RMS px',round(float(np.sqrt((r**2).sum(1).mean())),2))
n=['f px','výška kamery m','sklon rad','Tu X','Tu Z','Tu směr','Car X','Car Z','Car směr']
for a,b in zip(n,q):print(f'{a:16s}{b:9.3f}')
print('zorný úhel na šířku °',round(float(2*np.degrees(np.arctan(512/q[0]))),1),'ohnisko pro kinofilm mm',round(float(q[0]*36/1024),1))
print('Tu: úhel osy vůči pohledu °',round(float(np.degrees(q[5])),1),' Car:',round(float(np.degrees(q[8])),1))
k=0
for D in (TU,CA):
    for kk in D:print(f'   {kk:8s} odchylka px {r[k][0]:+6.1f} {r[k][1]:+6.1f}');k+=1

