# Douglas DC-8-33, SAS. Míry: 45,87 × 43,41 × 12,91 m (řady 10 až 50 mají stejný trup i křídlo).
# Tvar: bokorys SE-DBA (Arlanda, září 1966, Commons) pro trup, kýl, okna a gondoly JT4A; půdorys křídla, ocasní plochy a polohy motorů podle měr otevřeného modelu FlightGear DC-8-63 po odečtení vložek trupu 6,10 a 5,08 m (jen míry, žádná síť).
# Nátěr: SAS DC-8-33 SE-DBA.jpg a SE-DBB.jpg (Commons, 1966 až 1967). Imatrikulace a jméno stroje prázdné.
import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from casti import *
import malba as M
from scipy.interpolate import PchipInterpolator as PI
from tu104 import rez
ID='r68-dc8';L=45.87;OUT='/tmp/fg/out/';ZEM=-3.67
TR_=Trup([(0,-.88,-.88,0,-.88),(.05,-.66,-1.10,.17,None),(.13,-.54,-1.25,.28,None),(.37,-.36,-1.48,.52,None),(.8,-.10,-1.69,.76,None),(1.2,.06,-1.81,.94,-0.87),(1.69,.26,-1.90,1.08,-0.82),(1.98,.38,-1.94,1.16,-0.76),(2.28,.80,-1.97,1.27,-0.62),(2.77,1.15,-2.01,1.40,-0.42),(3.3,1.41,-2.04,1.52,-0.2),(4.1,1.67,-2.06,1.65,.02),(5.2,1.86,-2.07,1.76,.11),(6.8,2.0,-2.07,1.85,.15),(9,2.07,-2.07,1.865,.15),(29.6,2.07,-2.07,1.865,.15),(31.2,2.07,-2.02,1.86,.17),(32.9,2.07,-1.86,1.82,.22),(34.5,2.07,-1.61,1.73,.32),(36.5,2.07,-1.16,1.52,.50),(38.5,2.06,-.62,1.24,.75),(40.8,2.03,.03,.88,1.05),(42.8,1.93,.66,.48,1.30),(43.9,1.78,1.06,.25,None),(44.35,1.64,1.26,.13,None),(44.5,1.45,1.45,0,1.45)])
OKN=[5.05,6.10]+[10.0+i*1.016 for i in range(21)];OY=.40;OK_=zaobl(.40,.50,.12,5)
DV=[(8.25,.02,.88,1.83),(32.05,.05,.86,1.78)]
KR=Kridlo(zakonci(rez([(1.0,13.5),(2.0,14.62),(21.7,27.85)],[(1.0,26.0),(2.1,24.95),(3.2,24.68),(5.2,24.72),(21.7,30.02)],[(1.0,-1.55),(4.5,-1.22),(9.5,-.62),(21.7,.50)],[(1,.12),(5,.118),(10,.105),(21.7,.095)],(1.0,2.1,3.2,5.2,9.5,15.5,21.7)),.45,6),.014)
VY=Kridlo(zakonci(rez([(.3,38.12),(7.24,44.0)],[(.3,43.35),(7.24,45.84)],[(.3,.80),(7.24,1.88)],[(0,.11),(8,.09)],(.3,7.24)),.36,5),0.)
KY=Kridlo(zakonci(rez([(1.5,36.64),(9.24,42.57)],[(1.5,42.52),(2.07,42.66),(9.24,44.38)],[(0,0),(12,0)],[(1.5,.10),(9.24,.085)],(1.5,2.16,9.24)),.16,4),0.,svisle=True)
KB=(1.3,9.4,33.8,44.6);MOT=[(8.10,-2.02,14.30),(14.40,-1.52,18.25)]
def tvar():
    d=Letadlo(L,TR_);d.at=at=M.Detaily((21.9,13.2,30.4),(7.4,37.9,46.0));tr=TR_;d.plast(n=84,hus=(.02,.08,.25,.55,1.0,1.45,1.85,2.1,2.45,2.9,3.6,44.1,44.42),dv=[(*q,-1) for q in DV])
    for s in OKN:
        for st in(-1,1):d.okno(s,OY,st,OK_)
    for q in DV:d.okno(q[0],.42,1,kruh(.11));
    for i,q in enumerate(DV):d.okno(q[0],.42,-1,kruh(.11),b=[j for j,k in enumerate(d.b) if k[0]==f'dvere{i}'][0])
    for z in(-1,1):        # čelní skla do V, dvě boční okna, stropní okénko
        hr=lambda s,al:(s,z*(math.pi-al*deg));K=lambda s,y:(s,tr.uhelY(s,y,z));d.ctver([hr(2.02,2),hr(2.34,1.8),hr(2.43,27),hr(2.09,37)]);d.ctver([hr(2.11,40.5),hr(2.46,30.5),K(2.62,.80),K(2.41,.31)]);d.ctver([K(2.48,.31),K(2.69,.79),K(2.95,.64),K(2.88,.29)],nn=5)
        d.ctver([hr(2.53,28),hr(2.77,23),hr(2.90,31),hr(2.66,36)],nn=4)
        for a_,b_,x_,y_ in((.50,1.75,.56,-1.28),):    # lapače vzduchu pod přídí
            d.telo('lapac',[(a_,x_,y_,.13,.14),(a_+.3,x_+.06,y_-.03,.17,.18),(a_+.8,x_+.13,y_-.03,.15,.15),(b_,x_+.24,y_+.02,.03,.03)],strana=z,n=20,ns=14,t='lak',col=(.70,.71,.72));d.ro('lapac',[z*x_,y_,0],[0,0,1],[(a_-.01,.125),(a_+.25,.105),(a_+.26,0)],t='tma',n=18,col=(.03,.03,.03))
    d.kridla(KR,1.0,21.7,at.uv('k'),[(2.6,7.2,.77,.55,40),(7.35,13.2,.755,.48,40)],(13.3,20.3,.765));d.kridla(VY,.3,7.24,at.uv('v'),[],(.75,6.8,.70),jm='vyskovka',vych=18)
    ku=d.kyluv(KB);kuv=lambda X,U,z,P:ku(P,z);d.smerovka(KY,kuv,1.5,2.18,9.0,9.24,.555,24)
    hr_=Hladka([(0,2.03),(1.0,2.12),(2.2,2.42),(3.5,3.02),(4.3,3.7),(4.9,4.4)],4.9,(0,0));sl=np.linspace(33.9,38.8,28);v=np.linspace(-1,1,17);S,Vv=np.meshgrid(sl,v,indexing='ij');h=hr_(sl-33.9);w=np.interp(sl,[33.9,34.6,37,38.8],[.03,.10,.24,.28]);P=np.stack([w[:,None]*np.sin(Vv*np.pi/2),1.6+(h[:,None]-1.6)*np.sqrt(np.maximum(0,1-np.abs(Vv)**2.3)),S],-1);N=normaly(P);N=np.where(N[...,1:2]<0,-N,N)
    for a,b,z in((0,9,-1),(8,17,1)):d.sit('hrbet',P[:,a:b],N[:,a:b],ku(P[:,a:b],z),lak=True,mat='lak')
    for z in(-1,1):
        n_='L' if z<0 else 'R'
        for i,(x,y,a) in enumerate(MOT):        # JT4A: hladký kryt s leštěným náběhem, za ním holý obraceč, vlnitá tryska a výsuvný prstenec tlumiče
            n=n_+('' if i==0 else '2');g=KR.g(x);C=np.array([z*x,y,0]);d.telo('gondola',[(a+.02,x,y,.565,.565),(a+.15,x,y,.605,.61),(a+.6,x,y-.01,.66,.675),(a+1.3,x,y-.02,.69,.72),(a+2.6,x,y-.02,.69,.72),(a+3.6,x,y-.01,.66,.67),(a+4.5,x,y,.60,.60)],strana=z,n=44,ns=28,uv=d.gon(z,a,a+4.5),lak=True,mat='lak')
            d.ro('vstup',C,[0,0,1],[(a+1.2,.475),(a+.35,.475),(a+.12,.485)],t='mat',n=36,col=(.17,.17,.18));d.ro('vstup',C,[0,0,1],[(a+.12,.485),(a+.01,.505),(a-.03,.53),(a-.01,.555),(a+.04,.575),(a+.16,.612)],t='hlinik',n=44,col=(.86,.87,.88));d.motor(n,z*x,y,.475,a+1.15,.15,1,lop=23,kl=.32,kuz=(.52,.53,.55))
            e=a+4.5;d.ro('tryska',C,[0,0,1],[(e-.03,.60),(e-.03,.47),(e+.25,.47),(e+.25,.50),(e+.42,.50),(e+.42,.44),(e+.85,.43),(e+1.25,.40)],t='ocel',n=32,col=(.24,.22,.21));d.ro('tryska',C,[0,0,1],[(e+1.25,.40),(e+1.20,.36),(e+.7,.34),(e+.7,0)],t='tma',n=26,col=(.03,.03,.03))
            for q in range(12):w_=q*np.pi/6;f=np.array([math.cos(w_)*.40,math.sin(w_)*.40,0]);d.val('tlumic',C+f+(0,0,e+.45),C+f*.93+(0,0,e+1.28),.055,.05,t='ocel',n=8,col=(.30,.27,.25))
            d.ro('prstenec',C,[0,0,1],[(e+1.10,.52),(e+1.12,.555),(e+1.6,.575),(e+2.25,.545),(e+2.27,.53),(e+2.2,.50),(e+1.6,.50),(e+1.10,.52)],t='kov',n=40,col=(.60,.58,.56))
            yk=float(KR.bod(np.array(x),np.array(.10),-1)[1]);d.nosnik(z,x,[(y+.35,a+1.2,a+6.9,.040),(y+.70,a+1.45,a+8.1,.040),(yk-.12,g[0]-.55,a+7.5 if i==0 else a+7.2,.045),(yk+.04,g[0]+.14,g[0]+.38*(g[1]-g[0]),.05)],col=(.70,.71,.73))
        d.telo('naboj',[(11.9,.3,-1.75,.05,.04),(13.2,.4,-1.65,1.0,.38),(14.9,.45,-1.52,1.48,.62),(17,.5,-1.45,1.68,.76),(20,.5,-1.45,1.80,.84),(23.6,.5,-1.45,1.85,.85),(25.6,.4,-1.5,1.50,.62),(27.8,.2,-1.55,.15,.12)],strana=z,n=30,ns=26,ob=(0,0),w0=-.1,w1=.5,t='kov',col=(.72,.73,.75))
        for x in(4.9,7.3,10.3,13.2):
            g=KR.g(x);c=g[1]-g[0];sz=g[0]+.76*c;y=g[2]-.035*c;d.telo('zaves',[(sz-.8,x,y+.02,.01,.02),(sz-.2,x,y-.04,.07,.11),(sz+.6,x,y-.05,.07,.10),(sz+1.3,x,y+.02,.01,.02)],strana=z,n=14,ns=10,t='kov',col=(.70,.71,.73))
        sp=lambda x,s:float(KR.bod(np.array(abs(x)),np.array((s-KR.g(abs(x))[0])/(KR.g(abs(x))[1]-KR.g(abs(x))[0])),-1)[1]);b=d.kost('dvirkaH'+n_,[r_('g',(z*3.17,-1.10,22.15),(0,0,1),[(0,z*-88),(.2,z*-88),(.8,0),(1,0)])]);d.des('dvirkaH',[(z*3.52,-1.55,21.75),(z*3.52,-1.55,22.5),(z*3.52,-2.45,22.45),(z*3.52,-2.45,21.85)],.035,(1,0,0),t='kov',b=b,col=(.72,.73,.75))
        xs=np.linspace(2.75,3.45,4);ss=np.linspace(21.8,22.5,4);P=np.array([[(z*x,sp(x,s)-.015,s) for s in ss] for x in xs]);d.dt('sachtaH',P,np.broadcast_to([0,-1.,0],P.shape),t='tma',col=(.07,.08,.08))
        d.dvirka('dvirkaT'+n_,[(z*.10,-2.34,20.8),(z*.10,-2.34,23.4),(z*1.50,-2.23,23.4),(z*1.50,-2.23,20.8)],(0,1,0),((z*.10,-2.32,22.1),(0,0,1)),z*-82,[(0,0),(.18,1),(.82,1),(1,0)],t='kov',col=(.72,.73,.75))
    d.noha(dict(x=3.17,s=22.15,cx=3.17,cy=-1.10,cs=22.15,yo=ZEM+.56,zdvih=.36,stoj=.45,pist=.72,g=lambda st,A:[r_('g',A,(0,0,1),[(0,st*-90),(.2,st*-90),(.8,0),(1,0)])],vahadlo=0,roz=1.40,kx=.37,r=.56,w=.38,rn=.15,vzpery=[((-1.0,-.15,0),.55)],nuzky=1,barva=(.62,.64,.64),disk=(.60,.62,.62)))
    d.pridova(dict(cy=-1.65,cs=4.70,s=4.70,yo=ZEM+.45,zdvih=.30,stoj=.45,pist=.68,uhel=-100,kx=.27,r=.45,w=.27,rn=.105,vzpery=[((0,-.05,.95),.45)],nuzky=1,svetla=(0,),barva=(.62,.64,.64),disk=(.60,.62,.62)))
    for z in(-1,1):d.dvirka('dvirkaN'+('L' if z<0 else 'R'),[(z*.42,-1.99,4.2),(z*.42,-2.02,5.9),(z*.45,-2.52,5.8),(z*.45,-2.50,4.35)],(1,0,0),((z*.42,-2.0,5.05),(0,0,1)),-z*86,[(0,1),(.18,0),(1,0)],t='kov')
    d.des('antena',[(0,2.0,8.0),(0,2.0,8.35),(0,2.36,8.55),(0,2.36,8.32)],.03,(1,0,0),t='lak',col=(.86,.86,.84));d.des('antena',[(0,-2.05,11.0),(0,-2.05,11.3),(0,-2.38,11.5),(0,-2.38,11.3)],.03,(1,0,0),t='lak',col=(.80,.80,.79))
    return d
BIL,STR,NAV,CER=(241,239,232),(176,179,181),(32,50,86),(188,30,38)
gl=lambda B:(lambda f:(lambda s:f(np.clip(s,B[0][0],B[-1][0]))))(PI(*zip(*B)))
def sas():
    a=M.Arch(TR_,BIL);S,Y,hr,d=a.S,a.Y,a.hr,a.dej
    ple=gl([(0,-.72),(1.2,-.60),(2.5,-.52),(8.0,-.50),(8.8,-.42),(9.8,-.16),(10.4,-.12),(36,-.12),(38.5,.10),(41,.62),(44.5,1.40)]);d(hr(ple(S)-Y),STR,.86,.28);d(hr(.020-np.abs(Y-ple(S)-.02))*hr(S-3.6)*hr(10.0-S),CER,0,.4)
    # pás s okny: nahoře červená linka, pod ní tmavě modrá, vpředu zalomený hrot jako příď lodi
    hor=gl([(3.9,.55),(4.55,.50),(5.3,.44),(7,.44),(36.5,.44),(38.8,.56),(41.2,.90)]);dol=gl([(3.8,.21),(5.0,.02),(6.2,-.06),(7.4,-.07),(36.0,-.07),(38.5,.13),(41.2,.86)])
    m=np.maximum(hr(hor(S)-Y)*hr(Y-dol(S))*hr(S-4.5)*hr(41.2-S),a.mnoh([(4.6,.50),(4.55,.555),(3.2,.645),(3.8,.21),(4.6,.07)]));d(m,NAV,0,.34)
    r=hr(.033-np.abs(Y-hor(S)-.030))*hr(S-5.25)*hr(41.0-S);r=np.maximum(r,a.mnoh([(5.3,.44),(5.3,.505),(4.55,.62),(3.05,.705),(3.15,.64),(4.5,.555)]));r=np.maximum(r,a.mnoh([(3.05,.705),(3.78,.17),(3.86,.21),(3.22,.64)]));d(r,CER,0,.38)
    d(a.mnoh([(6.95,.79),(4.62,.70),(4.50,.60),(4.62,.63),(4.75,.655),(6.9,.755)]),CER,0,.38);d(a.mnoh([(6.85,.745),(4.78,.645),(4.72,.575),(5.3,.60)]),NAV,0,.38)
    al=np.abs(np.arctan2(a.X,Y-TR_.ym(S)))/deg;d(hr(S-1.35)*hr(2.02-S)*hr((np.interp(S,[1.35,2.0],[36,50])-al)*.02),(30,34,38),0,.8)
    a.text('SCANDINAVIAN AIRLINES SYSTEM',M.pis('archivo',900),16.9,.78,.40,NAV,sirka=10.5,sklon=.34,mez=.03)
    for s in OKN:a.okraj(s,OY,OK_,.045,(176,176,172),0)
    for st in(-1,1):       # tři štíty: dánský, norský a švédský kříž
        for x,y,c,k,l in((35.55,.34,(190,30,40),(240,240,236),None),(36.25,.34,(190,30,40),(240,240,236),(36,54,110)),(35.90,-.28,(36,84,150),(236,196,60),None)):
            d(a.mnoh([(x-.28,y-.30),(x+.28,y-.30),(x+.28,y+.32),(x-.28,y+.32)],st),BIL,0,.4);b=a.mnoh([(x-.24,y-.22),(x,y-.27),(x+.24,y-.22),(x+.24,y+.28),(x-.24,y+.28)],st);d(b,c,0,.4);kr=np.maximum(hr(.045-np.abs(S-x)),hr(.045-np.abs(Y-y-.02)));d(b*kr,k,0,.4)
            if l:kr=np.maximum(hr(.022-np.abs(S-x)),hr(.022-np.abs(Y-y-.02)));d(b*kr,l,0,.4)
    for q in DV:a.dvere(*q,r=.20);a.dvere(*q,r=.20,strana=1)
    for s in(10+9*1.016,10+13*1.016):a.dvere(s,OY-.05,.62,1.02,.12,0,c=.80,sir=.012)
    for s,w in((11.2,1.2),(28.0,1.2)):a.dvere(s,-1.05,w,1.1,.12,1,c=.72)
    a.plechy([1.3,3.5,6.6,9.3,11.9,14.4,17.0,19.5,22.1,24.6,27.2,29.7,32.9,35.0,37.5,40.0,42.3],(1.45,-.75,-1.35),.026);a.spina(np.clip((-1.3-Y)/.3,0,1)*hr(S-12)*hr(32-S),(70,66,60),.18)
    a.kyl(KB);a.kdej(1+0*a.KS,BIL,0,.42);a.ktext('SAS',M.pis('archivo',900),41.0,4.35,1.12,NAV,sirka=3.15,sklon=.34,mez=.03);a.ktext('DC-8',M.pis('archivo',900),43.45,8.22,.42,CER,sirka=1.75,sklon=.34)
    for p,q,c,si in(((40.28,2.12),(43.52,9.0),.48,.03),((40.28,2.12),(42.66,2.12),.5,.02),((42.05,2.5),(42.45,4.4),.78,.012)):a.kcara(p,q,c,si)
    a.gond();a.gdej(1+0*a.GQ,(184,187,189),.82,.32);a.gdej(hr(.085-a.GQ,.004),(214,216,218),.92,.16)
    for q in(.088,.30,.52,.76):a.gdej(hr(.0012-np.abs(a.GQ-q),.001)*.7,(116,118,120))
    a.gdej(np.clip((a.GQ-.8)/.2,0,1)*.45,(104,98,90),.6,.45);a.uloz(OUT+'l68-dc8-SAS')
def detaily(at):
    for n in('kh','kd'):
        at.plechy(n,KR,(2.6,4.9,7.3,9.6,11.5,13.2,15.8,18.2,20.3),(.14,.32,.50,.66),.022,seed=11);at.nabezka(n,KR,.04)
        for a,b,u in((2.6,7.2,.77),(7.35,13.2,.755),(13.3,20.3,.765)):at.sparau(n,KR,a,b,u);at.sparax(n,KR,a,u,1);at.sparax(n,KR,b,u,1)
    for a,b in((3.4,7.0),(7.6,10.6)):at.sparau('kh',KR,a,b,.66);at.sparax('kh',KR,a,.66,.76);at.sparax('kh',KR,b,.66,.76)
    for n in('vh','vd'):at.plechy(n,VY,(.75,2.9,4.9,6.8),(.15,.42),.022,seed=5);at.nabezka(n,VY,.05);at.sparau(n,VY,.75,6.8,.705);at.sparax(n,VY,.75,.705,1);at.sparax(n,VY,6.8,.705,1)
    at.uloz(OUT+ID+'-det')
def list_():
    g=lambda s:round(s-L/2,4);return dict(id=ID,typ='DC-8',L=L,SP=43.41,HH=12.91,z0=g(0),z1=g(L),pred=g(0),zad=g(L),hrbet=2.07,bricho=-2.07,trupR=1.865,
        kola=dict(m=ZEM,n=ZEM,rm=.56,rn=.45,zm=g(22.15),zn=g(4.70)),zadni=g(22.15),pridove=g(4.70),zdvihm=.36,zdvihn=.30,stoj=[.45,.45],stopa=3.17,vetrak=[MOT[0][0],MOT[0][1],g(MOT[0][2]+1.15),.475],detail=ID+'-det',okna=[g(4.6),g(30.8)],
        konec=[21.6,.50,g(29.0)],svetlo=[21.35,.48,g(27.75)],zadsv=[0,1.45,g(44.55)],majak=[[0,2.15,g(24.0)],[0,-2.25,g(18.5)]],lampy=[[-2.6,-1.5,g(15.0)],[2.6,-1.5,g(15.0)],[0,-2.4,g(4.5)]],
        dvere=[dict(k='predni' if i==0 else 'zadni',s=q[0],x=-float(abs(TR_.bod(q[0],TR_.uhelY(q[0],q[1],-1))[0])),prah=round(q[1]-q[3]/2-ZEM,2),w=q[2],h=q[3]) for i,q in enumerate(DV)],naklad=dict(s=11.2,x=1.45,prah=round(-1.05-.55-ZEM,2),odhad=True),vahadlo=.70,zmereno=dict(delka=45.87,rozpeti=43.41,vyska=12.91),
        pramen='Rozměry: Douglas DC-8 řady 10 až 50. Tvar: bokorys SE-DBA na Commons, půdorys podle měr modelu FlightGear DC-8-63 bez vložek trupu. Nátěr: SE-DBA a SE-DBB, 1966 až 1967.',odhad=['řád uvádí jen DC-8; SAS měla v roce 1968 řady -33, -55 i -62, tvar je -33','levé dveře podle pravých','výška motorů nad zemí','tvar lapačů vzduchu pod přídí'],motor=[dict(x=x,s0=a,s1=a+6.8,r=.72,vstup=a) for x,_,a in MOT])
if __name__=='__main__':
    a=sys.argv[1:] or ['tvar','nater'];d=tvar()
    if 'tvar' in a:detaily(d.at);dokonci(d,OUT,ID,list_())
    if 'nater' in a:sas();print('nátěr')
