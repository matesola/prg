# Douglas DC-9-15, KLM PH-DNA „Amsterdam“. Míry: 31,82 × 27,25 × 8,38 m (řada 10).
# Tvar: bokorys PH-DNN (Liverpool, 26. 6. 1968, Commons) bez vložek řady 30 (2,90 m před křídlem, 1,65 m za ním), křídlo, ocasní plochy a průřez podle měr otevřeného modelu FlightGear 717-200 (jen míry, žádná síť); motory JT8D podle snímku.
# Nátěr: PH-DNA, Praha-Ruzyně, květen 1968, Míla Daniel, planes.cz 1002697 (jen předloha k pohledu). Koruna v kruhu na kýlu je vynechaná.
import sys;sys.path.insert(0,__file__.rsplit('/',1)[0])
from casti import *
import malba as M
from scipy.interpolate import PchipInterpolator as PI
from tu104 import rez
ID='r68-dc9';L=31.82;OUT='/tmp/fg/out/';ZEM=-2.88
TR_=Trup([(0,-.84,-.84,0,-.84),(.06,-.60,-1.04,.22,None),(.15,-.46,-1.16,.36,None),(.4,-.26,-1.32,.58,None),(.85,-.02,-1.47,.83,None),(1.5,.16,-1.60,1.07,-.70),(1.98,.40,-1.66,1.20,-.62),(2.3,.76,-1.69,1.28,-.50),(2.6,1.03,-1.73,1.36,-.35),(3.05,1.30,-1.78,1.46,-.12),(3.7,1.60,-1.81,1.58,.12),(4.8,1.79,-1.81,1.66,.26),(6,1.81,-1.81,1.67,.29),(18.65,1.81,-1.81,1.67,.29),(20.25,1.81,-1.66,1.63,.32),(21.75,1.81,-1.31,1.49,.40),(23.05,1.80,-.88,1.27,.52),(24.25,1.72,-.43,.97,.68),(25.45,1.50,.03,.62,.80),(26.45,1.18,.42,.28,None),(27.05,.95,.66,.09,None),(27.30,.80,.80,0,.80)])
OKN=[6.45+i*.4826 for i in range(27)];OY=.49;OK_=zaobl(.245,.36,.10,4)
DV=[(4.85,.36,.86,1.83)]
KR=Kridlo(zakonci(rez([(1.0,11.2),(13.625,17.93)],[(1.0,16.6),(2.2,16.65),(8.92,18.25),(13.625,19.37)],[(1.0,-1.20),(1.7,-1.14),(13.625,-.55)],[(1,.12),(13.625,.10)],(1.0,1.7,2.2,5.5,8.92,13.625)),.35,5),.016)
VY=Kridlo(zakonci(rez([(.1,26.45),(5.61,30.40)],[(.1,30.15),(5.61,31.78)],[(.1,5.20),(5.61,4.92)],[(0,.10),(8,.09)],(.1,5.61)),.28,5),0.)
KY=Kridlo([(1.0,22.35,26.85,0,.11),(1.35,22.6,27.07,0,.11),(2.6,23.65,27.87,0,.115),(4.95,25.75,29.35,0,.11),(5.40,26.17,29.6,0,.08),(5.50,26.5,29.35,0,.03)],0.,svisle=True)
KB=(.9,5.7,21.05,30.05);MO=(2.58,.13);M0=17.40
def tvar():
    d=Letadlo(L,TR_);d.at=at=M.Detaily((13.8,11.0,19.7),(5.8,26.2,31.95));tr=TR_;d.plast(n=84,hus=(.03,.09,.25,.6,1.1,1.7,2.1,2.45,2.8,3.3,26.75,27.2),dv=[(*q,-1) for q in DV])
    for s in OKN:
        for st in(-1,1):d.okno(s,OY,st,OK_)
    for z in(-1,1):        # čelní, šikmé a boční sklo, nad nimi okénko
        hr=lambda s,al:(s,z*(math.pi-al*deg));K=lambda s,y:(s,tr.uhelY(s,y,z));d.ctver([hr(2.02,2),hr(2.46,1.8),hr(2.58,30),hr(2.14,42)]);d.ctver([hr(2.17,46),hr(2.61,35),K(2.90,.84),K(2.66,.17),K(2.66,.17)][:4]);d.ctver([K(2.74,.20),K(2.98,.84),K(3.38,.80),K(3.46,.44)],nn=5)
        d.ctver([hr(2.70,31),hr(2.98,26),hr(3.14,34.5),hr(2.88,40)],nn=4)
    d.kridla(KR,1.0,13.625,at.uv('k'),[(1.95,5.0,.74,.42,45),(5.06,8.88,.745,.40,45)],(9.0,12.5,.77));d.kridla(VY,.1,5.61,at.uv('v'),[],(.50,5.25,.68),jm='vyskovka',vych=18)
    ku=d.kyluv(KB);kuv=lambda X,U,z,P:ku(P,z);d.smerovka(KY,kuv,1.0,1.42,4.80,5.50,.60,22)
    hr_=Hladka([(0,1.78),(.7,1.90),(1.6,2.25),(2.4,2.85),(3.1,3.5),(3.6,4.0)],3.6,(0,0));sl=np.linspace(21.2,24.8,26);v=np.linspace(-1,1,17);S,Vv=np.meshgrid(sl,v,indexing='ij');h=hr_(sl-21.2);w=np.interp(sl,[21.2,21.75,23.45,24.8],[.03,.10,.22,.24]);P=np.stack([w[:,None]*np.sin(Vv*np.pi/2),1.3+(h[:,None]-1.3)*np.sqrt(np.maximum(0,1-np.abs(Vv)**2.3)),S],-1);N=normaly(P);N=np.where(N[...,1:2]<0,-N,N)
    for a,b,z in((0,9,-1),(8,17,1)):d.sit('hrbet',P[:,a:b],N[:,a:b],ku(P[:,a:b],z),lak=True,mat='lak')
    d.telo('palec',[(25.8,0,5.12,.03,.05),(26.25,0,5.16,.17,.24),(27.25,0,5.18,.24,.34),(28.65,0,5.17,.22,.32),(29.85,0,5.12,.14,.20),(30.7,0,5.06,.02,.03)],n=24,ns=20,t='lak',col=(.10,.22,.31))
    gx,gy=MO;a=M0
    for z in(-1,1):        # JT8D: krátký kryt, zúžený výtok, po stranách ramena obraceče
        n='L' if z<0 else 'R';C=np.array([z*gx,gy,0]);d.telo('gondola',[(a+.02,gx,gy,.545,.545),(a+.14,gx,gy,.585,.585),(a+.6,gx,gy,.645,.65),(a+1.5,gx,gy,.675,.69),(a+2.5,gx,gy,.655,.67),(a+3.4,gx,gy,.575,.585),(a+4.25,gx-.01,gy+.02,.455,.46)],strana=z,n=44,ns=30,uv=d.gon(z,a,a+4.25),lak=True,mat='lak')
        d.ro('vstup',C,[0,0,1],[(a+1.15,.515),(a+.4,.495),(a+.12,.48)],t='mat',n=36,col=(.18,.18,.19));d.ro('vstup',C,[0,0,1],[(a+.12,.48),(a+.01,.495),(a-.03,.515),(a-.01,.538),(a+.04,.555),(a+.15,.592)],t='hlinik',n=44,col=(.62,.63,.65));d.motor(n,z*gx,gy,.515,a+1.1,.16,1,lop=27,kl=.35,kuz=(.52,.53,.55))
        x1=z*(gx-.01);y1=gy+.02;e=a+4.25;d.ro('tryska',[x1,y1,0],[0,0,1],[(e-.05,.445),(e+.45,.415)],t='ocel',n=32,col=(.38,.36,.34));d.vytok(x1,y1,.41,e+.46)
        for q in(-1,1):d.telo('rameno',[(e-1.3,gx-.01+q*z*.0,y1+q*.52,.03,.02),(e-.7,gx-.01,y1+q*.545,.20,.09),(e+.1,gx-.01,y1+q*.48,.24,.10),(e+.62,gx-.01,y1+q*.44,.20,.05),(e+.7,gx-.01,y1+q*.43,.16,.02)],strana=z,n=18,ns=12,t='kov',col=(.72,.73,.75))
        PY=Kridlo([(1.15,a+1.15,a+4.9,gy+.05,.085),(2.45,a+.95,a+4.2,gy+.05,.10)],0.,strana=z);PY.kus(d,'nosnik',1.15,2.45,0,1,uv=lambda X,U,z_,P:tuv(P,'kov'),col=(.73,.74,.76));n_=n
        d.telo('naboj',[(9.5,.3,-1.45,.05,.04),(10.5,.4,-1.35,.80,.34),(11.8,.44,-1.24,1.24,.58),(13.1,.45,-1.20,1.38,.72),(15.1,.5,-1.20,1.50,.80),(17.3,.5,-1.20,1.42,.76),(18.7,.35,-1.28,1.0,.50),(20.0,.2,-1.35,.12,.10)],strana=z,n=30,ns=24,ob=(0,0),w0=-.1,w1=.5,t='kov',col=(.72,.73,.75))
        for x in(3.0,5.05,7.1,8.9):
            g=KR.g(x);c=g[1]-g[0];sz=g[0]+.76*c;y=g[2]-.04*c;d.telo('zaves',[(sz-.55,x,y+.02,.01,.02),(sz-.1,x,y-.04,.055,.09),(sz+.5,x,y-.05,.055,.09),(sz+1.05,x,y+.02,.01,.02)],strana=z,n=14,ns=10,t='kov',col=(.70,.71,.73))
        sp=lambda x,s:float(KR.bod(np.array(abs(x)),np.array((s-KR.g(abs(x))[0])/(KR.g(abs(x))[1]-KR.g(abs(x))[0])),-1)[1]);b=d.kost('dvirkaH'+n_,[r_('g',(z*2.49,-1.02,15.71),(0,0,1),[(0,z*-88),(.2,z*-88),(.8,0),(1,0)])]);d.des('dvirkaH',[(z*2.80,-1.28,15.4),(z*2.80,-1.28,16.02),(z*2.80,-2.0,15.98),(z*2.80,-2.0,15.5)],.03,(1,0,0),t='kov',b=b,col=(.72,.73,.75))
        xs=np.linspace(2.05,2.72,4);ss=np.linspace(15.46,15.96,4);P=np.array([[(z*x,sp(x,s)-.012,s) for s in ss] for x in xs]);d.dt('sachtaH',P,np.broadcast_to([0,-1.,0],P.shape),t='tma',col=(.07,.08,.08));d.dvirka('dvirkaT'+n_,[(z*.08,-2.04,15.0),(z*.08,-2.04,16.4),(z*1.35,-1.96,16.4),(z*1.35,-1.96,15.0)],(0,1,0),((z*.08,-2.02,15.7),(0,0,1)),z*-82,[(0,0),(.18,1),(.82,1),(1,0)],t='kov',col=(.72,.73,.75))
    d.noha(dict(x=2.49,s=15.71,cx=2.49,cy=-1.02,cs=15.71,yo=ZEM+.50,zdvih=.30,stoj=.45,pist=.52,g=lambda st,A:[r_('g',A,(0,0,1),[(0,st*-90),(.2,st*-90),(.8,0),(1,0)])],nos=2,kx=.32,r=.50,w=.34,rn=.115,vzpery=[((-.75,-.12,0),.55)],nuzky=1,barva=(.66,.68,.68),disk=(.66,.68,.68)))
    d.pridova(dict(cy=-1.45,cs=2.42,s=2.42,yo=ZEM+.33,zdvih=.26,stoj=.45,pist=.50,uhel=100,kx=.18,r=.33,w=.17,rn=.08,vzpery=[((0,-.05,-.8),.45)],nuzky=1,svetla=(0,),barva=(.66,.68,.68),disk=(.66,.68,.68)))
    for z in(-1,1):d.dvirka('dvirkaN'+('L' if z<0 else 'R'),[(z*.33,-1.57,1.5),(z*.33,-1.69,2.75),(z*.36,-2.12,2.68),(z*.36,-2.03,1.6)],(1,0,0),((z*.33,-1.63,2.1),(0,-.08,1)),-z*86,[(0,1),(.18,0),(1,0)],t='kov')
    d.des('antena',[(0,1.78,8.5),(0,1.78,8.9),(0,2.16,9.05),(0,2.16,8.78)],.03,(1,0,0),t='lak',col=(.86,.86,.84));d.des('antena',[(0,-1.78,9.6),(0,-1.78,9.9),(0,-2.05,10.1),(0,-2.05,9.92)],.03,(1,0,0),t='lak',col=(.80,.80,.79));d.telo('antena',[(6.6,0,1.80,.02,.01),(6.9,0,1.82,.10,.05),(7.4,0,1.82,.10,.05),(7.7,0,1.80,.02,.01)],n=14,ns=10,t='lak',col=(.90,.90,.88))
    return d
BIL,STR,SV,TM=(242,241,236),(178,181,183),(54,112,138),(24,62,86)
gl=lambda B:(lambda f:(lambda s:f(np.clip(s,B[0][0],B[-1][0]))))(PI(*zip(*B)))
def klm():
    a=M.Arch(TR_,BIL);S,Y,hr,d=a.S,a.Y,a.hr,a.dej
    # čtyři pole: bílý vršek, světlý a tmavý pruh, bílá linka, holý plech
    hor=gl([(3.4,.80),(5,.80),(18.45,.80),(22.95,.86),(27.25,.90)]);str_=gl([(3.3,.43),(5,.43),(18.45,.43),(22.95,.60),(27.25,.82)]);dol=gl([(.6,-.02),(1.3,.06),(2.4,.10),(5,.10),(18.45,.10),(22.95,.34),(27.25,.74)])
    d(hr(dol(S)-.055-Y),STR,.87,.27);d(hr(1.02-S),(206,208,208),0,.5)
    ob=(hr(hor(S)-Y)*hr(S-3.62)*hr(27.05-S));d(ob*hr(Y-str_(S)+.01),SV,0,.34);d(ob*hr(str_(S)-Y)*hr(Y-dol(S)),TM,0,.34)
    d(a.mnoh([(3.65,.44),(3.0,.14),(2.62,.10),(2.35,.24),(2.02,.62),(1.70,.40),(1.15,.08),(3.65,.10)]),TM,0,.36);al=np.abs(np.arctan2(a.X,Y-TR_.ym(S)))/deg;d(hr(S-1.25)*hr(2.02-S)*hr((np.interp(S,[1.25,2.0],[30,50])-al)*.02)*hr(Y-dol(S)),TM,0,.7)
    d(hr(.40-S),(26,28,30),0,.5)
    a.text('PH-DNA',M.pis('archivo',600),21.95,1.02,.25,(52,58,66),sirka=1.45);a.text('AMSTERDAM',M.pis('archivo',800),1.85,-.33,.11,(40,48,60),sirka=1.45,mez=.12);a.text('KLM   ROYAL DUTCH AIRLINES',M.pis('archivo',800),7.35,.98,.29,(26,44,84),sirka=8.1,sklon=.16,mez=.10)
    for s in OKN:a.okraj(s,OY,OK_,.038,(196,196,192),0)
    for q in DV:a.dvere(*q,r=.16)
    a.dvere(4.95,.08,.70,1.27,.12,1)
    # předpisový obrys dveří: na pásu bílý, na plechu tmavý
    for st,q,r in((-1,DV[0],.16),(1,(4.95,.08,.70,1.27),.12)):
        A=a.obl(q[1]);x=np.abs(S-q[0])-(q[2]/2-r);z=np.abs(A)-(q[3]/2-r);e=np.abs(np.hypot(np.maximum(x,0),np.maximum(z,0))+np.minimum(np.maximum(x,z),0)-r-.03);m=hr(.020-e)*(a.ll if st<0 else ~a.ll);d(m*hr(Y-dol(S)),BIL,0,.4);d(m*hr(dol(S)-Y),(34,40,46),0,.4)
    for i in(14,):a.dvere(OKN[i],OY-.04,.52,.92,.12,0,c=1.5,sir=.018)
    for s,w in((8.0,1.3),(17.2,1.0)):a.dvere(s,-.95,w,1.0,.12,1,c=.72)
    a.plechy([1.02,2.6,4.1,5.9,7.9,9.9,11.8,13.7,15.7,17.6,19.5,21.4,23.3,25.1,26.5],(1.35,-.55,-1.15),.026);a.spina(np.clip((-1.1-Y)/.3,0,1)*hr(S-8)*hr(21.5-S),(70,66,60),.18)
    a.kyl(KB)
    for y0,y1,c in((.5,1.85,SV),(1.85,2.45,TM),(2.45,2.96,SV),(2.96,3.48,TM),(3.48,4.0,SV),(4.0,4.62,TM),(4.62,5.9,SV)):a.kdej(hr(a.KY-y0)*hr(y1-a.KY),c,0,.36)
    nh=np.interp(a.KY,[1.78,1.90,2.25,2.85,3.5,4.95,5.5],[21.2,21.9,22.8,23.55,24.4,25.75,26.45]);a.kdej(hr(nh+.16-a.KS),BIL,0,.42);a.kdej(hr(1.0-np.hypot(a.KS-26.5,a.KY-3.22)),BIL,0,.42);a.ktext('KLM',M.pis('archivo',900),26.5,2.92,.42,(20,40,62),sirka=1.55,mez=.06)
    for p,q,c,si in(((25.17,1.42),(27.81,4.80),.5,.028),((25.17,1.42),(27.09,1.42),.5,.02)):a.kcara(p,q,c,si)
    a.gond();a.gdej(1+0*a.GQ,(188,191,193),.84,.28);a.gtext('DC-9',M.pis('archivo',700),1.45,-.10,4.25,4.2,.24,(34,40,48),sirka=.82,mez=.08)
    for q in(.05,.26,.52,.78):a.gdej(hr(.0012-np.abs(a.GQ-q),.001)*.7,(116,118,120))
    a.gdej(np.clip((a.GQ-.85)/.15,0,1)*.5,(104,98,90),.6,.45);a.uloz(OUT+'l68-dc9-KLM')
def detaily(at):
    for n in('kh','kd'):
        at.plechy(n,KR,(1.95,3.5,5.0,7.0,8.9,10.8,12.5),(.14,.34,.52,.67),.022,seed=13);at.nabezka(n,KR,.05)
        for a,b,u in((1.95,5.0,.74),(5.06,8.88,.745),(9.0,12.5,.77)):at.sparau(n,KR,a,b,u);at.sparax(n,KR,a,u,1);at.sparax(n,KR,b,u,1)
    at.sparau('kh',KR,2.6,8.5,.62);at.sparax('kh',KR,2.6,.62,.74);at.sparax('kh',KR,5.0,.62,.74);at.sparax('kh',KR,8.5,.62,.74)
    for n in('vh','vd'):at.plechy(n,VY,(.5,2.2,3.9,5.25),(.15,.42),.022,seed=5);at.nabezka(n,VY,.05);at.sparau(n,VY,.5,5.25,.685);at.sparax(n,VY,.5,.685,1);at.sparax(n,VY,5.25,.685,1)
    at.uloz(OUT+ID+'-det')
def list_():
    g=lambda s:round(s-L/2,4);return dict(id=ID,typ='DC-9',L=L,SP=27.25,HH=8.38,z0=g(0),z1=g(27.3),pred=g(0),zad=g(L),hrbet=1.81,bricho=-1.81,trupR=1.67,
        kola=dict(m=ZEM,n=ZEM,rm=.50,rn=.33,zm=g(15.71),zn=g(2.42)),zadni=g(15.71),pridove=g(2.42),zdvihm=.30,zdvihn=.26,stoj=[.45,.45],stopa=2.49,vetrak=[MO[0],MO[1],g(M0+1.1),.515],detail=ID+'-det',okna=[g(6.1),g(19.3)],
        konec=[13.57,-.55,g(18.8)],svetlo=[13.34,-.56,g(17.85)],zadsv=[0,.80,g(27.35)],majak=[[0,1.88,g(11.5)],[0,-2.05,g(14.1)]],lampy=[[-2.0,-1.2,g(11.7)],[2.0,-1.2,g(11.7)],[0,-2.0,g(2.25)]],
        dvere=[dict(k='predni',s=q[0],x=-float(abs(TR_.bod(q[0],TR_.uhelY(q[0],q[1],-1))[0])),prah=round(q[1]-q[3]/2-ZEM,2),w=q[2],h=q[3]) for q in DV],naklad=dict(s=8.0,x=1.35,prah=round(-.95-.5-ZEM,2),odhad=True),vahadlo=.0,zmereno=dict(delka=31.82,rozpeti=27.25,vyska=8.38),
        pramen='Rozměry: Douglas DC-9 řada 10. Tvar: bokorys PH-DNN na Commons bez vložek řady 30, křídlo a ocasní plochy podle měr modelu FlightGear 717-200. Nátěr, značka a jméno: PH-DNA „Amsterdam“, Praha-Ruzyně, květen 1968, Míla Daniel, planes.cz 1002697.',odhad=['pravý bok podle levého','koruna v kruhu na kýlu je vynechaná'],motor=[dict(x=MO[0],s0=M0,s1=M0+4.7,r=.68,vstup=M0)])
if __name__=='__main__':
    a=sys.argv[1:] or ['tvar','nater'];d=tvar()
    if 'tvar' in a:detaily(d.at);dokonci(d,OUT,ID,list_())
    if 'nater' in a:klm();print('nátěr')
