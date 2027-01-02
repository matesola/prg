# Antonov An-24B, LOT SP-LTB. Míry: 23,53 × 29,20 × 8,32 m.
# Tvar: míry otevřeného modelu FlightGear An-24B (jen míry, žádná síť), příď, skla a nátěr podle snímku SP-LTB z Ruzyně.
# Nátěr: SP-LTB, Praha-Ruzyně, květen 1968, Míla Daniel, planes.cz 1007177 (černobílý, jen předloha k pohledu). Modrá a červená jsou z barevného snímku Il-18 téže společnosti (SP-LSB, prosinec 1967, Commons). Jeřáb v kruhu na kýlu je vynechaný.
import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from casti import *
import malba as M
from scipy.interpolate import PchipInterpolator as PI
from tu104 import rez
ID='r68-an24';L=23.53;OUT='/tmp/fg/out/';ZEM=-2.30
TR_=Trup([(0,-.44,-.44,0,-.44),(.03,-.33,-.55,.14,None),(.13,-.19,-.68,.29,None),(.31,-.06,-.80,.44,None),(.64,.12,-.95,.65,None),(1.08,.33,-1.06,.85,-.36),(1.40,.43,-1.10,.97,-.33),(1.62,.49,-1.13,1.04,-.30),(1.85,.76,-1.17,1.10,-.26),(2.10,.95,-1.20,1.17,-.22),(2.6,1.07,-1.235,1.27,-.20),(3.08,1.13,-1.25,1.34,-.19),(4.0,1.20,-1.25,1.42,-.18),(5.4,1.24,-1.25,1.45,-.17),(15.9,1.24,-1.25,1.45,-.17),(17.0,1.24,-1.15,1.41,-.12),(18.0,1.22,-.93,1.25,.0),(19.0,1.18,-.72,1.07,.12),(19.85,1.13,-.53,.90,.24),(20.75,1.07,-.25,.72,.38),(21.6,.99,.02,.53,.52),(22.3,.91,.27,.36,.62),(22.95,.83,.50,.20,None),(23.25,.76,.62,.08,None),(23.33,.69,.69,0,.69)])
OKN=[6.60+i*1.021 for i in range(9)];OY=.055;OK_=kruh(.19,20,.20)
DV=[(16.35,-.08,.75,1.40)]
KR=Kridlo(zakonci(rez([(.05,8.20),(4.42,8.26),(14.60,10.08)],[(.05,11.66),(4.42,11.60),(14.60,11.18)],[(.05,1.36),(4.42,1.35),(14.60,1.00)],[(0,.17),(5,.165),(14.6,.13)],(.05,4.42,9.3,14.60)),.45,6,zkos=.42),.02)
VY=Kridlo(zakonci(rez([(.1,20.75),(4.73,22.40)],[(.1,23.28),(4.73,23.52)],[(.1,1.10),(4.73,2.10)],[(0,.12),(8,.10)],(.1,4.73)),.35,5,zkos=.45),0.)
KY=Kridlo(zakonci([(.7,18.5,23.3,0,.10),(2.3,19.75,23.38,0,.11),(6.02,21.95,23.42,0,.10)],.28,5,zkos=.5),0.,svisle=True)
KB=(.6,6.15,15.8,23.6);MX,MY,SP_=3.90,1.01,5.64
def tvar():
    d=Letadlo(L,TR_);d.at=at=M.Detaily((14.8,8.0,11.9),(4.9,20.5,23.6));tr=TR_;d.plast(n=80,hus=(.01,.06,.2,.45,.8,1.2,1.5,1.72,1.95,2.3,2.8,23.1,23.3),dv=[(*q,-1) for q in DV])
    for s in OKN:
        for st in(-1,1):d.okno(s,OY,st,OK_)
    for z in(-1,1):        # dvě čelní skla, tři boční, za nimi oblé okno, nad nimi horní
        hr=lambda s,al:(s,z*(math.pi-al*deg));K=lambda s,y:(s,tr.uhelY(s,y,z));d.ctver([hr(1.66,2),hr(2.02,1.8),hr(2.06,31),hr(1.72,45)]);d.ctver([hr(1.74,49),hr(2.08,34.5),K(2.30,.86),K(2.10,.44)]);d.ctver([K(2.15,.44),K(2.33,.85),K(2.55,.85),K(2.58,.42)],nn=5);d.ctver([K(2.66,.42),K(2.62,.85),K(2.98,.85),K(3.06,.42)],nn=5)
        d.okno(3.38,.62,z,kruh(.17,18,.22));d.ctver([hr(2.16,24),hr(2.34,20),hr(2.50,35),hr(2.34,40)],nn=4)
    d.kridla(KR,.05,14.60,at.uv('k'),[(1.50,3.30,.70,.45,38),(4.45,9.20,.72,.40,38)],(9.3,14.1,.70));d.kridla(VY,.1,4.73,at.uv('v'),[],(.75,4.3,.62),jm='vyskovka',vych=20)
    ku=d.kyluv(KB);kuv=lambda X,U,z,P:ku(P,z);d.smerovka(KY,kuv,.7,1.28,5.65,6.02,.60,25)
    sl=np.linspace(15.95,20.0,20);v=np.linspace(-1,1,13);S,Vv=np.meshgrid(sl,v,indexing='ij');h=np.interp(sl,[15.95,17.0,19.6,20.0],[1.20,1.50,2.35,2.62]);w=np.interp(sl,[15.95,16.5,20],[.02,.06,.17]);P=np.stack([w[:,None]*np.sin(Vv*np.pi/2),.9+(h[:,None]-.9)*np.sqrt(np.maximum(0,1-np.abs(Vv)**2.3)),S],-1);N=normaly(P);N=np.where(N[...,1:2]<0,-N,N)
    for a,b,z in((0,7,-1),(6,13,1)):d.sit('hrbet',P[:,a:b],N[:,a:b],ku(P[:,a:b],z),lak=True,mat='lak')
    for z in(-1,1):A=np.array([[(z*.05,float(tr.bot(s))+.08,s),(z*.012,b_,s)] for s,b_ in((19.6,-.62),(20.3,-.66),(21.3,-.48),(22.5,-.10),(22.9,.30))]);d.dt('spodnikyl',A,np.broadcast_to([float(z),0,0],A.shape),t='lak',col=(.72,.73,.74))
    KOV=(.73,.74,.76);x,y,sp=MX,MY,SP_;a=sp+.16
    d.telo('hrbetkridla',[(6.5,0,1.08,.04,.04),(7.2,0,.98,.70,.34),(8.2,0,.93,1.16,.62),(10.2,0,.92,1.20,.66),(11.6,0,.95,1.05,.48),(12.9,0,1.05,.28,.18),(13.4,0,1.10,.04,.04)],n=40,ns=26,t='lak',col=(.91,.90,.87),ob=(0,0))
    for z in(-1,1):        # AI-24: gondola pod křídlem, dole šachta hlavního podvozku, výtok na vnějším boku
        n='L' if z<0 else 'R';C=np.array([z*x,y,0]);d.telo('gondola',[(a+.02,x,y,.42,.42),(a+.10,x,y-.01,.48,.49),(a+.30,x,y-.08,.545,.62),(a+.8,x,y-.15,.62,.78),(a+1.35,x,y-.20,.665,.855)],strana=z,n=40,ns=18,uv=d.gon(z,a,a+1.35),lak=True,mat='lak',ob=(1,0))
        d.ro('vstup',C,[0,0,1],[(a+.12,.38),(a+.02,.385),(a-.03,.40),(a+.0,.425),(a+.06,.445),(a+.12,.47)],t='hlinik',n=36,col=(.78,.79,.80));d.ro('vstup',C,[0,0,1],[(a+.5,.30),(a+.5,.37),(a+.12,.38)],t='tma',n=30,col=(.03,.03,.035));d.ro('vstup',C,[0,0,1],[(a-.02,.31),(a+.5,.31)],t='ocel',n=24,col=(.25,.25,.26))
        gs=[(a+1.35,x,y-.20,.665,.855),(8.4,x,y-.235,.62,.90),(9.6,x,y-.27,.58,.88),(10.85,x,y-.29,.52,.81),(11.6,x,y-.325,.43,.695),(12.15,x,y-.365,.34,.575),(12.75,x,y-.43,.20,.36),(13.15,x,y-.47,.03,.04)];Sg=np.r_[np.linspace(a+1.35,7.5,5),np.linspace(7.5,10.5,12)[1:],np.linspace(10.5,13.15,14)[1:]];k=dict(strana=z,t='lak',col=(.84,.83,.80),ob=(0,1))
        d.telo('bryla',gs,S=Sg,n=28,w0=.12,w1=.88,**k);d.telo('bryla',gs,S=Sg[:5],n=10,w0=-.12,w1=.12,**k);d.telo('bryla',gs,S=Sg[15:],n=10,w0=-.12,w1=.12,**k);d.telo('sachta',[(s_,x_,y_,rx*.95,ry*.95) for s_,x_,y_,rx,ry in gs],S=Sg[4:17],n=20,w0=.12,w1=.88,strana=z,ob=(0,1),t='tma',col=(.08,.09,.085),obr=True)
        for q in(-1,1):xa=x*z+q*.42;b=d.kost(f"dvirka{'V' if q==z else 'I'}{n}",[r_('g',(xa,.10,9),(0,0,1),[(0,0),(.18,q*88),(.999,q*88)])]);w0,w1=(0,.12) if q<0 else (-.12,0);d.telo('dvirka',[(s_,z*x_,y_,rx,ry) for s_,x_,y_,rx,ry in gs],S=Sg[4:16],n=7,w0=w0,w1=w1,strana=1,ob=(0,1),t='lak',col=(.84,.83,.80),b=b)
        o=nrm(np.array([z*.42,-.12,1.]));d.ro('vyfuk',[z*(x+.44),y-.52,10.5],o,[(-.5,.24),(.30,.20),(.31,.175),(-.1,.17),(-.1,0)],t='ocel',n=20,col=(.20,.18,.17))
        d.telo('sani',[(a+.05,x,y-.66,.05,.03),(a+.15,x,y-.70,.20,.11),(a+.9,x,y-.86,.20,.12),(a+1.7,x,y-.97,.04,.03)],strana=z,n=16,ns=12,t='lak',col=(.84,.83,.80));d.ro('sani',[z*x,y-.70,0],[0,0,1],[(a+.12,0),(a+.12,.08)],t='tma',n=12,col=(.03,.03,.03))
        d.vrtule(n,z*x,y,sp,1.95,rs=.31,kl=.62,barva=(.12,.12,.125),spin=(.70,.71,.72))
    d.noha(dict(x=3.97,s=10.13,cx=3.93,cy=.62,cs=9.98,yo=ZEM+.45,zdvih=.30,stoj=.45,pist=1.0,g=lambda st,A:[r_('g',A,(1,0,0),[(0,93),(.2,93),(.8,0),(1,0)])],nos=2,kx=.27,r=.45,w=.25,rn=.10,vzpery=[((0,-.25,-.95),.62)],nuzky=-1,barva=(.60,.63,.64),disk=(.40,.50,.44)))
    d.pridova(dict(cy=-.66,cs=2.46,s=2.42,yo=ZEM+.35,zdvih=.26,stoj=.45,pist=.55,uhel=98,kx=.205,r=.35,w=.21,rn=.08,vzpery=[((0,-.05,.6),.45)],nuzky=1,svetla=(0,),barva=(.60,.63,.64),disk=(.40,.50,.44)))
    for z in(-1,1):d.dvirka('dvirkaN'+('L' if z<0 else 'R'),[(z*.34,-1.04,1.12),(z*.34,-1.20,2.5),(z*.37,-1.60,2.42),(z*.37,-1.44,1.25)],(1,0,0),((z*.34,-1.12,1.8),(0,-.1,1)),-z*86,[(0,1),(.18,0),(1,0)],t='lak',col=(.72,.73,.75))
    d.val('antena',(0,1.18,4.05),(0,1.55,4.30),.02,.012,t='lak',col=(.84,.84,.82),n=6);d.val('drat',(0,1.50,4.28),(0,5.95,22.6),.006,t='ocel',col=(.3,.3,.3),n=4,vik=False);d.val('antena',(.28,-.40,.55),(.42,-.44,.10),.014,t='ocel',col=(.3,.3,.3),n=6);d.des('antena',[(0,-1.23,5.3),(0,-1.23,5.55),(0,-1.52,5.68),(0,-1.52,5.52)],.025,(1,0,0),t='lak',col=(.75,.75,.75))
    return d
BIL,STR,MO_,CER,TM=(240,238,230),(178,181,183),(28,66,128),(206,44,52),(24,30,46)
gl=lambda B:(lambda f:(lambda s:f(np.clip(s,B[0][0],B[-1][0]))))(PI(*zip(*B)))
def lot():
    a=M.Arch(TR_,BIL);S,Y,hr,d=a.S,a.Y,a.hr,a.dej
    hor=gl([(.9,.02),(1.8,.20),(2.8,.30),(3.8,.31),(17,.31),(20,.55),(22.9,.80)]);dol=gl([(.9,-.30),(1.8,-.27),(2.8,-.25),(3.8,-.25),(17,-.25),(20,.14),(22.9,.66)]);ple=gl([(.9,-.86),(2,-.96),(4,-.98),(16,-.98),(18.5,-.66),(21,-.05),(23.2,.6)])
    d(hr(ple(S)-Y),STR,.84,.30);d(hr(hor(S)-Y)*hr(Y-dol(S))*hr(S-.95)*hr(22.9-S),MO_,0,.36);d(hr(.014-np.abs(Y-ple(S)-.05))*hr(S-1.0)*hr(20-S),MO_,0,.4)
    al=np.abs(np.arctan2(a.X,Y-TR_.ym(S)))/deg;d(hr(S-.16)*hr(1.9-S)*hr((np.interp(S,[.16,.6,1.1,1.85],[26,44,58,63])-al)*.03),(34,58,106),0,.75)   # modré pole proti odleskům
    a.text('POLSKIE LINIE LOTNICZE ·LOT·',M.pis('archivo',700),3.25,-.77,.27,TM,sirka=6.9,sklon=.24)
    for st in(-1,1):d(a.mnoh([(3.55,.19),(4.15,.19),(4.15,.03),(3.55,.03)],st),(238,238,234),0,.4);d(a.mnoh([(3.55,.03),(4.15,.03),(4.15,-.13),(3.55,-.13)],st),CER,0,.4)
    a.text('SP-LTB',M.pis('archivo',600),17.55,.07,.22,BIL,sirka=.98)
    for s in OKN:a.okraj(s,OY,OK_,.026,(190,194,198),0)
    for q in DV:a.dvere(*q,r=.10)
    a.dvere(4.75,-.15,1.05,1.05,.08,1);a.dvere(17.6,-.10,.62,1.15,.08,1)
    a.dvere(OKN[1],OY,.60,.56,.08,0,c=.8);a.plechy([1.1,3.1,4.05,5.4,6.1,7.1,8.1,9.15,10.2,11.2,12.2,13.25,14.25,15.5,17.1,18.3,19.7,21.0,22.2],(.85,-.55),.022);a.spina(np.clip((-.9-Y)/.3,0,1)*hr(S-7)*hr(19-S),(70,66,60),.18)
    a.kyl(KB);a.kdej(1+0*a.KS,BIL,0,.42);le=np.interp(a.KY,[2.3,6.02],[19.75,21.95])
    m=hr(a.KS-le-.42)*hr(a.KY-1.15)*hr(5.55-a.KY);a.kdej(m,MO_,0,.38);a.kdej(m*hr(a.KY-2.98)*hr(3.45-a.KY),BIL,0,.42);a.kdej(m*hr(a.KY-2.51)*hr(2.98-a.KY),CER,0,.42);a.kdej(hr(.36-np.hypot((a.KS-22.35)*1.15,a.KY-4.75)),BIL,0,.42)   # bílý kruh bez znaku
    for p,q,c,si in(((21.75,1.28),(22.80,5.65),.5,.024),((21.75,1.28),(23.34,1.28),.5,.02),((22.80,5.65),(23.4,5.65),.5,.018)):a.kcara(p,q,c,si)
    a.gond();a.gdej(1+0*a.GQ,(214,212,204),.1,.42);a.gdej(hr(np.abs(a.GW-.5)-.33,.01),STR,.8,.32);a.gdej(hr(.010-np.abs(np.abs(a.GW-.5)-.24),.004),MO_,0,.4)
    for q in(.10,.52,.90):a.gdej(hr(.002-np.abs(a.GQ-q),.0015)*.7,(118,120,122))
    a.uloz(OUT+'l68-an24-LOT')
def detaily(at):
    for n in('kh','kd'):
        at.plechy(n,KR,(1.5,3.3,4.42,6.8,9.2,11.5,14.1),(.14,.34,.54),.024,seed=31);at.nabezka(n,KR,.06,c=(178,181,184),kov=.8,dr=.32)
        for a,b,u in((1.50,3.30,.70),(4.45,9.20,.72),(9.3,14.1,.70)):at.sparau(n,KR,a,b,u);at.sparax(n,KR,a,u,1);at.sparax(n,KR,b,u,1)
    for n in('vh','vd'):at.plechy(n,VY,(.75,2.0,3.2,4.3),(.15,.40),.024,seed=5);at.nabezka(n,VY,.06,c=(178,181,184),kov=.8,dr=.32);at.sparau(n,VY,.75,4.3,.625);at.sparax(n,VY,.75,.625,1);at.sparax(n,VY,4.3,.625,1)
    at.uloz(OUT+ID+'-det')
def list_():
    g=lambda s:round(s-L/2,4);return dict(id=ID,typ='An-24',vrtulovy=1,L=L,SP=29.20,HH=8.32,z0=g(0),z1=g(23.33),pred=g(0),zad=g(L),hrbet=1.24,bricho=-1.25,trupR=1.45,
        kola=dict(m=ZEM,n=ZEM,rm=.45,rn=.35,zm=g(10.13),zn=g(2.42)),zadni=g(10.13),pridove=g(2.42),zdvihm=.30,zdvihn=.26,stoj=[.45,.45],stopa=3.97,vetrak=[MX,MY,g(SP_),1.95],vrtule=[[MX,MY,1.95]],detail=ID+'-det',okna=[g(6.3),g(15.1)],
        konec=[14.55,1.0,g(10.7)],svetlo=[14.25,1.01,g(10.05)],zadsv=[0,.69,g(23.36)],majak=[[0,6.08,g(22.9)],[0,-1.32,g(9.0)]],lampy=[[-1.0,-1.15,g(4.2)],[1.0,-1.15,g(4.2)],[0,-1.7,g(2.3)]],
        dvere=[dict(k='zadni',s=q[0],x=-float(abs(TR_.bod(q[0],TR_.uhelY(q[0],q[1],-1))[0])),prah=round(q[1]-q[3]/2-ZEM,2),w=q[2],h=q[3]) for q in DV],naklad=dict(s=4.75,x=1.40,prah=round(-.15-.52-ZEM,2)),vahadlo=.0,zmereno=dict(delka=23.53,rozpeti=29.20,vyska=8.32),
        pramen='Rozměry: An-24B. Tvar: míry modelu FlightGear An-24B, příď a skla podle snímku SP-LTB. Nátěr a značka: SP-LTB, Praha-Ruzyně, květen 1968, Míla Daniel, planes.cz 1007177.',odhad=['snímek je černobílý, barvy jsou podle Il-18 LOT z prosince 1967','jeřáb na kýlu je vynechaný, zůstává bílý kruh','dveře vzadu a na pravém boku podle typu, na snímku vidět nejsou'],motor=[dict(x=MX,s0=SP_-.62,s1=SP_+7.5,r=1.95,vstup=SP_)])
if __name__=='__main__':
    a=sys.argv[1:] or ['tvar','nater'];d=tvar()
    if 'tvar' in a:detaily(d.at);dokonci(d,OUT,ID,list_())
    if 'nater' in a:lot();print('nátěr')
