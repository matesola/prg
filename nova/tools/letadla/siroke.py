# Širokotrupá letadla z modelů FlightGear (GPL v2): python3 siroke.py 788 789 78X ... -> tris, rig a arch detailů
# 787: IskenderWang/787-family, A330: JMaverick16/Airbus_A330, A350: FGMEMBERS/A350XWB, A380: FGMEMBERS/A380-omega, 777: franck-vmd/Boeing-777-Flightgear
# Závěsy se čtou z animačních souborů předlohy a smysl každého pohybu se kontroluje na geometrii (klapka dolů, spoiler nahoru, +1 u kormidel odtoková hrana nahoru nebo vpravo).
import sys,json,os,re
import xml.etree.ElementTree as ET
import numpy as np
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import stavba as B
from ac import load
Image.MAX_IMAGE_PIXELS=None
FG='/tmp/wb/';OUT='/tmp/fg/out/';W,HT,HK,HG=3072,896,640,256;H=HT+HK+HG     # arch nátěru: trup, pod ním kýl a gondoly, dole konce křídel
K=dict(lak=0,kov=1,guma=4,sklo=5,vetrak=6,vir=7,vrtule=8)
VYN=r'light|lamp|lenz|lens|glow|shadow|^(l|r)landlt|turnoff|logolts|winglts|tlight|navlite|beacon|strobe|wiper|flap1_|chock|windows-bright|windows-layer|lltcover\.00|cockpit|interior|RAT|fire|smoke|halo'
from siroke_cfg import VAR
# ---- animace předlohy
def cis(x,d=float('nan')):
    try:return float((x or '').strip())
    except ValueError:return d
def cti_xml(f):
    t=open(f,errors='ignore').read();r=ET.fromstring(re.sub(r'<\?xml[^>]*\?>','',t));o=[];g=lambda e:{q.tag:cis(q.text,0.) for q in e if not len(q) and q.tag!='object-name'} if e is not None else {}
    for a in r.iter('animation'):
        ty=(a.findtext('type') or '').strip();ob=[x.text.strip() for x in a.findall('object-name') if x.text];nm=(a.findtext('name') or '').strip()
        if nm and ob and ty in('','none','group'):o.append(('sk',nm,ob));continue
        if ty not in('rotate','translate','spin'):continue
        i=a.find('interpolation');tb=[(cis(e.findtext('ind')),cis(e.findtext('dep'))) for e in i.findall('entry')] if i is not None and i.find('entry') is not None else None
        fl=lambda k,d=0.:cis(a.findtext(k),d)
        if tb is None and a.find('condition') is not None and a.findtext('factor') is None and a.findtext('offset-deg'):continue   # pevné pootočení jen pro zvláštní stavy simulátoru
        o.append((ty,ob,(a.findtext('property') or '').strip(),g(a.find('center')),g(a.find('axis')),tb,fl('factor',1.),fl('offset-deg')+fl('offset-m')))
    return o
def osa_(c,ax):
    if 'x1-m' in ax or 'y1-m' in ax or 'z1-m' in ax:a=np.array([ax.get(k+'1-m',0) for k in 'xyz']);b=np.array([ax.get(k+'2-m',0) for k in 'xyz']);return B.fg2s(a),B.fg2s(b)-B.fg2s(a)
    return B.fg2s([c.get(k+'-m',0) for k in 'xyz']),B.fg2s([ax.get(k,0) for k in 'xyz'])
def prop(p,ob,z,mapa={}):                        # vlastnost simulátoru -> naše; mapa: {regex: (naše, hodnota odpovídající 1)}
    for rx,v in mapa.items():
        if re.search(rx,p):return v
    p=p.lower();nos='nose' in ob.lower() or z<-12
    if 'position-norm' in p and 'gear' in p:return 'g'
    if 'compression' in p:return 'cn' if nos else 'cm'
    if 'steering' in p or 'tiller' in p:return 't'
    if 'rollspeed' in p:return 'wn' if nos else 'w'
    if 'flap-pos' in p or 'flap' in p.split('/')[-1]:return 'f'
    if 'slat' in p:return 's'
    if 'speedbrake' in p or 'spoiler' in p:return 'b'
    if 'aileron' in p and 'trim' not in p:return 'a'
    if 'elevator' in p and 'trim' not in p:return 'e'
    if 'rudder' in p and 'trim' not in p:return 't' if z<-12 else 'r'
    if 'revers' in p:return 'v'
    if re.search(r'/n1|/n2|rpm',p):return 'n'
    return None
def nohy(c,D,R):                                  # tlumič každé nohy chodí přesně o c['zdvih'] metrů a v polovině stojí kola na zemi tak, že ocas je v typové výšce
    zem=max(q['hi'][1] for q in D.values())-c['HH'];zd=c['zdvih']
    for n in R:
        for o in R[n]:
            if o['k']=='r' and o['p'] in('cm','cn'):m=max(x for x,_ in o['t']);o['t']=[[round(x*.35/m,4),y] for x,y in o['t']] if m>0 else o['t']   # vahadlo se srovná hned po dosednutí
    for q in {o['q'] for r in R.values() for o in r if 'q' in o}:
        kolo=[n for n in R if re.search(c['kolaH'],n) or re.search(c['kolaN'],n)];kolo=[n for n in kolo if any(o.get('q')==q for o in R[n])];spod=[]
        for n in kolo:
            M=np.eye(4)
            for o in R[n]:M=M@np.asarray(B.ev(o,1. if o['p']=='g' else .5 if o['p'] in('cm','cn') and 'q' not in o else 0.)) if 'q' not in o else M
            P=D[n]['P'].reshape(-1,3);spod.append((P@M[1,:3]+M[1,3]).min())
        z=zem-min(spod)-zd/2 if spod else 0.
        if spod:print('  noha',q[-26:],'posun %.2f'%(z+zd/2),[round(float(s-min(spod)),2) for s in spod])
        for r in R.values():
            for o in r:
                if o.get('q')==q:o['t']=[[0,round(z/o['a'][1],5)],[1,round((z+zd)/o['a'][1],5)]];del o['q']
def retezy(c,D):                                 # díl -> seznam pohybů od vnějšího k vnitřnímu
    A=[a for f in c['xml'] for a in cti_xml(FG+f)]+(c['anim']() if callable(c.get('anim')) else c.get('anim',[]));sk=dict(c['_rodic']);R={};skx=set()
    for a in A:
        if a[0]=='sk':
            for o in a[2]:sk[o]=a[1];skx.add(o)
    L={}
    for a in A:
        if a[0]=='sk':continue
        for o in a[1]:L.setdefault(o,[]).append(a)
    mp=c.get('prop',{});yf=c.get('yf');zf=c.get('zf',lambda z:z);xf=c.get('xf',lambda x:x)
    kf={}
    for a in A:
        if a[0]=='translate':
            k=prop(a[2],a[1][0],0,c.get('prop',{}));k=k[0] if isinstance(k,tuple) else k
            if k in('cm','cn'):
                t=a[5] or [(0,0),(1,a[6])];g=abs(t[-1][1]-t[0][1])/max(1e-6,t[-1][0]-t[0][0])*np.linalg.norm(osa_(a[3],a[4])[1]);kf.setdefault(k,g)
    kf.setdefault('cm',1.);kf.setdefault('cn',1.)
    for n,q in D.items():
        ch=[];x=q['jm'];cesta=[x];d0=q['rodic']
        while True:
            y=sk.get(x) if len(cesta)>1 or x in skx else d0
            if not y or y in cesta:break
            x=y;cesta.append(x)
        for x in reversed(cesta):ch+=L.get(x,[])
        z=(q['lo'][2]+q['hi'][2])/2;sd='l' if q['lo'][0]+q['hi'][0]<0 else 'r';ops=[]
        for ty,_,p,ce,ax,tb,fa,of in ch:
            k=prop(p,n,z,mp);mer=1.
            if isinstance(k,tuple):k,mer=k
            if not k or re.search(c.get('pevne','^$'),n):continue
            C,d=osa_(ce,ax);C=C.copy();C[2]=c.get('zfo',zf)(C[2]-c.get('dz',0));C[0]=xf(C[0]);C[1]=yf(C[1],C[2]) if yf else C[1]
            if k=='f' and ('slat' in n.lower() or 'kflap' in n.lower() or re.search(c.get('sloty','^$'),n)):k='s'
            if k=='a':k='a'+sd
            if k in('w','wn','n'):
                if ty=='spin' or k!='n' or True:ops.append(dict(k='r',p=k,c=C.round(5).tolist(),a=(-np.sign(d[np.argmax(abs(d))])*np.abs(d)/np.linalg.norm(d)).round(6).tolist() if k!='n' else (d/np.linalg.norm(d)).round(6).tolist(),t=[[0,0],[1,1]]));continue
            if tb is None:
                tb_=[(0,of),(1,fa+of)] if k not in('al','ar','e','r','t') else [(-1,-fa+of),(0,of),(1,fa+of)]
                tb_=[(x,y*mer if abs(x)>0 else y) for x,y in tb_]
            else:tb_=[(x/mer,y) for x,y in tb if x==x and y==y]
            if k in('al','ar','e','r') and len(tb_)==2:tb_=[(-1,-tb_[1][1]),(0,0),(1,tb_[1][1])]
            if k in('cm','cn'):tb_=[(max(x,.15) if 0<x<.01 else x,y) for x,y in tb_];tb_=[(x*kf[k]/c['zdvih'],y) for x,y in tb_]   # 1 = plné stlačení o c['zdvih'] metrů
            if k=='g':tb_=sorted(dict(tb_).items())
            if ty=='rotate':
                if k=='t':d=np.array([0,1.,0]);tb_=[(-1,75),(0,0),(1,-75)]
                ops.append(dict(k='r',p=k,c=C.round(5).tolist(),a=(d/np.linalg.norm(d)).round(6).tolist(),t=[[round(x,4),round(y*B.deg,5)] for x,y in tb_]))
            else:l=np.linalg.norm(d);ops.append(dict(k='t',p=k,a=(d/l).round(6).tolist(),t=[[round(x,4),round(y*l,5)] for x,y in tb_],**(dict(q=p) if k in('cm','cn') else {})))
        if c.get('kolauto') and (re.search(c['kolaH'],n) or re.search(c['kolaN'],n) or re.search(c['kolauto'],n)):ops.append(dict(k='r',p='wn' if re.search('ose',n) else 'w',c=((q['lo']+q['hi'])/2).round(5).tolist(),a=[-1,0,0],t=[[0,0],[1,1]]))   # předloha kola netočí
        R[n]=ops
    nohy(c,D,R);return R
def smysl(n,q,ops,log):                          # zkontroluje a srovná směr pohybu na odtokové hraně
    V=q['P'].reshape(-1,3);z=V[:,2];te=V[z>z.max()-.08*np.ptp(z)-.02].mean(0);le=V[z<z.min()+.08*np.ptp(z)+.02].mean(0)
    for o in ops:
        if o['k']!='r' or o['p'] not in('f','s','b','al','ar','e','r'):continue
        p=te if o['p']!='s' else le;M=B.ev(o,1.);v=B.ap(M,p)-p;ch={'f':(1,-1),'s':(1,-1),'b':(1,1),'al':(1,1),'ar':(1,1),'e':(1,1),'r':(0,1)}[o['p']];x=v[ch[0]]
        if abs(x)>.01 and x*ch[1]<0:o['t']=[[a,-b] for a,b in o['t']];log.append(f"{n}:{o['p']}")
def nacti(c):
    D={};c['_rodic']={};vid=set();dz=c.get('dz',0);zf=c.get('zf',lambda z:z);xf=c.get('xf',lambda x:x);jm=c.get('jmena',lambda n:n)
    for f in c['ac']:
        m,o=load(FG+f)
        for q in o:
            if q['parent'] and q['parent']!='world' and q['name']!=q['parent']:c['_rodic'].setdefault(jm(q['name']),jm(q['parent']))
        for q in o:
            if not q['surfs'] or re.search(VYN,q['name'],re.I) or re.search(c.get('vyn','^$'),q['name']):continue
            r=B.rohy(q,m)
            if r is None or not len(r[0]):continue
            P,N,U,mi,_=r;n=q['name'];rd=q['parent'] if q['parent'] and q['parent'] not in('world',n) else None;ot=(n,rd,len(P),tuple(P.reshape(-1,3).min(0).round(3)))
            if ot in vid:continue                # předloha A380 má motory dvakrát
            vid.add(ot);P=P.copy();P[...,2]=zf(P[...,2]-dz);P[...,0]=xf(P[...,0]);P[...,1]=c['yf'](P[...,1],P[...,2]) if 'yf' in c else P[...,1]
            while n in D:n+="'"
            D[n]=dict(P=P,N=N,U=U,lo=P.reshape(-1,3).min(0),hi=P.reshape(-1,3).max(0),t=(q['tex'] or '').split('/')[-1],C=np.array([m[i][1] for i in mi]),mat=[m[i][0] for i in mi],jm=jm(n),rodic=jm(rd) if rd else rd)
    for f in c.get('doplnky',()):f(D)
    return D
# ---- plášť trupu kolem osy
class Plast:
    def __init__(s,P,bok):                       # střed trupu po délce
        Q=P.reshape(-1,3);zs=np.linspace(Q[:,2].min(),Q[:,2].max(),260);E_=np.concatenate([P[:,[0,1]],P[:,[1,2]],P[:,[2,0]]]);c=[]
        for z in zs:
            A_,B_=E_[:,0],E_[:,1];m=(A_[:,2]-z)*(B_[:,2]-z)<=0;t=(z-A_[m][:,2])/np.where(abs(B_[m][:,2]-A_[m][:,2])<1e-6,1e-6,B_[m][:,2]-A_[m][:,2]);y=A_[m][:,1]+np.clip(t,0,1)*(B_[m][:,1]-A_[m][:,1]);c.append((y.min(),y.max()) if len(y) else (np.nan,np.nan))
        c=np.array(c);v=c.mean(1);val=(zs>bok[0])&(zs<bok[1]);v=np.where(val,np.nanmedian(v[val]),v);ok=~np.isnan(v);v=np.interp(zs,zs[ok],v[ok]);s.zs=zs;s.y=np.convolve(np.pad(v,6,'edge'),np.ones(13)/13,'valid');s.n0,s.n1=float(Q[:,2].min()),float(Q[:,2].max());i=np.argmin(abs(zs-sum(bok)/2));s.rx=float(abs(Q[abs(Q[:,2]-sum(bok)/2)<3][:,0]).max());s.ry=float((c[i,1]-c[i,0])/2)
    def osa(s,z):return np.interp(z,s.zs,s.y)
    def uhel(s,P):
        an=np.arctan2(P[:,:,0],P[:,:,1]-s.osa(P[:,:,2]))/(2*np.pi)+.5;sp=an.max(1)-an.min(1)>.5;md=np.median(an,1);an=np.where(sp[:,None]&(an<.5)&(md>.5)[:,None],an+1,an);return np.where(sp[:,None]&(an>.5)&(md<=.5)[:,None],an-1,an)
    def obrys(s,P):                              # nejvzdálenější povrch v síti délka × úhel: co je hluboko pod ním, je vnitřek (nákladový prostor, vestavby)
        P=np.concatenate([P.reshape(-1,3)]+[(P*np.array(w)[None,:,None]).sum(1) for w in((1/3,1/3,1/3),(.5,.5,0),(0,.5,.5),(.5,0,.5))]);s.sit=np.zeros((160,48));i,j,d=s._k(P);np.maximum.at(s.sit,(i,j),d)
    def _k(s,Q):y=Q[:,1]-s.osa(Q[:,2]);return np.clip(((Q[:,2]-s.n0)/(s.n1-s.n0)*160).astype(int),0,159),np.clip(((np.arctan2(Q[:,0],y)/(2*np.pi)+.5)*48).astype(int),0,47),np.hypot(Q[:,0],y)
    def venku(s,P,m=.93,mv=0):i,j,d=s._k(P.mean(1));z=P.mean(1)[:,2];a,b,e=s._k(P.reshape(-1,3));return(d>=m*s.sit[i,j]-.02)&(e>=mv*s.sit[a,b]-.02).reshape(-1,3).all(1)|(z<s.n0+2.5)|(z>s.n1-13)
    def uv(s,P):U=np.zeros((len(P),3,2));U[...,0]=(P[:,:,2]-s.n0)/(s.n1-s.n0);U[...,1]=(np.clip(s.uhel(P),-.004,1.004)*(HT-8)+4)/H;return U
def kylUV(P,N,box):                              # kýl: levý bok x 0..960, pravý 960..1920
    y0,y1,z0,z1=box;C=P.mean(1);n=N.mean(1);pr=np.where(abs(C[:,0])>.02,C[:,0],n[:,0])>0;U=np.zeros((len(P),3,2));U[...,0]=((P[:,:,2]-z0)/(z1-z0)*952+4+np.where(pr,960,0)[:,None])/W;U[...,1]=(HT+4+(y1-P[:,:,1])/(y1-y0)*(HK-8))/H;return U
def gonUV(P,mot,strana):                         # gondola rozvinutá kolem osy motoru: levý motor x 1920..2496, pravý 2496..3072; u A380 mají obě dvojice stejný nátěr
    x,y,z0,z1=mot;an=np.arctan2(P[:,:,0]-x,P[:,:,1]-y)/(2*np.pi)+.5;sp=an.max(1)-an.min(1)>.5;md=np.median(an,1);an=np.where(sp[:,None]&(an<.5)&(md>.5)[:,None],an+1,an);an=np.where(sp[:,None]&(an>.5)&(md<=.5)[:,None],an-1,an)
    U=np.zeros((len(P),3,2));U[...,0]=(1920+(576 if strana>0 else 0)+4+np.clip((P[:,:,2]-z0)/(z1-z0),0,1)*568)/W;U[...,1]=(HT+4+np.clip(an,-.004,1.004)*(HK-8))/H;return U
def konUV(P,N,box):                              # konec křídla z boku: čtyři pole po 768 (levé vnější, levé vnitřní, pravé vnitřní, pravé vnější)
    y0,y1,z0,z1=box;C=P.mean(1);n=N.mean(1)[:,0];i=np.where(C[:,0]<0,np.where(n<0,0,1),np.where(n<0,2,3));U=np.zeros((len(P),3,2));U[...,0]=(i[:,None]*768+4+(P[:,:,2]-z0)/(z1-z0)*760)/W;U[...,1]=(HT+HK+4+(y1-P[:,:,1])/(y1-y0)*(HG-8))/H;return U
def role(c,n,q):                                 # co je co
    for r,rx in c['role'].items():
        if re.search(rx,n) or re.search(rx,n+'|'+q['t']+'|'+(q['rodic'] or '')):return r
    return 'detail'
def sestav(v):
    c=VAR[v];c.setdefault('zdvih',.5);D=nacti(c);RT=retezy(c,D);log=[];R=B.Rig();kost={};T=dict(P=[],N=[],U=[],uv=[],b=[],k=[],C=[],lak=[],name=[],tex=[])
    def bone(nm,ops):
        key=json.dumps(ops)
        if key=='[]':return 0
        if nm.startswith('kuzel'):key+=nm
        if key not in kost:
            m=nm
            while any(m==x for x,_ in R.b):m+='_'
            R.add(m,[],ops);kost[key]=len(R.b)-1
        return kost[key]
    def pridej(n,q,P,mat,b=0,col=(1,1,1),N=None,uv=None,lak=False,tex='',U=None):
        m=len(P);T['P'].append(np.asarray(P,float));T['N'].append(q['N'] if N is None else N);T['U'].append(q['U'] if U is None else U);T['uv'].append(np.zeros((m,3,2)) if uv is None else uv);T['b'].append(np.full(m,b));T['k'].append(np.full(m,K[mat]) if isinstance(mat,str) else mat)
        T['C'].append(np.ones((m,3))*np.array(col) if np.ndim(col)<2 else col);T['lak'].append(np.full(m,lak));T['name'].append(np.array([n]*m,dtype=object));T['tex'].append(np.array([tex]*m,dtype=object))
    ro={n:role(c,n,q) for n,q in D.items()};mapa=c.get('tvar',lambda n,r,P:P);P_={n:mapa(n,ro[n],q['P']) for n,q in D.items()}
    for n,q in D.items():q['P']=P_[n];q['lo'],q['hi']=q['P'].reshape(-1,3).min(0),q['P'].reshape(-1,3).max(0)
    tr=np.concatenate([D[n]['P'] for n in D if ro[n]=='trup']);pl=Plast(tr,c['bok']);pl.obrys(np.concatenate([D[n]['P'] for n in D if ro[n]=='trup' and re.search(c.get('plast','.'),n)]+[D[n]['P'] for n in D if ro[n]=='dvere' and not RT[n]]));ky=np.concatenate([D[n]['P'] for n in D if ro[n]=='kyl']).reshape(-1,3);kb=(ky[:,1].min(),ky[:,1].max(),ky[:,2].min(),ky[:,2].max())
    kon=[D[n]['P'] for n in D if ro[n]=='konec'];kob=None
    if kon:w=np.concatenate(kon).reshape(-1,3);kob=(w[:,1].min(),w[:,1].max(),w[:,2].min(),w[:,2].max())
    motory=c['motory'];gm=[]
    for x,y in motory:
        Q=np.concatenate([D[n]['P'][abs(D[n]['P'].mean(1)[:,0]-x)<2.6] for n in D if ro[n]=='gondola']).reshape(-1,3);gm.append((x,y,Q[:,2].min(),Q[:,2].max()))
    zmin={}
    for n,q in D.items():
        r=ro[n];P=q['P'];ops=[dict(o) for o in RT[n]]
        if 'kosti' in c and n in c['kosti']:ops=c['kosti'][n]
        smysl(n,q,ops,log);sd='L' if q['lo'][0]+q['hi'][0]<0 else 'R';pr=[o['p'] for o in ops]
        nm=('kuzel' if re.search(c.get('kuzel','^$'),n) else 'vetrak' if 'n' in pr else 'kola' if 'w' in pr or 'wn' in pr else 'd_'+re.sub(r'\W','',n))+('N' if 'wn' in pr else sd if 'w' in pr or 'n' in pr else '');b=bone(nm,ops)
        if r in('trup','dvere'):
            Cm=P.mean(1);nn=q['N'].mean(1);ven=nn[:,0]*Cm[:,0]+nn[:,1]*(Cm[:,1]-pl.osa(Cm[:,2]))>-.25*np.hypot(Cm[:,0],Cm[:,1]-pl.osa(Cm[:,2])) if r=='trup' else nn[:,0]*Cm[:,0]+nn[:,1]*(Cm[:,1]-pl.osa(Cm[:,2]))>0
            if c.get('bezvnitrku') and (r=='trup' and re.search(c.get('plast','.'),n) or r=='dvere' and not ops):
                u=pl.venku(P,*c['bezvnitrku'] if r=='trup' else (c.get('dvven',.93),));u=u&(abs(q['U']-c['cerna']).max((1,2))>.004) if 'cerna' in c else u;ven&=u
                if n=='Fuselage':fn=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);ar=np.linalg.norm(fn,axis=1);rr=np.stack([Cm[:,0],Cm[:,1]-pl.osa(Cm[:,2])],1);ko_=abs((fn[:,:2]*rr).sum(1))/np.maximum(1e-9,ar*np.hypot(*rr.T));ven&=~((ko_<.8)&(ar>.06)&(Cm[:,2]>c['bok'][0]-4)&(Cm[:,2]<c['bok'][1]+6))   # rovné stěny nákladového prostoru
                q=dict(q,N=q['N'][ven],U=q['U'][ven]);P=P[ven];ven=np.ones(len(P),bool)
            for mm,lk in((ven,True),(~ven,False)):   # vnitřní strany dvířek a šachet nejsou v nátěru
                if mm.any():pridej(n,dict(N=q['N'][mm],U=q['U'][mm]),P[mm],'lak',b,uv=pl.uv(P[mm]) if lk else None,lak=lk,tex=q['t'] if lk else '',col=(1,1,1) if lk else (.40,.42,.40))
        elif r=='kyl':pridej(n,q,P,'lak',b,uv=kylUV(P,q['N'],kb),lak=True,tex=q['t'])
        elif r=='gondola':
            cx=P.reshape(-1,3)[:,0].mean();
            for s in(-1,1):                     # díl může nést oba motory najednou
                for i,(x,y,z0,z1) in enumerate(gm):
                    m=(np.sign(P.mean(1)[:,0])==s)&(s*x>0)&(np.argmin([abs(P.mean(1)[:,0]-g[0]) for g in gm],0)==i)
                    if m.any():
                        Pm=P[m];Nm=q['N'][m];Cm=Pm.mean(1);ven=((Cm[:,0]-x)*Nm.mean(1)[:,0]+(Cm[:,1]-y)*Nm.mean(1)[:,1])>-.05;rt=np.hypot(Cm[:,0]-x,Cm[:,1]-y);ven&=rt>c.get('gmin',.72)*rt.max()
                        for mm,lk in((ven,True),(~ven,False)):
                            if mm.any():
                                idx=np.flatnonzero(m)[mm];qq=dict(N=q['N'][idx],U=q['U'][idx]);pridej('gondola' if lk else n,qq,P[idx],'lak',b,uv=gonUV(P[idx],(x,y,z0,z1),s) if lk else None,lak=lk,tex=q['t'],col=(1,1,1))
        elif r=='konec':pridej(n,q,P,'lak',b,uv=konUV(P,q['N'],kob),lak=True,tex=q['t'])
        elif r=='chrom':pridej(n,q,P,'kov',b,col=(.74,.75,.77))
        elif r=='okno':
            if 'oknomez' in c:m=(abs(P[...,0]).max(1)<c['oknomez'][0])&(P[...,1].min(1)>c['oknomez'][1]);P=P[m];q=dict(q,N=q['N'][m],U=q['U'][m])
            yc=pl.osa(P[...,2]);vn=np.stack([P[...,0]/pl.rx**2,(P[...,1]-yc)/pl.ry**2,0*P[...,0]],-1);vn/=np.linalg.norm(vn,axis=-1,keepdims=True);pridej('okno',q,P+vn*c.get('oknoven',.02),'sklo',b,N=vn)
        elif r=='sklo':pridej(n,q,P+q['N']*c.get('skloven',.008),'sklo',b)
        elif r=='vetrak':pridej(n,q,P,'vetrak',b,tex=q['t'],col=(1,1,1))
        elif r=='kov':pridej(n,q,P,'kov',b,col=c.get('kovbarva',(.50,.47,.44)),tex=q['t'])
        elif r=='tmave':pridej(n,q,P,'lak',b,col=(.05,.05,.055))
        elif r=='guma':pridej(n,q,P,'lak',b,tex=q['t'])
        else:pridej(n,q,P,'lak',b,tex=q['t'],col=(1,1,1) if q['t'] else q['C'])
    # točící se kotouč větráku a tmavé jádro za ním
    for (x,y,z0,z1) in gm:
        if c.get('vrtule'):                      # vrtule: průsvitný kotouč, listy se při rychlém otáčení schovají
            r2,zf=c['vrtule'];an=np.linspace(0,2*np.pi,49);sd='L' if x<0 else 'R';e=lambda r,w:np.stack([x+r*np.cos(w),y+r*np.sin(w),zf+0*w],-1);Q=np.concatenate([np.stack([e(r2*.13,an[:-1]),e(r2,an[1:]),e(r2,an[:-1])],1),np.stack([e(r2*.13,an[:-1]),e(r2*.13,an[1:]),e(r2,an[1:])],1)])
            pridej('kotouc',dict(N=np.tile([0,0,-1.],(len(Q),3,1)),U=np.zeros((len(Q),3,2))),Q,'vrtule',bone('vir'+sd,[dict(k='r',p='n',c=[x,y,zf],a=[0,0,-1],t=[[0,0],[1,1]]),dict(k='t',p='vir',a=[0,0,1],t=[[0,0],[1,0]])]));c.setdefault('vetrak',[abs(x),y,zf,float(r2)]);continue
        vn_=[n for n in D if ro[n]=='vetrak' and abs((D[n]['lo'][0]+D[n]['hi'][0])/2-x)<1.5]
        vz=D[max(vn_,key=lambda n:D[n]['hi'][1]-D[n]['lo'][1])];r2=(vz['hi'][1]-vz['lo'][1])/2;zf=float(vz['lo'][2])+.06;sd='L' if x<0 else 'R';an=np.linspace(0,2*np.pi,49);e=lambda r,w,z:np.stack([x+r*np.cos(w),y+r*np.sin(w),z+0*w],-1)
        Q=np.concatenate([np.stack([e(r2*.24,an[:-1],zf),e(r2,an[1:],zf),e(r2,an[:-1],zf)],1),np.stack([e(r2*.24,an[:-1],zf),e(r2*.24,an[1:],zf),e(r2,an[1:],zf)],1)]);pridej('kotouc',dict(N=np.tile([0,0,-1.],(len(Q),3,1)),U=np.zeros((len(Q),3,2))),Q,'vir',bone('vir'+sd+('' if len(gm)==2 else str(round(abs(x)))),[dict(k='r',p='n',c=[x,y,zf],a=[0,0,-1],t=[[0,0],[1,1]]),dict(k='t',p='vir',a=[0,0,1],t=[[0,0],[1,0]])]))
        zj=zf+c.get('jadro',.9);Q=np.stack([np.tile([x,y,zj],(48,1)),e(r2*1.03,an[1:],zj),e(r2*1.03,an[:-1],zj)],1);pridej('jadro',dict(N=np.tile([0,0,-1.],(len(Q),3,1)),U=np.zeros((len(Q),3,2))),Q,'lak',0,(.03,.03,.033));c.setdefault('vetrak',[abs(x),y,zf,float(r2)])
    T={k:np.concatenate(a) for k,a in T.items()};return c,D,ro,R,T,pl,kb,kob,gm,log
# ---- arch detailů: výřezy textur předlohy, které nesou křídlo, podvozek a vnitřek motoru
def detail(c,T,jm):
    tx=T['tex'].astype(str);use=~T['lak']&(tx!='')&(T['k']!=5);dl=[];uv=T['uv']
    for t in sorted(set(tx[use])):
        m=use&(tx==t);u=T['U'][m].copy();u-=np.floor(u.min(1,keepdims=True)+1e-4);u0,u1=u.reshape(-1,2).min(0),u.reshape(-1,2).max(0);u0=np.clip(u0-.004,0,None);u1=u1+.004;dl.append([t,m,u,u0,u1])
    vel=c.get('vel',{});A=2048;x=y=h=0;arr=Image.new('RGB',(A,c.get('dvys',2048)),(200,202,204));hot=[]
    def obr(t):
        s=c.get('texf',{}).get(t) or t;f=s if s.startswith('/') else next((FG+z+'/'+s for z in c['tex'] if os.path.exists(FG+z+'/'+s)),None) or next((os.path.join(d,s) for z in c['tex'] for d,_,fs in os.walk(FG+z) if s in fs),None)
        if not f:print('chybí textura',t);return Image.new('RGBA',(64,64),(200,200,200,255))
        i=Image.open(f).convert('RGBA');b=Image.new('RGBA',i.size,(196,198,200,255));b.alpha_composite(i);return b.convert('RGB')
    dl.sort(key=lambda q:-(vel.get(q[0],512)*(q[4][1]-q[3][1])))
    for t,m,u,u0,u1 in dl:
        i=obr(t);S=vel.get(t,512);w=max(8,int((u1[0]-u0[0])*S));g=max(8,int((u1[1]-u0[1])*S))
        if x+w+4>A:y+=h;x=h=0
        k=Image.new('RGB',(int(np.ceil(u1[0]))*i.size[0],i.size[1]*int(np.ceil(u1[1])))) if max(u1)>1.01 else None
        if k:
            for a in range(int(np.ceil(u1[0]))):
                for b in range(int(np.ceil(u1[1]))):k.paste(i,(a*i.size[0],b*i.size[1]))
            hh=k.size[1]/i.size[1]
        else:k=i;hh=1
        W_,H_=i.size;cr=k.crop((int(u0[0]*W_),int((hh-u1[1])*H_),int(np.ceil(u1[0]*W_)),int(np.ceil((hh-u0[1])*H_)))).resize((w,g),Image.LANCZOS);arr.paste(cr.resize((w+4,g+4)),(x,y));arr.paste(cr,(x+2,y+2))
        uv[m,:,0]=(x+2+(u[...,0]-u0[0])/(u1[0]-u0[0])*w)/A;uv[m,:,1]=(y+2+(u1[1]-u[...,1])/(u1[1]-u0[1])*g)/arr.size[1];x+=w+4;h=max(h,g+4);hot.append((t,w,g))
    y+=h;bx=(A-8,arr.size[1]-8);arr.paste((255,255,255),(A-12,arr.size[1]-12,A,arr.size[1]));n=~T['lak']&((tx=='')|(T['k']==5));uv[n]=[(A-5)/A,(arr.size[1]-5)/arr.size[1]];print('  detaily',hot,'výška',y,'z',arr.size[1]);arr.save(OUT+jm+'-detail.png')
def hlavni(v):
    c,D,ro,R,T,pl,kb,kob,gm,log=sestav(v);n='si-'+v;detail(c,T,n);P=T['P'];A=P.reshape(-1,3);nm=T['name'].astype(str)
    kl=lambda f:[q for a,q in D.items() if re.search(f,a)];hk=np.concatenate([q['P'] for q in kl(c['kolaH'])]).reshape(-1,3);nk=np.concatenate([q['P'] for q in kl(c['kolaN'])]).reshape(-1,3);kola_=kl(c['kolaH'])
    sp=float(max(q['hi'][1] for q in D.values())-c['HH']-c['zdvih']/2);KL=dict(m=sp,n=sp,rm=float((kola_[0]['hi'][1]-kola_[0]['lo'][1])/2),rn=float((nk[:,1].max()-nk[:,1].min())/2),zm=float((hk[:,2].min()+hk[:,2].max())/2),zn=float((nk[:,2].min()+nk[:,2].max())/2))
    kr=P[np.isin(nm,[a for a in D if re.search(c['kridlo'],a)])].reshape(-1,3);kon=kr[kr[:,0].argmax()];dw=abs(kr[:,0]-(kr[:,0].max()-c.get('svdx',2.5)));w=kr[dw<max(.35,dw.min()+.05)];sv=w[w[:,2].argmin()];ok=P[nm=='okno'];tp=P[T['lak']&(np.isin(nm,[a for a in D if ro[a]=='trup']))].reshape(-1,3);str_=tp[(tp[:,2]>c['bok'][0])&(tp[:,2]<c['bok'][1])]
    vse=A;J=dict(z0=pl.n0,z1=pl.n1,fin=[float(x) for x in kb],kosti=[dict(n=a,o=b) for a,b in R.b],kola=KL,zadni=KL['zm'],pridove=KL['zn'],vetrak=[float(x) for x in c['vetrak']],bricho=float(str_[:,1].min()),hrbet=float(np.percentile(str_[:,1],99.8)),vyska=float(A[:,1].max()),rozpeti=float(np.ptp(A[:,0])),trupR=c.get('trupR',pl.rx),konec=[float(x) for x in kon],svetlo=[float(x) for x in(sv[0],sv[1],sv[2]-.03)],L=float(np.ptp(A[:,2])),HH=c['HH'],zdvih=c['zdvih'],okna=[float(ok[:,:,2].min()),float(ok[:,:,2].max())] if len(ok) else c['oknaz'],oknay=[float(ok[:,:,1].min()),float(ok[:,:,1].max())] if len(ok) else c['oknay'],malovana=not len(ok),detail=c['detail'],zad=float(A[:,2].max()),pred=float(A[:,2].min()),stopa=float(abs(np.concatenate([q['P'] for q in kola_]).mean(1)[:,0]).mean()),osa=[[round(float(a),2),round(float(b),3)] for a,b in zip(pl.zs[::10],pl.y[::10])],rx=pl.rx,ry=pl.ry,motory=[[float(x) for x in g] for g in gm])
    json.dump(J,open(OUT+n+'.rig.json','w'),separators=(',',':'));np.savez(OUT+n+'.npz',P=P,N=T['N'],U0=T['U'],uv=T['uv'],name=nm,tex=T['tex'].astype(str),k=T['k'],b=T['b'],lak=T['lak'])
    lak=T['lak'];gr=[('lak',lak),('detail',~lak&(T['k']!=5)&(T['k']!=8)),('sklo',T['k']==5)]+([('vrtule',T['k']==8)] if (T['k']==8).any() else []);h=[];C=(np.clip(T['C'],0,1)*255).astype(np.uint8);uv=T['uv']
    with open(OUT+n+'.bin','wb') as f:
        for g,s in gr:x=int(s.sum())*3;h.append((g,x));f.write(P[s].astype('<f4').tobytes());f.write(T['N'][s].astype('<f4').tobytes());f.write(uv[s].astype('<f4').tobytes());f.write(np.repeat(T['b'][s],3).astype('u1').tobytes());f.write(np.repeat(T['k'][s],3).astype('u1').tobytes());f.write(np.repeat(C[s],3,0).tobytes())
    json.dump(h,open(OUT+n+'.head.json','w'));print(n,len(P),'kostí',len(R.b),'délka %.2f'%J['L'],'rozpětí %.2f'%J['rozpeti'],'výška bez stlačení %.2f'%(J['vyska']-KL['m']),'rozvor %.2f'%(KL['zm']-KL['zn']),'rozchod %.2f'%(2*J['stopa']),'R %.2f×%.2f'%(pl.rx,pl.ry),h);print('  obrácený smysl:',' '.join(log));print('  kosti:',' '.join(f"{a}[{','.join(o['p'] for o in b)}]" for a,b in R.b))
    return J
if __name__=='__main__':
    for v in sys.argv[1:]:hlavni(v)
