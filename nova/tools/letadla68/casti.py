# Společné díly: plášť s archem, okna, gondoly, podvozek, dvířka. Každá funkce přidává trojúhelníky do tvar.Dil.
import math
import numpy as np
from tvar import *
# ---- třídy povrchu na archu detailů: drsnost a kovovost se čtou z malých políček, barvu nese vrchol
TR=dict(lak=(.42,0),kov=(.36,.82),ocel=(.45,.55),guma=(.92,0),mat=(.8,0),tma=(.95,0),hlinik=(.30,.9))
TI={k:i for i,k in enumerate(TR)}
def T(t):return np.array([-1.-TI[t],0.])          # značka místo uv, do archu se přepíše až nakonec
def tuv(P,t):return np.broadcast_to(T(t),np.asarray(P).shape[:-1]+(2,))
class Letadlo(Dil):
    def __init__(s,L,trup):
        super().__init__();s.L=L;s.tr=trup;s.at={};s.J={}
    def dt(s,jm,P,N=None,t='lak',**k):s.sit(jm,P,N,tuv(P,t),**k)
    def val(s,jm,p0,p1,r0,r1=None,t='ocel',n=14,vik=True,**k):
        i=len(s.T['uv']);s.valec(jm,p0,p1,r0,r1,n,vik,**k);s._t(i,t)
    def ro(s,jm,c,o,p,t='ocel',**k):i=len(s.T['uv']);s.rot(jm,c,o,p,**k);s._t(i,t)
    def kv(s,jm,c,r,R=None,t='ocel',**k):i=len(s.T['uv']);s.kvadr(jm,c,r,R,**k);s._t(i,t)
    def des(s,jm,K,tl,n,t='lak',**k):i=len(s.T['uv']);s.deska(jm,K,tl,n,**k);s._t(i,t)
    def _t(s,i,t):
        for u in s.T['uv'][i:]:u[...]=T(t)
    # ---- plášť trupu
    def plast(s,n=84,hus=(),S=None,dv=()):       # dv: dveře [(s, střed výšky, šířka, výška, strana)], každé na vlastní kosti dvere0, dvere1...; otevírá je stav d0, d1...
        L=s.tr.L;S=np.unique(np.concatenate([[0],L*(np.linspace(0,1,24)**2)*.18,np.linspace(.18*L,.72*L,26),L-(L*.28)*(np.linspace(1,0,26)**1.5),np.array(hus)])) if S is None else S;S=S[np.r_[True,np.diff(S)>.004]]
        w=np.linspace(0,1,n+1);D=[]
        for i,(s0,y,a,h,st) in enumerate(dv):
            e=[s0-a/2,s0+a/2];S=np.unique(np.r_[S[(np.abs(S-e[0])>.05)&(np.abs(S-e[1])>.05)],e]);q=sorted(float(s.wF(s.tr.uhelY(s0,v,st))) for v in(y-h/2,y+h/2));w=np.unique(np.r_[w[(np.abs(w-q[0])>.004)&(np.abs(w-q[1])>.004)],q]);D.append((e,q,i,s0,y,a,h,st))
        SS,WW=np.meshgrid(S,w,indexing='ij');F=-2*np.pi*WW;P=s.tr.bod(SS,F);N=s.tr.nor(SS,F);N[0]=[0,0,-1];N[-1]=nrm(N[-2]*.3+np.array([0,0,1.]));uv=np.stack([SS/L,(WW*(HT-8)+4)/H],-1);i0=len(s.T['P']);s.sit('trup',P,N,uv,lak=True,mat='lak')
        if not D:return
        T_={k:v.pop() for k,v in s.T.items()};C=T_['uv'].mean(1);cs=C[:,0]*L;cw=(C[:,1]*H-4)/(HT-8);zb=np.ones(len(cs),bool)
        def dej(m,jm,b):
            for k,v in T_.items():s.T[k].append(v[m] if k not in('b','name') else np.full(int(m.sum()),b) if k=='b' else np.array([jm]*int(m.sum()),dtype=object))
        for e,q,i,s0,y,a,h,st in D:
            m=(cs>e[0])&(cs<e[1])&(cw>q[0])&(cw<q[1]);zb&=~m;R=np.linalg.norm(s.tr.bod(s0,s.tr.uhelY(s0,y,st))[:2]);b=s.kost(f'dvere{i}',[t_(f'd{i}',(-st,0,0),[(0,0),(.35,.42),(1,.46)]),t_(f'd{i}',(0,0,1),[(0,0),(.3,0),(1,a*1.12)])]);dej(m,f'dvere{i}',b)
            # předsíň za dveřmi: podlaha, strop a stěny v teplé tmě
            y0,y1=y-h/2,y+h/2;x=lambda Y:abs(float(s.tr.bod(s0,s.tr.uhelY(s0,Y,st))[0]))-.015;X0=.15;c=(.20,.17,.14);g=lambda A,n,c=c:s.dt('predsin',np.array(A),np.broadcast_to(np.array(n,float),(2,2,3)),t='mat',col=c)
            g([[(st*x(y0),y0,e[0]),(st*x(y0),y0,e[1])],[(st*X0,y0,e[0]),(st*X0,y0,e[1])]],(0,1,0),(.26,.22,.19));g([[(st*x(y1),y1,e[0]),(st*x(y1),y1,e[1])],[(st*X0,y1,e[0]),(st*X0,y1,e[1])]],(0,-1,0))
            for k_,n_ in((0,1),(1,-1)):
                ys=np.linspace(y0,y1,7);s.dt('predsin',np.array([[(st*x(v),v,e[k_]),(st*X0,v,e[k_])] for v in ys]),np.broadcast_to([0,0,float(n_)],(7,2,3)),t='mat',col=c)
            g([[(st*X0,y0,e[0]),(st*X0,y0,e[1])],[(st*X0,y1,e[0]),(st*X0,y1,e[1])]],(st,0,0),(.13,.11,.10))
        dej(zb,'trup',0)
    def wF(s,F):return (-np.asarray(F)/(2*np.pi))%1.
    def okno(s,S0,y,st,tvar,ven=.011,jm='okno',mat='sklo',**k):   # tvar: mnohoúhelník [(ds, nahoru)] kolem středu, v metrech po povrchu
        F0=s.tr.uhelY(S0,y,st);R=float(np.linalg.norm(s.tr.bod(S0,F0)[:2]-np.array([0,s.tr.ym(S0)])));K=np.array(tvar,float);K=np.vstack([K,K[:1]]);f=np.array([0,.55,1.])[:,None,None];Q=K[None]*f
        S=S0+Q[...,0];F=F0+st*Q[...,1]/R;N=s.tr.nor(S,F);P=s.tr.bod(S,F)+N*ven;s.sit(jm,P,N,tuv(P,'lak'),mat=mat,**k)
    def ctver(s,rohy,ven=.012,nn=6,jm='kabina',mat='sklo',zaob=.0,**k):   # zakřivené sklo: čtyři rohy v (s, úhel)
        A,B,C,D=[np.array(q,float) for q in rohy];u=np.linspace(0,1,nn)[:,None,None];v=np.linspace(0,1,nn)[None,:,None];Q=(1-v)*((1-u)*A+u*B)+v*((1-u)*D+u*C);N=s.tr.nor(Q[...,0],Q[...,1]);P=s.tr.bod(Q[...,0],Q[...,1])+N*ven;s.sit(jm,P,N,tuv(P,'lak'),mat=mat,**k)
    # ---- podlouhlé těleso: stanice (s, x, y, rx, ry)
    def telo(s,jm,st,strana=1,n=36,ns=40,w0=0,w1=1,uv=None,t='kov',ob=(1,1),S=None,obr=False,**k):
        st=np.array(st,float);L=st[-1,0]-st[0,0];f=[Hladka(np.stack([st[:,0]-st[0,0],st[:,i]],1),L,ob) for i in range(1,5)];q=np.linspace(0,1,ns) if S is None else (np.array(S)-st[0,0])/L
        if S is None:q=(q+.5-.5*np.cos(np.pi*q))/2
        w=np.linspace(w0,w1,n+1);Q,Wg=np.meshgrid(q*L,w,indexing='ij');F=-2*np.pi*Wg;X,Y,A,B=[g(Q) for g in f];P=np.stack([strana*X+A*np.sin(F),Y-B*np.cos(F),Q+st[0,0]],-1);c=np.stack([strana*X[:,0],Y[:,0],Q[:,0]+st[0,0]],-1)[:,None];N=normaly(P);r=P-c;r[...,2]=0;m=(r*N).sum(-1)
        N=np.where((np.median(m,1)<0)[:,None,None],-N,N)
        if obr:N=-N
        u=tuv(P,t) if uv is None else uv(P,Q/L,Wg);s.sit(jm,P,N,u,**k);return P
    def gon(s,strana,z0,z1):                      # uv gondoly na archu nátěru
        x0=1920+(576 if strana>0 else 0)
        return lambda P,q,w:np.stack([(x0+4+np.clip((P[...,2]-z0)/(z1-z0),0,1)*568)/W,(HT+4+w*(HK-8))/H],-1)
    def kyluv(s,box):                             # box: y0,y1,s0,s1
        y0,y1,a,b=box
        def f(P,st):return np.stack([((P[...,2]-a)/(b-a)*952+4+(960 if st>0 else 0))/W,(HT+4+(y1-P[...,1])/(y1-y0)*(HK-8))/H],-1)
        return f
    # ---- celé křídlo: pevné části, klapky, křidélka. kl: [(x0,x1,u,výjezd,úhly)], kr: (x0,x1,u) nebo None; zbytek rozpětí je pevný
    def kridla(s,KR,X0,X1,uv,kl,kr,jm='kridlo',prop='f',vych=20,smer=(0,-.2,1.)):
        for z in(-1,1):
            K=Kridlo.__new__(Kridlo);K.__dict__.update(KR.__dict__);K.st=z;n='L' if z<0 else 'R';x=X0;dily=sorted([(a,b,u,'k',i) for i,(a,b,u,*_) in enumerate(kl)]+([(kr[0],kr[1],kr[2],'a',0)] if kr else []))
            for a,b,u,t,i in dily:
                if a-x>.02:K.kus(s,jm,x,a,0,1,uv=uv)
                K.kus(s,jm,a,b,0,u,uv=uv);x=b;e=.03
                if t=='k':_,_,_,vy,uh=kl[i];c,o=K.osa(a+e,b-e,u+.01,-.9);bb=s.kost(f'klapka{i+1}{n}',[t_('f',nrm(np.array(smer,float)),[(0,0),(.35,vy*.65),(1,vy)]),r_('f',c,o*z,[(0,0),(.35,uh*.3),(1,uh)])]);K.kus(s,'klapka'+n,a+e,b-e,u-.008,1,uv=uv,nos=True,b=bb)
                else:c,o=K.osa(a+e,b-e,u+.01,0);bb=s.kost(('kridelko' if jm=='kridlo' else 'vyskovka')+n,[r_('a'+n.lower() if jm=='kridlo' else 'e',c,o*z,[(-1,vych),(0,0),(1,-vych)])]);K.kus(s,'kormidlo'+n,a+e,b-e,u+.005,1,uv=uv,nos=True,b=bb)
            if X1-x>.02:K.kus(s,jm,x,X1,0,1,uv=uv)
    def smerovka(s,KY,kuv,y0,y1,y2,y3,u,vych=24):   # kýl y0..y3, směrovka y1..y2 od hloubky u
        k=dict(uv=kuv,lak=True,mat='lak')
        if y1>y0:KY.kus(s,'kyl',y0,y1,0,1,**k)
        KY.kus(s,'kyl',y1,y2,0,u,**k)
        if y3>y2:KY.kus(s,'kyl',y2,y3,0,1,**k)
        c,o=KY.osa(y1+.03,y2-.03,u+.01,0);KY.kus(s,'smerovka',y1+.03,y2-.03,u+.005,1,nos=True,b=s.kost('smerovka',[r_('r',c,o,[(-1,-vych),(0,0),(1,vych)])]),**k)
    def hreben(s,K,x,u0,u1,h,z,pod=0.,col=(.72,.73,.75),t='kov',tl=.018):   # plůtek na křídle; pod: kolik obepíná spodek od náběžky
        K=Kridlo.__new__(Kridlo) if False else K;g=K.g(x);c=g[1]-g[0];u=np.linspace(0,1,22);ho=u0+(u1-u0)*u;v=h*np.minimum(1,np.minimum((u+.02)/.10,(1.02-u)/.22)).clip(0,1);A=K.bod(x,ho,1);B=A+np.stack([0*v,v,-0*v],1)
        if pod:
            q=np.linspace(pod,0,8);a=K.bod(x,q,-1);w=h*np.linspace(.35,1,8);b=a+np.stack([0*w,-w*q/max(pod,1e-6),-w*(1-q/max(pod,1e-6))],1);f=np.linspace(0,np.pi/2,6)[1:];A=np.vstack([a,np.repeat(A[:1],5,0),A]);v[:]=h*np.minimum(1,(1.02-u)/.22).clip(0,1);B=np.vstack([b,np.stack([A[8]+h*np.array([0,math.sin(i),-math.cos(i)]) for i in f]),A[13:]+np.stack([0*v,v,0*v],1)])
        P=np.stack([A,B],1);P[...,0]=abs(P[...,0])*z
        for o in(-1,1):s.dt('hreben',P+[o*tl/2,0,0],np.broadcast_to([float(o),0,0],P.shape),t=t,col=col)
    def motor(s,jm,x,y,r,s0,hl,n,zh=12.,lop=18,col=(.30,.31,.33),kuz=(.45,.46,.48),kl=.45):  # vnitřek vstupu: lopatky, kužel, točivý kotouč; s0 poloha lopatek
        C=np.array([x,y,0]);s.ro('vstup',C,[0,0,1],[(s0,r),(s0+.7,r)],t='tma',n=28,col=(.05,.05,.055));s.ro('kuzel',C,[0,0,1],[(s0-kl,0),(s0-kl+.02,.05),(s0-kl*.6,hl*.62),(s0+.08,hl)],t='ocel',n=20,b=s.kost('kuzel'+jm,[toc('n',(x,y,s0),(0,0,-1))]),col=kuz)
        bv=s.kost('vetrak'+jm,[toc('n',(x,y,s0),(0,0,-1))])
        for i in range(lop):w=i*2*np.pi/lop;e=np.array([math.cos(w),math.sin(w),0]);f=np.array([-math.sin(w),math.cos(w),0]);P=np.array([[C+e*q-f*r*.075+[0,0,s0+.02],C+e*q+f*r*.09+[0,0,s0+.12]] for q in(hl*.9,r*.99)]);s.dt('lopatky',P,None,t='ocel',mat='vetrak',b=bv,col=col)
        s.ro('kotouc',C,[0,0,1],[(s0,hl*.95),(s0,r*.995)],t='mat',n=36,mat='vir',b=s.kost('vir'+jm,[toc('n',(x,y,s0),(0,0,-1)),t_('vir',(0,0,1),[(0,0),(1,0)])]));s.ro('jadro',C,[0,0,1],[(s0+.45,0),(s0+.45,r)],t='tma',n=22,col=(.02,.02,.022))
    def vrtule(s,jm,x,y,sp,R,rs=.36,lop=4,kl=.9,barva=(.10,.10,.105),spin=(.82,.83,.83),konce=(.78,.60,.12)):   # listy s náběhem a žlutými konci, kužel, kotouč v plných otáčkách
        C=np.array([x,y,sp]);bv=s.kost('vetrak'+jm,[toc('n',C,(0,0,-1))]);bk=s.kost('kuzel'+jm,[toc('n',C,(0,0,-1))]);s.ro('spinner',C,[0,0,1],[(-kl,0),(-kl*.985,rs*.16),(-kl*.9,rs*.38),(-kl*.65,rs*.68),(-kl*.3,rs*.90),(0,rs),(.28,rs)],t='lak',n=26,b=bk,col=spin)
        for i in range(lop):
            w=i*2*np.pi/lop+.35;e=np.array([math.cos(w),math.sin(w),0]);f=np.array([-math.sin(w),math.cos(w),0]);z=np.array([0,0,1.]);q=np.linspace(rs*.8,R,13);c=np.interp(q/R,[.1,.25,.45,.75,.95,1],[.16,.30,.40,.38,.30,.20])*R/2.25;tl=np.interp(q/R,[.1,.3,1],[.11,.045,.012]);a=np.interp(q/R,[.15,.5,1],[62,42,24])*deg
            for h in(-1,1):
                u=np.linspace(-.5,.5,6);P=C+q[:,None,None]*e+(u[None,:]*c[:,None]*np.cos(a)[:,None])[...,None]*f+(u[None,:]*c[:,None]*np.sin(a)[:,None]+h*tl[:,None]*(1-4*u[None,:]**2)*.5)[...,None]*z;n=np.broadcast_to((h*(z*np.cos(a)[:,None]-f*np.sin(a)[:,None]))[:,None],P.shape)
                k=11;s.dt('listy',P[:k+1],n[:k+1],t='lak',b=bv,col=barva);s.dt('listy',P[k:],n[k:],t='lak',b=bv,col=konce)
        an=np.linspace(0,2*np.pi,49);e=lambda r,w:np.stack([C[0]+r*np.cos(w),C[1]+r*np.sin(w),C[2]+0*w],-1);P=np.stack([e(rs*.9,an),e(R,an)]);s.sit('kotouc',P,np.broadcast_to([0,0,-1.],P.shape),tuv(P,'lak'),mat='vrtule',b=s.kost('vir'+jm,[toc('n',C,(0,0,-1)),t_('vir',(0,0,1),[(0,0),(1,0)])]))
    def vytok(s,x,y,r,s1,hl=.5,**k):              # výtoková tryska zevnitř
        C=np.array([x,y,0]);s.ro('vytok',C,[0,0,1],[(s1,r),(s1+.02,r*.955),(s1-.25,r*.90),(s1-1.0,r*.85)],t='ocel',n=32,col=(.28,.26,.25));s.ro('vytok',C,[0,0,1],[(s1-1.0,r*.85),(s1-1.0,r*hl),(s1-1.0,r*hl),(s1-.15,.02),(s1-.14,0)],t='ocel',n=26,col=(.16,.15,.15))
    def nosnik(s,z,x,rezy,t='kov',col=(.73,.74,.76),**k):   # svislý závěs motoru pod křídlem: řezy (výška, náběžka, odtokovka, tloušťka/hloubka)
        K=Kridlo([(y,a,b,0,tt) for y,a,b,tt in rezy],0.,svisle=True,zaklad=(z*x,0));K.kus(s,'nosnik',rezy[0][0],rezy[-1][0],0,1,uv=lambda X,U,z_,P:tuv(P,t),col=col,**k)
    # ---- kola
    def kolo(s,jm,c,r,w,b,col=(.47,.52,.47),naboj=.56):
        c=np.array(c,float);e=w/2;R=r
        s.ro(jm,c,[1,0,0],[(-e*.62,R*.70),(-e*.95,R*.80),(-e,R*.88),(-e*.86,R*.955),(-e*.55,R*.99),(-e*.1,R),(e*.1,R),(e*.55,R*.99),(e*.86,R*.955),(e,R*.88),(e*.95,R*.80),(e*.62,R*.70)],t='guma',n=30,mat='guma',b=b,col=(.055,.055,.06))
        for z in(-1,1):s.ro(jm,c,[1,0,0],[(z*e*.62,R*.72),(z*e*.60,R*naboj),(z*e*.60,R*naboj),(z*e*.30,R*naboj*.86),(z*e*.30,R*naboj*.86),(z*e*.34,R*.20),(z*e*.34,R*.20),(z*e*.72,R*.17),(z*e*.74,0)],t='lak',n=22,b=b,col=col)
    def noha(s,c):
        """Hlavní noha s podvozkem o čtyřech kolech. c: x, sz (osa vahadla), horní čep (x,y,s), r, w kola, roz (rozvor vahadla), roztec kol, dolu (výška osy), zdvih, smer zatažení, ..."""
        for st in(-1,1):
            n='L' if st<0 else 'R';X=st*c['x'];zo=c['s'];A=np.array([st*c.get('cx',c['x']),c['cy'],c['cs']]);yo=c['yo'];zd=c['zdvih'];G=c['g'](st,A);barva=c.get('barva',(.62,.65,.66))
            b0=s.kost('noha'+n,G);cp=t_('cm',(0,1,0),[(0,-c['stoj']*zd),(1,(1-c['stoj'])*zd)]);b1=s.kost('teleskop'+n,G+[cp]);ot=c.get('vahadlo',0)
            V=G+[cp]+([r_('g',(X,yo,zo),(1,0,0),[(0,ot),(.25,ot),(.75,0),(1,0)])] if ot else []);b2=s.kost('vahadlo'+n,V)
            Y1=yo+c.get('pist',.95);P0=np.array([X,yo,zo]);P1=np.array([X,Y1,zo+(A[2]-zo)*(Y1-yo)/(A[1]-yo)])
            s.val('noha'+n,A,P1,c['rn'],c['rn']*.96,t='lak',n=18,b=b0,col=barva);s.val('noha'+n,P1,P1-(0,.07,0),c['rn']*1.14,t='lak',n=18,b=b0,col=barva);s.val('pist'+n,P1+(0,.35,0),P0,c['rn']*.66,t='hlinik',n=16,b=b1,col=(.80,.82,.84))
            # příčná a zadní vzpěra, nůžky, hadice
            for d,q in c.get('vzpery',[((0,.0,-.9),.5)]):M=P1+(A-P1)*q;s.val('vzpera'+n,A+np.array([st*d[0],d[1],d[2]]),M,.055,t='lak',b=b0,col=barva,n=10)
            z1=c['rn']*1.25;nu=c.get('nuzky',-1);s.val('nuzky'+n,P1+(0,-.03,nu*z1),P1+(0,-.40,nu*(z1+.28)),.035,t='lak',b=b0,col=barva,n=8);s.val('nuzky'+n,P0+(0,.14,nu*z1*.8),P1+(0,-.40,nu*(z1+.28)),.035,t='lak',b=b1,col=barva,n=8)
            for q in(-1,1):s.val('hadice'+n,P1+(q*.07,.5,-nu*c['rn']*1.05),P0+(q*.09,.1,-nu*.16),.014,t='guma',b=b1,col=(.05,.05,.05),n=6,vik=False)
            if c.get('nos',4)==4:
                h=c['roz']/2;s.kv('vahadlo'+n,P0,(.20,.24,2*h+.1),t='lak',b=b2,col=barva);s.val('vahadlo'+n,P0-(.24,0,0),P0+(.24,0,0),.14,t='lak',b=b2,col=barva)
                for z in(-1,1):
                    a=P0+(0,0,z*h);s.val('osa'+n,a-(c['kx'],0,0),a+(c['kx'],0,0),.07,t='hlinik',b=b2,col=(.7,.72,.74));w=s.kost('kola'+n+('z' if z>0 else ''),V+[toc('w',a)])
                    for q in(-1,1):s.kolo('kola'+n,a+(q*c['kx'],0,0),c['r'],c['w'],w,c.get('disk',(.47,.52,.47)))
            else:
                s.val('osa'+n,P0-(c['kx'],0,0),P0+(c['kx'],0,0),.09,t='hlinik',b=b1,col=(.7,.72,.74));w=s.kost('kola'+n,G+[cp,toc('w',P0)])
                for q in c.get('kola',(-1,1)):s.kolo('kola'+n,P0+(q*c['kx'],0,0),c['r'],c['w'],w,c.get('disk',(.47,.52,.47)))
    def pridova(s,c):
        X=c.get('x',0);A=np.array([X,c['cy'],c['cs']]);P0=np.array([X,c['yo'],c['s']]);vl=c.get('vl',0);O=P0+(0,0,vl);zd=c['zdvih'];G=[r_('g',A,c.get('osa',(1,0,0)),[(0,c['uhel']),(.2,c['uhel']),(.8,0),(1,0)])];Y1=c['yo']+c.get('pist',.75);P1=np.array([X,Y1,P0[2]+(A[2]-P0[2])*(Y1-P0[1])/(A[1]-P0[1])]);barva=c.get('barva',(.62,.65,.66))
        b0=s.kost('pridova',G);riz=r_('t',(X,0,c['s']),(0,1,0),[(-1,75),(0,0),(1,-75)]);br=s.kost('rizeni',G+[riz]);cp=t_('cn',(0,1,0),[(0,-c['stoj']*zd),(1,(1-c['stoj'])*zd)]);b1=s.kost('teleskopN',G+[riz,cp]);w=s.kost('kolaN',G+[riz,cp,toc('wn',O)])
        s.val('pridova',A,P1,c['rn'],t='lak',n=16,b=b0,col=barva);s.val('pridova',P1+(0,.02,0),P1-(0,.1,0),c['rn']*1.2,t='lak',n=16,b=br,col=barva);s.val('pist',P1+(0,.3,0),P0,c['rn']*.66,t='hlinik',n=14,b=b1,col=(.8,.82,.84))
        for d,q in c.get('vzpery',[((0,0,1.),.45)]):M=P1+(A-P1)*q;s.val('vzpera',A+np.array(d),M,.045,t='lak',b=b0,col=barva,n=10)
        z1=c['rn']*1.3;nu=c.get('nuzky',-1);s.val('nuzky',P1+(0,-.06,nu*z1),P1+(0,-.34,nu*(z1+.22)),.028,t='lak',b=br,col=barva,n=8);s.val('nuzky',P0+(0,.12,nu*z1*.7),P1+(0,-.34,nu*(z1+.22)),.028,t='lak',b=b1,col=barva,n=8)
        for z in c.get('svetla',()):s.ro('svetlomet',np.array([X+z*.17,P1[1]+.22,P1[2]-.10]),[0,0,-1],[(-.12,.03),(-.06,.085),(.02,.10),(.02,.10),(.0,.085),(.0,.085),(-.02,0)],t='hlinik',b=br,col=(.85,.87,.9),n=16)
        s.val('rameno',P0+(0,.30,0),O,.055,t='lak',b=b1,col=barva,n=10) if vl else None;s.val('osaN',O-(c['kx'],0,0),O+(c['kx'],0,0),.05,t='hlinik',b=b1,col=(.7,.72,.74))
        for q in c.get('kola',(-1,1)):s.kolo('kolaN',O+(q*c['kx'],0,0),c['r'],c['w'],w,c.get('disk',(.47,.52,.47)))
    def dvirka(s,jm,K,n,os,uhel,tab,t='kov',tl=.035,col=(.74,.75,.77),**k):   # deska na závěsu os=(bod, směr)
        b=s.kost(jm,[r_('g',os[0],os[1],[(x,uhel*y) for x,y in tab])]);s.des(jm,K,tl,n,t=t,b=b,col=col,**k);return b
OTE=[(0,0),(.18,1),(1,1)];ZAV=[(0,0),(.18,1),(.82,1),(1,0)]      # dvířka: zůstanou otevřená / po průchodu se zavřou
def kruh(r,n=20,r2=None):w=np.linspace(0,2*np.pi,n+1)[:-1];return np.stack([r*np.cos(w),(r2 or r)*np.sin(w)],1)
def zaobl(w,h,r,n=5):                            # zaoblený obdélník
    o=[]
    for cx,cy,a in((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for t in np.linspace(a,a+90,n)*deg:o.append((cx+r*math.cos(t),cy+r*math.sin(t)))
    return np.array(o)
def dokonci(d,out,id,J,arch_w=2048,arch_h=1536,vyrez=None):
    """Zapíše hlavičku, kosti a surová data pro glb.mjs. Scéna: z = s − L/2."""
    T_,b=d.hotovo();L=d.L;P=T_['P'].copy();P[...,2]-=L/2;uv=T_['uv'].copy();m=uv[...,0]<-.5;i=(-uv[...,0][m]-1).round().astype(int);uv[m]=np.stack([(arch_w-(i*24+12))/arch_w,np.full(len(i),(arch_h-12)/arch_h)],-1)
    def pos(o):
        o=dict(o)
        if 'c' in o:o['c']=[o['c'][0],o['c'][1],round(o['c'][2]-L/2,5)]
        return o
    kosti=[dict(n=a,o=[pos(q) for q in o]) for a,o in b];lak=T_['lak'];k=T_['k'];gr=[('lak',lak),('detail',~lak&(k!=5)&(k!=8)),('sklo',k==5)]+([('vrtule',k==8)] if (k==8).any() else []);h=[];C=np.round(np.clip(T_['C'],0,1)**2.2*255).astype(np.uint8)   # barvy vrcholů jsou v lineárním prostoru
    with open(out+id+'.bin','wb') as f:
        for g,q in gr:x=int(q.sum())*3;h.append((g,x));f.write(P[q].astype('<f4').tobytes());f.write(T_['N'][q].astype('<f4').tobytes());f.write(uv[q].astype('<f4').tobytes());f.write(np.repeat(T_['b'][q],3).astype('u1').tobytes());f.write(np.repeat(k[q],3).astype('u1').tobytes());f.write(np.repeat(C[q],3,0).tobytes())
    json.dump(h,open(out+id+'.head.json','w'));J=dict(J,kosti=kosti);json.dump(J,open(out+id+'.rig.json','w'),separators=(',',':'));np.savez(out+id+'.npz',P=P,N=T_['N'],uv=uv,k=k,b=T_['b'],lak=lak,C=T_['C'],name=T_['name'].astype(str));A=P.reshape(-1,3)
    print(id,'trojúhelníků',len(P),h,'kostí',len(b),'meze',A.min(0).round(2),A.max(0).round(2));return P,T_
