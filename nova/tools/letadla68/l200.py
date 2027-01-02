# Let L-200A Morava, Aerotaxi ČSA. Míry: 12,31 × 8,61 m.
# Tvar: výkres L-200A (bokorys, l200-2.gif) a L-200D (čelní pohled a půdorys, l200-1.gif) na airwar.ru, osa y=0 je vodorovná osa výkresu. Nátěr: snímek Aerotaxi ČSA na staré Ruzyni (leteckabadatelna.cz, černobílý, bez data), barvy podle kresleného profilu OK-OFE. Jen předlohy k pohledu.
import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from casti import *
import malba as M
ID='r68-l200';L=8.61;OUT='/tmp/fg/out/';ZEM=-1.13
TR_=Trup([(0,-.02,-.02,0,-.02),(.04,.10,-.13,.10,None),(.12,.16,-.17,.16,None),(.29,.23,-.215,.245,None),(.785,.395,-.325,.43,None),(1.19,.52,-.355,.55,None),(1.57,.61,-.365,.635,None),(1.83,.83,-.365,.67,None),(2.12,1.01,-.365,.685,None),(2.41,1.094,-.365,.69,None),(2.70,1.117,-.365,.69,None),(3.11,1.094,-.365,.68,None),(3.52,1.006,-.36,.645,None),(3.87,.913,-.345,.585,None),(4.48,.70,-.305,.47,None),(5.2,.575,-.25,.375,None),(6.14,.48,-.175,.27,None),(7.0,.40,-.09,.17,None),(7.47,.35,-.05,.115,None),(7.9,.26,0,.07,None),(8.2,.12,.06,.02,None),(8.61,.092,.088,.002,None)],ob=(0,0),sup=lambda s:np.interp(s,[0,.8,1.6,2.1,3.5,4.5,7],[2.,2.3,2.7,3.0,3.0,2.5,2.1]))
TR_.top=Hladka([(q[0],q[1]) for q in [(0,-.02),(.04,.10),(.12,.16),(.29,.23),(.785,.395),(1.19,.52),(1.57,.61),(1.83,.83),(2.12,1.01),(2.41,1.094),(2.70,1.117),(3.11,1.094),(3.52,1.006),(3.87,.913),(4.48,.70),(5.2,.575),(6.14,.48),(7.0,.40),(7.47,.35),(7.9,.26),(8.2,.12),(8.61,.092)]],L,(0,0))
wy=lambda x:-.27+.0815*(x-.7)
KR=Kridlo([(.35,1.98,3.95,wy(.5),.15),(.72,2.06,3.90,wy(.72),.15),(1.7,2.13,3.79,wy(1.7),.145),(5.95,2.45,3.40,wy(5.95),.12)],.02)
VY=Kridlo([(.0,7.62,8.47,.345,.10),(1.92,7.62,8.47,.345,.10)],0.)
KB=(.05,1.30,7.4,8.62);NX,SP_=1.70,.80
OK1=[(2.09,.45),(2.16,.41),(2.88,.41),(2.97,.48),(2.99,.80),(2.94,.965),(2.84,1.0),(2.46,.975),(2.29,.88),(2.18,.70)]   # okno dveří a zadní okno (s, y) z bokorysu
OK2=[(3.16,.485),(3.22,.445),(3.56,.465),(3.71,.555),(3.79,.695),(3.74,.80),(3.56,.895),(3.26,.965),(3.18,.91)]
def sklo(d,K,st):                                 # okno daně výškou na boku, stejně se kreslí i rámeček, takže na sebe sednou
    K=np.array(K+K[:1],float);c=K[:-1].mean(0);q=np.concatenate([a+(b-a)*np.linspace(0,1,4,endpoint=False)[:,None] for a,b in zip(K[:-1],K[1:])]+[K[:1]]);f=np.array([0,.35,.7,1.])[:,None,None];Q=c+(q-c)*f;S=Q[...,0];F=np.array([[TR_.uhelY(s,y,st) for s,y in r] for r in Q]);N=TR_.nor(S,F);P=TR_.bod(S,F)+N*.011;d.sit('okno',P,N,tuv(P,'lak'),mat='sklo')
def vetsi(K,o):K=np.array(K,float);c=K.mean(0);v=K-c;return [tuple(q) for q in c+v*(1+o/np.linalg.norm(v,axis=1))[:,None]]
def tvar():
    d=Letadlo(L,TR_);d.at=at=M.Detaily((6.0,1.9,4.0),(1.95,7.55,8.55),barva=(206,209,211),kov=.72,dr=.36);tr=TR_
    d.plast(n=60,hus=(.04,.08,.12,.2,.29,1.57,1.66,1.74,1.83,1.97,2.12,2.26,2.41,7.9,8.05,8.2))
    for z in(-1,1):
        K=lambda s,y:(s,tr.uhelY(s,y,z));h=lambda s,al:(s,z*(math.pi-al*deg))
        d.ctver([h(1.62,3),h(2.10,3),h(2.11,36),h(1.65,42)],nn=7);d.ctver([K(1.66,.47),K(2.00,.84),K(2.06,.80),K(1.90,.44)],nn=5)
        # velké boční okno ve dveřích a zadní okno: obrysy odečtené z bokorysu
        sklo(d,OK1,z);sklo(d,OK2,z)
    d.kridla(KR,.35,5.95,at.uv('k'),[(.80,3.40,.74,.06,40)],(3.45,5.80,.76));d.kridla(VY,.0,1.90,at.uv('v'),[],(.14,1.80,.52),jm='vyskovka',vych=25)
    ku=d.kyluv(KB)
    for z in(-1,1):        # koncová svislá plocha se směrovkou, oblá nahoře i dole
        KY=Kridlo([(.07,7.80,8.36,0,.03),(.10,7.66,8.46,0,.05),(.17,7.54,8.53,0,.065),(.30,7.49,8.55,0,.07),(1.0,7.65,8.47,0,.07),(1.13,7.72,8.41,0,.065),(1.21,7.82,8.31,0,.05),(1.25,7.97,8.16,0,.03)],0.,svisle=True,zaklad=(z*1.92,0));kuv=lambda X,U,q,P:ku(P,q);k=dict(uv=kuv,lak=True,mat='lak');n='L' if z<0 else 'R'
        KY.kus(d,'kyl',.07,1.25,0,.585,**k);c,o=KY.osa(.12,1.2,.59,0);KY.kus(d,'smerovka',.07,1.25,.592,1,nos=True,b=d.kost('smerovka'+n,[r_('r',c,o,[(-1,-25),(0,0),(1,25)])]),**k)
        d.telo('tank',[(1.88,6.0,.20,.0,.0),(1.92,6.0,.20,.06,.09),(2.05,6.0,.20,.11,.165),(2.35,6.0,.20,.15,.215),(2.65,6.0,.20,.155,.215),(3.0,6.0,.195,.125,.165),(3.4,6.0,.185,.055,.075),(3.68,6.0,.18,.0,.0)],strana=z,n=24,ns=18,ob=(1,0),t='lak',col=(.90,.90,.885))
        # blesk na vnějším boku nádrže
        B=np.array([(2.33,.275),(2.56,.215),(2.53,.255),(2.82,.155),(2.60,.185),(2.63,.145),(2.33,.275)]);X=6.0+.157-.35*np.maximum(0,B[:,0]-2.62)**1.5*.45;d.sit('blesk',np.stack([np.stack([z*(X+.004),B[:,1],B[:,0]],1),np.broadcast_to(np.array([z*6.161,.215,2.56]),(len(B),3))]),np.broadcast_to([float(z),0,0],(2,len(B),3)),tuv(np.zeros((2,len(B),3)),'lak'),col=(.05,.05,.06))
        # motorová gondola
        C=np.array([z*NX,0,0]);gs=[(.84,NX,-.035,.175,.20),(.90,NX,-.12,.235,.30),(1.09,NX,-.21,.275,.365),(1.5,NX,-.235,.29,.375),(2.04,NX,-.285,.295,.355),(2.45,NX,-.325,.295,.32),(2.90,NX,-.365,.285,.265),(3.29,NX,-.375,.25,.225),(3.58,NX,-.365,.18,.145),(3.78,NX,-.345,.04,.04)]
        d.telo('gondola',gs,strana=z,n=32,ns=26,uv=d.gon(z,.84,3.78),lak=True,mat='lak',ob=(0,0));d.ro('celo',C+(0,-.035,0),[0,0,1],[(.845,0),(.84,.18)],t='tma',n=18,col=(.05,.05,.055))
        for q,y,r in((.06,-.30,.075),(-.10,-.16,.05)):d.ro('vstup',[z*NX+q,y,0],[0,0,1],[(.90,0),(.895,r),(.95,r*1.15)],t='tma',n=14,col=(.03,.03,.03))
        d.telo('vyfuk',[(2.05,NX+.24,-.32,.035,.035),(2.15,NX+.27,-.33,.075,.075),(2.85,NX+.27,-.34,.07,.07),(2.95,NX+.27,-.34,.065,.065)],strana=z,n=14,ns=8,ob=(0,0),t='ocel',col=(.45,.42,.38));d.ro('vyfuk',[z*(NX+.27),-.34,0],[0,0,1],[(2.94,0),(2.94,.06)],t='tma',n=12,col=(.05,.04,.04))
        d.vrtule('L' if z<0 else 'R',z*NX,0,SP_,.95,rs=.175,lop=2,kl=.365,barva=(.56,.57,.58),konce=(.56,.57,.58),spin=(.16,.17,.19))
        # hlavní podvozek: kolo zpola v gondole, dvířka
        k=d.kost('kola'+('L' if z<0 else 'R'),[toc('w',(z*1.73,ZEM+.25,2.93))]);d.val('noha',(z*1.73,-.42,2.72),(z*1.64,ZEM+.34,2.88),.045,t='lak',col=(.62,.64,.64),n=12);d.val('noha',(z*1.64,ZEM+.38,2.87),(z*1.64,ZEM+.25,2.93),.032,t='hlinik',col=(.8,.82,.84),n=10);d.val('noha',(z*1.62,ZEM+.25,2.93),(z*1.76,ZEM+.25,2.93),.028,t='ocel',col=(.5,.5,.5),n=8);d.kolo('kola',(z*1.73,ZEM+.25,2.93),.25,.15,k,col=(.58,.60,.60))
        for q in(-1,1):xa=z*1.70+q*.20;d.des('dvirka',[(xa,-.60,2.50),(xa,-.60,3.35),(xa+q*.05,-.80,3.28),(xa+q*.05,-.84,2.55)],.014,(1,-q*.2,0),t='kov',col=(.74,.75,.77))
        d.val('stupacka',(z*.69,-.36,3.9),(z*.86,-.62,3.95),.014,t='ocel',col=(.3,.3,.3),n=6);d.kv('stupacka',(z*.90,-.63,3.95),(.14,.02,.10),t='ocel',col=(.2,.2,.2))
    # hřbetní hřeben od kabiny k ocasu
    sl=np.linspace(4.35,7.95,22);ho=np.interp(sl,[4.35,4.5,6.14,7.47,7.95],[.72,.715,.625,.565,.53]);P=np.stack([np.stack([x*np.interp(sl,[4.35,4.6,7.95],[.10,.055,.035]),TR_.top(sl)-.03+(ho-TR_.top(sl)+.03)*q,sl],-1) for x,q in((-1,0),(-.55,.9),(0,1),(.55,.9),(1,0))],1);N=normaly(P);N=np.where((N[...,1:2]<0)|False,-N,N);d.dt('hrbet',P,N,t='lak',col=(.90,.90,.885))
    # příďové kolo: noha skloněná dopředu, na ní štítek
    o=np.array((0,ZEM+.21,.10));A=np.array((0,-.20,.42));V=A+(o-A)*.62;w=d.kost('kolaN',[toc('wn',o)]);d.val('pridova',A,V,.045,t='lak',col=(.62,.64,.64),n=12);d.val('pridova',V,V+(o-V)*.35,.030,t='hlinik',col=(.8,.82,.84),n=10);e=V+(o-V)*.33
    for q in(-1,1):d.val('vidlice',e,e+(q*.075,-.02,-.01),.022,t='lak',col=(.62,.64,.64),n=8);d.val('vidlice',e+(q*.075,-.02,-.01),o+(q*.075,0,0),.018,t='lak',col=(.62,.64,.64),n=8)
    d.kolo('kolaN',o,.21,.11,w,col=(.58,.60,.60));d.des('stitek',[(-.11,-.28,.235),(.11,-.28,.235),(.085,-.66,.10),(-.085,-.66,.10)],.012,(0,.33,-1),t='lak',col=(.90,.90,.885))
    d.val('antena',(0,1.10,2.95),(0,1.47,2.98),.008,t='ocel',col=(.3,.3,.3),n=6);d.val('pitot',(-4.0,-.02,2.6),(-4.0,-.20,2.6),.010,t='ocel',col=(.3,.3,.3),n=6);d.val('anten2',(0,-.34,4.12),(0,-.63,4.14),.012,t='ocel',col=(.3,.3,.3),n=6)
    return d
BIL,CER,TM,STR,SED=(238,238,233),(186,40,36),(36,42,62),(184,187,190),(40,42,46)
def natr(zn=''):
    a=M.Arch(TR_,BIL);S,Y,hr,d=a.S,a.Y,a.hr,a.dej;I=np.interp
    d(hr(I(S,[0,.8,1.6,4.5,8.6],[-.16,-.20,-.16,-.12,.02])-Y),STR,.80,.30)          # leštěný spodek
    # tmavá záď přídě, okolí kabiny až za zadní okno
    hor=lambda s:I(s,[.55,1.2,1.7,2.2,3.5,3.95,4.15],[.285,.36,.385,.395,.40,.50,.80]);d(hr(Y-hor(S))*hr(S-.62)*hr(3.86-S+.0*Y)*(1-hr(Y-.985)*hr(S-2.18)),TM,0,.40);d(a.mnoh([(3.80,.43),(4.00,.56),(4.02,.72),(3.90,.88),(3.80,.95)]),TM,0,.4)
    d(hr(S-.45)*hr(.64-S)*hr(Y-.30),TM,0,.5)
    lin=lambda s:I(s,[.3,.9,1.7,4.5,8.2],[.12,.20,.27,.28,.20]);d(a.pas(lambda s:lin(s)-.028,lambda s:lin(s)+.028,.30,8.1),CER,0,.40)
    d(a.mnoh([(.06,-.02),(.45,-.02),(.95,-.055),(1.35,-.17),(1.35,-.34),(.7,-.34),(.06,-.15)]),CER,0,.40)
    for q in(.075,.005,-.065,-.135):d(a.mnoh([(.95+.9*(.075-q),q),(1.95,q),(1.95,q+.030),(.95+.9*(.075-q),q+.030)]),CER,0,.42)   # linky na boku přídě, rodinný znak nátěrů ČSA
    for K in(OK1,OK2):d(a.mnoh(vetsi(K,.030)),(196,199,201),0,.42)
    al=np.abs(np.arctan2(a.X,Y-TR_.ym(S)))/deg;d(hr(.022-np.abs(S-1.60))*hr((44-al)*.01),(206,208,209),0,.42);d(hr(.022-np.abs(S-2.135))*hr((40-al)*.01),(206,208,209),0,.42);d(hr(.030-np.abs(a.X))*hr(S-1.6)*hr(2.14-S)*hr(Y-.3),(206,208,209),0,.42)
    a.dvere(2.52,.40,1.10,1.25,.16,0);a.dvere(4.18,.08,.66,.40,.06,-1);a.plechy([.29,.785,1.19,1.57,3.05,3.87,4.56,5.3,6.14,6.9,7.47],(.02,),.02);a.spina(np.clip((-.2-Y)/.2,0,1)*hr(S-3.6)*hr(7-S),(86,80,70),.2)
    a.kyl(KB);a.kdej(1+0*a.KS,BIL,0,.42);le=I(a.KY,[.07,.17,.30,1.0,1.13,1.25],[7.80,7.54,7.49,7.65,7.72,7.97]);a.kdej(hr(le+.12-a.KS),CER,0,.42);a.vlajka(7.80,.80,.36,.24)
    if zn:a.ktext(zn,M.pis('roboto-flex',500),8.03,.54,.15,SED,sirka=.66)
    I2=lambda y:I(y,[.07,.17,.30,1.0,1.25],[7.80,7.54,7.49,7.65,7.97]);I3=lambda y:I(y,[.07,.17,.30,1.0,1.25],[8.36,8.53,8.55,8.47,8.16]);hz=lambda y:I2(y)+.588*(I3(y)-I2(y))
    for p,q in((.08,.17),(.17,.30),(.30,1.0),(1.0,1.24)):a.kcara((hz(p),p),(hz(q),q),.42,.018)
    a.gond();Q=a.GQ*2.94+.84;V=np.abs(a.GW-.5)*2     # V: 0 nahoře, 1 dole
    a.gdej(1+0*Q,BIL,0,.42);a.gdej(hr(1.20-Q),TM,0,.5);a.gdej(hr(Q-1.20)*hr(1.20+.42*V-Q)*hr(V-.25),CER,0,.42);a.gdej(hr(.022-np.abs(V-.27),.004)*hr(Q-1.2)*hr(2.2-Q),CER,0,.42);a.gdej(hr(V-.62,.01)*hr(Q-1.75),STR,.75,.34)
    for q in(1.20,1.68,2.08,2.75):a.gdej(hr(.006-np.abs(Q-q),.004)*.6,(96,98,102))
    a.uloz(OUT+'l68-l200-'+(zn[3:] or 'CSA'))
def detaily(at):
    for n in('kh','kd'):
        at.plechy(n,KR,(.72,1.35,2.05,2.9,3.4,4.3,5.1),(.10,.30,.55),.02,seed=7)
        for a,b,u in((.80,3.40,.74),(3.45,5.80,.76)):at.sparau(n,KR,a,b,u);at.sparax(n,KR,a,u,1);at.sparax(n,KR,b,u,1)
    X,S=at.G['kh'];at.dej('kh',(X<1.05)*(X>.66)*1.,(60,62,66),0,.85)          # matný nášlapný pás u trupu
    for n in('vh','vd'):at.plechy(n,VY,(.6,1.2),(.2,),.02,seed=5);at.sparau(n,VY,.14,1.80,.525)
    at.uloz(OUT+ID+'-det')
def list_():
    g=lambda s:round(s-L/2,4)
    return dict(id=ID,typ='L-200 Morava',vrtulovy=1,L=L,SP=12.31,HH=round(1.25-ZEM,2),z0=g(0),z1=g(L),pred=g(0),zad=g(L),hrbet=1.1,bricho=-.37,trupR=.69,
        kola=dict(m=ZEM,n=ZEM,rm=.25,rn=.21,zm=g(2.93),zn=g(.10)),zadni=g(2.93),pridove=g(.10),zdvihm=0,zdvihn=0,stoj=[.5,.5],stopa=1.73,vetrak=[NX,0,g(SP_),.95],vrtule=[[NX,0,.95]],detail=ID+'-det',okna=[g(1.7),g(3.8)],
        konec=[6.1,.20,g(2.3)],svetlo=[6.02,.30,g(1.95)],zadsv=[0,.10,g(8.25)],majak=[[0,1.14,g(2.6)],[0,-.40,g(3.0)]],lampy=[[-3.5,-.1,g(2.3)],[3.5,-.1,g(2.3)],[0,-.2,g(.05)]],
        dvere=[dict(k='predni',s=2.52,x=.68,prah=round(-.22-ZEM,2),w=1.1,h=1.25)],naklad=dict(s=4.18,x=-.5,prah=1.0),vahadlo=.0,zmereno=dict(delka=8.61,rozpeti=12.31,vyska=2.25),
        pramen='Rozměry: L-200A. Tvar: výkresy L-200A a L-200D na airwar.ru. Nátěr: snímek Aerotaxi ČSA na staré Ruzyni (leteckabadatelna.cz, bez data), barvy podle kresleného profilu OK-OFE.',odhad=['šířky trupu mezi řezy','přesné rozvržení barev na přídi','dvoulisté vrtule jako na snímku'],motor=[dict(x=NX,s0=.8,s1=3.8,r=.95,vstup=SP_)])
if __name__=='__main__':
    a=sys.argv[1:] or ['tvar','nater']
    if 'tvar' in a:d=tvar();detaily(d.at);dokonci(d,OUT,ID,list_())
    if 'nater' in a:natr();print('nátěr')
    for z in a:
        if z[:3]=='OK-':natr(z);print('nátěr',z)
