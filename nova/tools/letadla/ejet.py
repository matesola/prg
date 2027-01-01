# Embraer E-Jet a E-Jet E2 z modelu FlightGear E-jet-family-YV (YV3399, D-ECHO, GPL v2): python3 ejet.py 170|175|17L|190|195|290|295 -> tris a rig
# Nátěry dělá ejet_natery.py. Délky, rozvory, rozchody, výšky a rozpětí jsou z manuálů Embraeru (APM 1901, 2259, 5824), předloha je má o decimetry až metr jinak.
# E2 má trup a kýl z E190 a E195, křídlo, motory a výškovku z předlohy E175-E2. Motor PW1900G je proti ní zvětšený a posunutý dopředu podle bočních fotek PH-NXH a SP-LEA.
import sys,json,os,re
import xml.etree.ElementTree as ET
import numpy as np
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import stavba as B
from ac import load
FG='/tmp/fg/ejet/Models/';OUT='/tmp/fg/out/';W,HT,H=2048,704,1472
K=dict(lak=0,kov=1,guma=4,sklo=5,vetrak=6,vir=7)
# rozvor, nos -> hlavní kolo, celková délka, rozpětí, rozchod, výška ocasu
VAR={'170':dict(wb=10.6,f='170',nm=14.73,L=29.90,SP=26.00,tr=5.20,h=9.85,zg=-.09),'175':dict(wb=11.4,f='175',nm=15.53,L=31.68,SP=26.00,tr=5.20,h=9.86,zg=-.09),'17L':dict(wb=11.4,f='175',nm=15.53,L=31.68,SP=28.65,tr=5.20,h=9.86,zg=-.09),
 '190':dict(wb=13.83,f='190',nm=17.96,L=36.24,SP=28.72,tr=5.94,h=10.57,zg=.65),'195':dict(wb=14.64,f='195',nm=18.77,L=38.65,SP=28.72,tr=5.94,h=10.55,zg=.65),
 '290':dict(wb=12.77,f='190',nm=17.32,L=36.33,SP=33.72,tr=6.73,h=10.85,zg=.12,e2=3.0),'295':dict(wb=15.71,f='195',nm=20.26,L=41.60,SP=35.12,tr=6.73,h=10.70,zg=.12,e2=4.0)}
ROZTEC=.82                                       # rozteč okének v předloze i na fotkách
VYLEZ={'190':[-2.25],'195':[-2.0],'290':[-2.6],'295':[-3.35,-2.35]}   # nouzové východy nad křídlem (střed v metrech od počátku modelu)
def casti(f):
    m,o=load(FG+f'erj{f}.ac');d={}
    for q in o:
        if not q['surfs']:continue
        r=B.rohy(q,m)
        if r is None:continue
        P,N,U,mi,_=r;n=q['name'];lo,hi=P.reshape(-1,3).min(0),P.reshape(-1,3).max(0)
        if n in('fuselage','fuselage.001'):n='trupovka' if hi[1]>2 else 'kryt'
        elif n.startswith(('cylinder','PassengerWindow','Windscreen')):n='okna.'+n if lo[1]>1.0 and hi[1]<1.56 else 'celni.'+n if lo[1]>1.15 and hi[1]<1.62 else 'disk.'+n if hi[1]<0 else 'svetlo.'+n
        d[n]=dict(P=P,N=N,U=U,lo=lo,hi=hi)
    return d
def osy(f):                                      # závěsy křídla a ocasu z animačního souboru předlohy
    t=open(FG+f'E{f}-Model.xml',errors='ignore').read();r=ET.fromstring(re.sub(r'<\?xml[^>]*\?>','',t));o=[];tx=lambda e,p:(e.findtext(p) or '0').strip()
    MAP={'flap-pos-norm':'f','mfs':'b','aileron':'a','elevator':'e','rudder':'r'}
    for a in r.iter('animation'):
        if (a.findtext('type') or '').strip()!='rotate':continue
        p=(a.findtext('property') or '').split('/')[-1];k=next((v for s,v in MAP.items() if s in p),None)
        if not k or 'hstab' in p:continue
        ax=a.find('axis');L=[x.text.strip() for x in a.findall('object-name')]
        if ax.find('x1-m') is not None:P1,P2=[tuple(float(tx(ax,c+i+'-m')) for c in 'xyz') for i in '12']
        else:c=a.find('center');P1=tuple(float(tx(c,q+'-m')) for q in 'xyz');P2=tuple(P1[i]+float(tx(ax,q)) for i,q in enumerate('xyz'))
        i=a.find('interpolation');uh=float(i.findall('entry')[-1].findtext('dep')) if i is not None else float(tx(a,'factor'));o.append((L,k,P1,P2,uh))
    return o
ac=lambda p:np.array([p[1],p[2],p[0]],float)     # osa z XML (dozadu, vpravo, nahoru) -> scéna
def osa(k,a,b,t):d=np.array(b,float)-a;return dict(k='r',p=k,c=np.round(a,5).tolist(),a=(d/np.linalg.norm(d)).round(6).tolist(),t=[[x,round(y*B.deg,5)] for x,y in t])
def posuv(k,v,t):v=np.array(v,float);return dict(k='t',p=k,a=v.round(5).tolist(),t=[[x,y] for x,y in t])
def kolo(k,c):return osa(k,np.array(c,float),np.array(c,float)+[-1,0,0],[(0,0),(1,1/B.deg)])
def sestav(v):
    c=VAR[v];f=c['f'];D=casti(f);e2='e2' in c;R=B.Rig();T=dict(P=[],N=[],U=[],b=[],k=[],C=[],t=[],name=[]);kost={}
    tr=D['trupovka'];nos0=tr['lo'][2];zad0=max(q['hi'][2] for q in D.values());zg=c['zg'];a=-(zg-c['nm']-nos0);b=zg-c['nm']+c['L']-zad0
    F=(D['door.l1']['hi'][2]+.06,-6.95);A=(3.95,D['door.l2']['lo'][2]-.06)
    pz=lambda z:z-a*np.clip((F[1]-z)/(F[1]-F[0]),0,1)+b*np.clip((z-A[0])/(A[1]-A[0]),0,1)
    ground=D['rudder']['hi'][1]-c['h'];kolo0=D['tire.l'];zk=(kolo0['lo'][2]+kolo0['hi'][2])/2
    ven=c['SP']/2;K0=4.35
    if e2:
        E=casti('175-e2');hk0=14.285;s=(ven-K0)/(hk0-K0)
        def kr(P):                               # křídlo E2: od zlomu ven natažené na skutečné rozpětí, hloubka i šíp zůstávají
            P=np.array(P,float);x=P[...,0];n=np.maximum(0,abs(x)-K0)*(s-1);Q=P.copy();Q[...,0]=x+np.sign(x)*n;Q[...,2]+=n*.45;Q[...,1]+=n*.125;return Q
    else:
        sir=max(q['hi'][0] for q in D.values());lo=12.15 if v=='17L' else K0;s=(ven-lo)/(sir-lo)
        def kr(P):
            P=np.array(P,float);x=P[...,0];n=np.maximum(0,abs(x)-lo)*(s-1);Q=P.copy();Q[...,0]=x+np.sign(x)*n
            if v=='17L':Q[...,2]+=n*.55           # dlouhé konce křídel E175 (rozpětí 28,65 m)
            return Q
    def pridej(n,q,P,mat,bone=0,col=(1,1,1),tex=None,N=None,U=None):
        P=np.asarray(P,float);m=len(P);N=q['N'] if N is None else N;T['P'].append(P);T['N'].append(N);T['U'].append(q['U'] if U is None else U);T['b'].append(np.full(m,bone));k=np.full(m,K[mat]) if isinstance(mat,str) else mat;T['k'].append(k)
        C=np.ones((m,3))*np.array(col) if np.ndim(col)<2 else col;T['C'].append(C);T['t'].append(np.array([tex or '-']*m if not isinstance(tex,np.ndarray) else tex,dtype=object));T['name'].append(np.array([n]*m,dtype=object))
    def bone(name,ops):
        if name not in kost:R.add(name,[],ops);kost[name]=len(R.b)-1
        return kost[name]
    Z=lambda q,f=pz:np.stack([q['P'][...,0],q['P'][...,1],f(q['P'][...,2])],-1)
    # ---- trup, kryt pod křídlem se šachtou posunutou pod skutečnou polohu kol
    pridej('trupovka',tr,Z(tr),'lak',tex='L');kz=D['kryt'];dz=zg-zk
    def sachta(z):
        l,h=(zk-.75,zk+.75);w=np.where(z<l,np.clip((z+6.0)/(l+6.0),0,1),np.where(z>h,np.clip((3.3-z)/(3.3-h),0,1),1));return z+dz*w
    KP=np.stack([kz['P'][...,0],kz['P'][...,1],sachta(kz['P'][...,2])],-1);kc=KP.mean(1);kn=np.cross(KP[:,1]-KP[:,0],KP[:,2]-KP[:,0]);kn/=np.linalg.norm(kn,axis=1)[:,None]+1e-9;ks=np.sign(kc[:,0])*.87
    stena=(abs(kc[:,2]-zg)<.66)&(abs(kc[:,0])<1.72)&(abs(kn[:,1])<.5)&((kn[:,0]*(kc[:,0]-ks)+kn[:,2]*(kc[:,2]-zg))<0)   # stěny šachty jsou ve skutečnosti tmavé
    pridej('kryt',kz,KP,'lak',tex=np.where(stena,'-','L'),col=np.where(stena[:,None],.09,1)*np.ones((len(KP),3)))
    for n in D:
        q=D[n]
        if n.startswith('door') and not n.endswith('.in'):pridej(n,q,Z(q),'lak',tex='L')
        elif n.startswith('box.003') or n=='windshieldbars':pridej(n,q,Z(q),'lak',col=(.05,.05,.055))
        elif n.startswith('box'):pridej(n,q,Z(q),'lak',col=(.42,.43,.42))
        elif n.startswith('celni'):pridej(n,q,Z(q)+q['N']*.012,'sklo')
        elif n=='apu.exhaust':pridej(n,q,Z(q),'kov',col=(.46,.45,.44))
    pridej('vstab',D['vstab'],Z(D['vstab']),'lak',tex='L')
    # ---- okénka: pevné úseky jen posunout, v natažených nově rozestavět
    OK=np.concatenate([D[n]['P'] for n in D if n.startswith('okna')]);ON=np.concatenate([D[n]['N'] for n in D if n.startswith('okna')]);okna={}
    for sd in(-1,1):
        m=OK[:,:,0].mean(1)*sd>0;P,Nn=OK[m],ON[m];cz=P[:,:,2].mean(1);o=np.argsort(cz);z=cz[o];g=np.split(o,np.flatnonzero(np.diff(z)>.28)+1);st=[(P[i][:,:,2].min()+P[i][:,:,2].max())/2 for i in g];i0=min(range(len(g)),key=lambda i:abs(st[i]+5));vz=P[g[i0]]-[0,0,st[i0]];hp=tr['P'].reshape(-1,3);hp=hp[abs(hp[:,2]-st[i0])<1.5];yc=(hp[:,1].max()+hp[:,1].min())/2;vn=np.stack([vz[...,0]/1.505**2,(vz[...,1]-yc)/1.69**2,0*vz[...,0]],-1);vn/=np.linalg.norm(vn,axis=-1,keepdims=True)
        q=pz(np.array(st));nova=[q[0]];i=1
        while i<len(q):
            j=i
            while j<len(q) and q[j]-q[j-1]>.93 and q[j]-q[j-1]<2.4:j+=1
            if j>i:n=max(1,int(round((q[j-1]-q[i-1])/ROZTEC)));nova+=list(q[i-1]+(q[j-1]-q[i-1])*(np.arange(n)+1)/n);i=j
            else:nova.append(q[i]);i+=1
        okna[sd]=nova
        for w in nova:pridej('okno',dict(N=vn,U=np.zeros((len(vz),3,2))),vz+[0,0,w]+vn*.028,'sklo')
    # ---- kormidla, klapky, spoilery
    def prvek(n,q,ops,f=lambda P:P,**k):pridej(n,q,f(q['P']),'lak',bone(ops[0],ops[1]),tex=k.get('tex','W'))
    oc=D if not e2 else E;ds=c.get('e2',0);zo=lambda P:np.stack([P[...,0],P[...,1],pz(P[...,2]+ds)],-1)
    pridej('hstab',oc['hstab'],zo(oc['hstab']['P']),'lak',tex='W')
    X=osy(f);rr=next(o for o in X if o[1]=='r');p1,p2=ac(rr[2]),ac(rr[3]);p1[2],p2[2]=pz(p1[2]),pz(p2[2]);pridej('rudder',D['rudder'],Z(D['rudder']),'lak',bone('smerovka',[osa('r',p1,p2,[(-1,-25),(0,0),(1,25)])]),tex='L')
    for s_,n_ in(('l','L'),('r','R')):
        q=oc['elevator.'+s_];o=next(o for o in osy('175' if e2 else f) if o[1]=='e' and o[0][0].endswith(s_));p=[ac(o[2]),ac(o[3])]
        for w in p:w[2]=float(pz(np.array(w[2]+ds)))
        g=1 if s_=='l' else -1;pridej('elevator',q,zo(q['P']),'lak',bone('vyskovka'+n_,[osa('e',p[0],p[1],[(-1,g*-15),(0,0),(1,g*25)])]),tex='W')
    hotovo=set()
    if not e2:
        poc={}
        for L,k,p1,p2,uh in X:
            if k in 're':continue
            sd='L' if (D[[x for x in L if x in D][0]]['P'][:,:,0].mean()<0) else 'R';key={'f':'klapka','b':'spoiler','a':'kridelko'}[k];i=poc[(key,sd)]=poc.get((key,sd),0)+1;g1,g2=kr(ac(p1)),kr(ac(p2));pr='a'+sd.lower() if k=='a' else k;uh=np.sign(uh)*20 if k=='a' else uh
            t=[(-1,-uh),(0,0),(1,uh)] if k=='a' else [(0,0),(1,uh)];bn=bone(f'{key}{i}{sd}',[osa(pr,g1,g2,t)])
            for x in L:
                if x in D:pridej(x,D[x],kr(D[x]['P']),'lak',bn,tex='W');hotovo.add(x)
        for n in D:
            if n.startswith(('wing','flap','spoiler','aileron')) and n not in hotovo and not n.startswith('winglet'):pridej(n,D[n],kr(D[n]['P']),'lak',tex='W')
            if n.startswith('winglet'):pridej(n,D[n],kr(D[n]['P']),'lak',tex='L')
            if n.startswith('svetlo'):pridej(n,D[n],kr(D[n]['P'])+D[n]['N']*.01,'sklo')
    else:
        def hrana(q,naklon=0):                   # závěs: přední hrana dílu u trupu a venku
            P=kr(q['P']).reshape(-1,3);x=abs(P[:,0]);r=[]
            for l in(x<x.min()+.12*(x.max()-x.min()),x>x.max()-.12*(x.max()-x.min())):Q=P[l];z=Q[:,2].min();r.append(Q[Q[:,2]<z+.10].mean(0))
            return r
        for n,q in E.items():
            sd='L' if q['P'][:,:,0].mean()<0 else 'R';g=1 if sd=='L' else -1
            if n.startswith('wing'):pridej(n,q,kr(q['P']),'lak',tex='W')
            elif n.startswith('flapac'):
                P=q['P'];m=P.reshape(-1,3);cx=(m[:,0].min()+m[:,0].max())/2;P=P+(kr(np.array([cx,0,0.]))-[cx,0,0]);m=P.reshape(-1,3);z=m[:,2].min();pr=m[m[:,2]<z+.08].max(0);pridej(n,q,P,'lak',bone('kryt'+n[-1]+sd,[osa('f',np.array([0,pr[1],z]),np.array([1,pr[1],z]),[(0,0),(1,24)])]),tex='W')
            elif n.startswith(('flap','spoiler','aileron')):
                h1,h2=hrana(q);k,key,uh=('f','klapka',-37) if n.startswith('flap') else ('b','spoiler',50) if n[0]=='s' else ('a'+sd.lower(),'kridelko',20);uh*=g
                i=1+sum(x.startswith(key) and x.endswith(sd) for x in kost);pridej(n,q,kr(q['P']),'lak',bone(f'{key}{i}{sd}',[osa(k,h1,h2,[(-1,-uh),(0,0),(1,uh)] if k[0]=='a' else [(0,0),(1,uh)])]),tex='W')
    # ---- motory
    for sd,g in(('L',-1),('R',1)):
        if not e2:
            n0='.001' if sd=='L' else '';N_=D['nacelle'+n0];fr=N_['lo'][2];cx,cy=(N_['lo'][0]+N_['hi'][0])/2,(N_['lo'][1]+N_['hi'][1])/2
            mo=lambda P:np.stack([P[...,0],P[...,1],fr+(P[...,2]-fr)*np.where(P[...,2]>fr,1.45,1)],-1);kusy=[('nacelle'+n0,0),('reverser'+n0,1)];ven_=D['fan.'+sd.lower()];vy=D['exhaust'+n0 if 'exhaust'+n0 in D else 'exhaust'];vym=lambda P:P;pyl=D['pylon'+n0];pym=lambda P:P;src=D
            dz_=None
        else:
            N_=E['nacelle'+sd];f0=N_['lo'][2];cx0,cy=(N_['lo'][0]+N_['hi'][0])/2,(N_['lo'][1]+N_['hi'][1])/2;cx=cx0+g*.12;fr=-7.0;rk,zk_=1.33,1.40
            mo=lambda P:np.stack([(P[...,0]-cx0)*rk+cx,(P[...,1]-cy)*rk+cy-.02,(P[...,2]-f0)*zk_+fr],-1);kusy=[('nacelle'+sd,2)];ven_=E['fan'+sd];vy=E['engine'+sd];vym=mo;pyl=E['pylon.000' if sd=='R' else 'pylon.001'];pym=lambda P:np.stack([P[...,0]+(cx-cx0),P[...,1]+np.where(P[...,2]<-1.2,.10*np.clip((-1.2-P[...,2])/2,0,1),0),np.where(P[...,2]<.1,.1+(P[...,2]-.1)*1.5,P[...,2])],-1);src=E;dz_=None
        cy_=cy-(.02 if e2 else 0);ro=(N_['hi'][1]-N_['lo'][1])/2*(rk if e2 else 1)
        bo=bone('obrac'+sd,[posuv('v',(0,0,1),[(0,0),(1,.42 if not e2 else .55)])])
        for n,typ in kusy:
            q=src[n];P=mo(q['P']);cc=P.mean(1);r=np.hypot(cc[:,0]-cx,cc[:,1]-cy_);nr=(q['N'].mean(1)[:,0]*(cc[:,0]-cx)+q['N'].mean(1)[:,1]*(cc[:,1]-cy_))/np.maximum(r,.01);zz=cc[:,2]-fr;k=np.zeros(len(P),int);col=np.ones((len(P),3));t=np.array(['L']*len(P),dtype=object)
            dov=(nr<-.15)&(r<ro*.97);ret=(zz<(.16 if not e2 else .22));k[ret]=K['kov'];col[ret]=(.72,.73,.74);t[ret]='-'
            dd=dov&~ret;col[dd]=(.55,.57,.59);t[dd]='-'
            U=q['U'].copy()
            if e2:                               # předloha E2 má na obou bocích stejný obrázek, jeden by byl pozpátku: druhý bok dostane druhý obrázek
                m=(cc[:,0]-cx)*g<0 if g<0 else (cc[:,0]-cx)*g>0;jiny=(cc[:,0]>cx) if STRANA_E1=='vpravo' else (cc[:,0]<cx);U[jiny,:,0]=.963-U[jiny,:,0];
            bn=np.zeros(len(P),int)
            if typ==1:bn[:]=bo
            if typ==2:bn[(zz>2.25)]=0
            for vb in np.unique(bn):
                m=bn==vb;qq=dict(N=q['N'][m],U=U[m]);pridej('gondola',qq,P[m],k[m],vb,col[m]);T['t'][-1]=t[m]
        pridej('exhaust',vy,vym(vy['P']),'lak',tex='W');pridej('pylon',pyl,pym(pyl['P']),'lak',tex='W')
        q=ven_;P=mo(q['P']) if e2 else q['P'];m=P.reshape(-1,3);zf=m[:,2].mean();ce=(cx,cy_,zf);cc=P.mean(1);r=np.hypot(cc[:,0]-cx,cc[:,1]-cy_)/ro;ku=r<(.235 if not e2 else .25);bw=bone('vetrak'+sd,[kolo('n',ce)]);bk=bone('kuzel'+sd,[kolo('n',ce)]);bd=bone('vir'+sd,[kolo('n',ce)])
        for m_,bn,mat,col in((~ku,bw,'vetrak',(.30,.31,.33)),(ku,bk,'lak',(.045,.047,.05))):
            if m_.any():pridej('fan',dict(N=q['N'][m_],U=q['U'][m_]),P[m_],mat,bn,col)
        an=np.linspace(0,2*np.pi,41);r1,r2=ro*.22,ro*(.80 if not e2 else .83);z0=m[:,2].min()+.05;e=lambda r,w:np.array([cx,cy_,z0])+np.stack([r*np.cos(w),r*np.sin(w),0*w+(r-r1)*.02],-1);P=np.concatenate([np.stack([e(r1,an[:-1]),e(r2,an[1:]),e(r2,an[:-1])],1),np.stack([e(r1,an[:-1]),e(r1,an[1:]),e(r2,an[1:])],1)]);pridej('kotouc',dict(N=np.tile([0,0,-1.],(len(P),3,1)),U=np.zeros((len(P),3,2))),P,'vir',bd)
        # tmavé jádro za větrákem, ať není skrz motor vidět
        P=np.concatenate([np.stack([np.tile([cx,cy_,0],(40,1)),e(r2*1.06,an[1:])-[0,0,z0],e(r2*1.06,an[:-1])-[0,0,z0]],1)]);P[...,2]=m[:,2].max()+.12;pridej('jadro',dict(N=np.tile([0,0,-1.],(len(P),3,1)),U=np.zeros((len(P),3,2))),P,'lak',0,(.03,.03,.033))
        info_motor=[abs(cx),cy_,float(z0),r2]
    # ---- hlavní podvozek: skutečný rozchod, kolo se sklápí k trupu do šachty
    src=D if not e2 else E;KM=c['tr']/2;spod=ground-.12
    for sd,g in(('L',-1),('R',1)):
        s_=sd.lower();kl=src['tire.'+s_];cx=(kl['lo'][0]+kl['hi'][0])/2;cz=(kl['lo'][2]+kl['hi'][2])/2;nohy=[src[n] for n in src if re.match(r'gear\.'+s_,n)];vr=max(q['hi'][1] for q in nohy);d=np.array([g*KM-cx,0,zg-cz]);dy=spod-kl['lo'][1];yk=(kl['lo'][1]+kl['hi'][1])/2;kk=(vr-(yk+dy))/(vr-yk)
        dolu=lambda P:np.stack([P[...,0]+d[0],vr-(vr-P[...,1])*kk,P[...,2]+d[2]],-1);P0=np.array([g*KM,vr-.12,zg]);ck=np.array([g*KM,yk+dy,zg]);dl=P0[1]-ck[1]
        cil=np.array([g*.90,-.80,zg]);ug=82;po=P0+[-g*dl*np.sin(np.radians(ug)),-dl*np.cos(np.radians(ug)),0];le=[osa('g',P0,P0+np.array([0,0,1.]),[(0,-g*ug),(.2,-g*ug),(.8,0),(1,0)]),]
        pos=posuv('g',cil-po,[(0,1),(.2,1),(.55,.35),(.8,0),(1,0)]);Lg=[pos]+le;cp=posuv('cm',(0,1,0),[(0,0),(1,.3048)])
        for q in nohy:
            dolni=q['hi'][1]<-1.2;pridej('noha',q,dolu(q['P']),'lak',bone(('teleskop' if dolni else 'noha')+sd,Lg+([cp] if dolni else [])),tex='W')
        # kryt nohy: deska na vnější straně, po zatažení zavře štěrbinu ve spodku křídla
        xo=g*(KM+.20);y1=P0[1]+.10;y0=ck[1]+.62;Q=[np.array([xo+g*e_,y,zg+z]) for e_ in(0,.025) for y,z in((y1,-.30),(y1,.30),((y0+y1)/2,.34),(y0,.24),(y0,-.24),((y0+y1)/2,-.34))];tv=[];nv=[]
        for i0_,zn_ in((0,-g),(6,g)):
            for i in range(1,5):
                t_=[Q[i0_],Q[i0_+i],Q[i0_+i+1]];t_=t_ if np.cross(t_[1]-t_[0],t_[2]-t_[0])[0]*zn_>0 else t_[::-1];tv.append(t_);nv.append([[zn_,0,0]]*3)
        for i in range(6):
            j=(i+1)%6;m_=(Q[i]+Q[j])/2-[xo,(y0+y1)/2,zg];m_[0]=0;m_/=np.linalg.norm(m_)
            for t_ in([Q[i],Q[j],Q[j+6]],[Q[i],Q[j+6],Q[i+6]]):t_=t_ if np.cross(t_[1]-t_[0],t_[2]-t_[0])@m_>0 else t_[::-1];tv.append(t_);nv.append([list(m_)]*3)
        pridej('krytnohy',dict(N=np.array(nv,float),U=np.zeros((len(tv),3,2))),np.array(tv,float),'lak',bone('noha'+sd,Lg),col=(.64,.65,.66))
        pridej('kolo',kl,kl['P']+[d[0],dy,d[2]],'lak',bone('kola'+sd,Lg+[cp,kolo('w',ck)]),tex='W')
    # ---- příďový podvozek
    q=D['gear.n'];kl=D['tire.n'];sN=(zg-c['wb'])-((kl['lo'][2]+kl['hi'][2])/2-a);vr=q['hi'][1];yk=(kl['lo'][1]+kl['hi'][1])/2;dy=ground-.05-kl['lo'][1];kk=(vr-(yk+dy))/(vr-yk);zn=-a+sN;czn=(kl['lo'][2]+kl['hi'][2])/2+zn
    N0=osa('g',np.array([0,-.84,D['box']['hi'][2]-.17+zn]),np.array([1,-.84,D['box']['hi'][2]-.17+zn]),[(0,115),(.2,115),(.9,0),(1,0)]);st=osa('t',np.array([0,0,czn]),np.array([0,1,czn]),[(-1,75),(0,0),(1,-75)]);cn=posuv('cn',(0,1,0),[(0,0),(1,.3048)])
    pridej('gear.n',q,np.stack([q['P'][...,0],vr-(vr-q['P'][...,1])*kk,q['P'][...,2]+zn],-1),'lak',bone('pridova',[N0,st]),tex='W');pridej('tire.n',kl,kl['P']+[0,dy,zn],'lak',bone('kolaN',[N0,st,cn,kolo('wn',(0,yk+dy,czn))]),tex='W')
    for sd,g in(('L',-1),('R',1)):
        s_=sd.lower()
        for n in D:
            if n.startswith('geardoor.f.'+s_):q=D[n];bx=D['geardoor.f.'+s_];pridej(n,q,Z(q),'lak',bone('dv_pred'+sd,[osa('g',np.array([g*.32,-.83,bx['lo'][2]-a]),np.array([g*.39,-.93,bx['hi'][2]-a]),[(x,-g*-90*y) for x,y in B.G01])]),tex='L')
        q=D['geardoor.b.'+s_];P=Z(q);z1=q['hi'][2]-a;z0=q['lo'][2]-a;P[...,2]=z0+(P[...,2]-z0)*(1+sN/(z1-z0));P[...,1]-=.008 if sN>.2 else 0;pridej('geardoor.b',q,P,'lak',bone('dv_zad'+sd,[osa('g',np.array([g*.3,-.95,z0]),np.array([g*.3,-.96,z1]),[(0,0),(.2,g*50),(1,g*50)])]),tex='L')
    T={k:np.concatenate(v) for k,v in T.items()}
    # směr dvířek: musí se otevřít dolů
    info=dict(zn=float(nos0-a),zt=float(pz(np.array(tr['hi'][2]))),L=c['L'],SP=c['SP'],HH=c['h'],okna=okna,vylez=VYLEZ.get(v,[]),ground=ground)
    KL=dict(m=float(spod),n=float(ground-.05),rm=float((kolo0['hi'][1]-kolo0['lo'][1])/2),rn=float((kl['hi'][1]-kl['lo'][1])/2),zm=float(zg),zn=float(czn))
    return R,T,info,KL,info_motor,dict(a=a,b=b,F=F,A=A,pz=pz,D=D,tr=tr)
STRANA_E1=None
def strana():                                    # který bok gondoly u E1 bere pravý obrázek (u > .48)
    global STRANA_E1
    q=casti('190')['nacelle'];P=q['P'].mean(1);cx=(q['lo'][0]+q['hi'][0])/2;u=q['U'][:,:,0].mean(1);w=(q['N'].mean(1)[:,0]*(P[:,0]-cx))>.3;r=(P[:,0]>cx)&w;STRANA_E1='vpravo' if np.median(u[r])>.48 else 'vlevo'
# ---- plášť trupu rozvinutý kolem osy: 0 spodek zleva, .5 hřbet; kýl, gondoly a konce křídel mají vlastní pole
YC=.70
def uhel(P):
    an=np.arctan2(P[:,:,0],P[:,:,1]-osaT(P[:,:,2]))/(2*np.pi)+.5;sp=an.max(1)-an.min(1)>.5;md=np.median(an,1);an=np.where(sp[:,None]&(an<.5)&(md>.5)[:,None],an+1,an);return np.where(sp[:,None]&(an>.5)&(md<=.5)[:,None],an-1,an)
_o=None
def osaT(z):return np.interp(z,_o[0],_o[1])
def nastavOsu(P):                                # střed trupu po délce, na přídi a zádi uprostřed mezi spodkem a hřbetem
    global _o
    Q=P.reshape(-1,3);zs=np.linspace(Q[:,2].min(),Q[:,2].max(),240);E_=np.concatenate([P[:,[0,1]],P[:,[1,2]],P[:,[2,0]]]);c=[]
    for z in zs:
        A_,B_=E_[:,0],E_[:,1];m=(A_[:,2]-z)*(B_[:,2]-z)<=0;t=(z-A_[m][:,2])/np.where(abs(B_[m][:,2]-A_[m][:,2])<1e-6,1e-6,B_[m][:,2]-A_[m][:,2]);y=A_[m][:,1]+np.clip(t,0,1)*(B_[m][:,1]-A_[m][:,1]);c.append((y.min(),min(y.max(),2.25)) if len(y) else (np.nan,np.nan))
    c=np.array(c);v=c.mean(1);val=(zs>-9)&(zs<4);v=np.where((zs>zs[0]+4.5)&(zs<zs[-1]-7.5),np.nanmedian(v[val]),v);ok=~np.isnan(v);v=np.interp(zs,zs[ok],v[ok]);_o=(zs,np.convolve(np.pad(v,6,'edge'),np.ones(13)/13,'valid'))
GON=(.255,.705,.665,.965);KRL=(.832,.974,.650,.848);KRP=(.725,.867,.744,.942)   # výřezy gondol a konců křídel v předloze (u, v zdola)
def rozvin(T,info):
    nm=T['name'].astype(str);P=T['P'];U=np.zeros((len(P),3,2));lak=T['t'].astype(str)=='L';fin=np.isin(nm,['vstab','rudder']);gon=nm=='gondola';kon=np.char.startswith(nm,'winglet');tr=lak&~fin&~gon&~kon
    nastavOsu(P[nm=='trupovka']);zn,zt=info['zn'],info['zt'];U[tr,:,0]=(P[tr][:,:,2]-zn)/(zt-zn);U[tr,:,1]=(np.clip(uhel(P[tr]),-.005,1.005)*(HT-8)+4)/H
    f=P[fin];y0,y1,z0,z1=f[:,:,1].min(),f[:,:,1].max(),f[:,:,2].min(),f[:,:,2].max();C=f.mean(1);n=T['N'][fin].mean(1);pr=np.where(abs(C[:,0])>.012,C[:,0],n[:,0])>0;U[fin,:,0]=((f[:,:,2]-z0)/(z1-z0)*632+4+np.where(pr,640,0)[:,None])/W;U[fin,:,1]=(HT+4+(y1-f[:,:,1])/(y1-y0)*504)/H
    m=gon&lak;u=T['U'][m];U[m,:,0]=(1284+(u[...,0]-GON[0])/(GON[1]-GON[0])*760)/W;U[m,:,1]=(HT+4+(1-(u[...,1]-GON[2])/(GON[3]-GON[2]))*504)/H
    for m,(a,b,c,d),x in((kon&(P[:,:,0].mean(1)<0),KRL,4),(kon&(P[:,:,0].mean(1)>0),KRP,516)):u=T['U'][m];U[m,:,0]=(x+(u[...,0]-a)/(b-a)*504)/W;U[m,:,1]=(HT+512+4+(1-(u[...,1]-c)/(d-c))*248)/H
    info['fin']=[float(v) for v in(y0,y1,z0,z1)];return lak,fin,U
def hlavni(v):
    strana();R,T,info,KL,mot,_=sestav(v);lak,fin,U=rozvin(T,info);n='ej-'+v;m=T['t'].astype(str)=='W';D=np.zeros_like(T['U']);u=T['U'][m]%1.0000001;D[m,:,0]=u[...,0];D[m,:,1]=1-u[...,1];D[~m]=[1012/1024,8/1024];uv=np.where(lak[:,None,None],U,D);C=(np.clip(T['C'],0,1)*255).astype(np.uint8);P=T['P'];nm=T['name'].astype(str);q=P[nm=='trupovka'].reshape(-1,3);k_=P[nm=='kryt'].reshape(-1,3)
    kr=P[np.char.startswith(nm,'wing')].reshape(-1,3);kon=kr[kr[:,0].argmax()]
    J=dict(z0=info['zn'],z1=info['zt'],fin=info['fin'],kosti=[dict(n=a,o=b) for a,b in R.b],kola=KL,zadni=KL['zm'],pridove=KL['zn'],vetrak=mot,bricho=float(k_[:,1].min()),hrbet=float(np.percentile(q[(q[:,2]>-8)&(q[:,2]<3)][:,1],99.5)),vyska=float(P[:,:,1].max()),rozpeti=info['SP'],trupR=1.505,konec=[float(x) for x in kon],L=info['L'],HH=info['HH'],okna=[min(info['okna'][-1]),max(info['okna'][-1])],zad=float(P[:,:,2].max()))
    json.dump(J,open(OUT+n+'.rig.json','w'),separators=(',',':'));np.savez(OUT+n+'.npz',P=P,N=T['N'],U0=T['U'],uv=uv,name=nm,t=T['t'].astype(str),k=T['k'],b=T['b'],fin=fin,lak=lak)
    gr=[('lak',lak&(T['k']==0)),('detail',(~lak|(T['k']!=0))&(T['k']!=5)),('sklo',T['k']==5)];h=[]
    with open(OUT+n+'.bin','wb') as f:
        for g,s in gr:c=int(s.sum())*3;h.append((g,c));f.write(P[s].astype('<f4').tobytes());f.write(T['N'][s].astype('<f4').tobytes());f.write(uv[s].astype('<f4').tobytes());f.write(np.repeat(T['b'][s],3).astype('u1').tobytes());f.write(np.repeat(T['k'][s],3).astype('u1').tobytes());f.write(np.repeat(C[s],3,0).tobytes())
    json.dump(h,open(OUT+n+'.head.json','w'));A=P.reshape(-1,3);print(n,len(P),'kostí',len(R.b),'délka %.2f'%np.ptp(A[:,2]),'rozpětí %.2f'%np.ptp(A[:,0]),'kola',{k:round(x,2) for k,x in KL.items()},'oken',[len(x) for x in info['okna'].values()],h)
    return info
if __name__=='__main__':
    for v in(sys.argv[1:] or VAR):hlavni(v)
    a=Image.open(FG+'wing.png').convert('RGBA');b=Image.new('RGBA',a.size,(196,198,200,255));b.alpha_composite(a);b=np.asarray(b.convert('RGB')).copy();b[:20,1000:]=255;Image.fromarray(b).save(OUT+'ej-detail.png')
