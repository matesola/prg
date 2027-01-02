# Iljušin Il-14P (drážďanská výroba), Malév. Míry: 21,31 × 31,70 × 7,90 m.
# Tvar: třípohledový výkres Il-14M (airwar.ru, il14-1.gif, 22,31 m); verze P je o metrovou vložku před křídlem kratší, což sedí na snímek HA-MAD.
# Nátěr: HA-MAD Ilyushin IL-14 MALEV LPL 09MAR66 (Commons). Znak na kýlu je nahrazený jednoduchým klínem, imatrikulace prázdná.
import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from casti import *
import malba as M
from scipy.interpolate import PchipInterpolator as PI
from tu104 import rez
ID='r68-il14';L=21.31;OUT='/tmp/fg/out/';ZEM=-3.45
TR_=Trup([(0,-.30,-.30,0,-.30),(.05,-.08,-.47,.17,None),(.18,.05,-.61,.32,None),(.37,.17,-.77,.47,None),(.59,.29,-.88,.60,-.29),(.92,.42,-1.01,.75,-.26),(1.02,.52,-1.04,.79,-.235),(1.20,.78,-1.08,.86,-.18),(1.49,.97,-1.16,.95,-.12),(2.03,1.18,-1.26,1.08,-.05),(2.52,1.30,-1.33,1.18,0),(3.2,1.41,-1.38,1.28,0),(4.3,1.50,-1.43,1.37,.02),(6,1.50,-1.50,1.41,.02),(9.6,1.47,-1.53,1.41,.02),(12.9,1.38,-1.40,1.35,.04),(15.05,1.28,-1.21,1.17,.08),(16.7,1.07,-.98,.94,.10),(18.2,.81,-.74,.70,.08),(19.4,.57,-.53,.47,None),(20.5,.25,-.33,.22,None),(21.1,.02,-.20,.08,None),(21.31,-.10,-.10,0,-.10)])
OKN=[3.03]+[5.23,6.27,7.28,8.28,9.27,10.27,11.22,12.25];OY=.34;OK_=zaobl(.43,.43,.06,3)
DV=[(13.75,.22,.85,1.45)]
KR=Kridlo(zakonci(rez([(.8,6.9),(3.85,6.95),(4.57,6.98),(15.85,7.07)],[(.8,11.15),(4.2,10.80),(15.85,8.66)],[(.8,-1.02),(3.85,-.98),(15.85,-.18)],[(0,.17),(4,.165),(15.85,.12)],(.8,3.85,4.57,9.6,15.85)),.75,6,zkos=.45),.02)
VY=Kridlo(zakonci(rez([(.3,17.45),(4.6,18.68)],[(.3,20.58),(4.6,19.92)],[(.3,.30),(4.6,.50)],[(0,.12),(6,.10)],(.3,4.6)),.75,6,zkos=.45),0.)
KY=Kridlo(zakonci(rez([(.3,15.5),(2.0,16.66),(4.45,18.36)],[(.3,21.12),(1.05,21.05),(4.45,20.62)],[(0,0),(9,0)],[(.3,.11),(2,.115),(4.45,.09)],(.3,1.10,2.0,4.45)),.45,6,zkos=.5),0.,svisle=True)
KB=(.2,4.55,12.9,21.3);MX,MY,SP_=3.85,-.80,4.20
def tvar():
    d=Letadlo(L,TR_);d.at=at=M.Detaily((16.0,6.6,11.5),(4.8,17.2,20.8));tr=TR_;d.plast(n=76,hus=(.02,.1,.28,.5,.75,.97,1.1,1.35,1.75,2.25,20.9,21.25),dv=[(*q,1) for q in DV])
    for s in OKN:
        for st in(-1,1):
            if st>0 and abs(s-DV[0][0])<.7:continue
            d.okno(s,OY,st,OK_)
    d.okno(13.3,OY,-1,OK_)
    for z in(-1,1):        # čelní skla do V, na bocích dvě řady oken
        hr=lambda s,al:(s,z*(math.pi-al*deg));K=lambda s,y:(s,tr.uhelY(s,y,z));d.ctver([hr(.97,3),hr(1.20,2.6),hr(1.28,33),hr(1.05,47)]);d.ctver([hr(1.08,52),hr(1.31,38),K(1.50,.70),K(1.34,.42)],nn=5)
        for a_,b_,c_,e_ in((1.40,1.56,1.72,1.72),(1.78,1.78,1.98,1.98),(2.04,2.04,2.28,2.28)):d.ctver([K(a_,.42),K(b_,.71),K(c_,.71),K(e_,.42)],nn=4)
        d.ctver([K(1.42,.12),K(1.42,.36),K(1.86,.36),K(1.86,.12)],nn=4);d.ctver([K(1.92,.12),K(1.92,.36),K(2.28,.36),K(2.28,.12)],nn=4);d.ctver([hr(1.34,22),hr(1.52,18),hr(1.60,30),hr(1.44,35)],nn=3)
    d.ro('astro',[0,1.22,2.62],[0,1,0],[(0,.24),(.10,.22),(.19,.13),(.22,0)],t='lak',n=18,mat='sklo')
    d.kridla(KR,.8,15.85,at.uv('k'),[(1.85,3.10,.74,.10,40),(4.62,9.15,.74,.10,40)],(9.25,15.0,.74));d.kridla(VY,.3,4.6,at.uv('v'),[],(.55,3.85,.60),jm='vyskovka',vych=20)
    ku=d.kyluv(KB);kuv=lambda X,U,z,P:ku(P,z);d.smerovka(KY,kuv,.3,1.12,4.0,4.45,.50,25)
    hr_=Hladka([(0,1.34),(1.5,1.55),(3.0,1.77),(3.35,1.92),(3.7,2.3),(4.0,2.75)],4.0,(0,0));sl=np.linspace(13.2,17.2,26);v=np.linspace(-1,1,17);S,Vv=np.meshgrid(sl,v,indexing='ij');h=hr_(sl-13.2);w=np.interp(sl,[13.2,13.8,16,17.2],[.03,.09,.20,.25]);P=np.stack([w[:,None]*np.sin(Vv*np.pi/2),.7+(h[:,None]-.7)*np.sqrt(np.maximum(0,1-np.abs(Vv)**2.3)),S],-1);N=normaly(P);N=np.where(N[...,1:2]<0,-N,N)
    for a,b,z in((0,9,-1),(8,17,1)):d.sit('hrbet',P[:,a:b],N[:,a:b],ku(P[:,a:b],z),lak=True,mat='lak')
    x,y,sp=MX,MY,SP_;a=sp+.34
    for z in(-1,1):        # ASh-82T: kryt hvězdicového motoru, žaluzie, gondola s podvozkem
        n='L' if z<0 else 'R';C=np.array([z*x,y,0]);d.telo('gondola',[(a+.03,x,y,.55,.55),(a+.10,x,y,.615,.615),(a+.35,x,y,.695,.70),(a+.8,x,y,.715,.73),(a+1.12,x,y,.705,.72)],strana=z,n=40,ns=18,uv=d.gon(z,a,a+1.3),lak=True,mat='lak',ob=(1,0))
        d.ro('vstup',C,[0,0,1],[(a+.12,.50),(a+.02,.505),(a-.02,.53),(a+.0,.56),(a+.06,.59),(a+.12,.622)],t='kov',n=40,col=(.74,.75,.77));d.ro('vstup',C,[0,0,1],[(a+.62,.0),(a+.62,.50),(a+.12,.50)],t='tma',n=34,col=(.05,.05,.055));d.ro('hlava',C,[0,0,1],[(a+.02,0),(a+.03,.16),(a+.16,.23),(a+.55,.26)],t='ocel',n=22,col=(.30,.31,.33))
        for q in range(7):w_=q*2*np.pi/7;f=np.array([math.cos(w_),math.sin(w_),0]);d.val('valce',C+f*.20+(0,0,a+.36),C+f*.49+(0,0,a+.36),.10,.115,t='ocel',n=10,col=(.20,.20,.21))
        d.ro('zaluzie',C,[0,0,1],[(a+1.10,.70),(a+1.12,.69),(a+1.13,.60),(a+1.30,.60)],t='tma',n=36,col=(.05,.05,.055))
        gs=[(a+1.02,x,y-.05,.60,.62),(a+1.35,x,y-.10,.625,.68),(a+2.0,x,y-.15,.62,.72),(a+3.2,x,y-.17,.60,.72),(a+4.2,x,y-.20,.52,.60),(a+5.1,x,y-.26,.33,.36),(a+5.75,x,y-.34,.05,.05)];k=dict(strana=z,t='kov',col=(.73,.74,.76));Sg=np.r_[np.linspace(a+1.02,a+1.5,5),np.linspace(a+1.5,a+4.1,14)[1:],np.linspace(a+4.1,a+5.75,12)[1:]]
        d.telo('bryla',gs,S=Sg,n=24,w0=.12,w1=.88,ob=(0,1),**k);d.telo('bryla',gs,S=Sg[:5],n=10,w0=-.12,w1=.12,ob=(0,1),**k);d.telo('bryla',gs,S=Sg[17:],n=10,w0=-.12,w1=.12,ob=(0,1),**k);d.telo('sachta',[(s_,x_,y_,rx*.95,ry*.95) for s_,x_,y_,rx,ry in gs],S=Sg[4:19],n=20,w0=.12,w1=.88,strana=z,ob=(0,1),t='tma',col=(.08,.09,.085),obr=True)
        for q in(-1,1):
            xa=x*z+q*.42;b=d.kost(f"dvirka{'V' if q==z else 'I'}{n}",[r_('g',(xa,y-.72,a+2.8),(0,0,1),[(0,0),(.18,q*85),(.999,q*85)])]);w0,w1=(0,.12) if q<0 else (-.12,0);d.telo('dvirka',[(s_,z*x_,y_,rx,ry) for s_,x_,y_,rx,ry in gs],S=Sg[4:18],n=7,w0=w0,w1=w1,strana=1,ob=(0,1),t='kov',col=(.73,.74,.76),b=b)
        d.telo('sani',[(a+1.15,x,y+.66,.06,.03),(a+1.30,x,y+.72,.20,.12),(a+1.9,x,y+.69,.19,.13),(a+2.7,x,y+.52,.04,.03)],strana=z,n=16,ns=12,t='kov',col=(.72,.73,.75));d.ro('sani',[z*x,y+.72,0],[0,0,1],[(a+1.28,0),(a+1.28,.09)],t='tma',n=12,col=(.03,.03,.03));d.telo('sani2',[(a+.95,x,y-.72,.05,.03),(a+1.1,x,y-.78,.26,.14),(a+1.9,x,y-.80,.26,.13),(a+2.6,x,y-.78,.04,.03)],strana=z,n=16,ns=12,t='kov',col=(.72,.73,.75))
        for q in(-1,1):d.ro('vyfuk',[z*x+q*.60,y+.10,0],[0,0,1],[(a+1.25,.07),(a+1.85,.065),(a+1.84,.05),(a+1.4,.0)],t='ocel',n=12,col=(.26,.20,.17))
        d.vrtule(n,z*x,y,sp,1.90,rs=.17,kl=.42,spin=(.13,.14,.18))
        # přechod křídla do trupu, za křídlem dlouze vybíhá
        d.telo('naboj',[(6.0,.5,-1.05,.10,.05),(6.9,.7,-1.02,.72,.36),(8.2,.75,-1.0,.86,.44),(10.2,.78,-.98,.80,.42),(12.0,.72,-.85,.62,.38),(13.6,.6,-.62,.50,.28),(15.2,.55,-.45,.05,.04)],strana=z,n=28,ns=26,ob=(0,0),t='kov',col=(.73,.74,.76))
    d.noha(dict(x=MX,s=8.28,cx=MX,cy=-1.06,cs=8.10,yo=ZEM+.42,zdvih=.30,stoj=.45,pist=.62,g=lambda st,A:[r_('g',A,(1,0,0),[(0,95),(.2,95),(.8,0),(1,0)])],nos=2,kx=.27,r=.42,w=.26,rn=.095,vzpery=[((0,-.05,.95),.50)],nuzky=-1,barva=(.60,.62,.62),disk=(.34,.42,.36)))
    d.pridova(dict(cy=-1.20,cs=2.55,s=2.55,vl=.33,yo=ZEM+.38,zdvih=.26,stoj=.45,pist=.75,uhel=-95,kx=.10,r=.38,w=.19,rn=.07,vzpery=[((0,-.05,.55),.50)],nuzky=-1,barva=(.60,.62,.62),disk=(.34,.42,.36)))
    for z in(-1,1):d.dvirka('dvirkaN'+('L' if z<0 else 'R'),[(z*.27,-1.29,2.3),(z*.27,-1.37,3.35),(z*.30,-1.68,3.28),(z*.30,-1.60,2.38)],(1,0,0),((z*.27,-1.33,2.8),(0,-.05,1)),-z*86,[(0,1),(.18,0),(1,0)],t='kov')
    d.val('antena',(0,1.45,3.25),(0,1.95,3.60),.03,.014,t='lak',col=(.84,.84,.82),n=8);d.val('drat',(0,1.50,4.9),(0,4.06,18.2),.006,t='ocel',col=(.3,.3,.3),n=4,vik=False);d.val('antena',(0,-.95,1.30),(0,-1.52,1.32),.02,t='ocel',col=(.4,.4,.4),n=6);d.val('antena',(0,-1.51,1.10),(0,-1.52,1.34),.018,.012,t='ocel',col=(.4,.4,.4),n=6);d.val('antena',(0,1.10,1.95),(0,1.36,1.95),.016,t='ocel',col=(.4,.4,.4),n=6)
    return d
BIL,STR,MO_,TM=(240,236,226),(178,181,183),(58,128,164),(34,66,108)
gl=lambda B:(lambda f:(lambda s:f(np.clip(s,B[0][0],B[-1][0]))))(PI(*zip(*B)))
def malev():
    a=M.Arch(TR_,BIL);S,Y,hr,d=a.S,a.Y,a.hr,a.dej
    # lomený pás: na přídi dvě linky pod kabinou, za ní šikmo nahoru do pásu přes okna
    ple=gl([(0,-.16),(1.5,-.14),(4.0,-.14),(4.25,-.10),(4.55,.09),(16,.09),(19,.04),(21.3,-.10)]);d(hr(ple(S)-Y),STR,.87,.27)
    d(a.mnoh([(.25,-.20),(1.5,-.165),(4.14,-.18),(3.76,.45),(18.6,.45),(19.8,.30),(18.6,.15),(4.34,.15),(4.67,-.59),(3.85,-.43),(2.86,-.30),(1.5,-.265),(.25,-.25)]),MO_,0,.36)
    d(a.mnoh([(.15,-.135),(1.5,-.115),(4.06,-.125),(4.02,-.145),(1.5,-.14),(.15,-.16)]),MO_,0,.4);d(a.pas(.49,.508,3.6,18.4),TM,0,.4);d(a.mnoh([(3.60,.508),(4.02,-.125),(4.04,-.115),(3.64,.49)]),TM,0,.4);d(a.pas(.095,.112,4.50,18.4),TM,0,.4)
    # modrá čepice nad kabinou a tmavé pole proti odleskům
    cap=gl([(1.0,.60),(1.25,.755),(2.35,.755),(2.47,.80),(2.66,.95),(2.9,1.14),(3.35,1.28),(4.2,1.42),(4.7,1.56)]);d(hr(Y-cap(S),.02)*hr(S-1.18)*hr(4.7-S),MO_,0,.36);al=np.abs(np.arctan2(a.X,Y-TR_.ym(S)))/deg;d(hr(S-.22)*hr(1.06-S)*hr((np.interp(S,[.22,1.05],[24,46])-al)*.02),(34,46,86),0,.6)
    f=M.pis('biorhyme',800);a.text('MALÉV',f,4.05,.76,.27,MO_,sirka=3.0,mez=.55,sklon=.18);a.text('HUNGARIAN AIRLINES',M.pis('josefin-sans',600),7.3,.76,.20,TM,sirka=6.0,mez=.5,sklon=.22)
    for s in OKN+[13.3]:
        for st in(-1,1):
            if s==13.3 and st>0:continue
            a.okraj(s,OY,OK_,.030,(186,188,188),st)
    for q in DV:a.dvere(*q,r=.10,strana=1)
    a.dvere(15.3,-.20,.78,.66,.06,-1);a.dvere(4.35,.15,.55,.95,.08,1,c=.75)
    a.plechy([.55,1.5,2.5,5.05,7.0,8.6,10.0,11.5,12.6,14.9,16.5,18.2,19.4],(.95,-.55,-1.05),.03);a.spina(np.clip((-.9-Y)/.3,0,1)*hr(S-7)*hr(17-S),(70,66,60),.2)
    a.kyl(KB);a.kdej(1+0*a.KS,BIL,0,.42);zav=np.interp(a.KY,[1.05,4.0],[18.42,19.35])
    a.kdej(hr(a.KY-2.82)*hr(3.15-a.KY)*hr(a.KS-zav),(196,34,40),0,.4);a.kdej(hr(a.KY-2.13)*hr(2.47-a.KY)*hr(a.KS-zav),(40,104,70),0,.4)
    a.kdej(a.kmnoh([(16.35,1.75),(17.2,2.15),(17.85,2.75),(18.35,3.75),(18.28,2.75),(17.75,2.05),(17.0,1.70)]),MO_,0,.38)   # místo znaku jen klín
    for p,q,c,si in(((18.36,1.12),(19.33,4.0),.48,.026),((18.36,1.12),(21.05,1.12),.5,.02),((19.33,4.0),(20.68,4.0),.5,.018)):a.kcara(p,q,c,si)
    a.gond();a.gdej(1+0*a.GQ,(184,187,189),.86,.28)
    for q in(.08,.45,.80):a.gdej(hr(.003-np.abs(a.GQ-q),.002)*.7,(118,120,122))
    a.uloz(OUT+'l68-il14-MAH')
def csa(zn='OK-MCI'):   # Avia 14-32A ČSA OK-MCI, Praha-Ruzyně 1969, planes.cz 1183732 (černobílý, jen předloha k pohledu); červená podle Il-18 a Tu-124 téže společnosti
    CER=(178,40,34);a=M.Arch(TR_,BIL);S,Y,hr,d=a.S,a.Y,a.hr,a.dej
    ple=gl([(0,-.16),(1.5,-.14),(3.0,-.16),(4.2,-.15),(16,-.15),(19,-.16),(21.3,-.10)]);d(hr(ple(S)-Y),STR,.87,.27)
    # tmavá brada přídě přechází obloukem do širokého pruhu pod okny
    brada=gl([(0,-.25),(.5,-.20),(1.5,-.12),(2.2,-.06),(21.3,-.06)]);spod=gl([(0,-.9),(1.0,-1.12),(2.0,-1.12),(3.0,-.92),(3.9,-.55),(4.7,-.27),(5.6,-.17),(16,-.17),(19,-.16),(21.3,-.12)])
    pruh=np.maximum(hr(brada(S)-Y),a.mnoh([(2.10+.12*(1-math.cos(t)),.07-.12*(1-math.sin(t))) for t in np.linspace(0,np.pi/2,8)]+[(18.0,.07),(21.15,-.10),(21.15,-.2),(2.10,-.3)]))*hr(Y-spod(S))*hr(21.1-S);d(pruh,CER,0,.38)
    d(a.mnoh([(2.5,-.19),(2.5,-.15),(4.6,-.15),(4.6,-.19)]),BIL,0,.42)
    d(a.pas(.325,.365,3.35,15.6),CER,0,.4);al=np.abs(np.arctan2(a.X,Y-TR_.ym(S)))/deg;d(hr(S-.22)*hr(1.06-S)*hr((np.interp(S,[.22,1.05],[24,46])-al)*.02),(40,42,46),0,.7)
    a.text('ČESKOSLOVENSKÉ AEROLINIE',M.pis('biorhyme',800),5.15,.72,.27,CER,sirka=7.6,mez=.10,sklon=.26,tuk=.045)
    for s in OKN+[13.3]:
        for st in(-1,1):
            if s==13.3 and st>0:continue
            a.okraj(s,OY,OK_,.030,(186,188,188),st)
    for q in DV:a.dvere(*q,r=.10,strana=1)
    a.dvere(15.3,-.20,.78,.66,.06,-1);a.dvere(4.35,.15,.55,.95,.08,1,c=.75)
    a.plechy([.55,1.5,2.5,5.05,7.0,8.6,10.0,11.5,12.6,14.9,16.5,18.2,19.4],(.95,-.55,-1.05),.03);a.spina(np.clip((-.9-Y)/.3,0,1)*hr(S-7)*hr(17-S),(70,66,60),.2)
    a.kyl(KB);a.kdej(1+0*a.KS,(196,198,200),.55,.40);a.kdej(hr(a.KY-4.16),CER,0,.4);a.kdej(hr(a.KY-4.02)*hr(4.07-a.KY),CER,0,.4);a.vlajka(18.15,3.05,.80,.53);a.ktext(zn,M.pis('roboto-flex',700),17.62,1.86,.34,(38,40,44),sirka=1.5)
    for p,q,c,si in(((18.36,1.12),(19.33,4.0),.48,.026),((18.36,1.12),(21.05,1.12),.5,.02),((19.33,4.0),(20.68,4.0),.5,.018)):a.kcara(p,q,c,si)
    a.gond();a.gdej(1+0*a.GQ,(184,187,189),.86,.28)
    for q in(.08,.45,.80):a.gdej(hr(.003-np.abs(a.GQ-q),.002)*.7,(118,120,122))
    a.uloz(OUT+'l68-il14-'+zn[3:])
def detaily(at):
    for n in('kh','kd'):
        at.plechy(n,KR,(1.85,3.1,4.62,6.8,9.2,11.5,13.4,15.0),(.13,.32,.52),.025,seed=17);at.nabezka(n,KR,.05,c=(168,170,172),kov=.7,dr=.4)
        for a,b in((1.85,3.10),(4.62,9.15),(9.25,15.0)):at.sparau(n,KR,a,b,.74);at.sparax(n,KR,a,.74,1);at.sparax(n,KR,b,.74,1)
    for n in('vh','vd'):at.plechy(n,VY,(.55,1.6,2.7,3.85),(.15,.40),.025,seed=5);at.nabezka(n,VY,.06,c=(168,170,172),kov=.7,dr=.4);at.sparau(n,VY,.55,3.85,.605);at.sparax(n,VY,.55,.605,1);at.sparax(n,VY,3.85,.605,1)
    at.uloz(OUT+ID+'-det')
def list_():
    g=lambda s:round(s-L/2,4);return dict(id=ID,typ='Il-14',vrtulovy=1,L=L,SP=31.70,HH=7.90,z0=g(0),z1=g(L),pred=g(0),zad=g(L),hrbet=1.5,bricho=-1.53,trupR=1.41,
        kola=dict(m=ZEM,n=ZEM,rm=.42,rn=.38,zm=g(8.28),zn=g(2.88)),zadni=g(8.28),pridove=g(2.88),zdvihm=.30,zdvihn=.26,stoj=[.45,.45],stopa=MX,vetrak=[MX,MY,g(SP_),1.90],vrtule=[[MX,MY,1.90]],detail=ID+'-det',okna=[g(2.7),g(13.6)],
        konec=[15.8,-.18,g(8.3)],svetlo=[15.5,-.19,g(7.1)],zadsv=[0,-.10,g(21.35)],majak=[[0,4.50,g(19.4)],[0,-1.60,g(9.5)]],lampy=[[-7.5,-.95,g(7.0)],[7.5,-.95,g(7.0)],[0,-1.6,g(2.5)]],
        dvere=[dict(k='zadni',s=q[0],x=float(abs(TR_.bod(q[0],TR_.uhelY(q[0],q[1],1))[0])),prah=round(q[1]-q[3]/2-ZEM,2),w=q[2],h=q[3]) for q in DV],naklad=dict(s=15.3,x=-1.1,prah=round(-.20-.33-ZEM,2)),vahadlo=.0,zmereno=dict(delka=21.31,rozpeti=31.70,vyska=7.90),
        pramen='Rozměry: Il-14P. Tvar: třípohledový výkres Il-14M na airwar.ru bez metrové vložky před křídlem. Nátěr: HA-MAD na Commons (Liverpool, 9. 3. 1966).',odhad=['řád uvádí jen Il-14, tvar je verze P jako HA-MAD','okna na levém boku podle výkresu','znak na kýlu je nahrazený jednoduchým klínem'],motor=[dict(x=MX,s0=SP_-.5,s1=SP_+6,r=1.90,vstup=SP_)])
if __name__=='__main__':
    a=sys.argv[1:] or ['tvar','nater'];d=tvar()
    if 'tvar' in a:detaily(d.at);dokonci(d,OUT,ID,list_())
    if 'nater' in a:malev();print('nátěr')
    for z in a:
        if z[:3]=='OK-':csa(z);print('nátěr',z)
