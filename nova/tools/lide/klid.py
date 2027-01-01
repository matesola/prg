# Klidné postoje a oprava postav, přímo nad hotovým public/m4/lide.bin (sítě, kostry a nahraný klidný stoj v něm už jsou).
# Nahrává se z původního souboru, takže se dá pouštět opakovaně: python3 -I klid.py VSTUP.bin public/m4/lide.bin public/m4/lide.webp
import gzip,json,struct,sys,numpy as np
from PIL import Image
b=gzip.open(sys.argv[1]).read();n0=struct.unpack('<I',b[:4])[0];J=json.loads(b[4:4+n0]);O=4+n0;B=bytearray(b[O:])
K=J['kost'];ID={k:i for i,k in enumerate(K)};P=J['rodic'];LEN=J['delka'];po,pn=J['pohyb'];D=np.frombuffer(bytes(B[po:po+pn*2]),np.int16).reshape(-1,91)
H=np.array([np.array(m).reshape(4,4).T for m in next(o for o in J['osoby'] if o['n']=='vesta')['kosti']])[:,:3,3]
nz=lambda v:v/np.linalg.norm(v)
def rot(o,t):
    o=nz(np.array(o,float));k=np.array([[0,-o[2],o[1]],[o[2],0,-o[0]],[-o[1],o[0],0]]);return np.eye(3)+np.sin(t)*k+(1-np.cos(t))*k@k
def mt(q):
    q=q/np.linalg.norm(q,axis=-1,keepdims=True);x,y,z,w=np.moveaxis(q,-1,0);return np.stack([np.stack([1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],-1),np.stack([2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],-1),np.stack([2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)],-1)],-2)
def kv(R):
    q=np.zeros((len(R),4))
    for i,a in enumerate(R):
        w=np.array([1+a[0,0]+a[1,1]+a[2,2],1+a[0,0]-a[1,1]-a[2,2],1-a[0,0]+a[1,1]-a[2,2],1-a[0,0]-a[1,1]+a[2,2]]);m=int(w.argmax());s=2*np.sqrt(max(w[m],1e-9))
        q[i]=[[(a[2,1]-a[1,2])/s,(a[0,2]-a[2,0])/s,(a[1,0]-a[0,1])/s,s/4],[s/4,(a[0,1]+a[1,0])/s,(a[0,2]+a[2,0])/s,(a[2,1]-a[1,2])/s],[(a[0,1]+a[1,0])/s,s/4,(a[1,2]+a[2,1])/s,(a[0,2]-a[2,0])/s],[(a[0,2]+a[2,0])/s,(a[1,2]+a[2,1])/s,s/4,(a[1,0]-a[0,1])/s]][m]
    return q
ram=lambda d,p:(lambda z:np.stack([d,np.cross(z,d),z],-1))(nz(np.cross(d,p)))
def paze(S,strana,cil,pol,dlan=0): # zápěstí dojde do cíle, pol je směr lokte
    A,F,Ha=[ID[strana+x] for x in('Arm','ForeArm','Hand')];X=fk(S);a=X[A];l1=np.linalg.norm(H[F]-H[A]);l2=np.linalg.norm(H[Ha]-H[F]);v=np.array(cil,float)+X[ID['Spine2']]-H[ID['Spine2']]-a;d=min(np.linalg.norm(v),(l1+l2)*.985);u=nz(v);c=(l1*l1+d*d-l2*l2)/(2*l1*d);p=np.array(pol,float);p=nz(p-u*(p@u));e=a+u*l1*c+p*l1*np.sqrt(max(0,1-c*c));w=a+u*d
    r1,r2=nz(H[F]-H[A]),nz(H[Ha]-H[F]);z=np.array([0,0,-1.]);t1,t2=nz(e-a),nz(w-e);pp=p if abs(t1@p)<.98 else np.array([0,0,-1.]);S[A]=ram(t1,pp)@ram(r1,z).T;S[F]=ram(t2,pp)@ram(r2,z).T;S[Ha]=S[F]
    if np.ndim(dlan): # dlan je směr, kam má koukat dlaň; v klidové póze míří dolů, kolmo na předloktí
        y=np.array([0,-1.,0]);n=S[F]@nz(y-r2*(y@r2));c=np.array(dlan,float);c=nz(c-t2*(c@t2));S[Ha]=S[F]@rot(r2,np.arctan2(np.cross(n,c)@t2,n@c))
hip=[None]
def fk(S):
    X=np.zeros((22,3));X[0]=hip[0]
    for i in range(1,22):X[i]=X[P[i]]+S[P[i]]@(H[i]-H[P[i]])
    return X
st=next(k for k in J['klipy'] if k['n']=='stoj');zq=D[st['od']:st['od']+st['n_']];Z=mt(zq[:,:88].reshape(-1,22,4)/32767.);zh=zq[:,88:]/16000.+np.array([0,1.,0])
h=lambda k,*b:(lambda x:np.interp(x%1,[q[0] for q in b]+[1+b[0][0]],[q[1] for q in b]+[b[0][1]]))(k) # hodnota v čase po úsecích
def hl(k,*b): # totéž s měkkým rozjezdem a dojezdem
    k%=1;q=list(b)+[(1+b[0][0],b[0][1])];i=max(j for j in range(len(q)-1) if q[j][0]<=k) if k>=q[0][0] else len(q)-2
    a,c=q[i],q[i+1];w=(k-a[0])/(c[0]-a[0]);w=min(1,max(0,w));w=w*w*(3-2*w);return a[1]+(c[1]-a[1])*w
def hlava(S,yaw,pitch,tilt=0): # pohled se rozdělí mezi hruď, krk a hlavu
    for k,u in(('Spine2',.12),('Neck',.45),('Head',1)):
        R=rot([0,1,0],yaw*u)@rot([1,0,0],pitch*(u if k!='Spine2' else .1))@rot([0,0,1],tilt*u)
        S[ID[k]]=R@S[ID[k]]
# narovnaný trup, ať nikdo nestojí shrbený: základ je nahraný klidný stoj, hlava a paže se skládají nad ním
def stavba(T,f,fps):
    n=int(T*fps);Q=[];Hh=[]
    for i in range(n):
        x=i/n*len(Z);j=int(x);w=x-j;a=Z[j%len(Z)];c=Z[(j+1)%len(Z)];S=np.stack([(lambda u:u[0]@u[2])(np.linalg.svd(p*(1-w)+q*w)) for p,q in zip(a,c)]);y=zh[j%len(Z)]*(1-w)+zh[(j+1)%len(Z)]*w
        for k in('Head','Neck'):S[ID[k]]=S[ID['Spine2']]
        hip[0]=np.array([y[0]*LEN,H[0][1]+(y[1]-zh[:,1].mean())*LEN,y[2]*LEN]);f(i/n,S);Q.append(kv(S));Hh.append(y)
    Q=np.array(Q);Hh=np.array(Hh);Q=np.concatenate([Q,Q[:1]]);Hh=np.concatenate([Hh,Hh[:1]])
    for i in range(1,len(Q)):
        s=np.sign((Q[i]*Q[i-1]).sum(-1,keepdims=True));s[s==0]=1;Q[i]*=s
    return np.concatenate([np.round(Q*32767).reshape(len(Q),-1),np.round((Hh-np.array([0,1.,0]))*16000)],1).astype(np.int16)
sh=lambda s:H[ID[s+'Arm']];S0=np.sin;TAU=2*np.pi
def visi(S,s,kyv=0): # paže volně podél těla
    z=1 if s=='Left' else -1;a=sh(s);paze(S,s,[a[0]+z*.07,a[1]-.50,.06+kyv],[z*.35,0,-1],[-z,0,-.25])
def telefon(k,S): # čte nebo píše na telefonu u hrudi, jednou za chvíli zvedne oči k letadlu
    o=hl(k,(0,0),(.56,0),(.63,1),(.80,1),(.88,0));a=sh('Right');t=.006*S0(k*TAU*9)*(1-o);paze(S,'Right',[a[0]+.11,a[1]-.19-.10*o+t,.29-.03*o],[-.45,-1,-.1],[.25,.55,-.8]);visi(S,'Left',.01*S0(k*TAU));hlava(S,-.10*(1-o)+.42*o,.46*(1-o)-.06*o)
def hovor(k,S): # telefonuje: pravá u ucha, levá v klidu, chvíli s ní gestikuluje
    X=H[ID['Head']];g=hl(k,(0,0),(.28,0),(.36,1),(.52,1),(.60,0));paze(S,'Right',[X[0]-.150,X[1]-.055,.135],[-.45,-1,-.45],[1,0,-.25]);a=sh('Left');m=S0(k*TAU*7)*.035*g
    paze(S,'Left',[a[0]+.07*(1-g)+.06*g,a[1]-.50+.21*g+m,.06+.24*g],[.35+.4*g,-.9*g,-1+.9*g],[-1,.9*g,-.25]);hlava(S,hl(k,(0,-.10),(.22,.30),(.48,.22),(.68,-.28),(.86,-.28)),.03+.05*S0(k*TAU*3)*g,.07)
def ceka(k,S): # ruce složené před sebou, klidně se rozhlíží
    y=.006*S0(k*TAU*3)
    for s,z in(('Left',1),('Right',-1)):paze(S,s,[z*.045,sh(s)[1]-.43+y,.20+(.02 if z>0 else 0)],[z,-.25,-.55])
    hlava(S,hl(k,(0,0),(.16,0),(.25,.48),(.44,.48),(.54,-.05),(.66,-.05),(.75,-.42),(.90,-.42)),hl(k,(0,.05),(.5,.02),(.60,.16),(.68,.05)))
def ceka2(k,S): # ruce podél těla, na chvíli jednu v bok
    g=hl(k,(0,0),(.42,0),(.50,1),(.84,1),(.92,0));visi(S,'Left',.012*S0(k*TAU*2));a=sh('Right');paze(S,'Right',[a[0]-.07*(1-g)-.035*g,a[1]-.50+.10*g,.06-.045*g],[-.35-.7*g,0,-1+.45*g],[1,0,-.25])
    hlava(S,hl(k,(0,-.30),(.14,-.30),(.24,.10),(.46,.10),(.56,.52),(.74,.52),(.86,-.05)),hl(k,(0,0),(.3,.10),(.5,-.03)))
def rozhled(k,S): # prohlíží letadlo: hlava nahoru a pomalu podél trupu
    visi(S,'Left',.01*S0(k*TAU));visi(S,'Right',-.01*S0(k*TAU));hlava(S,hl(k,(0,-.50),(.12,-.50),(.50,.52),(.62,.52),(.94,-.50)),hl(k,(0,-.30),(.3,-.38),(.56,-.22),(.8,-.10)))
def foti(k,S): # spotter: foťák u oka, oběma rukama
    X=H[ID['Head']];t=.004*S0(k*TAU*2)
    for s,z in(('Left',1),('Right',-1)):paze(S,s,[z*(.085 if z<0 else .06),X[1]+.03+t-(.04 if z>0 else 0),.21+(.05 if z>0 else 0)],[z*.8,-1,0],[-z,.1,-.4])
    hlava(S,.10*S0(k*TAU),-.10)
def pult(k,S): # obsluha panelu: ruce na ovladačích, pravá občas přehmátne, oči většinou na rukou
    o=hl(k,(0,0),(.52,0),(.60,1),(.80,1),(.88,0));x=hl(k,(0,0),(.18,0),(.24,.07),(.34,.07),(.40,0));a=sh('Right');paze(S,'Right',[a[0]+.06+x,a[1]-.20+.3*x+.006*S0(k*TAU*6),.38],[-.5,-1,0],[0,-1,-.2])
    a=sh('Left');paze(S,'Left',[a[0]-.05,a[1]-.27,.35],[.5,-1,0],[0,-1,-.2]);hlava(S,.30*o-.06*(1-o),.34*(1-o)-.04*o)
NOVE=dict(pult=(11,pult,10),telefon=(13,telefon,10),hovor=(14,hovor,10),ceka=(15,ceka,8),ceka2=(16,ceka2,8),rozhled=(12,rozhled,8),foti=(4,foti,8))
kl,dt,n=[],[],0
for k in J['klipy']:
    if k['n'] in NOVE:continue
    d=D[k['od']:k['od']+k['n_']+1];kl.append({**k,'od':n});dt.append(d);n+=len(d)
for jm,(T,f,fps) in NOVE.items():
    d=stavba(T,f,fps);kl.append(dict(n=jm,od=n,n_=len(d)-1,v=0,s=1,r=fps/J['fps']));dt.append(d);n+=len(d);print(jm,len(d))
J['klipy']=kl;D2=np.concatenate(dt);print('řádků pohybu',len(D),'→',len(D2))
# ---- postavy
T=np.asarray(Image.open(sys.argv[3]).convert('RGBA'));TH,TW=T.shape[:2];KUZE=[(0,0),(2,0),(1,1),(0,3)];ro=lambda r,t:np.frombuffer(bytes(B[r[0]:r[0]+r[1]*np.dtype(t).itemsize]),t).copy()
def zapis(r,a):B[r[0]:r[0]+a.nbytes]=a.tobytes()
for o in J['osoby']:
    X=np.array([np.array(m).reshape(4,4).T for m in o['kosti']])[:,:3,3];per=o['n'] in('bunda','vesta','tricko','zena');zpr=''
    for li,L in enumerate(o['lod']):
        p=ro(L['p'],np.int16).reshape(-1,3)/12000.;nr=ro(L['n'],np.int8).reshape(-1,4);N=nr[:,:3]/127.;m=nr[:,3];uv=ro(L['u'],np.uint16).reshape(-1,2)/65535.;ix=ro(L['i'],np.uint16).reshape(-1,3)
        # švy v textuře mají na stejném místě víc bodů, posouvat se musí spolu
        _,kde=np.unique(np.round(p*3000).astype(int),axis=0,return_inverse=True);kde=kde.ravel();Nn=np.zeros((kde.max()+1,3));np.add.at(Nn,kde,N);Nn/=np.maximum(np.linalg.norm(Nn,axis=1,keepdims=True),1e-6);Ns=Nn[kde]
        bunka=(uv*[TW,TH]/512).astype(int);kuze=(m==0)&np.array([(a,c) in KUZE for a,c in bunka]);q=p.copy()
        # temeno pod vlasy: kde nad kůží leží vlasy, kůže ustoupí dovnitř, jinak prosvítá v plackách
        vl=ix[np.isin(m[ix[:,0]],(30,31))&(p[ix[:,0],1]>X[ID['Neck']][1]+.06)];vl=vl[m[vl[:,0]]==31];hv=np.where(kuze&(p[:,1]>X[ID['Head']][1]-.03))[0];c0=0
        if len(vl) and li<2:
            A,E1,E2=p[vl[:,0]],p[vl[:,1]]-p[vl[:,0]],p[vl[:,2]]-p[vl[:,0]];U=uv[vl]
            st_=X[ID['Head']]+np.array([0,.075,.01]) # paprsek od středu hlavy
            for i in hv:
                d=nz(p[i]-st_);R=np.linalg.norm(p[i]-st_);pv=np.cross(d,E2);de=(E1*pv).sum(1);ok=np.abs(de)>1e-9;de=np.where(ok,de,1);s=st_-A;u=(s*pv).sum(1)/de;qv=np.cross(s,E1);v=(d*qv).sum(1)/de;t=(E2*qv).sum(1)/de;g=ok&(u>=-.02)&(v>=-.02)&(u+v<=1.02)&(t>R-.03)&(t<R+.05)
                if not g.any():continue
                w=np.where(g)[0];al=[T[min(TH-1,int(y*TH)),min(TW-1,int(x*TW)),3] for x,y in (U[w,0]*(1-u[w]-v[w])[:,None]+U[w,1]*u[w][:,None]+U[w,2]*v[w][:,None])];w=[a for a,z in zip(w,al) if z>90]
                if w:
                    r=min(t[w])-.012
                    if r<R:q[i]=st_+d*r;c0+=1
        if per: # pracovní oděv není neopren: volnější nohavice, rukávy a vesta, boty s objemem
            lat=(m==0)&~kuze&(bunka[:,1]<4);y=p[:,1];ko=X[ID['LeftLeg']][1];kt=X[ID['LeftFoot']][1];pas=X[ID['Hips']][1];ruk=np.abs(p[:,0])>np.abs(X[ID['LeftArm']][0])+.02
            d=np.where(y<pas-.02,np.interp(y,[kt-.02,kt+.12,ko,pas-.12,pas],[.021,.020,.014,.007,.004]),np.interp(y,[pas,pas+.06,pas+.30,pas+.45],[.006,.016,.010,.006]));d=np.where(ruk,.008,d)
            if o['n']=='zena':d=np.where(ruk,.007,d*1.15)
            q[lat]+=Ns[lat]*d[lat,None]*np.array([1,.25,1]);bt=(m==0)&~kuze&(bunka[:,1]>=4)&(y<kt+.10);q[bt]+=Ns[bt]*np.array([.010,.008,.012]);zpr+=f' boty {bt.sum()}'
            q[:,1]=np.maximum(q[:,1],np.minimum(p[:,1],0.0)) 
        zapis(L['p'],np.round(np.clip(q*12000,-32767,32767)).astype(np.int16));zpr+=f' lod{li}: vlasy {c0}'
    print(o['n'],zpr)
B=B[:po];J['pohyb']=[po,int(D2.size)];B+=D2.tobytes();h_=json.dumps(J,separators=(',',':')).encode();h_+=b' '*((-4-len(h_))%4)
open(sys.argv[2],'wb').write(gzip.compress(struct.pack('<I',len(h_))+h_+bytes(B),9,mtime=0));print('hotovo')
