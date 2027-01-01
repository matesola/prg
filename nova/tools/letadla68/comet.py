# de Havilland D.H.106 Comet 4C, United Arab Airlines. Míry: 35,97 × 35,00 × 8,84 m (D6, Museum of Flight; data/rozmery.csv).
# Tvar: třípohledový výkres Comet 4B (airwar.ru, comet-3.gif). Verze 4C má stejný trup jako 4B, ale křídlo verze 4: o 1,07 m delší konec na každé straně a palivové nádrže na náběžné hraně. Poloha nádrží je odhad podle snímků.
import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from casti import *
import malba as M
from PIL import Image,ImageDraw,ImageFont
from scipy.interpolate import PchipInterpolator as PI
from tu104 import rez
ID='r68-comet';L=35.97;OUT='/tmp/fg/out/';ZEM=-3.28
TR_=Trup([(0,-.52,-.52,0,-.52),(.05,-.33,-.68,.17,None),(.35,-.04,-.90,.45,None),(.65,.16,-1.02,.63,None),(1.19,.64,-1.20,.90,None),(1.55,.85,-1.29,1.03,None),(2.06,1.06,-1.38,1.16,None),(2.8,1.26,-1.44,1.30,None),(3.65,1.40,-1.48,1.41,None),(4.6,1.49,-1.51,1.49,None),(5.5,1.525,-1.525,1.525,None),(7,1.53,-1.53,1.53,None),(24.9,1.53,-1.53,1.53,None),(26.2,1.52,-1.49,1.50,None),(28.0,1.49,-1.33,1.42,None),(29.2,1.44,-1.12,1.31,None),(30.6,1.34,-.82,1.11,None),(32.1,1.19,-.49,.86,None),(33.85,.96,-.02,.50,None),(34.95,.82,.32,.24,None),(35.6,.74,.53,.10,None),(35.97,.66,.66,0,.66)])
OKN=[6.11,7.12,8.14,9.12,10.10,11.14,12.15,13.18,14.18,15.96,16.95,17.94,18.98,19.97,20.98,22.0,23.0,24.04];OY=.39
DV=[(25.47,.23,.80,1.40)]
NAB=[(1.0,13.95),(4.30,14.74),(8.07,16.38),(11.07,17.86),(17.5,20.86)]
KR=Kridlo(zakonci(rez(NAB,[(1.0,22.35),(4.02,22.20),(7.21,22.09),(10.94,22.28),(17.5,22.84)],[(1.0,-1.02),(4.3,-1.0),(7.4,-.96),(16.46,-.36),(17.5,-.29)],[(1,.118),(4.3,.118),(7.4,.115),(17.5,.105)],(1.0,4.30,7.3,8.07,10.94,17.5)),.42,5),.014)
VY=Kridlo(zakonci(rez([(.3,31.85),(7.25,33.49)],[(.3,35.58),(7.25,35.13)],[(.3,.75),(7.25,2.05)],[(0,.11),(8,.095)],(.3,7.25)),.34,5),0.)
KY=Kridlo(zakonci(rez([(.9,32.18),(2.41,32.56),(5.56,33.41)],[(.9,35.60),(1.25,35.52),(5.56,34.68)],[(1,0),(8,0)],[(.9,.10),(2.4,.115),(5.56,.10)],(.9,1.25,2.41,5.56)),.42,6),0.,svisle=True)
KB=(.7,5.65,29.5,35.97);MOT=[(2.12,13.72,2.97,23.86),(3.54,14.42,3.72,23.72)];NADRZ=12.6     # motory: x a s vstupu, x a s výtoku
def tvar():
    d=Letadlo(L,TR_);d.at=at=M.Detaily((17.6,13.5,23.2),(7.4,31.5,35.9));tr=TR_;d.plast(n=84,hus=(.08,.18,.5,.85,1.05,1.35,1.75,2.4,3.2,35.2,35.8),dv=[(*q,-1) for q in DV]);el=kruh(.205,22,.165)
    for s in OKN:
        for st in(-1,1):d.okno(s,OY,st,el)
    for z in(-1,1):
        hr=lambda s,al:(s,z*(math.pi-al*deg));K=lambda s,y:(s,tr.uhelY(s,y,z));d.ctver([hr(.72,1.6),hr(1.13,1.4),hr(1.13,14),hr(.72,17.5)]);d.ctver([hr(.725,21),hr(1.14,16.5),hr(1.20,35),hr(.83,42)]);d.ctver([hr(.86,45.5),hr(1.24,37.5),K(1.50,.52),K(1.16,.15)]);d.ctver([K(1.30,.17),K(1.56,.50),K(1.66,.52),K(1.66,.18)],nn=5);d.ctver([K(1.72,.18),K(1.72,.52),K(2.02,.53),K(2.02,.20)],nn=5)
    d.kridla(KR,1.0,17.5,at.uv('k'),[(4.48,7.18,.79,.40,45),(7.28,10.86,.772,.34,45)],(11.0,16.55,.765));d.kridla(VY,.3,7.25,at.uv('v'),[],(1.02,6.80,.665),jm='vyskovka',vych=18)
    ku=d.kyluv(KB);kuv=lambda X,U,z,P:ku(P,z);d.smerovka(KY,kuv,.9,1.30,4.84,5.56,.55,22)
    hr_=Hladka([(0,1.50),(.8,1.60),(7.6,1.60),(8.2,1.72),(8.55,2.1),(8.75,2.7),(8.9,3.2)],8.9,(0,0));sl=np.r_[np.linspace(24.2,31.4,12),np.linspace(31.4,33.0,20)[1:]];v=np.linspace(-1,1,13);S,Vv=np.meshgrid(sl,v,indexing='ij');h=hr_(sl-24.2);w=np.interp(sl,[24.2,25,31.4,32.5,33],[.03,.10,.13,.20,.21]);b0=np.interp(sl,[24.2,28,32,33],[1.3,1.3,1.0,.9]);P=np.stack([w[:,None]*np.sin(Vv*np.pi/2),b0[:,None]+(h-b0)[:,None]*np.sqrt(np.maximum(0,1-np.abs(Vv)**2.6)),S],-1);N=normaly(P);N=np.where(N[...,1:2]<0,-N,N)
    for a,b,z in((0,7,-1),(6,13,1)):Q=P[:,a:b];d.sit('hrbet',Q,N[:,a:b],np.stack([np.clip((Q[...,2]-29.5)/(KB[3]-29.5),0,1)*0+.5*(1/3072)+((np.clip(Q[...,2],29.5,36)-29.5)/(KB[3]-29.5)*952+4+(960 if z>0 else 0))/3072,(896+4+(KB[1]-np.clip(Q[...,1],KB[0],KB[1]))/(KB[1]-KB[0])*632)/1792],-1),lak=True,mat='lak')
    for z in(-1,1):
        n='L' if z<0 else 'R';K=Kridlo.__new__(Kridlo);K.__dict__.update(KR.__dict__);K.st=z
        for x,u0,u1 in((9.42,.05,.72),(11.42,.25,.80)):d.hreben(K,x,u0,u1,.15,z)
        # Avon v kořeni křídla: oválné vstupy v náběžné hraně, boule nad a pod profilem, trysky za odtokovou hranou
        for i,(x0,s0,x1,s1) in enumerate(MOT):
            m=n+('' if i==0 else '2');X=lambda s:x0+(x1-x0)*min(1,max(0,(s-s0-1)/(s1-s0-2)));Yy=lambda s:np.interp(s,[s0,s0+3,s1],[-1.0,-1.06,-1.25]);a=.50 if i==0 else .47
            d.telo('motor',[(s0,X(s0),-1.0,a,.335),(s0+.08,X(s0),-1.0,a+.075,.405),(s0+.6,X(s0+.6),-1.0,a+.14,.50),(s0+2,X(s0+2),Yy(s0+2),a+.18,.62),(s0+4.5,X(s0+4.5),Yy(s0+4.5),.64,.66),(s0+7,X(s0+7),Yy(s0+7),.54,.58),(s1-.9,X(s1-.9),Yy(s1-.9),.43,.45),(s1,x1,-1.25,.365,.365)],strana=z,n=36,ns=30,t='kov',col=(.73,.74,.76))
            C=np.array([z*x0,-1.0,0]);w=np.linspace(0,2*np.pi,41);R=lambda s,rx,ry:np.stack([C[0]+rx*np.cos(w),C[1]+ry*np.sin(w),np.full(41,s)],-1);P=np.stack([R(s0+.08,a+.075,.405),R(s0+.01,a+.05,.38),R(s0-.02,a+.01,.345),R(s0+.05,a-.03,.31)]);N=np.stack([np.stack([np.cos(w)*q,np.sin(w)*q,np.full(41,-r)],-1) for q,r in((1,.2),(.7,.7),(-.2,1),(-.8,.5))]);d.dt('ret',P,nrm(N),t='hlinik',col=(.80,.81,.83))
            P=np.stack([R(s0+.05,a-.03,.31),R(s0+.7,.42,.33),R(s0+1.4,.38,.36)]);N=np.broadcast_to(np.stack([-np.cos(w),-np.sin(w),0*w],-1),P.shape);d.dt('kanal',P,N,t='mat',col=(.20,.20,.21));d.motor(m,z*x0,-1.0,.36,s0+1.35,.11,1,lop=16)
            d.vytok(z*x1,-1.25,.362,s1);d.ro('tryska',[z*x1,-1.25,0],[0,0,1],[(s1-.42,.40),(s1-.40,.415),(s1+.02,.385),(s1+.03,.36)],t='ocel',n=28,col=(.20,.19,.19))
        d.telo('prechod',[(20.6,1.3,-1.02,.45,.38),(22.4,1.55,-1.02,.55,.34),(23.6,1.50,-1.05,.40,.24),(24.4,1.42,-1.05,.22,.13),(24.95,1.38,-1.05,.02,.02)],strana=z,n=24,ns=18,t='kov',col=(.73,.74,.76),ob=(0,1));d.telo('prechod',[(20.8,2.0,-1.12,.5,.34),(22.6,2.35,-1.16,.55,.34),(23.5,2.45,-1.2,.35,.25),(23.75,2.5,-1.22,.2,.15)],strana=z,n=20,ns=10,t='kov',col=(.73,.74,.76),ob=(0,0))
        g=K.g(NADRZ);ny=-.66;u=at.uv('k');d.telo('nadrz',[(15.9,NADRZ,ny,.03,.03),(16.1,NADRZ,ny,.20,.21),(16.6,NADRZ,ny,.36,.39),(17.4,NADRZ,ny,.48,.52),(18.6,NADRZ,ny,.53,.58),(19.8,NADRZ,ny,.48,.52),(20.8,NADRZ,ny,.30,.33),(21.6,NADRZ,ny+.05,.04,.04)],strana=z,n=32,ns=30,t='lak',w0=.25,w1=.75,col=(.90,.90,.88));d.telo('nadrz',[(15.9,NADRZ,ny,.03,.03),(16.1,NADRZ,ny,.20,.21),(16.6,NADRZ,ny,.36,.39),(17.4,NADRZ,ny,.48,.52),(18.6,NADRZ,ny,.53,.58),(19.8,NADRZ,ny,.48,.52),(20.8,NADRZ,ny,.30,.33),(21.6,NADRZ,ny+.05,.04,.04)],strana=z,n=32,ns=30,t='kov',w0=-.25,w1=.25,col=(.72,.73,.75))
        for q in(-1,1):S_=np.linspace(16.35,17.9,10);r=np.interp(S_,[16.1,16.6,17.4,18.6],[.20,.36,.48,.53])+.006;P=np.stack([np.stack([z*NADRZ+q*r,np.full(10,ny-y),S_],-1) for y in(.0,.07)],1);d.dt('pruh',P,np.broadcast_to([float(q),0,0],P.shape),t='lak',col=(.09,.28,.19))
        d.val('pitot',K.bod(np.array(17.3),np.array(.0),1),K.bod(np.array(17.3),np.array(.0),1)-np.array([0,0,1.1]),.022,.014,t='ocel',col=(.5,.5,.5),n=8) if z<0 else None
        # šachta a dveře hlavního podvozku, noha se sklápí ven do křídla
        sp=lambda x,s:float(K.bod(np.array(abs(x)),np.array((s-K.g(abs(x))[0])/(K.g(abs(x))[1]-K.g(abs(x))[0])),-1)[1])
        xs=np.linspace(4.15,6.35,7);ss=np.linspace(17.85,19.5,7);P=np.array([[(z*x,sp(x,s)-.012,s) for s in ss] for x in xs]);d.dt('sachta',P,np.broadcast_to([0,-1.,0],P.shape),t='tma',col=(.07,.08,.075));yz=sp(6.35,18.7)-.03
        b=d.kost('dvirkaV'+n,[r_('g',(z*6.72,yz+.03,18.7),(0,0,1),[(0,z*-4+z*4),(.18,z*84),(1,z*84)])]);B=[(17.42,5.78,yz+.05,.05,.02),(17.58,5.78,yz+.05,.66,.20),(17.95,5.78,yz+.05,.90,.31),(18.7,5.78,yz+.05,.95,.33),(19.45,5.78,yz+.05,.90,.31),(19.82,5.78,yz+.05,.66,.20),(19.98,5.78,yz+.05,.05,.02)]
        d.telo('dvirkaV',B,strana=z,n=18,ns=18,w0=-.25,w1=.25,t='kov',col=(.72,.73,.75),b=b);d.telo('dvirkaV',[(a_,x_,y_-.0,rx_*.93,ry_*.80) for a_,x_,y_,rx_,ry_ in B],strana=z,n=18,ns=18,w0=-.25,w1=.25,t='mat',col=(.40,.43,.41),b=b,obr=True);yi=sp(4.1,18.7)-.02;d.dvirka('dvirkaI'+n,[(z*4.12,yi,17.9),(z*4.12,yi,19.48),(z*4.12,yi-.80,19.48),(z*4.12,yi-.80,17.9)],(1,0,0),((z*4.12,yi,18.7),(0,0,1)),z*88,[(0,1),(.18,0),(1,0)],t='kov',col=(.72,.73,.75))
    d.noha(dict(x=4.28,s=18.71,cx=4.05,cy=-1.04,cs=18.66,yo=ZEM+.49,zdvih=.30,stoj=.45,pist=.72,g=lambda st,A:[r_('g',A,(0,0,1),[(0,st*90),(.2,st*90),(.8,0),(1,0)])],roz=1.14,kx=.22,r=.49,w=.28,rn=.125,vzpery=[((.95,.06,0),.5)],nuzky=1,barva=(.60,.62,.63),disk=(.62,.64,.64)))
    d.pridova(dict(cy=-1.15,cs=2.50,s=2.44,yo=ZEM+.43,zdvih=.28,stoj=.45,pist=.80,uhel=-103,kx=.17,r=.43,w=.22,rn=.09,vzpery=[((-.18,-.02,.95),.5),((.18,-.02,.95),.5)],nuzky=1,barva=(.60,.62,.63),disk=(.62,.64,.64)))
    for z in(-1,1):d.dvirka('dvirkaN'+('L' if z<0 else 'R'),[(z*.33,-1.33,2.16),(z*.33,-1.455,4.62),(z*.33,-1.94,4.60),(z*.33,-1.84,2.16)],(1,0,0),((z*.33,-1.393,3.4),(0,-.05,1)),-z*88,[(0,1),(.18,0),(1,0)],t='kov',col=(.72,.73,.75))
    d.telo('ostruha',[(32.9,0,-.38,.02,.02),(33.1,0,-.50,.06,.16),(33.35,0,-.52,.06,.18),(33.5,0,-.38,.02,.04)],n=14,ns=10,t='lak',col=(.55,.56,.57))
    for s0 in(9.0,24.0):d.val('antena',(0,1.5,s0),(0,1.82,s0+.22),.022,.012,t='ocel',col=(.75,.75,.74),n=6)
    return d
BIL,STR,ZEL,ZLA=(240,240,236),(176,179,181),(26,74,52),(186,160,96)
def arab(t,v=300):
    F=ImageFont.truetype(M.PF+'aref-ruqaa-arabic-700-normal.ttf',v,layout_engine=ImageFont.Layout.RAQM);b=F.getbbox(t,direction='rtl',language='ar');I=Image.new('RGBA',(b[2]-b[0]+20,b[3]-b[1]+20),(*ZEL,0));ImageDraw.Draw(I).text((10-b[0],10-b[1]),t,font=F,fill=(*ZEL,255),direction='rtl',language='ar');return I
def uaa():                                          # SU-ALC (Londýn, květen 1963) a SU-ALL (Commons): levý bok anglicky vpředu, pravý arabsky vpředu; nápis se na obou bocích čte správně
    a=M.Arch(TR_,BIL);S,Y,hr,d=a.S,a.Y,a.hr,a.dej;f=PI(*zip(*[(0,-1.3),(.35,-1.0),(.7,-.76),(1.2,-.56),(2.0,-.40),(3.3,-.31),(4.1,-.30)]));g=PI(*zip(*[(4.1,-.06),(27,-.06),(31,.10),(35.97,.60)]));spod=lambda s:np.where(s<3.75,f(np.clip(s,0,4.1)),np.where(s<4.15,-.30+(s-3.75)*.6,g(np.clip(s,4.1,35.97))));hor=lambda s:np.interp(s,[0,1.1,1.25,30,35.97],[3,.72,.70,.70,.68])
    d(hr(spod(S)-Y),STR,.85,.32);d(hr(Y-spod(S))*hr(hor(S)-Y),ZEL,0,.36)
    for h,dy in((spod,0.),(hor,-.022)):d(hr(Y-h(S)-dy)*hr(h(S)+dy+.022-Y)*hr(S-.9),ZLA,0,.4)
    # dvě světlé linky: mezi okny přerušené, na přídi obloukem podél spodního okraje
    mez=np.ones_like(S)
    for s in OKN:mez*=1-hr(.33-np.abs(S-s))
    for y in(.46,.30):d(hr(.034-np.abs(Y-y-np.interp(S,[28,35.97],[0,.24])))*hr(S-2.45)*hr(34.5-S)*mez,BIL,0,.42)
    for o,se in((.10,3.55),(.24,4.15)):q=lambda s:f(np.clip(s,0,4.1))+o*np.interp(s,[0,.5,1.4],[1.5,1.25,1]);d(hr(.030-np.abs(Y-q(S)))*hr(S-.42)*hr(se-S),BIL,0,.42)
    en=dict(cap=.33,c=ZEL,sirka=5.45,velke=1.38,tuk=.015);J=M.pis('josefin-sans',600);a.text('UNITED ARAB AIRLINES',J,6.05,.84,strana=-1,sklon=.18,**en);a.text('UNITED ARAB AIRLINES',J,18.15,.84,strana=1,sklon=.18,**en)
    I=arab('شركة الطيران العربية المتحدة');v=6.4*I.size[1]/I.size[0];a.obr(I,16.5,.78,v,strana=-1);I=arab('الطيران العربية المتحدة');v=4.9*I.size[1]/I.size[0];a.obr(I,6.7,.78,v,strana=1)
    for st in(-1,1):d(a.mnoh([(1.55,-.93),(2.35,-.80),(2.35,-.93)],st),(196,40,40),0,.4)
    for s in OKN:a.okraj(s,OY,kruh(.205,22,.165),.03,(120,128,124),0)
    for q in DV:a.dvere(*q,r=.28)
    a.dvere(4.95,.10,.72,1.35,.2,1,c=.55);a.dvere(25.47,.23,.80,1.40,.28,1,c=.60);a.dvere(7.4,-.95,1.0,.75,.1,1,c=.72);a.dvere(28.6,-.25,.75,.35,.06,-1,c=.72)
    for s in(14.18,15.96,17.94):a.dvere(s,.54,.56,.72,.08,0,c=.75,sir=.012)
    a.plechy([2.06,5.53,10.6,15.2,19.9,25.0,26.2,29.3,32.2,34.0],(.92,-.52,-1.1),.03);a.spina(np.clip((-.9-Y)/.4,0,1)*hr(S-12)*hr(31-S),(70,66,60),.2)
    CE,RU=(26,28,30),(204,36,40);a.kyl(KB);a.kdej(1+0*a.KS,BIL,0,.42);a.kdej(hr(a.KY-5.05),CE,0,.4);a.kdej(hr(a.KY-3.50)*hr(4.16-a.KY),RU,0,.4);a.kdej(hr(a.KY-2.02)*hr(2.69-a.KY),CE,0,.4)
    for x in(33.55,34.32):a.kdej(a.kmnoh([(x+r*math.sin(i*math.pi/5),3.09+r*math.cos(i*math.pi/5)) for i in range(10) for r in((.135 if i%2==0 else .054),)]),(20,92,54),0,.4)
    a.kcara((34.05,1.33),(34.06,4.82),.5,.025);a.kcara((34.06,4.82),(34.9,4.82),.6,.018);a.kcara((32.75,1.9),(34.05,1.9),.85,.012);a.gond();a.gdej(1+0*a.GQ,STR,.85,.32);a.uloz(OUT+'l68-comet-MSR')
def detaily(at):
    for n in('kh','kd'):
        at.plechy(n,KR,(2.6,4.4,5.8,7.23,8.6,9.9,10.94,12.6,14.6,16.6),(.13,.30,.48,.64),.022,seed=6);at.nabezka(n,KR,.045)
        for a,b,u in((4.48,7.18,.79),(7.28,10.86,.772),(11.0,16.55,.765)):at.sparau(n,KR,a,b,u);at.sparax(n,KR,a,u,1);at.sparax(n,KR,b,u,1)
    for n in('vh','vd'):at.plechy(n,VY,(1.02,3.0,5.0,6.80),(.15,.40),.022,seed=5);at.nabezka(n,VY,.05);at.sparau(n,VY,1.02,6.80,.668);at.sparax(n,VY,1.02,.668,1);at.sparax(n,VY,6.80,.668,1)
    at.uloz(OUT+ID+'-det')
def list_():
    g=lambda s:round(s-L/2,4);return dict(id=ID,typ='Comet 4C',L=L,SP=35.00,HH=8.84,z0=g(0),z1=g(L),pred=g(0),zad=g(L),hrbet=1.53,bricho=-1.53,trupR=1.53,
        kola=dict(m=ZEM,n=ZEM,rm=.49,rn=.43,zm=g(18.71),zn=g(2.44)),zadni=g(18.71),pridove=g(2.44),zdvihm=.30,zdvihn=.28,stoj=[.45,.45],stopa=4.28,vetrak=[2.83,-1.0,g(15.4),.36],detail=ID+'-det',okna=[g(5.7),g(24.5)],
        konec=[17.45,-.29,g(21.9)],svetlo=[17.1,-.30,g(20.8)],zadsv=[0,.66,g(35.99)],majak=[[0,1.62,g(16.5)],[0,-1.60,g(13.0)]],lampy=[[-5.2,-1.2,g(15.2)],[5.2,-1.2,g(15.2)],[0,-1.9,g(2.3)]],
        dvere=[dict(k='zadni',s=25.47,x=-1.51,prah=round(.23-.70-ZEM,2),w=.80,h=1.40)],naklad=dict(s=7.4,x=1.2,prah=round(-.95-.37-ZEM,2),odhad=True),vahadlo=.62,zmereno=dict(delka=35.97,rozpeti=35.00,vyska=8.84),
        pramen='Rozměry: Museum of Flight (D6). Tvar: třípohledový výkres Comet 4B na airwar.ru, konce křídla a nádrže podle verze 4C. Nátěr: snímky SU-ALC a SU-ALL na Commons.',odhad=['poloha a velikost nádrží na náběžné hraně','dveře posádky a servisní dveře na pravém boku','nákladové dveře'],motor=[dict(x=x0,s0=s0,s1=s1,r=.55,vstup=s0) for x0,s0,_,s1 in MOT])
if __name__=='__main__':
    a=sys.argv[1:] or ['tvar','nater'];d=tvar()
    if 'tvar' in a:detaily(d.at);dokonci(d,OUT,ID,list_())
    if 'nater' in a:uaa();print('nátěr')
