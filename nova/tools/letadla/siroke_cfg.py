import re
import numpy as np
# Nastavení jednotlivých širokotrupých typů pro siroke.py. Rozměry v komentářích jsou z příruček výrobce.
M7='b787/Models/'
def b787(d,HH,**k):
    return dict(ac=[M7+f'787-{d}.ac',M7+'GEnx.ac'],xml=[M7+f'787-{d}-GEnx.xml',M7+'animation-common.xml',M7+'GEnx.xml'],tex=['b787/Models'],texf={'787-8.png':'787-10.png','787-9.png':'787-10.png'},vel={'787-9.png':2000,'landing-gears.png':620,'GEnx.png':760,'wings.png':300,'787-10.png':2000},
     vyn=r'^(lh|rh)fans$|^(lh|rh)fan$|^wing$|^(lh|rh)cacdef|cargodoor-in|^tlight|^lights|kflap$',bok=(-15,10),HH=HH,detail='si-787',zdvih=.55,motory=[(-9.413,-1.127),(9.413,-1.127)],kolaH=r'^(Left|Right)Wheel',kolaN=r'^NoseWheel',kridlo=r'^[lr](wing|chrome)',svdx=3.2,
     role=dict(trup=r'^fuselage$|^bodyfairing$',dvere=r'cargodoor$|^antennae|^fuselage\.|nosedoor$|gearibdoor$|^cac|pitot|wifi',kyl=r'^(fin|rudder)$',gondola=r'^no[12]enge$|^(lh|rh)reverser$',chrom=r'chrome|slat_|lead2|^front$',okno=r'^windows-dim',sklo=r'^Window$|^lltcover',vetrak=r'^eng[12]fan',kov=r'cone$|enginecore|ring$|reversergrid'),**k)
VAR={'788':b787('8',16.92),'789':b787('9',17.02),'78X':b787('10',17.02)}   # Boeing D6-58333: 56,72 / 62,81 / 68,28 m, rozpětí 60,12, rozvor 22,78 / 25,83 / 28,88, rozchod 9,80

def obe(d,a,b,e,f,g):return lambda z:z-d*np.clip((b-z)/(b-a),0,1)+e*np.clip((z-f)/(g-f),0,1)   # totéž i na zádi: +e mezi f a g
def vpred(d,a,b):return lambda z:z-d*np.clip((b-z)/(b-a),0,1)   # příď posunutá o d metrů dopředu, natáhne se hladký válec mezi a a b
def kyl_vys(y0,dy,z0):                           # předloha má špatně vysoký kýl: letadlo by v typové výšce stálo moc vysoko nebo nízko (poznalo se podle světlosti motorů)
    def f(D):
        y1=max(q['hi'][1] for q in D.values());k=(y1+dy-y0)/(y1-y0)
        for q in D.values():
            P=q['P'];m=(P[...,1]>y0)&(P[...,2]>z0)&(abs(P[...,0])<1.3)
            if m.any():P[...,1]=np.where(m,y0+(P[...,1]-y0)*k,P[...,1]);q['lo'],q['hi']=P.reshape(-1,3).min(0),P.reshape(-1,3).max(0)
    return f
def sani330(D):                                  # vnitřek sání má v předloze obrácené plochy
    for n in D:
        if n.startswith('intake'):
            q=D[n];P=q['P'];x=-9.31 if P[...,0].mean()<0 else 9.31;C=P.mean(1);f=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);rx,ry=C[:,0]-x,C[:,1]+2.52;m=(f[:,0]*rx+f[:,1]*ry>0)&(np.hypot(rx,ry)<1.2);P[m]=P[m][:,::-1];q['U'][m]=q['U'][m][:,::-1];q['N'][m]=-q['N'][m][:,::-1]
M3='a330/Models/'
def a330(d,L,HH,**k):
    return dict(ac=[M3+f'a330-{d}-main.ac',M3+'trent772b-60.ac'],xml=[M3+f'a33{d[0]}-animations.xml',M3+'trent772b-60.xml'],tex=['a330/Models'],texf={'323_blank.png':'livery_blank.png','223_blank.png':'livery_blank.png','223_blank.png':'livery_blank.png','343_blank.png':'livery_blank.png'},
     vel={'wings_main.png':1400,'landing-gears.png':540,'323_blank.png':256,'223_blank.png':128,'343_blank.png':300,'wings_tail.png':600,'rr_fan.png':380,'pw_inside.png':200,'pw_extra.png':320,'ge_extra.png':320,'windshield.png':100},
     doplnky=(sani330,kyl_vys(3.35,.85,15)),vyn=r'^sphere|^land-light|noseradio|^MRTT|boom',bok=(-15,16),HH=HH,Lc=L,detail='si-330',zdvih=.45,motory=[(-9.31,-2.47),(9.31,-2.47)],kolaH=r'^(Left|Right)Wheel',kolaN=r'^NoseWheel',kridlo=r'^winglet|^cylinder',svdx=1.5,oknaz=[-18.5,26],oknay=[.55,1.05],
     prop={r'float\[(13|6|7|14)\]':('a',25),r'spoiler-[lr]\d/final':('b',50),r'float\[[45]\]':('e',25),r'float\[8\]':('r',28),r'float\[11\]':('s',1.),r'float\[1\]':'t',r'float\[[23]\]':('v',1.)},
     role=dict(trup=r'^fuselage\'*\|[23]23|^bellyfairing|\|nosecone$',dvere=r'GearDoor',kyl=r'^(vstab|rudder)',gondola=r'^rr\.nacelle|^rr\.reverser\.[ud][lr]\d\||^intake',konec=r'^winglet',sklo=r'windshield_pane',vetrak=r'^fan[01]|^fan\.cone',kov=r'^rr\.exhaust'),**k)
VAR.update({'332':a330('200',58.82,17.39,zf=vpred(.46,-13,-5)),'333':a330('300',63.66,16.79,zf=vpred(.61,-15,-5))})   # Airbus A330 AC: rozpětí 60,30, rozvor 22,18 / 25,38, rozchod 10,68
M5='a350/Models/'
def a350(L,HH,**k):
    return dict(ac=[M5+'A350XWB-900.ac'],xml=[M5+'A350XWB-900.xml'],tex=['a350/Models'],texf={'a350xwb.png':'Liveries/FWW-YB.png'},dz=33.,vel={'wings.png':1450,'landinggear.png':560,'a350xwb.png':520},
     vyn=r'^Cube\.0(07|09|13)$|wiper|^wing\.text|\.lamp$|^lamps|^Cube(\.00[123])?$|^fan2_',bok=(-22,12),HH=HH,Lc=L,detail='si-350',bezvnitrku=(.72,),cerna=(.926,.075),doplnky=(kyl_vys(4.7,-.36,15),),zdvih=.65,motory=[(-10.372,-1.437),(10.372,-1.437)],kolaH=r'^tyres\.',kolaN=r'^tyres$',kridlo=r'^winglet|^wing\.',svdx=3.2,oknomez=(3.2,1.1),oknoven=.03,
     prop={r'float\[3\]':('b',.85),r'float\[0\]':'cn',r'float\[8\]':'cn',r'float\[5\]':'wn',r'float\[(9|10|1|2)\]':'cm',r'float\[[67]\]':'w'},
     role=dict(trup=r'^Fuselage(\.003)?\||^Cube\.005',dvere=r'^doors|^Cube\.(014|006|011)|^sensors|^lgdoor|main\.door\.3',tmave=r'^Fuselage\.000',kyl=r'^rudder',gondola=r'^Nacelle|^eng\.reverser',konec=r'^winglet',okno=r'^cabin\.windows',sklo=r'^Windshield',vetrak=r'^(fan|cone)_eng',chrom=r'^lamp_chrome',kov=r'^engine_chrome'),**k)
VAR.update({'359':a350(66.80,17.05),'35K':a350(73.79,17.08,zf=obe(3.68,-22,-6,3.10,6,17))})   # Airbus A350 AC: rozpětí 64,75, rozvor 28,66, rozchod 10,60; -1000: 73,79 m, rozvor 32,48, rozchod 10,73, výška 17,08
M8='a380/Models/'
VAR['388']=dict(ac=[M8+'a380.ac',M8+'trent900.ac'],xml=[M8+'A380.xml',M8+'trent900.xml'],tex=['a380/Models'],texf={'F-WWDD.png':'Liveries/blank.png'},dz=42.,vel={'wing.png':1420,'landing-gears.png':540,'tail.png':520,'extra.png':420,'rr_fan.png':128,'F-WWDD.png':200},
     vyn=r'^static_disc|^extras|^poly|^shadow|^Box01',bok=(-20,8),HH=24.09,Lc=72.72,detail='si-380',zdvih=.55,motory=[(-14.87,3.1),(14.87,3.1),(-25.43,4.1),(25.43,4.1)],kolaH=r'^(Left|Right)Wheel',kolaN=r'^NoseWheel',kridlo=r'^tip[LR]|^wingseg',svdx=2.,oknaz=[-28,30],oknay=[5.9,9.3],jadro=.7,
     prop={r'float\[(9|10|11|12|13|34)\]':('a',1.),r'float\[1[4567]\]':('e',1.),r'float\[(1[89]|2\d|3[0123])\]':('b',.87),r'rudder-pos-rad':('r',.45),r'leading-edge-slat-pos-deg':('s',20),r'leading-edge-flap-pos-deg':('s',30),r'flap-pos-deg':('f',30),r'float\[[1234]\]':'cm',r'float\[0\]':'cn'},
     role=dict(trup=r'^fuselage_|^bodyfairing',dvere=r'^gear_cover|^nosegrdoor',kyl=r'^(vstab|lowerrudder|upperrudder)',gondola=r'^(cowl|fancowl|reverse)',konec=r'^winglet',sklo=r'^windscreen',vetrak=r'^(fan\.|FanRoot|nosecone)',chrom=r'^slat0\db|^slot|^rim',kov=r'^(Nozzle|Object01|Stage|Turbine|CompH)'))   # Airbus A380 AC: 72,72 m, rozpětí 79,75, výška 24,09, rozvor 31,88
def skla777(D):                                   # předloha má sklo kabiny v interiéru pilotů, který se nepřebírá: otvor v přídi se vyplní pásem skla, rámy oken zůstávají z trupu
    P=D['Fuselage']['P'];z0=P[:,:,2].min();C=P.mean(1);K=np.round(P[(C[:,2]-z0<6)&(C[:,1]>.2)],2);E={}
    for t in K:
        t=[tuple(x) for x in t]
        for a,b in((0,1),(1,2),(2,0)):
            if t[a]!=t[b]:E[(t[a],t[b])]=1
    H={p for e in E if (e[1],e[0]) not in E for p in e if .36<p[1]<1.1 and p[2]-z0<2.4};H=np.array([p for p in H if abs(p[0])<1.82]);r=H[abs(H[:,0])<1.82]
    d=r[(r[:,1]<.60)];n=r[r[:,1]>.96];d,n=[q[np.argsort(q[:,0])] for q in(d,n)]
    def krok(q,m):l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]/1.;l/=l[-1];return np.stack([np.interp(np.linspace(0,1,m),l,q[:,i]) for i in range(3)],1)
    d,n=krok(d,49),krok(n,49);T=[]
    for i in range(48):T+=[[d[i],n[i+1],n[i]],[d[i],d[i+1],n[i+1]]]
    T=np.array(T);f=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);f/=np.linalg.norm(f,axis=1,keepdims=True)
    if (f[:,2]>0).mean()>.5:T=T[:,::-1];f=-f
    D['sklokabiny']=dict(P=T,N=np.repeat(f[:,None],3,1),U=np.zeros((len(T),3,2)),lo=T.reshape(-1,3).min(0),hi=T.reshape(-1,3).max(0),t='',C=np.ones((len(T),3)),mat=['']*len(T),jm='sklokabiny',rodic=None)
M7='b777/777-VMD/Models/'
def b777(d,f,x,L,HH,**k):
    Z=M7+f'Liveries-{d}/'
    return dict(ac=[Z+f],xml=[M7+x],tex=[Z[:-1]],texf={'AFR1.png':'AFR1blanc.png','AFR4.png':'AFR4blanc.png','AFR5.png':'AFR5blanc.png','AFR3.png':'AFR3.png','AFR8.png':'AFR8.png'},vel={'AFR6.png':1250,'AFR9.png':640,'AFR2.png':560,'AFR7.png':420,'AFR5.png':360,'AFR8.png':420,'AFR3.png':200,'AFR1.png':200,'AFR4.png':64,'AFR1rac.png':64},
     vyn=r'^entry\d[lr](A|PE?|C2?|G)$|flare|^sortie|^verre|^whitefl|^(mur|repos|cloison|galley|placar|cage\d|clapet|cafet|coca|fanta|sprite|bouteille|bar|siege|plaf|planch|rideau|wc|coffre|cargo|Valve|HeliRat|TrapRat|taxi|CTRLND|Wheelwell|Inlets|entry(9|10)r|Fuselage\.00[356]|window mix|wiper\.|redlight|rlight|LHEngChrome1|.*lumiere|spot|table|ecran|porte|lit|cabine|escalier|trolley|chariot|toil|lavabo)|flash$|nav$',bok=(-16,14),HH=HH,Lc=L,detail='si-777',bezvnitrku=(.93,.88),plast=r'^Fuselage$|raccord',dvven=.972,doplnky=(skla777,),skloven=-.004,zdvih=.45,motory=[(-9.894,-2.89),(9.894,-2.89)],kolaH=r'^[LR]Hwheel',kolaN=r'^FrtWheel',kridlo=r'^Wings[a-h][lr]$',svdx=1.4,
     prop={r'float\[(0|3)\]':'cn',r'float\[[12]\]':'cm',r'float\[4[78]\]':'w',r'float\[49\]':'wn',r'float\[(6|76)\]':('v',1.),r'float\[(50|51|60|61)\]':('b',50),r'aileron/final':('a',22),r'elevator/final':('e',25),r'rudder/final':('r',27),r'stabilizer|maingear-steering|float\[5[3-7]\]|float\[1\d\]':None},
     role=dict(trup=r'^Fuselage(\.00[23])?$|^Fuselageraccord',dvere=r'^Apu[DG]|^entry\d[lr](\.001)?$|^[LR][FR]door|main\.geardoor|^Fuselage\.00[458]|^queu',kyl=r'^(Tail|L?Rudder)$',gondola=r'^moteur|^Reversers\d(\.00[12])?$',okno=r'^glassehublot',sklo=r'^sklokabiny',vetrak=r'^[LR]fan',chrom=r'^LHEngChrome$'),**k)
VAR.update({'77W':b777('300ER','777-300.ac','777-300ER-v2.xml',73.86,18.5,zf=obe(-.40,-16,-6,-.49,12,26)),'772':b777('200ER','777-200.ac','777-200ER-v2.xml',63.73,18.5,zf=obe(-.35,-13,-4,-.37,12,22))})   # Boeing D6-58329: rozpětí 64,80 a 60,93, rozvor 31,22 a 25,88, rozchod 10,97

def mezi(X,Y):return lambda v:np.sign(v)*np.interp(abs(v),X,Y) if X[0]==0 else np.interp(v,X,Y)
# 767: předloha má úzký rozchod a kratší rozpětí, proto se posouvá po úsecích (kolem kol a gondol beze změny měřítka); příďová noha je o metr moc vpředu, posune se celá
X7=mezi([0,2.55,3.35,5.1,6.4,9.25,23.155],[0,2.55,3.77,5.52,6.53,9.38,23.785]);Z7=mezi([-27.046,-23.1,-22.1,-.3,2.55,28.468],[-27.47,-23.524,-22.524,-.732,2.118,27.47])
ZIVE=r'^(left_gear2?|right_gear2?|nose_gear|VRudder|[LR]Helev|aileron_(int|ext)_[LR]|flap[lr]|[LR]gomoWing(Int|\db)|flap_ext_[LR]|speedbrake[lr]|speedbrake_[LR]E|[LR]Fflapwing\d|fan[lr]|reverser|GD[LR])\.\d+$'
J7=lambda n:re.sub(r'\.\d+$','',n) if re.search(ZIVE,n) else n
G7=lambda k,n,f=.45:('translate',n,f'gear/gear[{k}]/compression-norm',{},dict(x=0,y=0,z=1),[(0,0),(1,f)],1.,0.)
M6='b767b/Models/'
def noha767(D):
    for n in list(D):
        if re.search(r'barNG|oseGear|^GDR',n):
            q=D[n]
            if re.search(r'^LdoorNoseGear|^GDR',n):D[n.replace('GDR','krytN').replace('LdoorNoseGear','krytL')]=dict(q,jm='kryt',rodic=None)   # původní šachta zůstane zavřená
            P=q['P']=q['P']+[0,-.10 if re.search('door|GDR',n) else 0,.98];q['lo'],q['hi']=P.reshape(-1,3).min(0),P.reshape(-1,3).max(0)
def cista767(D):                                 # podvozek a vnitřek motoru mají v předloze souřadnice textur naplano: dostanou jen barvu
    for n,q in D.items():
        u=q['U']-np.floor(q['U'].min(1,keepdims=True)+1e-4)
        if (u.max((1,2))>1.05).mean()>.05 or 'Tire' in n or 'Whell' in n:q['t']='';q['C']=np.ones((len(q['P']),3))*((.045,)*3 if 'Tire' in n else (.60,.61,.62) if 'Whell' in n else (.70,.71,.72) if re.search('barNG|ixo|trimpiece',n) else (.30,.30,.31))
        else:b=u.max((1,2))>1.05;u[b]=np.clip(u[b].mean(1,keepdims=True)%1,.02,.98);q['U']=u
def b767(f,dalsi=(),**k):
    return dict(ac=[M6+f],xml=[M6+'767-300ER.xml'],tex=['b767b/Models'],texf={'DAL.png':'template.png'},vel={'Wings.png':1880,'DAL.png':200},jmena=J7,xf=X7,zf=Z7,zfo=lambda z:Z7(z)+(.98 if z<-20 else 0),kolauto=r'(trimWhell|WhellnoseGear)',sloty='Fflapwing',doplnky=(noha767,cista767)+dalsi,
     anim=[('rotate',['nose_gear'],'gear/gear[0]/steering',{'x-m':-22.6,'y-m':0,'z-m':-5.},dict(x=0,y=0,z=1),None,1.,0.),G7(0,['nose_gear']),G7(1,['left_gear2','right_gear2']),
      ('rotate',['GDL'],'gear/gear[0]/position-norm',{'x-m':-22.9,'y-m':-.56,'z-m':-3.95},dict(x=1,y=0,z=0),[(0,0),(.12,-88),(1,-88)],1.,0.),('rotate',['GDR'],'gear/gear[0]/position-norm',{'x-m':-22.9,'y-m':.55,'z-m':-3.95},dict(x=1,y=0,z=0),[(0,0),(.12,88),(1,88)],1.,0.)],
     vyn=r'^Orelinhas',bok=(-15,9),HH=15.85,Lc=54.94,detail='si-767',zdvih=.45,motory=[(-7.92,-4.43),(7.92,-4.43)],kolaH=r'^[LR][BF]trimTire',kolaN=r'^[LR]TirenoseGear',kridlo=r'^[LR]Wing',svdx=1.2,
     role=dict(trup=r'^Fuselage|^kryt[LN]|^Glass_Fuselage',dvere=r'^LdoorNoseGear|^GDR',kyl=r'^(VStab|VRudder)',gondola=r'^[LR]Capaturbofan[^|]*\|(DAL|template)',okno=r'^okna$',sklo=r'^Glass_Front',vetrak=r'^[LR](diskFan\.003|middlefan)',chrom=r'^[LR]Fflapwing|^[LR]fConeTurbofan',kov=r'^[LR]bConeTurbofan'),**k)
OKNA767=[-20.11,-19.55,-18.97,-18.40,-17.27,-16.67,-16.08,-15.53,-14.95,-14.40,-13.83,-13.27,-12.70,-12.09,-11.50,-10.95,-10.36,-9.58,-8.98,-7.84,-6.69,-6.13,-5.53,-4.95,-4.10,-2.96,-2.25,-1.66,-1.10,-.53,.04,.64,1.20,1.77,2.32,2.90,3.46,4.02,4.60,5.19,5.75,6.32,6.87,7.43,7.99,8.56,9.12,9.72,10.31,10.85,11.42,11.98,12.53,13.09,13.66]   # odečteno z malovaných oken čistého nátěru
def okna767(D):                                  # předloha má sklo jen v části řady a vedle malovaných oken: otvory se zaslepí a řada se vyrobí znovu na plášti
    P=np.concatenate([D[n]['P'] for n in D if re.search('^Fuselage|^Glass_Fuselage',n)]);P=P[abs(P[...,0]).mean(1)>1.6];T=[];w=np.linspace(0,2*np.pi,11)[:-1]+np.pi/10;tv=np.stack([.135*np.sign(np.cos(w))*abs(np.cos(w))**.7,.19*np.sign(np.sin(w))*abs(np.sin(w))**.7],1)
    for s in(-1,1):
        Q=P[np.sign(P[...,0]).mean(1)==s];z,y=Q[...,2],Q[...,1];e=(z[:,1]-z[:,0])*(y[:,2]-y[:,0])-(z[:,2]-z[:,0])*(y[:,1]-y[:,0]);e[abs(e)<1e-9]=1e-9
        def x(a,b):
            u=((a-z[:,0])*(y[:,2]-y[:,0])-(z[:,2]-z[:,0])*(b-y[:,0]))/e;v=((z[:,1]-z[:,0])*(b-y[:,0])-(a-z[:,0])*(y[:,1]-y[:,0]))/e;i=(u>-.01)&(v>-.01)&(u+v<1.01);h=Q[i,0,0]*(1-u[i]-v[i])+Q[i,1,0]*u[i]+Q[i,2,0]*v[i];return s*abs(h).max() if i.any() else s*2.45
        for c in OKNA767:
            b=[(x(c+p,-1.09+q),-1.09+q,c+p) for p,q in tv]
            for i in range(1,9):t=[b[0],b[i],b[i+1]];T.append(t if s<0 else t[::-1])
    T=np.array(T);n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);n/=np.linalg.norm(n,axis=1,keepdims=True);f=n[:,0]*T[:,:,0].mean(1)<0;T[f]=T[f][:,::-1];n[f]*=-1
    D['okna']=dict(P=T,N=np.repeat(n[:,None],3,1),U=np.zeros((len(T),3,2)),lo=T.reshape(-1,3).min(0),hi=T.reshape(-1,3).max(0),t='',C=np.ones((len(T),3)),mat=['']*len(T),jm='okna',rodic=None)
VAR.update({'763':b767('767-300.ac',(okna767,)),'76F':b767('767-300.ac',oknaz=[-20.1,14],oknay=[-1.3,-.9])})   # Boeing D6-58328: 54,94 m, rozpětí 47,57, rozvor 22,76, rozchod 9,30, výška 15,85; 76F = nákladní, bez oken

# ATR 72 a 42: turbovrtulová letadla. Hlavní noha má v předloze vlečené rameno, tady se zdvihne celá naráz.
def dratky(D,K=13.62):                                   # statické vybíječe za ocasem by prodloužily letadlo
    for n in D:
        q=D[n];m=q['P'][:,:,2].max(1)<K
        if not m.all():
            for k in('P','N','U','C'):q[k]=q[k][m]
            q['mat']=[a for a,b in zip(q['mat'],m) if b]
    for n in [n for n in D if not len(D[n]['P'])]:del D[n]
    for q in D.values():q['lo'],q['hi']=q['P'].reshape(-1,3).min(0),q['P'].reshape(-1,3).max(0)
def okna_atr(D):                                 # okna jsou v předloze zapuštěná o centimetr a půl, vyrovnají se s pláštěm a stěny výklenků zmizí
    from scipy.spatial import cKDTree
    q=D['fuselage'];P=q['P'].copy();V=P.reshape(-1,3);i=np.flatnonzero((V[:,1]>.55)&(V[:,1]<1.08)&(abs(V[:,0])>.95))
    for s in(-1,1):
        j=i[np.sign(V[i,0])==s];t=cKDTree(V[j,1:]);V[j,0]=s*np.array([abs(V[j[k],0]).max() for k in t.query_ball_point(V[j,1:],.02)])
    P=V.reshape(-1,3,3);b=(P[...,1]>.5).all(1)&(P[...,1]<1.12).all(1);n=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);l=np.linalg.norm(n,axis=1);m=~(b&((l<1e-4)|(abs(n[:,0])<.5*l)|(q['N'].mean(1)[:,0]*P.mean(1)[:,0]<0))|(q['N'].mean(1)[:,0]*P.mean(1)[:,0]<-.5)&(abs(P[...,0]).min(1)>1.1))   # i vnitřní obložení
    for k in('N','U','C'):q[k]=q[k][m]
    q['P']=P[m];q['mat']=[a for a,c in zip(q['mat'],m) if c]
    for k in('cargodr',):                       # nákladní dveře: normály podle pláště, ať se na nich neláme světlo
        C=D[k]['P'];y=np.clip(C[...,1]-.48,-2,2);N=np.stack([C[...,0]/1.43**2,y/1.32**2,0*y],-1);D[k]['N']=N/np.linalg.norm(N,axis=-1,keepdims=True)
MA='atr72b/Models/'
Z72=mezi([-12.837,-11.6,-10.8,-.6,.5,14.31],[-13.583,-12.283,-11.483,-1.753,-.653,13.583]);XA=mezi([0,1.43,1.58,2.32,2.6,4.05,13.484],[0,1.43,1.68,2.42,2.68,4.05,13.525])
def atr(**k):
    return dict(dict(ac=[MA+'ATR72-500.ac'],xml=[MA+'ATR72-500.xml'],tex=['atr72b/Models'],jmena=lambda n:n.rstrip("'"),zf=Z72,xf=XA,doplnky=(dratky,okna_atr),vel={'ATR-wings.png':1400,'ATR-gears.png':600,'ATR72-pax.png':300},dvys=2048,
     anim=[('translate',['lgear.wheels','lgear.axle','lgear.comp','rgear.wheels','rgear.axle','rgear.comp'],'noha/compression',{},dict(x=0,y=0,z=1),[(0,0),(1,.25)],1.,0.)],
     prop={r'gear\[0\]/compression':'cn',r'gear\[0\]/rollspeed':'wn',r'gear\[[12]\]/compression':None,r'^noha/compression':'cm',r'prop_pitch|wingflex|trim':None},
     vyn=r'^[lr]propblur|^tailsupport|^nav\d|^nose?gear$',bok=(-6,5),HH=7.65,Lc=27.166,detail='si-atr',zdvih=.25,trupR=1.43,motory=[(-4.05,1.46),(4.05,1.46)],gmin=0.,vrtule=(1.965,-4.86),kuzel=r'^nosecone',kolaH=r'^[lr]gear\.wheels',kolaN=r'^ngear\.wheels',kridlo=r'^wing|^aileron',svdx=.35,oknaz=[-7.3,5.4],oknay=[.72,1.12],nahore=r'bellyfairing|wingroot',
     role=dict(trup=r"^(fuselage|bellyfairing|wingroot|cargodr)|^cylinder'*\|ATR72-pax.png\|fuselage",dvere=r"^([lr]geardoor[.'\d]*|box'*)\|ATR72-pax",kyl=r'^(vstab|rudder)$',gondola=r"^engine[01]|^cylinder'*\|ATR72-pax.png\|wing",tmave=r'^rudder\.glass',sklo=r'^windshield|^glass',vetrak=r'^[lr]prop\d')),**k)
VAR.update({'AT7':atr()})   # ATR: 27,166 m, rozpětí 27,05, rozvor 10,77, rozchod 4,10, výška 7,65, vrtule 3,93, motory 8,10 od sebe
# ATR 42: o 1,99 m kratší před křídlem, o 2,506 m za ním a o 1,24 m kratší každé křídlo; vyjme se jen stálý průřez
Z42=lambda z:mezi([-13.583,-9.7,-5.,1.8,4.7,13.583],[-11.335,-7.452,-4.742,2.058,2.452,11.335])(Z72(z));X42=lambda x:mezi([0,5.0,9.8,13.525],[0,5.0,8.56,12.285])(XA(x))
VAR.update({'AT4':atr(doplnky=(lambda D:dratky(D,11.37),okna_atr),zf=Z42,xf=X42,HH=7.59,Lc=22.67,bok=(-4.5,2),vrtule=(1.965,-4.6),oknaz=[-5.,2.9])})   # ATR: 22,67 m, rozpětí 24,57, rozvor 8,78, výška 7,59

# Dash 8-400 (Q400): rozměry De Havilland Canada, podvozek v gondolách motorů
MQ='Q400/Models/'
def okna_q4(D):                                  # předloha má všechna skla v jednom dílu: kabina pilotů, okénka a světlomety v křídle
    q=D.pop('Windows');z=q['P'].mean(1);a=(z[:,2]<-10.6),(abs(z[:,0])>2)
    for n,m in(('sklokabiny',a[0]),('sklosvetla',a[1]&~a[0]),('okna',~(a[0]|a[1]))):
        d=dict(q,**{k:q[k][m] for k in('P','N','U','C')},mat=[x for x,c in zip(q['mat'],m) if c],jm=n,rodic=None);d['lo'],d['hi']=d['P'].reshape(-1,3).min(0),d['P'].reshape(-1,3).max(0);D[n]=d
ZQ=mezi([-14.383,18.208],[-16.415,16.415]);XQ=lambda x:x*.99885
VAR.update({'DH4':dict(ac=[MQ+'q400.ac'],xml=[MQ+'q400.xml'],tex=['Q400/Models'],texf={'Q400_House.png':'Q400_Paintkit.png'},zf=ZQ,xf=XQ,doplnky=(okna_q4,),vel={'Q400_House.png':1700,'Q400.png':320},
     prop={r'gear\[0\]/compression':'cn',r'gear\[0\]/rollspeed':'wn',r'caster':'t',r'door-positions':None},
     vyn=r'^propdisc|^stair',bok=(-7,4),HH=8.34,Lc=32.83,detail='si-q400',zdvih=.25,trupR=1.345,motory=[(-4.36,3.2),(4.36,3.2)],gmin=0.,vrtule=(2.055,-5.35),kolaH=r'^Wheel[LR]',kolaN=r'^WheelN',kridlo=r'^wing|^aileron',svdx=.35,plast='^fuselage',
     role=dict(trup=r'^fuselage|^door|^vstab2|^GeardoorN',kyl=r'^(vstab|rudder)$',gondola=r'^Engines',okno=r'^okna$',sklo=r'^sklo',vetrak=r'^prop[LR]'))})   # 32,83 m, rozpětí 28,42, výška 8,34, vrtule 4,11
from regio_cfg import VAR as _R   # CRJ900, Beechcraft 1900D, Dornier 328
VAR.update(_R)
