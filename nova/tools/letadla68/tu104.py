# Tupolev Tu-104A, ČSA OK-LDC. Míry: výkres Tu-104 (airwar.ru, tu104-1.gif) srovnaný na 38,85 × 34,54 × 11,90 m z listu muzea v Koněšíně (D1).
# Kontrola podle fotografie F1 (Míla Daniel, květen 1968) a snímků OK-LDC, OK-LDA a OK-NDD na Wikimedia Commons (jen jako předloha k pohledu, nic z nich v archu není).
import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from casti import *
import malba as M
ID='r68-tu104';L=38.85;OUT='/tmp/fg/out/';ZEM=-4.40
TR_=Trup([(0,-.19,-.19,0,-.19),(.06,.02,-.40,.21,None),(.33,.24,-.67,.45,None),(.69,.385,-.90,.64,None),(1.49,.70,-1.14,.90,None),(2.36,.985,-1.35,1.16,None),(2.68,1.20,-1.41,1.24,None),(3.31,1.52,-1.50,1.38,None),(3.81,1.65,-1.57,1.47,None),(4.76,1.735,-1.66,1.61,None),(5.8,1.75,-1.71,1.70,None),(7.2,1.75,-1.745,1.745,None),(9,1.75,-1.75,1.75,None),(22.3,1.76,-1.75,1.75,None),(25.1,1.79,-1.57,1.67,None),(29.0,1.79,-1.21,1.43,None),(31.2,1.76,-.90,1.22,None),(32.6,1.73,-.68,1.08,None),(34.6,1.69,-.28,.86,None),(36.3,1.60,.13,.60,None),(37.2,1.50,.42,.42,None),(37.62,1.36,.66,.28,None),(37.85,1.06,1.06,0,1.06)])
OKN=[7.46,8.56,10.07,11.17,16.02,17.09,18.81,19.94,21.07,22.17,23.24,24.35,25.45];OY=.60;OR=.215
DV=[(6.0,.555,.69,1.20),(27.4,.515,.64,1.12)]     # střed s, střed výšky, šířka, výška dveří (vlevo)
def rez(le,te,y,t,xs):return [(x,np.interp(x,*zip(*le)),np.interp(x,*zip(*te)),np.interp(x,*zip(*y)),np.interp(x,*zip(*t))) for x in xs]
KR=Kridlo(zakonci(rez([(1.2,13.6),(3.12,13.6),(3.28,12.0),(3.38,12.07),(7.9,15.86),(17.27,22.70)],[(1.2,18.6),(3.38,18.98),(6.4,20.1),(11.65,22.83),(17.27,25.92)],[(1.2,-.80),(3.38,-.94),(17.27,-1.72)],[(1.2,.155),(3.38,.155),(7.9,.13),(17.27,.115)],(1.2,3.12,3.28,3.38,6.4,7.9,11.65,17.27)),.34,5),.010)
VY=Kridlo(zakonci(rez([(.3,31.15),(6.72,37.0)],[(.3,35.35),(6.72,38.86)],[(.3,1.06),(6.72,1.06)],[(.3,.11),(6.72,.10)],(.3,6.72)),.26,5),0.)
KY=Kridlo(zakonci(rez([(1.45,30.6),(2.69,31.75),(7.50,36.55)],[(1.45,37.0),(1.84,36.86),(2.17,36.64),(2.68,36.61),(7.50,38.50)],[(1,0),(8,0)],[(1.45,.085),(2.69,.115),(7.5,.105)],(1.45,1.84,2.17,2.68,7.50)),.30,5),0.,svisle=True)
KB=(1.35,7.60,28.6,38.7)
MO=(2.36,-1.10)
def tvar():
    d=Letadlo(L,TR_);d.at=at=M.Detaily((17.4,10.0,26.2),(6.8,31.0,39.0));tr=TR_
    d.plast(n=88,hus=(.10,.20,.45,.60,.66,.72,1,1.25,2.2,2.5,2.9,3.6,4.2,37.5,37.75),dv=[(*q,-1) for q in DV])
    for s in OKN:
        for st in(-1,1):d.okno(s,OY,st,kruh(OR))
    d.okno(6.0,.6,-1,kruh(.17),b=[i for i,q in enumerate(d.b) if q[0]=='dvere0'][0]);d.okno(6.0,.6,1,kruh(OR))
    for s in(29.88,31.06):
        for st in(-1,1):d.okno(s,1.21,st,kruh(.17,16,.11))
    for s in(12.89,13.94,14.92):
        for st in(-1,1):d.okno(s,1.52,st,kruh(.20,16,.12))
    # prosklená příď: čelní kruhové sklo, osm polí kolem dokola a ploché spodní sklo pro zaměřovač
    S,Fi=np.meshgrid(np.array([0,.01,.03,.06,.095]),-2*np.pi*np.linspace(0,1,33),indexing='ij');N=tr.nor(S,Fi);N[0]=[0,0,-1];P=tr.bod(S,Fi)+N*.012;d.sit('kabina',P,N,tuv(P,'lak'),mat='sklo')
    for i in range(8):
        a=(22+i*39.5)*deg;e=.030;q=lambda s,w:(s,w);a0,a1=a,a+39.5*deg;g=lambda s:.022/max(.15,float(tr.hw(s)));d.ctver([(.135,a0+g(.135)),(.60,a0+g(.6)),(.60,a1-g(.6)),(.135,a1-g(.135))],jm='kabina',nn=7)
    d.ctver([(.115,-19*deg),(.61,-19*deg),(.61,19*deg),(.115,19*deg)],jm='kabina',nn=6)
    # kabina pilotů: pět čelních skel, čtyři horní, po stranách trojúhelník
    hr=lambda s,al:(s,math.pi+al*deg)
    d.ctver([hr(2.48,-11),hr(2.90,-10),hr(2.90,10),hr(2.48,11)])
    for z in(-1,1):
        d.ctver([hr(2.48,13.5*z),hr(2.90,12.5*z),hr(2.93,31*z),hr(2.53,36*z)]);d.ctver([hr(2.55,39.5*z),hr(2.96,34.5*z),hr(3.30,54*z),hr(3.02,62*z)])
        K=lambda s,y:(s,tr.uhelY(s,y,z));d.ctver([K(3.17,.845),K(3.44,1.20),K(3.50,1.19),K(3.84,.80)]);d.ctver([hr(3.00,3*z),hr(3.28,3*z),hr(3.29,15*z),hr(3.00,18*z)]);d.ctver([hr(3.01,20.5*z),hr(3.30,17.5*z),hr(3.42,31*z),hr(3.10,31*z)])
    # kryt radaru pod přídí
    d.telo('radar',[(1.30,0,-1.02,.05,.05),(1.6,0,-1.12,.50,.34),(2.2,0,-1.24,.60,.40),(2.8,0,-1.32,.55,.34),(3.35,0,-1.42,.1,.08)],n=28,ns=18,t='lak',col=(.70,.70,.66))
    # křídla
    uk=at.uv('k');uv_=at.uv('v')
    for z in(-1,1):
        K=Kridlo.__new__(Kridlo);K.__dict__.update(KR.__dict__);K.st=z;n='L' if z<0 else 'R';X=17.27
        klap=lambda jm,x0,x1:dict(jm=jm,x0=x0,x1=x1)
        K.kus(d,'kridlo',1.2,3.40,0,1,uv=uk);K.kus(d,'kridlo',3.40,5.25,0,.745,uv=uk);K.kus(d,'kridlo',5.25,6.45,0,1,uv=uk);K.kus(d,'kridlo',6.45,11.55,0,.745,uv=uk);K.kus(d,'kridlo',11.55,16.55,0,.765,uv=uk);K.kus(d,'kridlo',16.55,X,0,1,uv=uk)
        for i,(a,b) in enumerate(((3.44,5.20),(6.50,11.51))):
            c,o=K.osa(a,b,.755,-.9);o=o*z;dz=nrm(np.array([0,-.22,1.]));bb=d.kost(f'klapka{i+1}{n}',[t_('f',dz,[(0,0),(.35,.42),(1,.62)]),r_('f',c,o,[(0,0),(.35,10),(1,35)])]);K.kus(d,'klapka'+n,a,b,.735,1,uv=uk,nos=True,b=bb)
        c,o=K.osa(11.6,16.5,.775,0);bb=d.kost('kridelko'+n,[r_('a'+n.lower(),c,o*z,[(-1,18),(0,0),(1,-18)])]);K.kus(d,'kridelko'+n,11.59,16.51,.770,1,uv=uk,nos=True,b=bb)
        V=Kridlo.__new__(Kridlo);V.__dict__.update(VY.__dict__);V.st=z;V.kus(d,'vyskovka',.3,1.25,0,1,uv=uv_);V.kus(d,'vyskovka',1.25,6.25,0,.665,uv=uv_);V.kus(d,'vyskovka',6.25,6.72,0,1,uv=uv_);c,o=V.osa(1.3,6.2,.675,0);bb=d.kost('vyskovka'+n,[r_('e',c,o*z,[(-1,16),(0,0),(1,-22)])]);V.kus(d,'vyskovka'+n,1.29,6.21,.670,1,uv=uv_,nos=True,b=bb)
        # hřebeny na křídle
        for x in(8.6,12.2):
            g=K.g(x);sl=np.linspace(g[0]+.02*(g[1]-g[0]),g[0]+.70*(g[1]-g[0]),14);u=(sl-g[0])/(g[1]-g[0]);h=K.bod(x,u,1);k=.17*np.minimum(1,np.minimum((u-.0)/.10,(.74-u)/.18)).clip(0,1);P=np.stack([h,h+np.stack([0*k,k,0*k],1)],1);n_=np.broadcast_to([1.,0,0],P.shape);d.dt('hreben',P+[.008,0,0],n_,t='kov',col=(.72,.73,.75));d.dt('hreben',P-[.008,0,0],-n_,t='kov',col=(.72,.73,.75))
        # gondola motoru: vstup, trup gondoly, výtok a přechod na trup
        gu=d.gon(z,10.5,22.6);mx,my=MO
        d.telo('gondola',[(10.56,mx,my,.80,.80),(10.66,mx,my,.875,.875),(11.1,mx,my,.915,.915),(12.5,mx+.03,my,.93,.92),(15,mx+.08,my+.01,.94,.92),(18.5,mx+.06,my+.02,.93,.90),(20.5,mx-.02,my+.03,.84,.82),(21.8,mx-.12,my+.05,.70,.70),(22.55,mx-.17,my+.07,.585,.585)],strana=z,n=44,ns=34,uv=gu,lak=True,mat='lak')
        C=np.array([z*mx,my,0]);d.ro('vstup',C,[0,0,1],[(11.9,.60),(11.2,.62),(10.85,.655)],t='mat',n=36,col=(.17,.17,.18));d.ro('vstup',C,[0,0,1],[(10.85,.655),(10.75,.675),(10.60,.72),(10.545,.765),(10.56,.802)],t='hlinik',n=40,col=(.80,.81,.83))
        d.ro('vstup',C,[0,0,1],[(11.9,.60),(12.6,.60)],t='tma',n=32,col=(.05,.05,.055));d.ro('kryt',C,[0,0,1],[(10.90,.0),(10.90,.10),(10.90,.10),(10.90,.655)],t='mat',n=40,b=d.kost('kryt'+n,[t_('kryt',(0,0,1),[(0,0),(1,0)])]),col=(.50,.055,.05))
        bv=d.kost('vetrak'+n,[toc('n',(z*mx,my,11.9),(0,0,-1))]);d.ro('kuzel',C,[0,0,1],[(11.45,0),(11.47,.06),(11.6,.13),(11.95,.20)],t='ocel',n=20,b=d.kost('kuzel'+n,[toc('n',(z*mx,my,11.9),(0,0,-1))]),col=(.45,.46,.48))
        for i in range(18):
            w=i*2*np.pi/18;e=np.array([math.cos(w),math.sin(w),0]);f=np.array([-math.sin(w),math.cos(w),0]);P=np.array([[C+e*r-f*.045+[0,0,11.86+.02],C+e*r+f*.055+[0,0,11.97]] for r in(.18,.595)]);d.dt('lopatky',P,None,t='ocel',mat='vetrak',b=bv,col=(.30,.31,.33))
        bk=d.kost('vir'+n,[toc('n',(z*mx,my,11.86),(0,0,-1)),t_('vir',(0,0,1),[(0,0),(1,0)])]);d.ro('kotouc',C,[0,0,1],[(11.86,.19),(11.86,.598)],t='mat',n=40,mat='vir',b=bk)
        d.ro('jadro',C,[0,0,1],[(12.3,0),(12.3,.6)],t='tma',n=24,col=(.02,.02,.022))
        V_=np.array([z*(mx-.17),my+.07,0]);d.ro('vytok',V_,[0,0,1],[(22.55,.585),(22.57,.56),(22.3,.53),(21.4,.50)],t='ocel',n=36,col=(.28,.26,.25));d.ro('vytok',V_,[0,0,1],[(21.4,.50),(21.4,.24),(21.4,.24),(22.35,.02),(22.36,0)],t='ocel',n=28,col=(.16,.15,.15))
        d.telo('prechod',[(19.5,1.35,-.95,.45,.55),(21.5,1.42,-.92,.50,.58),(23.2,1.36,-.84,.40,.44),(25.0,1.27,-.74,.20,.22),(25.95,1.20,-.68,.03,.03)],strana=z,n=26,ns=18,t='kov',col=(.70,.71,.73),ob=(0,1))
        # gondola podvozku: horní a přední část pevná, spodek dvoje dvířka
        px=5.80;st=[(15.45,px,-1.16,.03,.03),(15.9,px,-1.14,.30,.34),(16.8,px,-1.13,.50,.60),(18.0,px,-1.13,.60,.735),(19.3,px,-1.14,.60,.735),(20.6,px,-1.16,.49,.60),(21.6,px,-1.20,.25,.31),(22.2,px,-1.24,.03,.03)]
        Sg=np.r_[np.linspace(15.45,17.3,12),np.linspace(17.3,21.3,13)[1:],np.linspace(21.3,22.2,7)[1:]];k=dict(strana=z,t='kov',col=(.73,.74,.76));d.telo('pouzdro',st,S=Sg,n=22,w0=.17,w1=.83,**k);d.telo('pouzdro',st,S=Sg[:12],n=16,w0=-.17,w1=.17,**k);d.telo('pouzdro',st,S=Sg[23:],n=16,w0=-.17,w1=.17,**k);d.telo('sachta',[(a,x,y,rx*.96,ry*.96) for a,x,y,rx,ry in st],S=Sg[10:25],n=22,w0=.17,w1=.83,strana=z,t='tma',col=(.10,.11,.10),obr=True)
        for q in(-1,1):
            w0,w1=(0,.17) if q<0 else (-.17,0);a=px*z+q*.52;b=d.kost(f"dvirka{'V' if q==z else 'I'}{n}",[r_('g',(a,-1.50,19),(0,0,1),[(0,0),(.18,q*80),(.80,q*80),(1,0)])]);d.telo('dvirka',st,S=Sg[11:24],n=8,w0=w0,w1=w1,strana=1 if z>0 else -1,**{**{q_:v for q_,v in k.items() if q_!='strana'},'b':b}) if z>0 else d.telo('dvirka',[(s_,-x,y,rx,ry) for s_,x,y,rx,ry in st],S=Sg[11:24],n=8,w0=w0,w1=w1,strana=1,**{**{q_:v for q_,v in k.items() if q_!='strana'},'b':b})
        for q in(-1,1):K_=[(px*z+q*.30,-1.72,17.35),(px*z+q*.30,-1.72,18.15),(px*z+q*.40,-2.38,18.05),(px*z+q*.40,-2.38,17.45)];d.des('stit',K_,.03,(1,0,0),t='kov',b=d.kost('stit'+n+str(q),[r_('g',(px*z+q*.30,-1.72,17.7),(0,0,1),[(0,-q*88),(.2,0),(1,0)])]),col=(.72,.73,.75))
    d.noha(dict(x=5.80,s=18.20,cx=5.80,cy=-1.30,cs=17.78,yo=ZEM+.53,zdvih=.36,stoj=.45,pist=.98,g=lambda st,A:[r_('g',A,(1,0,0),[(0,-87),(.2,-87),(.8,0),(1,0)])],vahadlo=87,roz=1.18,kx=.30,r=.53,w=.33,rn=.135,vzpery=[((0,.05,.95),.55),((-.35,.1,.0),.75)],nuzky=-1,barva=(.50,.53,.54),disk=(.42,.47,.43)))
    # příďový podvozek: svislá noha s vlečeným kolem, dvířka po stranách nesou konec imatrikulace
    d.pridova(dict(cy=-1.45,cs=3.80,s=3.80,vl=.40,yo=ZEM+.47,zdvih=.30,stoj=.45,pist=.95,uhel=-96,kx=.27,r=.47,w=.25,rn=.105,vzpery=[((-.28,-.05,1.15),.5),((.28,-.05,1.15),.5)],nuzky=1,svetla=(-1,1),barva=(.50,.53,.54),disk=(.42,.47,.43)))
    for z in(-1,1):
        K_=np.array([(z*.43,-1.60,3.72),(z*.43,-1.67,6.82),(z*.43,-2.17,6.82),(z*.43,-2.10,3.72)]);b=d.kost('dvirkaN'+('L' if z<0 else 'R'),[r_('g',(z*.43,-1.62,5.2),(0,0.02,1),[(0,-z*88),(.18,0),(1,0)])]);x0,y0=(0,HT+HK) if z<0 else (400,HT+HK);f=lambda P:np.stack([(x0+6+(P[:,2]-3.72)*110)/W,(y0+6+(-1.60-P[:,1])*110)/H],-1)
        for o in(-1,1):
            c=K_.mean(0)+[o*.016,0,0];Q=np.vstack([K_,K_[:1]])+[o*.016,0,0];d.vejir('dvirkaN',c,Q,(o,0,0),uv=(f(c[None])[0],f(Q)) if o==z else None,lak=o==z,mat='lak' if o==z else 'det',b=b,col=(1,1,1) if o==z else (.35,.38,.36))
            if o!=z:d._t(len(d.T['uv'])-1,'lak')
    # kýl, hřbetní ploutev, směrovka
    ku=d.kyluv(KB);kuv=lambda X,U,z,P:ku(P,z);KK=KY
    KK.kus(d,'kyl',1.45,2.74,0,1,uv=kuv,lak=True,mat='lak');KK.kus(d,'kyl',2.74,7.12,0,.665,uv=kuv,lak=True,mat='lak');KK.kus(d,'kyl',7.12,7.50,0,1,uv=kuv,lak=True,mat='lak');c,o=KK.osa(2.78,7.08,.675,0);KK.kus(d,'smerovka',2.78,7.08,.670,1,uv=kuv,nos=True,lak=True,mat='lak',b=d.kost('smerovka',[r_('r',c,o,[(-1,-24),(0,0),(1,24)])]))
    hr_=Hladka([(0,1.70),(.25,1.97),(1.3,2.20),(2.9,2.62),(3.6,3.05),(4.4,3.6)],4.4,(0,0));sl=np.linspace(28.75,33.0,26);v=np.linspace(-1,1,15);S,Vv=np.meshgrid(sl,v,indexing='ij');h=hr_(sl-28.75);w=np.interp(sl,[28.75,29.1,31.7,33],[.03,.11,.26,.28]);P=np.stack([w[:,None]*np.sin(Vv*np.pi/2),1.55+(h[:,None]-1.55)*np.sqrt(np.maximum(0,1-np.abs(Vv)**2.2)),S],-1);N=normaly(P);N=np.where((N[...,1:2]<0),-N,N);u=np.where((Vv<0)[...,None],ku(P,-1),ku(P,1));j=7
    for a,b in((0,j+1),(j,15)):u_=ku(P[:,a:b],-1 if a==0 else 1);d.sit('hrbet',P[:,a:b],N[:,a:b],u_,lak=True,mat='lak')
    # ostruha, antény, trubky
    for a,b in(((0,-.62,32.9),(0,-1.28,33.75)),((0,-.42,34.3),(0,-1.28,33.75))):d.val('ostruha',a,b,.045,t='lak',col=(.45,.47,.48),n=8)
    d.val('ostruha',(-.05,-1.28,33.75),(.05,-1.28,33.75),.09,t='ocel',col=(.3,.3,.3),n=12)
    for s0,y,h in((4.95,1.72,.24),(5.95,1.73,.26),(6.35,1.73,.60)):d.val('antena',(0,y,s0),(0,y+h,s0+h*.45),.022,.010,t='ocel',col=(.25,.25,.26),n=6)
    for s0,z in((5.0,-1),(5.0,1)):d.val('trubka',(z*.55,-1.45,s0),(z*.75,-1.95,s0+.35),.02,t='ocel',col=(.6,.6,.6),n=6)
    d.kv('zlab',(0,1.765,6.55),(.42,.05,2.9),t='lak',col=(.10,.11,.13))
    return d
CREM,STR,CER=(240,236,220),(176,179,181),(150,22,30)
def nater(zn='OK-LDC'):                            # zn prázdná: stroj z řádu bez doložené imatrikulace
    a=M.Arch(TR_,CREM);S,Y=a.S,a.Y;hr=a.hr;d=a.dej
    # dělení krémové a kovu: od přídě pod červeným polem, dál těsně pod pruhem a k ocasu stoupá
    spod=lambda s:np.interp(s,[0,.69,2.4,4.2,6.0,7.3,8.6,9.8,11.2,12,31.8,33.5,35.5,38],[-.25,-.27,-.37,-.60,-.95,-1.02,-.93,-.66,-.13,-.02,.00,.14,.30,.55])
    spod=(lambda f:(lambda s:M.nd.gaussian_filter1d(f(s),14,axis=1) if np.ndim(s)==2 else f(s)))(spod)
    d(hr(spod(S)-.045-Y),STR,.85,.33)
    # červený znak: klín od skel, křídlo se třemi světlými linkami, pruh podél kabiny
    horni=lambda s:np.interp(s,[.69,2,4.15],[-.215,-.17,-.10]);kl=hr(Y-spod(S))*hr(horni(S)-Y)*hr(S-.69)*hr(4.9-S)
    vr=a.mnoh([(4.18+.16*(1-math.cos(t)),.30-.16*(1-math.sin(t))) for t in np.linspace(0,np.pi/2,8)]+[(32.0,.30),(32.0,.05),(11.35,.05),(11.05,-.10),(10.2,-.50),(9.2,-.80),(8.2,-.99),(7.1,-1.02),(6.0,-.93),(4.18,-.58)]);vr*=hr(Y-spod(S)) 
    cv=np.maximum(kl,vr);d(cv,CER,0,.38)
    for s0,s1,y,h in((5.30,11.5,-.025,.055),(5.45,10.9,-.30,.05),(5.62,10.0,-.56,.05)):d(a.mnoh([(s0,y-h/2),(s0+.05,y+h/2),(s1,y+h/2),(s1,y-h/2)])*cv,CREM,0,.42)
    for y in(.265,.085):d(a.mnoh([(32.12,y-.035),(32.12,y+.035),(32.72,y+.035),(32.72,y-.035)]),CER,0,.4)
    d(a.pas(.585,.615,5.05,34.6),(120,34,40),0,.4)
    # protioslnivé pole před čelním sklem a rámy prosklené přídě
    al=np.abs(np.arctan2(a.X,Y-TR_.ym(S)))/deg;d(hr(S-.66)*hr(2.95-S)*hr((np.interp(S,[.6,1.5,2.5,3.0],[44,46,47,40])-al)*.02),(38,42,48),0,.75)
    d(hr(.668-S),(150,154,156),.7,.35)
    # nápisy
    w=a.text('ČESKOSLOVENSKÉ AEROLINIE',M.pis('biorhyme',800),11.05,1.02,.29,(112,16,22),sirka=10.25,mez=.10,tuk=.02)
    a.text('45',M.pis('archivo',900),4.28,.60,.36,CER,sirka=.72,sklon=.2);a.text('Tu-104 A',M.pis('roboto-flex',600),4.05,.47,.065,(60,44,44),sirka=.62)
    # okna a dveře
    for s in OKN+[6.0]:a.okraj(s,OY,kruh(OR),.035,(158,160,160),0 if s!=6.0 else 1)
    a.okraj(6.0,OY,kruh(.17),.03,(158,160,160),-1)
    for s,y,w_,h in DV:a.dvere(s,y,w_,h)
    for s in(11.17,18.81,22.17):a.dvere(s,.52,.62,.95,.12,0,c=.80,sir=.012)
    a.dvere(28.9,-.62,1.05,.75,.1,1);a.dvere(13.2,-1.10,1.1,.8,.1,1,c=.7)
    a.plechy([1.25,2.0,3.75,5.02,6.78,8.25,12.6,16.5,19.2,23.05,25.2,29.1,31.25,32.6,34.6,36.9],(.92,-.1,-1.15),.045)
    a.spina(hr(-1.25-Y)*hr(S-12)*hr(31-S),(70,66,60),.22);a.spina(np.clip((S-22.4)/2.5,0,1)*np.clip((30-S)/5,0,1)*np.clip((-.1-Y)/.3,0,1)*np.clip((Y+1.45)/.3,0,1),(66,62,58),.32)
    # kýl
    a.kyl(KB);a.kdej(1+0*a.KS,STR,.72,.38);rng=np.random.default_rng(4)
    for q in((2.69,0),(4.6,1)):a.kcara((29,q[0]),(39,q[0]),.84)
    a.kcara((32.9,2.95),(37.1,7.3),.84);a.kcara((29.0,1.95),(29,2.1),.8);a.kcara((32.28,3.14),(36.2,7.16),.86)
    for s0,s1,y0,y1 in((35.06,37.66,2.74,7.12),):a.kcara((s0,y0),(s1,y1),.45,.03);a.kcara((s0,y0),(36.7,y0),.5,.025);a.kcara((s1,y1),(38.5,y1),.5,.025)
    a.kdej(hr(a.KY-7.24),(74,76,82),.1,.5);a.vlajka(34.15,4.12,1.02,.68);zn and a.ktext(zn,M.pis('roboto-flex',700),34.45,3.30,.40,(38,40,44),sirka=1.55)
    a.gond();a.gdej(1+0*a.GQ,(182,185,187),.85,.32)
    for q in(.05,.17,.33,.52,.70,.86):a.gdej(hr(.0012-np.abs(a.GQ-q),.001),(120,122,124))
    a.gdej(np.clip((a.GQ-.86)/.14,0,1)*.6,(112,104,96),.7,.45)
    # dvířka příďového podvozku s posledními písmeny značky
    r=(slice(HT+HK,H),slice(0,800));a.dej(np.ones((HG,800)),(186,188,188),.5,.4,r)
    for i,x in enumerate((0,400) if zn else ()):
        m,cp,pad=M.napis(zn[-3:],M.pis('roboto-flex',700));im=Image.fromarray(m).resize((int(m.shape[1]*33/cp),int(m.shape[0]*33/cp)),Image.LANCZOS);im=im if i==0 else im.transpose(Image.FLIP_LEFT_RIGHT);q=np.asarray(im).astype(np.float32)/255;x0=x+150;y0=HT+HK+10;a.dej(q,(36,38,42),0,.45,(slice(y0,y0+q.shape[0]),slice(x0,x0+q.shape[1])))
    a.uloz(OUT+'l68-tu104-CSA'+('' if zn=='OK-LDC' else '-'+zn[3:] if zn else '0'));return a
def aeroflot():
    # Aeroflot Tu-104A CCCP-42463 ARN Jul 1966.png (Commons). Kulatý znak Tu na přídi a okřídlený znak u dveří nejsou, imatrikulace zůstává prázdná.
    MD,TM=(120,168,166),(44,58,84);a=M.Arch(TR_,(238,238,234));S,Y=a.S,a.Y;hr,d=a.hr,a.dej;sp=lambda s:np.interp(s,[25.6,26.6],[0,-.30]);F_=M.pis('/usr/share/fonts/truetype/freefont/FreeSerifBoldItalic.ttf')
    d(hr(np.interp(S,[0,3,26,31,36,38],[-.45,-.30,-.30,-.25,.25,.5])-Y),(182,185,187),.84,.33);d(hr(Y-sp(S)+.18)*hr(sp(S)-.02-Y)*hr(S-3.0)*hr(33-S),MD,0,.38);d(hr(Y-sp(S)-.03)*hr(sp(S)+.055-Y)*hr(S-3.0)*hr(33-S),TM,0,.4)
    al=np.abs(np.arctan2(a.X,Y-TR_.ym(S)))/deg;d(hr(S-.66)*hr(2.95-S)*hr((np.interp(S,[.6,1.5,2.5,3.0],[44,46,47,40])-al)*.02),(38,42,48),0,.75);d(hr(.668-S),(150,154,156),.7,.35)
    a.text('АЭРОФЛОТ',F_,9.6,1.12,.40,TM,sirka=9.6,mez=1.7)
    for x in(8.5,19.55):d(a.mnoh([(x,1.28),(x+.75,1.28),(x+.75,1.315),(x,1.315)]),TM,0,.4)
    for s in OKN:a.okraj(s,OY,kruh(OR),.035,(158,160,160),0)
    for s in(6.0,27.4):a.okraj(s,OY,kruh(OR),.035,(158,160,160),1)
    a.okraj(6.0,OY,kruh(.17),.03,(158,160,160),-1)
    for q in DV:a.dvere(*q);a.dvere(*q,strana=1,c=.75)
    for s in(11.17,18.81,22.17):a.dvere(s,.52,.62,.95,.12,0,c=.80,sir=.012)
    a.dvere(13.2,-1.10,1.1,.8,.1,1,c=.7);a.plechy([1.25,2.0,3.75,5.02,6.78,8.25,12.6,16.5,19.2,23.05,25.2,29.1,31.25,32.6,34.6,36.9],(.92,-.1,-1.15),.035);a.spina(hr(-1.25-Y)*hr(S-12)*hr(31-S),(70,66,60),.22);a.spina(np.clip((S-22.4)/2.5,0,1)*np.clip((30-S)/5,0,1)*np.clip((-.3-Y)/.3,0,1)*np.clip((Y+1.45)/.3,0,1),(66,62,58),.3)
    a.kyl(KB);a.kdej(1+0*a.KS,(184,187,190),.80,.34);a.kcara((32.9,2.95),(37.1,7.3),.84);a.kcara((32.28,3.14),(36.2,7.16),.86)
    s0,s1,y0,y1=35.06,37.66,2.74,7.12;a.kcara((s0,y0),(s1,y1),.45,.03);a.kcara((s0,y0),(36.7,y0),.5,.025);a.kcara((s1,y1),(38.5,y1),.5,.025)
    a.kdej(a.kmnoh([(33.95,4.10),(35.75,4.10),(36.05,4.92),(34.30,4.92)]),(204,40,32),0,.42);a.kcara((33.45,3.55),(34.34,5.02),.35,.035)
    a.gond();a.gdej(1+0*a.GQ,(182,185,187),.85,.32)
    for q in(.05,.17,.33,.52,.70,.86):a.gdej(hr(.0012-np.abs(a.GQ-q),.001),(120,122,124))
    a.gdej(np.clip((a.GQ-.86)/.14,0,1)*.6,(112,104,96),.7,.45);a.dej(np.ones((HG,800)),(186,188,188),.5,.4,(slice(HT+HK,H),slice(0,800)));a.uloz(OUT+'l68-tu104-AFL')
from PIL import Image
def detaily(at):
    for n in('kh','kd'):
        at.plechy(n,KR,(3.38,4.7,6.4,7.9,9.5,11.55,13.2,14.9,16.55),(.13,.30,.50,.66),.022,seed=3);at.nabezka(n,KR,.045)
        for a,b,u in((3.4,5.25,.745),(6.45,11.55,.745),(11.55,16.55,.768)):at.sparau(n,KR,a,b,u);at.sparax(n,KR,a,u,1);at.sparax(n,KR,b,u,1)
    at.dej('kh',M.Arch.hr(.5-np.abs(at.G['kh'][0]-3.9),.03)*M.Arch.hr(1.9-np.abs(at.G['kh'][1]-15.4),.03)*.0,(90,90,90))
    for n in('vh','vd'):at.plechy(n,VY,(1.25,2.6,4.1,5.4,6.25),(.15,.42),.022,seed=5);at.nabezka(n,VY,.05);at.sparau(n,VY,1.25,6.25,.668);at.sparax(n,VY,1.25,.668,1);at.sparax(n,VY,6.25,.668,1)
    at.uloz(OUT+ID+'-det')
def list_():
    """Hodnoty pro běh i pro výrobní list; s od přídě, x od osy, výška nad zemí."""
    g=lambda s:round(s-L/2,4);tip=KR.r[-1];return dict(id=ID,typ='Tu-104A',L=L,SP=34.54,HH=11.90,z0=g(0),z1=g(TR_.L),pred=g(0),zad=g(L),hrbet=1.75,bricho=-1.75,trupR=1.75,
        kola=dict(m=ZEM,n=ZEM,rm=.53,rn=.47,zm=g(18.20),zn=g(4.20)),zadni=g(18.20),pridove=g(4.20),zdvihm=.36,zdvihn=.30,stoj=[.45,.45],stopa=5.80,vetrak=[MO[0],MO[1],g(11.86),.60],detail=ID+'-det',okna=[g(7.0),g(25.9)],
        konec=[17.25,-1.72,g(24.2)],svetlo=[17.0,-1.72,g(22.95)],zadsv=[0,1.06,g(37.86)],majak=[[0,1.80,g(15.9)],[0,-1.80,g(15.9)]],lampy=[[-.17,-2.55,g(3.6)],[.17,-2.55,g(3.6)],[0,-1.9,g(3.5)]],
        dvere=[dict(k='predni',s=6.0,x=-1.70,prah=round(.555-.60-ZEM,2),w=.69,h=1.20),dict(k='zadni',s=27.4,x=-1.50,prah=round(.515-.56-ZEM,2),w=.64,h=1.12)],naklad=dict(s=13.2,x=1.45,prah=round(-1.10-.4-ZEM,2),odhad=True),vahadlo=.62,zmereno=dict(delka=38.85,rozpeti=34.54,vyska=11.90),pramen='Rozměry: Letecké muzeum Koněšín (D1). Tvar: třípohledový výkres Tu-104 na airwar.ru, podle poměru délky a rozpětí verze A. Kontrola: F1, snímky OK-LDC a OK-LDA na Commons.',odhad=['okna a servisní dveře na pravém boku','nákladové dveře','zdvih tlumičů','lokální tloušťka profilů'],motor=[dict(x=MO[0],s0=10.55,s1=22.55,r=.93,vstup=10.55)])
if __name__=='__main__':
    a=sys.argv[1:] or ['tvar','nater'];
    d=tvar()
    if 'tvar' in a:detaily(d.at);dokonci(d,OUT,ID,list_())
    if 'nater' in a:nater();nater('');aeroflot();print('nátěr')
    for z in a:
        if z[:3]=='OK-':nater(z);print('nátěr',z)
