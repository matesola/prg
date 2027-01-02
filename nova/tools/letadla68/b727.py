# Boeing 727-30C, Lufthansa D-ABIO. Míry: 40,59 × 32,92 × 10,36 m (Boeing, řada 100).
# Tvar: otevřený model FlightGear 727-230 po odečtení dvou vložek trupu po 3,05 m (jen míry, žádná síť), polohy oken, motorů a kýlu zkontrolované proti snímku D-ABIO z Ruzyně.
# Nátěr: D-ABIO, Praha-Ruzyně, květen 1968, Míla Daniel, planes.cz 1001937 (jen předloha k pohledu). Jeřáb na kýlu je vynechaný, zůstává žluté pole.
import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from casti import *
import malba as M
from scipy.interpolate import PchipInterpolator as PI
from tu104 import rez
ID='r68-b727';L=40.59;OUT='/tmp/fg/out/';ZEM=-3.33
TR_=Trup([(0,-.52,-.52,0,-.52),(.04,-.38,-.67,.14,None),(.15,-.24,-.79,.26,None),(.41,-.05,-.95,.41,None),(.8,.13,-1.11,.59,None),(1.22,.29,-1.27,.76,None),(1.72,.46,-1.42,.93,None),(1.95,.66,-1.48,1.01,None),(2.3,.93,-1.57,1.11,None),(2.7,1.13,-1.67,1.20,-.25),(3.2,1.30,-1.76,1.31,-.19),(4.0,1.48,-1.87,1.46,-.11),(5.0,1.63,-1.95,1.62,-.03),(6.5,1.80,-2.0,1.77,.06),(8.5,1.93,-2.01,1.86,.11),(11,2.0,-2.01,1.88,.13),(13,2.01,-2.01,1.88,.13),(23.0,2.01,-2.01,1.88,.13),(24.6,1.97,-1.93,1.84,.14),(25.6,1.86,-1.80,1.69,.15),(28.25,1.42,-1.38,1.38,.09),(30.8,1.03,-.92,1.04,.07),(33.5,.62,-.49,.62,.07),(33.95,.55,-.42,.54,.07),(34.0,.07,.07,0,.07)])
OKN=[6.02+i*.508 for i in range(13)]+[14.10+i*.508 for i in range(20)];OY=.55;OK_=zaobl(.235,.33,.095,4)
DV=[(4.86,.42,.86,1.83)]
KR=Kridlo(zakonci(rez([(1.0,13.55),(2.5,14.72),(16.46,24.68)],[(1.0,22.85),(6.4,22.92),(16.46,27.22)],[(1.0,-1.42),(6.4,-1.14),(16.46,-.62)],[(1,.125),(6.4,.11),(16.46,.09)],(1.0,2.5,6.4,11.5,16.46)),.35,5),.015)
VY=Kridlo(zakonci(rez([(.1,33.95),(5.45,37.78)],[(.1,38.1),(5.45,39.62)],[(.1,6.32),(5.45,6.24)],[(0,.10),(8,.09)],(.1,5.45)),.26,5),0.)
KY=Kridlo([(1.0,27.4,33.98,0,.085),(2.1,28.2,35.05,0,.09),(3.5,29.35,36.45,0,.095),(5.8,32.25,38.55,0,.095),(6.6,33.25,39.2,0,.08)],0.,svisle=True)
KB=(1.0,7.4,24.0,40.7);MO=(2.72,.38);M0=24.3
def tvar():
    d=Letadlo(L,TR_);d.at=at=M.Detaily((16.6,13.4,27.4),(5.6,33.8,39.8));tr=TR_;d.plast(n=84,hus=(.02,.08,.2,.6,1.0,1.5,1.8,2.1,2.5,2.9,3.5,33.7,33.9),dv=[(*q,-1) for q in DV])
    for s in OKN:
        for st in(-1,1):d.okno(s,OY,st,OK_)
    for z in(-1,1):        # přední sklo jako 707: dvě čelní, šikmé a boční, nad nimi okénka
        hr=lambda s,al:(s,z*(math.pi-al*deg));K=lambda s,y:(s,tr.uhelY(s,y,z));d.ctver([hr(1.78,2),hr(2.24,1.8),hr(2.30,27),hr(1.86,37)]);d.ctver([hr(1.90,41),hr(2.34,31),K(2.72,.84),K(2.38,.36)]);d.ctver([K(2.47,.37),K(2.80,.84),K(3.10,.84),K(3.00,.40)]);d.ctver([K(3.09,.41),K(3.19,.83),K(3.62,.73),K(3.55,.45)],nn=5)
        d.ctver([K(2.62,.91),K(2.74,1.02),K(3.00,1.05),K(2.92,.92)],nn=4);d.ctver([K(3.00,.92),K(3.08,1.05),K(3.32,1.03),K(3.24,.92)],nn=4)
    d.kridla(KR,1.0,16.46,at.uv('k'),[(1.95,6.3,.74,.75,40),(7.65,12.7,.725,.50,40)],(12.85,15.9,.745));d.kridla(VY,.1,5.45,at.uv('v'),[],(.55,5.1,.70),jm='vyskovka',vych=18)
    ku=d.kyluv(KB);kuv=lambda X,U,z,P:ku(P,z);d.smerovka(KY,kuv,1.0,1.55,5.8,6.6,.745,22)
    # prostřední motor: vstup nad trupem, hřbet kanálu přechází do kýlu
    lem=[(24.16,0,2.86,.50,.57),(24.30,0,2.86,.56,.635),(24.7,0,2.86,.59,.67),(25.8,0,2.83,.60,.70),(27.2,0,2.70,.60,.82),(29.0,0,2.42,.57,1.02),(31.0,0,1.95,.50,1.05),(32.8,0,1.45,.42,.85),(33.95,0,1.0,.33,.55)]
    for z,w0,w1 in((-1,0,.5),(1,.5,1)):d.telo('hrbet',lem,n=22,ns=34,w0=w0,w1=w1,ob=(0,0),uv=lambda P,q,w,z=z:ku(P,z),lak=True,mat='lak')
    an=np.linspace(0,2*np.pi,45);ov=lambda s,rx,ry,y=2.86:np.stack([rx*np.sin(an),y-ry*np.cos(an),0*an+s],-1)
    d.dt('vstup',np.stack([ov(24.16,.50,.57),ov(24.10,.475,.545),ov(24.12,.445,.515),ov(24.26,.43,.495)]),None,t='hlinik',col=(.84,.85,.86),ven=np.array([0,2.86,24.5]));P=np.stack([ov(24.26,.43,.495),ov(25.2,.42,.48),ov(26.2,.40,.44,2.72)]);N=normaly(P);c=np.array([0,2.86,0]);N=np.where((((P-c)*[1,1,0]*N).sum(-1)>0)[...,None],-N,N);d.dt('vstup',P,N,t='mat',col=(.16,.16,.17));d.ro('vstup',[0,2.70,0],[0,0,1],[(26.2,.45),(26.2,0)],t='tma',n=24,col=(.02,.02,.022))
    for z in(-1,1):d.dt('sokl',np.array([[(z*.20,1.90,s),(z*.24,2.40,s)] for s in np.linspace(24.75,29,8)]),np.broadcast_to([float(z),0,0],(8,2,3)),t='lak',col=(.86,.86,.84))
    d.dt('sokl',np.array([[(-.20,1.90,24.75),(.20,1.90,24.75)],[(-.24,2.40,24.75),(.24,2.40,24.75)]]),np.broadcast_to([0,0,-1.],(2,2,3)),t='lak',col=(.80,.80,.79))
    C0=np.array([0,.07,0]);d.ro('tryska',C0,[0,0,1],[(33.92,.52),(34.05,.545),(34.7,.50),(35.05,.455)],t='ocel',n=36,col=(.13,.14,.17));d.vytok(0,.07,.45,35.06)
    d.telo('palec',[(33.1,0,6.56,.03,.10),(33.7,0,6.63,.17,.27),(34.8,0,6.66,.26,.37),(36.4,0,6.55,.27,.40),(38.2,0,6.37,.20,.28),(39.8,0,6.24,.07,.09),(40.05,0,6.22,.02,.02)],n=26,ns=22,t='lak',col=(.90,.89,.86),ob=(1,0));d.val('antena',(0,6.22,40.0),(0,6.225,40.59),.018,.010,t='ocel',col=(.5,.5,.5),n=6)
    gx,gy=MO;a=M0
    for z in(-1,1):        # JT8D na bocích: holý kryt, tmavý obraceč
        n='L' if z<0 else 'R';C=np.array([z*gx,gy,0]);d.telo('gondola',[(a+.02,gx,gy,.545,.545),(a+.14,gx,gy,.59,.59),(a+.6,gx,gy,.65,.655),(a+1.5,gx,gy,.68,.69),(a+2.6,gx,gy,.665,.675),(a+3.5,gx,gy,.60,.61),(a+4.1,gx-.01,gy,.545,.55)],strana=z,n=44,ns=30,uv=d.gon(z,a,a+4.1),lak=True,mat='lak')
        d.ro('vstup',C,[0,0,1],[(a+1.15,.515),(a+.4,.495),(a+.12,.48)],t='mat',n=36,col=(.18,.18,.19));d.ro('vstup',C,[0,0,1],[(a+.12,.48),(a+.01,.495),(a-.03,.515),(a-.01,.538),(a+.04,.555),(a+.15,.595)],t='hlinik',n=44,col=(.84,.85,.86));d.motor(n,z*gx,gy,.515,a+1.1,.16,1,lop=27,kl=.35,kuz=(.52,.53,.55))
        e=a+4.1;c1=(.13,.14,.17);d.ro('tryska',[z*(gx-.01),gy,0],[0,0,1],[(e-.04,.545),(e+.02,.555),(e+.6,.525),(e+1.15,.455),(e+1.3,.43)],t='ocel',n=36,col=c1);d.vytok(z*(gx-.01),gy,.425,e+1.31)
        PY=Kridlo([(1.1,a+1.0,a+5.3,gy+.02,.10),(2.5,a+.95,a+4.3,gy+.02,.115)],0.,strana=z);PY.kus(d,'nosnik',1.1,2.5,0,1,uv=lambda X,U,z_,P:tuv(P,'kov'),col=(.73,.74,.76))
        d.telo('naboj',[(12.2,.3,-1.62,.05,.04),(13.3,.4,-1.52,.95,.34),(14.8,.45,-1.42,1.42,.56),(16.6,.5,-1.36,1.60,.76),(18.6,.55,-1.34,1.85,.92),(20.4,.6,-1.34,1.95,.95),(22.2,.5,-1.36,1.60,.82),(23.8,.35,-1.42,.95,.52),(25.4,.2,-1.5,.10,.10)],strana=z,n=30,ns=26,ob=(0,0),w0=-.1,w1=.5,t='kov',col=(.72,.73,.75))
        for x in(3.0,5.7,8.6,11.6):
            g=KR.g(x);c=g[1]-g[0];sz=g[0]+.73*c;y=g[2]-.04*c;d.telo('zaves',[(sz-.7,x,y+.02,.01,.02),(sz-.1,x,y-.05,.07,.11),(sz+.7,x,y-.06,.07,.11),(sz+1.5,x,y+.02,.01,.02)],strana=z,n=14,ns=10,t='kov',col=(.70,.71,.73))
        sp=lambda x,s:float(KR.bod(np.array(abs(x)),np.array((s-KR.g(abs(x))[0])/(KR.g(abs(x))[1]-KR.g(abs(x))[0])),-1)[1]);b=d.kost('dvirkaH'+n,[r_('g',(z*2.86,-1.12,20.35),(0,0,1),[(0,z*-88),(.2,z*-88),(.8,0),(1,0)])]);d.des('dvirkaH',[(z*3.20,-1.45,19.95),(z*3.20,-1.45,20.75),(z*3.20,-2.28,20.70),(z*3.20,-2.28,20.05)],.03,(1,0,0),t='kov',b=b,col=(.72,.73,.75))
        xs=np.linspace(2.45,3.15,4);ss=np.linspace(20.0,20.72,4);P=np.array([[(z*x,sp(x,s)-.012,s) for s in ss] for x in xs]);d.dt('sachtaH',P,np.broadcast_to([0,-1.,0],P.shape),t='tma',col=(.07,.08,.08));d.dvirka('dvirkaT'+n,[(z*.10,-2.30,19.1),(z*.10,-2.30,21.6),(z*1.55,-2.22,21.6),(z*1.55,-2.22,19.1)],(0,1,0),((z*.10,-2.28,20.3),(0,0,1)),z*-82,[(0,0),(.18,1),(.82,1),(1,0)],t='kov',col=(.72,.73,.75))
    d.noha(dict(x=2.86,s=20.35,cx=2.86,cy=-1.12,cs=20.35,yo=ZEM+.60,zdvih=.34,stoj=.45,pist=.60,g=lambda st,A:[r_('g',A,(0,0,1),[(0,st*-91),(.2,st*-91),(.8,0),(1,0)])],nos=2,kx=.34,r=.60,w=.42,rn=.135,vzpery=[((-.85,-.12,0),.55)],nuzky=1,barva=(.66,.68,.68),disk=(.66,.68,.68)))
    d.pridova(dict(cy=-1.55,cs=4.07,s=4.07,yo=ZEM+.40,zdvih=.28,stoj=.45,pist=.55,uhel=100,kx=.21,r=.40,w=.25,rn=.095,vzpery=[((0,-.05,-.9),.45)],nuzky=1,svetla=(0,),barva=(.66,.68,.68),disk=(.66,.68,.68)))
    for z in(-1,1):d.dvirka('dvirkaN'+('L' if z<0 else 'R'),[(z*.38,-1.70,2.6),(z*.38,-1.85,4.1),(z*.41,-2.36,4.0),(z*.41,-2.24,2.75)],(1,0,0),((z*.38,-1.78,3.35),(0,-.1,1)),-z*86,[(0,1),(.18,0),(1,0)],t='kov')
    d.des('antena',[(0,1.97,10.4),(0,1.97,10.85),(0,2.40,11.05),(0,2.40,10.82)],.03,(1,0,0),t='lak',col=(.80,.68,.34));d.des('antena',[(0,-1.98,12.6),(0,-1.98,12.95),(0,-2.33,13.15),(0,-2.33,12.95)],.03,(1,0,0),t='lak',col=(.80,.80,.79));d.telo('ostruha',[(29.3,0,-1.18,.02,.02),(29.7,0,-1.24,.09,.12),(30.2,0,-1.14,.08,.10),(30.5,0,-1.02,.02,.02)],n=12,ns=10,t='kov',col=(.6,.6,.6))
    return d
BIL,STR,NAV,ZL=(240,239,232),(178,181,183),(30,48,82),(214,172,62)
gl=lambda B:(lambda f:(lambda s:f(np.clip(s,B[0][0],B[-1][0]))))(PI(*zip(*B)))
def lufthansa():
    a=M.Arch(TR_,BIL);S,Y,hr,d=a.S,a.Y,a.hr,a.dej
    hor=gl([(2.0,.56),(3.0,.80),(4.0,.855),(6,.87),(24,.87),(28.3,.72),(31,.56),(34,.38)]);dol=gl([(1.9,.20),(3.2,.20),(6,.20),(24,.20),(28.3,.18),(31,.12),(34,.02)])
    d(hr(dol(S)-Y),STR,.86,.28);d(hr(2.0-S)*hr(.34-Y),STR,.86,.28);d(hr(hor(S)-Y)*hr(Y-dol(S))*hr(S-2.55),NAV,0,.35);d(hr(.022-np.abs(Y-dol(S)+.03))*hr(S-2.6),BIL,0,.4)
    d(hr(1.02-S),(28,30,34),0,.5);al=np.abs(np.arctan2(a.X,Y-TR_.ym(S)))/deg;d(hr(S-.98)*hr(1.82-S)*hr((np.interp(S,[1.0,1.8],[36,47])-al)*.02),(28,30,34),0,.8)
    a.text('Lufthansa',M.pis('encode-sans-expanded',700),6.95,.98,.50,NAV,sirka=4.75,mez=.03)
    a.text('Boeing 727',M.pis('archivo',600),10.0,-.33,.13,(60,64,72),sirka=1.25,strana=-1)
    for s in OKN:a.okraj(s,OY,OK_,.036,(206,208,208),0)
    for q in DV:
        a.dvere(*q,r=.16)
        A=a.obl(q[1]);x=np.abs(S-q[0])-(q[2]/2-.16);z=np.abs(A)-(q[3]/2-.16);e=np.abs(np.hypot(np.maximum(x,0),np.maximum(z,0))+np.minimum(np.maximum(x,z),0)-.16-.03);d(hr(.022-e)*a.ll*hr(Y-dol(S)),(214,216,214),0,.4);d(hr(.022-e)*a.ll*hr(dol(S)-Y),(48,54,64),0,.4)
    a.dvere(4.9,.30,.76,1.35,.14,1)
    for i in(17,20):        # dva východy nad křídlem
        A=a.obl(OY-.02);x=np.abs(S-OKN[i])-.15;z=np.abs(A)-.36;e=np.abs(np.hypot(np.maximum(x,0),np.maximum(z,0))+np.minimum(np.maximum(x,z),0)-.13);d(hr(.018-e),(206,208,208),0,.4)
    L0=a.pas(-9,9);A=a.obl(.35);x=np.abs(S-7.9)-1.55;z=np.abs(A)-.98;e=np.abs(np.hypot(np.maximum(x,0),np.maximum(z,0))+np.minimum(np.maximum(x,z),0)-.15);a.o[a.r]*=(1-.22*hr(.008-e)*a.ll)[...,None]   # nákladová vrata verze C
    for s,w in((9.4,1.35),(23.2,1.1)):a.dvere(s,-1.05,w,1.05,.12,1,c=.72)
    a.plechy([1.3,3.9,5.7,8.0,10.5,12.9,15.4,17.9,20.3,22.8,25.2,27.6,30.0,32.0],(1.45,-.35,-1.15),.026);a.spina(np.clip((-1.2-Y)/.3,0,1)*hr(S-9)*hr(30-S),(70,66,60),.18)
    a.kyl(KB);a.kdej(1+0*a.KS,BIL,0,.42);f=lambda y:np.interp(y,[2.1,3.5,5.8,6.6],[28.2,29.35,32.25,33.25]);zav=f(a.KY)+.745*(np.interp(a.KY,[2.1,3.5,5.8,6.6],[35.05,36.45,38.55,39.2])-f(a.KY))
    pol=hr(a.KY-3.72)*hr(5.18-a.KY)*hr(a.KS-28.9);a.kdej(pol*hr(zav-.06-a.KS),NAV,0,.36)
    # žluté pole: vpředu oblouk, vzadu doběhne k ose směrovky
    el=np.where(a.KS<34.35,np.hypot((a.KS-34.35)/2.15,(a.KY-4.45)/.66),np.abs(a.KY-4.45)/(.66+.07*np.clip((a.KS-34.35)/2,0,1)));a.kdej(pol*hr((1-el)*.66)*hr(zav-.06-a.KS),ZL,0,.38)
    for st in(-1,1):       # vlajka a značka pod polem
        x0=27.15 if st<0 else 28.75
        for i,c in enumerate(((34,34,36),(188,42,44),(222,180,60))):a.kdej(a.kmnoh([(x0,2.90-i*.085),(x0+.5,2.90-i*.085),(x0+.5,2.815-i*.085),(x0,2.815-i*.085)]),c,0,.42,st)
        a.ktext('D-ABIO',M.pis('archivo',600),28.05 if st<0 else 27.1,2.64,.27,(38,40,46),sirka=1.35,zarov='l',strana=st)
    for p,q,c,si in(((33.25,1.55),(36.95,5.8),.45,.028),((33.25,1.55),(34.5,1.55),.5,.02),((36.95,5.8),(38.5,5.8),.5,.02),((34.0,3.5),(36.4,3.5),.7,.014)):a.kcara(p,q,c,si)
    a.gond();a.gdej(1+0*a.GQ,(192,195,196),.84,.28);a.gtext('BOEING 727',M.pis('krona-one',400),1.25,.05,4.1,4.2,.17,(34,40,52),sirka=2.3,mez=.05,sklon=.2)
    for q in(.05,.27,.55,.80):a.gdej(hr(.0012-np.abs(a.GQ-q),.001)*.7,(116,118,120))
    a.uloz(OUT+'l68-b727-DLH')
def detaily(at):
    for n in('kh','kd'):
        at.plechy(n,KR,(1.95,4.1,6.35,7.65,10.2,12.75,14.4,15.9),(.14,.34,.52,.66),.022,seed=19);at.nabezka(n,KR,.06)
        for a,b,u in((1.95,6.3,.74),(6.4,7.6,.76),(7.65,12.7,.725),(12.85,15.9,.745)):at.sparau(n,KR,a,b,u);at.sparax(n,KR,a,u,1);at.sparax(n,KR,b,u,1)
    for a,b in((2.3,5.9),(7.8,12.4)):at.sparau('kh',KR,a,b,.60);at.sparax('kh',KR,a,.60,.72);at.sparax('kh',KR,b,.60,.72)
    for n in('vh','vd'):at.plechy(n,VY,(.55,2.2,3.8,5.1),(.15,.42),.022,seed=5);at.nabezka(n,VY,.05);at.sparau(n,VY,.55,5.1,.705);at.sparax(n,VY,.55,.705,1);at.sparax(n,VY,5.1,.705,1)
    at.uloz(OUT+ID+'-det')
def list_():
    g=lambda s:round(s-L/2,4);return dict(id=ID,typ='727',L=L,SP=32.92,HH=10.36,z0=g(0),z1=g(34),pred=g(0),zad=g(L),hrbet=2.01,bricho=-2.01,trupR=1.88,
        kola=dict(m=ZEM,n=ZEM,rm=.60,rn=.40,zm=g(20.35),zn=g(4.07)),zadni=g(20.35),pridove=g(4.07),zdvihm=.34,zdvihn=.28,stoj=[.45,.45],stopa=2.86,vetrak=[MO[0],MO[1],g(M0+1.1),.515],detail=ID+'-det',okna=[g(5.7),g(24.0)],
        konec=[16.40,-.62,g(26.0)],svetlo=[16.15,-.63,g(24.55)],zadsv=[0,6.22,g(40.1)],majak=[[0,2.09,g(14.0)],[0,-2.20,g(17.0)]],lampy=[[-2.2,-1.45,g(15.0)],[2.2,-1.45,g(15.0)],[0,-2.25,g(3.9)]],
        dvere=[dict(k='predni',s=q[0],x=-float(abs(TR_.bod(q[0],TR_.uhelY(q[0],q[1],-1))[0])),prah=round(q[1]-q[3]/2-ZEM,2),w=q[2],h=q[3]) for q in DV],naklad=dict(s=9.4,x=1.45,prah=round(-1.05-.52-ZEM,2),odhad=True),vahadlo=.0,zmereno=dict(delka=40.59,rozpeti=32.92,vyska=10.36),
        pramen='Rozměry: Boeing 727-100. Tvar: míry modelu FlightGear 727-230 bez dvou vložek trupu po 3,05 m, zkontrolované proti snímku D-ABIO z Ruzyně. Nátěr a značka: D-ABIO, Praha-Ruzyně, květen 1968, Míla Daniel, planes.cz 1001937.',odhad=['jeřáb na kýlu je vynechaný, zůstává žluté pole','pravý bok podle levého','zadní schody pod ocasem nejsou'],motor=[dict(x=MO[0],s0=M0,s1=M0+5.4,r=.68,vstup=M0)])
if __name__=='__main__':
    a=sys.argv[1:] or ['tvar','nater'];d=tvar()
    if 'tvar' in a:detaily(d.at);dokonci(d,OUT,ID,list_())
    if 'nater' in a:lufthansa();print('nátěr')
