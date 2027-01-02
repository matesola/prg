# Douglas DC-6B, Aéromaritime F-BGOB. Míry: 32,18 × 35,81 × 8,74 m.
# Tvar: trup, křídlo, gondoly a ocas podle měr otevřeného modelu FlightGear DC-6 (jen míry, žádná síť); křídlo s motory a podvozkem je o 1,04 m vzadu proti modelu, aby rozvor vyšel na 11,0 m verze B (ověřeno na výkresu DC-6 s vložkou 1,52 m před křídlem a na snímku F-BGOB).
# Nátěr: F-BGOB, Praha-Ruzyně, květen 1968, Míla Daniel, planes.cz 1007248 (černobílý); barvy podle F-BHMR (Liverpool, 14. 5. 1968) a F-BGSL (11. 8. 1967) na Commons. Znak na kýlu je jen kruh se zeměkoulí, bez nápisu.
import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from casti import *
import malba as M
from scipy.interpolate import PchipInterpolator as PI
from tu104 import rez
ID='r68-dc6';L=32.18;OUT='/tmp/fg/out/';ZEM=-3.45
TR_=Trup([(0,-.46,-.46,0,-.46),(.03,-.32,-.60,.13,None),(.09,-.20,-.72,.21,None),(.2,-.06,-.86,.30,None),(.44,.14,-1.04,.44,None),(.67,.25,-1.16,.55,None),(.93,.34,-1.26,.67,-.44),(1.31,.44,-1.38,.81,-.42),(1.70,.54,-1.48,.94,-.38),(1.95,.86,-1.53,1.01,-.32),(2.25,1.13,-1.58,1.08,-.25),(2.63,1.33,-1.63,1.17,-.18),(3.2,1.49,-1.70,1.29,-.10),(3.8,1.59,-1.75,1.38,-.05),(4.6,1.67,-1.78,1.47,-.02),(5.6,1.73,-1.78,1.53,0),(7.5,1.78,-1.78,1.58,0),(18.8,1.78,-1.78,1.58,0),(20.4,1.75,-1.75,1.56,0),(21.9,1.71,-1.67,1.52,0),(23.45,1.65,-1.52,1.47,.02),(25.5,1.50,-1.27,1.33,.07),(26.9,1.27,-1.08,1.10,.08),(28.3,.95,-.84,.81,.05),(29.7,.62,-.58,.51,0),(30.9,.35,-.35,.28,0),(31.8,.15,-.15,.12,0),(32.12,.05,-.05,.04,0),(32.18,0,0,0,0)])
OKN=[4.95,5.98,8.90,9.98,11.06,12.14,13.22,14.30,15.38,16.46,20.10,21.12,22.15,23.20];OY=.24;OK_=zaobl(.44,.44,.09,4)
DV=[(18.55,.20,.95,1.88)]
KR=Kridlo(zakonci(rez([(.9,10.72),(2.25,10.86),(17.9,12.47)],[(.9,16.35),(2.25,16.19),(17.9,14.18)],[(.9,-1.22),(2.25,-1.10),(17.9,.80)],[(1,.15),(8,.14),(17.9,.11)],(.9,2.25,6.0,10.6,14.5,17.9)),.70,6,zkos=.42),.02)
VY=Kridlo(zakonci(rez([(.1,27.25),(7.09,29.04)],[(.1,31.05),(7.09,30.42)],[(0,.0),(8,.0)],[(0,.12),(8,.10)],(.1,7.09)),.50,6,zkos=.45),0.)
KY=Kridlo(zakonci([(.3,26.9,31.45,0,.10),(1.8,27.0,31.27,0,.10),(2.6,27.55,31.12,0,.105),(3.29,27.97,31.03,0,.105),(3.99,28.22,30.96,0,.10),(4.65,28.38,30.88,0,.10),(5.29,28.52,30.80,0,.09)],.42,6,zkos=.5),0.,svisle=True)
KB=(.2,5.4,23.8,31.6);MOT=[(3.855,-.72,7.84),(8.08,-.365,8.73)]
def tvar():
    d=Letadlo(L,TR_);d.at=at=M.Detaily((18.1,10.4,16.6),(7.25,27.0,31.3));tr=TR_;d.plast(n=80,hus=(.01,.05,.13,.3,.55,.8,1.1,1.5,1.8,2.1,2.4,2.9,32.0,32.15),dv=[(*q,-1) for q in DV])
    for s in OKN:
        for st in(-1,1):d.okno(s,OY,st,OK_)
    for z in(-1,1):        # čelní skla do V, na boku dvě
        hr=lambda s,al:(s,z*(math.pi-al*deg));K=lambda s,y:(s,tr.uhelY(s,y,z));d.ctver([hr(1.72,2),hr(2.10,1.8),hr(2.18,25),hr(1.82,35)]);d.ctver([hr(1.85,39),hr(2.22,28.5),K(2.40,1.00),K(2.14,.58)],nn=5);d.ctver([K(2.20,.57),K(2.47,1.00),K(2.76,1.00),K(2.74,.55)],nn=5);d.ctver([K(2.82,.55),K(2.84,1.00),K(3.16,.98),K(3.16,.58)],nn=5)
    d.kridla(KR,.9,17.9,at.uv('k'),[(2.05,3.10,.72,.35,42),(4.65,10.55,.72,.35,42)],(10.75,17.0,.74));d.kridla(VY,.1,7.09,at.uv('v'),[],(1.0,6.5,.56),jm='vyskovka',vych=20)
    ku=d.kyluv(KB);kuv=lambda X,U,z,P:ku(P,z);d.smerovka(KY,kuv,.3,.72,4.75,5.29,.56,25)
    hr_=Hladka([(0,1.57),(1.5,1.60),(2.3,1.78),(2.9,2.14),(3.35,2.55),(3.75,3.05),(4.1,3.6)],4.1,(0,0));sl=np.linspace(24.2,28.3,28);v=np.linspace(-1,1,17);S,Vv=np.meshgrid(sl,v,indexing='ij');h=hr_(sl-24.2);w=np.interp(sl,[24.2,24.8,26.5,28.3],[.03,.08,.20,.26]);P=np.stack([w[:,None]*np.sin(Vv*np.pi/2),.9+(h[:,None]-.9)*np.sqrt(np.maximum(0,1-np.abs(Vv)**2.3)),S],-1);N=normaly(P);N=np.where(N[...,1:2]<0,-N,N)
    for a,b,z in((0,9,-1),(8,17,1)):d.sit('hrbet',P[:,a:b],N[:,a:b],ku(P[:,a:b],z),lak=True,mat='lak')
    KOV=(.73,.74,.76)
    for z in(-1,1):        # Pratt & Whitney R-2800: dvouhvězda pod leštěným krytem, žaluzie, gondola
        for i,(x,y,sp) in enumerate(MOT):
            n=('L' if z<0 else 'R')+('' if i==0 else '2');a=sp+.17;C=np.array([z*x,y,0]);d.telo('gondola',[(a+.03,x,y,.57,.57),(a+.10,x,y,.635,.635),(a+.40,x,y,.715,.72),(a+.95,x,y,.765,.775),(a+1.45,x,y,.775,.785)],strana=z,n=40,ns=18,uv=d.gon(z,a,a+1.5),lak=True,mat='lak',ob=(1,0))
            d.ro('vstup',C,[0,0,1],[(a+.12,.52),(a+.02,.525),(a-.02,.55),(a+.0,.58),(a+.06,.61),(a+.12,.642)],t='hlinik',n=40,col=(.84,.85,.86));d.ro('vstup',C,[0,0,1],[(a+.62,.0),(a+.62,.52),(a+.12,.52)],t='tma',n=34,col=(.05,.05,.055));d.ro('hlava',C,[0,0,1],[(a-.02,.20),(a+.16,.25),(a+.55,.28)],t='ocel',n=22,col=(.38,.39,.41))
            for q in range(9):w_=q*2*np.pi/9;f=np.array([math.cos(w_),math.sin(w_),0]);d.val('valce',C+f*.22+(0,0,a+.34),C+f*.51+(0,0,a+.34),.085,.10,t='ocel',n=10,col=(.22,.22,.23))
            d.ro('zaluzie',C,[0,0,1],[(a+1.43,.775),(a+1.62,.79),(a+1.62,.72),(a+1.44,.70)],t='kov',n=40,col=KOV);d.ro('zaluzie',C,[0,0,1],[(a+1.50,.70),(a+1.72,.66)],t='tma',n=36,col=(.05,.05,.055))
            if i:gs=[(a+1.45,x,y,.68,.70),(a+2.2,x,y-.01,.70,.74),(a+3.2,x,y-.05,.62,.70),(a+4.0,x,y-.10,.55,.58),(a+4.7,x,y-.20,.45,.42),(a+5.2,x,y-.29,.22,.22),(a+5.5,x,y-.34,.03,.03)];d.telo('bryla',gs,n=34,ns=30,strana=z,t='kov',col=KOV,ob=(0,1))
            else:
                gs=[(a+1.45,x,y-.02,.68,.72),(9.9,x,y-.12,.71,.84),(11.0,x,y-.16,.70,.88),(12.2,x,y-.20,.68,.84),(13.2,x,y-.24,.62,.74),(14.1,x,y-.28,.48,.52),(14.9,x,y-.33,.22,.24),(15.2,x,y-.36,.03,.03)];Sg=np.r_[np.linspace(a+1.45,10.6,7),np.linspace(10.6,13.9,14)[1:],np.linspace(13.9,15.2,8)[1:]];k=dict(strana=z,t='kov',col=KOV,ob=(0,1))
                d.telo('bryla',gs,S=Sg,n=26,w0=.13,w1=.87,**k);d.telo('bryla',gs,S=Sg[:7],n=10,w0=-.13,w1=.13,**k);d.telo('bryla',gs,S=Sg[19:],n=10,w0=-.13,w1=.13,**k);d.telo('sachta',[(s_,x_,y_,rx*.95,ry*.95) for s_,x_,y_,rx,ry in gs],S=Sg[6:21],n=20,w0=.13,w1=.87,strana=z,ob=(0,1),t='tma',col=(.08,.09,.085),obr=True)
                for q in(-1,1):xa=x*z+q*.50;b=d.kost(f"dvirka{'V' if q==z else 'I'}{n}",[r_('g',(xa,y-.72,12),(0,0,1),[(0,0),(.18,q*88),(.999,q*88)])]);w0,w1=(0,.13) if q<0 else (-.13,0);d.telo('dvirka',[(s_,z*x_,y_,rx,ry) for s_,x_,y_,rx,ry in gs],S=Sg[6:20],n=7,w0=w0,w1=w1,strana=1,ob=(0,1),t='kov',col=KOV,b=b)
            d.telo('sani',[(a+.55,x,y+.70,.05,.03),(a+.72,x,y+.79,.17,.13),(a+1.6,x,y+.80,.17,.13),(a+2.8,x,y+.68,.04,.03)],strana=z,n=16,ns=12,t='kov',col=KOV);d.ro('sani',[z*x,y+.79,0],[0,0,1],[(a+.69,0),(a+.69,.10)],t='tma',n=12,col=(.03,.03,.03));d.telo('sani2',[(a+1.0,x,y-.74,.05,.03),(a+1.2,x,y-.84,.28,.16),(a+2.1,x,y-.90,.28,.18),(a+3.0,x,y-.92,.04,.03)],strana=z,n=18,ns=12,t='kov',col=KOV)
            for q in(-1,1):d.ro('vyfuk',[z*x+q*.66,y+.12,0],[0,0,1],[(a+1.55,.085),(a+2.05,.075),(a+2.04,.06),(a+1.7,.0)],t='ocel',n=12,col=(.28,.20,.16))
            d.vrtule(n,z*x,y,sp,2.05,rs=.30,kl=.56,lop=3,barva=(.42,.43,.44),spin=(.72,.73,.74))
        d.telo('naboj',[(10.0,.5,-1.30,.05,.04),(10.9,.6,-1.24,.78,.36),(12.6,.7,-1.16,1.05,.54),(14.6,.7,-1.12,1.12,.54),(16.4,.6,-1.08,.98,.44),(18.0,.5,-1.02,.72,.28),(19.6,.45,-.98,.10,.05)],strana=z,n=30,ns=26,ob=(0,0),w0=-.1,w1=.55,t='kov',col=KOV)
    d.noha(dict(x=3.855,s=13.45,cx=3.855,cy=-.98,cs=13.25,yo=ZEM+.58,zdvih=.34,stoj=.45,pist=.70,g=lambda st,A:[r_('g',A,(1,0,0),[(0,95),(.2,95),(.8,0),(1,0)])],nos=2,kx=.29,r=.58,w=.35,rn=.125,vzpery=[((0,-.05,-1.0),.55)],nuzky=1,barva=(.62,.64,.64),disk=(.62,.64,.64)))
    d.pridova(dict(cy=-.95,cs=3.0,s=2.58,yo=ZEM+.54,zdvih=.30,stoj=.45,pist=.80,uhel=86,kx=.0,kola=(0,),r=.54,w=.34,rn=.10,vzpery=[((0,-.25,.75),.45)],nuzky=1,barva=(.62,.64,.64),disk=(.62,.64,.64)))
    for z in(-1,1):d.dvirka('dvirkaN'+('L' if z<0 else 'R'),[(z*.36,-1.02,.72),(z*.36,-1.30,1.5),(z*.36,-1.63,3.3),(z*.40,-2.05,3.2),(z*.40,-1.78,1.6),(z*.40,-1.42,.85)],(1,0,0),((z*.36,-1.40,2.0),(0,-.22,1)),-z*86,[(0,1),(.18,0),(1,0)],t='kov')
    d.des('ostruha',[(0,-.52,28.9),(0,-.38,30.5),(0,-.72,30.35),(0,-.98,29.9)],.07,(1,0,0),t='kov',col=KOV)
    for s_,y_ in((2.85,1.40),(5.1,1.68)):d.val('antena',(0,y_,s_),(0,y_+.30,s_+.03),.02,t='ocel',col=(.3,.3,.3),n=6);d.val('antena',(0,y_+.30,s_-.02),(0,y_+.33,s_+.45),.022,.012,t='ocel',col=(.3,.3,.3),n=6)
    d.val('drat',(0,1.99,5.3),(0,5.05,28.6),.006,t='ocel',col=(.3,.3,.3),n=4,vik=False)
    return d
BIL,STR,NAV,ZEL=(240,239,230),(177,180,182),(34,44,72),(40,104,66)
gl=lambda B:(lambda f:(lambda s:f(np.clip(s,B[0][0],B[-1][0]))))(PI(*zip(*B)))
def aeromaritime():
    a=M.Arch(TR_,BIL);S,Y,hr,d=a.S,a.Y,a.hr,a.dej
    hor=gl([(.2,-.10),(1.0,.25),(1.8,.52),(3.0,.56),(4.5,.56),(24,.56),(27,.50),(29.5,.34),(32,.04)]);dol=gl([(.2,-.14),(1.0,.0),(2.0,.04),(4.5,.04),(24,.04),(28,.04),(32,-.01)])
    d(hr(dol(S)-Y),STR,.86,.28);d(hr(dol(S)-Y)*hr(Y-dol(S)+.13),BIL,0,.4);d(hr(hor(S)-Y)*hr(Y-dol(S))*hr(S-.2)*hr(32-S),NAV,0,.36);d(hr(dol(S)-.13-Y)*hr(Y-dol(S)+.19)*hr(S-.3)*hr(31.5-S),ZEL,0,.38)
    al=np.abs(np.arctan2(a.X,Y-TR_.ym(S)))/deg;d(hr(S-.2)*hr(1.80-S)*hr((np.interp(S,[.2,.35,1.0,1.8],[88,68,62,52])-al)*.03),NAV,0,.7)
    d(hr(.20-S),(26,28,30),0,.55)
    a.text('AEROMARITIME',M.pis('encode-sans-expanded',800),9.60,.76,.34,(34,62,54),sirka=7.1,mez=.55,sklon=.14)
    a.text('F-BGOB',M.pis('archivo',700),24.35,.20,.21,BIL,sirka=1.05)
    for s in OKN:a.okraj(s,OY,OK_,.026,(190,194,196),0)
    for q in DV:a.dvere(*q,r=.16)
    a.dvere(3.75,.05,.72,1.55,.14,1);a.dvere(7.2,-.02,1.35,1.75,.14,1)
    for s,w in((8.2,1.1),(20.9,1.1)):a.dvere(s,-.98,w,.85,.10,1,c=.72)
    a.plechy([.95,2.9,4.3,6.5,7.9,9.5,11.6,13.7,15.8,17.9,19.4,21.6,23.8,25.8,27.8,29.6],(1.25,-.55,-1.2),.030);a.spina(np.clip((-.95-Y)/.3,0,1)*hr(S-9)*hr(27-S),(70,66,60),.22)
    a.kyl(KB);a.kdej(1+0*a.KS,BIL,0,.42)
    q=np.hypot(a.KS-28.95,a.KY-2.05);T_=(34,46,44);a.kdej(hr(.74-q),T_,0,.42);a.kdej(hr(.68-q)*hr(q-.63),BIL,0,.42);e=np.hypot(a.KS-28.95,a.KY-2.18);a.kdej(hr(.36-e),BIL,0,.42);a.kdej(hr(.33-e),T_,0,.42)   # místo znaku jen zeměkoule v kruhu
    for w in(.12,.24):a.kdej(hr(.33-e)*hr(.012-np.abs(np.hypot((a.KS-28.95)/w*.33,(a.KY-2.18))-.33),.012),BIL,0,.42)
    a.kdej(hr(.33-e)*np.maximum(hr(.008-np.abs(a.KY-2.18)),hr(.008-np.abs(a.KS-28.95))),BIL,0,.42);a.ktext('DC-6B',M.pis('archivo',600),29.35,4.72,.13,(50,54,58),sirka=.62)
    for p,q,c,si in(((29.35,.72),(29.78,4.75),.5,.026),((29.35,.72),(31.4,.72),.5,.02),((29.78,4.75),(30.85,4.75),.5,.018),((29.55,2.6),(31.1,2.6),.75,.012)):a.kcara(p,q,c,si)
    a.gond();a.gdej(1+0*a.GQ,(192,195,197),.90,.22)
    for q in(.10,.52,.95):a.gdej(hr(.003-np.abs(a.GQ-q),.002)*.7,(112,114,116))
    a.uloz(OUT+'l68-dc6-AEM')
def detaily(at):
    for n in('kh','kd'):
        at.plechy(n,KR,(2.05,3.1,4.65,6.8,9.2,10.6,12.8,15.0,17.0),(.13,.32,.52),.026,seed=37);at.nabezka(n,KR,.05,c=(70,72,74),kov=.1,dr=.7)
        for a,b,u in((2.05,3.10,.72),(4.65,10.55,.72),(10.75,17.0,.74)):at.sparau(n,KR,a,b,u);at.sparax(n,KR,a,u,1);at.sparax(n,KR,b,u,1)
    for n in('vh','vd'):at.plechy(n,VY,(1.0,2.8,4.7,6.5),(.15,.38),.026,seed=5);at.nabezka(n,VY,.05,c=(70,72,74),kov=.1,dr=.7);at.sparau(n,VY,1.0,6.5,.565);at.sparax(n,VY,1.0,.565,1);at.sparax(n,VY,6.5,.565,1)
    at.uloz(OUT+ID+'-det')
def list_():
    g=lambda s:round(s-L/2,4);return dict(id=ID,typ='DC-6B',vrtulovy=1,L=L,SP=35.81,HH=8.74,z0=g(0),z1=g(L),pred=g(0),zad=g(L),hrbet=1.78,bricho=-1.78,trupR=1.58,
        kola=dict(m=ZEM,n=ZEM,rm=.58,rn=.54,zm=g(13.45),zn=g(2.58)),zadni=g(13.45),pridove=g(2.58),zdvihm=.34,zdvihn=.30,stoj=[.45,.45],stopa=3.855,vetrak=[MOT[0][0],MOT[0][1],g(MOT[0][2]),2.05],vrtule=[[x,y,2.05] for x,y,_ in MOT],detail=ID+'-det',okna=[g(4.6),g(23.6)],
        konec=[17.85,.80,g(13.9)],svetlo=[17.5,.78,g(12.42)],zadsv=[0,0,g(32.2)],majak=[[0,5.34,g(29.8)],[0,-1.86,g(12.0)]],lampy=[[-6.0,-.75,g(11.2)],[6.0,-.75,g(11.2)],[0,-1.9,g(2.3)]],
        dvere=[dict(k='zadni',s=q[0],x=-float(abs(TR_.bod(q[0],TR_.uhelY(q[0],q[1],-1))[0])),prah=round(q[1]-q[3]/2-ZEM,2),w=q[2],h=q[3]) for q in DV],naklad=dict(s=8.2,x=1.20,prah=round(-.98-.42-ZEM,2),odhad=True),vahadlo=.0,zmereno=dict(delka=32.18,rozpeti=35.81,vyska=8.74),
        pramen='Rozměry: Douglas DC-6B. Tvar: míry modelu FlightGear DC-6, rozvor a poloha křídla podle výkresu DC-6 na airwar.ru a vložky verze B. Nátěr a značka: F-BGOB, Praha-Ruzyně, květen 1968, Míla Daniel, planes.cz 1007248.',odhad=['snímek je černobílý, barvy jsou podle F-BHMR a F-BGSL téže společnosti','znak na kýlu je zjednodušený na zeměkouli v kruhu','dveře na pravém boku podle F-BGSL','charterová společnost, v pravidelných řádech není'],motor=[dict(x=x,s0=s-.56,s1=s+6.0,r=2.05,vstup=s) for x,_,s in MOT])
if __name__=='__main__':
    a=sys.argv[1:] or ['tvar','nater'];d=tvar()
    if 'tvar' in a:detaily(d.at);dokonci(d,OUT,ID,list_())
    if 'nater' in a:aeromaritime();print('nátěr')
