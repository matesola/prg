# L-60 Brigadýr, ČSA (práškovací letka Agrolet). Míry: 13,96 × 8,54 m, vrtule 2,50 m.
# Tvar: třípohledový výkres na airwar.ru (l60-1.gif), osa y=0 je osa vrtule. Nátěr a práškovací zařízení: OK-MIB, Praha-Ruzyně 1965, planes.cz 1067065 (jen předloha k pohledu).
# Ostruhové letadlo stojí s přídí nahoru: celý stroj se nakonec otočí kolem příčné osy tak, aby hlavní kola i ostruha byly na zemi.
import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from casti import *
import malba as M
ID='r68-l60';L=8.54;OUT='/tmp/fg/out/'
TR_=Trup([(0,.01,-.01,.01,None),(.44,.05,-.05,.05,None),(.49,.17,-.20,.33,None),(.56,.22,-.28,.40,None),(.69,.25,-.34,.43,None),(1.05,.31,-.47,.47,None),(1.54,.383,-.60,.52,None),(1.68,.40,-.605,.535,None),(1.86,.58,-.605,.55,None),(2.06,.74,-.605,.565,None),(2.4,.77,-.605,.575,None),(3.1,.77,-.59,.575,None),(3.6,.74,-.56,.53,None),(3.95,.64,-.53,.42,None),(4.25,.45,-.51,.335,None),(4.55,.395,-.485,.31,None),(5.5,.385,-.38,.245,None),(6.6,.375,-.245,.165,None),(7.35,.34,-.165,.115,None),(7.62,.25,-.13,.10,None),(8.0,.15,-.07,.075,None),(8.25,.08,0,.045,None),(8.30,.04,.03,.01,None),(8.54,.036,.034,.002,None)],ob=(0,0),sup=lambda s:np.interp(s,[.5,1.2,1.7,2.1,3.3,4.2,6,8],[2.6,2.9,3.4,4.2,4.2,3.2,2.8,2.4]))
KR=Kridlo(zakonci([(.0,2.0,3.73,.86,.155),(6.98,2.0,3.73,1.02,.15)],.42,5,zkos=.5),.03)
VY=Kridlo(zakonci([(.0,7.17,8.54,.34,.10),(1.90,7.49,8.50,.34,.09)],.22,5,zkos=.5),0.)
KY=Kridlo([(.30,6.05,7.56,0,.05),(.45,6.38,7.58,0,.07),(.72,6.84,8.23,0,.085),(1.62,7.19,8.15,0,.085),(1.84,7.31,8.12,0,.08),(1.92,7.44,8.06,0,.06),(1.935,7.55,7.98,0,.02)],0.,svisle=True)
KB=(.25,2.0,5.9,8.4);SP_=.37;KOLO=(1.49,-1.405,1.935,.245);OST=(0,-.54,7.32,.14);SPOJ=(1.03,-.36,2.17)
MINT=(.80,.855,.80);SP_B=(.10,.34,.52)
TH=(lambda f:f)(__import__('scipy.optimize',fromlist=['brentq']).brentq(lambda q:(OST[2]-KOLO[2])*math.sin(q)-(OST[1]-KOLO[1])*math.cos(q)-(KOLO[3]-OST[3]),0,.5));S0=L/2
def ot(s,y):q=s-S0;return S0+q*math.cos(TH)+y*math.sin(TH),y*math.cos(TH)-q*math.sin(TH)      # (s, y) po naklonění
ZEM=round(ot(KOLO[2],KOLO[1])[1]-KOLO[3],3)
def nakloni(d):
    c,z=math.cos(TH),math.sin(TH)
    def v(P,o=0.):P=np.asarray(P,float);y,s=P[...,1],P[...,2]-o;return np.stack([P[...,0],y*c-s*z,s*c+y*z+o],-1)
    d.T['P']=[v(P,S0) for P in d.T['P']];d.T['N']=[v(N) for N in d.T['N']]
    for _,ops in d.b:
        for o in ops:
            if 'c' in o:o['c']=[round(float(q),5) for q in v(o['c'],S0)]
            o['a']=v(o['a']).round(6).tolist()
def tvar():
    d=Letadlo(L,TR_);d.at=at=M.Detaily((7.0,1.9,3.85),(1.95,7.1,8.6),barva=(214,198,160),kov=.0,dr=.55);tr=TR_
    d.plast(n=56,hus=(.44,.47,.49,.52,.56,.62,1.54,1.62,1.68,1.77,1.86,1.96,2.06,2.2,3.45,3.7,3.95,4.1,4.25,4.4,7.35,7.5,7.62,8.25,8.30))
    for z in(-1,1):        # zasklení: čelní sklo, boční dveře se dvěma skly, zadní okénko; oplechovaný hřbet za ním jako na snímku
        K=lambda s,y:(s,tr.uhelY(s,y,z));h=lambda s,al:(s,z*(math.pi-al*deg))
        d.ctver([h(1.72,2),h(2.02,2),h(2.04,38),h(1.73,42)],nn=6);d.ctver([K(1.74,.30),K(2.04,.60),K(2.16,.60),K(1.96,.24)],nn=5)
        d.ctver([K(2.02,.23),K(2.20,.62),K(2.55,.62),K(2.55,.22)],nn=5);d.ctver([K(2.60,.22),K(2.60,.62),K(3.02,.60),K(3.02,.22)],nn=5);d.ctver([K(3.10,.22),K(3.10,.58),K(3.42,.50),K(3.66,.22)],nn=5)
    d.kridla(KR,.0,6.98,at.uv('k'),[(.66,4.33,.70,.10,40)],(4.38,6.55,.70));d.kridla(VY,.0,1.90,at.uv('v'),[],(.10,1.66,.43),jm='vyskovka',vych=25)
    ku=d.kyluv(KB);kuv=lambda X,U,z,P:ku(P,z);k=dict(uv=kuv,lak=True,mat='lak');KY.kus(d,'kyl',.30,.48,0,1,**k);KY.kus(d,'kyl',.48,1.935,0,lambda:0,**k) if 0 else None
    KY.kus(d,'kyl',.48,1.64,0,.56,**k);KY.kus(d,'kyl',1.64,1.935,0,1,**k);c,o=KY.osa(.52,1.62,.57,0);KY.kus(d,'smerovka',.50,1.62,.565,1,nos=True,b=d.kost('smerovka',[r_('r',c,o,[(-1,-25),(0,0),(1,25)])]),**k)
    # motor: větrací otvory čela a výfuky
    for z in(-1,1):d.telo('vstup',[(.452,.215,-.05,.10,.085),(.478,.215,-.05,.125,.10)],strana=z,n=18,ns=3,ob=(0,0),t='tma',col=(.03,.03,.035));d.ro('vyfuk',[z*.20,-.60,0],[0,0,1],[(1.02,.035),(1.55,.035),(1.55,.025),(1.1,0)],t='ocel',n=10,col=(.20,.16,.14))
    d.vrtule('S',0,0,SP_,1.25,rs=.185,lop=2,kl=.37,barva=(.05,.05,.055),konce=(.05,.05,.055),spin=SP_B)
    kol=d.kost('kolaS',[toc('w',(0,KOLO[1],KOLO[2]))]);nh=dict(t='lak',col=MINT,n=12)
    for z in(-1,1):
        J=np.array([z*SPOJ[0],SPOJ[1],SPOJ[2]]);A=np.array([z*(KOLO[0]-.10),KOLO[1]+.02,KOLO[2]]);d.ro('uzel',J-(0,.07,0),[0,1,0],[(0,.03),(.01,.075),(.13,.075),(.14,.03)],t='lak',n=14,col=MINT)
        d.val('noha',J,J+(A-J)*.62,.085,.075,**nh);d.val('noha',J+(A-J)*.60,A,.052,.050,**nh);d.val('osa',A,(z*(KOLO[0]+.05),KOLO[1],KOLO[2]),.03,t='ocel',n=8,col=(.3,.3,.32))
        d.val('vzpera',A+(0,.10,.04),(z*.26,-.585,3.19),.028,.028,**nh);d.val('vzpera',J,(z*.56,-.40,2.17),.032,**nh);d.val('vzpera',J,(z*.57,.74,2.34),.036,**nh)
        for s_ in(2.33,2.98):d.val('vzpera',J,(z*3.20,.80,s_),.040,.036,**nh)
        d.val('vzpera',(z*3.20,.82,2.28),(z*3.20,.82,3.03),.045,**nh)
        d.kolo('kola',(z*KOLO[0],KOLO[1],KOLO[2]),KOLO[3],.155,kol,col=(.12,.30,.50),naboj=.60)
        d.kv('stupacka',(z*.60,-.50,2.75),(.05,.03,.30),t='ocel',col=(.15,.15,.16))
    # ostruha
    o=np.array(OST[:3]);d.val('ostruha',(0,-.17,7.12),(0,-.36,7.20),.045,t='lak',col=(.34,.16,.12),n=10);d.val('ostruha',(0,-.34,7.20),o+(0,.0,0),.030,t='lak',col=(.34,.16,.12),n=10);d.kolo('kolaO',o,OST[3],.085,d.kost('kolaO',[toc('w',o)]),col=(.2,.2,.22),naboj=.5)
    # práškovací zařízení pod trupem: hrdlo zásobníku a plochý rozmetací kanál s předělem
    d.kv('hrdlo',(0,-.66,2.92),(.36,.16,.34),t='lak',col=(.50,.56,.56));g=(.42,.47,.49)
    for h_,y in((1,-.72),(-1,-.88)):
        P=np.array([[(x*w,y-.05*q,s_) for x in(-1,0,1)] for q,(s_,w) in enumerate(((2.62,.20),(3.0,.24),(3.55,.50),(3.85,.66)))]);d.dt('kanal',P,np.broadcast_to([0,float(h_),0],P.shape),t='lak',col=g)
    for z in(-1,1):
        P=np.array([[(z*w,y-.05*q,s_) for y in(-.72,-.88)] for q,(s_,w) in enumerate(((2.62,.20),(3.0,.24),(3.55,.50),(3.85,.66)))]);d.dt('kanal',P,None,t='lak',col=g)
        d.val('zaves',(z*.40,-1.0,3.45),(z*.40,-.56,3.55),.012,t='ocel',col=(.25,.25,.26),n=6)
    d.des('predel',[(0,-.72,2.66),(0,-.88,2.66),(0,-1.03,3.84),(0,-.87,3.84)],.015,(1,0,0),t='lak',col=g)
    d.val('pitot',(-5.1,.86,1.15),(-5.1,.92,2.15),.016,t='ocel',col=(.3,.3,.3),n=6)
    for x in(1.5,3.0,4.6,5.9):
        for z in(-1,1):d.kv('zavesklapky',(z*x,.80+.023*x,3.28),(.03,.13,.34),t='lak',col=(.72,.66,.52))
    nakloni(d);return d
MIN_,MOD,TMM,SED=(221,230,217),(38,78,134),(26,42,72),(40,42,46)
def natr(zn=''):
    a=M.Arch(TR_,MIN_);S,Y,hr,d=a.S,a.Y,a.hr,a.dej;d(1+0*S,MIN_,0,.46);al=np.abs(np.arctan2(a.X,Y-TR_.ym(S)))/deg
    lin=lambda s:np.interp(s,[.5,1.6,4.2,8.3],[.075,.055,.015,-.005]);d(a.pas(lambda s:lin(s)-.024,lambda s:lin(s)+.024,.56,8.2),MOD,0,.42)
    d(hr(S-7.72)*hr(.03-Y),TMM,0,.5)                                         # tmavá spodní špička trupu
    d(hr(S-.66)*hr(1.70-S)*hr((21-al)*.01),(52,54,58),0,.75)                  # matný pruh proti odleskům před čelním sklem
    for s in(.80,.90,1.00,1.13,1.23,1.33):d(hr(.021-np.abs(S-s))*a.pas(.13,lambda q:.245+.05*(q-.8)),(30,32,36),0,.8)    # žaluzie
    a.dvere(2.55,-.20,1.06,.86,.07,0);a.plechy([1.54,3.18,3.74,4.3,4.85,5.5,6.2,6.98,7.62],(.16,-.22),.018)
    a.spina(np.clip((-.28-Y)/.25,0,1)*hr(S-1.2)*hr(7.4-S),(104,96,82),.30)
    a.kyl(KB);a.kdej(1+0*a.KS,MIN_,0,.46);a.vlajka(7.07,1.03,.36,.24)
    if zn:a.ktext(zn,M.pis('roboto-flex',500),7.13,.55,.150,SED,sirka=.70)
    for p,q,c,si in(((7.55,.50),(7.72,1.62),.42,.02),((7.24,1.63),(8.14,1.63),.5,.016),((6.98,.72),(7.40,1.72),.84,.012)):a.kcara(p,q,c,si)
    a.uloz(OUT+'l68-l60-'+(zn[3:] or 'CSA'))
def detaily(at):
    for n in('kh','kd'):
        at.plechy(n,KR,[.35*i for i in range(2,20)],(.07,.33),.012,seed=11)
        for a,b in((.66,4.33),(4.38,6.55)):at.sparau(n,KR,a,b,.70);at.sparax(n,KR,a,.70,1);at.sparax(n,KR,b,.70,1)
        at.sparau(n,KR,.6,6.5,.065,.6,.03)
    for n in('vh','vd'):
        at.dej(n,1+0*at.G[n][0],MIN_,0,.46);at.plechy(n,VY,(.35,.7,1.05,1.4),(.2,),.012,seed=5);at.sparau(n,VY,.1,1.66,.435);at.sparax(n,VY,1.66,.43,1)
    at.uloz(OUT+ID+'-det')
def list_():
    g=lambda s,y=0.:round(ot(s,y)[0]-L/2,4);h=lambda s,y:round(ot(s,y)[1],3);b=(.57,.0,2.9)
    return dict(id=ID,typ='L-60 Brigadýr',vrtulovy=1,L=L,SP=13.96,HH=round(ot(7.5,1.93)[1]-ZEM,2),z0=g(0),z1=g(8.5),pred=g(0),zad=g(8.5),hrbet=round(h(2.6,1.0),2),bricho=round(h(3,-.6),2),trupR=.58,
        kola=dict(m=ZEM,n=ZEM,rm=KOLO[3],rn=KOLO[3],zm=g(KOLO[2],KOLO[1]),zn=g(.5)),zadni=g(KOLO[2],KOLO[1]),pridove=g(.5),zdvihm=0,zdvihn=0,stoj=[.5,.5],stopa=KOLO[0],vetrak=[0,h(SP_,0),g(SP_),1.25],vrtule=[[0,h(SP_,0),1.25]],detail=ID+'-det',okna=[g(1.7),g(3.7)],
        konec=[6.95,h(2.8,1.02),g(2.8,1.02)],svetlo=[6.80,h(2.1,1.02),g(2.1,1.02)],zadsv=[0,h(8.5,.36),g(8.5,.36)],majak=[[0,h(7.7,1.93),g(7.7,1.93)],[0,h(3,-.6),g(3,-.6)]],lampy=[[-3,h(2,.9),g(2,.9)],[3,h(2,.9),g(2,.9)],[0,h(1,-.5),g(1)]],
        dvere=[dict(k='predni',s=round(ot(2.55,-.6)[0],2),x=.57,prah=round(h(2.55,-.58)-ZEM,2),w=1.06,h=.86)],naklad=dict(s=3.2,x=-.57,prah=1.0),vahadlo=.0,zmereno=dict(delka=8.54,rozpeti=13.96,vyska=2.70),
        pramen='Rozměry: L-60. Tvar: třípohledový výkres na airwar.ru. Nátěr a práškovací zařízení: OK-MIB, Praha-Ruzyně 1965, planes.cz 1067065.',odhad=['levý bok podle pravého','odstín křídla','práškovací zařízení zjednodušené'],motor=[dict(x=0,s0=.3,s1=1.5,r=1.25,vstup=SP_)])
if __name__=='__main__':
    a=sys.argv[1:] or ['tvar','nater','OK-MIB']
    if 'tvar' in a:d=tvar();detaily(d.at);dokonci(d,OUT,ID,list_());print('náklon',round(TH/deg,2),'zem',ZEM)
    if 'nater' in a:natr();print('nátěr')
    for z in a:
        if z[:3]=='OK-':natr(z);print('nátěr',z)
