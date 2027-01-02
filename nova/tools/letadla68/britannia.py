# Bristol 175 Britannia 318, Cubana de Aviación CU-T668. Míry: 37,87 × 43,36 × 11,43 m (řada 310).
# Tvar: třípohledový výkres Britannie 310 na airwar.ru (britannia-1.gif), svisle srovnaný na výšku 11,43 m.
# Nátěr: CU-T668, Praha-Ruzyně, květen 1968, Míla Daniel, planes.cz 1008622 (jen předloha k pohledu). Pták společnosti na přídi a na kýlu je vynechaný.
import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from casti import *
import malba as M
from scipy.interpolate import PchipInterpolator as PI
from tu104 import rez
ID='r68-britannia';L=37.87;OUT='/tmp/fg/out/';ZEM=-3.78
TR_=Trup([(0,-.58,-.58,0,-.58),(.05,-.43,-.75,.15,None),(.3,-.17,-.97,.38,None),(.8,.10,-1.18,.66,None),(1.25,.30,-1.33,.87,None),(1.75,.50,-1.47,1.07,-.46),(2.71,.84,-1.63,1.38,-.33),(3.2,1.17,-1.68,1.50,-.23),(3.74,1.54,-1.73,1.61,-.10),(4.2,1.64,-1.76,1.67,-.05),(5.43,1.74,-1.81,1.77,0),(7.0,1.80,-1.83,1.83,0),(8.5,1.83,-1.83,1.83,0),(26.2,1.83,-1.83,1.83,0),(27.6,1.74,-1.82,1.82,0),(29.0,1.58,-1.74,1.66,0),(30.4,1.38,-1.58,1.43,0),(32.0,1.13,-1.36,1.24,0),(33.5,.91,-1.16,1.04,-.02),(35.0,.68,-.94,.81,-.05),(36.3,.45,-.68,.55,-.08),(37.2,.21,-.40,.30,-.1),(37.7,0,-.22,.12,None),(37.87,-.12,-.12,0,-.12)])
OKN=[5.02,8.48,10.88,11.91,12.88,13.90,14.95,15.97,17.01,18.06,19.08,20.16,21.20,24.23,25.24,26.27,27.29,29.90];OY=.47;OK_=kruh(.205,20,.30)
DV=[(6.41,.39,.74,1.83),(22.47,.33,.78,1.81)]
KR=Kridlo(zakonci(rez([(1.0,13.0),(3.6,13.72),(21.68,17.06)],[(1.0,19.95),(2.2,19.85),(21.68,19.03)],[(1.0,-1.16),(4.8,-.95),(21.68,-.22)],[(1,.16),(9,.145),(21.68,.12)],(1.0,2.2,3.6,9.7,15.0,21.68)),.85,6,zkos=.40),.02)
VY=Kridlo(zakonci(rez([(.1,31.75),(8.47,33.42)],[(.1,36.2),(8.47,35.45)],[(.1,-.42),(8.47,-.42)],[(0,.12),(9,.10)],(.1,8.47)),.55,6,zkos=.45),0.)
KY=Kridlo(zakonci([(.9,30.6,37.05,0,.12),(2.0,30.8,36.88,0,.12),(3.0,31.05,36.70,0,.115),(3.7,31.58,36.57,0,.11),(4.5,32.06,36.42,0,.105),(5.5,32.42,36.20,0,.10),(6.7,32.74,35.96,0,.095),(7.64,32.95,35.78,0,.09)],.55,6,zkos=.45),0.,svisle=True)
KB=(.8,7.75,25.9,37.2);MOT=[(4.81,-.58,10.60),(9.74,-.45,11.68)]
def tvar():
    d=Letadlo(L,TR_);d.at=at=M.Detaily((21.9,12.8,20.1),(8.6,31.6,36.4));tr=TR_;d.plast(n=84,hus=(.02,.1,.2,.55,1.0,1.5,2.2,2.75,3.0,3.3,3.55,3.9,4.1,37.5,37.8),dv=[(*q,-1) for q in DV])
    for s in OKN:
        for st in(-1,1):d.okno(s,OY,st,OK_)
    for z in(-1,1):        # kabina: věnec úzkých skel dokola
        hr=lambda s,al:(s,z*(math.pi-al*deg));K=lambda s,y:(s,tr.uhelY(s,y,z));d.ctver([hr(2.80,1.5),hr(3.40,1.3),hr(3.42,12),hr(2.83,15)]);d.ctver([hr(2.84,17.5),hr(3.43,14),hr(3.48,24),hr(2.94,30)]);d.ctver([hr(2.96,32.5),hr(3.50,26),hr(3.60,35.5),hr(3.16,44.5)]);d.ctver([hr(3.20,47),hr(3.62,37.5),K(3.78,1.22),K(3.52,.77)]);d.ctver([K(3.60,.77),K(3.83,1.22),K(4.02,1.22),K(3.96,.77)]);d.ctver([K(4.04,.77),K(4.09,1.22),K(4.40,1.22),K(4.40,.77)])
        d.ctver([hr(3.66,20),hr(3.84,19),hr(3.90,27),hr(3.74,29)],nn=4);d.ctver([hr(3.92,28),hr(4.08,27),hr(4.16,34),hr(4.02,36)],nn=4)
    d.kridla(KR,1.0,21.68,at.uv('k'),[(2.0,3.75,.74,.45,40),(5.95,8.75,.74,.45,40),(10.75,13.9,.74,.40,40)],(14.05,20.6,.72));d.kridla(VY,.1,8.47,at.uv('v'),[],(.95,7.75,.655),jm='vyskovka',vych=20)
    ku=d.kyluv(KB);kuv=lambda X,U,z,P:ku(P,z);d.smerovka(KY,kuv,.9,1.36,7.1,7.64,.585,22)
    hr_=Hladka([(0,1.80),(1.4,1.84),(2.6,2.02),(3.9,2.33),(4.6,2.68),(5.1,3.08),(5.7,3.8)],5.7,(0,0));sl=np.linspace(26.0,31.7,32);v=np.linspace(-1,1,17);S,Vv=np.meshgrid(sl,v,indexing='ij');h=hr_(sl-26.0);w=np.interp(sl,[26.0,26.6,28.5,31.7],[.03,.10,.26,.34]);P=np.stack([w[:,None]*np.sin(Vv*np.pi/2),1.2+(h[:,None]-1.2)*np.sqrt(np.maximum(0,1-np.abs(Vv)**2.4)),S],-1);N=normaly(P);N=np.where(N[...,1:2]<0,-N,N)
    for a,b,z in((0,9,-1),(8,17,1)):d.sit('hrbet',P[:,a:b],N[:,a:b],ku(P[:,a:b],z),lak=True,mat='lak')
    KOV=(.73,.74,.76)
    for z in(-1,1):        # Bristol Proteus 765: prstencový vstup kolem kužele, dlouhá gondola přes křídlo, na konci výtoková trubka
        for i,(x,y,sp) in enumerate(MOT):
            n=('L' if z<0 else 'R')+('' if i==0 else '2');a=sp+.20;C=np.array([z*x,y,0]);d.telo('gondola',[(a+.02,x,y,.65,.65),(a+.12,x,y,.70,.70),(a+.6,x,y-.01,.77,.78),(a+1.3,x,y-.03,.84,.86),(a+1.9,x,y-.05,.875,.92)],strana=z,n=44,ns=20,uv=d.gon(z,a,a+1.9),lak=True,mat='lak',ob=(1,0))
            d.ro('vstup',C,[0,0,1],[(a+.14,.60),(a+.02,.605),(a-.035,.625),(a-.01,.65),(a+.05,.675),(a+.14,.705)],t='hlinik',n=44,col=(.80,.81,.82));d.ro('vstup',C,[0,0,1],[(a+.9,.43),(a+.9,.58),(a+.14,.60)],t='tma',n=36,col=(.03,.03,.035));d.ro('vstup',C,[0,0,1],[(a-.02,.42),(a+.9,.43)],t='ocel',n=30,col=(.25,.25,.26))
            gs=[(a+1.9,x,y-.05,.875,.92),(12.9 if i==0 else 14.1,x,-.63 if i==0 else -.53,.95 if i==0 else .86,1.0 if i==0 else .94)]+([(15.0,x,-.76,.97,1.20),(16.6,x,-.88,.95,1.24),(18.3,x,-1.04,.84,1.02),(19.6,x,-1.24,.60,.64),(20.6,x,-1.40,.36,.32),(21.05,x,-1.46,.25,.20)] if i==0 else [(15.6,x,-.58,.85,1.02),(17.0,x,-.66,.78,.92),(18.3,x,-.82,.62,.56),(19.3,x,-.94,.42,.34),(20.1,x,-1.0,.24,.20)])
            if i:d.telo('bryla',gs,n=36,ns=34,strana=z,t='kov',col=KOV,ob=(0,0))
            else:
                Sg=np.r_[np.linspace(a+1.9,16.3,18),np.linspace(16.3,19.6,13)[1:],np.linspace(19.6,21.05,8)[1:]];k=dict(strana=z,t='kov',col=KOV,ob=(0,0));d.telo('bryla',gs,S=Sg,n=28,w0=.12,w1=.88,**k);d.telo('bryla',gs,S=Sg[:18],n=10,w0=-.12,w1=.12,**k);d.telo('bryla',gs,S=Sg[29:],n=10,w0=-.12,w1=.12,**k);d.telo('sachta',[(s_,x_,y_,rx*.95,ry*.95) for s_,x_,y_,rx,ry in gs],S=Sg[17:30],n=20,w0=.12,w1=.88,strana=z,ob=(0,0),t='tma',col=(.08,.09,.085),obr=True)
                for q in(-1,1):xa=x*z+q*.64;b=d.kost(f"dvirka{'V' if q==z else 'I'}{n}",[r_('g',(xa,-1.80,18),(0,0,1),[(0,0),(.18,q*85),(.999,q*85)])]);w0,w1=(0,.12) if q<0 else (-.12,0);d.telo('dvirka',[(s_,z*x_,y_,rx,ry) for s_,x_,y_,rx,ry in gs],S=Sg[17:30],n=7,w0=w0,w1=w1,strana=1,ob=(0,0),t='kov',col=KOV,b=b)
            e=gs[-1];d.ro('vytok',[z*x,e[2],0],[0,0,1],[(e[0]-.02,.20),(e[0]+.02,.215),(e[0]+.03,.19),(e[0]-.5,.18),(e[0]-.5,0)],t='ocel',n=22,col=(.16,.14,.13));d.telo('sani',[(a+.5,x,y-.74,.05,.03),(a+.75,x,y-.80,.30,.13),(a+1.8,x,y-.88,.30,.13),(a+2.7,x,y-.90,.05,.03)],strana=z,n=16,ns=12,t='kov',col=KOV)
            d.vrtule(n,z*x,y,sp,2.44,rs=.42,kl=.83,barva=(.42,.43,.44),spin=(.66,.67,.68))
        d.telo('naboj',[(12.0,.3,-1.45,.05,.04),(13.0,.4,-1.32,.95,.36),(14.6,.45,-1.20,1.45,.62),(16.6,.5,-1.14,1.62,.76),(18.8,.5,-1.14,1.55,.70),(20.4,.4,-1.18,1.20,.48),(22.2,.25,-1.30,.10,.10)],strana=z,n=30,ns=26,ob=(0,0),w0=-.1,w1=.5,t='kov',col=KOV)
    d.noha(dict(x=4.74,s=16.61,cx=4.78,cy=-1.45,cs=16.45,yo=ZEM+.50,zdvih=.34,stoj=.45,pist=.72,g=lambda st,A:[r_('g',A,(1,0,0),[(0,-93),(.2,-93),(.8,0),(1,0)])],vahadlo=93,roz=1.24,kx=.28,r=.50,w=.30,rn=.14,vzpery=[((0,.05,1.0),.55)],nuzky=-1,barva=(.60,.62,.62),disk=(.56,.58,.58)))
    d.pridova(dict(cy=-1.48,cs=4.15,s=4.15,yo=ZEM+.42,zdvih=.30,stoj=.45,pist=.72,uhel=-100,kx=.20,r=.42,w=.24,rn=.10,vzpery=[((0,-.05,.95),.45)],nuzky=-1,svetla=(0,),barva=(.60,.62,.62),disk=(.56,.58,.58)))
    for z in(-1,1):d.dvirka('dvirkaN'+('L' if z<0 else 'R'),[(z*.38,-1.71,3.9),(z*.38,-1.77,5.5),(z*.41,-2.28,5.4),(z*.41,-2.25,4.0)],(1,0,0),((z*.38,-1.74,4.7),(0,-.04,1)),-z*86,[(0,1),(.18,0),(1,0)],t='kov')
    d.val('antena',(0,1.80,10.25),(0,2.35,10.70),.035,.014,t='lak',col=(.20,.20,.22),n=8);d.val('antena',(0,1.62,4.55),(0,1.98,4.72),.02,t='ocel',col=(.5,.5,.5),n=6);d.val('antena',(0,1.97,4.50),(0,1.98,4.95),.016,t='ocel',col=(.5,.5,.5),n=6);d.des('antena',[(0,-1.81,8.9),(0,-1.81,9.25),(0,-2.14,9.4),(0,-2.14,9.22)],.03,(1,0,0),t='lak',col=(.75,.75,.75))
    return d
BIL,STR,CER,NAV=(240,238,228),(176,179,181),(176,34,42),(34,42,70)
gl=lambda B:(lambda f:(lambda s:f(np.clip(s,B[0][0],B[-1][0]))))(PI(*zip(*B)))
def cubana():
    a=M.Arch(TR_,BIL);S,Y,hr,d=a.S,a.Y,a.hr,a.dej
    # modrá linka pod okny, za dveřmi je pod ní holý plech; červená nad okny, k přídi se obě rozšíří a svezou pod nos
    nh=gl([(.9,-1.02),(1.6,-.78),(2.6,-.42),(3.8,-.05),(5.2,.14),(7,.20),(9,.20),(29,.20),(33,.08),(37,-.10)]);nd_=gl([(.9,-1.09),(1.6,-.90),(2.6,-.56),(3.8,-.20),(5.2,-.04),(7,.0),(9,.0),(29,.0),(33,-.04),(37,-.14)])
    d(hr(nd_(S)-Y)*hr(S-5.95,.02),STR,.86,.28)
    d(hr(nh(S)-Y)*hr(Y-nd_(S))*hr(S-.95)*hr(37-S),NAV,0,.36)
    ch=gl([(.9,-.78),(1.6,-.40),(2.6,.12),(3.8,.60),(5.0,.84),(6.2,.95),(7.4,.98),(29,.98),(33,.80),(36.5,.45)]);cd_=gl([(.9,-.98),(1.6,-.70),(2.6,-.30),(3.8,.09),(5.0,.34),(6.0,.56),(6.05,.86),(7.4,.88),(29,.88),(33,.74),(36.5,.42)])
    d(hr(ch(S)-Y)*hr(Y-cd_(S))*hr(S-.95)*hr(36.4-S),CER,0,.36)
    d(hr(.82-S),(28,34,46),0,.5);al=np.abs(np.arctan2(a.X,Y-TR_.ym(S)))/deg;d(hr(S-.9)*hr(3.05-S)*hr((np.interp(S,[.9,2.2,3.0],[16,38,47])-al)*.02),(74,86,80),0,.8)
    f=M.pis('biorhyme',800)
    for st in(-1,1):       # po slovech, vpravo se pořadí otočí
        for s_,t_,c_,w_ in((9.1,'CUBANA',.34,2.35),(11.75,'DE',.20,.46),(12.5,'AVIACION',.34,2.75)):a.text(t_,f,s_ if st<0 else 24.35-s_-w_,1.13,c_,NAV,sirka=w_,mez=.10,strana=st)
    for s in OKN:a.okraj(s,OY,OK_,.030,(190,192,192),0)
    for q in DV:a.dvere(*q,r=.12)
    a.dvere(28.36,.22,.64,1.44,.10,0,c=.68);a.dvere(6.41,.39,.74,1.83,.12,1,c=.75)
    for s,w in((9.4,1.5),(24.6,1.3)):a.dvere(s,-1.0,w,1.0,.12,1,c=.72)
    a.plechy([.85,2.6,4.6,5.7,7.2,9.3,11.4,13.4,15.5,17.5,19.6,21.7,23.4,25.7,28.0,30.5,32.8,35.0],(1.4,-.5,-1.2),.026);a.spina(np.clip((-1.0-Y)/.3,0,1)*hr(S-10)*hr(31-S),(70,66,60),.2)
    a.kyl(KB);a.kdej(1+0*a.KS,BIL,0,.42);le=np.interp(a.KY,[3.0,3.7,4.5,5.5,6.7,7.64],[31.05,31.58,32.06,32.42,32.74,32.95]);a.kdej(hr(le+.42-a.KS)*hr(a.KY-3.35)*hr(6.95-a.KY),(168,178,190),.6,.35)
    for st in(-1,1):       # kubánská vlajka a nápisy
        x0,y0,w,h=(34.62,6.55,1.05,.52);A=(a.KY-y0)/h;B=(a.KS-x0)/w;I=hr(a.KS-x0)*hr(x0+w-a.KS)*hr(A*h)*hr((1-A)*h);a.kdej(I,(238,238,234),0,.42,st);a.kdej(I*np.where((np.floor(np.clip(A,0,.999)*5)%2)==0,1,0),(30,56,128),0,.42,st);a.kdej(I*hr((.46-B-np.abs(A-.5)*.92)*w),(196,34,44),0,.42,st);a.kdej(I*hr(.055-np.hypot((B-.15)*w,(A-.5)*h)),(240,240,236),0,.42,st)
    a.ktext('Britannia',M.pis('biorhyme',700),34.45,5.45,.24,(40,44,60),sirka=1.55);a.ktext('CU-T668',M.pis('archivo',700),33.0,1.98,.24,NAV,sirka=1.35)
    for p,q,c,si in(((34.42,1.36),(34.70,7.1),.5,.026),((34.42,1.36),(36.95,1.36),.5,.02),((34.70,7.1),(35.85,7.1),.5,.02),((34.55,4.0),(36.5,4.0),.72,.014)):a.kcara(p,q,c,si)
    a.gond();a.gdej(1+0*a.GQ,(182,185,188),.86,.30);a.gdej(hr(a.GQ-.62,.01)*hr(.92-a.GQ,.01),(122,120,116),.7,.42)
    for q in(.06,.34,.62,.92):a.gdej(hr(.0016-np.abs(a.GQ-q),.0012)*.7,(108,110,112))
    a.uloz(OUT+'l68-britannia-CUB')
def detaily(at):
    for n in('kh','kd'):
        at.plechy(n,KR,(2.0,3.75,5.95,8.75,10.75,13.9,16.2,18.5,20.6),(.13,.32,.52,.64),.024,seed=29);at.nabezka(n,KR,.07,c=(168,172,176),kov=.8,dr=.32)
        for a,b,u in((2.0,3.75,.74),(5.95,8.75,.74),(10.75,13.9,.74),(14.05,20.6,.72)):at.sparau(n,KR,a,b,u);at.sparax(n,KR,a,u,1);at.sparax(n,KR,b,u,1)
    for n in('vh','vd'):at.plechy(n,VY,(.95,3.2,5.5,7.75),(.15,.40),.024,seed=5);at.nabezka(n,VY,.07,c=(168,172,176),kov=.8,dr=.32);at.sparau(n,VY,.95,7.75,.66);at.sparax(n,VY,.95,.66,1);at.sparax(n,VY,7.75,.66,1)
    at.uloz(OUT+ID+'-det')
def list_():
    g=lambda s:round(s-L/2,4);return dict(id=ID,typ='Britannia 318',vrtulovy=1,L=L,SP=43.36,HH=11.43,z0=g(0),z1=g(L),pred=g(0),zad=g(L),hrbet=1.83,bricho=-1.83,trupR=1.83,
        kola=dict(m=ZEM,n=ZEM,rm=.50,rn=.42,zm=g(16.61),zn=g(4.15)),zadni=g(16.61),pridove=g(4.15),zdvihm=.34,zdvihn=.30,stoj=[.45,.45],stopa=4.74,vetrak=[MOT[0][0],MOT[0][1],g(MOT[0][2]),2.44],vrtule=[[x,y,2.44] for x,y,_ in MOT],detail=ID+'-det',okna=[g(4.7),g(30.2)],
        konec=[21.60,-.22,g(18.6)],svetlo=[21.20,-.23,g(17.05)],zadsv=[0,-.12,g(37.9)],majak=[[0,7.70,g(34.3)],[0,-1.95,g(13.0)]],lampy=[[-7.3,-.95,g(14.2)],[7.3,-.95,g(14.2)],[0,-2.2,g(4.0)]],
        dvere=[dict(k='predni' if i==0 else 'zadni',s=q[0],x=-float(abs(TR_.bod(q[0],TR_.uhelY(q[0],q[1],-1))[0])),prah=round(q[1]-q[3]/2-ZEM,2),w=q[2],h=q[3]) for i,q in enumerate(DV)],naklad=dict(s=9.4,x=1.45,prah=round(-1.0-.5-ZEM,2),odhad=True),vahadlo=.62,zmereno=dict(delka=37.87,rozpeti=43.36,vyska=11.43),
        pramen='Rozměry: Bristol Britannia řady 310. Tvar: třípohledový výkres na airwar.ru. Nátěr a značka: CU-T668, Praha-Ruzyně, květen 1968, Míla Daniel, planes.cz 1008622 (stroj Cubany létal s československou posádkou za OK-MBB v opravě).',odhad=['znak ptáka na přídi a na kýlu je vynechaný','pravý bok podle levého','nákladová vrata podle jiných letadel'],motor=[dict(x=x,s0=s-.83,s1=s+9.5,r=2.44,vstup=s) for x,_,s in MOT])
if __name__=='__main__':
    a=sys.argv[1:] or ['tvar','nater'];d=tvar()
    if 'tvar' in a:detaily(d.at);dokonci(d,OUT,ID,list_())
    if 'nater' in a:cubana();print('nátěr')
