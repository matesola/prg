# Zem jižně od Terminálu 1: příjezd od Aviatické, parkoviště, nájezd na estakádu a okraj plochy s autobusy.
# Hrany zeleně, vozovek, chodníků a parkovišť z OpenStreetMap (ODbL). Čáry na vozovce jsou přenesené z Ortofota ČR (© ČÚZK, CC BY 4.0): bere se z něj jen to, co je úzké a světlé.
# Vyfocená auta, autobusy a stíny jsou pryč: vozovky, parkoviště, stání autobusů a tráva jsou namalované, beton plochy zůstává snímek.
# Která stání jsou obsazená, se čte ze snímku. Výstup: public/nova/t/jih.webp a jih.json (auta).
from ground2 import *
import json
E=[296,541,-756,-470];R=.125
OSM=json.load(open('ref/osm_vy.json'));V=np.load('ref/jih.npy',mmap_mode='r');VU,VW=290,-765
ZEL=lambda t:t.get('landuse') in('grass','village_green','forest','flowerbed') or t.get('natural') in('grassland','scrub','wood') or t.get('leisure') in('garden','park')
RAMP=[(-409,379),(-420,379.6),(-430,381),(-440,382.3),(-450,383.6),(-460,385.1),(-470,386.7),(-480,388.3),(-490,390.3),(-500,392.8),(-511,396)]
def jih():
    s=Sheet(*E,R,211);rng=np.random.default_rng(47);i0,j0=int((E[2]-VW)*8),int((E[0]-VU)*8);o=np.array(V[i0:i0+s.H,j0:j0+s.W]).astype(np.float32);print(o.shape,s.H,s.W)
    # barvy snímku srovnané se sousední deskou sever.webp, aby na hraně nebyl šev
    sev=np.array(Image.open(OUT+'sever.webp').convert('RGB'))[:,:,::-1].astype(np.float32);Hs,Ws=sev.shape[:2];r0=int(round((-700-E[2])/R));ref=cv2.resize(sev[:int((-470+700)/280*Hs),int((E[0]+120)/680*Ws):int((E[1]+120)/680*Ws)],(s.W,s.H-r0),interpolation=cv2.INTER_AREA);me=o[r0:]
    for c in range(3):
        a1,a9=np.percentile(me[...,c],(10,90));b1,b9=np.percentile(ref[...,c],(10,90));k=(b9-b1)/(a9-a1);o[...,c]=o[...,c]*k+b1-k*a1;print('kanál',c,round(float(k),3),round(float(b1-k*a1),1))
    vnitr=lambda p:any(E[0]-20<u<E[1]+20 and E[2]-20<w<E[3]+20 for u,w in p)
    def pas(p,wd,soft=0):
        m=np.zeros((s.H,s.W),np.uint8);q=np.array([((u-s.u0)/R*16,(w-s.w0)/R*16) for u,w in p],np.int32);cv2.polylines(m,[q],False,255,max(1,int(round(wd/R))),cv2.LINE_AA,4);return m.astype(np.float32)/255
    G=np.zeros((s.H,s.W),np.float32);CH=G.copy();LOT=G.copy();RD=G.copy();APR=G.copy()
    for t,p in OSM['cesty']:
        if len(p)<2 or not vnitr(p):continue
        uz=len(p)>3 and p[0]==p[-1];h=t.get('highway')
        if ZEL(t) and uz:G=np.maximum(G,s.poly_mask(p))
        elif t.get('amenity')=='parking' and uz:LOT=np.maximum(LOT,s.poly_mask(p))
        elif t.get('aeroway')=='apron' and uz:APR=np.maximum(APR,s.poly_mask(p))
        elif h in('footway','path','pedestrian') and not t.get('bridge'):
            CH=np.maximum(CH,s.poly_mask(p) if uz and t.get('area')=='yes' else pas(p,2.4))
        elif h in('secondary','secondary_link','tertiary','residential','unclassified','service') and not t.get('bridge') and t.get('layer','0') in('0','-1'):
            n=int(t.get('lanes',0) or 0);wd=n*3.5+.8 if n else (4.2 if t.get('oneway')=='yes' else 5.8) if h=='service' else 7;RD=np.maximum(RD,pas(p,wd))
    # co v mapě chybí, obkreslené ze snímku: parkoviště u příjezdu, trávník vedle něj a stání autobusů za plotem
    for p in([(463,-612),(470,-617),(490,-617),(498,-612),(503,-600),(505,-560),(506,-540),(509,-516),(457,-516),(457,-542),(462,-545),(465,-575),(462,-600)],[(358.3,-685.5),(387.8,-674),(394.4,-670.8),(385.3,-651),(381.2,-642.9),(384.5,-631.4),(364.9,-582.2),(350.1,-544.5),(330,-526),(300,-522),(296,-522),(296,-549.4),(333.7,-615),(360.8,-667.5)]):LOT=np.maximum(LOT,s.poly_mask(p))
    for p in([(430,-608),(458,-612),(462,-600),(465,-575),(460,-548),(430,-548),(428,-580)],[(404,-549),(461,-549),(457,-542),(457,-516),(404,-516)],[(487,-602),(498,-602),(498,-582),(487,-582)]):G=np.maximum(G,s.poly_mask(p));LOT*=1-s.poly_mask(p)
    RD*=1-APR;CH*=1-APR;G*=1-APR   # beton plochy zůstává snímek
    pod=pas([(u,w) for w,u in RAMP],9.5)          # násep pod nájezdem na estakádu: na snímku je tu vozovka, kterou model kreslí nahoře
    # barvy ze snímku: tráva ze slunce, asfalt z vozovky
    sv=o.mean(2);tr=o[(G>.9)&(sv>np.percentile(sv[G>.9],55))];louka=np.median(tr,0);asf=np.median(o[(RD>.9)&(sv<np.percentile(sv[RD>.9],70))],0);print('louka',louka,'asfalt',asf)
    grass=np.array((79,114,107),np.float32)[None,None]*(1+.05*s.n1+.045*s.n2+.05*s.n3+.03*s.g)[...,None];asfalt=lambda c:np.array(c,np.float32)[None,None]*(1+.022*s.n1+.02*s.n2+.018*s.n3+.02*s.g)[...,None];road=asfalt((110,112,113));lot=asfalt((124,128,131));pav=s.concrete((160,168,175),.8,1.)   # stejné barvy jako za Aviatickou
    # čáry: úzké světlé prvky snímku na vozovkách a parkovištích
    L=cv2.GaussianBlur(sv,(0,0),.6);th=L-cv2.morphologyEx(L,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)));jas=L-cv2.medianBlur(L.astype(np.uint8),31).astype(np.float32)
    bile=cv2.morphologyEx((sv>200).astype(np.uint8),cv2.MORPH_OPEN,np.ones((9,9),np.uint8));n,lab,st,_=cv2.connectedComponentsWithStats(bile,8);vel=st[:,4]*R*R>7;vel[0]=False;bile=cv2.dilate(vel[lab].astype(np.uint8),np.ones((19,19),np.uint8))   # střechy autobusů a dodávek
    cary=np.clip((th-14)/16,0,1)*np.clip((jas-10)/14,0,1)*np.clip(np.maximum(RD,LOT)*1.2-.1,0,1);n,lab,st,_=cv2.connectedComponentsWithStats((cary>.35).astype(np.uint8),8);mal=st[:,4]<14;cary[mal[lab]]=0;cary*=1-bile
    # auta na parkovištích: skvrny jiné barvy než asfalt, velké jako auto
    auta=[];d=np.abs(o-cv2.medianBlur(o.astype(np.uint8),41).astype(np.float32)).max(2);b=((d>24)&(LOT>.9)).astype(np.uint8);b=cv2.morphologyEx(cv2.morphologyEx(b,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)),cv2.MORPH_OPEN,np.ones((7,7),np.uint8));n,lab,st,ce=cv2.connectedComponentsWithStats(b,8)
    for i in range(1,n):
        a=st[i,4]*R*R
        if not 4<a<16:continue
        (cx,cy),(w_,h_),an=cv2.minAreaRect(np.argwhere(lab==i)[:,::-1].astype(np.float32));l,k=max(w_,h_)*R,min(w_,h_)*R
        if 3<l<6.2 and 1.3<k<2.8:r=np.radians(an+(90 if w_<h_ else 0));auta+=[round(float(s.u0+cx*R),2),round(float(s.w0+cy*R),2),round(float(np.pi/2-r+(np.pi if rng.random()<.5 else 0)),3),int(rng.integers(1e5,9e5))]
    print('aut',len(auta)//4,'čar',float((cary>.3).mean()))
    s.base=o.copy()
    # k okrajům, kde sousedí deska ze snímku, malba plynule přechází do snímku; u desky za Aviatickou (u 541) ne, ta je malovaná taky
    F=np.clip((s.u-E[0])/8,0,1)*np.clip((s.w-E[2])/8,0,1)*np.clip((np.where(s.u>=404,-516,-470)-s.w)/8,0,1);cary*=F
    ro=lambda m,k=2.2:cv2.GaussianBlur(m,(0,0),k)*F
    s.put(grass,ro(np.maximum(G,pod*(1-RD)*(1-LOT))));s.put(pav,ro(CH*(1-np.clip(RD+LOT,0,1)),1.5));s.put(lot,ro(LOT*(1-RD),1.5));s.put(road,ro(RD,1.5))
    s.base=s.base*(1-.9*cary[...,None])+np.array((226,229,228),np.float32)*(.9*cary[...,None])
    s.save('jih',84);json.dump({'auta':auta,'stromy':[]},open(OUT+'jih.json','w'),separators=(',',':'))
if __name__=='__main__':jih()
