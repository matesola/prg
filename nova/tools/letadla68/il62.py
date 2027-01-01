# Iljušin Il-62 CCCP-86666, první stroj pronajatý ČSA, Praha 2. 5. 1968 v 17.52 (H1, H2). Míry: sloupec IL-62 na aviacia.cz (D3: 53,12 × 43,20 × 12,35 m);
# tvar: třípohledový výkres Il-62 (airwar.ru, il62-1.gif), kýl a podvozek svisle srovnané na výšku 12,35 m. Nátěr podle snímku P11 (iDNES, popisek k prvnímu pronajatému Il-62); jeho autorství drží vydavatel, v archu z něj nic není.
import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from casti import *
import malba as M
from tu104 import rez
ID='r68-il62';L=53.12;OUT='/tmp/fg/out/';ZEM=-4.07;v_=lambda y:2.05+(y-2.05)*.9375
TR_=Trup([(0,-.67,-.67,0,-.67),(.06,-.47,-.86,.21,None),(.17,-.31,-.99,.36,None),(.37,-.13,-1.13,.53,None),(.67,.05,-1.29,.70,None),(1.17,.30,-1.49,.91,None),(1.57,.53,-1.63,1.06,None),(2.17,1.00,-1.79,1.25,None),(2.67,1.31,-1.88,1.38,None),(3.17,1.55,-1.95,1.49,None),(3.78,1.78,-2.00,1.60,None),(4.58,1.94,-2.03,1.72,None),(6.0,2.04,-2.05,1.84,None),(7.6,2.05,-2.05,1.875,0),(34.4,2.05,-2.05,1.875,0),(36.5,2.05,-1.95,1.875,None),(38.5,2.04,-1.77,1.84,None),(41.5,1.96,-1.40,1.66,None),(44.07,1.83,-.89,1.30,None),(46.27,1.58,-.27,.88,None),(47.7,1.42,.28,.55,None),(48.7,1.26,.68,.26,None),(49.08,.97,.97,0,.97)])
OKN=[7.80+i*.505 for i in range(18)]+[22.54+i*.5028 for i in range(26)];OY=.72;TVO=[(.125*math.copysign(abs(math.cos(t))**.75,math.cos(t)),.19*math.copysign(abs(math.sin(t))**.75,math.sin(t))) for t in np.linspace(0,2*np.pi,21)[:-1]]
DV=[(6.56,.665,.88,1.80),(19.52,.69,.88,1.78)]
KR=Kridlo(zakonci(rez([(1.0,21.0),(1.9,21.68),(9.44,27.42),(9.46,27.08),(21.6,36.85)],[(1.0,32.35),(5.95,32.42),(21.6,39.40)],[(1.0,-1.10),(2.0,-1.0),(6,-.58),(21.6,-.10)],[(1,.125),(6,.12),(21.6,.10)],(1.0,1.9,5.95,9.44,9.46,13.5,21.6)),.60,6),.012)
VY=Kridlo(zakonci(rez([(.10,46.65),(6.14,51.45)],[(.10,50.85),(6.14,53.12)],[(0,7.88),(6.2,7.88)],[(0,.10),(6.2,.09)],(.10,6.14)),.34,5),0.)
LE=[(1.3,36.2),(v_(2.06),37.5),(v_(2.38),39.46),(v_(2.70),40.66),(v_(3.22),41.86),(v_(3.94),42.86),(v_(5.49),44.47),(7.45,46.78)];TE=[(1.3,48.2),(v_(2.58),48.68),(7.45,50.90)]
KY=Kridlo(rez(LE,TE,[(0,0),(9,0)],[(1.3,.05),(v_(2.38),.07),(v_(3.22),.095),(4.2,.115),(7.45,.095)],[q[0] for q in LE]),0.,svisle=True)
KB=(1.2,7.6,36.6,51.1);GX,GY,GR=(3.30,5.28),.32,.93
def tvar():
    d=Letadlo(L,TR_);d.at=at=M.Detaily((21.9,20.6,40.0),(6.3,46.4,53.3));tr=TR_;d.plast(n=92,hus=(.03,.1,1.17,1.21,1.9,2.4,2.9,3.4,48.9,49.02),dv=[(*q,-1) for q in DV])
    for s in OKN:
        for st in(-1,1):d.okno(s,OY,st,TVO)
    for z in(-1,1):
        hr=lambda s,al:(s,z*(math.pi-al*deg));K=lambda s,y:(s,tr.uhelY(s,y,z));d.ctver([hr(1.52,2.5),hr(2.06,2.5),hr(2.06,23),hr(1.55,28)]);d.ctver([hr(1.58,32),hr(2.08,27),K(2.23,.93),K(1.84,.36)]);d.ctver([K(1.92,.36),K(2.29,.94),K(2.45,.95),K(2.24,.36)]);d.ctver([K(2.31,.36),K(2.50,.95),K(2.68,.95),K(2.58,.36)]);d.ctver([K(2.65,.36),K(2.74,.95),K(2.93,.95),K(2.94,.36)])
        for a,b in((2.30,2.44),(2.50,2.64),(2.70,2.84),(2.90,3.04)):d.ctver([K(a,1.02),K(a+.05,1.00+(a-2.30)*.26+.10),K(b+.02,1.02+(b-2.30)*.26+.10),K(b,1.02)],nn=4)
    uk,uv_=at.uv('k'),at.uv('v')
    d.kridla(KR,1.0,21.6,uk,[(2.45,5.92,.82,.45,30),(6.0,13.45,.79,.42,30)],(13.6,20.6,.77));d.kridla(VY,.10,6.14,uv_,[],(.65,5.75,.70),jm='vyskovka',vych=15)
    for z in(-1,1):d.hreben(KR,9.47,-.0,.10,.10,z);d.hreben(KR,12.2,0,.55,.16,z,pod=.04)
    ku=d.kyluv(KB);kuv=lambda X,U,z,P:ku(P,z);d.smerovka(KY,kuv,1.3,v_(2.58),v_(7.45),7.45,.655,22)
    d.telo('kapka',[(44.13,0,7.84,.0,.0),(44.35,0,7.84,.19,.19),(44.87,0,7.83,.35,.35),(45.7,0,7.82,.46,.46),(47.2,0,7.82,.475,.475),(49.0,0,7.82,.42,.41),(50.6,0,7.82,.28,.26),(51.8,0,7.81,.11,.10),(52.31,0,7.80,.0,.0)],n=30,ns=30,t='lak',col=(.93,.93,.92))
    # čtyři motory NK-8 v párech na společném nosníku; vnější mají delší kryt obraceče
    for z in(-1,1):
        for i,gx in enumerate(GX):
            s1=43.55 if i==0 else 43.15;n=('L' if z<0 else 'R')+('' if i==0 else '2');gu=d.gon(z,36.2,43.6)
            d.telo('gondola',[(36.30,gx,GY,.845,.845),(36.42,gx,GY,.895,.895),(37.2,gx,GY,.945,.945),(38.6,gx,GY,.965,.965),(40.2,gx,GY,.93,.92),(41.6,gx,GY,.80,.78),(42.7,gx,GY+.0,.60,.58),(s1,gx,GY+.01,.47,.46)],strana=z,n=40,ns=28,uv=gu,lak=True,mat='lak')
            C=np.array([z*gx,GY,0]);d.ro('vstup',C,[0,0,1],[(37.55,.745),(36.9,.74),(36.55,.755)],t='mat',n=36,col=(.17,.17,.18));d.ro('vstup',C,[0,0,1],[(36.55,.755),(36.40,.775),(36.29,.81),(36.28,.835),(36.33,.868),(36.48,.915)],t='hlinik',n=44,col=(.84,.85,.86));d.motor(n,z*gx,GY,.745,37.5,.26,n,lop=24,kl=.5,kuz=(.62,.63,.65));d.vytok(z*gx,GY+.01,.47,s1,.5)
        PY=Kridlo([(1.3,37.6,43.6,.30,.105),(3.3,37.6,43.2,.32,.09),(5.28,37.9,42.6,.32,.09)],0.,strana=z);PY.kus(d,'nosnik',1.3,5.28,0,1,uv=lambda X,U,z_,P:tuv(P,'lak'),col=(.91,.91,.90))
    # přechod křídla na trup a břišní kryt
    d.telo('naboj',[(20.3,0,-1.55,.10,.05),(21.6,0,-1.45,1.75,.60),(24,0,-1.42,2.28,.72),(29,0,-1.42,2.36,.74),(32.4,0,-1.42,2.15,.70),(34.6,0,-1.46,1.5,.60),(38.5,0,-1.42,.55,.42),(41.0,0,-1.24,.12,.16)],n=44,ns=34,t='kov',col=(.72,.73,.75))
    for x in(8.2,11.6):
        for z in(-1,1):g=KR.g(x);c=g[1]-g[0];sz=g[0]+.74*c;d.telo('zaves',[(sz-1.2,x,g[2]-.06*c*.9,.01,.02),(sz-.3,x,g[2]-.055*c,.08,.13),(sz+.8,x,g[2]-.045*c,.08,.12),(sz+1.9,x,g[2]-.02*c,.01,.02)],strana=z,n=14,ns=12,t='kov',col=(.70,.71,.73))
    d.noha(dict(x=3.38,s=29.69,cx=3.30,cy=-1.15,cs=29.69,yo=ZEM+.65,zdvih=.42,stoj=.45,pist=1.15,g=lambda st,A:[r_('g',A,(0,0,1),[(0,st*-84),(.2,st*-84),(.8,0),(1,0)])],roz=1.66,kx=.31,r=.65,w=.42,rn=.17,vzpery=[((-1.15,-.15,0),.6),((0,.05,-1.1),.55)],nuzky=-1,barva=(.56,.59,.60),disk=(.50,.54,.52)))
    for z in(-1,1):
        n='L' if z<0 else 'R';b=d.kost('dvirkaH'+n,[r_('g',(z*3.55,-1.40,29.7),(0,0,1),[(0,z*80),(.25,0),(1,0)])]);d.des('dvirkaH',[(z*3.72,-1.38,29.0),(z*3.72,-1.38,30.4),(z*3.80,-2.55,30.2),(z*3.80,-2.55,29.2)],.03,(1,0,0),t='kov',b=b,col=(.72,.73,.75));d.dt('sachtaH',np.array([[(z*2.38,-1.66,28.9),(z*2.38,-1.66,30.5)],[(z*3.72,-1.50,28.9),(z*3.72,-1.50,30.5)]]),np.broadcast_to([0,-1.,0],(2,2,3)),t='tma',col=(.07,.08,.08))
    d.pridova(dict(cy=-1.75,cs=5.05,s=5.05,yo=ZEM+.39,zdvih=.34,stoj=.45,pist=.72,uhel=98,kx=.25,r=.39,w=.24,rn=.115,vzpery=[((0,-.05,-1.15),.45)],nuzky=1,svetla=(-1,1),barva=(.56,.59,.60),disk=(.50,.54,.52)))
    for z in(-1,1):d.dvirka('dvirkaN'+('L' if z<0 else 'R'),[(z*.42,-1.93,3.7),(z*.42,-1.98,5.5),(z*.46,-2.52,5.4),(z*.46,-2.45,3.9)],(1,0,0),((z*.42,-1.95,4.6),(0,0,1)),-z*86,[(0,1),(.18,0),(1,0)],t='kov')
    # ocasní opěra: na stání se spustí na zem (stav op 0..1)
    b=d.kost('opera',[t_('op',(0,1,0),[(0,0),(1,-(abs(ZEM)-1.62))])]);d.val('opera',(0,1.30,42.0),(0,-1.46,42.0),.07,t='lak',b=b,col=(.56,.59,.60),n=12)
    for q in(-1,1):d.kolo('opera',(q*.13,-1.46,42.0),.16,.10,b,(.5,.54,.52))
    d.val('opera',(-.17,-1.46,42.0),(.17,-1.46,42.0),.03,t='ocel',b=b,col=(.5,.5,.5),n=8)
    for s0,h in((9.0,.34),(15.8,.30)):K_=[(0,2.04,s0),(0,2.04,s0+.45),(0,2.04+h,s0+.42),(0,2.04+h,s0+.24)];d.des('antena',K_,.03,(1,0,0),t='lak',col=(.85,.85,.83))
    d.val('antena',(0,-2.02,11.6),(0,-2.40,11.9),.02,.01,t='ocel',col=(.3,.3,.3),n=6)
    return d
BIL,STR,MOD,TMA=(238,239,236),(178,181,183),(54,108,132),(36,62,84)
def nater():
    a=M.Arch(TR_,BIL);S,Y=a.S,a.Y;hr=a.hr;d=a.dej;from scipy.interpolate import PchipInterpolator as PI
    gl=lambda B:(lambda f:(lambda s:f(np.clip(s,B[0][0],B[-1][0]))))(PI(*zip(*B)))
    spod=gl([(1.17,-.85),(2.0,-.62),(3.2,-.36),(4.6,-.12),(6.2,.01),(7.6,.03),(36,.03),(43,.20),(49,.80)]);horni=gl([(1.17,.16),(1.6,.24),(2.2,.27),(3.2,.30),(4.6,.38),(6.2,.48),(7.6,.50),(36,.50),(43,.66),(49,1.05)]);li=gl([(1.17,.0),(2.2,.09),(3.2,.13),(4.6,.21),(6.2,.29),(7.6,.31),(36,.31),(43,.47),(49,.95)])
    d(hr(spod(S)-Y),STR,.93,.20);d(hr(Y-spod(S))*hr(horni(S)-Y),MOD,0,.34);d(hr(Y-li(S))*hr(horni(S)-Y),TMA,0,.34);d(hr(.025-np.abs(Y-li(S)+.01)),BIL,0,.4);d(hr(.022-np.abs(Y-spod(S)+.02)),(206,212,214),.3,.35)
    d(hr(1.19-S-.06*Y),(160,161,157),0,.5)        # kryt radaru
    a.text('ČSA',M.pis('biorhyme',800),4.42,.60,.56,(20,52,74),sirka=1.66,sklon=.08,mez=.02,tuk=.045)
    a.text('ČESKOSLOVENSKÉ AEROLINIE',M.pis('biorhyme',700),22.95,1.13,.36,(26,42,60),sirka=10.4,velke=1.28,mez=.02,tuk=.03)
    for s in OKN:a.okraj(s,OY,TVO,.018,(176,180,182),0)
    for s,y,w,h in DV:a.dvere(s,y,w,h,.16)
    a.dvere(6.15,.60,.62,1.30,.12,1);a.dvere(18.7,.60,.62,1.30,.12,1)
    for s in(24.53,26.55):a.dvere(s,.68,.55,1.02,.14,0,c=.78,sir=.012)
    a.dvere(11.5,-1.25,1.25,1.05,.1,1,c=.74);a.dvere(17.4,-1.25,1.25,1.05,.1,1,c=.74)
    a.plechy([2.95,4.6,6.05,7.05,10.0,13.0,16.0,19.0,20.1,23.2,26.0,29.0,32.0,35.4,38.4,41.4,44.0,46.3],(1.42,-.55,-1.35),.028);a.spina(np.clip((-1.3-Y)/.4,0,1)*hr(S-20)*hr(44-S),(70,66,60),.14)
    a.kyl(KB);a.kdej(1+0*a.KS,BIL,0,.42);P=[(v_(a_),b) for a_,b in((2.95,41.3),(3.22,41.86),(3.94,42.86),(5.49,44.47),(6.95,46.05))]
    a.kdej(a.kmnoh([(s+.10,y) for y,s in P]+[(s+.62,y) for y,s in P[::-1]]),(70,96,128),0,.38)
    for p,q,c,w in(((46.39,v_(2.58)),(49.50,7.4),.45,.035),((46.39,v_(2.58)),(48.7,v_(2.58)),.5,.03),((40.5,2.5),(46.6,7.4),.86,.014),((43.0,2.2),(47.6,7.4),.86,.014)):a.kcara(p,q,c,w)
    a.vlajka(46.05,5.02,1.45,.86);a.ktext('СССР-86666',M.pis('roboto-flex',600),44.15,2.42,.44,(40,44,50),sirka=4.35)
    a.gond();v=-np.cos(a.GW*2*np.pi)*GR;a.gdej(1+0*a.GQ,BIL,0,.40);a.gdej(hr(-.28-v),STR,.93,.20);a.gdej(hr(v+.28)*hr(-.02-v),TMA,0,.34);a.gdej(hr(.018-np.abs(v+.17)),BIL,0,.4)
    for q in(.10,.33,.56,.80):a.gdej(hr(.001-np.abs(a.GQ-q),.0009)*.6,(128,130,130))
    a.gdej(np.clip((a.GQ-.88)/.12,0,1)*.75,(112,104,96),.6,.45);a.uloz(OUT+'l68-il62-CSA');return a
def detaily(at):
    for n in('kh','kd'):
        at.plechy(n,KR,(2.4,5.95,9.45,13.5,17.0,20.6),(.12,.24,.38,.52,.66),.02,seed=7);at.nabezka(n,KR,.04)
        for a,b,u in((2.45,5.92,.82),(6.0,13.45,.79),(13.6,20.6,.77)):at.sparau(n,KR,a,b,u);at.sparax(n,KR,a,u,1);at.sparax(n,KR,b,u,1)
        for x in(15.9,18.3):at.sparax(n,KR,x,.77,1)
    for x0,x1 in((6.3,9.6),(9.8,13.0)):at.sparau('kh',KR,x0,x1,.66);at.sparax('kh',KR,x0,.66,.77);at.sparax('kh',KR,x1,.66,.77)
    for n in('vh','vd'):at.plechy(n,VY,(.65,2.4,4.2,5.75),(.15,.42),.02,seed=5);at.nabezka(n,VY,.05);at.sparau(n,VY,.65,5.75,.705);at.sparax(n,VY,5.75,.705,1)
    at.uloz(OUT+ID+'-det')
def list_():
    g=lambda s:round(s-L/2,4);return dict(id=ID,typ='Il-62',opera=1,L=L,SP=43.20,HH=12.35,z0=g(0),z1=g(TR_.L),pred=g(0),zad=g(L),hrbet=2.05,bricho=-2.05,trupR=1.875,
        kola=dict(m=ZEM,n=ZEM,rm=.65,rn=.39,zm=g(29.69),zn=g(5.05)),zadni=g(29.69),pridove=g(5.05),zdvihm=.42,zdvihn=.34,stoj=[.45,.45],stopa=3.38,vetrak=[GX[0],GY,g(37.5),.745],detail=ID+'-det',okna=[g(7.3),g(35.5)],
        konec=[21.55,-.10,g(38.4)],svetlo=[21.2,-.11,g(36.75)],zadsv=[0,7.80,g(52.33)],majak=[[0,2.10,g(21)],[0,-2.20,g(27)]],lampy=[[-2.3,-1.6,g(22.4)],[2.3,-1.6,g(22.4)],[0,-2.5,g(4.85)]],
        dvere=[dict(k='predni',s=6.56,x=-1.84,prah=round(.665-.90-ZEM,2),w=.88,h=1.80,schody='siroke'),dict(k='stredni',s=19.52,x=-1.84,prah=round(.69-.89-ZEM,2),w=.88,h=1.78,schody='siroke')],naklad=dict(s=11.5,x=1.5,prah=round(-1.25-.52-ZEM,2),odhad=True),vahadlo=.9,zmereno=dict(delka=53.12,rozpeti=43.20,vyska=12.35),
        pramen='Rozměry: aviacia.cz, sloupec IL-62 (D3). Tvar: třípohledový výkres Il-62 na airwar.ru. Nátěr: P11 (levý bok). Označení, den a minuta: H1, H2.',odhad=['pravý bok: nápisy zrcadlově umístěné podle levého, čitelně','servisní a nákladové dveře vpravo','kryt motorů raných strojů podle výkresu základní verze','spodek křídel'],motor=[dict(x=x,s0=36.3,s1=43.5,r=.96,vstup=36.3) for x in GX])
if __name__=='__main__':
    a=sys.argv[1:] or ['tvar','nater'];d=tvar()
    if 'tvar' in a:detaily(d.at);dokonci(d,OUT,ID,list_())
    if 'nater' in a:nater();print('nátěr')
