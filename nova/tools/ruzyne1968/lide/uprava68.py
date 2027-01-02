# Temeno pod vlasy a volnější pracovní oděv: postup z tools/lide/klid.py, jen pro dvě postavy obsluhy. python3 -I uprava68.py VSTUP.bin VÝSTUP.bin ARCH.webp
import gzip,json,struct,sys,numpy as np
from PIL import Image
R=gzip.open(sys.argv[1]).read();n=struct.unpack('<I',R[:4])[0];J=json.loads(R[4:4+n]);B=bytearray(R[4+n:]);T=np.asarray(Image.open(sys.argv[3]).convert('RGBA'));TH,TW=T.shape[:2];ID={k:i for i,k in enumerate(J['kost'])};BK=json.load(open(sys.argv[4]));bu=lambda k:(BK[k][0]//512,BK[k][1]//512);KUZE=[bu(k) for k in BK if k.startswith('kuze')];SAT=bu('clothes-male_casualsuit01')
DITE=.66,1.24 # kluk: dospělé tělo zmenšené, hlava poměrně větší
nz=lambda v:v/max(np.linalg.norm(v),1e-9);ro=lambda r,t:np.frombuffer(bytes(B[r[0]:r[0]+r[1]*np.dtype(t).itemsize]),t).copy()
def zapis(r,a):B[r[0]:r[0]+a.nbytes]=a.tobytes()
for o in J['osoby']:
    X=np.array([np.array(m).reshape(4,4).T for m in o['kosti']])[:,:3,3];zpr=''
    for li,L in enumerate(o['lod']):
        p=ro(L['p'],np.int16).reshape(-1,3)/12000.;nr=ro(L['n'],np.int8).reshape(-1,4);N=nr[:,:3]/127.;m=nr[:,3];uv=ro(L['u'],np.uint16).reshape(-1,2)/65535.;ix=ro(L['i'],np.uint16).reshape(-1,3)
        _,kde=np.unique(np.round(p*3000).astype(int),axis=0,return_inverse=True);kde=kde.ravel();Nn=np.zeros((kde.max()+1,3));np.add.at(Nn,kde,N);Nn/=np.maximum(np.linalg.norm(Nn,axis=1,keepdims=True),1e-6);Ns=Nn[kde]
        bun=(uv*[TW,TH]/512).astype(int);je=lambda l:np.array([(a,c) in l for a,c in bun]);kuze=(m==0)&je(KUZE);q=p.copy();c0=0
        vl=ix[np.isin(m[ix[:,0]],(30,31))&(p[ix[:,0],1]>X[ID['Neck']][1]+.06)];vl=vl[m[vl[:,0]]==31];hv=np.where(kuze&(p[:,1]>X[ID['Head']][1]-.03))[0]
        if len(vl) and li<2:
            A,E1,E2=p[vl[:,0]],p[vl[:,1]]-p[vl[:,0]],p[vl[:,2]]-p[vl[:,0]];U=uv[vl];st=X[ID['Head']]+np.array([0,.075,.01])
            for i in hv:
                d=nz(p[i]-st);r0=np.linalg.norm(p[i]-st);pv=np.cross(d,E2);de=(E1*pv).sum(1);ok=np.abs(de)>1e-9;de=np.where(ok,de,1);s=st-A;u=(s*pv).sum(1)/de;qv=np.cross(s,E1);v=(d*qv).sum(1)/de;t=(E2*qv).sum(1)/de;g=ok&(u>=-.02)&(v>=-.02)&(u+v<=1.02)&(t>r0-.03)&(t<r0+.05)
                if not g.any():continue
                w=np.where(g)[0];al=[T[min(TH-1,int(y*TH)),min(TW-1,int(x*TW)),3] for x,y in (U[w,0]*(1-u[w]-v[w])[:,None]+U[w,1]*u[w][:,None]+U[w,2]*v[w][:,None])];w=[a for a,z in zip(w,al) if z>90]
                if w:
                    r=min(t[w])-.012
                    if r<r0:q[i]=st+d*r;c0+=1
        # plátěné montérky: volnější nohavice, sed i košile
        lat=(m>=10)&(m<30)&je([SAT]);y=p[:,1];ko=X[ID['LeftLeg']][1];kt=X[ID['LeftFoot']][1];pas=X[ID['Hips']][1];ruk=np.clip((np.abs(p[:,0])-np.abs(X[ID['LeftArm']][0])+.05)/.12,0,1)
        vol=o['n'] in('mont1','mont2');d=np.where(m<20,np.interp(y,[pas-.05,pas+.05,pas+.12,pas+.30,pas+.45],[.004,.006,.022,.014,.004]),np.interp(y,[kt-.02,kt+.12,ko,pas-.12,pas+.1],[.030,.027,.022,.016,.008]));d=np.where(y>pas+.12,d*(1-ruk)+.007*ruk,d)
        if vol:q[lat]+=Ns[lat]*d[lat,None]*np.array([1,.25,1]);
        if o['z']: # šaty o chlup volnější, ať výstřihem neprosvítá tělo; okraj ponožky schovat do kotníku
            sz=(m>=10)&(m<30);q[sz]+=Ns[sz]*.007;cs=BK['clothes-shoes04z'];by=(uv*[TW,TH]);bt=(m==0)&(by[:,0]>=cs[0])&(by[:,0]<cs[0]+cs[2])&(by[:,1]>=cs[1])&(by[:,1]<cs[1]+cs[2])&(y>kt+.005);q[bt]-=Ns[bt]*np.interp(y[bt],[kt+.005,kt+.03],[.003,.009])[:,None]
            tel=(m==0)&kuze&(y>X[ID['Spine1']][1])&(y<X[ID['Neck']][1]-.02)&(np.abs(p[:,0])<.17);q[tel]-=Ns[tel]*.008
            lem=y[sz].min();steh=(m==0)&kuze&(y>lem+.035)&(y<X[ID['Spine1']][1]+.01)&(np.abs(p[:,0])<.24);ko_=np.where(p[:,0]>0,1,-1)*abs(X[ID['LeftUpLeg']][0]);q[steh,0]=ko_[steh]+(q[steh,0]-ko_[steh])*.72;q[steh,2]*=.72
        q[:,1]=np.maximum(q[:,1],np.minimum(p[:,1],0.0));
        if o['n']=='dite':
            si=ro(L['s'],np.uint8).reshape(-1,4);sw=ro(L['w'],np.uint8).reshape(-1,4)/255.;wh=((si==ID['Head'])*sw).sum(1);hj=X[ID['Head']];q=hj+(q-hj)*(1+(DITE[1]-1)*wh[:,None]);q*=DITE[0]
        zapis(L['p'],np.round(np.clip(q*12000,-32767,32767)).astype(np.int16));zpr+=f' lod{li}: vlasy {c0}, látka {lat.sum()}'
    if o['n']=='dite':
        for m_ in o['kosti']:m_[12]*=DITE[0];m_[13]*=DITE[0];m_[14]*=DITE[0]
    print(o['n'],zpr)
h=json.dumps(J,separators=(',',':')).encode();h+=b' '*((-4-len(h))%4);open(sys.argv[2],'wb').write(gzip.compress(struct.pack('<I',len(h))+h+bytes(B),9,mtime=0))
