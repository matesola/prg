# Boeing 707-437 (motory Rolls-Royce Conway), Air-India. Míry: 46,61 × 43,41 × 12,93 m (Boeing, řada 420).
# Tvar: třípohledový výkres 707 na airwar.ru (b707-1.gif, svisle srovnaný na výšku 12,93 m) a kontrola poloh podle otevřeného modelu FlightGear 707 (jen míry, žádná síť). Výkres kreslí řadu 320B, proto má křídlo zkrácené konce na 43,41 m a gondoly jsou podle snímku Conwayů.
# Druhý tvar r68-b707pa: 707-321 Pan Am s motory JT4A (stejný drak i křídlo 43,41 m), hladší a delší kryty s věncem trubek podle snímku N721PA (Commons).
# Nátěr: Air-India Boeing 707-400 Manteufel.jpg (Commons), lučištník na kýlu vynechán, imatrikulace prázdná.
import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from casti import *
import malba as M
from PIL import Image,ImageDraw,ImageFont
from scipy.interpolate import PchipInterpolator as PI
from tu104 import rez
ID='r68-b707';L=46.61;OUT='/tmp/fg/out/';ZEM=-3.45
TR_=Trup([(0,-.52,-.52,0,-.52),(.04,-.36,-.68,.15,None),(.15,-.22,-.80,.26,None),(.41,-.03,-.98,.41,None),(.8,.17,-1.17,.60,None),(1.22,.35,-1.34,.77,None),(1.72,.55,-1.50,.94,None),(1.95,.78,-1.56,1.01,None),(2.3,1.07,-1.65,1.11,None),(2.7,1.28,-1.76,1.20,None),(3.2,1.45,-1.86,1.30,None),(4.0,1.63,-1.99,1.44,None),(5.0,1.78,-2.08,1.59,.10),(6.5,1.94,-2.14,1.74,.18),(8.5,2.06,-2.165,1.85,.25),(11,2.14,-2.165,1.88,.285),(13,2.165,-2.165,1.88,.285),(25.4,2.165,-2.165,1.88,.285),(29.0,2.165,-1.90,1.88,.30),(32.0,2.165,-1.36,1.85,.40),(34.0,2.165,-1.02,1.74,.52),(35.8,2.16,-.71,1.53,.70),(37.5,2.12,-.40,1.27,.85),(39.3,2.07,.0,.97,1.0),(41.0,2.02,.33,.71,1.15),(43.0,1.98,.74,.43,1.33),(44.1,1.90,.98,.26,1.42),(44.6,1.78,1.16,.15,None),(44.78,1.5,1.5,0,1.5)])
OKN=[7.05+i*.508 for i in range(49)];OY=.726;OK_=zaobl(.235,.33,.095,4)
DV=[(5.71,.535,.86,1.66),(34.58,.72,.76,1.50)]
KR=Kridlo(zakonci(rez([(1.0,13.68),(21.7,30.08)],[(1.0,26.7),(2.3,26.15),(3.1,25.45),(4.0,25.33),(21.7,33.43)],[(1.0,-1.36),(9,-.62),(21.7,.52)],[(1,.13),(4,.125),(9,.105),(21.7,.09)],(1.0,2.3,3.1,4.0,9.0,15.4,21.7)),.55,6),.014)
VY=Kridlo(zakonci(rez([(.3,38.69),(6.97,44.16)],[(.3,44.45),(6.97,46.58)],[(.3,1.12),(6.97,1.95)],[(0,.11),(8,.09)],(.3,6.97)),.34,5),0.)
KY=Kridlo(zakonci(rez([(1.4,36.13),(9.48,43.13)],[(1.4,43.62),(2.02,43.74),(9.48,45.38)],[(0,0),(12,0)],[(1.4,.10),(9.48,.085)],(1.4,2.1,9.48)),.10,4),0.,svisle=True)
KB=(1.2,9.6,34.6,45.6);MOT=[(9.25,-1.66,15.95),(15.55,-.92,21.05)]
BOK=lambda a:[(a,.47),(a+.02,.48)]
def tvar(pa=0):        # pa: motory JT4A řady 321 místo Conwayů řady 437
    d=Letadlo(L,TR_);d.at=at=M.Detaily((21.9,13.4,33.8),(7.2,38.4,46.8));tr=TR_;d.plast(n=84,hus=(.02,.08,.2,.6,1.0,1.5,1.8,2.1,2.5,2.9,3.5,44.3,44.7),dv=[(*q,-1) for q in DV])
    for s in OKN:
        if min(abs(s-q[0])-q[2]/2 for q in DV)<.2:continue
        for st in(-1,1):d.okno(s,OY,st,OK_)
    for z in(-1,1):
        hr=lambda s,al:(s,z*(math.pi-al*deg));K=lambda s,y:(s,tr.uhelY(s,y,z));d.ctver([hr(1.78,2),hr(2.24,1.8),hr(2.30,27),hr(1.86,37)]);d.ctver([hr(1.90,41),hr(2.34,31),K(2.72,.99),K(2.38,.49)]);d.ctver([K(2.47,.50),K(2.80,.99),K(3.10,.99),K(3.00,.53)]);d.ctver([K(3.09,.54),K(3.19,.98),K(3.62,.88),K(3.55,.58)],nn=5)
        d.ctver([K(2.62,1.06),K(2.74,1.17),K(3.00,1.20),K(2.92,1.07)],nn=4);d.ctver([K(3.00,1.07),K(3.08,1.20),K(3.32,1.18),K(3.24,1.07)],nn=4)
    d.kridla(KR,1.0,21.7,at.uv('k'),[(2.95,8.1,.76,.55,40),(10.25,14.75,.745,.42,40)],(14.9,20.3,.755));d.kridla(VY,.3,6.97,at.uv('v'),[],(.85,6.45,.70),jm='vyskovka',vych=18)
    ku=d.kyluv(KB);kuv=lambda X,U,z,P:ku(P,z);d.smerovka(KY,kuv,1.4,2.12,8.05,9.48,.64,24);d.val('vf',(0,9.44,43.35),(0,9.44,41.55),.03,.008,t='ocel',col=(.70,.70,.70),n=8)
    hr_=Hladka([(0,2.10),(1.0,2.33),(2.1,2.66),(3.3,3.33),(4.3,4.30),(5.0,5.2)],5.0,(0,0));sl=np.linspace(34.95,39.95,30);v=np.linspace(-1,1,17);S,Vv=np.meshgrid(sl,v,indexing='ij');h=hr_(sl-34.95);w=np.interp(sl,[34.95,35.6,38,40],[.03,.12,.27,.34]);P=np.stack([w[:,None]*np.sin(Vv*np.pi/2),1.7+(h[:,None]-1.7)*np.sqrt(np.maximum(0,1-np.abs(Vv)**2.3)),S],-1);N=normaly(P);N=np.where(N[...,1:2]<0,-N,N)
    for a,b,z in((0,9,-1),(8,17,1)):d.sit('hrbet',P[:,a:b],N[:,a:b],ku(P[:,a:b],z),lak=True,mat='lak')
    for z in(-1,1):        # spodní kýl
        A=np.array([[(z*.045,float(tr.bot(s))+.06,s),(z*.012,b_,s)] for s,b_ in((36.9,-.56),(38.0,-.63),(39.5,-.55),(41.5,-.16),(43.1,.16))]);d.dt('spodnikyl',A,np.broadcast_to([float(z),0,0],A.shape),t='lak',col=(.80,.80,.79))
    for z in(-1,1):
        n_='L' if z<0 else 'R'
        for i,(x,y,a) in enumerate(MOT):
            n=n_+('' if i==0 else '2');g=KR.g(x);d.telo('gondola',[(a,x,y,.51,.51),(a+.12,x,y,.58,.58),(a+.5,x,y-.01,.64,.655),(a+1.3,x,y-.02,.675,.70),(a+2.6,x,y-.02,.675,.70),(a+3.6,x,y,.64,.65),(a+4.35,x,y+.01,.585,.59)] if pa else [(a,x,y,.50,.50),(a+.10,x,y,.575,.575),(a+.45,x,y,.635,.64),(a+1.2,x,y-.01,.675,.685),(a+2.4,x,y-.01,.665,.675),(a+3.4,x,y,.59,.60),(a+4.35,x,y+.02,.475,.48)],strana=z,n=44,ns=30,uv=d.gon(z,a,a+4.35),lak=True,mat='lak')
            C=np.array([z*x,y,0]);d.ro('vstup',C,[0,0,1],[(a+1.0,.47),(a+.35,.455),(a+.14,.45)],t='mat',n=36,col=(.17,.17,.18));d.ro('vstup',C,[0,0,1],[(a+.14,.45),(a+.02,.465),(a-.035,.495),(a-.01,.53),(a+.05,.565),(a+.16,.60)],t='hlinik',n=44,col=(.84,.85,.86));d.motor(n,z*x,y,.465,a+.98,.15,1,lop=22,kl=.34,kuz=(.55,.56,.58))
            e=a+4.35
            if pa:             # JT4A: tmavý obraceč a věnec jednadvaceti trubek, kreslí se vnější
                d.ro('tryska',C+[0,.01,0],[0,0,1],[(e-.03,.585),(e+.02,.60),(e+.55,.565),(e+.62,.50),(e+.95,.45)],t='ocel',n=32,col=(.20,.19,.18));d.ro('tryska',C+[0,.01,0],[0,0,1],[(e+.93,.42),(e+.93,0)],t='tma',n=24,col=(.03,.03,.03))
                for q in range(12):w_=q*np.pi/6;f=np.array([math.cos(w_)*.40,math.sin(w_)*.40+.01,0]);d.ro('tlumic',C+f,[0,0,1],[(e+.62,.085),(e+1.30,.075),(e+1.29,.062),(e+.95,.062)],t='ocel',n=10,col=(.33,.30,.28))
                for q in range(6):w_=q*np.pi/3;f=np.array([math.cos(w_)*.20,math.sin(w_)*.20+.01,0]);d.ro('tlumic',C+f,[0,0,1],[(e+.9,.085),(e+1.34,.075),(e+1.33,.062),(e+1.0,.062)],t='ocel',n=10,col=(.33,.30,.28))
            else:
                d.ro('tryska',C+[0,.02,0],[0,0,1],[(e-.25,.46),(e-.02,.46),(e-.02,.40),(e+.38,.39)],t='ocel',n=32,col=(.16,.15,.15));d.ro('tryska',C+[0,.02,0],[0,0,1],[(e+.34,.37),(e+.34,0)],t='tma',n=24,col=(.03,.03,.03))
                for q in range(8):w_=q*np.pi/4+.39;f=np.array([math.cos(w_)*.30,math.sin(w_)*.30+.02,0]);d.ro('tlumic',C+f,[0,0,1],[(e+.25,.115),(e+.80,.10),(e+.79,.085),(e+.40,.085)],t='ocel',n=12,col=(.27,.25,.24))
            # závěs: od hřbetu gondoly šikmo pod náběžku křídla, nahoře u vstupu kapota turbokompresoru
            yk=float(KR.bod(np.array(x),np.array(.10),-1)[1]);d.nosnik(z,x,[(y+.30,a+1.15,e+.15,.045),(y+.62,a+1.55,e+1.5,.042),(yk-.14,g[0]-.45,g[0]+.52*(g[1]-g[0]),.05),(yk+.04,g[0]+.14,g[0]+.35*(g[1]-g[0]),.05)],col=(.80,.80,.79))
            if (i,z)!=(1,-1):d.telo('turbo',[(a+.42,x,y+.66,.10,.05),(a+.50,x,y+.68,.20,.15),(a+1.2,x,y+.69,.225,.19),(a+2.1,x,y+.72,.19,.16),(a+3.0,x,y+.78,.05,.05)],strana=z,n=18,ns=14,t='lak',col=(.80,.80,.79));d.ro('turbo',[z*x,y+.675,0],[0,0,1],[(a+.40,.0),(a+.40,.085)],t='tma',n=14,col=(.03,.03,.03))
        d.telo('naboj',[(12.2,.3,-1.80,.05,.04),(13.5,.35,-1.70,1.0,.40),(15.1,.4,-1.53,1.50,.64),(17,.45,-1.45,1.75,.80),(20,.5,-1.45,1.95,.90),(22.5,.55,-1.42,2.12,.98),(24.9,.55,-1.42,2.10,.97),(26.6,.4,-1.5,1.55,.66),(28.6,.2,-1.6,.15,.12)],strana=z,n=30,ns=26,ob=(0,0),w0=-.1,w1=.5,t='kov',col=(.72,.73,.75))
        for x in(5.4,8.6,10.9,14.0):
            g=KR.g(x);c=g[1]-g[0];sz=g[0]+.74*c;y=g[2]-.035*c;d.telo('zaves',[(sz-.9,x,y+.02,.01,.02),(sz-.2,x,y-.04,.07,.11),(sz+.6,x,y-.05,.07,.10),(sz+1.5,x,y+.02,.01,.02)],strana=z,n=14,ns=10,t='kov',col=(.70,.71,.73))
        # hlavní šachta: dveře u trupu a na noze
        sp=lambda x,s:float(KR.bod(np.array(abs(x)),np.array((s-KR.g(abs(x))[0])/(KR.g(abs(x))[1]-KR.g(abs(x))[0])),-1)[1]);b=d.kost('dvirkaH'+n_,[r_('g',(z*3.37,-1.02,23.72),(0,0,1),[(0,z*-88),(.2,z*-88),(.8,0),(1,0)])]);d.des('dvirkaH',[(z*3.72,-1.40,23.35),(z*3.72,-1.40,24.1),(z*3.72,-2.25,24.0),(z*3.72,-2.25,23.45)],.035,(1,0,0),t='kov',b=b,col=(.72,.73,.75))
        xs=np.linspace(3.0,3.62,4);ss=np.linspace(23.4,24.05,4);P=np.array([[(z*x,sp(x,s)-.015,s) for s in ss] for x in xs]);d.dt('sachtaH',P,np.broadcast_to([0,-1.,0],P.shape),t='tma',col=(.07,.08,.08))
        d.dvirka('dvirkaT'+n_,[(z*.10,-2.43,22.3),(z*.10,-2.43,25.1),(z*1.55,-2.33,25.1),(z*1.55,-2.33,22.3)],(0,1,0),((z*.10,-2.41,23.7),(0,0,1)),z*-82,[(0,0),(.18,1),(.82,1),(1,0)],t='kov',col=(.72,.73,.75))
    d.noha(dict(x=3.365,s=23.72,cx=3.365,cy=-1.02,cs=23.72,yo=ZEM+.58,zdvih=.36,stoj=.45,pist=.70,g=lambda st,A:[r_('g',A,(0,0,1),[(0,st*-91),(.2,st*-91),(.8,0),(1,0)])],vahadlo=0,roz=1.42,kx=.43,r=.58,w=.39,rn=.15,vzpery=[((-1.1,-.15,0),.55)],nuzky=1,barva=(.66,.68,.68),disk=(.66,.68,.68)))
    d.pridova(dict(cy=-1.75,cs=5.74,s=5.74,yo=ZEM+.49,zdvih=.30,stoj=.45,pist=.62,uhel=100,kx=.25,r=.49,w=.31,rn=.105,vzpery=[((0,-.05,-1.0),.45)],nuzky=1,svetla=(0,),barva=(.66,.68,.68),disk=(.66,.68,.68)))
    for z in(-1,1):d.dvirka('dvirkaN'+('L' if z<0 else 'R'),[(z*.42,-1.90,3.7),(z*.42,-2.09,5.6),(z*.45,-2.60,5.5),(z*.45,-2.48,3.85)],(1,0,0),((z*.42,-2.0,4.65),(0,-.1,1)),-z*86,[(0,1),(.18,0),(1,0)],t='kov')
    d.des('antena',[(0,2.10,10.3),(0,2.10,10.75),(0,2.55,10.95),(0,2.55,10.72)],.03,(1,0,0),t='lak',col=(.86,.86,.84));d.des('antena',[(0,-2.14,10.9),(0,-2.14,11.25),(0,-2.52,11.45),(0,-2.52,11.25)],.03,(1,0,0),t='lak',col=(.80,.80,.79))
    return d
BIL,STR,CER=(242,241,236),(178,181,183),(186,30,36)
gl=lambda B:(lambda f:(lambda s:f(np.clip(s,B[0][0],B[-1][0]))))(PI(*zip(*B)))
def hindi(t,v=300):                               # písmo nemá spojovník, kreslí se zvlášť
    F=ImageFont.truetype(M.PF+'noto-sans-devanagari-700.ttf',v,layout_engine=ImageFont.Layout.RAQM);p,q=t.split('-');w=[F.getbbox(x) for x in(p,q)];h=int(v*1.45);I=Image.new('RGBA',(w[0][2]+w[1][2]+int(v*.5),h),(44,42,46,0));D=ImageDraw.Draw(I);c=(44,42,46,255);D.text((0,0),p,font=F,fill=c);x=w[0][2];D.rectangle([x+v*.10,v*.66,x+v*.38,v*.75],fill=c);D.text((x+int(v*.47),0),q,font=F,fill=c);return I.crop(I.getbbox())
def airindia():
    a=M.Arch(TR_,BIL);S,Y,hr,d=a.S,a.Y,a.hr,a.dej
    up=gl([(.75,-.27),(1.5,-.10),(2.8,.27),(3.9,.52),(5.5,.78),(7,.93),(8.5,.976),(33.5,.976),(35.2,.94),(37.0,.80)]);lo=gl([(.75,-.29),(1.5,-.20),(2.8,.05),(3.9,.20),(5.5,.35),(7,.44),(8.5,.476),(33.5,.476),(35.2,.55),(37.0,.78)]);ple=gl([(.6,-.34),(1.5,-.30),(2.8,-.09),(3.9,.04),(5.5,.17),(7,.25),(8.5,.28),(33.5,.28),(36,.42),(40,.95),(44.8,1.45)])
    d(hr(ple(S)-Y),STR,.86,.28);d(hr(1.28-S),(196,198,198),0,.5);m=hr(up(S)-Y)*hr(Y-lo(S))*hr(S-.8)*hr(37.0-S);d(m,CER,0,.36)
    lem=np.maximum(hr(.018-np.abs(Y-up(S)-.030)),hr(.014-np.abs(Y-lo(S)+.030)))*hr(S-1.1)*hr(36.6-S);d(lem,(196,160,84),0,.45)
    d(hr(.36-S),(24,24,26),0,.5);al=np.abs(np.arctan2(a.X,Y-TR_.ym(S)))/deg;d(hr(S-1.05)*hr(1.80-S)*hr((np.interp(S,[1.05,1.8],[30,46])-al)*.02),(30,34,38),0,.8)
    # oblouky kolem oken: bílý rám s lomeným vrškem, jak ho nosily palácové 707
    ob=[(.155,-.185),(.155,.10),(.10,.18),(.0,.235),(-.10,.18),(-.155,.10),(-.155,-.185)]
    for s in OKN:
        if min(abs(s-q[0])-q[2]/2 for q in DV)>=.2:d(a.mnoh([(s+x,OY+y) for x,y in ob]),BIL,0,.4);a.okraj(s,OY,OK_,.018,(168,168,164),0)
    d(a.mnoh([(23.6,1.01),(28.1,1.14),(30.7,1.31),(32.4,1.54),(34.0,1.87),(35.2,2.15),(36.6,2.16),(35.3,2.14),(34.0,2.07),(32.4,1.80),(30.7,1.53),(28.1,1.27),(25.5,1.10)]),CER,0,.36)
    a.text('AIR-INDIA',M.pis('krona-one',400),9.9,1.16,.74,CER,sirka=8.7,mez=.05,tuk=.05);I=hindi('एअर-इंडिया')
    for st in(-1,1):a.obr(I,19.3 if st<0 else 5.3,1.16,3.7*I.size[1]/I.size[0],strana=st)
    for st in(-1,1):
        x=8.0 if st<0 else 19.3
        for i,c in enumerate(((226,120,44),(240,240,236),(28,78,56))):d(a.mnoh([(x,1.62-i*.15),(x+1.05,1.62-i*.15),(x+1.05,1.47-i*.15),(x,1.47-i*.15)],st),c,0,.42)
    a.text('707',M.pis('archivo',700),36.0,1.35,.20,CER,sirka=.62,sklon=.2)
    for q in DV:a.dvere(*q,r=.16);a.dvere(q[0],q[1],q[2],q[3],r=.16,strana=1,c=.62)
    for q in DV:
        for st in(-1,1):A=a.obl(q[1]);d(hr(.022-np.abs(np.maximum(np.abs(S-q[0])-q[2]/2,np.abs(A)-q[3]/2)))*(a.ll if st<0 else ~a.ll),CER,0,.4)
    for s in(OKN[21],OKN[24]):a.dvere(s,OY-.08,.54,.98,.12,0,c=.74,sir=.014)
    for s,w in((9.6,1.25),(29.8,1.25)):a.dvere(s,-1.15,w,1.2,.12,1,c=.72)
    a.plechy([1.3,3.8,6.6,9.1,11.7,14.3,16.9,19.5,22.1,24.7,27.3,29.9,32.5,35.5,38.2,40.8,43.1],(1.5,-.35,-1.25),.026);a.spina(np.clip((-1.3-Y)/.3,0,1)*hr(S-12)*hr(33-S),(70,66,60),.18)
    a.kyl(KB);a.kdej(1+0*a.KS,BIL,0,.42);zad=gl([(2.18,43.92),(3.73,43.13),(4.88,42.65),(6.03,42.50),(6.95,42.60),(8.1,43.13),(8.9,44.08),(9.40,45.35)]);dol=gl([(35.0,1.9),(36.6,1.75),(38.1,2.16),(39.6,2.80),(41.4,3.02),(42.65,2.81),(43.92,2.16),(45,1.6)]);f=lambda y:np.interp(y,[1.4,9.48],[36.13,43.13]);nab=lambda y:np.maximum(f(y),np.interp(y,[2.1,2.33,2.66,3.33,4.3,5.2],[34.95,35.95,37.05,38.25,39.25,39.95]) if 0 else f(y))
    nh=np.interp(a.KY,[2.1,2.33,2.66,3.33,4.3,4.9,9.48],[34.95,35.95,37.05,38.25,39.0,39.35,43.13]);a.kdej(hr(a.KS-nh-.10*np.clip((a.KY-2.4)/1.2,0,1))*hr(zad(np.clip(a.KY,2.18,9.40))-a.KS)*hr(a.KY-dol(a.KS)),CER,0,.36);a.kdej(hr(a.KY-9.36),(205,206,204),0,.42)
    for p,q,c,si in(((41.55,2.02),(43.76,8.02),.48,.03),((43.76,8.02),(45.05,8.02),.5,.02),((41.55,2.02),(43.7,2.02),.5,.02),((43.05,2.6),(43.95,6.4),.8,.012)):a.kcara(p,q,c,si)
    a.gond();a.gdej(1+0*a.GQ,(196,197,196),.35,.34)
    for q in(.10,.29,.62,.84):a.gdej(hr(.0012-np.abs(a.GQ-q),.001)*.6,(120,120,120))
    a.gdej(np.clip((a.GQ-.86)/.14,0,1)*.6,(112,106,98),.5,.45);a.uloz(OUT+'l68-b707-AIC')
def panam():                                     # N759PA (Praha, květen 1968) a N721PA (Commons); čáry zeměkoule na kýlu vynechány, zůstává modrý kruh se jménem
    a=M.Arch(TR_,BIL);S,Y,hr,d=a.S,a.Y,a.hr,a.dej;MO=(62,112,166);CRN=(34,36,42);f=M.pis('biorhyme',800)
    up=gl([(.75,-.25),(1.5,.02),(2.3,.33),(3.4,.72),(4.6,.92),(6.5,1.0),(36,1.0),(40,1.12),(44.3,1.55)]);lo=gl([(.75,-.40),(1.5,-.20),(2.3,.0),(3.4,.18),(4.6,.26),(6.5,.29),(36,.29),(40,.55),(44.3,1.30)]);ple=gl([(.5,-.60),(1.5,-.45),(2.8,-.28),(4.5,-.20),(7,-.18),(34,-.18),(38,.12),(41,.60),(44.6,1.15)])
    d(hr(ple(S)-Y),STR,.86,.28);d(hr(up(S)-Y)*hr(Y-lo(S))*hr(S-.62)*hr(44.3-S),MO,0,.36);d(hr(.40-S),(28,30,34),0,.5);al=np.abs(np.arctan2(a.X,Y-TR_.ym(S)))/deg;d(hr(S-.9)*hr(1.80-S)*hr((np.interp(S,[.9,1.8],[30,46])-al)*.02),(30,34,38),0,.8)
    a.text('PAN AMERICAN',f,13.5,1.09,.46,CRN,sirka=11.1,sklon=.22,mez=.10);a.text('N759PA',M.pis('archivo',700),31.55,1.16,.30,CRN,sirka=1.75,sklon=.14);a.text('BOEING',f,36.5,.60,.17,(24,44,86),sirka=1.5,sklon=.2)
    for s in OKN:
        if min(abs(s-q[0])-q[2]/2 for q in DV)>=.2:a.okraj(s,OY,OK_,.032,(196,202,206),0)
    for q in DV:a.dvere(*q,r=.16);a.dvere(q[0],q[1],q[2],q[3],r=.16,strana=1,c=.62)
    for q in DV:
        A=a.obl(q[1]);x=np.abs(S-q[0])-(q[2]/2-.16);z=np.abs(A)-(q[3]/2-.16);e=np.abs(np.hypot(np.maximum(x,0),np.maximum(z,0))+np.minimum(np.maximum(x,z),0)-.16-.02);m=hr(.02-e);d(m*hr(up(S)-Y)*hr(Y-lo(S)),BIL,0,.4);d(m*(1-hr(up(S)-Y)*hr(Y-lo(S))),MO,0,.4)
    for s in(OKN[21],OKN[24]):a.dvere(s,OY-.08,.54,.98,.12,0,c=1.3,sir=.014)
    for s,w in((9.6,1.25),(29.8,1.25)):a.dvere(s,-1.15,w,1.2,.12,1,c=.72)
    a.plechy([1.3,3.8,6.6,9.1,11.7,14.3,16.9,19.5,22.1,24.7,27.3,29.9,32.5,35.5,38.2,40.8,43.1],(1.5,-.35,-1.25),.026);a.spina(np.clip((-1.3-Y)/.3,0,1)*hr(S-12)*hr(33-S),(70,66,60),.18)
    a.kyl(KB);a.kdej(1+0*a.KS,BIL,0,.42);q=np.hypot(a.KS-41.75,a.KY-5.35);a.kdej(hr(1.50-q),MO,0,.38);a.kdej(hr(1.50-q)*hr(.34-np.abs(a.KY-5.35)),MO,0,.38);a.ktext('PAN AM',f,41.75,5.13,.44,BIL,sirka=2.72,sklon=.0,mez=.05)
    for st in(-1,1):
        x0,y0,w,h=43.0,8.35,.95,.50;I=hr(a.KS-x0)*hr(x0+w-a.KS)*hr(a.KY-y0)*hr(y0+h-a.KY);a.kdej(I,(238,238,234),0,.42,st);a.kdej(I*((np.floor(np.clip((a.KY-y0)/h,0,.999)*13)%2)==0),(190,40,48),0,.42,st);a.kdej(I*hr(x0+.40-a.KS)*hr(a.KY-y0-.23),(40,50,104),0,.42,st)
    for p,q,c,si in(((41.55,2.02),(43.76,8.02),.48,.03),((43.76,8.02),(45.05,8.02),.5,.02),((41.55,2.02),(43.7,2.02),.5,.02)):a.kcara(p,q,c,si)
    a.gond();a.gdej(1+0*a.GQ,(190,193,195),.84,.28)
    for q in(.10,.29,.62,.84):a.gdej(hr(.0012-np.abs(a.GQ-q),.001)*.6,(120,120,120))
    a.gdej(np.clip((a.GQ-.86)/.14,0,1)*.5,(112,106,98),.6,.45);a.uloz(OUT+'l68-b707-PAA')
def detaily(at,id=ID):
    for n in('kh','kd'):
        at.plechy(n,KR,(2.95,5.6,8.1,10.25,12.5,14.8,17.3,20.3),(.14,.32,.50,.66),.022,seed=9);at.nabezka(n,KR,.04)
        for a,b,u in((2.95,8.1,.76),(8.2,10.15,.77),(10.25,14.75,.745),(14.9,20.3,.755)):at.sparau(n,KR,a,b,u);at.sparax(n,KR,a,u,1);at.sparax(n,KR,b,u,1)
    for a,b in((4.0,7.4),(10.6,14.2)):at.sparau('kh',KR,a,b,.60);at.sparax('kh',KR,a,.60,.74);at.sparax('kh',KR,b,.60,.74)
    for n in('vh','vd'):at.plechy(n,VY,(.85,2.9,4.7,6.45),(.15,.42),.022,seed=5);at.nabezka(n,VY,.05);at.sparau(n,VY,.85,6.45,.705);at.sparax(n,VY,.85,.705,1);at.sparax(n,VY,6.45,.705,1)
    at.uloz(OUT+id+'-det')
def list_():
    g=lambda s:round(s-L/2,4);return dict(id=ID,typ='707',L=L,SP=43.41,HH=12.93,z0=g(0),z1=g(L),pred=g(0),zad=g(L),hrbet=2.165,bricho=-2.165,trupR=1.88,
        kola=dict(m=ZEM,n=ZEM,rm=.58,rn=.49,zm=g(23.72),zn=g(5.74)),zadni=g(23.72),pridove=g(5.74),zdvihm=.36,zdvihn=.30,stoj=[.45,.45],stopa=3.365,vetrak=[MOT[0][0],MOT[0][1],g(MOT[0][2]+.98),.465],detail=ID+'-det',okna=[g(6.7),g(32.2)],
        konec=[21.6,.52,g(31.4)],svetlo=[21.35,.50,g(30.0)],zadsv=[0,1.5,g(44.82)],majak=[[0,2.25,g(17.5)],[0,-2.30,g(18.5)]],lampy=[[-2.6,-1.4,g(15.0)],[2.6,-1.4,g(15.0)],[0,-2.45,g(5.5)]],
        dvere=[dict(k='predni' if i==0 else 'zadni',s=q[0],x=-float(abs(TR_.bod(q[0],TR_.uhelY(q[0],q[1],-1))[0])),prah=round(q[1]-q[3]/2-ZEM,2),w=q[2],h=q[3]) for i,q in enumerate(DV)],naklad=dict(s=9.6,x=1.45,prah=round(-1.15-.6-ZEM,2),odhad=True),vahadlo=.71,zmereno=dict(delka=46.61,rozpeti=43.41,vyska=12.93),
        pramen='Rozměry: Boeing 707-420. Tvar: třípohledový výkres 707 na airwar.ru, polohy ověřené proti modelu FlightGear 707. Nátěr: snímek Air-India 707-400 na Commons.',odhad=['řád uvádí jen Boeing 707; Air-India měla v roce 1968 verze -437 i -337, tvar je -437','gondoly Conway a tlumič výtoku podle snímku','spodní kýl podle výkresu řady 320','znak lučištníka na kýlu vynechán'],motor=[dict(x=x,s0=a,s1=a+5.15,r=.68,vstup=a) for x,_,a in MOT])
def list_pa():
    J=list_();J.update(id=ID+'pa',typ='707',detail=ID+'pa-det',pramen='Rozměry: Boeing 707-320. Tvar: třípohledový výkres 707 na airwar.ru, polohy ověřené proti modelu FlightGear 707. Nátěr a značka: N759PA, Praha-Ruzyně, květen 1968, Míla Daniel, planes.cz 1007504; příď a nápis podle N721PA na Commons.',odhad=['kryty motorů JT4A podle snímků','jméno stroje (Jet Clipper) na snímku není vidět, proto chybí','z kruhu na kýlu jsou vynechané čáry zeměkoule'],motor=[dict(x=x,s0=a,s1=a+5.7,r=.70,vstup=a) for x,_,a in MOT]);return J
if __name__=='__main__':
    a=sys.argv[1:] or ['tvar','nater'];pa='pa' in a;d=tvar(pa) if 'tvar' in a else None
    if 'tvar' in a:I=ID+('pa' if pa else '');detaily(d.at,I);dokonci(d,OUT,I,list_pa() if pa else list_())
    if 'nater' in a:(panam if pa else airindia)();print('nátěr')
