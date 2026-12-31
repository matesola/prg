# Pohyby postav: nahrávky CMU (mocap.cs.cmu.edu) převedené na naši kostru a signály navigátora podle ICAO Annex 2, dodatek 1.
# Každý snímek: 22 kvaternionů (otočení kosti proti klidové póze) a posun pánve v délkách nohy. python3 -I pohyb.py
import json,sys,os,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from bvh import cti,svet
O='/tmp/lide/out/';J=json.load(open(O+'lide.json'));K=J['kost'];ID={k:i for i,k in enumerate(K)};FPS=20
REF=next(o for o in J['osoby'] if o['n']=='vesta');RM=np.array([np.array(m).reshape(4,4).T for m in REF['kosti']]);H=RM[:,:3,3]
PAR=dict(Spine='Hips',Spine1='Spine',Spine2='Spine1',Neck='Spine2',Head='Neck',LeftShoulder='Spine2',LeftArm='LeftShoulder',LeftForeArm='LeftArm',LeftHand='LeftForeArm',RightShoulder='Spine2',RightArm='RightShoulder',RightForeArm='RightArm',RightHand='RightForeArm',LeftUpLeg='Hips',LeftLeg='LeftUpLeg',LeftFoot='LeftLeg',LeftToeBase='LeftFoot',RightUpLeg='Hips',RightLeg='RightUpLeg',RightFoot='RightLeg',RightToeBase='RightFoot')
P=[ID[PAR[k]] if k in PAR else -1 for k in K];nz=lambda v:v/np.linalg.norm(v)
LEN=np.linalg.norm(H[ID['LeftLeg']]-H[ID['LeftUpLeg']])+np.linalg.norm(H[ID['LeftFoot']]-H[ID['LeftLeg']])
SRC=dict(Hips='Hips',Spine='LowerBack',Spine1='Spine',Spine2='Spine1',Neck='Neck1',Head='Head',LeftShoulder='LeftShoulder',LeftArm='LeftArm',LeftForeArm='LeftForeArm',LeftHand='LeftHand',RightShoulder='RightShoulder',RightArm='RightArm',RightForeArm='RightForeArm',RightHand='RightHand',LeftUpLeg='LeftUpLeg',LeftLeg='LeftLeg',LeftFoot='LeftFoot',LeftToeBase='LeftToeBase',RightUpLeg='RightUpLeg',RightLeg='RightLeg',RightFoot='RightFoot',RightToeBase='RightToeBase')
DITE=dict(LeftArm='LeftForeArm',LeftForeArm='LeftHand',LeftUpLeg='LeftLeg',LeftLeg='LeftFoot',RightArm='RightForeArm',RightForeArm='RightHand',RightUpLeg='RightLeg',RightLeg='RightFoot')
def mezi(a,b):
    a,b=nz(a),nz(b);v=np.cross(a,b);c=a@b;k=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+k+k@k/(1+c)
def rot(o,t):
    o=nz(np.array(o,float));k=np.array([[0,-o[2],o[1]],[o[2],0,-o[0]],[-o[1],o[0],0]]);return np.eye(3)+np.sin(t)*k+(1-np.cos(t))*k@k
def kv(R): # matice → kvaternion
    q=np.zeros((*R.shape[:-2],4));m=R;t=m[...,0,0]+m[...,1,1]+m[...,2,2]
    for ix in np.ndindex(R.shape[:-2]):
        a=R[ix];w=np.array([1+a[0,0]+a[1,1]+a[2,2],1+a[0,0]-a[1,1]-a[2,2],1-a[0,0]+a[1,1]-a[2,2],1-a[0,0]-a[1,1]+a[2,2]]);i=int(w.argmax());s=2*np.sqrt(max(w[i],1e-9))
        q[ix]=[[(a[2,1]-a[1,2])/s,(a[0,2]-a[2,0])/s,(a[1,0]-a[0,1])/s,s/4],[s/4,(a[0,1]+a[1,0])/s,(a[0,2]+a[2,0])/s,(a[2,1]-a[1,2])/s],[(a[0,1]+a[1,0])/s,s/4,(a[1,2]+a[2,1])/s,(a[0,2]-a[2,0])/s],[(a[0,2]+a[2,0])/s,(a[1,2]+a[2,1])/s,s/4,(a[1,0]-a[0,1])/s]][i]
    return q
def mt(q):
    x,y,z,w=np.moveaxis(q,-1,0);return np.stack([np.stack([1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],-1),np.stack([2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],-1),np.stack([2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)],-1)],-2)
def spoj(q): # kvaterniony v čase bez přeskoků znaménka
    q=q.copy()
    for i in range(1,len(q)):
        s=np.sign((q[i]*q[i-1]).sum(-1,keepdims=True));s[s==0]=1;q[i]*=s
    return q
def nahravka(f,od,do_,hlava=.24,srovnej=True):
    J_,M,dt=cti(f'/tmp/lide/bvh/{f}.bvh');R,Q=svet(J_,M);jm={q['n']:i for i,q in enumerate(J_)};n0,n1=int(od/dt)+1,min(len(M)-1,int(do_/dt));t=np.arange(n0,n1,1/(FPS*dt)).astype(int);S=np.zeros((len(t),22,3,3))
    leg=np.linalg.norm(J_[jm['LeftLeg']]['o'])+np.linalg.norm(J_[jm['LeftFoot']]['o'])
    C={}
    for k in K:
        d=DITE.get(k);C[k]=np.eye(3) if not d else mezi(H[ID[d]]-H[ID[k]],J_[jm[SRC[d]]]['o'])
    C['LeftHand']=C['LeftForeArm'];C['RightHand']=C['RightForeArm']
    for k in K:S[:,ID[k]]=R[t][:,jm[SRC[k]]]@C[k]
    if hlava:S[:,ID['Neck']]=S[:,ID['Neck']]@rot([1,0,0],-hlava*.4);S[:,ID['Head']]=S[:,ID['Head']]@rot([1,0,0],-hlava)
    hip=Q[t][:,0]/leg
    if srovnej:
        # dopředu je tam, kam se jde, nebo kam hledí pánev
        v=hip[-1]-hip[0];v[1]=0;f_=R[t][:,0,:,2].mean(0);v=v if np.linalg.norm(v)>.6 else f_;a=np.arctan2(v[0],v[2]);Y=rot([0,1,0],-a);S=Y@S;hip=(Y@hip.T).T
    hip=hip-np.array([hip[0,0],0,hip[0,2]]);return spoj(kv(S)),hip
def smycka(q,h,mn,mx,krok=False): # najde nejhladší uzavřenou smyčku a konec prolne do začátku
    n=len(q);b=(1e9,0,0);vah=np.ones(22);vah[[ID['LeftHand'],ID['RightHand'],ID['Head']]]=.4
    for a in range(0,max(1,n-int(mn*FPS)-7)):
        for e in range(a+int(mn*FPS),min(n-6,a+int(mx*FPS)+1)):
            d=sum(((1-np.abs((q[a+i]*q[e+i]).sum(-1)))*vah).sum() for i in(0,3,5))
            if d<b[0]:b=(d,a,e)
    d,a,e=b;m=e-a;x=q[a:e].copy();y=h[a:e].copy();v=(h[e]-h[a])/m if krok else np.zeros(3);v=np.array([v[0],0,v[2]]);B=6
    for i in range(B): # začátek prolnutý s pokračováním za koncem
        w=1-i/B;s=np.sign((q[a+i]*q[e+i]).sum(-1,keepdims=True));z=q[a+i]*(1-w)+q[e+i]*s*w;x[i]=z/np.linalg.norm(z,axis=-1,keepdims=True);y[i]=y[i]*(1-w)+(h[e+i]-(h[e]-h[a])*np.array([1,0,1]))*w
    y=y-np.outer(np.arange(m),v);y[:,[0,2]]-=y[:,[0,2]].mean(0);print(f'  smyčka {m/FPS:.2f} s, rozdíl {d:.3f}, rychlost {np.linalg.norm(v)*FPS*LEN:.2f} m/s');return x,y,np.linalg.norm(v)*FPS
def fk(S,hip): # polohy kloubů referenční postavy
    X=np.zeros((22,3));X[0]=hip
    for i in range(1,22):X[i]=X[P[i]]+S[P[i]]@(H[i]-H[P[i]])
    return X
ram=lambda d,p:(lambda z:np.stack([d,np.cross(z,d),z],-1))(nz(np.cross(d,p)))
def paze(S,strana,cil,pol,dlan=None): # obě části paže tak, aby zápěstí došlo do cíle; pol je směr lokte
    A,F,Ha=[ID[strana+x] for x in('Arm','ForeArm','Hand')];X=fk(S,S_hip[0]);a=X[A];l1=np.linalg.norm(H[F]-H[A]);l2=np.linalg.norm(H[Ha]-H[F]);v=np.array(cil,float)-a;d=min(np.linalg.norm(v),(l1+l2)*.995);u=nz(v);c=(l1*l1+d*d-l2*l2)/(2*l1*d);p=np.array(pol,float);p=nz(p-u*(p@u));e=a+u*l1*c+p*l1*np.sqrt(max(0,1-c*c));w=a+u*d
    r1,r2=nz(H[F]-H[A]),nz(H[Ha]-H[F]);z=np.array([0,0,-1.]);t1,t2=nz(e-a),nz(w-e);pp=p if abs(t1@p)<.98 else np.array([0,0,-1.]);S[A]=ram(t1,pp)@ram(r1,z).T;S[F]=ram(t2,pp)@ram(r2,z).T;S[Ha]=S[F]@(rot(r2,dlan) if dlan else np.eye(3))
S_hip=[None]
KLIPY=[];DATA=[]
def klip(n,q,h,rych=0,smyc=1):
    if smyc:q=np.concatenate([q,q[:1]*np.sign((q[:1]*q[-1:]).sum(-1,keepdims=True))]);h=np.concatenate([h,h[:1]])
    q=spoj(q);KLIPY.append(dict(n=n,od=sum(len(d) for d in DATA),n_=len(q)-1,v=round(float(rych),4),s=smyc));DATA.append(np.concatenate([np.round(q*32767).reshape(len(q),-1),np.round((h-np.array([0,1.0,0]))*16000)],1).astype(np.int16));print(n,len(q))
q,h=nahravka('07_01',.3,2.6);x=smycka(q,h,.8,1.3,True);klip('chuze',*x)
q,h=nahravka('82_11',1.5,4.4);x=smycka(q,h,.8,1.4,True);klip('chuze2',*x)
q,h=nahravka('07_12',.3,2.2);x=smycka(q,h,.7,1.2,True);klip('svizne',*x)
q,h=nahravka('70_01',2.4,6.0);x=smycka(q,h,.9,1.4,True);klip('skufrem',*x)
q,h=nahravka('77_02',.6,7.7,.5);zq,zh,_=smycka(q,h,4.5,6.4);klip('stoj',zq,zh)
q,h=nahravka('40_10',6,27);x=smycka(q,h,9,14);klip('ceka',*x)
q,h=nahravka('40_11',12,36);x=smycka(q,h,9,14);klip('ceka2',*x)
q,h=nahravka('79_36',.3,4.2);klip('telefon',*smycka(q,h,2.4,3.6))
q,h=nahravka('26_10',.6,5.4,0);klip('ohne',q,h,0,0)
# ---- ručně stavěné: nohy a trup z klidného stoje, paže podle předpisu
def stavba(T,f,n=None):
    n=n or int(T*FPS);Q=[];Hh=[]
    for i in range(n):
        j=int(i/n*len(zq));S=mt(zq[j]).copy();h=zh[j].copy();S_hip[0]=np.array([h[0]*LEN,H[0][1]+(h[1]-zh[:,1].mean())*LEN,h[2]*LEN]);r=f(i/n,S,h)
        Q.append(kv(S));Hh.append(h)
    return spoj(np.array(Q)),np.array(Hh)
ram_=lambda s:H[ID[s+'Arm']]
def vpred(k,S,h): # „jeďte rovně“: paže do stran, lokty ohnuté, předloktí kývou od hrudi k hlavě
    a=.5-.5*np.cos(k*2*np.pi);
    for s,z in(('Left',1),('Right',-1)):
        b=ram_(s);paze(S,s,[b[0]+z*(.34-.10*a),b[1]-.02+.42*a,.30-.12*a],[z,-.35,-.25])
def stop(k,S,h): # „stůjte“: z roviny ramen pomalu nad hlavu, až se tyčky zkříží
    a=np.clip(k*1.9,0,1);a=a*a*(3-2*a);t=np.radians(4+84*a)
    for s,z in(('Left',1),('Right',-1)):
        b=ram_(s);paze(S,s,[b[0]*(1-a)+z*(.54*np.cos(t)+.075*a),b[1]+(.54-.09*a)*np.sin(t),.05+.07*a],[z,-.4+.3*a,-.3])
def spalky(k,S,h): # „špalky založeny“: paže nad hlavou, tyčky k sobě
    a=.5-.5*np.cos(k*4*np.pi)
    for s,z in(('Left',1),('Right',-1)):
        b=ram_(s);paze(S,s,[z*(.10+.20*(1-a)),b[1]+.47,.10],[z,-.1,-.3])
def kridlo(k,S,h): # doprovod konce křídla: pravá tyčka nahoru, levá dolů k tělu
    b=ram_('Right');paze(S,'Right',[b[0]-.12,b[1]+.46+.02*np.sin(k*2*np.pi),.10],[-1,-.2,-.3]);b=ram_('Left');paze(S,'Left',[b[0]+.10+.05*np.sin(k*2*np.pi),b[1]-.50,.10],[1,0,-1])
def pult(k,S,h): # obsluha plnicího panelu nebo ovládání pásu
    y=.05*np.sin(k*4*np.pi);b=ram_('Right');paze(S,'Right',[b[0]+.02,b[1]-.12+y,.42],[-.5,-1,0]);b=ram_('Left');paze(S,'Left',[b[0]-.05,b[1]-.26,.38],[.5,-1,0]);S[ID['Head']]=rot([1,0,0],.22)@S[ID['Head']]
def kufr(k,S,h): # překládání zavazadla z levé strany (vozík) na pravou (pás); vykládka je totéž pozpátku
    C=[(0,.0,-.15,.98,.30),(.10,1,.52,.80,.34),(.20,1,.50,.92,.34),(.36,.25,.22,1.06,.42),(.52,-.8,-.44,.98,.38),(.62,-1,-.56,.84,.34),(.72,-.7,-.42,1.02,.32),(.86,-.1,-.05,1.02,.32),(1,0,-.15,.98,.30)]
    i=max(j for j,c in enumerate(C[:-1]) if c[0]<=k);a,b=C[i],C[i+1];w=(k-a[0])/(b[0]-a[0]);w=w*w*(3-2*w);_,o,x,y,z=[a[j]*(1-w)+b[j]*w for j in range(5)]
    nese=.12<k<.62;dol=np.clip((.98-y)/.18,0,1);h[1]-=.035*dol;S_hip[0][1]-=.035*dol*LEN
    for kk,u in(('Hips',.22),('Spine',.38),('Spine1',.55),('Spine2',.72),('Neck',.8),('Head',.9),('LeftShoulder',.72),('RightShoulder',.72)):S[ID[kk]]=rot([0,1,0],u*o*1.05)@rot([1,0,0],(.08+.34*dol)*(0 if kk=='Hips' else 1)*(1 if kk not in('Neck','Head') else .8))@S[ID[kk]]
    s=np.array([np.cos(o*.75),0,-np.sin(o*.75)]);c=np.array([x,y,z*(1-.35*abs(o))+.06]);r=.21 if nese else .27
    if not nese:c=c*np.array([1,1,1])+np.array([0,.0,0])
    for st,zz in(('Left',1),('Right',-1)):paze(S,st,c+s*r*zz,[zz*.6,-1,-.5])
def sedi(k,S,h): # řidič: kolena ohnutá, ruce na volantu
    for s,z in(('Left',1),('Right',-1)):
        u,l,f=[ID[s+x] for x in('UpLeg','Leg','Foot')];S[u]=mezi(H[l]-H[u],[z*.12,-.10,1]);S[l]=mezi(H[f]-H[l],[z*.02,-1,.38]);S[f]=S[ID[s+'ToeBase']]=np.eye(3)
        b=ram_(s);paze(S,s,[z*.165,b[1]-.30+z*.02*np.sin(k*2*np.pi),b[2]+.43],[z*.7,-1,-.2])
    for kk in('Spine','Spine1','Spine2'):S[ID[kk]]=rot([1,0,0],-.06)@S[ID[kk]]
    S[ID['Head']]=rot([0,1,0],.22*np.sin(k*2*np.pi)*np.sin(k*6*np.pi))@S[ID['Head']]
    S[ID['Hips']]=S[ID['Hips']];global SED;SED=np.linalg.norm(H[ID['LeftFoot']]-H[ID['LeftLeg']])
klip('vpred',*stavba(1.7,vpred));klip('stop',*stavba(5,stop),0,0);klip('spalky',*stavba(2.4,spalky));klip('kridlo',*stavba(4,kridlo));klip('pult',*stavba(5,pult));klip('kufr',*stavba(5,kufr));klip('sedi',*stavba(7,sedi))
D=np.concatenate(DATA);D.tofile(O+'pohyb.bin');json.dump(dict(fps=FPS,klipy=KLIPY,rodic=P,delka=round(float(LEN),4)),open(O+'pohyb.json','w'));print(D.shape,D.nbytes)
