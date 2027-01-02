# Regionální typy pro siroke.py: CRJ900, Beechcraft 1900D, Dornier 328-110. Předlohy FlightGear (GPL v2 a novější) patří do /tmp/wb:
# crj FGMEMBERS/CRJ700-family, b1900d FGMEMBERS/b1900d, do328b FGMEMBERS/do328. Rozměry jsou délka × rozpětí × výška z listů výrobce.
import os,re,sys
import numpy as np
mezi=lambda X,Y:lambda v:np.sign(v)*np.interp(abs(v),X,Y) if X[0]==0 else np.interp(v,X,Y)
FG='/tmp/wb/'
def _mez(q):q['lo'],q['hi']=q['P'].reshape(-1,3).min(0),q['P'].reshape(-1,3).max(0);return q
def cast(D,n,masky):                             # rozdělí díl podle masek nad trojúhelníky: {nové jméno: maska}
    q=D.pop(n)
    for m,s in masky.items():
        if s.any():D[m]=_mez(dict(q,**{k:q[k][s] for k in('P','N','U','C')},mat=[a for a,b in zip(q['mat'],s) if b],jm=n,rodic=None))
def pridej(D,f,pos,jmena,zf=lambda z:z):         # díly z jiného souboru předlohy, posunuté (x dozadu, y doprava, z nahoru)
    import stavba as B
    from ac import load
    m,o=load(FG+f);d=B.fg2s(pos)
    for q in o:
        n=jmena(q['name'])
        if not n or not q['surfs']:continue
        r=B.rohy(q,m)
        if r is None:continue
        P,N,U,mi,_=r;P=P+d;P[...,2]=zf(P[...,2]);D[n]=_mez(dict(P=P,N=N,U=U,t=(q['tex'] or '').split('/')[-1],C=np.array([m[i][1] for i in mi]),mat=[m[i][0] for i in mi],jm=n,rodic=None))
def pohyby(f,pos):                               # animace podřízeného souboru se středy v souřadnicích celého letadla
    import siroke as S
    o=[];t=re.sub(r'<!--.*?-->','',open(FG+f,errors='ignore').read(),flags=re.S)
    for a in re.findall(r'<animation>.*?</animation>',t,re.S):   # i pojmenovaný pohyb je skupina, na kterou se odkazují další
        n=re.search(r'<name>(.*?)</name>',a)
        if n and not re.search('scissor|lights?$',n[1]):o.append(('sk',n[1].strip(),[q for q in re.findall(r'<object-name>(.*?)</object-name>',a) if q!=n[1]]))
    for a in S.cti_xml(FG+f):
        if a[0]=='sk' or a[0]=='rotate' and 'compression' in a[2]:continue   # nůžky tlumiče se neohýbají
        ce={k+'-m':a[3].get(k+'-m',0)+p for k,p in zip('xyz',pos)};ax=dict(a[4])
        for i in'12':
            for k,p in zip('xyz',pos):
                if f'{k}{i}-m' in ax:ax[f'{k}{i}-m']+=p
        o.append((a[0],a[1],a[2],ce,ax,*a[5:]))
    return o
toc=lambda ob,p,c:('spin',ob,p,{'x-m':c[0],'y-m':c[1],'z-m':c[2]},dict(x=-1,y=0,z=0) if 'n1' in p else dict(x=0,y=-1,z=0),None,1.,0.)
VAR={}
# ---- CRJ900: MHI RJ, 36,24 × 24,85 × 7,49 m
NG,MG,EN=(-16.172,0,-3.201),(1.356,0,-3.357),(8.736,2.27,-.31);ZC=lambda z:z*.9955
YC=lambda y,z:np.where((z>10.6)&(y>.45),.45+(y-.45)*1.135,y)*1.   # ocas předlohy je o 0,38 m nižší než v typovém listu; příďová noha při vysouvání sjede o 0,35 m, aby trup stál vodorovně a zatažená se vešla do šachty
def crj(D):
    M='crj/Models/';pridej(D,M+'CRJ900.ac',(0,0,0),lambda n:{'CockpitWindows':'SkloKab','CockpitFrame':'RamKab'}.get(n),ZC)
    pridej(D,M+'CRJ700-nosegear.ac',NG,lambda n:n,ZC);pridej(D,M+'CRJ700-maingear.ac',MG,lambda n:None if 'Tubing' in n else n,ZC)
    for s,c in((-1,'L'),(1,'R')):pridej(D,M+'CRJ700-engine.ac',(EN[0],s*EN[1],EN[2]),lambda n:None if n in('InteriorFront',) else {'Interior':'Vnitrek'}.get(n,n)+c,ZC)
VAR['CR9']=dict(ac=['crj/Models/CRJ900.ac'],xml=['crj/Models/CRJ900.xml'],tex=['crj/Models'],zf=ZC,yf=YC,xf=mezi([0,8.13,12.],[0,8.13,12.425]),doplnky=(crj,),
    anim=lambda:[('translate',['Nose gear lower strut','Nose gear upper strut'],'gear/gear[0]/position-norm',{},dict(x=0,y=0,z=-1),[(0,0),(.15,0),(.9,.35),(1,.35)],1.,0.)]+pohyby('crj/Models/CRJ700-nosegear.xml',NG)+pohyby('crj/Models/CRJ700-maingear.xml',MG)+[toc(['Blades'+c,'Cone'+c],'engines/n1',(EN[0],s*EN[1],EN[2])) for s,c in((-1,'L'),(1,'R'))],
    vel={'CRJ900-Blank.png':1500,'maingear.png':420,'nosegear.png':300,'wheel.png':300,'engine.png':300,'CRJ700-Blank.png':900},
    prop={r'gear\[0\]/compression':'cn',r'gear\[0\]/rollspeed':'wn',r'steering':'t',r'door-pos|elevator-trim|ram-air':None,r'speedbrake|spoiler':'b'},
    vyn=r'^RAT|Stair|Wires?$|DoorInt$|^LandingLt|^Pitot|^Antennas',pevne=r'^Reverser',bok=(-11,2),HH=7.49,detail='si-crj',zdvih=.22,trupR=1.345,motory=[(-2.27,-.31),(2.27,-.31)],gmin=.5,jadro=.5,
    kolaH=r'^[LR]GTires',kolaN=r'^NGTires',kridlo=r'^Winglets|^Wings',svdx=1.2,plast='^Fuselage',
    role=dict(trup=r'^Fuselage|^Belly|^RamKab|^GearNDoor[LRC]$',dvere=r'^(Left|Right)Door$|^Gear[LR]Door\d$',kyl=r'^(Vstab|Rudder)$',gondola=r'^(Nacelle|Reverser)[LR]$',konec=r'^Winglets',chrom=r'^WingChrome|^Slats',okno=r'^Windows$',sklo=r'^SkloKab',vetrak=r'^(Blades|Cone)[LR]$',kov=r'^Nozzle|Rear[LR]$'))
# ---- Beechcraft 1900D: 17,62 × 17,64 × 4,72 m, vrtule 2,78 m
def b19(D):
    q=D['Tail'];C=q['P'].mean(1);f=abs(q['P'][...,0]).max(1)<.34;cast(D,'Tail',{'Kyl':f,'Vodorovna':~f})
    q=D['Fuselage'];C=q['P'].mean(1);w=abs(q['P'][...,0]).max(1)>.86;cast(D,'Fuselage',{'Fuselage':~w,'Ploutvicky':w})
    P=D['windows']['P'];T=[]                     # okénka předlohy jsou obdélníky, skutečná jsou oválná
    for s in(-1,1):
        Q=P[np.sign(P[...,0].mean(1))==s];i=np.argsort(Q[...,2].min(1));sk=[]
        for t in Q[i]:
            if sk and t[:,2].min()<sk[-1].reshape(-1,3)[:,2].max()-.02:sk[-1]=np.concatenate([sk[-1],t[None]])
            else:sk.append(t[None])
        for g in sk:
            V=g.reshape(-1,3);zc,yc=(V[:,2].min()+V[:,2].max())/2,(V[:,1].min()+V[:,1].max())/2;rz,ry=.135,.205;k=np.polyfit(V[:,1],abs(V[:,0]),1);an=np.linspace(0,2*np.pi,21);b=[(s*(np.polyval(k,yc+ry*np.cos(a))+.004),yc+ry*np.cos(a),zc+rz*np.sin(a)) for a in an];m=(s*(np.polyval(k,yc)+.006),yc,zc)
            for a_,b_ in zip(b,b[1:]):T.append((m,b_,a_) if s>0 else (m,a_,b_))
    T=np.array(T);n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);n/=np.linalg.norm(n,axis=1,keepdims=True);f=n[:,0]*T[:,:,0].mean(1)<0;T[f]=T[f][:,::-1];n[f]*=-1
    D['windows']=_mez(dict(P=T,N=np.repeat(n[:,None],3,1),U=np.zeros((len(T),3,2)),t='',C=np.ones((len(T),3)),mat=['']*len(T),jm='windows',rodic=None))
VAR['B19']=dict(ac=['b1900d/Models/b1900d.ac'],xml=['b1900d/Models/B1900D.xml'],tex=['b1900d/Models'],texf={'ANZ.png':'/tmp/wb/o68/b1900-cista.png'},zf=mezi([-7.32,10.5],[-7.24,10.38]),xf=mezi([0,3.1,8.675],[0,3.1,8.82]),doplnky=(b19,),
    anim=lambda:[toc([a+'Hspinner'],'engines/n1',(-2.226,s*2.634,-.327)) for s,a in((-1,'L'),(1,'R'))],
    vel={'ANZ.png':1900,'chrome-surfaces.png':64},prop={r'gear\[0\]/compression':'cn',r'gear\[0\]/rollspeed':'wn',r'steering':'t',r'propeller-pitch|wipers|multiplay':None},
    vyn=r'prop$|flare$|^Strobe|^reflector|^Inlet\.heaters|^handle|^Navlights|^Engines\.001|damper$',bok=(-3,3),HH=4.72,detail='si-b19',zdvih=.16,trupR=.70,motory=[(-2.634,-.45),(2.634,-.45)],gmin=0.,vrtule=(1.39,-2.24),
    kolaH=r'^[LR]Hwheel',kolaN=r'^FTire',kridlo=r'^Wing$',svdx=.5,plast='^Fuselage$',
    role=dict(trup=r'^Fuselage|^Door|^frtWheeldoor$',kyl=r'^(Kyl|Rudder)$',gondola=r'^Engines$',okno=r'^windows$',sklo=r'^Glass$',vetrak=r'^[LR]blade',chrom=r'spinner|^Inlets|shock$',tmave=r'^Whwell'))
# ---- Dornier 328-110: 21,11 × 20,98 × 7,24 m, vrtule 3,60 m
def d38(D):
    q=D['Fuselage'];P=q['P'];C=P.mean(1);k=(C[:,1]>2.62)&(C[:,2]>3.2)&(abs(P[...,0]).max(1)<.42);h=(C[:,1]>5.6)&~k;cast(D,'Fuselage',{'Fuselage':~(k|h),'Kyl':k,'Vodorovna':h})
    q=D['glas'];C=q['P'].mean(1);a=C[:,2]<-7.45;cast(D,'glas',{'sklokabiny':a,'okna':~a})
VAR['D38']=dict(ac=['do328b/Models/328-1xx.ac'],xml=['do328b/Models/do328prop.xml'],tex=['do328b/Models'],zf=lambda z:z,xf=lambda x:x*1.0,doplnky=(d38,),
    anim=lambda:[('translate',[x+s for s in'lr' for x in('mlgarm','mlgwheel')],'noha/compression',{},dict(x=0,y=0,z=1),[(0,0),(1,.2)],1.,0.)]+[toc(['mlgwheel'+a],'gear/gear[1]/rollspeed-ms',(-1.50,s*1.62,0.)) for s,a in((-1,'l'),(1,'r'))]+[toc(['flgwheel'],'gear/gear[0]/rollspeed-ms',(-8.75,0,-.055))],
    vel={'PaintkitNew.png':1500,'AOMapMisc.png':512},prop={r'gear\[[12]\]/compression':None,r'^noha/compression':'cm',r'gear\[0\]/compression':'cn',r'gear\[0\]/rollspeed':'wn',r'steering':'t',r'wingflex|blade-angle|spoileron':None,r'spoiler':'b'},
    vyn=r'^(LLL|LLR|TLL|TLR|WLL|WLR)$|^Plane|^propfast|^Mesh|^probes|^antenne',bok=(-6,1),HH=7.24,detail='si-d38',zdvih=.16,trupR=1.20,motory=[(-3.546,2.80),(3.546,2.80)],gmin=0.,vrtule=(1.80,-5.1),
    kolaH=r'^mlgwheel',kolaN=r'^flgwheel',kridlo=r'^wing3',svdx=.5,plast='^Fuselage$',
    role=dict(trup=r'^Fuselage|door$|^flgdoor_[lr][bf]$',dvere=r'^mlgdoor_\d[lr]$',kyl=r'^(Kyl|rudder|ruddertrim\d)$',gondola=r'^nacelle',okno=r'^okna$',sklo=r'^sklokabiny',vetrak=r'^blade',tmave=r'^GearBay|^exhaust|^intakeexhaust'))
