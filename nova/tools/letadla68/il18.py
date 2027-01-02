# Iljušin Il-18D. Míry: 35,90 × 37,42 × 10,17 m. POZOR: data/rozmery.csv má délku a rozpětí prohozené (37,40 a 35,90); že je delší křídlo než trup, potvrzuje výkres i všechny ostatní prameny.
# Tvar: třípohledový výkres Il-18Д (airwar.ru, il18-3.gif). Nátěry: dobové snímky na Wikimedia Commons, jen jako předloha k pohledu (u každého nátěru níže).
import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from casti import *
import malba as M
from PIL import Image,ImageDraw
from scipy.interpolate import PchipInterpolator as PI
from tu104 import rez
ID='r68-il18';L=35.90;OUT='/tmp/fg/out/';ZEM=-3.33
TR_=Trup([(0,-.69,-.69,0,-.69),(.05,-.46,-.95,.24,None),(.30,-.23,-1.16,.46,None),(.64,-.08,-1.28,.60,None),(1.02,.04,-1.38,.71,None),(1.40,.14,-1.45,.80,None),(1.68,.23,-1.49,.87,None),(1.95,.60,-1.53,1.02,None),(2.29,.87,-1.58,1.18,None),(2.77,1.11,-1.63,1.33,None),(3.39,1.30,-1.68,1.47,None),(4.15,1.45,-1.72,1.58,None),(4.97,1.59,-1.74,1.67,None),(6.07,1.70,-1.75,1.73,None),(7.6,1.75,-1.75,1.75,None),(24.0,1.75,-1.75,1.75,None),(25.85,1.74,-1.68,1.71,None),(28.27,1.66,-1.49,1.55,None),(29.31,1.57,-1.40,1.43,None),(30.69,1.37,-1.23,1.25,None),(32.63,1.07,-.95,.97,None),(34.4,.79,-.60,.66,None),(35.3,.66,-.30,.44,None),(35.72,.54,-.06,.27,None),(35.9,.25,.25,0,.25)])
OKN=[5.67,6.71,7.92,12.64,13.71,14.78,15.70,16.64,17.54,18.82,19.82,20.86,21.87,25.63,26.50,27.52];OY=.57;OR=.215
DV=[(9.27,.475,.74,1.40),(24.58,.54,.74,1.40)]
KR=Kridlo(zakonci(rez([(1.0,14.15),(1.75,14.25),(18.71,15.85)],[(1.0,19.95),(1.75,19.88),(18.71,17.62)],[(1.0,-1.05),(1.75,-1.0),(18.71,-.20)],[(1,.15),(9,.14),(18.71,.12)],(1.0,1.75,4.5,9.1,18.71)),.38,5),.02)
VY=Kridlo(zakonci(rez([(.15,32.72),(5.82,33.72)],[(.15,35.95),(5.82,35.22)],[(0,.30),(6,.30)],[(0,.12),(6,.10)],(.15,5.82)),.25,5),0.)
KY=Kridlo(zakonci(rez([(.9,30.03),(6.84,33.53)],[(.9,35.0),(1.3,35.0),(6.84,35.10)],[(0,0),(9,0)],[(.9,.125),(6.84,.10)],(.9,1.3,6.84)),.22,5),0.,svisle=True)
KB=(.75,6.95,26.0,35.4);MOT=[(4.49,-.33,11.05),(9.09,-.11,11.93)]
def tvar():
    d=Letadlo(L,TR_);d.at=at=M.Detaily((18.9,13.9,20.2),(6.0,32.4,36.1));tr=TR_;d.plast(n=84,hus=(.02,.1,.2,1.02,1.5,1.8,2.1,2.5,3.1,35.5,35.82),dv=[(*q,-1) for q in DV])
    for s in OKN:
        for st in(-1,1):d.okno(s,OY,st,kruh(OR))
    for z in(-1,1):
        hr=lambda s,al:(s,z*(math.pi-al*deg));K=lambda s,y:(s,tr.uhelY(s,y,z));d.ctver([hr(1.755,2.5),hr(2.03,2.5),hr(2.04,24),hr(1.78,27)]);d.ctver([hr(1.80,31),hr(2.06,28),K(2.24,.635),K(2.06,.31)]);d.ctver([K(2.13,.31),K(2.30,.64),K(2.50,.64),K(2.50,.31)]);d.ctver([K(2.56,.31),K(2.56,.64),K(2.82,.64),K(2.82,.31)]);d.ctver([K(2.88,.31),K(2.88,.64),K(3.12,.64),K(3.12,.31)])
        d.ctver([K(2.33,.69),K(2.44,.82),K(2.50,.83),K(2.50,.69)],nn=4);d.ctver([K(2.56,.69),K(2.56,.86),K(2.82,.87),K(2.82,.69)],nn=4);d.ctver([K(2.88,.69),K(2.88,.87),K(3.12,.87),K(3.12,.69)],nn=4)
    d.kridla(KR,1.0,18.71,at.uv('k'),[(1.85,3.95,.72,.30,40),(5.05,8.60,.72,.30,40),(9.60,11.2,.72,.28,40)],(11.3,18.1,.74));d.kridla(VY,.15,5.82,at.uv('v'),[],(.75,5.45,.63),jm='vyskovka',vych=20)
    ku=d.kyluv(KB);kuv=lambda X,U,z,P:ku(P,z);d.smerovka(KY,kuv,.9,1.36,6.45,6.84,.605,25)
    hr_=Hladka([(0,1.70),(1.7,1.90),(3.2,2.08),(4.35,2.35),(5.03,2.76),(5.56,3.55),(5.9,4.2)],5.9,(0,0));sl=np.linspace(26.1,31.6,30);v=np.linspace(-1,1,17);S,Vv=np.meshgrid(sl,v,indexing='ij');h=hr_(sl-26.1);w=np.interp(sl,[26.1,26.6,29,31.6],[.03,.09,.20,.27]);P=np.stack([w[:,None]*np.sin(Vv*np.pi/2),1.2+(h[:,None]-1.2)*np.sqrt(np.maximum(0,1-np.abs(Vv)**2.4)),S],-1);N=normaly(P);N=np.where(N[...,1:2]<0,-N,N)
    for a,b,z in((0,9,-1),(8,17,1)):d.sit('hrbet',P[:,a:b],N[:,a:b],ku(P[:,a:b],z),lak=True,mat='lak')
    # motory AI-20: válcový kryt, štíhlý konec přes odtokovou hranu, vrtule AV-68 o průměru 4,5 m
    for z in(-1,1):
        for i,(x,y,sp) in enumerate(MOT):
            n=('L' if z<0 else 'R')+('' if i==0 else '2');a=sp+.20;gu=d.gon(z,a,a+8.7);d.telo('gondola',[(a,x,y,.47,.47),(a+.06,x,y,.54,.54),(a+.45,x,y,.615,.615),(a+1.5,x,y,.635,.635),(a+3.2,x,y+.0,.62,.63),(a+4.8,x,y-.03,.50,.55),(a+6.0,x,y-.12,.40,.42),(a+7.4,x,y-.27,.35,.33),(a+(8.45 if i==0 else 7.75),x,y-.40,.29,.27)],strana=z,n=36,ns=34,uv=gu,lak=True,mat='lak')
            C=np.array([z*x,y,0]);d.ro('sani',C,[0,0,1],[(a,.47),(a+.02,.44),(a+.5,.42)],t='ocel',n=32,col=(.22,.22,.23));d.ro('sani',C,[0,0,1],[(a+.35,.0),(a+.35,.43)],t='tma',n=24,col=(.03,.03,.03))
            d.vrtule(n,z*x,y,sp,2.25,rs=.40,kl=.98);se=a+(8.45 if i==0 else 7.75);d.ro('vytok',[z*x,y-.40,0],[0,0,1],[(se,.27),(se-.05,.25),(se-.6,.24),(se-.6,0)],t='ocel',n=22,col=(.15,.14,.14));d.telo('sani2',[(a+.02,x,y-.60,.10,.05),(a+.10,x,y-.62,.20,.13),(a+.9,x,y-.60,.20,.13),(a+1.8,x,y-.52,.05,.04)],strana=z,n=16,ns=12,t='kov',col=(.72,.73,.75));d.telo('sani3',[(a+2.3,x,y+.60,.05,.03),(a+2.5,x,y+.63,.16,.09),(a+3.2,x,y+.60,.14,.08),(a+3.9,x,y+.52,.03,.03)],strana=z,n=14,ns=10,t='kov',col=(.72,.73,.75))
        x=MOT[0][0];st=[(11.35,x,-.85,.20,.20),(11.8,x,-.88,.50,.42),(12.8,x,-.98,.63,.72),(14.2,x,-1.02,.65,.76),(15.4,x,-1.03,.64,.70),(16.4,x,-1.05,.63,.72),(17.4,x,-1.02,.55,.62),(18.6,x,-.98,.40,.44),(19.9,x,-.85,.05,.06)];k=dict(strana=z,t='kov',col=(.73,.74,.76));Sg=np.r_[np.linspace(11.35,13.6,12),np.linspace(13.6,17.1,14)[1:],np.linspace(17.1,19.9,12)[1:]]
        d.telo('bryla',st,S=Sg,n=22,w0=.13,w1=.87,**k);d.telo('bryla',st,S=Sg[:12],n=12,w0=-.13,w1=.13,**k);d.telo('bryla',st,S=Sg[24:],n=12,w0=-.13,w1=.13,**k);d.telo('sachta',[(a,b,c,e*.95,f*.95) for a,b,c,e,f in st],S=Sg[11:25],n=20,w0=.13,w1=.87,strana=z,t='tma',col=(.08,.09,.085),obr=True);n='L' if z<0 else 'R'
        for q in(-1,1):
            a=x*z+q*.46;b=d.kost(f"dvirka{'V' if q==z else 'I'}{n}",[r_('g',(a,-1.52,15.5),(0,0,1),[(0,0),(.18,q*85),(.999,q*85)])]);kk=dict(t='kov',col=(.73,.74,.76),b=b);w0,w1=(0,.13) if q<0 else (-.13,0);d.telo('dvirka',[(s_,z*x_,y_,rx,ry) for s_,x_,y_,rx,ry in st],S=Sg[11:25],n=7,w0=w0,w1=w1,strana=1,**kk)
    d.telo('naboj',[(13.3,0,-1.25,.10,.05),(14.3,0,-1.20,1.60,.50),(16,0,-1.20,1.90,.58),(18.5,0,-1.20,1.85,.56),(20.0,0,-1.22,1.45,.50),(22.0,0,-1.25,.15,.10)],n=40,ns=26,t='kov',col=(.73,.74,.76))
    d.noha(dict(x=4.49,s=16.54,cx=4.49,cy=-.95,cs=16.34,yo=ZEM+.47,zdvih=.34,stoj=.45,pist=.75,g=lambda st,A:[r_('g',A,(1,0,0),[(0,95),(.2,95),(.8,0),(1,0)])],vahadlo=-95,roz=.99,kx=.31,r=.47,w=.31,rn=.125,vzpery=[((0,.02,-1.0),.55)],nuzky=1,barva=(.56,.59,.60),disk=(.45,.52,.47)))
    d.pridova(dict(cy=-1.45,cs=3.54,s=3.54,yo=ZEM+.33,zdvih=.30,stoj=.45,pist=.68,uhel=100,kx=.21,r=.33,w=.20,rn=.095,vzpery=[((0,-.05,-.95),.45)],nuzky=1,svetla=(0,),barva=(.56,.59,.60),disk=(.45,.52,.47)))
    for z in(-1,1):d.dvirka('dvirkaN'+('L' if z<0 else 'R'),[(z*.36,-1.54,2.55),(z*.36,-1.64,3.85),(z*.39,-2.08,3.75),(z*.39,-2.02,2.70)],(1,0,0),((z*.36,-1.59,3.2),(0,0,1)),-z*86,[(0,1),(.18,0),(1,0)],t='kov')
    d.telo('ostruha',[(32.05,0,-1.02,.03,.02),(32.4,0,-1.02,.16,.15),(32.9,0,-.93,.16,.14),(33.3,0,-.80,.03,.02)],n=14,ns=10,t='lak',col=(.45,.46,.47));[d.val('antena',(0,1.40,q),(0,1.80,q),.02,t='ocel',col=(.6,.6,.6),n=6) for q in(4.25,4.5)];d.kv('antena',(0,1.81,4.375),(.03,.04,.62),t='lak',col=(.6,.6,.6));d.val('antena',(0,1.55,4.75),(0,1.85,5.05),.02,.012,t='ocel',col=(.3,.3,.3),n=6);d.val('antena',(0,-1.72,7.6),(0,-1.98,8.05),.02,.012,t='ocel',col=(.3,.3,.3),n=6);d.telo('antena',[(5.2,0,1.60,.02,.02),(5.6,0,1.70,.10,.10),(15.0,0,1.76,.10,.10),(15.3,0,1.74,.02,.02)],n=12,ns=14,t='lak',col=(.86,.86,.85))
    return d
BIL,STR,CER=(238,238,234),(177,180,182),(178,40,34)
gl=lambda B:(lambda f:(lambda s:f(np.clip(s,B[0][0],B[-1][0]))))(PI(*zip(*B)))
def zaklad(spod,bil=BIL,radar=BIL,kyl=BIL,gon=(183,186,188)):      # bílý vršek, plech pod ním, radar, gondoly z holého plechu
    a=M.Arch(TR_,bil);S,Y=a.S,a.Y;a.dej(a.hr(spod(S)-Y),STR,.86,.28);a.dej(a.hr(1.06-S),radar,0,.5);a.kyl(KB);a.kdej(1+0*a.KS,kyl,0,.42);a.gond();a.gdej(1+0*a.GQ,gon,.86,.30)
    for q in(.03,.19,.36,.55):a.gdej(a.hr(.0011-np.abs(a.GQ-q),.0008)*.7,(118,120,122))
    a.gdej(np.clip((a.GQ-.62)/.38,0,1)*.45,(104,98,90),.6,.45);al=np.abs(np.arctan2(a.X,Y-TR_.ym(S)))/deg;a.dej(a.hr(S-1.06)*a.hr(2.2-S)*a.hr((np.interp(S,[1,1.5,2.2],[40,42,40])-al)*.02),(36,40,46),0,.8);return a
def hotovo(a,jm,ram=(165,168,170)):
    for s in OKN:a.okraj(s,OY,kruh(OR),.030,ram,0)
    for s,y,w,h in DV:a.dvere(s,y,w,h,.16)
    a.dvere(30.2,.10,.60,.95,.1,1);a.dvere(10.4,-1.02,1.35,.95,.1,1,c=.72);a.dvere(23.4,-1.02,1.2,.8,.1,1,c=.72)
    for s in(15.70,16.64):a.dvere(s,OY,.52,.80,.14,0,c=.80,sir=.012)
    a.plechy([3.25,4.9,7.1,8.6,10.1,12.1,14.2,16.2,18.2,20.3,22.9,23.9,25.9,28.9,31.0,33.2],(1.05,-.45,-1.15),.026);a.spina(np.clip((-1.1-a.Y)/.3,0,1)*a.hr(a.S-12)*a.hr(30-a.S),(70,66,60),.18);a.kcara((33.06,1.36),(34.42,6.45),.45,.03);a.kcara((33.06,1.36),(35,1.36),.5,.02);a.kcara((34.42,6.45),(35.1,6.45),.5,.02)
    for q in((30.9,2.6,33.0,6.5),(32.0,1.5,33.6,6.5)):a.kcara((q[0],q[1]),(q[2],q[3]),.88,.012)
    a.uloz(OUT+'l68-'+jm)
def csa(zn='OK-WAJ'):                                        # CSA Ilyushin Il-18 Robbins-1.jpg (OK-PAF nebo podobný stroj, 60. léta); stejný znak jako na Tu-104A
    spod=gl([(1.06,-.22),(3.0,-.40),(5.0,-.72),(6.4,-.94),(7.6,-.94),(8.7,-.70),(9.6,-.22),(10.3,-.06),(28,-.06),(31,.10),(34,.34),(35.9,.55)]);a=zaklad(spod);S,Y,hr,d=a.S,a.Y,a.hr,a.dej
    kl=hr(Y-spod(S)-.03)*hr(np.interp(S,[1.06,3,5.2],[-.16,-.16,-.12])-Y)*hr(S-1.06)*hr(5.9-S);vr=a.mnoh([(5.25+.14*(1-math.cos(t)),.27-.14*(1-math.sin(t))) for t in np.linspace(0,np.pi/2,8)]+[(31.0,.27),(34.6,.52),(34.6,.44),(31.0,.10),(28,.02),(10.0,.02),(9.5,-.18),(8.6,-.62),(7.6,-.86),(6.4,-.88),(5.25,-.66)])*hr(Y-spod(S)-.03);cv=np.maximum(kl,vr);d(cv,CER,0,.38)
    for s0,s1,y in((6.1,9.9,-.07),(6.25,9.3,-.33),(6.4,8.7,-.58)):d(a.mnoh([(s0,y-.03),(s0+.05,y+.03),(s1,y+.03),(s1,y-.03)])*cv,BIL,0,.42)
    d(a.pas(.555,.585,5.4,28.6),CER,0,.4);a.text('ČESKOSLOVENSKÉ AEROLINIE',M.pis('biorhyme',800),11.6,1.0,.34,(112,18,24),sirka=8.9,mez=.06,tuk=.02);a.text('Ил-18',M.pis('/usr/share/fonts/truetype/freefont/FreeSerifBoldItalic.ttf'),3.25,-.72,.16,(150,30,30),sirka=.85)
    a.kdej(hr(a.KY-6.52),CER,0,.4);a.kdej(hr(a.KY-6.38)*hr(6.44-a.KY),CER,0,.4);a.vlajka(33.25,4.35,1.05,.70);a.ktext(zn,M.pis('roboto-flex',700),32.76,3.10,.34,(38,40,44),sirka=1.45);hotovo(a,'il18-'+zn[3:])
def lot():                                        # SP-LSB Ilyushin IL-18V LOT Polish Airlines FRA 08DEC67.jpg
    MO=(28,66,128);spod=lambda s:0*s-.05;a=zaklad(gl([(1.06,-.06),(20,-.06),(33,-.06),(35.9,.1)]));S,Y,hr,d=a.S,a.Y,a.hr,a.dej
    d(a.pas(-.02,.20,2.0,31.9),MO,0,.36);d(a.mnoh([(1.9,-.02),(2.0,.30),(3.2,.92),(4.6,1.02),(7.0,1.02),(6.55,.92),(6.1,.66),(5.75,.20),(5.6,-.02)]),MO,0,.36);d(a.mnoh([(3.95,.62),(4.95,.62),(4.95,.42),(3.95,.42)]),(238,238,234),0,.4);d(a.mnoh([(3.95,.42),(4.95,.42),(4.95,.22),(3.95,.22)]),(206,44,52),0,.4)
    a.text('POLSKIE LINIE LOTNICZE ·LOT·',M.pis('archivo',700),11.6,1.02,.32,(24,44,84),sirka=9.4,sklon=.22)
    a.kdej(1+0*a.KS,MO,0,.38);a.kdej(hr(a.KY-6.52),BIL,0,.42);a.kdej(a.kmnoh([(29,3.30),(36,3.30),(36,3.96),(29,3.96)]),BIL,0,.42);a.kdej(a.kmnoh([(29,2.66),(36,2.66),(36,3.30),(29,3.30)]),(206,44,52),0,.42)
    q=np.hypot(a.KS-33.75,a.KY-5.72);a.kdej(hr(.44-q),BIL,0,.42)   # bílý kruh bez znaku
    a.ktext('IL-18',M.pis('biorhyme',700),32.5,1.95,.44,BIL,sirka=1.25);hotovo(a,'il18-LOT')
def tarom():                                      # TAROM Ilyushin Il-18 Manteufel-1.jpg (YR-IME)
    a=zaklad(gl([(1.06,-.20),(4.5,-.20),(5.2,-.06),(33,-.06),(35.9,.2)]));S,Y,hr,d=a.S,a.Y,a.hr,a.dej;C2=(192,36,40);d(a.pas(.10,.24,4.9,33.0),C2,0,.38);d(a.pas(.04,.085,4.9,33.0),(196,164,60),0,.38);d(a.pas(-.19,-.16,1.1,4.95),C2,0,.38);d(a.mnoh([(4.90,-.19),(4.94,-.19),(4.94,.24),(4.90,.24)]),C2,0,.38)
    for st in(-1,1):d(a.mnoh([(3.35,.16),(4.05,.27),(4.4,.66),(4.28,.24),(4.5,-.03),(4.15,.10),(3.35,.10)],st),C2,0,.38)   # letící pták, zjednodušený
    a.text('tarom',M.pis('biorhyme',800),13.0,.98,.44,(40,40,46),sirka=5.0,mez=.30);a.text('IL-18',M.pis('roboto-flex',600),5.3,-.30,.17,(50,50,54),sirka=.55)
    for y in(6.30,6.44,6.58):a.kdej(hr(.035-np.abs(a.KY-y)),C2,0,.4)
    for st in(-1,1):
        for i,c in enumerate(((26,52,132),(226,186,46),(196,34,42))):a.kdej(a.kmnoh([(33.3+i*.37,4.45),(33.67+i*.37,4.45),(33.67+i*.37,5.02),(33.3+i*.37,5.02)]),c,0,.42,st)
    hotovo(a,'il18-ROT')
def balkan():                                     # značka a rozvržení: LZ-BEL, Praha-Ruzyně, květen 1968, Míla Daniel, planes.cz 1007221 (černobílý); barvy: Ilyushin Il-18 LZ-BEK Bulgarian A.T Ringway 10.06.68: pár dní po květnu, ještě „Bulgarian Air Transport“
    MD=(140,180,202);a=zaklad(gl([(1.06,-.30),(20,-.20),(33,-.10),(35.9,.15)]));S,Y,hr,d=a.S,a.Y,a.hr,a.dej;d(a.pas(-.10,.16,2.2,34.5),MD,0,.36);d(a.pas(.20,.225,7.5,34),MD,0,.4)
    for y,s0 in((.92,4.15),(.74,4.0),(.40,3.75),(.24,3.55)):d(a.mnoh([(s0,y-.055),(s0+.05,y+.055),(9.2,y+.055),(9.2,y-.055)])*(1-hr(OR+.05-np.hypot(S-5.67,Y-OY))),MD,0,.38)
    a.text('BULGARIAN AIR TRANSPORT',M.pis('archivo',700),12.0,1.0,.36,(52,54,60),sirka=8.9,sklon=.20,mez=.04);a.text('LZ-BEL',M.pis('archivo',700),28.05,.36,.40,(52,54,60),sirka=2.45,sklon=.12);a.text('Ил-18',M.pis('/usr/share/fonts/truetype/freefont/FreeSerifBoldItalic.ttf'),3.2,-.62,.19,(60,40,40),sirka=1.0);d(a.mnoh([(2.4,-.70),(5.0,-.66),(5.0,-.70),(2.4,-.74)]),(176,60,50),0,.4)
    a.kdej(hr(a.KY-6.20)*hr(6.46-a.KY),(70,96,84),0,.4);a.kdej(hr(a.KY-5.92)*hr(6.20-a.KY),(192,46,44),0,.4);c=(33.6,4.0)
    for p in([(-.75,.05),(.1,.18),(.05,.62),(.28,.20),(.62,.34),(.34,.02),(.62,-.28),(.26,-.14),(.08,-.55),(.06,-.12)],):a.kdej(a.kmnoh([(c[0]+x,c[1]+y) for x,y in p]),MD,0,.4)   # hvězdicový pták, zjednodušený
    hotovo(a,'il18-LZB')
def aeroflot():                                   # Aeroflot Ilyushin Il-18 McKnight.jpg (černobílý): modrý odstín pásu je podle barevného snímku Tu-104A CCCP-42463 z roku 1966
    MD=(92,140,164);TM=(40,72,110);a=zaklad(gl([(1.06,-.24),(20,-.24),(33,-.15),(35.9,.15)]),kyl=(186,189,191));S,Y,hr,d=a.S,a.Y,a.hr,a.dej
    sp=lambda s:np.interp(s,[25.6,26.5],[0,-.26]);d(hr(Y-sp(S)+.10)*hr(sp(S)+.02-Y)*hr(S-2.2)*hr(34-S),MD,0,.38);d(hr(Y-sp(S)-.06)*hr(sp(S)+.10-Y)*hr(S-2.2)*hr(25.7-S),TM,0,.38);d(a.mnoh([(2.0,.14),(2.6,.74),(5.35,.74),(5.35,.60),(4.75,.60),(4.75,.52),(5.35,.52),(5.35,.38),(4.75,.38),(4.75,.30),(5.35,.30),(5.35,.14)]),MD,0,.38)
    a.text('АЭРОФЛОТ',M.pis('/usr/share/fonts/truetype/freefont/FreeSerifBoldItalic.ttf'),11.1,1.06,.36,(40,52,74),sirka=8.0,mez=1.55)
    for st in(-1,1):d(a.mnoh([(10.2,1.22),(10.75,1.22),(10.75,1.25),(10.2,1.25)],st),(40,52,74),0,.4);d(a.mnoh([(19.5,1.22),(20.1,1.22),(20.1,1.25),(19.5,1.25)],st),(40,52,74),0,.4)
    a.text('Ил-18',M.pis('/usr/share/fonts/truetype/freefont/FreeSerifBoldItalic.ttf'),3.0,-.60,.19,(60,60,66),sirka=1.0);a.kmnoh;a.kdej(1+0*a.KS,(184,187,189),.80,.34);a.kdej(a.kmnoh([(33.0,4.75),(34.25,4.75),(34.4,5.45),(33.25,5.45)]),(190,34,36),0,.42);hotovo(a,'il18-AFL')
def malev():                                      # Malev Ilyushin Il-18D Söderström.jpg (HA-MOC) a HA-MOA LHR 03.07.65; znak na kýlu je nahrazený jednoduchým klínem
    SM,TM=(104,160,208),(26,36,74);a=zaklad(gl([(1.06,-.30),(3.2,-.62),(5.4,-.40),(9,-.34),(30,-.34),(33,-.16),(35.9,.15)]));S,Y,hr,d=a.S,a.Y,a.hr,a.dej
    d(a.mnoh([(1.3,.0),(2.2,-.12),(3.15,-.02),(3.22,.30),(1.75,.30)]),SM,0,.38);d(hr(Y-gl([(1.7,.50),(2.05,.66),(3.1,.68),(3.35,.90),(3.8,1.25),(4.6,1.50),(5.9,1.72)])(S),.02)*hr(S-1.72)*hr(5.9-S)*np.maximum(hr(Y-.66),hr(S-3.16)),SM,0,.38)
    d(a.mnoh([(3.18,-.01),(3.18,.62),(3.45,.60),(4.3,.80),(5.85,1.06),(4.95,.58),(4.2,.28)]),SM,0,.38)
    d(a.mnoh([(1.06,.02),(1.5,-.16),(2.3,-.22),(3.3,-.10),(4.3,.13),(5.10,.47),(4.15,-.22),(6.0,-.06),(9.0,-.02),(30.0,-.02),(34.3,.18),(30.0,-.26),(9.0,-.26),(6.0,-.31),(3.25,-.58),(4.05,-.03),(3.3,-.17),(2.3,-.30),(1.5,-.25),(1.06,-.08)]),TM,0,.36)
    d(hr(.018-np.abs(Y-gl([(5.6,.0),(9,.055),(30,.055),(34,.21)])(S)))*hr(S-5.5)*hr(34-S),SM,0,.4);d(hr(.018-np.abs(Y-gl([(3.3,-.66),(6,-.39),(9,-.335),(30,-.335),(34,.08)])(S)))*hr(S-3.0)*hr(33.6-S),SM,0,.4)
    a.text('MALÉV',M.pis('biorhyme',800),10.15,.90,.38,TM,sirka=3.3,mez=.62);a.text('HUNGARIAN AIRLINES',M.pis('josefin-sans',600),13.95,.95,.24,TM,sirka=6.3,mez=.42,sklon=.05)
    a.kdej(hr(a.KY-5.08)*hr(5.38-a.KY),(190,42,40),0,.4);a.kdej(hr(a.KY-4.50)*hr(4.80-a.KY),(44,98,62),0,.4);a.kdej(a.kmnoh([(30.9,1.95),(32.2,2.55),(33.1,3.5),(33.85,5.35),(33.75,3.6),(33.0,2.45),(31.9,1.95)]),(72,116,172),0,.4);hotovo(a,'il18-MAH')
NAT=dict(MAH=malev,WAJ=csa,PAE=lambda:csa('OK-PAE'),OAC=lambda:csa('OK-OAC'),PAG=lambda:csa('OK-PAG'),LOT=lot,ROT=tarom,LZB=balkan,AFL=aeroflot)
def detaily(at):
    for n in('kh','kd'):
        at.plechy(n,KR,(1.85,3.9,5.1,7.0,8.6,9.6,11.25,13.5,15.8,18.1),(.13,.30,.48,.64),.022,seed=7);at.nabezka(n,KR,.05)
        for a,b,u in((1.85,3.95,.72),(5.05,8.6,.72),(9.6,11.2,.72),(11.3,18.1,.74)):at.sparau(n,KR,a,b,u);at.sparax(n,KR,a,u,1);at.sparax(n,KR,b,u,1)
    for n in('vh','vd'):at.plechy(n,VY,(.75,2.4,4.0,5.45),(.15,.40),.022,seed=5);at.nabezka(n,VY,.05);at.sparau(n,VY,.75,5.45,.635);at.sparax(n,VY,.75,.635,1);at.sparax(n,VY,5.45,.635,1)
    at.uloz(OUT+ID+'-det')
def list_():
    g=lambda s:round(s-L/2,4);return dict(id=ID,typ='Il-18',vrtulovy=1,L=L,SP=37.42,HH=10.17,z0=g(0),z1=g(L),pred=g(0),zad=g(L),hrbet=1.75,bricho=-1.75,trupR=1.75,
        kola=dict(m=ZEM,n=ZEM,rm=.47,rn=.33,zm=g(16.54),zn=g(3.54)),zadni=g(16.54),pridove=g(3.54),zdvihm=.34,zdvihn=.30,stoj=[.45,.45],stopa=4.49,vetrak=[MOT[0][0],MOT[0][1],g(11.05),2.25],vrtule=[[x,y,2.25] for x,y,_ in MOT],detail=ID+'-det',okna=[g(5.2),g(28)],
        konec=[18.65,-.20,g(17.2)],svetlo=[18.4,-.21,g(15.95)],zadsv=[0,.25,g(35.93)],majak=[[0,6.9,g(34.2)],[0,-1.85,g(20)]],lampy=[[-1.0,-1.6,g(6)],[1.0,-1.6,g(6)],[0,-2.0,g(3.35)]],
        dvere=[dict(k='predni',s=9.27,x=-1.72,prah=round(.475-.70-ZEM,2),w=.74,h=1.40),dict(k='zadni',s=24.58,x=-1.70,prah=round(.54-.70-ZEM,2),w=.74,h=1.40)],naklad=dict(s=10.4,x=1.45,prah=round(-1.02-.47-ZEM,2),odhad=True),vahadlo=.55,zmereno=dict(delka=35.90,rozpeti=37.42,vyska=10.17),
        pramen='Rozměry: airwar.ru a shodně další prameny; data/rozmery.csv má délku a rozpětí prohozené. Tvar: třípohledový výkres Il-18D na airwar.ru. Nátěry: dobové snímky na Commons.',odhad=['okna a dveře na pravém boku podle levého','nákladové dveře','řád podvariantu neuvádí, tvar je verze D'],motor=[dict(x=x,s0=s-1,s1=s+8.6,r=2.25,vstup=s) for x,_,s in MOT])
if __name__=='__main__':
    a=sys.argv[1:] or ['tvar','nater'];d=tvar()
    if 'tvar' in a:detaily(d.at);dokonci(d,OUT,ID,list_())
    for k,f in NAT.items():
        if 'nater' in a or k in a:f();print('nátěr',k)
