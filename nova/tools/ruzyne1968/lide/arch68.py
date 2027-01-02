# Lidé 1968: upravená kopie tools/lide/arch.py, sedm postav, arch 2048 × 1536. Montérky v jednom tónu, květy a puntíky na šatech, pruhy na tričku.
# Složí díly postav do jedné sítě na osobu a jednoho archu textur. Pracovní oděv se maluje podle tvaru těla: každý bod textury ví, kde na postavě leží.
# python3 -I arch.py  (vstup /tmp/lide/out/postavy.*, výstup /tmp/lide/out/lide.{json,bin}, arch.webp)
import json,numpy as np
from PIL import Image,ImageFilter
O='/tmp/lide/out/';A='/tmp/lide/hfr/assets/human/'
J=json.load(open(O+'postavy.json'));B=open(O+'postavy.bin','rb').read();MAN=json.load(open(A+'manifest.json'));PX={p['kind']+'-'+p['id']:p for p in MAN['proxies']}
rd=lambda r,t:np.frombuffer(B,t,r[1],r[0])
KOST=['Hips','Spine','Spine1','Spine2','Neck','Head','LeftShoulder','LeftArm','LeftForeArm','LeftHand','RightShoulder','RightArm','RightForeArm','RightHand','LeftUpLeg','LeftLeg','LeftFoot','LeftToeBase','RightUpLeg','RightLeg','RightFoot','RightToeBase']
W,H=2048,1536;arch=np.zeros((H,W,4),np.float32);arch[...,3]=1
velke=iter([(x*512,y*512,512) for y in range(3) for x in range(4)][:9]);male=iter([(512+x*256,1024+y*256,256) for y in range(2) for x in range(6)]);bunky={}
def tex(f,n):
    im=Image.open(A+f).convert('RGBA');return np.asarray(im.resize((n,n),Image.LANCZOS),np.float32)/255
def bunka(key,f,vel):
    if key in bunky:return bunky[key]
    x,y,n=next(velke if vel else male);t=tex(f,n).copy();bunky[key]=(x,y,n,t);return bunky[key]
rot=lambda a,t:(lambda x,y,z,c,s:np.array([[c+x*x*(1-c),x*y*(1-c)-z*s,x*z*(1-c)+y*s],[y*x*(1-c)+z*s,c+y*y*(1-c),y*z*(1-c)-x*s],[z*x*(1-c)-y*s,z*y*(1-c)+x*s,c+z*z*(1-c)]]))(*a,np.cos(t),np.sin(t))
def rastr(uv,ix,data,n): # data na vrcholech → mapa v textuře
    M=np.full((n,n,data.shape[1]),np.nan,np.float32);q=uv*n
    for t in ix:
        a,b,c=q[t];x0,y0=np.floor(np.minimum(np.minimum(a,b),c)-1).astype(int);x1,y1=np.ceil(np.maximum(np.maximum(a,b),c)+1).astype(int);x0,y0=max(x0,0),max(y0,0);x1,y1=min(x1,n),min(y1,n)
        if x1<=x0 or y1<=y0:continue
        X,Y=np.meshgrid(np.arange(x0,x1)+.5,np.arange(y0,y1)+.5);d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if abs(d)<1e-9:continue
        u=((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/d;v=((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/d;e=.9/max(np.sqrt(abs(d)),1.);k=(u>-e)&(v>-e)&(u+v<1+e);z=M[y0:y1,x0:x1];z[k]=((1-u-v)[...,None]*data[t[0]]+u[...,None]*data[t[1]]+v[...,None]*data[t[2]])[k]
    return M
def slozky(ix,n): # souvislé kusy střihu
    p=np.arange(n)
    def f(a):
        while p[a]!=a:p[a]=p[p[a]];a=p[a]
        return a
    for a,b,c in ix:
        x,y,z=f(a),f(b),f(c);p[y]=x;p[f(z)]=x
    return np.array([f(i) for i in range(n)])
c_id=lambda uv,ix,c,n:np.round(np.nan_to_num(rastr(uv,ix,c[:,None].astype(np.float32),n)[...,0],nan=-1)).astype(int)
lum=lambda t:t[...,:3]@np.array([.3,.59,.11],np.float32)
hexa=lambda h:np.array([int(h[i:i+2],16)/255 for i in(1,3,5)],np.float32)
ZLUTA,MODRA,PRUH,KALHOTY=hexa('#d9ea1c'),hexa('#1c2536'),hexa('#c9ccc8'),hexa('#232a38')
OUT=[];blob=[];off=0
def put(a):
    global off
    b=a.tobytes();blob.append(b);o=off;off+=len(b);return[o,int(a.size)]
for P in J:
    K=P['kosti'];jm=[k['n'] for k in K];Mk=[np.array(k['m']).reshape(4,4).T for k in K];hl=np.array([m[:3,3] for m in Mk]);kid={n:i for i,n in enumerate(jm)}
    # prsty volně sevřené: matice prstů zapečené do sítě, váhy pak přejdou na ruku
    F=[np.eye(4) for _ in K]
    for s in('Left','Right'):
        h,i1,p1,m1=[hl[kid[s+'Hand'+x]] for x in('','Index1','Pinky1','Middle1')];d=(m1-h)/np.linalg.norm(m1-h);sir=(i1-p1)/np.linalg.norm(i1-p1);nor=np.cross(d,sir);nor/=np.linalg.norm(nor)
        if nor@np.array([-np.sign(h[0]),-.5,0])<0:nor=-nor
        osa=np.cross(d,nor);osa/=np.linalg.norm(osa)
        for f in('Index','Middle','Ring','Pinky','Thumb'):
            for i in(1,2,3):
                k=kid[s+'Hand'+f+str(i)];t={'Thumb':(.12,.25,.3)}.get(f,(.55,.7,.4))[i-1];R=np.eye(4);R[:3,:3]=rot(osa,t);T=np.eye(4);T[:3,3]=hl[k];Ti=np.eye(4);Ti[:3,3]=-hl[k];F[k]=F[K[k]['p']]@T@R@Ti
    na=np.zeros(len(K),int)
    for i,k in enumerate(K):
        j=i
        while K[j]['n'] not in KOST:j=K[j]['p']
        na[i]=KOST.index(K[j]['n'])
    F=np.array(F);acc=dict(p=[],n=[],uv=[],m=[],si=[],sw=[],ix=[],d=[]);base=0;mal=P['mal'];telo_top=hl[kid['Neck']][1];kyc=hl[kid['Hips']][1]
    for di,D in enumerate(P['dily']):
        n=D['n'];p=rd(D['p'],np.float32).reshape(-1,3).copy();nr=rd(D['nr'],np.float32).reshape(-1,3).copy();uv=rd(D['uv'],np.float32).reshape(-1,2).copy();si=rd(D['si'],np.uint16).reshape(-1,4);sw=rd(D['sw'],np.float32).reshape(-1,4);sw=sw/np.maximum(sw.sum(1,keepdims=True),1e-6);ix=rd(D['ix'],np.uint32).reshape(-1,3).astype(int)
        Mv=(F[si]*sw[...,None,None]).sum(1);p=np.einsum('nij,nj->ni',Mv[:,:3,:3],p)+Mv[:,:3,3];nr=np.einsum('nij,nj->ni',Mv[:,:3,:3],nr);nr/=np.maximum(np.linalg.norm(nr,axis=1,keepdims=True),1e-6)
        # váhy na 22 kostí, nejvýš čtyři
        w=np.zeros((len(p),22),np.float32)
        for j in range(4):np.add.at(w,(np.arange(len(p)),na[si[:,j]]),sw[:,j])
        L=lambda *l:w[:,[KOST.index(x) for x in l]].sum(1)
        paze=L('LeftArm','LeftForeArm','RightArm','RightForeArm');ruce=L('LeftHand','RightHand');nohy=L('LeftUpLeg','LeftLeg','RightUpLeg','RightLeg');chod=L('LeftFoot','LeftToeBase','RightFoot','RightToeBase');hlava=L('Head','Neck')
        mat=np.zeros(len(p));dr=0
        if n=='body':
            b=bunka('kuze-'+P['kuze'],f"skins/{P['kuze']}_1k.webp",True);tr=ix
            ob=[d['n'] for d in P['dily']];kr=chod[tr].min(1)>.3;ix=tr[~kr] # nohy v botách nejsou vidět
            mat[(paze>.5)]=5;mat[(nohy+chod>.5)]=6
            if P['n'] in('zena1','zena2','dite'):mat[paze>.5]=0
            if P['z']:mat[nohy+chod>.5]=0
            q=mat[ix];mat_t=q.max(1)
        elif n.startswith('eyes'):b=bunka('oci',"textures/eyes-high-poly.webp",False);dr=1;k=np.array([(b[3][min(255,int(v*256)),min(255,int(u*256)),3]>.5) for u,v in np.clip(uv,0,.999)]);ix=ix[k[ix].all(1)]
        elif n.startswith('eyebrows'):b=bunka('oboci',"textures/eyebrows-eyebrow001.webp",False);mat[:]=3;dr=2
        elif n.startswith('hair'):b=bunka(n,PX[n]['texture'],False);mat[:]=3;dr=3
        elif 'shoes' in n:
            b=bunka(n+('z' if P['z'] else ''),PX[n]['texture'],False);dr=4
            if not P['z'] and not b[3][0,0,3]==.99:q_=b[3];q_[lum(q_)>.42,:3]=np.array([.13,.13,.15]);b[3][0,0,3]=.99 # tmavé ponožky
            if P['z'] and not b[3][0,0,3]==.99:
                q_=b[3];l_=lum(q_);so=l_>.42;q_[so,:3]=q_[so,:3]*0+np.array([.80,.60,.48]);b[3][0,0,3]=.99 # ponožka → punčocha

        else:
            nova=n not in bunky;b=bunka(n,PX[n]['texture'],P['n']!='dite');x,y,N,t=b
            if PX[n].get('tileable'):uv=uv-np.floor(uv.min(0));uv/=max(uv.max(),1e-3);t[...,:3]=.82
            c=c_=slozky(ix,len(p));kusy=np.zeros(len(p))
            for k in np.unique(c):
                s=c==k;kusy[s]=2 if p[s,1].min()<kyc*.62 and p[s,1].max()<kyc*1.25 else 1
            if 'dress' in n and 'jacket' not in n:kusy[:]=1
            if 'female_elegant' in n:kusy=np.where(p[:,1]<kyc*1.02,2,1)
            pm=rastr(uv,ix,np.c_[p,paze+ruce,kusy],N);ok=~np.isnan(pm[...,0]);l=lum(t);px,py,pz,pa,ku=[np.nan_to_num(pm[...,i]) for i in range(5)];ku=np.round(ku)
            rel=np.ones((N,N),np.float32);hl_=lambda s,gain:np.clip(1+(l-l[s].mean())/max(l[s].mean(),.05)*gain,.55,1.35) # záhyby látky z původní textury
            if mal:
                s1,s2=ok&(ku==1),ok&(ku==2);vy=py/telo_top
                c=np.zeros((N,N,3),np.float32);c[s2]=KALHOTY;r2=hl_(s2,.30);nad=telo_top-.02
                lytko=np.abs(py-kyc*.36)<.026;lytko|=np.abs(py-kyc*.46)<.026;pruhy=np.zeros((N,N),bool);pruhy|=s2&lytko
                if mal=='bunda':
                    c[s1]=ZLUTA;hem=s1&(pa<.4)&(py<kyc*1.0);c[hem]=MODRA;cuf=s1&(np.abs(px)>np.abs(hl[kid['LeftHand']][0])*.90);c[cuf]=MODRA
                    pruhy|=s1&(pa<.45)&((np.abs(py-kyc*1.13)<.027)|(np.abs(py-kyc*1.27)<.027));pruhy|=s1&(pa>.8)&(np.abs(np.abs(px)-np.abs(hl[kid['LeftForeArm']][0])*1.12)<.022);pruhy|=s1&(pa<.6)&(py>kyc*1.29)&(np.abs(np.abs(px)-.105)<.025)
                    # košile v rozhalence: vnitřek bundy je tmavý
                    ck=c_id(uv,ix,c_,N);kos=np.zeros((N,N),bool)
                    for k in np.unique(c_):
                        z=ok&(ck==k)
                        if z.any() and (t[z,0]>t[z,1]*1.25).mean()>.3:kos|=z
                    kos&=s1;c[kos]=MODRA;pruhy&=~kos;r1=hl_(s1,.25)
                else:
                    vest=s1&(pa<.52)&(np.abs(px)<(.205 if not P['z'] else .165))&~((np.abs(px)<.022+.40*np.clip(py-kyc*1.27,0,1))&(pz>.02)&(py>kyc*1.27));c[s1]=MODRA;c[vest]=ZLUTA
                    pruhy|=vest&((np.abs(py-kyc*1.10)<.027)|(np.abs(py-kyc*1.24)<.027));pruhy|=vest&(py>kyc*1.26)&(np.abs(np.abs(px)-(.115 if not P['z'] else .095))<.025);zip_=vest&(np.abs(px)<.006)&(pz>.02);c[zip_]=MODRA;r1=np.ones((N,N),np.float32)
                c[pruhy]=PRUH;t[...,:3]=np.where(ok[...,None],c*np.where(s2,r2,np.where(s1,r1,1))[...,None],t[...,:3]);mat[:]=0
                t[...,3]=np.where(pruhy,.8,1) # odrazový pruh se pozná podle průhlednosti
            elif nova and 'casualsuit' in n:
                mat=kusy.copy();g3=lambda a,r:np.asarray(Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)),np.float32)/255
                for ki,lo in((1,.72),(2,.74)):
                    s=ok&(ku==ki);f=np.where(s,l,0);hl=lambda q:g3(f,q)/np.maximum(g3(s.astype(np.float32),q),.05);v=hl(11);r=np.clip((l if ki==1 else hl(1.1)*.75+l*.25)/np.maximum(v,.03),lo,1.14);sir=np.clip(v/max(l[s].mean(),.05),.86,1.06);t[s,:3]=np.clip(.80*(1+(r-1)*.85)*(sir if ki==1 else .96+.04*sir),0,1)[s,None]
                # lemy: konec rukávu a nohavic, rozparek
                if P['n']=='dite':
                    s=ok&(ku==1);t[s,:3]=np.where((py[s]%.062<.022)[:,None],.34,.86)
                else:
                    sv=ok&(np.abs(px)<.006)&(pz>.02)&(py>kyc*1.0);t[sv,:3]*=.80
            else:
                mat=kusy.copy()
            if nova and "casualsuit" not in n:
                for ki in(1,2):
                    s=ok&(ku==ki)
                    if not s.any():continue
                    bar=(t[...,:3].max(-1)-t[...,:3].min(-1));zvl=s&(((l>.62)&('suit_3' in n or 'suit_2' in n or 'female_suit' in n))|((t[...,0]>.55)&(t[...,2]<.45)&('suit_3' in n)))
                    s=s&~zvl;g=np.clip(.80*(hl_(s,.55) if ki==2 else np.clip(hl_(s,.35),.7,1.04)),0,1);t[s,:3]=g[s,None]
                    if zvl.any(): # bílá košile a kravata zůstávají
                        vn=np.array([zvl[min(N-1,int(v*N)),min(N-1,int(u*N))] for u,v in np.clip(uv,0,.999)]);mat[vn]=0
            if nova and 'dress' in n: # látky šatů: drobné květy a puntíky podle snímků Marie Šechtlové z Ruzyně
                sir=np.arctan2(px,pz+.02)*.17*(1+np.clip(kyc*1.1-py,0,1)*.6);u_=np.stack([sir,py],-1)
                if 'shift' in n:
                    c_=np.floor(u_/.05);hh=np.modf(np.sin(c_[...,0]*12.9898+c_[...,1]*78.233)*43758.5453)[0];h2=np.modf(hh*91.7)[0];st=(c_+.5+np.stack([hh,h2],-1)*.28)*.05;d_=np.linalg.norm(u_-st,axis=-1);fl=(d_<.012+.008*np.abs(h2))
                else:
                    a_=u_/.034;r_=np.floor(a_[...,1]);x_=a_[...,0]+.5*(r_%2);d_=np.hypot(x_-np.floor(x_)-.5,a_[...,1]-r_-.5)*.034;fl=d_<.0085
                t[ok,:3]*=np.where(fl,1.16,.74)[ok][:,None]
            # okraje střihu rozlít, ať se v mipmapách nemíchá pozadí
            m=ok.copy();c3=t[...,:3].copy()
            for _ in range(10):
                s=np.zeros_like(c3);k=np.zeros((N,N,1),np.float32)
                for dx,dy in((1,0),(-1,0),(0,1),(0,-1)):
                    s+=np.roll(c3*m[...,None],(dy,dx),(0,1));k+=np.roll(m[...,None].astype(np.float32),(dy,dx),(0,1))
                nov=~m&(k[...,0]>0);c3[nov]=(s/np.maximum(k,1))[nov];m|=nov
            if mal:c3=np.asarray(Image.fromarray((np.clip(c3,0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.9)),np.float32)/255
            t[...,:3]=c3;t[~ok,3]=1;dr=5
        x,y,N,_=b;uv=(np.clip(uv,.002,.998)*N+np.array([x,y]))/np.array([W,H])
        o=np.argsort(-w,1)[:,:4];ww=np.take_along_axis(w,o,1);ww/=ww.sum(1,keepdims=True)
        for k,v in dict(p=p,n=nr,uv=uv,m=mat,si=o,sw=ww,d=np.full(len(p),dr)).items():acc[k].append(v)
        acc['ix'].append(ix+base);base+=len(p)
    a={k:np.concatenate(v) for k,v in acc.items()};po=np.unique(a['ix']);nn=np.full(base,-1);nn[po]=np.arange(len(po))
    OUT.append(dict(n=P['n'],z=P['z'],mal=mal,kosti=[Mk[kid[k]].T.reshape(-1).tolist() for k in KOST],p=put(a['p'][po].astype(np.float32)),nr=put(a['n'][po].astype(np.float32)),uv=put(a['uv'][po].astype(np.float32)),mat=put(a['m'][po].astype(np.float32)),dil=put(a['d'][po].astype(np.float32)),si=put(a['si'][po].astype(np.uint32)),sw=put(a['sw'][po].astype(np.float32)),ix=put(nn[a['ix']].astype(np.uint32))));print(P['n'],len(po),len(a['ix']))
# barevné vzorky pro doplňky a vzdálené postavy
VZ=['#ffffff','#1c2536','#d9ea1c','#101113','#c9ccc8','#ff8a1e','#e2231a','#3d4148','#7a5a3a','#d8d2c4','#1f5fa8','#8a8f94','#2f6b3c','#5b2b6d','#caa27e','#f4f1e8'];x,y,N=next(male);t=np.ones((N,N,4),np.float32)
for i,h in enumerate(VZ):t[i//4*64:i//4*64+64,i%4*64:i%4*64+64,:3]=hexa(h)
bunky['vzorky']=(x,y,N,t)
for x,y,N,t in bunky.values():arch[y:y+N,x:x+N]=t
im=Image.fromarray((np.clip(arch,0,1)*255).astype(np.uint8),'RGBA');im.save(O+'arch.webp',quality=82,alpha_quality=80,method=6,exact=True);im.convert('RGB').resize((1024,1280)).save(O+'arch.jpg')
json.dump({k:v[:3] for k,v in bunky.items()},open(O+'bunky.json','w'));json.dump(dict(kost=KOST,W=W,H=H,vz=[(bunky['vzorky'][0]),(bunky['vzorky'][1])],osoby=OUT,oci=bunky['oci'][:3]),open(O+'lide.json','w'));open(O+'lide.bin','wb').write(b''.join(blob))
