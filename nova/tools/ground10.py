# Malovaná zem: 'jih' je okolí jižně od Terminálu 1 (příjezd od Aviatické, parkoviště, nájezd na estakádu, stání autobusů), 'cargo' nákladní zóna (Menzies, Skyport a jejich ulice a dvory), 'hangar' plocha před Hangárem F, 'hf' jeho okolí (hasičská stanice, ulice, sklad techniky na betonu), 'sa' pás severně od plochy u prstu A (jen ostřejší snímek).
# Hrany zeleně, vozovek, chodníků a parkovišť z OpenStreetMap (ODbL). Čáry na vozovce jsou přenesené z Ortofota ČR (© ČÚZK, CC BY 4.0): bere se z něj jen to, co je úzké a světlé.
# Vyfocená auta, autobusy a stíny jsou pryč: vozovky, parkoviště, stání autobusů a tráva jsou namalované, beton plochy zůstává snímek.
# Která stání jsou obsazená, se čte ze snímku. Výstup: public/nova/t/<jméno>.webp a <jméno>.json (auta). Spuštění: python3 ground10.py [jih] [cargo]
from ground2 import *
import json,math
ZEL=lambda t:t.get('landuse') in('grass','village_green','forest','flowerbed') or t.get('natural') in('grassland','scrub','wood') or t.get('leisure') in('garden','park')
RAMP=[(-409,379),(-420,379.6),(-430,381),(-440,382.3),(-450,383.6),(-460,385.1),(-470,386.7),(-480,388.3),(-490,390.3),(-500,392.8),(-511,396)]
def mist(u0,w0,x0,x1,z0,z1,f=-59.6):   # obdélník v osách haly → body ve scéně
    c,q=math.cos(math.radians(f)),math.sin(math.radians(f));return[(u0+x*c-z*q,w0+x*q+z*c) for x,z in((x0,z0),(x1,z0),(x1,z1),(x0,z1))]
ME,SK=(379.5,-909.1),(514.5,-1152.7)
DESKY={'jih':dict(E=[296,541,-756,-470],R=.125,V='ref/jih.npy',VU=290,VW=-765,osm='ref/osm_vy.json',seed=211,vedle=('sever.webp',[-120,560,-700,-420]),
  # co v mapě chybí, obkreslené ze snímku: parkoviště u příjezdu a stání autobusů za plotem, trávník vedle parkoviště
  lot=[[(463,-612),(470,-617),(490,-617),(498,-612),(503,-600),(505,-560),(506,-540),(509,-516),(457,-516),(457,-542),(462,-545),(465,-575),(462,-600)],[(358.3,-685.5),(387.8,-674),(394.4,-670.8),(385.3,-651),(381.2,-642.9),(384.5,-631.4),(364.9,-582.2),(350.1,-544.5),(330,-526),(300,-522),(296,-522),(296,-549.4),(333.7,-615),(360.8,-667.5)]],
  zel=[[(430,-608),(458,-612),(462,-600),(465,-575),(460,-548),(430,-548),(428,-580)],[(404,-549),(461,-549),(457,-542),(457,-516),(404,-516)],[(487,-602),(498,-602),(498,-582),(487,-582)]],
  okraj=lambda s,E:np.clip((s.u-E[0])/8,0,1)*np.clip((np.where(s.u>=404,-516,-470)-s.w)/8,0,1),najezd=True),   # na severu navazuje malovaná deska cargo, tam se do snímku nepřechází
 'cargo':dict(E=[300,760,-1336,-756],R=.2,V='ref/cargo.npy',VU=294,VW=-1356,osm='ref/osm_cargo.json',seed=223,vedle=('kolem.webp',[-900,1300,-1150,650]),
  # dvory u ramp: Menzies k ulici, Skyport k ulici a na západě
  lot=[mist(*ME,-5,176,73.5,121),mist(*SK,31,200,80.4,119),mist(*SK,0,31,60.7,100)],zel=[],
  okraj=lambda s,E:np.clip((s.u-E[0])/8,0,1)*np.clip((E[1]-s.u)/8,0,1)*np.clip((s.w-E[2])/8,0,1),najezd=False),   # na jihu navazují malované desky jih a vychod
 'hangar':dict(E=[976,1100,-700,-462],R=.125,V='ref/hangar.npy',VU=846,VW=-726,osm=None,seed=239,vedle=('kolem.webp',[-900,1300,-1150,650]),
  # plocha mezi Hangárem F, lakovnou a pojezdovou dráhou: beton stání a tmavý asfalt kolem, obojí obkreslené ze snímku; barvy se berou ze snímku
  beton=[[(997,-681),(1082,-681),(1082,-561),(1025,-561),(1025,-555),(997,-555)]],lot=[[(976,-700),(997,-700),(997,-555),(1042,-555),(1042,-513),(1082,-513),(1082,-468),(976,-468)]],zel=[],ze_snimku=True,bez_car=[[(1040,-512),(1082,-512),(1082,-468),(1040,-468)],[(1018,-553),(1042,-553),(1042,-512),(1018,-512)]],   # technika a vrtulník u lakovny nejsou čáry
  
  ciste=[[(1082,-700),(1100,-700),(1100,-468),(1082,-468)],[(997,-700),(1082,-700),(1082,-681),(997,-681)]],K=lambda s,E:np.clip(np.minimum(np.minimum(s.u-E[0],E[1]-s.u),np.minimum(s.w-E[2],E[3]-s.w))/14,0,1),
  okraj=lambda s,E:np.ones_like(s.u),najezd=False),   # kolem leží deska hf ze stejného snímku, do snímku se nepřechází
 'hf':dict(E=[760,1230,-836,-320],R=.25,V='ref/hf.npy',VU=754,VW=-840,osm='ref/osm_hf.json',seed=251,vedle=('kolem.webp',[-900,1300,-1150,650]),zel_max=6000,   # velké louky mezi pojezdovými drahami zůstávají snímek, jinak by na kraji desky byl v trávě schod
  # dvůr hasičské stanice a pruh mezi Hangárem F a trávníkem: obkreslené ze snímku; trávník se stromy u jižní stěny hangáru (pod korunami odhad)
  lot=[[(858,-437),(934,-437),(934,-432),(977,-432),(977,-411),(964.5,-389.5),(1000,-368),(1000,-361),(961,-361),(961,-354),(858,-354)],[(856,-466),(925,-466),(925,-460.5),(971,-460.5),(971,-456),(985,-452),(985,-446.5),(856,-446.5)]],zel=[[(862,-463.5),(906,-463.5),(906,-456.5),(862,-456.5)]],
  ciste=[[(1100,-702),(1228,-702),(1228,-680),(1168,-572),(1100,-572)]],
  bez_car=[[(921,-433),(934,-433),(934,-354),(921,-354)],[(934,-433),(978,-433),(978,-425.5),(934,-425.5)],[(930,-368),(1001,-368),(1001,-353),(930,-353)],[(940,-390),(1001,-390),(1001,-378),(940,-378)],[(906,-466),(986,-466),(986,-455),(906,-455)],[(921,-450.5),(986,-450.5),(986,-446),(921,-446)]],   # hasičská auta a kontejnery nejsou čáry ani auta k zaparkování   # sklad zábran, vozíků a materiálu na starém betonu
  K=lambda s,E:np.clip(np.minimum(np.where(s.w>-756,s.u-852,np.where(s.u<852,np.minimum(s.u-760,-756-s.w),np.hypot(s.u-852,s.w+756))),np.hypot(np.maximum(np.maximum(976-s.u,s.u-1100),0),np.maximum(np.maximum(-700-s.w,s.w+462),0)))/14,0,1),
  okraj=lambda s,E:np.clip((E[1]-s.u)/8,0,1)*np.clip((s.w-E[2])/8,0,1)*np.clip((E[3]-s.w)/8,0,1),najezd=False),
 # pás pojezdových drah a trávy severně od plochy u prstu A: nic se nemaluje, jen snímek 12,5 cm místo 75 cm v desce okolí
 'sa':dict(E=[-120,300,-1000,-700],R=.3,V='ref/sa.npy',VU=-126,VW=-1010,osm=None,seed=257,vedle=('kolem.webp',[-900,1300,-1150,650]),lot=[],zel=[],bez_json=True,okraj=lambda s,E:np.ones_like(s.u),najezd=False)}
plocha=lambda p:abs(sum(p[i][0]*p[i+1][1]-p[i+1][0]*p[i][1] for i in range(len(p)-1)))/2
def deska(jm):
    C=DESKY[jm];E,R=C['E'],C['R'];OSM=json.load(open(C['osm'])) if C['osm'] else {'cesty':[]};V=np.load(C['V'],mmap_mode='r');VU,VW=C['VU'],C['VW']
    s=Sheet(*E,R,C['seed']);rng=np.random.default_rng(47);i0,j0=int((E[2]-VW)*8),int((E[0]-VU)*8);o=np.array(V[i0:i0+int((E[3]-E[2])*8),j0:j0+int((E[1]-E[0])*8)]).astype(np.float32);o=cv2.resize(o,(s.W,s.H),interpolation=cv2.INTER_AREA);print(o.shape,s.H,s.W);px=lambda m:max(3,int(round(m/R))|1)
    # barvy snímku srovnané se sousední deskou ze snímku, aby na hraně nebyl šev
    f,(a0,a1,b0,b1)=C['vedle'];sev=np.array(Image.open(OUT+f).convert('RGB'))[:,:,::-1].astype(np.float32);Hs,Ws=sev.shape[:2];w0=max(E[2],b0);w1=min(E[3],b1);r0,r1=int(round((w0-E[2])/R)),int(round((w1-E[2])/R));ref=cv2.resize(sev[int((w0-b0)/(b1-b0)*Hs):int((w1-b0)/(b1-b0)*Hs),int((E[0]-a0)/(a1-a0)*Ws):int((E[1]-a0)/(a1-a0)*Ws)],(s.W,r1-r0),interpolation=cv2.INTER_AREA);me=o[r0:r1]
    for c in range(3):
        a1_,a9=np.percentile(me[...,c],(10,90));b1_,b9=np.percentile(ref[...,c],(10,90));k=(b9-b1_)/(a9-a1_);o[...,c]=o[...,c]*k+b1_-k*a1_;print('kanál',c,round(float(k),3),round(float(b1_-k*a1_),1))
    vnitr=lambda p:any(E[0]-20<u<E[1]+20 and E[2]-20<w<E[3]+20 for u,w in p)
    def pas(p,wd,soft=0):
        m=np.zeros((s.H,s.W),np.uint8);q=np.array([((u-s.u0)/R*16,(w-s.w0)/R*16) for u,w in p],np.int32);cv2.polylines(m,[q],False,255,max(1,int(round(wd/R))),cv2.LINE_AA,4);return m.astype(np.float32)/255
    G=np.zeros((s.H,s.W),np.float32);CH=G.copy();LOT=G.copy();RD=G.copy();APR=G.copy()
    for t,p in OSM['cesty']:
        if len(p)<2 or not vnitr(p):continue
        uz=len(p)>3 and p[0]==p[-1];h=t.get('highway')
        if ZEL(t) and uz:
            if plocha(p)<C.get('zel_max',1e9):G=np.maximum(G,s.poly_mask(p))
        elif t.get('amenity')=='parking' and uz:LOT=np.maximum(LOT,s.poly_mask(p))
        elif t.get('aeroway')=='apron' and uz:APR=np.maximum(APR,s.poly_mask(p))
        elif h in('footway','path','pedestrian') and not t.get('bridge'):
            CH=np.maximum(CH,s.poly_mask(p) if uz and t.get('area')=='yes' else pas(p,2.4))
        elif h in('secondary','secondary_link','tertiary','residential','unclassified','service') and not t.get('bridge') and t.get('layer','0') in('0','-1'):
            n=int(t.get('lanes',0) or 0);wd=n*3.5+.8 if n else (4.2 if t.get('oneway')=='yes' else 5.8) if h=='service' else 7;RD=np.maximum(RD,pas(p,wd))
    BET=np.zeros_like(G)
    for p in C.get('beton',[]):BET=np.maximum(BET,s.poly_mask(p))
    for p in C['lot']:LOT=np.maximum(LOT,s.poly_mask(p))
    for p in C['zel']:G=np.maximum(G,s.poly_mask(p));LOT*=1-s.poly_mask(p)
    RD*=1-APR;CH*=1-APR;G*=1-APR   # beton plochy zůstává snímek
    pod=pas([(u,w) for w,u in RAMP],9.5) if C['najezd'] else G*0          # násep pod nájezdem na estakádu: na snímku je tu vozovka, kterou model kreslí nahoře
    # barvy ze snímku: tráva ze slunce, asfalt z vozovky
    sv=o.mean(2);stred=lambda m:np.median(o[(m>.9)&(sv>np.percentile(sv[m>.9],35))&(sv<np.percentile(sv[m>.9],75))],0)   # barva plochy bez stínů a bez bílých letadel
    K=C['K'](s,E) if 'K' in C else np.clip(((s.w-E[2]) if jm=='jih' else (E[3]-s.w))/14,0,1)   # u hrany společné se sousední malovanou deskou velké skvrny utichnou, jinak je na trávě vidět šev
    grass=np.array((79,114,107),np.float32)[None,None]*(1+K*(.05*s.n1+.045*s.n2)+.05*s.n3+.03*s.g)[...,None];asfalt=lambda c:np.array(c,np.float32)[None,None]*(1+K*(.022*s.n1+.02*s.n2)+.018*s.n3+.02*s.g)[...,None];road=asfalt((110,112,113));lot=asfalt(tuple(stred(LOT)) if C.get('ze_snimku') else (124,128,131));pav=s.concrete((160,168,175),.8,1.)   # stejné barvy jako za Aviatickou
    bet=s.concrete(tuple(stred(BET)),.7,7.5) if BET.max()>0 else road
    # čáry: úzké světlé prvky snímku na vozovkách a parkovištích
    L=cv2.GaussianBlur(sv,(0,0),.075/R);th=L-cv2.morphologyEx(L,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(px(1.1),px(1.1))));jas=L-cv2.medianBlur(L.astype(np.uint8),px(3.9)).astype(np.float32)
    bile=cv2.morphologyEx((sv>200).astype(np.uint8),cv2.MORPH_OPEN,np.ones((px(1.1),px(1.1)),np.uint8));n,lab,st,_=cv2.connectedComponentsWithStats(bile,8);vel=st[:,4]*R*R>7;vel[0]=False;voz=vel&(st[:,4]*R*R<600);voz=voz[lab];bile=cv2.dilate(vel[lab].astype(np.uint8),np.ones((px(2.4),px(2.4)),np.uint8))   # střechy autobusů a dodávek
    cary=np.clip((th-14)/16,0,1)*np.clip((jas-10)/14,0,1)*np.clip(np.maximum(np.maximum(RD,LOT),BET)*1.2-.1,0,1);n,lab,st,_=cv2.connectedComponentsWithStats((cary>.35).astype(np.uint8),8);mal=st[:,4]*R*R<.22;kr=np.maximum(st[:,2],st[:,3])*R<1.2;cary[(mal|kr)[lab]]=0;cary*=1-bile   # drobky a krátké útržky pryč
    for p in C.get('bez_car',[]):cary*=1-s.poly_mask(p)
    NE=np.zeros_like(G)
    for p in C.get('bez_car',[]):NE=np.maximum(NE,s.poly_mask(p))
    # auta na parkovištích: skvrny jiné barvy než asfalt, velké jako auto
    auta=[];d=np.abs(o-cv2.medianBlur(o.astype(np.uint8),px(5.1)).astype(np.float32)).max(2);b=((d>24)&(LOT>.9)).astype(np.uint8);b=cv2.morphologyEx(cv2.morphologyEx(b,cv2.MORPH_CLOSE,np.ones((px(1.1),px(1.1)),np.uint8)),cv2.MORPH_OPEN,np.ones((px(.9),px(.9)),np.uint8));n,lab,st,ce=cv2.connectedComponentsWithStats(b,8)
    for i in range(1,n):
        a=st[i,4]*R*R
        if not 4<a<16:continue
        (cx,cy),(w_,h_),an=cv2.minAreaRect(np.argwhere(lab==i)[:,::-1].astype(np.float32));l,k=max(w_,h_)*R,min(w_,h_)*R
        if 3<l<6.2 and 1.3<k<2.8 and NE[int(cy),int(cx)]<.5:r=np.radians(an+(90 if w_<h_ else 0));auta+=[round(float(s.u0+cx*R),2),round(float(s.w0+cy*R),2),round(float(np.pi/2-r+(np.pi if rng.random()<.5 else 0)),3),int(rng.integers(1e5,9e5))]
    print('aut',len(auta)//4,'čar',float((cary>.3).mean()))
    s.base=o.copy()
    # k okrajům, kde sousedí deska ze snímku, malba plynule přechází do snímku; u desky za Aviatickou (u 541) ne, ta je malovaná taky
    F=C['okraj'](s,E);cary*=F
    ro=lambda m,k=.28:cv2.GaussianBlur(m,(0,0),k/R)*F
    s.put(grass,ro(np.maximum(G,pod*(1-RD)*(1-LOT))));s.put(pav,ro(CH*(1-np.clip(RD+LOT,0,1)),.19));s.put(lot,ro(LOT*(1-RD),.19));s.put(bet,ro(BET,.19));s.put(road,ro(RD,.19))
    # velké bílé věci, které zbyly ve snímku mimo malbu (konce letadel, dodávky), se zatřou okolím
    mal_=np.clip(np.maximum(np.maximum(np.maximum(G,RD),LOT),np.maximum(CH,BET)),0,1)*F;zb=voz&(mal_<.5)   # střechy hal se nezatírají, ty zakryje model
    if zb.any():
        k=.25 if R<.2 else .5;z=cv2.resize(cv2.inpaint(cv2.resize(np.clip(s.base,0,255).astype(np.uint8),None,fx=k,fy=k,interpolation=cv2.INTER_AREA),cv2.resize(cv2.dilate(zb.astype(np.uint8),np.ones((px(1.5),px(1.5)),np.uint8)),None,fx=k,fy=k,interpolation=cv2.INTER_NEAREST),5,cv2.INPAINT_TELEA),(s.W,s.H),interpolation=cv2.INTER_CUBIC).astype(np.float32)*(1+.02*s.g+.02*s.n3)[...,None];s.put(z,cv2.GaussianBlur(cv2.dilate(zb.astype(np.uint8),np.ones((px(1.5),px(1.5)),np.uint8)).astype(np.float32),(0,0),.3/R))
    for p in C.get('ciste',[]):   # sklad na betonu: barva betonu se vezme z čistých míst uvnitř a rozlije přes věci a stíny
        m=s.poly_mask(p);med=np.median(o[m>.9],0);cist=((np.abs(o-med).max(2)<16)&(m>.5)).astype(np.float32);sg=9/R;bg=cv2.GaussianBlur(o*cist[...,None],(0,0),sg)/np.maximum(cv2.GaussianBlur(cist,(0,0),sg),1e-3)[...,None]
        s.put(bg*(1+.02*s.g+.02*s.n3)[...,None],cv2.GaussianBlur(m,(0,0),.5/R)*F)
    s.base=s.base*(1-.9*cary[...,None])+np.array((226,229,228),np.float32)*(.9*cary[...,None])
    s.save(jm,84)
    if not C.get('ze_snimku') and not C.get('bez_json'):json.dump({'auta':auta,'stromy':[]},open(OUT+jm+'.json','w'),separators=(',',':'))   # na ploše před hangárem by to byla technika, ne auta
if __name__=='__main__':
    import sys
    for jm in sys.argv[1:] or DESKY:deska(jm)
