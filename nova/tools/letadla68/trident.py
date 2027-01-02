# Hawker Siddeley HS.121 Trident 1C, BEA G-ARPU. Míry: 34,98 × 27,38 × 8,23 m.
# Tvar: třípohledový výkres Tridentu 2E na airwar.ru (trident-1.gif, 34,98 m, stejný trup), křídlo zkrácené na rozpětí verze 1C 27,38 m. Předová noha je o 62 cm vlevo od osy a sklápí se do strany, hlavní nohy mají čtyři kola vedle sebe.
# Nátěr: G-ARPU, Praha-Ruzyně, květen 1968, Míla Daniel, planes.cz 1008447 (jen předloha k pohledu).
import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from casti import *
import malba as M
from scipy.interpolate import PchipInterpolator as PI
from tu104 import rez
ID='r68-trident';L=34.98;OUT='/tmp/fg/out/';ZEM=-3.06
TR_=Trup([(0,-.55,-.55,0,-.55),(.05,-.40,-.71,.17,None),(.26,-.22,-.90,.39,None),(.55,-.03,-1.06,.56,None),(.84,.13,-1.20,.70,None),(1.2,.31,-1.31,.85,-.51),(1.54,.47,-1.39,.98,-.47),(1.86,.82,-1.44,1.09,-.40),(2.12,1.04,-1.48,1.19,-.33),(2.77,1.35,-1.57,1.37,-.19),(3.41,1.54,-1.65,1.52,-.10),(4.69,1.76,-1.76,1.72,-.02),(5.98,1.84,-1.83,1.83,0),(7.0,1.85,-1.85,1.85,0),(21.0,1.85,-1.85,1.85,0),(22.6,1.78,-1.84,1.84,0),(23.86,1.67,-1.79,1.79,-.01),(25.0,1.53,-1.67,1.66,-.02),(26.3,1.35,-1.50,1.44,-.02),(27.6,1.15,-1.28,1.18,0),(28.9,.92,-.96,.91,.02),(30.2,.70,-.56,.64,.08),(31.1,.58,-.27,.44,.16),(31.25,.56,-.22,.40,.17),(31.3,.17,.17,0,.17)])
OKN=[7.26+i*.518 for i in range(9)]+[13.84,14.34,14.82,15.55,16.07,16.63,17.18,17.76,18.26,18.84,19.42,20.04,20.67,21.15,21.63,22.11,22.62];OY=.48;OK_=zaobl(.25,.35,.10,4)
DV=[(6.05,.42,.75,1.74),(12.51,.42,.75,1.74)]
KR=Kridlo(zakonci(rez([(1.0,13.79),(13.69,23.84)],[(1.0,21.9),(1.86,22.0),(4.92,22.42),(8.5,23.58),(13.69,26.02)],[(1.0,-1.08),(4.92,-.80),(13.69,-.22)],[(1,.115),(4.92,.105),(13.69,.09)],(1.0,1.86,4.92,8.5,13.69)),.45,6),.014)
VY=Kridlo(zakonci(rez([(.1,29.45),(5.22,33.0)],[(.1,33.5),(5.22,34.62)],[(.1,4.93),(5.22,4.96)],[(0,.10),(8,.09)],(.1,5.22)),.30,5),0.)
KY=Kridlo([(.7,26.6,31.25,0,.10),(1.6,27.1,31.80,0,.105),(2.9,27.35,32.55,0,.10),(3.35,28.0,32.80,0,.105),(4.5,28.95,33.45,0,.11),(4.85,29.2,33.6,0,.10)],0.,svisle=True)
KB=(.7,5.35,23.5,35.0);MO=(2.45,-.18);M0=23.34
def tvar():
    d=Letadlo(L,TR_);d.at=at=M.Detaily((13.8,13.6,26.3),(5.35,29.3,34.8));tr=TR_;d.plast(n=84,hus=(.02,.1,.3,.7,1.0,1.4,1.7,2.0,2.3,2.6,3.1,31.0,31.2),dv=[(*q,-1) for q in DV])
    for s in OKN:
        for st in(-1,1):d.okno(s,OY,st,OK_)
    c=math.pi;d.ctver([(1.60,c-10*deg),(1.93,c-8.5*deg),(1.93,c+8.5*deg),(1.60,c+10*deg)],nn=8)
    for z in(-1,1):        # pět čelních skel a zadní trojúhelník
        hr=lambda s,al:(s,z*(math.pi-al*deg));K=lambda s,y:(s,tr.uhelY(s,y,z));d.ctver([hr(1.605,13.5),hr(1.94,11.5),hr(2.12,31),hr(1.80,41)]);d.ctver([hr(1.825,45),hr(2.14,34.5),K(2.67,.83),K(2.50,.36)]);d.ctver([K(2.62,.40),K(2.80,.77),K(3.00,.74),K(2.98,.37)],nn=5);d.ctver([K(2.98,.37),K(3.00,.74),K(3.44,.58),K(3.44,.46)],nn=5)
        d.ctver([hr(2.44,24),hr(2.56,23),hr(2.66,31),hr(2.54,33)],nn=3)
    d.kridla(KR,1.0,13.69,at.uv('k'),[(1.95,4.85,.74,.45,40),(4.98,8.45,.74,.45,40)],(8.6,12.3,.75));d.kridla(VY,.1,5.22,at.uv('v'),[],(.55,4.8,.68),jm='vyskovka',vych=18)
    ku=d.kyluv(KB);kuv=lambda X,U,z,P:ku(P,z);d.smerovka(KY,kuv,.7,1.62,3.95,4.85,.715,22)
    lem=[(23.80,0,2.27,.46,.56),(23.92,0,2.27,.51,.615),(24.3,0,2.28,.53,.64),(25.0,0,2.30,.53,.68),(26.2,0,2.25,.53,.77),(27.4,0,2.05,.50,.95),(28.8,0,1.60,.44,.95),(30.2,0,1.15,.36,.62),(31.0,0,.9,.28,.35)]
    for z,w0,w1 in((-1,0,.5),(1,.5,1)):d.telo('hrbet',lem,n=22,ns=34,w0=w0,w1=w1,ob=(0,0),uv=lambda P,q,w,z=z:ku(P,z),lak=True,mat='lak');d.telo('hrbet',[(24.85,0,2.78,.02,.02),(25.05,0,2.80,.26,.25),(26.2,0,2.80,.28,.27),(27.3,0,2.74,.26,.30),(28.1,0,2.6,.05,.30)],n=14,ns=20,w0=w0,w1=w1,ob=(0,0),uv=lambda P,q,w,z=z:ku(P,z),lak=True,mat='lak')
    an=np.linspace(0,2*np.pi,45);ov=lambda s,rx,ry,y=2.27:np.stack([rx*np.sin(an),y-ry*np.cos(an),0*an+s],-1)
    d.dt('vstup',np.stack([ov(23.80,.46,.56),ov(23.745,.435,.535),ov(23.765,.405,.505),ov(23.9,.39,.485)]),None,t='hlinik',col=(.80,.81,.82),ven=np.array([0,2.27,24.1]));P=np.stack([ov(23.9,.39,.485),ov(24.8,.38,.47),ov(25.8,.37,.43,2.12)]);N=normaly(P);c0=np.array([0,2.27,0]);N=np.where((((P-c0)*[1,1,0]*N).sum(-1)>0)[...,None],-N,N);d.dt('vstup',P,N,t='mat',col=(.16,.16,.17));d.ro('vstup',[0,2.10,0],[0,0,1],[(25.8,.44),(25.8,0)],t='tma',n=24,col=(.02,.02,.022))
    d.ro('tryska',[0,.17,0],[0,0,1],[(31.22,.385),(31.3,.40),(31.58,.365)],t='ocel',n=34,col=(.13,.13,.15));d.vytok(0,.17,.36,31.59)
    d.telo('palec',[(28.36,0,4.89,.02,.02),(28.7,0,4.90,.17,.18),(29.45,0,4.91,.28,.30),(31.0,0,4.91,.33,.34),(33.0,0,4.89,.29,.31),(34.2,0,4.85,.15,.17),(34.98,0,4.81,.01,.02)],n=28,ns=26,t='lak',col=(.90,.89,.86));d.val('antena',(0,5.2,31.55),(0,5.52,31.78),.022,.016,t='ocel',col=(.3,.3,.3),n=6);d.val('antena',(0,5.52,31.72),(0,5.52,32.05),.014,t='ocel',col=(.3,.3,.3),n=6)
    d.telo('zadek',[(28.94,0,1.25,.02,.02),(29.5,0,1.22,.40,.24),(30.6,0,1.16,.43,.33),(31.7,0,1.06,.32,.28),(32.5,0,.96,.12,.12)],n=26,ns=22,t='lak',col=(.84,.83,.80),ob=(1,0));d.ro('zadek',[0,.96,0],[0,0,1],[(32.48,.12),(32.5,.09),(32.3,.0)],t='ocel',n=14,col=(.10,.10,.10))
    gx,gy=MO;a=M0
    for z in(-1,1):        # Rolls-Royce Spey
        n='L' if z<0 else 'R';C=np.array([z*gx,gy,0]);d.telo('gondola',[(a+.02,gx,gy,.50,.50),(a+.14,gx,gy,.55,.55),(a+.6,gx,gy,.60,.605),(a+1.5,gx,gy,.625,.635),(a+2.7,gx,gy,.605,.61),(a+3.6,gx-.02,gy,.52,.525),(a+4.25,gx-.04,gy,.425,.43)],strana=z,n=42,ns=30,uv=d.gon(z,a,a+4.25),lak=True,mat='lak')
        d.ro('vstup',C,[0,0,1],[(a+1.05,.46),(a+.4,.445),(a+.12,.435)],t='mat',n=36,col=(.17,.17,.18));d.ro('vstup',C,[0,0,1],[(a+.12,.435),(a+.01,.45),(a-.03,.468),(a-.01,.492),(a+.04,.51),(a+.15,.553)],t='hlinik',n=42,col=(.82,.83,.84));d.motor(n,z*gx,gy,.46,a+1.0,.14,1,lop=23,kl=.32,kuz=(.50,.51,.53))
        e=a+4.25;x1=z*(gx-.04);d.ro('tryska',[x1,gy,0],[0,0,1],[(e-.03,.43),(e+.02,.435),(e+.42,.40),(e+.56,.375)],t='ocel',n=34,col=(.16,.15,.16));d.vytok(x1,gy,.37,e+.57)
        for q in range(6):w_=q*np.pi/3+.3;f=np.array([math.cos(w_)*.39,math.sin(w_)*.39,0]);d.val('tlumic',[x1,gy,0]+f+(0,0,e+.05),[x1,gy,0]+f*.97+(0,0,e+.62),.045,.04,t='ocel',n=8,col=(.24,.22,.21))
        PY=Kridlo([(1.0,a+.5,a+5.6,gy+.02,.10),(2.2,a+.7,a+4.4,gy+.02,.115)],0.,strana=z);PY.kus(d,'nosnik',1.0,2.2,0,1,uv=lambda X,U,z_,P:tuv(P,'kov'),col=(.73,.74,.76))
        d.telo('naboj',[(13.2,.3,-1.30,.05,.04),(14.1,.5,-1.20,.95,.34),(15.4,.5,-1.10,1.42,.52),(17.0,.5,-1.06,1.62,.72),(19.0,.5,-1.05,1.72,.84),(21.0,.5,-1.06,1.60,.78),(22.6,.35,-1.12,1.05,.58),(24.2,.2,-1.25,.10,.10)],strana=z,n=30,ns=26,ob=(0,0),w0=-.1,w1=.5,t='lak',col=(.72,.71,.68))
        for x in(3.0,5.6,7.8):
            g=KR.g(x);c=g[1]-g[0];sz=g[0]+.75*c;y=g[2]-.04*c;d.telo('zaves',[(sz-.55,x,y+.02,.01,.02),(sz-.1,x,y-.04,.055,.09),(sz+.5,x,y-.05,.055,.09),(sz+1.05,x,y+.02,.01,.02)],strana=z,n=14,ns=10,t='kov',col=(.70,.71,.73))
        sp=lambda x,s:float(KR.bod(np.array(abs(x)),np.array((s-KR.g(abs(x))[0])/(KR.g(abs(x))[1]-KR.g(abs(x))[0])),-1)[1]);b=d.kost('dvirkaH'+n,[r_('g',(z*2.87,-.90,19.87),(0,0,1),[(0,z*-88),(.2,z*-88),(.8,0),(1,0)])]);d.des('dvirkaH',[(z*3.35,-1.15,19.55),(z*3.35,-1.15,20.2),(z*3.62,-1.75,20.15),(z*3.62,-1.75,19.62)],.03,(1,0,0),t='kov',b=b,col=(.72,.73,.75))
        xs=np.linspace(2.35,3.3,4);ss=np.linspace(19.55,20.2,4);P=np.array([[(z*x,sp(x,s)-.012,s) for s in ss] for x in xs]);d.dt('sachtaH',P,np.broadcast_to([0,-1.,0],P.shape),t='tma',col=(.07,.08,.08));d.dvirka('dvirkaT'+n,[(z*.10,-1.91,18.9),(z*.10,-1.91,20.9),(z*1.40,-1.84,20.9),(z*1.40,-1.84,18.9)],(0,1,0),((z*.10,-1.89,19.9),(0,0,1)),z*-82,[(0,0),(.18,1),(.82,1),(1,0)],t='kov',col=(.72,.73,.75))
    d.noha(dict(x=2.87,s=19.87,cx=2.87,cy=-.90,cs=19.87,yo=ZEM+.46,zdvih=.30,stoj=.45,pist=.60,g=lambda st,A:[r_('g',A,(0,0,1),[(0,st*-90),(.2,st*-90),(.8,0),(1,0)])],nos=2,kola=(-1,-.5,.5,1),kx=.60,r=.46,w=.24,rn=.12,vzpery=[((-.75,-.10,0),.55)],nuzky=1,barva=(.66,.68,.68),disk=(.60,.62,.62)))
    d.pridova(dict(x=-.62,osa=(0,0,1),cy=-1.42,cs=6.34,s=6.34,yo=ZEM+.35,zdvih=.24,stoj=.45,pist=.50,uhel=95,kx=.22,r=.35,w=.20,rn=.085,vzpery=[((.55,-.05,0),.45)],nuzky=1,svetla=(0,),barva=(.66,.68,.68),disk=(.60,.62,.62)))
    d.dvirka('dvirkaN',[(-.95,-1.60,5.85),(-.95,-1.60,6.85),(-1.0,-2.15,6.8),(-1.0,-2.15,5.95)],(1,0,0),((-.95,-1.62,6.35),(0,0,1)),86,[(0,1),(.18,0),(1,0)],t='kov');d.dvirka('dvirkaN2',[(.55,-1.76,5.85),(.55,-1.76,6.85),(.60,-2.30,6.8),(.60,-2.30,5.95)],(1,0,0),((.55,-1.78,6.35),(0,0,1)),-86,[(0,1),(.18,0),(1,0)],t='kov')
    d.des('antena',[(0,-1.83,8.6),(0,-1.83,8.9),(0,-2.12,9.05),(0,-2.12,8.92)],.03,(1,0,0),t='lak',col=(.80,.80,.79));d.des('antena',[(0,1.83,11.6),(0,1.83,11.95),(0,2.12,12.1),(0,2.12,11.9)],.03,(1,0,0),t='lak',col=(.88,.88,.86))
    return d
BIL,STR,CER,CV=(240,238,230),(182,184,184),(30,32,42),(196,36,40)
gl=lambda B:(lambda f:(lambda s:f(np.clip(s,B[0][0],B[-1][0]))))(PI(*zip(*B)))
def bea():
    a=M.Arch(TR_,BIL);S,Y,hr,d=a.S,a.Y,a.hr,a.dej;f=M.pis('archivo',900)
    d(hr(gl([(1.3,-1.45),(2.5,-1.38),(4.5,-1.02),(27,-1.02),(29.5,-.75),(31.2,-.2)])(S)-Y),(206,204,197),.25,.4)
    hor=gl([(1.5,.43),(2.0,.70),(3.0,.79),(4.5,.80),(24.5,.80),(28,.80),(30.6,.74)]);dol=gl([(1.5,-.02),(2.5,.15),(4,.17),(24.5,.17),(27,.28),(30.6,.52)])
    d(hr(hor(S)-Y)*hr(Y-dol(S))*hr(S-1.85)*hr(30.7-S),CER,0,.36);d(a.mnoh([(1.45,.45),(1.95,.34),(2.45,.36),(3.0,.36),(3.5,.79),(2.7,.84),(3.6,.80),(3.9,.17),(2.3,.13),(1.3,-.05)]),CER,0,.36)
    al=np.abs(np.arctan2(a.X,Y-TR_.ym(S)))/deg;d(hr(1.62-S)*hr(np.interp(S,[.9,1.62],[180,55])-al,.5),CER,0,.55);d(hr(1.08+.35*np.clip((.3-Y)/1.3,0,1)-S),CER,0,.55)
    for x in(6.46,12.93):
        d(a.mnoh([(x,.145),(x+.62,.145),(x+.62,.825),(x,.825)]),CV,0,.4);a.text('BEA',f,x+.07,.37,.23,BIL,sirka=.48,sklon=.18,mez=.06)
    for st in(-1,1):       # britská vlajka
        x0,y0,w,h=3.25,-.62,.74,.42;A=(Y-y0)/h;B=(S-x0)/w;I=hr(S-x0)*hr(x0+w-S)*hr(Y-y0)*hr(y0+h-Y)*(a.ll if st<0 else ~a.ll);d(I,(34,48,104),0,.4);u=np.minimum(np.abs(A-B),np.abs(A-1+B));d(I*hr(.13-u,.04),BIL,0,.4);d(I*hr(.045-u,.04),CV,0,.4);d(I*np.maximum(hr(.17-np.abs(B-.5),.03),hr(.22-np.abs(A-.5),.04)),BIL,0,.4);d(I*np.maximum(hr(.09-np.abs(B-.5),.03),hr(.13-np.abs(A-.5),.04)),CV,0,.4)
    for s in OKN:a.okraj(s,OY,OK_,.034,(196,198,198),0)
    for q in DV:a.dvere(*q,r=.20)
    a.dvere(4.6,.10,.62,1.25,.12,1);a.dvere(12.5,.42,.62,1.25,.12,1,c=.75)
    for i in(13,15):a.dvere(OKN[i],OY-.02,.50,.85,.14,0,c=1.5,sir=.016)
    for s,w in((9.5,1.25),(24.3,1.0)):a.dvere(s,-.95,w,1.0,.12,1,c=.74)
    a.plechy([1.5,4.2,5.4,7.0,9.6,11.6,13.4,15.3,17.5,19.1,21.4,23.4,25.5,27.4,29.3],(1.35,-.6,-1.25),.016);a.spina(np.clip((-1.1-Y)/.3,0,1)*hr(S-9)*hr(30-S),(70,66,60),.16)
    a.kyl(KB);a.kdej(1+0*a.KS,BIL,0,.42);a.kdej(hr(a.KY-3.62)*hr(4.50-a.KY),CER,0,.38);a.ktext('G-ARPU',M.pis('encode-sans-expanded',600),30.85,3.92,.30,BIL,sirka=1.85)
    a.kdej(a.kmnoh([(28.55,1.50),(30.42,1.50),(30.42,3.37),(28.55,3.37)]),CV,0,.4);a.ktext('BEA',f,29.50,2.13,.62,BIL,sirka=1.30,sklon=.18,mez=.07);a.ktext('Trident',M.pis('biorhyme',800),25.95,2.12,.27,(36,36,42),sirka=1.75)
    for p,q,c,si in(((29.95,1.62),(31.6,3.95),.5,.026),((29.95,1.62),(31.8,1.62),.55,.02),((31.6,3.95),(33.1,3.95),.5,.02),((25.0,1.9),(25.0,2.9),.8,.014)):a.kcara(p,q,c,si)
    a.gond();a.gdej(1+0*a.GQ,(190,193,195),.84,.28)
    for q in(.05,.27,.55,.80):a.gdej(hr(.0012-np.abs(a.GQ-q),.001)*.7,(116,118,120))
    a.gdej(np.clip((a.GQ-.85)/.15,0,1)*.5,(104,98,90),.6,.45);a.uloz(OUT+'l68-trident-BEA')
def detaily(at):
    for n in('kh','kd'):   # křídla BEA jsou shora i zdola červená, náběžka zůstává holá
        at.dej(n,1+0*at.G[n][0],(178,34,38),0,.42);at.plechy(n,KR,(1.95,3.4,4.9,6.7,8.5,10.4,12.3),(.14,.34,.52,.66),.020,seed=23);at.nabezka(n,KR,.07)
        for a,b,u in((1.95,4.85,.74),(4.98,8.45,.74),(8.6,12.3,.75)):at.sparau(n,KR,a,b,u);at.sparax(n,KR,a,u,1);at.sparax(n,KR,b,u,1)
    for a,b in((2.3,4.6),(5.2,7.9)):at.sparau('kh',KR,a,b,.62);at.sparax('kh',KR,a,.62,.74);at.sparax('kh',KR,b,.62,.74)
    for n in('vh','vd'):at.dej(n,1+0*at.G[n][0],(214,212,204),.1,.42);at.plechy(n,VY,(.55,2.0,3.5,4.8),(.15,.42),.020,seed=5);at.nabezka(n,VY,.06);at.sparau(n,VY,.55,4.8,.685);at.sparax(n,VY,.55,.685,1);at.sparax(n,VY,4.8,.685,1)
    at.uloz(OUT+ID+'-det')
def list_():
    g=lambda s:round(s-L/2,4);return dict(id=ID,typ='Trident 1C',L=L,SP=27.38,HH=8.23,z0=g(0),z1=g(31.3),pred=g(0),zad=g(L),hrbet=1.85,bricho=-1.85,trupR=1.85,
        kola=dict(m=ZEM,n=ZEM,rm=.46,rn=.35,zm=g(19.87),zn=g(6.34)),zadni=g(19.87),pridove=g(6.34),zdvihm=.30,zdvihn=.24,stoj=[.45,.45],stopa=2.87,vetrak=[MO[0],MO[1],g(M0+1.0),.46],detail=ID+'-det',okna=[g(6.8),g(23.0)],
        konec=[13.64,-.22,g(25.1)],svetlo=[13.40,-.24,g(23.75)],zadsv=[0,4.81,g(34.98)],majak=[[0,1.93,g(13.0)],[0,-2.0,g(16.0)]],lampy=[[-2.1,-1.15,g(14.7)],[2.1,-1.15,g(14.7)],[-.62,-1.9,g(6.1)]],
        dvere=[dict(k='predni' if i==0 else 'stredni',s=q[0],x=-float(abs(TR_.bod(q[0],TR_.uhelY(q[0],q[1],-1))[0])),prah=round(q[1]-q[3]/2-ZEM,2),w=q[2],h=q[3]) for i,q in enumerate(DV)],naklad=dict(s=9.5,x=1.45,prah=round(-.95-.5-ZEM,2)),vahadlo=.0,zmereno=dict(delka=34.98,rozpeti=27.38,vyska=8.23),
        pramen='Rozměry: HS.121 Trident 1C. Tvar: třípohledový výkres Tridentu 2E na airwar.ru (stejný trup), křídlo zkrácené na rozpětí verze 1C. Nátěr a značka: G-ARPU, Praha-Ruzyně, květen 1968, Míla Daniel, planes.cz 1008447.',odhad=['konec křídla verze 1C podle výkresu verze 2E','pravý bok podle levého','jméno u kabiny je na snímku nečitelné, proto chybí'],motor=[dict(x=MO[0],s0=M0,s1=M0+4.8,r=.62,vstup=M0)])
if __name__=='__main__':
    a=sys.argv[1:] or ['tvar','nater'];d=tvar()
    if 'tvar' in a:detaily(d.at);dokonci(d,OUT,ID,list_())
    if 'nater' in a:bea();print('nátěr')
