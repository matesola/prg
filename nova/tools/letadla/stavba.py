# Převod modelů FlightGear (GPL v2) na pohyblivé letadlo pro Malou Ruzyni.
# Zdroje: legoboyvdlp/A320-family, YV3399/737-800YV. Osy závěsů jsou z jejich animačních XML.
# Výstup: tris.npz (rohy trojúhelníků: poloha, normála, uv, kost, druh povrchu) a rig.json (kosti a jejich pohyb).
import sys,json,math
import numpy as np
sys.path.insert(0,__file__.rsplit('/',1)[0])
from ac import load
FG='/tmp/fg/'
deg=math.pi/180
ac2s=lambda V:np.stack([-V[...,2],V[...,1],V[...,0]],-1)      # AC3D -> scéna: nos −z, vpravo +x
fg2s=lambda p:np.array([p[1],p[2],p[0]],float)                  # FlightGear (dozadu, vpravo, nahoru) -> scéna
def rot(a,ax):
    ax=np.array(ax,float);ax/=np.linalg.norm(ax);c,s=math.cos(a),math.sin(a);x,y,z=ax
    return np.array([[c+x*x*(1-c),x*y*(1-c)-z*s,x*z*(1-c)+y*s],[y*x*(1-c)+z*s,c+y*y*(1-c),y*z*(1-c)-x*s],[z*x*(1-c)-y*s,z*y*(1-c)+x*s,c+z*z*(1-c)]])
def mat(R,c):M=np.eye(4);M[:3,:3]=R;M[:3,3]=np.array(c)-R@np.array(c);return M
def itp(t,x):
    x0=[a for a,_ in t];return float(np.interp(x,x0,[b for _,b in t]))
def quat(M):
    m=M[:3,:3];t=np.trace(m)
    if t>0:s=math.sqrt(t+1)*2;q=[(m[2,1]-m[1,2])/s,(m[0,2]-m[2,0])/s,(m[1,0]-m[0,1])/s,s/4]
    else:
        i=int(np.argmax(np.diag(m)));j,k=(i+1)%3,(i+2)%3;s=math.sqrt(max(1e-12,m[i,i]-m[j,j]-m[k,k]+1))*2;q=[0,0,0,0];q[i]=s/4;q[3]=(m[k,j]-m[j,k])/s;q[j]=(m[j,i]+m[i,j])/s;q[k]=(m[k,i]+m[i,k])/s
    return q
# ---- operace kostí, od vnější k vnitřní
def R_(prop,a,b,tab):               # otočení kolem osy z bodu a do bodu b, tabulka [(vlastnost, stupně)]
    a,b=fg2s(a),fg2s(b);d=b-a;return dict(k='r',p=prop,c=a.round(5).tolist(),a=(d/np.linalg.norm(d)).round(6).tolist(),t=[[x,round(y*deg,5)] for x,y in tab])
def Rc(prop,c,ax,tab):c=np.array(c,float);return R_(prop,c,c+np.array(ax,float),tab)
def T_(prop,ax,tab):d=fg2s(ax);return dict(k='t',p=prop,a=d.round(6).tolist(),t=[[x,round(y,5)] for x,y in tab])
def S_(prop,c,ax):return Rc(prop,c,ax,[(0,0),(1,1/deg)])          # vlastnost je rovnou úhel v radiánech
def ev(op,x):
    if op['k']=='r':return mat(rot(itp(op['t'],x),op['a']),op['c'])
    if op['k']=='t':M=np.eye(4);M[:3,3]=np.array(op['a'])*itp(op['t'],x);return M
    if op['k']=='b':
        i=min(len(op['m'])-1,max(0,int(round(x*(len(op['m'])-1)))));return np.array(op['m'][i])
def ap(M,p):return (M@np.r_[p,1])[:3]
def dvojtah(A,B0,J0,e,Bf,prop,n=25,up=1,rng=(0,1)):
    """Lomená vzpěra: A pevný čep, B čep na pohyblivé noze, J kloub. Vrací dvě kosti jako tabulky matic podle vlastnosti."""
    e=np.array(e,float);e/=np.linalg.norm(e);pr=lambda v:v-e*(v@e);a=np.linalg.norm(pr(J0-A));b=np.linalg.norm(pr(B0-J0));u=np.cross(e,[0,0,1.]);u=u/np.linalg.norm(u) if np.linalg.norm(u)>.2 else np.cross(e,[0,1.,0]);u/=np.linalg.norm(u);v=np.cross(e,u)
    m1,m2=[],[];prev=None;zamek=False;xs=np.linspace(rng[1],rng[0],n)
    ang=lambda w:math.atan2(w@v,w@u)
    for x in xs:
        B=Bf(x);d=pr(B-A);D=min(np.linalg.norm(d),a+b-1e-6);D=max(D,abs(a-b)+1e-6);k=(a*a-b*b+D*D)/(2*D);h=math.sqrt(max(0,a*a-k*k));dn=d/np.linalg.norm(d);per=np.cross(e,dn);c=[k*dn+s*h*per for s in(1,-1)]
        if prev is None:j=min(c,key=lambda q:np.linalg.norm(q-pr(J0-A)))
        elif not zamek:j=max(c,key=lambda q:q[1]*up);zamek=h>.05
        else:j=min(c,key=lambda q:np.linalg.norm(q-prev))
        prev=j;R1=rot(ang(j)-ang(pr(J0-A)),e);M1=mat(R1,A);R2=rot(ang(pr(B-A)-j)-ang(pr(B0-J0)),e);M2=np.eye(4);M2[:3,:3]=R2;M2[:3,3]=B-R2@B0;m1.append(M1);m2.append(M2)
    m1.reverse();m2.reverse();return dict(k='b',p=prop,r=list(rng),m=[M.tolist() for M in m1]),dict(k='b',p=prop,r=list(rng),m=[M.tolist() for M in m2])
class Rig:
    def __init__(s):s.b=[('trup',[])];s.ob={}
    def add(s,name,objs,ops):
        s.b.append((name,ops));
        for o in objs:s.ob[o]=len(s.b)-1
G01=[(0,0),(.2,1),(.8,1),(1,0)]                                   # dvířka hlavní šachty: otevřít, nechat, zavřít
def a320():
    r=Rig();gm=lambda s:R_('g',(-1.35004,s*-3.84617,-1.05491),(-2.02267,s*-3.85672,-1.17403),[(.2,s*-81.11),(.8,0)])
    for s,n,o in((1,'L',1),(-1,'R',-1)):
        L=gm(s);cp=T_('cm',(-1.11809+1.23216,s*(-3.81576+3.8317),-3.94002+3.11445),[(0,0),(1,-.3048/np.linalg.norm([.11407,.016,.8256]))]);sl=[L,cp]
        r.add('noha'+n,['MLGFitting'+n,f'MLGFitting{n}.Placards','MLGWingDoor'+n+'1',f'MLGWingDoor{n}1.Inner','MLGLockStay'+n+'2_'],[L])
        r.add('teleskop'+n,['MLGSlidingTubeAxle'+n,'MLGCables'+n+'2'],sl);r.add('kola'+n,['MLGWheels'+n],sl+[S_('w',(-1.12983,s*-3.87,-3.84487),(0,-1,0))])
        r.add('dvirka2'+n,['MLGWingDoor'+n+'2',f'MLGWingDoor{n}2.Inner'],[R_('g',(-1.92859,s*-3.97265,-1.31724),(-1.17361,s*-3.94135,-1.23611),[(.2,0),(.8,s*-121.5)])])
        r.add('sachta'+n,['MLGGearDoor'+n,f'MLGGearDoor{n}.Inner'],[R_('g',(-.959303,s*-.254655,-2.39315),(-2.40568,s*-.254654,-2.39429),[(x,s*-90*y) for x,y in G01])])
        A,B,J=fg2s((-2.19175,s*-2.77511,-1.36926)),fg2s((-1.33776,s*-3.71481,-2.60177)),fg2s((-1.79538,s*-3.22299,-1.94457));m1,m2=dvojtah(A,B,J,L['a'],lambda x,L=L,B=B:ap(ev(L,x),B),'g',25,-1);r.add('vzpera1'+n,['SideStay'+n+'1'],[m1]);r.add('vzpera2'+n,['SideStay'+n+'2'],[m2])
        ax=fg2s((0,1,0))
        for nm,A,B,J in(('TorqueLink',(-1.40821,-3.87163,-3.18572),(-1.28275,-3.87113,-3.81849),(-1.6,-3.8714,-3.55)),('SlaveLink',(-1.09482,-3.87165,-3.15584),(-1.02521,-3.87137,-3.76295),(-.86,-3.8715,-3.45))):
            A,B,J=[fg2s((q[0],s*q[1],q[2])) for q in(A,B,J)];d=np.array(cp['a']);m1,m2=dvojtah(A,B,J,ax,lambda x,B=B,cp=cp:ap(ev(cp,x),B),'cm',9,0);r.add(nm+'1'+n,[f'MLG{nm}{n}1'],[L,m1]);r.add(nm+'2'+n,[f'MLG{nm}{n}2'],[L,m2])
        f='f';r.add('klapka1'+n,['Flap'+n+'1'],[R_(f,(-.40897,s*-1.96981,-1.4725),(-.40885,s*-6.33455,-.802401),[(0,0),(1,s*-40)]),T_(f,(1,0,-.5),[(0,0),(.5,.2),(1,.3)])])
        r.add('klapka2'+n,['Flap'+n+'2'],[R_(f,(-.40519,s*-6.44122,-.788081),(1.92808,s*-13.1844,-.065162),[(0,0),(1,s*-40)]),T_(f,(1,s*.2,-.5),[(0,0),(.5,.16),(1,.27)])])
        F1=[(0,0),(.25,7),(.375,9.5),(.5,13.5),(1,22.5)];F2=[(0,0),(.2,5.75),(.5,11.75),(.75,15.25),(1,19)]
        for i,(a,b,t) in enumerate((((-1.35375,-5.04032,-1.19595),(-1.35375,-4.6714,-1.24688),F1),((-.75735,-8.46311,-.789946),(-.75735,-8.09297,-.831006),F2),((.60609,-12.0651,-.344492),(.60609,-11.7946,-.374512),F2),((-1.05276,-5.72562,-1.06509),(-1.05297,-5.53733,-1.07666),F1))):
            a,b=[(q[0],s*q[1],q[2]) for q in(a,b)];r.add(f'kryt{i}{n}',['EngineFairing'+n] if i==3 else [f'Fairing{n}{i+1}'],[R_(f,a,b,[(x,s*y) for x,y in t])])
        r.add('slot1'+n,['Slat'+n+'1'],[R_('s',(-3.79913,s*-5.19121,-1.27821),(-5.30738,s*-2.12168,-1.49252),[(0,0),(1,s*-27)])]);r.add('slot2'+n,['Slat'+n+'2'],[R_('s',(1.76797,s*-16.34866,-.00821),(-3.54786,s*-5.99527,-1.06999),[(0,0),(1,s*-27)])])
        for i,(a,b) in enumerate((((-1.2047,-4.56129,-.854146),(-1.20839,-6.1044,-.618676)),((-.98886,-6.96568,-.556706),(-.432835,-8.51412,-.410596)),((-.3862,-8.64393,-.398151),(.129795,-10.0795,-.262752)),((.175515,-10.2055,-.250732),(.668955,-11.5802,-.121072)),((.71227,-11.6975,-.109877),(1.18591,-13.0159,.014588)))):
            a,b=[(q[0],s*q[1],q[2]) for q in(a,b)];r.add(f'spoiler{i+1}{n}',[f'Spoiler{n}{i+1}'],[R_('b',a,b,[(0,0),(1,s*(40 if i==0 else 50))])])
        r.add('kridelko'+n,['Aileron'+n],[R_('a'+n.lower(),(1.44774,s*-13.2833,-.005817),(2.53379,s*-16.2917,.293572),[(-1,s*-20),(0,0),(1,s*20)])])
        r.add('vyskovka'+n,['Elevator'+n],[R_('e',(15.5724,s*-.909268,.658597),(17.3985,s*-6.1085,1.48068),[(-1,s*-17),(0,0),(1,s*25)])])
        r.add('dv_pred'+n,['NLGForewardDoor'+n,f'NLGForewardDoor{n}.Inner'],[R_('g',(-15.6204,s*-.52032,-2.00992),(-13.8945,s*-.51988,-2.15419),[(x,s*-73*y) for x,y in G01])])
        r.add('dv_zad'+n,['NLGAftDoor'+n,f'NLGAftDoor{n}.Inner'],[Rc('g',(-13.4018,s*-.51956,-2.17508),(-1,0,0),[(0,0),(.2,s*55),(1,s*55)])])
        ey=s*-5.63
        r.add('vetrak'+n,['FanLCFM56'+n,'FanLEAP'+n,'FanLIAE'+n,'FanPWPP'+n],[S_('n',(-6.7,ey,ENG['c']),(-1,0,0))]);r.add('vir'+n,['FanSpinningCFM56'+n,'FanSpinningLEAP'+n,'FanSpinningIAE'+n,'FanSpinningPWPP'+n],[S_('n',(-6.7,ey,ENG['c']),(-1,0,0))])
        tr=T_('v',(1,0,0),[(0,0),(1,.5)]);r.add('obrac'+n,[f'Reverser{n}DoorLEAP',f'Reverser{n}DoorLEAP.Inner',f'Reverser{n}Door',f'Reverser{n}Door.Placards',f'Reverser{n}DoorPWPP',f'Reverser{n}DoorPWPP.Inner'],[tr])
        yo=0 if s==1 else 11.26
        for i,(a,b,q) in enumerate((((-4.7738,-6.25156,-1.65547),(-4.77475,-6.29771,-1.71849),-70),((-4.77785,-6.29253,-2.82287),(-4.77731,-6.2496,-2.88363),-70),((-4.7738,-5.01022,-1.6555),(-4.77475,-4.96408,-1.71852),70),((-4.778,-4.96919,-2.82264),(-4.77746,-5.01209,-2.8834),70))):
            a,b=[(w[0],w[1]+yo,w[2]) for w in(a,b)];o=f'Reverser{n}Door{i+1}';r.add(f'list{i+1}{n}',[o,o+'.Inner'],[R_('v',a,b,[(0,0),(1,q)])])
    N=R_('g',(-13.3241,-.47053,-2.01238),(-13.3241,.4696,-2.01238),[(.2,90),(.8,0)]);st=R_('t',(-13.5256,0,-3.11144),(-13.5725,0,-3.42216),[(-1,-75),(0,0),(1,75)]);dn=(-13.667+13.524,0,-4.03746+3.10083);cn=T_('cn',dn,[(0,0),(1,-.3048/np.linalg.norm(dn))])
    r.add('pridova',['NLGFitting','NLGFitting.Placards','NLGFittingPanel'],[N]);r.add('rizeni',['NLGFittingLower','NLGFittingLower.Placards'],[N,st]);r.add('teleskopN',['NLGSlidingTubeAxle'],[N,st,cn]);r.add('kolaN',['NLGWheels'],[N,st,cn,S_('wn',(-13.6545,0,-3.96094),(0,-1,0))])
    A,B,J=fg2s((-14.6646,0,-1.17297)),fg2s((-13.6434,0,-2.7498)),fg2s((-13.9746,0,-2.23817));m1,m2=dvojtah(A,B,J,(1,0,0),lambda x:ap(ev(N,x),B),'g');r.add('nvzpera1',['NLGDragStrutAssembly1'],[m1]);r.add('nvzpera2',['NLGDragStrutAssembly2'],[m2])
    A,B,J=fg2s((-13.468,0,-3.34389)),fg2s((-13.569,0,-3.91356)),fg2s((-13.24,0,-3.68));m1,m2=dvojtah(A,B,J,(1,0,0),lambda x:ap(ev(cn,x),B),'cn',9,0);r.add('nnuzky1',['NLGTorqueLink1'],[N,st,m1]);r.add('nnuzky2',['NLGTorqueLink2'],[N,st,m2])
    r.add('sharklet',['Sharklet'],[]);r.add('fence',['WingtipFence'],[])
    r.add('smerovka',['Rudder'],[R_('r',(15.6479,0,3.88092),(16.4401,0,5.71732),[(-1,-25),(0,0),(1,25)])]);return r
ENG={}
def b738(var='cfm'):
    r=Rig();fc=(-4.8,-5.19,-1.22) if var=='cfm' else (-5.3,-5.145,-1.07)
    for s,n in((1,'L'),(-1,'R')):
        Y=lambda p:(p[0],s*p[1],p[2]);l='lh';P=lambda *a:[n+':'+q for q in a]
        L=Rc('g',Y((-7.2,-2.88,-.6)),(1,0,0),[(0,s*81.5),(.2,s*81.5),(.8,0),(1,0)]);cp=T_('cm',(0,0,1),[(0,0),(1,.3048)]);hy=[Y((-.28,1,-.1))]
        r.add('noha'+n,P('mgouterstrut','geardoor',l+'dragstrut',l+'gdmid'),[L]);r.add('teleskop'+n,P(f'mg{l}axle',f'mg{l}lowerstrut'),[L,cp]);r.add('kola'+n,P('Bearing','Tires'),[L,cp,S_('w',Y((.288,-2.88,-2.499)),(0,-1,0))])
        ax=fg2s((0,1,0));A,B,J=[fg2s(Y(q)) for q in((.17,-2.9,-1.95),(.17,-2.9,-2.46),(-.12,-2.9,-2.2))];m1,m2=dvojtah(A,B,J,ax,lambda x,B=B:ap(ev(cp,x),B),'cm',9,0);r.add('nuzky1'+n,P(f'mg{l}linkupper'),[L,m1]);r.add('nuzky2'+n,P(f'mg{l}linklower'),[L,m2])
        A,B,J=[fg2s(Y(q)) for q in((.45,-1.9,-.62),(.4,-2.89,-1.6),(.45,-2.36,-1.16))];m1,m2=dvojtah(A,B,J,L['a'],lambda x,B=B:ap(ev(L,x),B),'g',25,-1);r.add('vzpera1'+n,P('sidestrutu'),[m1]);r.add('vzpera2'+n,P('sidestrutl'),[m2])
        r.add('dvirka'+n,P('lhmgdouter','lhmgdouter.001'),[Rc('g',Y((2.33,-3.0,-.67)),(-1,0,0),[(0,0),(1,0)])])
        f1=[Rc('f',Y((.68,-5.62,-.19)),Y((0,1,-.13)),[(0,0),(1,25)]),T_('f',(1,0,0),[(0,0),(.25,.3),(1,.3)])];r.add('klapka1'+n,P('flapI/B'),f1);r.add('klapka1b'+n,P('aftflapI/B'),f1+[Rc('f',Y((1.15,-2.13,-.68)),Y((0,1,-.13)),[(0,0),(1,10)]),T_('f',(1,0,0),[(0,0),(.25,.05),(1,.05)])])
        f2=[Rc('f',Y((.68,-5.62,-.19)),Y((-.33,1,-.12)),[(0,0),(1,25)]),T_('f',(1,0,0),[(0,0),(.25,.3),(1,.3)])];r.add('klapka2'+n,P('flapO/B'),f2);r.add('klapka2b'+n,P('aftflapO/B'),f2+[Rc('f',Y((1.2,-5.88,-.17)),Y((-.33,1,-.12)),[(0,0),(1,10)]),T_('f',(1,0,0),[(0,0),(.25,.05),(1,.05)])])
        r.add('slot2'+n,P('slat1','slat2','slat3','slat4'),[Rc('s',Y((-1.97,-5.58,-.6)),Y((-.52,1,-.102)),[(0,0),(1,-25)])]);r.add('slot1'+n,P('flap1','flap2'),[Rc('s',Y((-4.88,-1.85,-.76)),Y((-.55,.7,-.12)),[(0,0),(.4,110),(1,110)])])
        for i,(c,q) in enumerate(((1.6,-.05),(.89,-.23),(.34,-.48))):r.add(f'kryt{i}{n}',P(f'fairing{i+1}'),[Rc('f',(c,0,q),(0,1,0),[(0,0),(1,27)])])
        H=Y((-.325,1,-.1))
        for i,(c,q) in enumerate((((1.26,-7.63,.19),-50),((1.26,-7.63,.19),-33),((1.26,-7.63,.19),-33),((.61,-5.62,.03),-38),((.61,-5.62,.03),-38),((.75,-2.43,-.53),-52))):r.add(f'spoiler{i+1}{n}',P(f'spoiler{i+1}'),[Rc('b',Y(c),Y((0,1,-.14)) if i==5 else H,[(0,0),(1,q)])])
        ai=Rc('a'+n.lower(),Y((2.46,-10.58,.42)),Y((-.28,1,-.1)),[(-1,-20),(0,0),(1,20)]);r.add('kridelko'+n,P(l+'aileron','ailerontablh'),[ai])
        r.add('vetrak'+n,P('fan'),[S_('n',(fc[0],s*fc[1],fc[2]),(-1,0,0))]);r.add('kuzel'+n,P('fan_1'),[S_('n',(fc[0],s*fc[1],fc[2]),(-1,0,0))]);r.add('vir'+n,P('disk'),[S_('n',(fc[0],s*fc[1],fc[2]),(-1,0,0))]);r.add('obrac'+n,P('lreverserib_1'),[T_('v',(1,0,0),[(0,0),(1,.45)])])
        q=('lh' if s==1 else 'rh');r.add('vyskovka'+n,[q+'elevator',q+'elevatortab'],[Rc('e',Y((17.13,-.36,1.64)),Y((-.33,1,-.2)),[(-1,-17),(0,0),(1,25)])])
        r.add('dv_pred'+n,[q+'ngdoor'],[Rc('g',(-16.55,s*-.5,-1.09),(1,0,-.095),[(0,0),(.2,s*-90),(1,s*-90)])])
    N=Rc('g',(-15.5,0,-1.22),(0,1,0),[(0,112),(.2,112),(.8,0),(1,0)]);st=Rc('t',(-15.5,0,-1.22),(0,0,1),[(-1,75),(0,0),(1,-75)]);cn=T_('cn',(0,0,1),[(0,0),(1,.3048)])
    r.add('pridova',['nouterstrut','rhsteercyl','lhsteercyl'],[N]);r.add('rizeni',['collar'],[N,st]);r.add('teleskopN',['nlowerstrut'],[N,st,cn]);r.add('kolaN',['N:Bearing','N:Tires'],[N,st,cn,S_('wn',(-15.4974,0,-2.48332),(0,-1,0))])
    A,B,J=fg2s((-15.38,0,-1.83)),fg2s((-15.38,0,-2.46)),fg2s((-15.12,0,-2.15));m1,m2=dvojtah(A,B,J,(1,0,0),lambda x:ap(ev(cn,x),B),'cn',9,0);r.add('nnuzky1',['nlinkupper'],[N,st,m1]);r.add('nnuzky2',['nlinklower'],[N,st,m2])
    r.add('spodni',['lhwinglet.001','rhwinglet.001'],[])
    r.add('smerovka',['rudder'],[Rc('r',(16.2,0,2.2),(.4,0,1),[(-1,25),(0,0),(1,-25)])]);zrcadli(r.b);return r
def zrcadli(kosti):
    """Pravé křídlo a výškovka 737: osa je zrcadlená, úhel v předloze ale ne, takže se díl hýbal opačně než vlevo. Pravá strana se srovná podle levé
    a kormidla dostanou stejný smysl jako u ostatních typů (+1 odtoková hrana nahoru)."""
    K=dict(kosti);DILY=('klapka','slot','spoiler','kridelko','vyskovka','kryt')
    for n,ops in kosti:
        if not n.startswith(DILY) or not n.endswith('R'):continue
        for o,l in zip(ops,K[n[:-1]+'L']):
            if o['k']=='r' and l['k']=='r' and len(o['t'])==len(l['t']):
                m=np.array([l['a'][0],-l['a'][1],-l['a'][2]]);z=1 if m@np.array(o['a'])>0 else -1;o['t']=[[x,round(z*y,5)] for x,y in l['t']]
    for n,ops in kosti:
        if n.startswith(('kridelko','vyskovka')):
            for o in ops:
                if o['k']=='r' and o['a'][0]*o['t'][-1][1]>0:o['t']=[[x,-y] for x,y in o['t']]
    return kosti
# ---- trojúhelníky a hladké normály
def rohy(ob,mats,crease=40.):
    V=ac2s(ob['verts']);F,U,M,D=[],[],[],[]
    for fl,m,f in ob['surfs']:
        if (fl&15)!=0 or len(f)<3:continue
        for j in range(1,len(f)-1):F.append((f[0][0],f[j][0],f[j+1][0]));U.append((f[0][1:],f[j][1:],f[j+1][1:]));M.append(m);D.append(fl&0x20)
    if not F:return None
    F=np.array(F);U=np.array(U,float);P=V[F];n=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);a=np.linalg.norm(n,axis=1);ok=a>1e-9;F,U,P,n,a=F[ok],U[ok],P[ok],n[ok],a[ok];M=np.array(M)[ok];D=np.array(D)[ok];fn=n/a[:,None]
    key=np.round(V,4);_,inv=np.unique(key,axis=0,return_inverse=True);inv=inv.reshape(-1);C=inv[F];N=np.zeros((len(F),3,3));order=np.argsort(C.reshape(-1),kind='stable');cs=C.reshape(-1)[order];st=np.r_[0,np.flatnonzero(np.diff(cs))+1,len(cs)];cosc=math.cos(crease*deg)
    for i in range(len(st)-1):
        idx=order[st[i]:st[i+1]];fi=idx//3;q=fn[fi];w=(q@q.T>cosc)*a[fi][None];s=w@q;l=np.linalg.norm(s,axis=1,keepdims=True);N.reshape(-1,3)[idx]=s/np.maximum(l,1e-9)
    rep,of=np.array(ob['texrep']),np.array(ob['texoff']);U=U*rep+of
    return P,N,U,M,D
