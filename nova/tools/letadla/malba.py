# Vlastní malba nátěrů na hotový čistý arch: python3 malba.py [a320-SEH ...]   (bez parametrů všechny)
# Kreslí se v metrech při pohledu z boku: s od špičky dozadu, v výška od osy trupu. Vzor tak plynule přechází z kýlu na trup.
# Předlohou k pohledu byly snímky na Wikimedia Commons (seznam v docs/letadla.md), žádný v nátěru není. Znaky aerolinek na kýlech schválně chybí, písma jsou jen podobná.
# Nátěry THY, PGT, TRA, EXS, MSR, KLM jsou přenesené z našich archů 737 (předloha FlightGear, GPL v2).
import sys,os,json,re
import numpy as np
from PIL import Image,ImageDraw,ImageFont
R=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../../..');D=R+'/public/m4/';L_=D+'l/'
hx=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)],float)
F='/usr/share/fonts/truetype/'
def pismo(n,v=400,var=None):
    f=ImageFont.truetype(n,v)
    if var:f.set_variation_by_axes(var)
    return f
G=F+'google-fonts/'
MON=lambda w:lambda v:pismo(G+'ofl/montserrat/Montserrat[wght].ttf',v,[w]);MONI=lambda w:lambda v:pismo(G+'ofl/montserrat/Montserrat-Italic[wght].ttf',v,[w])
ROB=lambda w,d=100:lambda v:pismo(G+'ofl/roboto/Roboto[wdth,wght].ttf',v,[w,d] if pismo(G+'ofl/roboto/Roboto[wdth,wght].ttf',10).get_variation_axes()[0]['name'] in(b'Weight','Weight') else [d,w])
POP=lambda v:pismo(G+'Poppins-Bold.ttf',v);POPI=lambda v:pismo(G+'Poppins-BoldItalic.ttf',v);SAN=lambda v:pismo(F+'liberation/LiberationSans-Bold.ttf',v);SANI=lambda v:pismo(F+'liberation/LiberationSans-BoldItalic.ttf',v);SER=lambda v:pismo(F+'liberation/LiberationSerif-Bold.ttf',v)
class Arch:
    def __init__(s,m,cisty,rig,W=2048,HT=704,HF=512,XF=640,pf=0):
        s.m=m;s.W,s.HT,s.HF,s.XF=W,HT,HF,XF;s.a=np.asarray(Image.open(L_+cisty+'.webp').convert('RGB')).astype(float);s.l=np.clip(s.a.mean(2,keepdims=True)/240,0,1.03);J=s.J=json.load(open(D+rig+'.json'));s.z0,s.z1=J['z0'],J['z1'];s.L=s.z1-s.z0
        x=(np.arange(W)+.5)/W*s.L;y=np.arange(HT)+.5;th=np.abs(y-HT/2)/(HT/2-4)*np.pi
        if 'osa' in J:o=np.array(J['osa']);yc=np.interp(x+s.z0,o[:,0],o[:,1]);ry=J['ry'];yr=float(np.median(yc))
        else:yc=np.full(W,(J['hrbet']+J['bricho'])/2);ry=(J['hrbet']-J['bricho'])/2;yr=yc[0]
        s.R=ry;s.yr=yr;s.S=np.tile(x,(HT,1));s.V=np.cos(np.minimum(th,np.pi))[:,None]*ry+(yc-yr)[None]
        y0,y1,a,b=J['fin'];i=(np.arange(XF)+.5-4)/(XF-8);j=(np.arange(HF)+.5-4)/(HF-8);s.FS=np.tile(a+(b-a)*i-s.z0,(HF,1));s.FV=np.tile((y1-(y1-y0)*j-yr)[:,None],(1,XF));s.fin=(a-s.z0,b-s.z0,y0-yr,y1-yr);s.e=None
    def vrstva(s,f,kde='tk',k=1.):                # f(s,v,bok) -> (maska 0..1, barva); násobí se, takže dveře a okna zůstávají
        def dej(y,x,S,V,b):
            o=s.a[y,x];l=s.l[y,x]
            m,c=f(S,V,b)
            if m is None:return
            m=np.clip(m,0,1)[...,None]*k;c=np.asarray(c,float);o[:]=o*(1-m)+np.clip(c*l,0,255)*m
        if 't' in kde:
            h=s.HT//2;dej(slice(0,h),slice(None),s.S[:h],s.V[:h],-1);dej(slice(h,s.HT),slice(None),s.S[h:],s.V[h:],1)
        if 'k' in kde:
            for b,x in((-1,0),(1,s.XF)):dej(slice(s.HT,s.HT+s.HF),slice(x,x+s.XF),s.FS,s.FV,b)
    def vse(s,c,kde='tk'):s.vrstva(lambda S,V,b:(np.ones_like(S),hx(c)),kde)
    def winglet(s,c):                              # konce křídel (jen A320 a 737)
        q=s.a[704:1216,1280:2048];l=np.clip(q.mean(2,keepdims=True)/215,.25,1.05);q[:]=np.clip(hx(c)*l,0,255)
    def motory7(s,c):
        o=s.a[1216:1600];o[:]=np.clip(hx(c)*np.clip(s.l[1216:1600],0,1),0,255)
    def text(s,casti,od,vyska,v,font,obr=0,sirka=None,bok=(0,1)):  # [(text, barva)], začátek od špičky v m, výška velkého H v m, v střed nad osou v m (po povrchu)
        f=font(300);bb=f.getbbox('H');cap=bb[3]-bb[1];w=int(sum(f.getlength(t) for t,_ in casti))+80;im=Image.new('RGBA',(w,620),(255,255,255,0));x=40
        for t,c in casti:
            l=Image.new('L',im.size);ImageDraw.Draw(l).text((x,120),t,font=f,fill=255,stroke_width=obr);im.paste(Image.new('RGBA',im.size,tuple(int(q) for q in hx(c))+(255,)),(0,0),l);x+=f.getlength(t)
        b=im.getbbox();stred=120+(bb[1]+bb[3])/2;k=vyska/cap;px=s.W/s.L;py=(s.HT/2-4)/np.pi/s.R;bw=(b[2]-b[0])*k
        if sirka:kx=sirka/(b[2]-b[0])
        else:kx=k
        n=im.crop(b).resize((max(1,round((b[2]-b[0])*kx*px)),max(1,round((b[3]-b[1])*k*py))),Image.LANCZOS);th=np.arccos(np.clip(v/s.R,-1,1));yy=s.HT/2-th*(s.HT/2-4)/np.pi            # levý bok: y středu
        dy=((b[1]+b[3])/2-stred)*k*py;x0=round(od*px)
        for i,q,c in((0,n.transpose(Image.FLIP_TOP_BOTTOM),yy-dy),(1,n.transpose(Image.FLIP_LEFT_RIGHT),s.HT-yy+dy)):
            if i not in bok:continue
            a=np.asarray(q).astype(float);y0=round(c-a.shape[0]/2);o=s.a[y0:y0+a.shape[0],x0:x0+a.shape[1]];al=a[...,3:]/255;l=np.clip(s.l[y0:y0+a.shape[0],x0:x0+a.shape[1]]*1.05,0,1);o[:]=o*(1-al)+a[...,:3]*l*al
        return od+(b[2]-b[0])*kx
    def zdroj(s,z,obd,dx=0.,jen=None):         # obdélníky z archu 737 v pixelech (oba boky zvlášť), posun v metrech
        px=s.W/s.L;p7=2048/38.08
        for x0,y0,x1,y1 in obd:
            q=z[y0:y1,x0:x1].astype(float);bg=np.percentile(q.reshape(-1,3),92,0);q=np.clip(q/np.maximum(bg,1),0,1)
            if jen:q[~jen(q)]=1
            X=round((x0/p7+dx)*px);w=round((x1-x0)/p7*px);q=np.asarray(Image.fromarray((q*255).astype(np.uint8)).resize((w,y1-y0),Image.LANCZOS)).astype(float)/255;o=s.a[y0:y1,X:X+w];o*=q[:,:o.shape[1]]
    def kyl7(s,z):                                 # kýl z archu 737
        q=Image.fromarray(z.astype(np.uint8))
        for x in(0,640):s.a[s.HT:s.HT+512,x:x+640]=np.asarray(q.crop((x+150,704,x+632,1216)).resize((640,512),Image.LANCZOS))
    def uloz(s,n,reg,q=90):Image.fromarray(np.clip(s.a,0,255).astype(np.uint8)).save(L_+n+'.webp',quality=q,method=6);return [reg[0],reg[1],reg[2]]+([s.e] if s.e else [])
mek=lambda d,w=.03:np.clip(np.nan_to_num(d,nan=-9.)/w+.5,0,1);moc=lambda x,p:np.clip(x,0,None)**p             # měkká hrana 3 cm
A320=lambda:Arch('a320','a320-cisty','a320-leap');B738=lambda:Arch('b738','b738-cisty','b738-cfm')
z7=lambda a:np.asarray(Image.open(L_+f'b738-{a}.webp').convert('RGB')).copy()
RA=([1441,146,1514,173],[1441,530,1515,557]);RB=([1290,232,1372,250],[1290,454,1372,472]);SEDA='#2b2d31'
N={}
def nater(k):
    def d(f):N[k]=f;return f
    return d
# ---- přenesené z 737
@nater('a320-THY')
def _():
    s=A320();z=z7('THY');s.zdroj(z,[(365,222,1005,300),(365,400,1005,480),(1010,150,1500,318),(1010,380,1395,548)],dx=0.);s.kyl7(z);s.winglet('#c8102e');return s,RA+('#1a1a1a',)
@nater('a320-PGT')
def _():s=A320();z=z7('PGT');s.zdroj(z,[(345,118,1015,292),(345,408,1015,584)],jen=lambda q:q[...,0]>q[...,2]-.02);s.kyl7(z);s.winglet('#fdb813');return s,RA+(SEDA,)
@nater('a320-TRA')
def _():
    s=A320();s.text([('transavia','#00c864')],7.3,1.62,.38,MON(600),sirka=16.6);s.kyl7(z7('TRA'));return s,RA+('#043884',)
@nater('a320-MSR')
def _():s=A320();z=z7('MSR');s.zdroj(z,[(325,48,690,290),(325,420,690,668)],jen=lambda q:q[...,2]>=q[...,0]-.02);s.text([('EGYPTAIR','#00265d')],16.2,.62,1.42,SANI,obr=4,sirka=7.4);s.kyl7(z);return s,RA+('#00265d',)
@nater('a320-EXS')
def _():
    s=A320();s.vse('#a9adb2','t');z=z7('EXS').astype(float);T=z[:704]
    for x0,y0,x1,y1 in((190,70,710,300),(200,390,715,625),(870,222,1420,305),(870,408,1420,478)):
        q=T[y0:y1,x0:x1];r=np.clip((q[...,0]-q[...,1:].max(2)-30)/50,0,1);b=np.clip((q.min(2)-np.median(q.min(2))-38)/24,0,1)*(r<.1);o=s.a[y0:y1,x0+10:x1+10];o[:]=o*(1-r[...,None])+np.array([206,18,24.])*r[...,None];o[:]=o*(1-b[...,None])+236*b[...,None]
    s.kyl7(z);s.winglet('#d0141b');s.e='#d0141b';return s,RA+('#101010',)
@nater('a320-KLM')
def _():
    s=A320();Rr=s.R
    def f(S,V,b):
        h=-.28*Rr-.55*np.clip(1-S/4.2,0,1)**2*Rr+np.clip((S-27)/9,0,1)**1.8*1.75*Rr;return mek(V-h),hx('#0f9fdc')
    def g(S,V,b):
        h=-.28*Rr-.55*np.clip(1-S/4.2,0,1)**2*Rr+np.clip((S-27)/9,0,1)**1.8*1.75*Rr;return mek(V-h+.20)*mek(h-V),hx('#0b1560')
    s.vrstva(f,'t');s.vrstva(g,'t');z=z7('KLM').astype(float)
    for x0,y0,x1,y1 in((330,212,700,292),(330,392,700,476)):
        q=z[y0:y1,x0:x1];b=np.clip((q.min(2)-95)/90,0,1)[...,None];o=s.a[y0:y1,x0+20:x1+20];o[:]=o*(1-b)+248*b
    s.kyl7(z);return s,RA+('#ffffff',)
# ---- A320 a 737, vlastní kresba podle fotek
@nater('a320-SEH')
def _():
    s=A320();a,b,y0,y1=s.fin;M,P,Vv='#1f2a8c','#e5346c','#8e3a9d'
    def f(S,V,bk):                                # svislé pruhy na kýlu a zádi, každý jinak dlouhý
        per=.92;u=S/per+.1;i=np.floor(u);x=u-i;dl=np.array([.1,.9,.35,.7,.0,.55,.25,.8,.45,.6])[(i.astype(int))%10];spod=-1.9+2.2*dl+np.clip(30.4-S,0,9)*.9;hor=y1+.3;m=mek((.27-abs(x-.5))*per)*mek(V-spod)*(S>27.2)
        t=np.clip((V+1.)/(y1+1.),0,1)[...,None];c=np.where(t<.45,hx(P)+(hx(Vv)-hx(P))*t/.45,hx(Vv)+(hx(M)-hx(Vv))*(t-.45)/.55);return m,c
    s.vrstva(f);x=s.text([('SKY',M)],6.3,1.25,1.15,MON(800));s.text([('express',Vv)],6.35,.62,.02,MON(500),sirka=3.6);s.e=M;s.winglet(P);return s,RA+(SEDA,)
@nater('a320-TKJ')
def _():
    s=A320();B='#1f9be8'
    s.vrstva(lambda S,V,b:(mek((S-31.4)-(-V)*.95),hx(B)),'t');s.vse(B,'k');s.vrstva(lambda S,V,b:(mek(V-s.fin[3]+1.0),hx('#4db4f2')),'k')
    s.text([('A',B),('Jet','#14215c')],6.6,1.55,.75,MON(700));s.winglet(B);return s,([1290,146,1363,173],[1290,530,1364,557],SEDA)
@nater('a320-ABY')
def _():
    s=A320();C='#e0323c';a,b,y0,y1=s.fin
    def f(S,V,bk):                                # oblouk od špičky kýlu na záď
        t=np.clip((V+1.9)/(y1+1.9),0,None);l=28.2+1.9*t+6.4*t**2.2;r=32.3+.6*np.sin(t*3.0)+3.6*t**3.2;return mek(S-l)*mek(r-S),hx(C)
    s.vrstva(f);s.vrstva(lambda S,V,b:(mek(V-y1+.5),hx(C)),'k');s.text([('AirArabia',C)],6.6,.92,.72,MON(700));s.winglet(C);return s,RA+('#6a6d71',)
@nater('a320-EAF')
def _():
    s=A320();O='#f58220';s.vse(O,'k');s.vrstva(lambda S,V,b:(mek((S-30.6)-np.clip(1.4-V,0,9)*.9),hx(O)),'t');s.vrstva(lambda S,V,b:(mek(.16-abs((V-.3)-(S-31.5)*.95))*.9,np.full(3,250.)),'k');s.text([('ELECTRA',O)],6.8,.60,1.42,ROB(700));s.e=O;s.winglet(O);return s,RA+(SEDA,)
@nater('a320-ISR')
def _():
    s=A320();M,Sv='#1c2f86','#2f8fdc'
    s.vrstva(lambda S,V,b:(mek((S-26.6)-.35*moc(V+1.9,1.25)),hx(Sv)),'t');s.vrstva(lambda S,V,b:(mek((S-28.1)-.35*moc(V+1.9,1.25)),hx(M)),'t');s.vse(M,'k');s.text([('ISRAIR',M)],6.7,.60,1.42,SANI,obr=3);s.e=M;s.winglet(M);return s,([1290,146,1363,173],[1290,530,1364,557],SEDA)
def tus(s,ra):
    O='#ef7d1a';a,b,y0,y1=s.fin
    def f(S,V,bk):                                # dlouhá vlna podél trupu, vzadu stoupá
        u=S/s.L;h=.55-1.7*np.sin(np.clip((u-.14)/.62,0,1)*np.pi)**1.5*.9+np.clip((u-.72)/.28,0,1)**1.6*2.4;w=.05+.12*np.sin(np.clip((u-.12)/.8,0,1)*np.pi);return mek(w-abs(V-h))*(u>.13),hx(O)
    s.vrstva(f,'t');h=y1-y0
    s.vrstva(lambda S,V,bk:(mek((V-(y0+.30*h))*1.)*mek((b-1.1-S)+(V-y0)*.0)*mek((V-(y0+.30*h))-(b-1.0-S)*.62+.9*0)*mek((y0+.30*h)+.62*h*np.clip((S-(a+.38*(b-a)))/(b-a)/.5,0,1)-V+.0),hx(O)),'k')
    s.text([('TUS AIR','#2a3f8f')],6.6,.62,1.42*s.R/2.07,SAN);return s,ra+(SEDA,)
nater('a320-CYF')(lambda:tus(A320(),RA));nater('b738-CYF')(lambda:tus(B738(),RB))
@nater('b738-HLJ')
def _():
    s=B738();M='#1e2a86'
    s.vrstva(lambda S,V,b:(mek(-.42-1.0*np.clip(1-S/5.5,0,1)+np.clip((S-25)/9,0,1)**2*2.3-V),hx(M)),'t');s.winglet(M);s.motory7(M);return s,RB+(SEDA,)
@nater('a320-HLJ')
def _():return A320(),RA+(SEDA,)
@nater('a320-AIZ')
def _():
    s=A320();C='#9c1c2c';a,b,y0,y1=s.fin;PR=[('#9c1c2c',0,.95),('#f4b223',1.02,.16),('#e2552c',1.30,.32),('#57b9c9',1.74,.10),('#f4b223',1.96,.12),('#c42a33',2.22,.20)]
    s.vse(C,'k')
    for c,o,w in PR:                              # proužky klesají ze zádi dopředu a tenčí se
        s.vrstva(lambda S,V,bk,c=c,o=o,w=w:(mek((1.75-o-moc(33.5-S,1.35)*.030)-V)*mek(V-(1.75-o-moc(33.5-S,1.35)*.030-w*np.clip((S-19.7)/10,0,1)))*(S>19.7),hx(c)),'t')
    s.vrstva(lambda S,V,b_:(mek(S-33.2-(1.9-V)*.25),hx(C)),'t')
    s.text([('a','#3aa655'),('r','#1f5fae'),('k','#1f5fae'),('i','#d2232a'),('a','#1f5fae')],6.4,1.25,.35,POP);return s,([1441,120,1514,147],[1441,556,1515,583],'#ffffff')
@nater('a320-MSC')
def _():
    s=A320();P,O='#5b2a86','#f26a21';rng=np.random.default_rng(3);T=rng.integers(0,4,(64,64));B=np.array([hx(P),hx(O),hx('#f9a51a'),hx('#c8326b')])
    s.vse(P,'k')
    def f(S,V,b):                                 # kosočtvercová mozaika na zádi
        u=(S+V)/.78;w=(S-V)/.78;c=B[T[np.floor(u).astype(int)%64,np.floor(w).astype(int)%64]];k=.5+.5*mek(.46-np.maximum(abs(u%1-.5),abs(w%1-.5)),.05);return mek((S-27.6)-np.clip(V+1.9,0,4)*.55),c*k[...,None]+255*(1-k[...,None])*.0+c*0
    s.vrstva(f,'t');s.text([('AIR',P),(' CAIRO',O)],6.5,1.0,.78,MON(900));s.e=P;s.winglet(P);return s,([1290,146,1363,173],[1290,530,1364,557],SEDA)
@nater('a320-KMM')
def _():
    s=A320();C='#d31f2b';a,b,y0,y1=s.fin;s.vse(C,'k');s.vrstva(lambda S,V,bk:(mek((S-29.4)-.55*np.clip(1.9-V,0,4)*1.0+.4*(V+1.9)*0),hx(C)),'t')
    cx,cy=a+.66*(b-a),y0+.50*(y1-y0);r=1.45
    def kr(S,V,bk):                               # osmihrotý maltézský kříž: čtyři ramena s vykrojeným koncem
        x,y=S-cx,V-cy;m=np.zeros_like(S)
        for p,q in((x,y),(y,x)):d=abs(p);m=np.maximum(m,mek(d*.42+.03-abs(q))*mek(r-.26*(1-abs(q)/np.maximum(d*.42+.03,.01))*(d/r)*1.6-d))
        return m,np.full(3,250.)
    s.vrstva(kr,'k');s.text([('KM Malta Airlines',C)],6.6,.56,1.42,MON(700));s.e=C;s.winglet(C);return s,([1290,146,1363,173],[1290,530,1364,557],SEDA)
@nater('a320-JZR')
def _():
    s=A320();M,Sv='#1457b8','#1ba4e6';a,b,y0,y1=s.fin
    s.vrstva(lambda S,V,bk:(mek((S-27.4)-.62*(1.9-V)*.0-.75*(V+1.9)),hx(Sv)),'t');s.vrstva(lambda S,V,bk:(mek((S-31.2)-.55*(1.9-V)),hx(M)),'t');s.vse(M,'k')
    s.vrstva(lambda S,V,bk:(mek((V-y0)-.9*(b-S)+.4)*mek(y0+.62*(y1-y0)+.5*(b-S)*.6-V),hx(Sv)),'k')
    s.text([('Jazeera',M)],6.5,1.25,.62,POP);s.e=M;s.winglet(Sv);return s,([1180,146,1253,173],[1180,530,1254,557],SEDA)
@nater('a320-VOE')
def _():
    s=A320();C='#d5232f';a,b,y0,y1=s.fin
    def f(S,V,bk):
        u=np.floor((S*.96+V*.28)/.92);w=np.floor((V*.96-S*.28)/.92);return ((u+w)%2==0)*1.,hx(C)
    s.vrstva(f,'k');rng=np.random.default_rng(5);T=rng.random((64,64));B=np.array([hx(C),hx('#eec56b'),hx('#e88a7d'),hx('#a9a25a')])
    def g(S,V,bk):                                # šachovnice se dopředu rozpadá
        u=np.floor((S*.96+V*.28)/.62).astype(int);w=np.floor((V*.96-S*.28)/.62).astype(int);t=T[u%64,w%64];return (t<np.clip((S-26.8)/9.5,0,.55)*(S>26.8)).astype(float),B[(u*7+w*3)%4]
    s.vrstva(g,'t');s.text([('VOLOTEA','#2b2b2b')],6.6,.78,1.30,MONI(800));return s,([1180,146,1253,173],[1180,530,1254,557],'#2b2b2b')
@nater('a320-AHY')
def _():
    s=A320();M,Sv='#14257f','#6ccaf0';h=lambda S:-.75-.9*np.clip(1-S/6,0,1)+1.15*np.clip((S-8)/16,0,1)**1.5+np.clip((S-26)/9,0,1)**2*-.4
    s.vrstva(lambda S,V,b:(mek(V-h(S)),hx(M)),'t');s.vrstva(lambda S,V,b:(mek(V-h(S)+.30*np.clip(S/14,.15,1))*mek(h(S)-.07-V),hx(Sv)),'t');a,b,y0,y1=s.fin;s.vse(M,'k')
    def f(S,V,bk):                                # paprsky od paty kýlu
        an=np.arctan2(V-(y0-1.2),S-(a-1.5));k=an/.085;return mek((.20-abs(k%1-.5)),.08)*(an>.05)*(an<1.25)*np.clip((S-a)/2.5,0,1),hx(Sv)
    s.vrstva(f,'k');s.text([('AZERBAIJAN','#ffffff')],6.6,.60,1.42,SER);s.e=M;s.winglet(M);return s,RA+('#ffffff',)
@nater('a320-LZB')
def _():
    s=A320();Z,C='#12854a','#d3242c';a,b,y0,y1=s.fin;q=lambda S,V:(V-y0)-(S-a)*.60
    s.vrstva(lambda S,V,bk:(mek(q(S,V)+1.55)*mek(.15-q(S,V)),hx(Z)),'k');s.vrstva(lambda S,V,bk:(mek(q(S,V)+2.75)*mek(-1.62-q(S,V)),hx(C)),'k');s.text([('BULGARIA AIR',Z)],6.7,.58,1.42,SER);return s,RA+(SEDA,)
@nater('a320-BEL')
def _():
    s=A320();M,C='#1d2b57','#e4202c';a,b,y0,y1=s.fin;rng=np.random.default_rng(11)
    def t(S,V,bk):                                # kýl: řady červených puntíků, dolů větší
        p=1.22;yy=(V-y0-.15)/p;j=np.floor(yy);xx=(S-.36*V)/p+.5*(j%2);r=(.385-.025*j)*p;d=np.hypot((xx%1-.5)*p,(yy%1-.5)*p);return mek(r-d)*(j>=0),hx(C)
    s.vrstva(t,'k');tc=[(3.9,-.9,.36,'#8f98ad'),(4.9,-.2,.22,'#c3c8d3'),(5.4,-1.2,.30,M),(15.2,-.95,.30,'#9fa7ba'),(16.6,-.6,.20,'#c3c8d3'),(22.2,-.9,.30,M),(26.5,-.65,.32,'#7c87a3'),(27.9,-.2,.26,'#a8b0c2'),(28.6,-.95,.24,M),(29.6,.35,.30,'#e78a8f'),(30.6,-.35,.24,'#b9c0cf'),(31.4,.75,.34,C),(32.5,.1,.28,'#ef9ba0')]
    s.vrstva(lambda S,V,bk:(sum(mek(r-np.hypot(S-x,(np.arcsin(np.clip(V/s.R,-1,1))*s.R-y))) for x,y,r,c in tc).clip(0,1),sum(mek(r-np.hypot(S-x,(np.arcsin(np.clip(V/s.R,-1,1))*s.R-y)))[...,None]*hx(c) for x,y,r,c in tc)),'t')
    s.text([('brussels',M)],6.5,1.12,.72,MON(600));s.text([('AIRLINES',M)],9.9,.34,-.38,MON(500));return s,([1290,120,1363,147],[1290,556,1364,583],SEDA)
@nater('a320-EWG')
def _():
    s=A320();V_,M='#8e0f4f','#3fb4e5';a,b,y0,y1=s.fin;q=lambda S,V:V-(S-31.)*.62
    def f(S,V,bk):return mek(q(S,V)-4.15+.03*(S-34)**2)*(V>y0+1),hx(M)
    s.vrstva(f,'k');s.vrstva(lambda S,V,bk:(mek(2.9-.05*(S-34)**2-q(S,V)),hx(V_)),'k')
    s.vrstva(lambda S,V,bk:(mek((S-26.2)-(V+1.9)*1.35)*mek((V+1.9)-.62*(S-27.9)+.55),hx(M)),'t');s.vrstva(lambda S,V,bk:(mek((S-29.4)-(V+1.9)*.75),hx(V_)),'t');s.text([('Eurowings',V_)],6.6,.64,1.40,MON(700));return s,([1180,146,1253,173],[1180,530,1254,557],SEDA)
# ---- 737
@nater('b738-VSV')
def _():
    s=B738();M,Sv='#1d56b5','#7cc4ec';a,b,y0,y1=s.fin
    h=lambda S:-.45-.5*np.clip(1-S/8,0,1)-.25*np.sin(S/38*np.pi);s.vrstva(lambda S,V,bk:(mek(.10-abs(V-h(S))),hx(M)),'t');s.vrstva(lambda S,V,bk:(mek(.05-abs(V-h(S)+.24)),hx(Sv)),'t')
    s.vrstva(lambda S,V,bk:(mek((S-29.5)-(1.9-V)*.0-(V+1.9)*1.15),hx(M)),'t');s.vse(M,'k');cx,cy=35.0,y0+.40*(y1-y0)
    for r,w in((1.9,.34),(1.05,.26)):s.vrstva(lambda S,V,bk,r=r,w=w:(mek(w-abs(np.hypot((S-cx-.42*(V-cy))*1.25,V-cy)-r)),hx(Sv) if r>1.5 else np.full(3,250.)),'k')
    s.vrstva(lambda S,V,bk:(mek(V-y1+1.15),np.full(3,246.)),'k');s.text([('SCAT',M)],6.4,1.05,.72,SER,obr=4,sirka=6.2);return s,RB+(SEDA,)
@nater('b738-BBG')
def _():
    s=B738();M='#2b4fa8';a,b,y0,y1=s.fin;s.vse(M,'k');s.text([('blue',M),('bird','#1d2f6f')],6.4,.95,.78,MONI(700));return s,RB+(SEDA,)
@nater('b738-ICE')
def _():
    s=B738();M,T='#0c2c84','#5fd3b5';a,b,y0,y1=s.fin;s.vse(M,'k');s.vrstva(lambda S,V,bk:(mek((V-y0)-1.22*(S-(a+.50*(b-a)))+.3)*mek(1.25*(S-(a+.44*(b-a)))-(V-y0)+3.1),hx(T)),'k');s.vrstva(lambda S,V,bk:(mek((S-33.2)-(1.9-V)*.3),hx(M)),'t');s.text([('ICELANDAIR',M)],6.3,1.15,.70,SANI,obr=6,sirka=9.2);s.motory7(M);s.winglet(M);return s,RB+(SEDA,)
@nater('a320-MBU')
def _():                                            # Marabu (létá pro Condor, ES-MBF a ES-MBB): celý bílý, přes okna velký tmavě zelený nápis; vlnka na kýlu a na zádi schválně chybí
    s=A320();s.text([('marabu','#1f4a4b')],6.2,2.3,1.16,POP,sirka=12.2);return s,RA+(SEDA,)
# ---- A220-300 (arch má stejné rozvržení jako A320; čtvrtý údaj je barva konců křídel)
BCS=lambda:Arch('bcs','bcs-300-cisty','bcs-300');RC=([1420,132,1496,160],[1420,544,1496,572])
# kýl A220 z boku: náběžná a odtoková hrana jako přímky (změřeno na mřížce po metru), c je podíl hloubky, u podíl výšky
NH=lambda V:32.0+.847*(V-3.65);OH=lambda V:35.93+.318*(V-3.0)
def tvar(body,n=900,r=7):                           # mnohoúhelník v (c,u) se zaoblenými rohy -> funkce (c,u) -> 0..1
    from PIL import ImageFilter
    q=lambda c,u:((c+.25)/1.5*n,(1.15-u)/1.3*n);im=Image.new('L',(n,n));ImageDraw.Draw(im).polygon([q(c,u) for c,u in body],fill=255)
    a=np.clip((np.asarray(im.filter(ImageFilter.GaussianBlur(r))).astype(float)/255-.5)*r*.9+.5,0,1)
    def f(c,u):x,y=q(c,u);return a[np.clip(y,0,n-1).astype(int),np.clip(x,0,n-1).astype(int)]
    return f
@nater('bcs-300-AFR')
def _():                                            # podle F-HZUS: bílý kýl, tři modré pruhy a červený souběžně s náběžnou hranou, nápis vcelku a červená šikmá čárka
    s=BCS();M,C='#0b2265','#e4002b'
    for d0,d1,c in((.45,1.45,M),(1.78,2.08,M),(2.43,2.62,M),(3.15,4.30,C)):s.vrstva(lambda S,V,bk,d0=d0,d1=d1,c=c:(mek(S-NH(V)-d0)*mek(d1-(S-NH(V)))*mek(V-2.2+.5*np.exp(-(S-NH(V)-d0)*5),.04),hx(c)),'k')
    k=s.text([('AIRFRANCE',M)],6.6,.66,1.42,MON(800),sirka=7.4,bok=(0,));s.text([('AIRFRANCE',M)],7.3,.66,1.42,MON(800),sirka=7.4,bok=(1,))   # čárka je za nápisem, na pravém boku tedy směrem k přídi
    s.vrstva(lambda S,V,bk:(mek(.205-abs(V-1.43))*np.where(bk<0,mek(S-k-.14-.6*(V-1.25))*mek(k+.56+.6*(V-1.25)-S),mek(S-6.6+.6*(V-1.6))*mek(7.16-.6*(V-1.6)-S)),hx(C)),'t');s.e=M;return s,RC+('#23262c',)
@nater('bcs-300-CSA')
def _():                                            # podle OK-FYC (létá za Smartwings): červený kýl s bílým zalomeným pásem, tmavomodrý nápis; červený znak u dveří schválně chybí
    s=BCS();C,M='#e2231a','#1b2a63';s.vrstva(lambda S,V,bk:(mek(S-NH(V)+.3+2.2*np.clip(3.0-V,0,1.4))*mek(OH(V)+.25-S)*(V>1.2),hx(C)),'k')
    f=tvar([(.55,1.02),(1.2,1.02),(1.2,.78),(1.0,.77),(.51,.675),(.20,.57),(.19,.505),(.37,.42),(.70,.27),(1.0,.115),(1.2,.10),(1.2,-.02),(1.0,.016),(.526,.226),(.073,.37),(.085,.45),(.11,.645),(.155,.77),(.30,.885)])
    s.vrstva(lambda S,V,bk:(f((S-NH(V))/(OH(V)-NH(V)),(V-2.0)/6.03),np.full(3,250.)),'k')
    s.text([('CZECH AIRLINES',M)],9.2,.68,1.44,MON(800),sirka=7.2);s.e=C;return s,RC+('#23262c',)
if __name__=='__main__':
    sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
    from importlib import import_module
    t=open(R+'/nova/src/natery_ej.js').read();rj=json.loads(re.search(r"'190-cisty':(\[\[.*?\]),'#",t)[1]+']');N['_rej']=(rj[0],rj[1],'#15171f');SI=import_module('malba_si').SI
    def zapis(f,jm,J,co):
        open(f,'w').write('// Vyrobila nova/tools/letadla/malba.py: '+co+'\nexport const '+jm+'='+json.dumps(dict(sorted(J.items())),separators=(',',':'))+'\n')
    def nacti(f,jm):
        t=open(f).read() if os.path.exists(f) else '';m=re.search(jm+r'=(\{.*\})',t);return json.loads(m[1]) if m else {}
    f1,f2=R+'/nova/src/natery_mal.js',R+'/nova/src/natery_mal_si.js';J,K=nacti(f1,'NATMAL'),nacti(f2,'NATMALSI')
    for k in sys.argv[1:] or [*(k for k in N if k[0]!='_'),*SI]:
        if k in N:s,r=N[k]();J[k]=s.uloz(k,r);n=k
        else:
            s,r=SI[k]();n=k if k.startswith('ej-') else 'si-'+k;K[k]=s.uloz(n,r,86)
        print(k,os.path.getsize(L_+n+'.webp')//1024,'kB')
    zapis(f1,'NATMAL',J,'vlastní malované a přenesené nátěry A320 a 737 (imatrikulace vlevo, vpravo, barva, případně barva motorů)');zapis(f2,'NATMALSI',K,'totéž pro širokotrupá letadla (klíč typ-dopravce) a E-Jety (ej-typ-dopravce)')
