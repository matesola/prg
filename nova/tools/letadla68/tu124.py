# Tupolev Tu-124V, ČSA. Míry: 30,58 × 25,55 × 8,08 m (D-list balíčku, data/rozmery.csv). Tvar: třípohledový výkres na airwar.ru (tu124-1.gif), vyrovnaný o 0,94 stupně, o které je bokorys natočený.
# Výkres nemá podvozek: poloha kol a rozvor jsou odečtené ze snímku OK-TEA (Commons, CSA Tupolev Tu-124 Soderstrom-2.jpg) po opravě na perspektivu.
import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from casti import *
import malba as M
from PIL import Image
from scipy.interpolate import PchipInterpolator as PI
from tu104 import rez
ID='r68-tu124';L=30.58;OUT='/tmp/fg/out/';ZEM=-2.92
TR_=Trup([(0,-.49,-.49,0,-.49),(.05,-.32,-.66,.18,None),(.30,-.14,-.82,.36,None),(.84,.10,-1.00,.58,None),(1.40,.33,-1.07,.76,None),(1.85,.49,-1.12,.88,None),(2.21,.62,-1.18,.97,None),(2.60,.88,-1.24,1.08,None),(2.93,1.10,-1.28,1.16,None),(3.30,1.22,-1.31,1.24,None),(3.60,1.28,-1.34,1.30,None),(4.57,1.40,-1.41,1.41,None),(5.8,1.45,-1.45,1.45,None),(7,1.45,-1.45,1.45,None),(17.6,1.45,-1.45,1.45,None),(19.3,1.44,-1.38,1.43,None),(21,1.43,-1.26,1.34,None),(21.95,1.43,-1.14,1.27,None),(25.0,1.41,-.66,.98,None),(27.1,1.37,-.28,.69,None),(28.2,1.31,.03,.42,None),(28.66,1.20,.16,.26,None),(28.93,.98,.33,.17,None),(29.05,.63,.63,0,.63)])
OKN=[(7.47,.30),(9.14,.30),(10.23,.30),(11.59,.42),(12.56,.42),(14.02,.30),(15.03,.30),(16.05,.30),(17.04,.30),(18.05,.30),(19.03,.30)];OR=.205
DV=[(5.88,.24,.80,1.38),(20.24,.26,.80,1.30)]
KR=Kridlo(zakonci(rez([(1.0,10.4),(2.35,10.4),(2.62,9.97),(5.97,12.97),(12.775,18.33)],[(1.0,16.4),(4.0,16.42),(5.0,16.68),(12.775,20.55)],[(1.0,-.88),(2.6,-.93),(12.775,-1.30)],[(1,.145),(3,.145),(6,.13),(12.775,.115)],(1.0,2.35,2.62,4.0,5.0,5.97,12.775)),.28,5),.010)
VY=Kridlo(zakonci(rez([(.2,24.24),(4.90,29.30)],[(.2,28.10),(4.90,30.58)],[(0,.60),(5,.60)],[(0,.11),(5,.10)],(.2,4.90)),.22,5),0.)
KY=Kridlo(zakonci(rez([(1.1,24.15),(2.12,25.39),(5.16,29.08)],[(1.1,28.56),(1.34,28.67),(5.16,30.42)],[(1,0),(8,0)],[(1.1,.085),(2.12,.11),(5.16,.10)],(1.1,1.34,2.12,5.16)),.24,5),0.,svisle=True)
KB=(1.0,5.25,22.7,30.6);MO=(1.97,-.99)
def tvar():
    d=Letadlo(L,TR_);d.at=at=M.Detaily((12.9,9.8,20.8),(5.0,24.1,30.7));tr=TR_
    d.plast(n=84,hus=(.08,.18,.45,.80,.86,.92,1.2,1.5,2.0,2.3,2.7,3.0,3.4,4.0,28.8,28.95),dv=[(*q,-1) for q in DV])
    for s,y in OKN:
        for st in(-1,1):d.okno(s,y,st,kruh(OR))
    for i,(s,*_) in enumerate(DV):d.okno(s,.30,-1,kruh(.18),b=[k for k,q in enumerate(d.b) if q[0]==f'dvere{i}'][0]);d.okno(s,.30,1,kruh(OR))
    # prosklená příď navigátora: čelo, osm polí a ploché sklo zaměřovače
    S,Fi=np.meshgrid(np.array([0,.01,.03,.06,.09]),-2*np.pi*np.linspace(0,1,33),indexing='ij');N=tr.nor(S,Fi);N[0]=[0,0,-1];P=tr.bod(S,Fi)+N*.012;d.sit('kabina',P,N,tuv(P,'lak'),mat='sklo')
    for i in range(8):
        a=(22+i*39.5)*deg;a0,a1=a,a+39.5*deg;g=lambda s:.020/max(.12,float(tr.hw(s)));d.ctver([(.125,a0+g(.125)),(.79,a0+g(.79)),(.79,a1-g(.79)),(.125,a1-g(.125))],jm='kabina',nn=7)
    d.ctver([(.115,-19*deg),(.80,-19*deg),(.80,19*deg),(.115,19*deg)],jm='kabina',nn=6)
    for z in(-1,1):
        hr=lambda s,al:(s,z*(math.pi-al*deg));K=lambda s,y:(s,tr.uhelY(s,y,z))
        if z<0:d.ctver([hr(2.27,-10),hr(2.80,-9),hr(2.80,9),hr(2.27,10)])
        d.ctver([hr(2.27,12.5),hr(2.80,11.5),hr(2.84,31),hr(2.33,37)]);d.ctver([hr(2.35,40.5),hr(2.87,34.5),K(3.14,.94),K(2.76,.63)]);d.ctver([K(2.90,.62),K(3.20,.94),K(3.25,.94),K(3.54,.62)]);d.ctver([K(3.36,.90),K(3.44,.95),K(3.60,.94),K(3.62,.70)],nn=4)
    d.telo('radar',[(1.30,0,-.86,.05,.05),(1.6,0,-.95,.36,.28),(2.1,0,-1.06,.46,.40),(2.6,0,-1.15,.40,.30),(3.05,0,-1.24,.08,.06)],n=28,ns=18,t='lak',col=(.62,.64,.62))
    d.kridla(KR,1.0,12.775,at.uv('k'),[(2.68,3.95,.77,.45,35),(5.06,8.55,.77,.45,35)],(8.65,12.20,.77));d.kridla(VY,.2,4.90,at.uv('v'),[],(.75,4.55,.665),jm='vyskovka',vych=20)
    ku=d.kyluv(KB);kuv=lambda X,U,z,P:ku(P,z);d.smerovka(KY,kuv,1.1,1.45,4.80,5.16,.63,24)
    hr_=Hladka([(0,1.40),(.31,1.66),(2.05,1.98),(2.6,2.15),(3.4,2.85),(4.0,3.4)],4.0,(0,0));sl=np.linspace(22.85,26.6,26);v=np.linspace(-1,1,15);S,Vv=np.meshgrid(sl,v,indexing='ij');h=hr_(sl-22.85);w=np.interp(sl,[22.85,23.2,25.4,26.6],[.03,.09,.20,.20]);P=np.stack([w[:,None]*np.sin(Vv*np.pi/2),1.2+(h[:,None]-1.2)*np.sqrt(np.maximum(0,1-np.abs(Vv)**2.2)),S],-1);N=normaly(P);N=np.where((N[...,1:2]<0),-N,N)
    for a,b,z in((0,8,-1),(7,15,1)):d.sit('hrbet',P[:,a:b],N[:,a:b],ku(P[:,a:b],z),lak=True,mat='lak')
    for z in(-1,1):
        n='L' if z<0 else 'R';K=Kridlo.__new__(Kridlo);K.__dict__.update(KR.__dict__);K.st=z
        for x,u1 in((6.15,.72),(8.60,.95)):d.hreben(K,x,.02,u1,.16,z)
        # motor D-20P u kořene: vstup, gondola, výtok, přechod na trup
        mx,my=MO;gu=d.gon(z,8.7,18.1);d.telo('gondola',[(8.74,mx,my,.57,.55),(8.84,mx,my,.64,.62),(9.3,mx+.01,my,.69,.68),(10.5,mx+.02,my,.73,.72),(13,mx+.04,my+.01,.74,.73),(15.4,mx+.04,my+.03,.72,.70),(16.8,mx+.02,my+.06,.63,.62),(18.05,mx-.02,my+.10,.48,.48)],strana=z,n=42,ns=32,uv=gu,lak=True,mat='lak')
        C=np.array([z*mx,my,0]);d.ro('vstup',C,[0,0,1],[(10.2,.485),(9.5,.49),(9.1,.50)],t='mat',n=34,col=(.17,.17,.18));d.ro('vstup',C,[0,0,1],[(9.1,.50),(8.92,.505),(8.80,.52),(8.735,.545),(8.745,.575)],t='hlinik',n=38,col=(.80,.81,.83));d.motor(n,z*mx,my,.485,10.2,.15,1);d.vytok(z*(mx-.02),my+.10,.48,18.05)
        d.telo('prechod',[(15.6,1.15,-.80,.35,.42),(17.2,1.20,-.72,.42,.44),(18.6,1.14,-.62,.32,.32),(19.8,1.14,-.52,.16,.16),(20.45,1.16,-.46,.03,.03)],strana=z,n=24,ns=18,t='kov',col=(.70,.71,.73),ob=(0,1))
        px=4.50;st=[(13.86,px,-1.20,.03,.03),(14.2,px,-1.19,.26,.28),(14.9,px,-1.20,.44,.52),(15.8,px,-1.22,.55,.70),(16.6,px,-1.22,.54,.69),(17.4,px,-1.22,.40,.46),(17.9,px,-1.22,.18,.20),(18.19,px,-1.22,.02,.02)]
        Sg=np.r_[np.linspace(13.86,14.35,7),np.linspace(14.35,17.25,15)[1:],np.linspace(17.25,18.19,8)[1:]];k=dict(strana=z,t='kov',col=(.73,.74,.76));d.telo('pouzdro',st,S=Sg,n=22,w0=.17,w1=.83,**k);d.telo('pouzdro',st,S=Sg[:7],n=14,w0=-.17,w1=.17,**k);d.telo('pouzdro',st,S=Sg[20:],n=14,w0=-.17,w1=.17,**k);d.telo('sachta',[(a,x,y,rx*.96,ry*.96) for a,x,y,rx,ry in st],S=Sg[6:21],n=22,w0=.17,w1=.83,strana=z,t='tma',col=(.10,.11,.10),obr=True)
        for q in(-1,1):
            w0,w1=(0,.17) if q<0 else (-.17,0);a=px*z+q*.46;b=d.kost(f"dvirka{'V' if q==z else 'I'}{n}",[r_('g',(a,-1.55,15.8),(0,0,1),[(0,0),(.18,q*80),(.80,q*80),(1,0)])]);d.telo('dvirka',[(s_,z*x,y,rx,ry) for s_,x,y,rx,ry in st],S=Sg[6:21],n=8,w0=w0,w1=w1,strana=1,t='kov',col=(.73,.74,.76),b=b)
    d.noha(dict(x=4.50,s=14.50,cx=4.50,cy=-1.12,cs=14.60,yo=ZEM+.43,zdvih=.30,stoj=.45,pist=.62,g=lambda st,A:[r_('g',A,(1,0,0),[(0,-94),(.2,-94),(.8,0),(1,0)])],vahadlo=94,roz=.98,kx=.25,r=.43,w=.27,rn=.110,vzpery=[((0,.02,.75),.5)],nuzky=-1,barva=(.50,.53,.54),disk=(.42,.47,.43)))
    d.pridova(dict(cy=-1.10,cs=3.72,s=3.72,vl=.19,yo=ZEM+.33,zdvih=.26,stoj=.45,pist=.78,uhel=-102,kx=.20,r=.33,w=.20,rn=.085,vzpery=[((-.22,-.05,.9),.5),((.22,-.05,.9),.5)],nuzky=1,svetla=(-1,1),barva=(.50,.53,.54),disk=(.42,.47,.43)))
    for z in(-1,1):d.dvirka('dvirkaN'+('L' if z<0 else 'R'),[(z*.34,-1.27,3.45),(z*.34,-1.39,5.90),(z*.34,-1.80,5.90),(z*.34,-1.72,3.45)],(1,0,0),((z*.34,-1.33,4.7),(0,-.04,1)),-z*88,[(0,1),(.18,0),(1,0)],t='lak',col=(.80,.80,.78))
    for a,b in(((0,-.34,26.6),(0,-.62,27.15)),((0,-.20,27.5),(0,-.62,27.15))):d.val('ostruha',a,b,.035,t='lak',col=(.45,.47,.48),n=8)
    d.kv('zlab',(0,1.455,11.8),(.40,.05,2.5),t='lak',col=(.55,.55,.55));d.telo('antena',[(3.85,0,1.30,.02,.03),(4.0,0,1.40,.045,.16),(4.45,0,1.45,.045,.17),(4.75,0,1.40,.02,.03)],n=14,ns=10,t='lak',col=(.45,.46,.46))
    for s0,h in((3.1,.25),(8.9,.18)):d.val('antena',(0,1.1 if s0<4 else 1.43,s0),(0,(1.1 if s0<4 else 1.43)+h+.1,s0+h*.5),.018,.010,t='ocel',col=(.25,.25,.26),n=6)
    return d
BIL,STR,CER=(240,238,230),(178,181,183),(178,40,34)
def csa(zn='OK-TEA'):                                         # CSA Tupolev Tu-124 Soderstrom-1/2.jpg (OK-TEB, OK-TEA)
    a=M.Arch(TR_,BIL);S,Y,hr,d=a.S,a.Y,a.hr,a.dej
    B=[(0,-.62),(1.0,-.60),(2.4,-.66),(3.5,-.86),(4.6,-1.03),(5.8,-1.03),(6.9,-.80),(7.9,-.42),(8.7,-.33),(20,-.33),(24,-.18),(27.5,.20),(29,.45)];f=PI(*zip(*B));spod=lambda s:f(np.clip(s,0,29));d(hr(spod(S)-.045-Y),STR,.85,.33)
    kl=a.mnoh([(.92,-.44),(3.5,-.17),(3.5,-.80),(2.4,-.62),(.92,-.50)]);vr=a.mnoh([(3.42+.12*(1-math.cos(t)),.06-.12*(1-math.sin(t))) for t in np.linspace(0,np.pi/2,8)]+[(20,.06),(24,.10),(28.6,.48),(28.6,.44),(24,-.06),(20,-.17),(8.3,-.17),(7.9,-.30),(6.9,-.74),(5.8,-.97),(4.6,-.97),(3.42,-.78)]);cv=np.maximum(kl,vr);d(cv,CER,0,.38)
    for s0,s1,y in((4.05,8.6,-.20),(4.2,7.9,-.41),(4.4,7.3,-.61)):d(a.mnoh([(s0,y-.025),(s0+.04,y+.025),(s1,y+.025),(s1,y-.025)])*cv,BIL,0,.42)
    d(a.pas(.285,.308,4.8,21.6),CER,0,.4);al=np.abs(np.arctan2(a.X,Y-TR_.ym(S)))/deg;d(hr(S-.86)*hr(2.86-S)*hr((np.interp(S,[.8,1.5,2.3,2.9],[36,40,44,38])-al)*.02),(42,46,52),0,.75);d(hr(.875-S),(150,154,156),.7,.35)
    a.text('ČESKOSLOVENSKÉ AEROLINIE',M.pis('biorhyme',800),8.65,.76,.30,CER,sirka=10.1,mez=.08,tuk=.02,sklon=.24)
    for s,y in OKN:a.okraj(s,y,kruh(OR),.03,(158,160,160),0)
    for s,*_ in DV:a.okraj(s,.30,kruh(OR),.03,(158,160,160),1);a.okraj(s,.30,kruh(.18),.03,(158,160,160),-1)
    for q in DV:a.dvere(*q);a.dvere(*q,strana=1,c=.72)
    for s in(11.59,12.56):a.dvere(s,.36,.56,.86,.12,0,c=.80,sir=.012)
    a.plechy([1.85,3.6,5.1,6.73,8.3,9.7,11.6,14.4,16.6,18.5,21.95,25.0,27.9],(.95,-.1,-.95),.035);a.spina(np.clip((-.9-Y)/.3,0,1)*hr(S-9)*hr(24-S),(70,66,60),.2)
    a.kyl(KB);a.kdej(1+0*a.KS,BIL,0,.42);a.kdej(hr(a.KY-4.90),CER,0,.4);a.kdej(hr(a.KY-4.80)*hr(4.845-a.KY),CER,0,.4);a.vlajka(27.55,3.18,.95,.63);a.ktext(zn,M.pis('roboto-flex',700),26.82,2.06,.33,(38,40,44),sirka=1.26);a.kcara((27.05,1.48),(29.48,4.77),.45,.03);a.kcara((27.05,1.48),(28.7,1.48),.5,.02);a.kcara((29.48,4.77),(30.3,4.77),.5,.02);a.kcara((25.9,2.1),(28.7,4.9),.88,.012);a.kcara((24.9,2.0),(24.9,1.4),.8,.012)
    a.gond();a.gdej(1+0*a.GQ,(184,187,189),.85,.32)
    for q in(.06,.2,.42,.66,.86):a.gdej(hr(.0012-np.abs(a.GQ-q),.001),(120,122,124))
    a.gdej(np.clip((a.GQ-.84)/.16,0,1)*.6,(112,104,96),.7,.45);a.uloz(OUT+'l68-tu124-'+zn[3:])
def detaily(at):
    for n in('kh','kd'):
        at.plechy(n,KR,(2.68,4.0,5.0,6.2,7.4,8.6,10.0,11.2,12.2),(.13,.30,.50,.66),.022,seed=3);at.nabezka(n,KR,.045)
        for a,b,u in((2.68,3.95,.77),(5.06,8.55,.77),(8.65,12.20,.775)):at.sparau(n,KR,a,b,u);at.sparax(n,KR,a,u,1);at.sparax(n,KR,b,u,1)
        at.dej(n,M.Arch.hr(at.G[n][0]-11.35,.02),(206,52,36),0,.42)       # červené konce křídel podle OK-TEA
    for n in('vh','vd'):at.plechy(n,VY,(.75,2.0,3.2,4.55),(.15,.42),.022,seed=5);at.nabezka(n,VY,.05);at.sparau(n,VY,.75,4.55,.668);at.sparax(n,VY,.75,.668,1);at.sparax(n,VY,4.55,.668,1)
    at.uloz(OUT+ID+'-det')
def list_():
    g=lambda s:round(s-L/2,4);return dict(id=ID,typ='Tu-124',L=L,SP=25.55,HH=8.08,z0=g(0),z1=g(L),pred=g(0),zad=g(L),hrbet=1.45,bricho=-1.45,trupR=1.45,
        kola=dict(m=ZEM,n=ZEM,rm=.43,rn=.33,zm=g(14.50),zn=g(3.91)),zadni=g(14.50),pridove=g(3.91),zdvihm=.30,zdvihn=.26,stoj=[.45,.45],stopa=4.50,vetrak=[MO[0],MO[1],g(10.2),.485],detail=ID+'-det',okna=[g(7.0),g(19.5)],
        konec=[12.75,-1.30,g(19.3)],svetlo=[12.5,-1.30,g(18.45)],zadsv=[0,.63,g(29.07)],majak=[[0,1.50,g(13.6)],[0,-1.50,g(12.5)]],lampy=[[-.17,-1.75,g(3.55)],[.17,-1.75,g(3.55)],[0,-1.5,g(3.4)]],
        dvere=[dict(k='predni',s=5.88,x=-1.42,prah=round(.24-.69-ZEM,2),w=.80,h=1.38),dict(k='zadni',s=20.24,x=-1.36,prah=round(.26-.65-ZEM,2),w=.80,h=1.30)],naklad=dict(s=8.4,x=1.15,prah=round(-.95-.35-ZEM,2),odhad=True),vahadlo=.52,zmereno=dict(delka=30.58,rozpeti=25.55,vyska=8.08),
        pramen='Rozměry: data/rozmery.csv. Tvar: třípohledový výkres Tu-124 na airwar.ru. Podvozek: odečtený ze snímku OK-TEA na Commons. Nátěr: snímky OK-TEA a OK-TEB.',odhad=['poloha kol a zdvih tlumičů (výkres je nekreslí)','nákladové dveře','průřez křídla mezi kořenem a koncem'],motor=[dict(x=MO[0],s0=8.74,s1=18.05,r=.74,vstup=8.74)])
if __name__=='__main__':
    a=sys.argv[1:] or ['tvar','nater'];d=tvar()
    if 'tvar' in a:detaily(d.at);dokonci(d,OUT,ID,list_())
    for z in a:
        if z[:3]=='OK-':csa(z);print('nátěr',z)
