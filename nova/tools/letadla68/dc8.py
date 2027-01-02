# Douglas DC-8-62, SAS SE-DBE „Anund Viking“. Míry: 47,98 × 45,24 × 12,92 m.
# Tvar: trup a kýl podle bokorysu SE-DBA (Arlanda, září 1966, Commons) s vložkami řady 62 (1,02 m před křídlem, 1,09 m za ním), křídlo prodloužené na 45,24 m; gondoly JT3D-3B s dlouhým obtokem, polohy motorů a dveří podle měr otevřeného modelu FlightGear DC-8-63 (jen míry, žádná síť) a snímku SE-DBE.
# Nátěr a značka: SE-DBE, Praha-Ruzyně, duben 1968, Míla Daniel, planes.cz 1007149 (černobílý); barvy podle SE-DBA a SE-DBB (Commons, 1966 až 1967). Jméno stroje je na snímku i v popisu.
import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from casti import *
import malba as M
from scipy.interpolate import PchipInterpolator as PI
from tu104 import rez
ID='r68-dc8';L=47.98;OUT='/tmp/fg/out/';ZEM=-3.67
TR_=Trup([(0,-.88,-.88,0,-.88),(.05,-.66,-1.10,.17,None),(.13,-.54,-1.25,.28,None),(.37,-.36,-1.48,.52,None),(.8,-.10,-1.69,.76,None),(1.2,.06,-1.81,.94,-0.87),(1.69,.26,-1.90,1.08,-0.82),(1.98,.38,-1.94,1.16,-0.76),(2.28,.80,-1.97,1.27,-0.62),(2.77,1.15,-2.01,1.40,-0.42),(3.3,1.41,-2.04,1.52,-0.2),(4.1,1.67,-2.06,1.65,.02),(5.2,1.86,-2.07,1.76,.11),(6.8,2.0,-2.07,1.85,.15),(9,2.07,-2.07,1.865,.15),(31.71,2.07,-2.07,1.865,.15),(33.31,2.07,-2.02,1.86,.17),(35.01,2.07,-1.86,1.82,.22),(36.61,2.07,-1.61,1.73,.32),(38.61,2.07,-1.16,1.52,.50),(40.61,2.06,-.62,1.24,.75),(42.91,2.03,.03,.88,1.05),(44.91,1.93,.66,.48,1.30),(46.01,1.78,1.06,.25,None),(46.46,1.64,1.26,.13,None),(46.61,1.45,1.45,0,1.45)])
OKL=[7.30+i*1.016 for i in range(27)];OKP=[5.05,6.10]+[10.0+i*1.016 for i in range(23)];OY=.45;OK_=zaobl(.40,.50,.12,5)
DV=[(6.04,.04,.88,1.83),(37.15,.12,.86,1.78)];DP=[(8.25,.04,.88,1.83),(34.16,.07,.86,1.78)]   # vlevo nástup, vpravo obsluha
KR=Kridlo(zakonci(rez([(1.0,14.52),(2.0,15.64),(22.62,29.49)],[(1.0,27.02),(2.1,25.97),(3.2,25.70),(5.2,25.74),(22.62,31.33)],[(1.0,-1.55),(4.5,-1.22),(9.5,-.62),(22.62,.58)],[(1,.12),(5,.118),(10,.105),(22.62,.095)],(1.0,2.1,3.2,5.2,9.5,15.5,22.62)),.45,6),.014)
VY=Kridlo(zakonci(rez([(.3,40.23),(7.24,46.11)],[(.3,45.46),(7.24,47.95)],[(.3,.80),(7.24,1.88)],[(0,.11),(8,.09)],(.3,7.24)),.36,5),0.)
KY=Kridlo(zakonci(rez([(1.5,38.75),(9.24,44.68)],[(1.5,44.63),(2.07,44.77),(9.24,46.49)],[(0,0),(12,0)],[(1.5,.10),(9.24,.085)],(1.5,2.16,9.24)),.16,4),0.,svisle=True)
KB=(1.3,9.4,35.9,46.7);MOT=[(8.10,-2.05,15.35),(14.40,-1.45,19.0)]
def tvar():
    d=Letadlo(L,TR_);d.at=at=M.Detaily((22.8,14.2,31.8),(7.4,40.0,48.1));tr=TR_;d.plast(n=84,hus=(.02,.08,.25,.55,1.0,1.45,1.85,2.1,2.45,2.9,3.6,46.21,46.53),dv=[(*q,-1) for q in DV])
    for st,l in((-1,OKL),(1,OKP)):
        for s in l:d.okno(s,OY,st,OK_)
    for q in DP:d.okno(q[0],.42,1,kruh(.11))
    for i,q in enumerate(DV):d.okno(q[0],.42,-1,kruh(.11),b=[j for j,k in enumerate(d.b) if k[0]==f'dvere{i}'][0])
    for z in(-1,1):        # čelní skla do V, dvě boční okna, stropní okénko
        hr=lambda s,al:(s,z*(math.pi-al*deg));K=lambda s,y:(s,tr.uhelY(s,y,z));d.ctver([hr(2.02,2),hr(2.34,1.8),hr(2.43,27),hr(2.09,37)]);d.ctver([hr(2.11,40.5),hr(2.46,30.5),K(2.62,.80),K(2.41,.31)]);d.ctver([K(2.48,.31),K(2.69,.79),K(2.95,.64),K(2.88,.29)],nn=5)
        d.ctver([hr(2.53,28),hr(2.77,23),hr(2.90,31),hr(2.66,36)],nn=4)
        for a_,b_,x_,y_ in((.50,1.75,.56,-1.28),):    # lapače vzduchu pod přídí
            d.telo('lapac',[(a_,x_,y_,.13,.14),(a_+.3,x_+.06,y_-.03,.17,.18),(a_+.8,x_+.13,y_-.03,.15,.15),(b_,x_+.24,y_+.02,.03,.03)],strana=z,n=20,ns=14,t='lak',col=(.70,.71,.72));d.ro('lapac',[z*x_,y_,0],[0,0,1],[(a_-.01,.125),(a_+.25,.105),(a_+.26,0)],t='tma',n=18,col=(.03,.03,.03))
    d.kridla(KR,1.0,22.62,at.uv('k'),[(2.6,7.2,.77,.55,40),(7.35,13.2,.755,.48,40)],(13.3,21.0,.765));d.kridla(VY,.3,7.24,at.uv('v'),[],(.75,6.8,.70),jm='vyskovka',vych=18)
    ku=d.kyluv(KB);kuv=lambda X,U,z,P:ku(P,z);d.smerovka(KY,kuv,1.5,2.18,9.0,9.24,.555,24)
    hr_=Hladka([(0,2.03),(1.0,2.12),(2.2,2.42),(3.5,3.02),(4.3,3.7),(4.9,4.4)],4.9,(0,0));sl=np.linspace(36.01,40.91,28);v=np.linspace(-1,1,17);S,Vv=np.meshgrid(sl,v,indexing='ij');h=hr_(sl-36.01);w=np.interp(sl,[36.01,36.71,39.11,40.91],[.03,.10,.24,.28]);P=np.stack([w[:,None]*np.sin(Vv*np.pi/2),1.6+(h[:,None]-1.6)*np.sqrt(np.maximum(0,1-np.abs(Vv)**2.3)),S],-1);N=normaly(P);N=np.where(N[...,1:2]<0,-N,N)
    for a,b,z in((0,9,-1),(8,17,1)):d.sit('hrbet',P[:,a:b],N[:,a:b],ku(P[:,a:b],z),lak=True,mat='lak')
    for z in(-1,1):
        n_='L' if z<0 else 'R'
        for i,(x,y,a) in enumerate(MOT):        # JT3D-3B: společný dlouhý kryt větráku i jádra, obraceč a jedna tryska
            n=n_+('' if i==0 else '2');g=KR.g(x);C=np.array([z*x,y,0]);d.telo('gondola',[(a+.02,x,y+.02,.70,.72),(a+.14,x,y+.02,.745,.77),(a+.6,x,y,.81,.85),(a+1.5,x,y-.02,.86,.92),(a+3.0,x,y-.02,.865,.93),(a+4.2,x,y,.80,.85),(a+5.0,x,y+.02,.715,.745)],strana=z,n=44,ns=30,uv=d.gon(z,a,a+5.0),lak=True,mat='lak')
            C=C+(0,.02,0);d.ro('vstup',C,[0,0,1],[(a+1.2,.665),(a+.35,.645),(a+.12,.635)],t='mat',n=40,col=(.17,.17,.18));d.ro('vstup',C,[0,0,1],[(a+.12,.635),(a+.01,.65),(a-.035,.675),(a-.01,.70),(a+.04,.72),(a+.14,.752)],t='hlinik',n=48,col=(.86,.87,.88));d.motor(n,z*x,y+.02,.665,a+1.1,.19,1,lop=35,kl=.42,kuz=(.52,.53,.55))
            e=a+5.0;d.ro('tryska',C,[0,0,1],[(e-.04,.725),(e+.03,.735),(e+.55,.67),(e+.9,.60)],t='ocel',n=40,col=(.15,.14,.14));d.vytok(z*x,y+.02,.595,e+.91)
            yk=float(KR.bod(np.array(x),np.array(.16),-1)[1]);yz=float(KR.bod(np.array(x),np.array(.55),-1)[1]);d.nosnik(z,x,[(y+.50,a+1.7,e+.5,.040),(y+.86,a+2.0,g[0]+.80*(g[1]-g[0]),.040),((yk+yz)/2+.03,g[0]+.10,g[0]+.74*(g[1]-g[0]),.055)],col=(.74,.75,.76))
        d.telo('naboj',[(12.92,.3,-1.75,.05,.04),(14.22,.4,-1.65,1.0,.38),(15.92,.45,-1.52,1.48,.62),(18.02,.5,-1.45,1.68,.76),(21.02,.5,-1.45,1.80,.84),(24.62,.5,-1.45,1.85,.85),(26.62,.4,-1.5,1.50,.62),(28.82,.2,-1.55,.15,.12)],strana=z,n=30,ns=26,ob=(0,0),w0=-.1,w1=.5,t='kov',col=(.72,.73,.75))
        for x in(4.9,7.3,10.3,13.2):
            g=KR.g(x);c=g[1]-g[0];sz=g[0]+.76*c;y=g[2]-.035*c;d.telo('zaves',[(sz-.8,x,y+.02,.01,.02),(sz-.2,x,y-.04,.07,.11),(sz+.6,x,y-.05,.07,.10),(sz+1.3,x,y+.02,.01,.02)],strana=z,n=14,ns=10,t='kov',col=(.70,.71,.73))
        sp=lambda x,s:float(KR.bod(np.array(abs(x)),np.array((s-KR.g(abs(x))[0])/(KR.g(abs(x))[1]-KR.g(abs(x))[0])),-1)[1]);b=d.kost('dvirkaH'+n_,[r_('g',(z*3.17,-1.10,23.17),(0,0,1),[(0,z*-88),(.2,z*-88),(.8,0),(1,0)])]);d.des('dvirkaH',[(z*3.52,-1.55,22.77),(z*3.52,-1.55,23.52),(z*3.52,-2.45,23.47),(z*3.52,-2.45,22.87)],.035,(1,0,0),t='kov',b=b,col=(.72,.73,.75))
        xs=np.linspace(2.75,3.45,4);ss=np.linspace(22.82,23.52,4);P=np.array([[(z*x,sp(x,s)-.015,s) for s in ss] for x in xs]);d.dt('sachtaH',P,np.broadcast_to([0,-1.,0],P.shape),t='tma',col=(.07,.08,.08))
        d.dvirka('dvirkaT'+n_,[(z*.10,-2.34,21.8),(z*.10,-2.34,24.4),(z*1.50,-2.23,24.4),(z*1.50,-2.23,21.8)],(0,1,0),((z*.10,-2.32,23.1),(0,0,1)),z*-82,[(0,0),(.18,1),(.82,1),(1,0)],t='kov',col=(.72,.73,.75))
    d.noha(dict(x=3.17,s=23.17,cx=3.17,cy=-1.10,cs=23.17,yo=ZEM+.56,zdvih=.36,stoj=.45,pist=.72,g=lambda st,A:[r_('g',A,(0,0,1),[(0,st*-90),(.2,st*-90),(.8,0),(1,0)])],vahadlo=0,roz=1.40,kx=.37,r=.56,w=.38,rn=.15,vzpery=[((-1.0,-.15,0),.55)],nuzky=1,barva=(.62,.64,.64),disk=(.60,.62,.62)))
    d.pridova(dict(cy=-1.65,cs=4.70,s=4.70,yo=ZEM+.45,zdvih=.30,stoj=.45,pist=.68,uhel=-100,kx=.27,r=.45,w=.27,rn=.105,vzpery=[((0,-.05,.95),.45)],nuzky=1,svetla=(0,),barva=(.62,.64,.64),disk=(.60,.62,.62)))
    for z in(-1,1):d.dvirka('dvirkaN'+('L' if z<0 else 'R'),[(z*.42,-1.99,4.2),(z*.42,-2.02,5.9),(z*.45,-2.52,5.8),(z*.45,-2.50,4.35)],(1,0,0),((z*.42,-2.0,5.05),(0,0,1)),-z*86,[(0,1),(.18,0),(1,0)],t='kov')
    d.des('antena',[(0,2.0,8.0),(0,2.0,8.35),(0,2.36,8.55),(0,2.36,8.32)],.03,(1,0,0),t='lak',col=(.86,.86,.84));d.des('antena',[(0,-2.05,11.0),(0,-2.05,11.3),(0,-2.38,11.5),(0,-2.38,11.3)],.03,(1,0,0),t='lak',col=(.80,.80,.79))
    return d
BIL,STR,NAV,CER=(241,239,232),(176,179,181),(32,50,86),(188,30,38)
gl=lambda B:(lambda f:(lambda s:f(np.clip(s,B[0][0],B[-1][0]))))(PI(*zip(*B)))
def sas():
    a=M.Arch(TR_,BIL);S,Y,hr,d=a.S,a.Y,a.hr,a.dej
    ple=gl([(0,-.72),(1.2,-.60),(2.5,-.52),(4.4,-.48),(5.6,-.28),(7.6,.02),(9,.08),(38.1,.08),(40.6,.28),(43.1,.70),(46.6,1.40)]);d(hr(ple(S)-Y),STR,.86,.28);d(hr(.020-np.abs(Y-ple(S)-.02))*hr(S-3.6)*hr(7.6-S),CER,0,.4)
    # pás s okny: nahoře červená linka, pod ní tmavě modrá, vpředu zalomený hrot jako příď lodi
    hor=gl([(3.9,.83),(4.55,.78),(5.3,.74),(7,.74),(38.6,.74),(40.9,.84),(43.3,1.10)]);dol=gl([(3.8,.49),(5.0,.28),(6.2,.19),(7.4,.16),(38.1,.16),(40.6,.38),(43.3,1.05)]);v=.28;B=lambda l:a.mnoh([(x,y+v) for x,y in l])
    m=np.maximum(hr(hor(S)-Y)*hr(Y-dol(S))*hr(S-4.5)*hr(43.3-S),B([(4.6,.50),(4.55,.555),(3.2,.645),(3.8,.21),(4.6,.07)]));d(m,NAV,0,.34)
    r=hr(.033-np.abs(Y-hor(S)-.030))*hr(S-5.25)*hr(43.1-S);r=np.maximum(r,B([(5.3,.46),(5.3,.525),(4.55,.62),(3.05,.705),(3.15,.64),(4.5,.555)]));r=np.maximum(r,B([(3.05,.705),(3.78,.17),(3.86,.21),(3.22,.64)]));d(r,CER,0,.38)
    d(B([(8.55,.84),(5.0,.74),(4.62,.66),(4.9,.68),(5.4,.70),(8.5,.81)]),CER,0,.38);d(B([(8.4,.79),(5.2,.68),(4.9,.62),(5.6,.64)]),NAV,0,.38)
    al=np.abs(np.arctan2(a.X,Y-TR_.ym(S)))/deg;d(hr(S-1.35)*hr(2.02-S)*hr((np.interp(S,[1.35,2.0],[36,50])-al)*.02),(30,34,38),0,.8)
    f=M.pis('archivo',900);a.text('SCANDINAVIAN',f,15.2,1.06,.54,NAV,sirka=10.4,sklon=.34,mez=.42);a.text('SE-DBE',M.pis('archivo',600),33.7,1.00,.26,NAV,sirka=1.55);a.text('ANUND VIKING',f,2.35,-.24,.11,NAV,sirka=1.65,sklon=.3,mez=.2)
    for st,l in((-1,OKL),(1,OKP)):
        for s in l:a.okraj(s,OY,OK_,.045,(176,176,172),st)
    for st in(-1,1):       # tři štíty: dánský, norský a švédský kříž
        for x,y,c,k,l in((38.35,.62,(190,30,40),(240,240,236),None),(39.05,.62,(190,30,40),(240,240,236),(36,54,110)),(38.70,-.02,(36,84,150),(236,196,60),None)):
            d(a.mnoh([(x-.28,y-.30),(x+.28,y-.30),(x+.28,y+.32),(x-.28,y+.32)],st),BIL,0,.4);b=a.mnoh([(x-.24,y-.22),(x,y-.27),(x+.24,y-.22),(x+.24,y+.28),(x-.24,y+.28)],st);d(b,c,0,.4);kr=np.maximum(hr(.045-np.abs(S-x)),hr(.045-np.abs(Y-y-.02)));d(b*kr,k,0,.4)
            if l:kr=np.maximum(hr(.022-np.abs(S-x)),hr(.022-np.abs(Y-y-.02)));d(b*kr,l,0,.4)
    for q in DV:a.dvere(*q,r=.20)
    for q in DP:a.dvere(*q,r=.20,strana=1)
    for s,st in((OKL[11],-1),(OKL[13],-1),(OKP[11],1),(OKP[13],1)):a.dvere(s,OY-.05,.62,1.02,.12,st,c=.80,sir=.012)
    for s,w in((11.2,1.2),(30.0,1.2)):a.dvere(s,-1.05,w,1.1,.12,1,c=.72)
    a.plechy([1.3,3.5,6.6,9.3,11.9,14.4,17.0,19.5,22.1,24.6,27.2,29.7,32.2,35.0,37.1,39.6,42.1,44.4],(1.45,-.75,-1.35),.026);a.spina(np.clip((-1.3-Y)/.3,0,1)*hr(S-12)*hr(34-S),(70,66,60),.18)
    a.kyl(KB);a.kdej(1+0*a.KS,BIL,0,.42);a.ktext('SAS',M.pis('archivo',900),43.11,4.35,1.12,NAV,sirka=3.15,sklon=.34,mez=.03);a.ktext('DC-8',M.pis('archivo',900),45.42,8.22,.38,CER,sirka=1.42,sklon=.34)
    for p,q,c,si in(((42.39,2.12),(45.63,9.0),.48,.03),((42.39,2.12),(44.77,2.12),.5,.02),((44.16,2.5),(44.56,4.4),.78,.012)):a.kcara(p,q,c,si)
    a.gond();a.gdej(1+0*a.GQ,(184,187,189),.82,.32);a.gdej(hr(.085-a.GQ,.004),(214,216,218),.92,.16)
    for q in(.088,.30,.52,.76):a.gdej(hr(.0012-np.abs(a.GQ-q),.001)*.7,(116,118,120))
    a.gdej(np.clip((a.GQ-.8)/.2,0,1)*.45,(104,98,90),.6,.45);a.uloz(OUT+'l68-dc8-SAS')
def detaily(at):
    for n in('kh','kd'):
        at.plechy(n,KR,(2.6,4.9,7.3,9.6,11.5,13.2,15.8,18.2,21.0),(.14,.32,.50,.66),.022,seed=11);at.nabezka(n,KR,.04)
        for a,b,u in((2.6,7.2,.77),(7.35,13.2,.755),(13.3,21.0,.765)):at.sparau(n,KR,a,b,u);at.sparax(n,KR,a,u,1);at.sparax(n,KR,b,u,1)
    for a,b in((3.4,7.0),(7.6,10.6)):at.sparau('kh',KR,a,b,.66);at.sparax('kh',KR,a,.66,.76);at.sparax('kh',KR,b,.66,.76)
    for n in('vh','vd'):at.plechy(n,VY,(.75,2.9,4.9,6.8),(.15,.42),.022,seed=5);at.nabezka(n,VY,.05);at.sparau(n,VY,.75,6.8,.705);at.sparax(n,VY,.75,.705,1);at.sparax(n,VY,6.8,.705,1)
    at.uloz(OUT+ID+'-det')
def list_():
    g=lambda s:round(s-L/2,4);return dict(id=ID,typ='DC-8',L=L,SP=45.24,HH=12.92,z0=g(0),z1=g(L),pred=g(0),zad=g(L),hrbet=2.07,bricho=-2.07,trupR=1.865,
        kola=dict(m=ZEM,n=ZEM,rm=.56,rn=.45,zm=g(23.17),zn=g(4.70)),zadni=g(23.17),pridove=g(4.70),zdvihm=.36,zdvihn=.30,stoj=[.45,.45],stopa=3.17,vetrak=[MOT[0][0],MOT[0][1],g(MOT[0][2]+1.1),.665],detail=ID+'-det',okna=[g(4.6),g(34.2)],
        konec=[22.5,.58,g(30.6)],svetlo=[22.25,.56,g(29.4)],zadsv=[0,1.45,g(46.66)],majak=[[0,2.15,g(25.0)],[0,-2.25,g(19.5)]],lampy=[[-2.6,-1.5,g(16.0)],[2.6,-1.5,g(16.0)],[0,-2.4,g(4.5)]],
        dvere=[dict(k='predni' if i==0 else 'zadni',s=q[0],x=-float(abs(TR_.bod(q[0],TR_.uhelY(q[0],q[1],-1))[0])),prah=round(q[1]-q[3]/2-ZEM,2),w=q[2],h=q[3]) for i,q in enumerate(DV)],naklad=dict(s=11.2,x=1.45,prah=round(-1.05-.55-ZEM,2),odhad=True),vahadlo=.70,zmereno=dict(delka=47.98,rozpeti=45.24,vyska=12.92),
        pramen='Rozměry: Douglas DC-8 řada 62. Tvar: bokorys SE-DBA na Commons s vložkami řady 62, motory a dveře podle měr modelu FlightGear DC-8-63. Nátěr, značka a jméno: SE-DBE „Anund Viking“, Praha-Ruzyně, duben 1968, Míla Daniel, planes.cz 1007149.',odhad=['snímek je z dubna 1968 a černobílý, barvy jsou podle SE-DBA a SE-DBB','okna a dveře na pravém boku podle SE-DBA','tvar lapačů vzduchu pod přídí'],motor=[dict(x=x,s0=a,s1=a+5.9,r=.90,vstup=a) for x,_,a in MOT])
if __name__=='__main__':
    a=sys.argv[1:] or ['tvar','nater'];d=tvar()
    if 'tvar' in a:detaily(d.at);dokonci(d,OUT,ID,list_())
    if 'nater' in a:sas();print('nátěr')
