# Sud-Aviation SE 210 Caravelle III, Air France F-BHRN „Gascogne“. Míry: list Caravelle III (D2: 32,01 × 34,30 × 8,65 m); tvar: třípohledový výkres Caravelle 3 (airwar.ru, caravelle3-1.gif).
# Nátěr podle F1 (Míla Daniel, květen 1968), pohled zespodu podle snímku F-BHRS na Wikimedia Commons. Znak linky na gondole je zjednodušený na tmavý kruh.
import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from casti import *
import malba as M
from PIL import Image
from tu104 import rez
ID='r68-caravelle';L=32.01;OUT='/tmp/fg/out/';ZEM=-2.64
TR_=Trup([(0,-.33,-.33,0,-.33),(.06,-.16,-.50,.19,None),(.23,.02,-.66,.37,None),(.56,.31,-.85,.60,None),(.89,.575,-.965,.77,None),(1.28,.825,-1.075,.92,None),(1.98,1.12,-1.25,1.13,None),(2.85,1.37,-1.39,1.31,None),(3.9,1.53,-1.51,1.47,None),(4.9,1.585,-1.57,1.55,None),(6.2,1.60,-1.60,1.595,None),(8,1.6,-1.6,1.6,None),(19.0,1.6,-1.6,1.6,None),(20.8,1.60,-1.585,1.60,None),(22.8,1.60,-1.41,1.56,None),(24.4,1.585,-1.20,1.47,None),(25.9,1.56,-.96,1.32,None),(27.6,1.51,-.59,1.07,None),(28.9,1.44,-.27,.82,None),(30.1,1.33,.10,.54,None),(30.9,1.18,.42,.33,None),(31.3,1.04,.60,.19,None),(31.47,.80,.80,0,.80)])
OKN=[6.45,7.25,8.13,9.09,10.01,10.93,11.92,12.86,13.79,14.62,15.54,16.47,17.5,18.4,19.3,20.18];OY=.275
TVO=[(.165*math.sin(t)*(1-.22*math.cos(t)),.20*math.cos(t)+.012) for t in np.linspace(0,2*np.pi,25)[:-1]]   # zaoblený trojúhelník špičkou nahoru
TVO=[(x*(1+.16*max(0,-y/.2)),y) for x,y in TVO]
DV=[(5.59,.30,.72,1.58)]
KR=Kridlo(zakonci(rez([(1.0,11.70),(1.6,11.98),(17.15,19.05)],[(1.0,17.85),(1.6,18.0),(17.15,21.2)],[(1.0,-1.20),(1.6,-1.17),(17.15,-.50)],[(1,.125),(17.15,.105)],(1.0,1.6,4,8,11.3,17.15)),.55,6),.012)
VY=Kridlo(zakonci(rez([(.12,26.35),(5.25,30.15)],[(.12,30.15),(5.25,32.01)],[(.12,2.57),(5.25,2.57)],[(.12,.10),(5.25,.09)],(.12,5.25)),.35,6),0.)
LE=[(1.4,25.2),(2.10,25.6),(2.42,25.95),(2.70,26.25),(3.41,26.85),(4.22,27.63),(5.03,28.42),(5.50,28.90),(6.01,29.45)];TE=[(1.4,30.52),(2.42,30.60),(3.9,30.82),(5.4,31.00),(6.01,31.08)]
KY=Kridlo(zakonci(rez(LE,TE,[(1,0),(8,0)],[(1.4,.10),(2.7,.105),(6.01,.085)],(1.4,2.10,2.42,2.70,3.41,4.22,5.03,5.50,6.01)),.42,7),0.,svisle=True)
KB=(1.25,6.15,20.8,31.4);MO=(2.70,.33)
def tvar():
    d=Letadlo(L,TR_);d.at=at=M.Detaily((17.3,11.4,21.6),(5.35,26.2,32.2));tr=TR_;d.plast(n=88,hus=(.03,.1,.35,.48,.7,1.1,1.5,2.2,3.2,31.1,31.4),dv=[(*q,-1) for q in DV])
    for s in OKN:
        for st in(-1,1):d.okno(s,OY,st,TVO)
    d.okno(5.66,.40,-1,kruh(.13),b=1);d.okno(5.59,.36,1,kruh(.13))
    # kabina: čtyři skla na každé straně, mezi čelními svislý rám
    for z in(-1,1):
        hr=lambda s,al:(s,z*(math.pi-al*deg));K=lambda s,y:(s,tr.uhelY(s,y,z));d.ctver([hr(.50,3.5),hr(.90,2.5),hr(.905,29),hr(.55,42)]);d.ctver([hr(.57,47),hr(.925,33),K(1.20,.505),K(.90,.125)]);d.ctver([K(.97,.13),K(1.27,.51),K(1.50,.515),K(1.33,.145)]);d.ctver([K(1.42,.15),K(1.60,.515),K(2.10,.52),K(2.16,.18)])
    # křídla, výškovka, kýl
    uk,uv_=at.uv('k'),at.uv('v')
    d.kridla(KR,1.0,17.15,uk,[(2.05,4.9,.775,.28,32),(4.9,8.0,.775,.28,32),(8.0,11.15,.775,.28,32)],(11.25,16.45,.78));d.kridla(VY,.12,5.25,uv_,[],(.55,4.85,.66),jm='vyskovka',vych=18)
    for z in(-1,1):d.hreben(KR,10.95,0,.92,.34,z,pod=.10,col=(.80,.81,.82),tl=.03);d.hreben(KR,12.95,0,.62,.17,z,pod=.05)
    ku=d.kyluv(KB);kuv=lambda X,U,z,P:ku(P,z);d.smerovka(KY,kuv,1.4,1.62,5.48,6.01,.665,26)
    # hřbetní hřeben s anténami a náběh kýlu
    hr_=Hladka([(0,1.60),(.35,1.78),(1.0,1.86),(9.7,1.86),(10.6,1.93),(11.4,2.08),(12.3,2.38),(12.9,2.66),(13.9,3.4)],13.9,(0,0));sl=np.r_[np.linspace(13.0,14.0,8),np.linspace(14,22.7,12)[1:],np.linspace(22.7,26.9,20)[1:]];v=np.linspace(-1,1,17);S,Vv=np.meshgrid(sl,v,indexing='ij');h=hr_(sl-13.0);w=np.interp(sl,[13,13.4,22.7,26.9],[.05,.20,.20,.24]);P=np.stack([w[:,None]*np.sin(Vv*np.pi/2),1.48+(h[:,None]-1.48)*np.sqrt(np.maximum(0,1-np.abs(Vv)**2.6)),S],-1);N=normaly(P);N=np.where(N[...,1:2]<0,-N,N);i0=np.searchsorted(sl,20.9)
    for a,b,z in((0,9,-1),(8,17,1)):
        d.sit('hrbet',P[i0:,a:b],N[i0:,a:b],ku(P[i0:,a:b],z),lak=True,mat='lak');d.dt('hrbet',P[:i0+1,a:b],N[:i0+1,a:b],t='lak',col=(.925,.91,.855))
    # gondoly Avon: leštěný náběh, dlouhý zúžený výtok, krátký nosník
    gx,gy=MO
    for z in(-1,1):
        n='L' if z<0 else 'R';gu=d.gon(z,20.5,25.75)
        d.telo('gondola',[(20.60,gx,gy,.575,.575),(20.78,gx,gy,.625,.625),(21.3,gx,gy,.665,.665),(22.0,gx,gy,.68,.68),(22.9,gx,gy,.66,.655),(23.9,gx,gy-.02,.565,.555),(24.8,gx-.01,gy-.05,.455,.44),(25.6,gx-.02,gy-.08,.355,.345)],strana=z,n=44,ns=32,uv=gu,lak=True,mat='lak')
        C=np.array([z*gx,gy,0]);d.ro('vstup',C,[0,0,1],[(21.45,.47),(21.0,.465),(20.80,.47)],t='mat',n=36,col=(.17,.17,.18));d.ro('vstup',C,[0,0,1],[(20.80,.47),(20.72,.478),(20.60,.505),(20.545,.54),(20.56,.566),(20.62,.588),(20.72,.626),(20.86,.660)],t='hlinik',n=44,col=(.86,.87,.88));d.motor(n,z*gx,gy,.47,21.42,.15,n,lop=20,kl=.34,kuz=(.72,.73,.74));d.vytok(z*(gx-.02),gy-.08,.355,25.6,.45)
        for i in range(8):                       # tlumič výtoku: osm laloků kolem trysky
            w=(i+.5)*np.pi/4;e=np.array([math.cos(w)*.325,math.sin(w)*.325,0]);B=np.array([z*(gx-.02),gy-.08,0]);d.val('tlumic',B+e*1.0+(0,0,24.9),B+e*.92+(0,0,25.72),.062,.055,t='ocel',n=10,col=(.33,.31,.29))
        PY=Kridlo([(1.25,21.55,25.9,.28,.085),(2.55,21.55,25.3,.33,.085)],0.,strana=z);PY.kus(d,'nosnik',1.25,2.55,0,1,uv=lambda X,U,z_,P:tuv(P,'lak'),col=(.925,.91,.855))
    # náběh křídla na trup, kryty závěsů, šachty podvozku
    d.telo('naboj',[(11.0,0,-1.35,.10,.06),(12.2,0,-1.25,1.52,.48),(14,0,-1.22,1.72,.56),(17,0,-1.22,1.74,.56),(19.2,0,-1.22,1.55,.50),(21.3,0,-1.25,.12,.10)],n=40,ns=26,t='kov',col=(.73,.74,.76))
    for x in(4.9,8.0,11.1):
        for z in(-1,1):
            g=KR.g(x);c=g[1]-g[0];sz=g[0]+.72*c;y=g[2]-.06*c*g[3]/.1;d.telo('zaves',[(sz-.9,x,y-.02,.01,.02),(sz-.3,x,y-.05,.06,.10),(sz+.5,x,y-.06,.06,.10),(sz+1.35,x,y-.02,.01,.02)],strana=z,n=14,ns=10,t='kov',col=(.70,.71,.73))
    for z in(-1,1):
        n='L' if z<0 else 'R';b=d.kost('dvirkaH'+n,[r_('g',(z*3.05,-1.32,16.2),(0,0,1),[(0,z*78),(.25,0),(1,0)])]);d.des('dvirkaH',[(z*3.36,-1.36,15.72),(z*3.36,-1.36,16.55),(z*3.42,-2.05,16.45),(z*3.42,-2.05,15.85)],.03,(1,0,0),t='kov',b=b,col=(.72,.73,.75));d.dt('sachtaH',np.array([[(z*2.72,-1.44,15.3),(z*2.72,-1.44,17.0)],[(z*3.38,-1.375,15.3),(z*3.38,-1.375,17.0)]]),np.broadcast_to([0,-1.,0],(2,2,3)),t='tma',col=(.07,.08,.08))
    d.noha(dict(x=3.02,s=16.16,cx=3.02,cy=-1.10,cs=16.16,yo=ZEM+.43,zdvih=.30,stoj=.45,pist=.62,g=lambda st,A:[r_('g',A,(0,0,1),[(0,st*-86),(.2,st*-86),(.8,0),(1,0)])],vahadlo=0,roz=1.18,kx=.235,r=.43,w=.27,rn=.115,vzpery=[((-.95,-.10,0),.6)],nuzky=-1,barva=(.55,.57,.58),disk=(.60,.62,.62)))
    d.pridova(dict(cy=-1.30,cs=5.21,s=5.21,yo=ZEM+.36,zdvih=.26,stoj=.45,pist=.50,uhel=100,kx=.20,r=.36,w=.20,rn=.085,vzpery=[((0,-.05,-.85),.45)],nuzky=1,svetla=(0,),barva=(.55,.57,.58),disk=(.60,.62,.62)))
    for z in(-1,1):d.dvirka('dvirkaN'+('L' if z<0 else 'R'),[(z*.33,-1.50,4.25),(z*.33,-1.55,5.55),(z*.36,-1.95,5.45),(z*.36,-1.92,4.45)],(1,0,0),((z*.33,-1.52,4.9),(0,0,1)),-z*86,[(0,1),(.18,0),(1,0)],t='kov')
    # zadní schody pod ocasem: zavřené kryjí břicho, vyklopené se opřou o zem (stav zad 0..1)
    q0,q1=24.55,27.55;y=lambda s:float(TR_.bot(s));bb=d.kost('schodyZ',[r_('zad',(0,y(q0)+.02,q0),(1,0,0),[(0,0),(1,41.5)])]);Lz=3.05;up=nrm(np.array([0,y(q1)-y(q0),q1-q0]));nn=nrm(np.cross(up,[1,0,0]));nn=-nn if nn[1]>0 else nn
    A=np.array([0,y(q0)+.02,q0]);K_=[A+(x,0,0)+up*t+nn*.02 for x,t in((-.45,0),(.45,0),(.43,Lz),(-.43,Lz))];d.des('schodyZ',K_,.05,nn,t='kov',b=bb,col=(.66,.67,.68))
    for x in(-.43,.43):d.des('schodyZ',[A+(x,0,0)+up*t-nn*h for t,h in((.02,0),(Lz,0),(Lz,.16),(.02,.16))],.04,(1,0,0),t='lak',b=bb,col=(.50,.52,.53))
    a=41.5*deg;cz,sz=math.cos(-a),math.sin(-a);Ri=np.array([[1,0,0],[0,cz,-sz],[0,sz,cz]])   # stupně jsou po vyklopení vodorovně
    for i in range(11):d.kv('schodyZ',A+up*(.25+i*.262)-nn*.09,(.80,.03,.22),Ri,t='lak',b=bb,col=(.24,.25,.26))
    X=.44;ss=np.linspace(q0+.05,q1-.05,8);d.dt('sachtaZ',np.array([[(-X,y(s)-.006,s),(X,y(s)-.006,s)] for s in ss]),np.broadcast_to([0,-1.,0],(8,2,3)),t='tma',b=d.kost('sachtaZ',[r_('zad',(0,y(q0),q0),(1,0,0),[(0,0),(1,0)])]),col=(.03,.03,.03))
    d.telo('ostruha',[(25.2,0,-1.10,.03,.02),(25.6,0,-1.08,.12,.17),(26.1,0,-.96,.10,.12),(26.5,0,-.85,.02,.02)],n=14,ns=10,t='lak',col=(.30,.31,.33))
    d.val('antena',(0,1.58,11.95),(0,1.90,12.02),.02,.014,t='ocel',col=(.25,.25,.26),n=8);d.val('antena',(0,1.89,11.98),(0,1.90,12.45),.014,.010,t='ocel',col=(.25,.25,.26),n=6);d.val('antena',(0,-1.58,8.1),(0,-2.0,8.45),.018,.010,t='ocel',col=(.3,.3,.3),n=6);d.telo('antena',[(10.5,0,-1.60,.02,.01),(10.8,0,-1.60,.06,.07),(12.0,0,-1.60,.06,.07),(12.3,0,-1.60,.02,.01)],n=12,ns=8,t='lak',col=(.5,.5,.5))
    for z in(-1,1):d.ro('krytka',[z*.26,2.10,0],[0,0,1],[(25.0,0),(25.06,.06),(25.3,.11),(25.9,.10),(26.4,.02)],t='lak',n=12,col=(.10,.17,.27))
    return d
CREM,STR,NAV=(240,234,210),(176,179,181),(20,46,64)
hl=lambda b,s_=.0:Hladka([(0,b[0][1])]+b[1:] if 0 else b,b[-1][0],(0,0))
def nater():
    a=M.Arch(TR_,CREM);S,Y=a.S,a.Y;hr=a.hr;d=a.dej;X=lambda q:(q-35)/167.;V=lambda q:(328-q)/167.
    gl=lambda B:(lambda f:(lambda s:f(np.clip(s,B[0][0],B[-1][0]))))(M.__dict__.setdefault('_p',__import__('scipy.interpolate',fromlist=['x']).PchipInterpolator)(*zip(*B)))
    top=gl([(.48,.05),(1.0,.05),(1.6,.10),(2.2,.215),(3.4,.395),(4.3,.50),(5.1,.555),(6.2,.565),(40,.565)]);bot=gl([(.95,-1.1),(1.2,-.84),(1.6,-.62),(2.2,-.40),(3.4,-.125),(4.3,-.03),(5.1,.0),(6.2,.0),(40,.0)]);lin=gl([(1.15,-.40),(1.6,-.25),(2.2,-.105),(3.4,.16),(4.3,.245),(5.1,.275),(6.2,.28),(40,.28)])
    # spodek z leštěného plechu, příď a pás v námořnické modři, v pásu tenká světlá linka
    d(hr(bot(S)-Y),STR,.88,.28)
    al=np.abs(np.arctan2(a.X,Y-TR_.ym(S)))/deg;cel=np.maximum(hr(.50-S),hr(.97-S)*hr(.06-Y));pas=np.maximum(cel,hr(S-.45)*hr(top(S)-Y)*hr(Y-bot(S)))*hr(26.2-S);d(pas,NAV,0,.34)
    d(hr(.011-np.abs(Y-lin(S)))*hr(S-1.15)*hr(25-S),(196,206,212),0,.4);d(hr(.008-np.abs(S-.43)),(150,165,175),0,.4)
    # za gondolami pás přechází ve dva klíny ke špičce ocasu
    d(a.mnoh([(26.1,.44),(30.85,.70),(26.1,.24)]),NAV,0,.34);d(a.mnoh([(26.1,.20),(30.3,.645),(26.1,-.02)]),NAV,0,.34)
    d(hr(S-25)*hr(np.interp(S,[24,26.1,30.3,31.47],[0,-.03,.58,.66])-Y),STR,.88,.28)
    a.text('AIR FRANCE',M.pis('archivo',800),6.97,.735,.37,NAV,sirka=7.25,mez=.16)
    for i,c in enumerate((NAV,(238,236,228),(178,34,38))):
        for z in(-1,1):s0=15.62+i*.36 if z<0 else 15.62+(2-i)*.36;k=.10*z*-1;d(a.mnoh([(s0+k,1.10),(s0+k+.36,1.10),(s0+.36,.74),(s0,.74)],z),c,0,.4)
    a.text('Gascogne',M.pis('yellowtail',400),2.80,-.60,.30,(168,74,48),sirka=1.95,tuk=.01)
    a.text('F-BHRN',M.pis('roboto-flex',700),27.25,.93,.22,NAV,sirka=1.40)
    for s in OKN:a.okraj(s,OY,TVO,.020,(112,122,130),0)
    for s,y,w,h in DV:a.dvere(s,y,w,h,.10)
    a.dvere(5.55,.40,.70,1.15,.10,1)
    for s in(7.25,12.86,14.62,16.47):a.dvere(s,.24,.50,.84,.10,0,c=.80,sir=.012)
    a.dvere(9.2,-1.05,1.1,.72,.1,1,c=.72);a.dvere(20.6,-.95,.9,.65,.1,1,c=.72)
    a.plechy([2.0,3.6,5.15,6.15,8.6,10.5,12.4,14.2,16.0,18.0,20.0,22.3,23.5,25.9,28.9],(-.45,-1.15),.04);a.spina(np.clip((-1.1-Y)/.3,0,1)*hr(S-9)*hr(26-S),(70,66,60),.16)
    # kýl: krémový, přes něj tmavé klíny (souřadnice odečtené z F1)
    a.kyl(KB);a.kdej(1+0*a.KS,CREM,0,.40);f=lambda P:[(30.06+(x-1150)/122.,6.0-(y-62)/158.) for x,y in P]
    a.kdej(a.kmnoh(f([(1240,162),(1130,232),(1000,338),(860,450),(738,552),(690,590),(600,634),(500,672),(300,724),(150,740),(60,751),(60,800),(750,800),(950,770),(1185,793),(1080,742),(960,704),(835,682),(872,615),(925,552),(1050,390),(1150,270)])),NAV,0,.36)
    for q in([(1182,238),(1010,420),(852,570),(716,696)],[(716,696),(880,724),(1000,750),(1110,778)]):
        q=f(q)
        for p0,p1 in zip(q[:-1],q[1:]):
            p0,p1=np.array(p0),np.array(p1);e=p1-p0;t=np.clip(((a.KS-p0[0])*e[0]+(a.KY-p0[1])*e[1])/(e@e),0,1);a.kdej(hr(.012-np.hypot(a.KS-p0[0]-t*e[0],a.KY-p0[1]-t*e[1])),(205,212,212),0,.4)
    a.kcara((29.05,1.62),(30.12,5.48),.45,.028);a.kcara((29.05,1.62),(30.5,1.62),.5,.02);a.kcara((30.12,5.48),(31.0,5.48),.5,.02);a.kcara((28.75,5.35),(30.1,5.48),.80)
    # gondoly: krémové, tmavý kruh místo znaku a psané jméno typu
    a.gond();a.gdej(1+0*a.GQ,CREM,0,.40);Lg,ob=5.25,4.2
    for i,w0 in enumerate((.25,.75)):q=np.hypot((a.GQ*Lg-1.25),(a.GW-w0)*ob);a.gdej(hr(.245-q),(58,76,92),0,.45,-1 if i==0 else 1);a.gdej(hr(.012-np.abs(q-.20)),(150,162,168),0,.45,-1 if i==0 else 1)
    a.gtext('Caravelle',M.pis('yellowtail',400),1.72,-.14,Lg,ob,.30,(70,88,104),sirka=1.95)
    for q in(.04,.24,.46,.68,.86):a.gdej(hr(.0012-np.abs(a.GQ-q),.001)*.5,(130,128,118))
    a.gdej(np.clip((a.GQ-.90)/.10,0,1)*.7,(120,112,102),.4,.5)
    a.uloz(OUT+'l68-caravelle-AFR');return a
def jat(zn='YU-AHB'):
    # Levý bok: YU-AHB „Bled“, 1966, planes.cz 1068621. Pravý bok, značka a vlajka: YU-AHA a YU-AHD (Commons). Nátěr platil od roku 1963 do roku 1985 (exyuaviation.com). Ovál na kýlu je bez nápisu.
    BI,MO_,RU,CE=(242,242,238),(44,92,146),(164,34,50),(24,26,32);a=M.Arch(TR_,BI);S,Y=a.S,a.Y;hr,d=a.hr,a.dej;I=np.interp
    lo=lambda s:I(s,[.9,2.0,3.2,5.0,25.8,30.6],[-.44,-.26,-.10,.0,.0,.60]);up=lambda s:I(s,[.9,2.16,2.38,3.2,5.0,25.8,30.6],[-.10,.07,.48,.57,.59,.59,.69])
    d(hr(lo(S)-.42*I(S,[1,4,26,31],[.8,1,1,.1])-Y),STR,.88,.28);d(hr(Y-lo(S))*hr(up(S)-Y)*hr(S-.9)*hr(30.6-S),MO_,0,.34);d(hr(Y-lo(S)+.225)*hr(lo(S)-.150-Y)*hr(S-1.0)*hr(29.9-S),RU,0,.4)
    d(hr(.99-S),CE,0,.5);d(a.mnoh([(.9,-.04),(1.3,.005),(2.14,.115),(2.14,.16),(1.35,.14),(.9,.14)]),CE,0,.5)      # černý kryt radaru a matný klín pod skly
    f=M.pis('marcellus',400);a.text('JUGOSLOVENSKI AEROTRANSPORT',f,7.85,.735,.27,RU,strana=-1,sirka=9.75,mez=.22,tuk=.10);a.text('YUGOSLAV AIRLINES',f,11.6,.72,.30,RU,strana=1,sirka=6.2,mez=.14,sklon=.24,tuk=.07)
    a.text('Bled',M.pis('damion',400),4.35,-.84,.34,CE,strana=-1,sirka=.95,tuk=.02);a.text(zn,M.pis('roboto-flex',700),28.05,.92,.23,(30,34,44),sirka=1.32)
    for s in OKN:a.okraj(s,OY,TVO,.022,(176,186,194),0)
    for s,y,w,h in DV:a.dvere(s,y,w,h,.10)
    a.dvere(5.55,.40,.70,1.15,.10,1)
    for s in(7.25,12.86,14.62,16.47):a.dvere(s,.24,.50,.84,.10,0,c=.80,sir=.012)
    a.dvere(9.2,-1.05,1.1,.72,.1,1,c=.72);a.dvere(20.6,-.95,.9,.65,.1,1,c=.72);a.plechy([2.0,3.6,5.15,6.15,8.6,10.5,12.4,14.2,16.0,18.0,20.0,22.3,23.5,25.9,28.9],(-.45,-1.15),.03);a.spina(np.clip((-1.1-Y)/.3,0,1)*hr(S-9)*hr(26-S),(70,66,60),.16)
    a.kyl(KB);a.kdej(1+0*a.KS,BI,0,.40);hrana=lambda y:.30+I(y,[1.60,1.90,2.10,2.42,2.70,3.41,4.22,5.03,5.50,6.01],[22.9,24.2,25.0,25.9,26.35,26.95,27.72,28.50,28.98,29.52]);a.kdej(hr(a.KY-2.25)*hr(a.KS-hrana(a.KY)),MO_,0,.36);a.kdej(hr(a.KY-5.93),CE,0,.5)
    q=np.hypot((a.KS-29.62)/.98,(a.KY-4.18)/.72);a.kdej(hr((1.10-q)*.6),BI,0,.4);a.kdej(hr((1-q)*.6),(178,38,38),0,.4)
    for i,c in enumerate(((176,34,40),(240,240,236),(30,62,128))):a.kdej(hr(a.KS-27.86)*hr(28.42-a.KS)*hr(a.KY-1.72-i*.11)*hr(1.83+i*.11-a.KY),c,0,.45)      # jugoslávská vlajka: modrá, bílá, červená a hvězda
    w=np.arctan2(a.KS-28.14,a.KY-1.885);a.kdej(hr(.062+.030*np.cos(5*w)-np.hypot(a.KS-28.14,a.KY-1.885),.006),(190,30,38),0,.45)
    a.kcara((29.05,1.62),(30.12,5.48),.45,.028);a.kcara((29.05,1.62),(30.5,1.62),.5,.02);a.kcara((30.12,5.48),(31.0,5.48),.5,.02)
    a.gond();a.gdej(1+0*a.GQ,(184,187,189),.86,.30);a.gtext('Caravelle',M.pis('yellowtail',400),1.5,-.16,5.25,4.2,.34,(40,48,62),sirka=2.2)
    for q in(.04,.24,.46,.68,.86):a.gdej(hr(.0012-np.abs(a.GQ-q),.001)*.5,(130,128,118))
    a.gdej(np.clip((a.GQ-.90)/.10,0,1)*.7,(120,112,102),.4,.5);a.uloz(OUT+'l68-caravelle-JAT')
def sabena(zn='OO-SRF'):
    # OO-SRC, Liverpool 26. 11. 1964 (Commons); v dubnu 1969 létala OO-SRF pořád v tomto prvním nátěru, odtud i místo značky (skystef.be). Verze VI-N je zvenku stejná jako III. Písmeno S na kýlu a znak na gondole vynechány.
    BI,NA=(241,240,235),(24,42,98);PC=__import__('scipy.interpolate',fromlist=['x']).PchipInterpolator;gl=lambda B:(lambda f:(lambda s:f(np.clip(s,B[0][0],B[-1][0]))))(PC(*zip(*B)));a=M.Arch(TR_,BI);S,Y=a.S,a.Y;hr,d=a.hr,a.dej
    bot=gl([(.55,-1.05),(1.0,-.97),(1.8,-.78),(3.0,-.46),(4.4,-.16),(6.0,-.05),(25.5,-.05),(28.5,.34),(31.0,.70)]);top=gl([(.45,.10),(1.0,.08),(1.6,.11),(2.3,.18),(3.4,.36),(4.6,.50),(6.0,.55),(25.5,.55),(28.5,.66),(31.0,.76)])
    d(hr(bot(S)-.075-Y),STR,.88,.28);d(hr(top(S)-Y)*hr(Y-bot(S))*hr(S-.5)*hr(31.0-S),NA,0,.34);d(hr(.020-np.abs(Y-top(S)-.055))*hr(S-2.6)*hr(30.6-S),NA,0,.4);d(hr(.66-S),(24,25,28),0,.5)
    a.text('SABENA',M.pis('archivo',700),9.75,.84,.44,NA,sirka=5.5,mez=1.05);a.text('BELGIAN WORLD AIRLINES',M.pis('archivo',600),3.3,.13,.115,BI,sirka=1.75,mez=.1)
    a.text(zn,M.pis('roboto-flex',600),28.15,.43,.16,BI,sirka=.98)
    for st in(-1,1):
        for i,c in enumerate(((28,28,30),(238,200,48),(206,36,44))):s0=7.5+i*.33 if st<0 else 7.5+(2-i)*.33;d(a.mnoh([(s0,1.32),(s0+.33,1.32),(s0+.33,.90),(s0,.90)],st),c,0,.4)
    for s in OKN:a.okraj(s,OY,TVO,.026,(196,190,160),0)
    for s,y,w,h in DV:a.dvere(s,y,w,h,.10)
    a.dvere(5.55,.40,.70,1.15,.10,1)
    for s in(7.25,12.86,14.62,16.47):a.dvere(s,.24,.50,.84,.10,0,c=.80,sir=.012)
    a.dvere(9.2,-1.05,1.1,.72,.1,1,c=.72);a.dvere(20.6,-.95,.9,.65,.1,1,c=.72);a.plechy([2.0,3.6,5.15,6.15,8.6,10.5,12.4,14.2,16.0,18.0,20.0,22.3,23.5,25.9,28.9],(-.45,-1.15),.03);a.spina(np.clip((-1.1-Y)/.3,0,1)*hr(S-9)*hr(26-S),(70,66,60),.16)
    a.kyl(KB);a.kdej(1+0*a.KS,BI,0,.40);hrana=lambda y:np.interp(y,[1.60,1.90,2.10,2.42,2.70,3.41,4.22,5.03,5.50,6.01],[22.9,24.2,25.0,25.9,26.35,26.95,27.72,28.50,28.98,29.52]);a.kdej(hr(a.KY-1.62)*hr(a.KS-hrana(a.KY)-.17),NA,0,.36);a.ktext('Caravelle',M.pis('yellowtail',400),27.95,1.86,.36,BI,sirka=1.9)
    a.kcara((29.05,1.62),(30.12,5.48),.60,.028);a.kcara((29.05,1.62),(30.5,1.62),.6,.02);a.kcara((30.12,5.48),(31.0,5.48),.6,.02)
    a.gond();a.gdej(1+0*a.GQ,(226,227,224),.15,.38);w=np.minimum(np.abs(a.GW-.25),np.abs(a.GW-.75));a.gdej(hr((.15*np.clip(1-(a.GQ-.05)/.62,0,1)**.8-w),.004)*hr(a.GQ-.045,.004),NA,0,.38);a.gdej(hr(.0045-np.abs(w-.15*np.clip(1-(a.GQ-.05)/.62,0,1)**.8-.014),.003)*hr(a.GQ-.045,.004)*hr(.70-a.GQ),NA,0,.4)
    for q in(.04,.24,.46,.68,.86):a.gdej(hr(.0012-np.abs(a.GQ-q),.001)*.5,(130,128,118))
    a.gdej(np.clip((a.GQ-.88)/.12,0,1)*.7,(120,112,102),.4,.5);a.uloz(OUT+'l68-caravelle-SAB')
def detaily(at):
    for n in('kh','kd'):
        at.plechy(n,KR,(3.0,4.9,6.4,8.0,9.6,11.2,12.9,14.6,16.45),(.14,.34,.55,.70),.022,seed=7);at.nabezka(n,KR,.05)
        for a,b in((2.05,4.9),(4.9,8.0),(8.0,11.15)):at.sparau(n,KR,a,b,.775);at.sparax(n,KR,a,.775,1);at.sparax(n,KR,b,.775,1)
        at.sparau(n,KR,11.25,16.45,.78);at.sparax(n,KR,16.45,.78,1)
    for n in('vh','vd'):at.plechy(n,VY,(.55,1.9,3.4,4.85),(.15,.42),.022,seed=5);at.nabezka(n,VY,.05);at.sparau(n,VY,.55,4.85,.665);at.sparax(n,VY,4.85,.665,1)
    at.uloz(OUT+ID+'-det')
def list_():
    g=lambda s:round(s-L/2,4);return dict(id=ID,typ='SE-210',L=L,SP=34.30,HH=8.65,z0=g(0),z1=g(TR_.L),pred=g(0),zad=g(L),hrbet=1.6,bricho=-1.6,trupR=1.6,
        kola=dict(m=ZEM,n=ZEM,rm=.43,rn=.36,zm=g(16.16),zn=g(5.21)),zadni=g(16.16),pridove=g(5.21),zdvihm=.30,zdvihn=.26,stoj=[.45,.45],stopa=3.02,vetrak=[MO[0],MO[1],g(21.42),.47],detail=ID+'-det',okna=[g(6.0),g(20.6)],
        konec=[17.1,-.50,g(20.3)],svetlo=[16.9,-.51,g(19.25)],zadsv=[0,.80,g(31.5)],majak=[[0,6.06,g(30.2)],[0,-1.82,g(13)]],lampy=[[-3.02,-1.55,g(15.6)],[3.02,-1.55,g(15.6)],[0,-1.95,g(5.0)]],
        dvere=[dict(k='predni',s=5.59,x=-1.57,prah=round(.30-.79-ZEM,2),w=.72,h=1.58,schody='nizke'),dict(k='ocas',s=24.55,x=0,prah=round(float(TR_.bot(24.55))-ZEM,2),w=.9,h=1.9,schody='vlastni')],naklad=dict(s=9.2,x=1.3,prah=round(-1.05-.36-ZEM,2),odhad=True),vahadlo=.62,zmereno=dict(delka=32.01,rozpeti=34.30,vyska=8.65),
        pramen='Rozměry: list Caravelle III (D2). Tvar: třípohledový výkres Caravelle 3 na airwar.ru, svisle srovnaný na výšku 8,65 m. Verze VI-N, kterou létaly JAT a Sabena, vypadala zvenku stejně.',odhad=['rozchod 6,04 m odečtený z čelního pohledu výkresu, jiný pramen uvádí 5,21 m','dveře a nákladové prostory na pravém boku','vnitřek gondoly a tvar tlumiče výtoku','znak na gondole je jen tmavý kruh'],motor=[dict(x=MO[0],s0=20.55,s1=25.7,r=.68,vstup=20.55)])
if __name__=='__main__':
    a=sys.argv[1:] or ['tvar','nater'];d=tvar()
    if 'tvar' in a:detaily(d.at);dokonci(d,OUT,ID,list_())
    if 'nater' in a:nater();jat();sabena();print('nátěr')
    if 'SAB' in a:sabena()
    if 'JAT' in a:jat()
