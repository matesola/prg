# Airbus A220 z modelu FlightGear CSeries (GodBoyBr/CSeries, GPL v2): python3 a220.py 100|300 -> tris, rig, detail, nátěry.
# Menší verze má v předloze klapky, spoilery, kormidla, dvířka i obraceče, větší je nemá. A220-300 proto bere trup ze své předlohy a křídla, podvozek, motory a ocas z A220-100.
import sys,json,os
import numpy as np
from PIL import Image,ImageDraw
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import stavba as B,vyroba as V
from ac import load
FG='/tmp/fg/GodBoyBr_CSeries/Models/';OUT=V.OUT;W,HT=V.W,V.HT;DY=2.12;k_=V.k_
PRVNI=-12.9
VAR=sys.argv[1] if __name__=='__main__' else '300'
# posun skupin po délce: příď, křídlo s podvozkem a motory, ocas
D={'100':dict(p=0,k=0,o=0),'300':dict(p=-1.79,k=.02,o=1.42)}
KRIDLO=('wings','aileron','flap','spoiler','gearL','gearR','wheelL','wheelR','engine','enginefix','fan','spinner','nacelle','eng.','Circle','kotouc')
def rig(d):
    r=B.Rig();q=lambda p,s:(p[0]+d[s],p[1],p[2]+DY);R=lambda pr,a,b,t,s='k':B.R_(pr,q(a,s),q(b,s),t);C=lambda pr,c,ax,t,s='k':B.Rc(pr,q(c,s),ax,t)
    for s,n in((1,'L'),(-1,'R')):               # s: 1 levá, znaménka jsou z animací předlohy
        Y=lambda p:(p[0],s*p[1],p[2]);G=lambda *a:[a_.replace('#',n) for a_ in a]
        L=C('g',Y((-1.14,-3.0044,-3.22668)),(1,0,0),[(0,s*90),(.2,s*90),(.8,0),(1,0)]);cp=B.T_('cm',(0,0,1),[(0,0),(1,.3048)])
        r.add('noha'+n,G('gear#U'),[L]);r.add('nuzky1'+n,G('gear#Udamper'),[L,C('cm',(-1.05 if s<0 else -.97312,0,-4.447),(0,1,0),[(0,0),(1,-80*.3048)])]);r.add('nuzky2'+n,G('gear#Ddamper'),[L,cp,C('cm',(-1.2 if s<0 else -1.09938,0,-5.05),(0,1,0),[(0,0),(1,80*.3048)])])
        r.add('teleskop'+n,G('gear#D'),[L,cp]);r.add('kola'+n,G('wheel#'),[L,cp,B.S_('w',B.fg2s(q((-1.13942,0,-5.20529),'k'))[[2,0,1]],(0,-1,0))])
        d1=C('g',Y((0,-3.20812,-3.35632)),(1,0,0),[(0,0),(.2,s*-90),(1,s*-90)]);r.add('dvirka1'+n,G('gear#door'),[d1]);r.add('dvirka2'+n,G('gear#door2'),[d1,C('g',Y((0,-1.99566,-3.67238)),(1,0,0),[(0,0),(.2,s*-140),(1,s*-140)])])
        r.add('klapka1'+n,G('flap#I'),[R('f',Y((-.70341,-1.9208,-3.29993)),Y((-.70031,-6.18499,-2.57727)),[(0,0),(1,s*-30)])]);r.add('klapka2'+n,G('flap#O'),[R('f',Y((-.70031,-6.18499,-2.57727)),Y((1.65195,-12.03555,-1.62003)),[(0,0),(1,s*-30)])])
        for i,(o,c,a) in enumerate((('flapac#I',(-.97196,0,-3.05604),25),('flapac#O1',(-.2271,0,-2.61135),27),('flapac#O2',(.95511,0,-2.12427),25))):r.add(f'kryt{i}{n}',G(o),[C('f',c,(0,1,0),[(0,0),(1,a)])])
        r.add('spoiler1'+n,G('spoiler#I'),[R('b',Y((-1.37416,-1.94097,-2.88976)),Y((-1.38479,-6.15767,-2.34396)),[(0,0),(1,s*50)])]);r.add('spoiler2'+n,G('spoiler#O'),[R('b',Y((-1.10776,-6.36314,-2.35397)),Y((1.21971,-12.19507,-1.46881)),[(0,0),(1,s*50)])])
        r.add('kridelko'+n,G('aileron#'),[R('a'+n.lower(),Y((1.803,-12.15997,-1.59669)),Y((3.1597,-15.53368,-1.0019)),[(-1,s*-20),(0,0),(1,s*20)])]);r.add('vyskovka'+n,G('elevator#'),[R('e',Y((14.27965,-.98176,-1.46183)),Y((16.45622,-6.04181,-.68245)),[(-1,s*-17),(0,0),(1,s*25)],'o')])
        sp=lambda:B.S_('n',(-7,s*-5.536,-4.01626+DY),(-1,0,0));r.add('vetrak'+n,G('fan#'),[sp()]);r.add('kuzel'+n,G('spinner#'),[sp()]);r.add('vir'+n,G('kotouc#'),[sp()]);r.add('obrac'+n,['eng.%d.reverser'%(1 if s>0 else 2)],[B.T_('v',(1,0,0),[(0,0),(1,.6)])])
        x=s*-.37804;r.add('dv_pred'+n,['geardoorF1' if s>0 else 'geardoorF2'],[R('g',(-14.31601,x,-3.87224),(-13.91961,x,-3.89226),[(0,0),(.2,s*-90),(1,s*-90)],'p')]);x=s*-.38227;r.add('dv_zad'+n,['geardoorF4' if s>0 else 'geardoorF3'],[R('g',(-15.83616,x,-3.66481),(-14.9875,x,-3.81063),[(a,s*-90*b) for a,b in B.G01],'p')])
    N=C('g',(-13.94843,0,-3.72991),(0,1,0),[(0,108),(.2,108),(.8,0),(1,0)],'p');st=C('t',(-13.94843,0,-3.72991),(0,0,1),[(-1,75),(0,0),(1,-75)],'p');cn=B.T_('cn',(0,0,1),[(0,0),(1,.3048)])
    r.add('pridova',['gearFU'],[N,st]);r.add('nnuzky1',['gearFUdamper'],[N,st,C('cn',(-13.79485,0,-4.51472),(0,1,0),[(0,0),(1,-80*.3048)],'p')]);r.add('nnuzky2',['gearFDdamper'],[N,st,cn,C('cn',(-13.94892,0,-5.13576),(0,1,0),[(0,0),(1,80*.3048)],'p')]);r.add('teleskopN',['gearFD'],[N,st,cn])
    r.add('kolaN',['wheelF'],[N,st,cn,B.S_('wn',B.fg2s(q((-13.95034,0,-5.27204),'p'))[[2,0,1]],(0,-1,0))]);r.add('smerovka',['rudder'],[R('r',(13.30697,0,-.08338),(16.15952,0,5.7615),[(-1,-25),(0,0),(1,25)],'o')]);return r
TRUP=('body','doorFL','doorFR','doorRL','doorRR','cargodoor','cargoRdoor','windows','body.002','apu.chrome','Circle','wingfairing')
PRYC=lambda n:n.startswith(('interior','cockpit','metalframe','cargobox','winglts','fuselage','box','windows.001','gearLoad')) and n!='fuselagefin' or n.endswith('int') or n=='body.003'
def slozit(var):
    d=D[var];R=rig(d);out={k:[] for k in 'PNUbkCt'};names=[];miss=set(R.ob)
    def pridej(o,mats,dz):
        n=o['name'];q=B.rohy(o,mats)
        if q is None:return
        P,N,U,mi,_=q;P=P+[0,DY,dz];tex=o['tex'].split('/')[-1] if o['tex'] else '-';kk=np.zeros(len(P),int);col=np.ones((len(P),3));t=np.array(['engines.png' if 'engine' in tex else 'cs.png' if tex!='-' else '-']*len(P),dtype=object)
        if n in('windows','body.002'):kk[:]=k_['sklo'];P=P+N*.012
        elif 'chrome' in n:kk[:]=k_['kov'];col[:]=.5;t[:]='-'
        elif n.startswith('fan'):kk[:]=k_['vetrak'];col[:]=(.30,.31,.33);t[:]='-'
        elif n.startswith('spinner'):
            col[:]=(.030,.031,.034);t[:]='-'
        elif n.startswith('engine') and not n.startswith('enginefix'):  # vnitřek sání: světlý akustický plášť, vzadu tmavé jádro z žárupevného kovu
            c=P.mean(1);z=c[:,2]-d['k'];r=np.hypot(abs(c[:,0])-5.536,c[:,1]-(DY-4.01626));t[:]='-';za=z>-3.95;kk[za]=k_['kov'];col[za]=(.34,.33,.32);col[~za]=(.60,.62,.64);col[(~za)&(z>-6.55)]=(.10,.105,.11)
        elif n.startswith('wheel'):                                     # pneumatika a disk podle poloměru
            c=P.mean((0,1));lo,hi=P.reshape(-1,3).min(0),P.reshape(-1,3).max(0);c=(lo+hi)/2;ra=(hi[1]-lo[1])/2;r=np.hypot(P[:,:,1]-c[1],P[:,:,2]-c[2]).max(1)/ra;t[:]='-';kk[r>.60]=k_['guma'];col[r>.60]=(.022,.022,.023);col[r<=.60]=(.15,.155,.16);col[r<=.24]=(.05,.05,.052)
        elif n.startswith('gear') and 'door' not in n:col[:]=(1,1,1) 
        full=n;bone=R.ob.get(full,0);miss.discard(full);names.append((full,len(P)))
        for a,v in(('P',P),('N',N),('U',U),('b',np.full(len(P),bone)),('k',kk),('C',col),('t',t)):out[a].append(v)
        if n=='body':R.fus=P
    m1,o1=load(FG+'CS100.ac');m3,o3=load(FG+'CS300.ac')
    for o in o1:
        n=o['name']
        if not o['surfs'] or PRYC(n) or n.startswith('nav') or o['name'].startswith('fuselagefin'):continue
        if var=='300' and n in TRUP and n!='Circle':continue
        s='o' if n.startswith(('vstab','hstab','rudder','elevator')) else 'p' if n.startswith(('gearF','geardoorF','wheelF')) else 'k' if n.startswith(KRIDLO) else None
        pridej(o,m1,d[s] if s else 0)
    if var=='300':
        for o in o3:
            if o['name'] in TRUP and o['name']!='wingfairing':pridej(o,m3,0)
    for s,n in((1,'L'),(-1,'R')):                # rozmazaný větrák za chodu
        a=np.linspace(0,2*np.pi,41);c=np.array([s*-5.536,DY-4.01626,-6.93+d['k']]);r1,r2=.26,.93;e=lambda r,q:c+np.stack([r*np.cos(q),r*np.sin(q),0*q+(r-r1)*.02],-1);P=np.concatenate([np.stack([e(r1,a[:-1]),e(r2,a[1:]),e(r2,a[:-1])],1),np.stack([e(r1,a[:-1]),e(r1,a[1:]),e(r2,a[1:])],1)]);q=len(P);f='kotouc'+n;miss.discard(f);names.append((f,q))
        for k,v in(('P',P),('N',np.tile([0,0,-1.],(q,3,1))),('U',np.zeros((q,3,2))),('b',np.full(q,R.ob[f])),('k',np.full(q,7)),('C',np.ones((q,3))),('t',np.array(['-']*q,dtype=object))):out[k].append(v)
    T={a:np.concatenate(v) for a,v in out.items()};T['name']=np.concatenate([np.array([n]*c,dtype=object) for n,c in names])
    if miss:print('chybí díly',sorted(miss))
    return R,T
LAK=lambda n:n in('body','Circle','vstab','rudder','cargodoor','cargoRdoor','doorFL','doorFR','doorRL','doorRR','gearLdoor2','gearRdoor2') or n.startswith(('geardoorF','nacelle','eng.'))
GON=lambda n:np.char.startswith(n,'nacelle')|np.char.startswith(n,'eng.')
def archy(var,T,R):
    V.H=1216;V.LIV=lambda m,n:LAK(n);global PROF;sel,fin,U,info,PROF=V.rozvin('a320',R,T);nm=T['name'].astype(str);g=GON(nm);x=T['U'][...,0]%1.0000001;y=1-T['U'][...,1]%1.0000001;L=T['P'][:,:,0].mean(1)<0
    U[g,:,0]=(1284+np.where(L,0,384)[g][:,None]+np.clip(x[g]/.482,0,1)*376)/W;U[g,:,1]=(HT+4+np.clip(y[g]/.380,0,1)*504)/1216
    return sel,fin,U,info,g
def detaily(T):
    A=Image.new('RGB',(1024,1024),(214,217,220));a=np.asarray(Image.open(FG+'cs100.png').convert('RGBA')).astype(float);l=np.clip(a[...,:3].mean(2)/168,0,1.12);from scipy import ndimage as nd
    kr=np.zeros((1024,1024),bool);kr[448:745,45:1000]=True;kr[700:900,280:730]=True;kr[405:530,600:900]=True   # křídla a ocasní plochy: skvrnitý stín z předlohy se vyhladí
    l=np.where(kr,.965+.05*(nd.gaussian_filter(np.clip(l,.8,1.05),3)-.9),l);A=Image.fromarray(np.clip(l[...,None]*np.array([212,215,219]),0,255).astype(np.uint8));D_=np.zeros_like(T['U']);x,y=T['U'][...,0]%1.0000001,1-T['U'][...,1]%1.0000001;D_[...,0]=x;D_[...,1]=y
    A=np.asarray(A).copy();A[1008:1024,0:16]=255;m=T['t'].astype(str)!='cs.png';D_[m]=[6/1024,1015/1024];return Image.fromarray(A),D_
# ---- nátěry
def cista(var):                                 # bílý trup s dveřmi z předlohy, bez nápisů
    if var=='300':
        a=np.asarray(Image.open(FG+'Liveries/CS300/BTI.png').convert('RGB')).copy();f=4096/900
        for x0,y0,x1,y1 in((141,8,270,42),(600,128,751,158)):r=[int(v*f) for v in(x0,y0,x1,y1)];q=a[r[1]:r[3],r[0]:r[2]];q[:]=np.median(q[:,-6:].reshape(-1,3),0)
        a[int(320*f):,int(0*f):]=243
    else:
        a=np.asarray(Image.open(FG+'Liveries/CS100/swiss.png').convert('RGB').resize((4096,4096),Image.LANCZOS)).copy();f=4096/900
        for x0,y0,x1,y1 in((144,18,308,72),(574,130,738,184)):r=[int(v*f) for v in(x0,y0,x1,y1)];a[r[1]:r[3],r[0]:r[2]]=255
        a[int(300*f):]=243
    q=a[:int(300*f)].astype(int);m=q[...,0]-q[...,1]>28;a[:int(300*f)][m]=np.clip(205-(q[...,0]-q[...,1])[m]*.55,120,205)[:,None].astype(np.uint8);return a
def swiss(var):
    from scipy import ndimage as nd
    s=np.asarray(Image.open(FG+'Liveries/CS100/swiss.png').convert('RGB').resize((4096,4096),Image.LANCZOS)).copy();a=cista(var);f=4096/900
    for x0,y0,x1,y1 in((144,18,308,57),(574,130,738,170)):r=[int(v*f) for v in(x0,y0,x1,y1)];q=s[r[1]:r[3],r[0]:r[2]].astype(int);m=nd.binary_closing(np.pad((q[...,0]-q[...,1]>60)&(q[...,0]>150),20),iterations=9)[20:-20,20:-20];a[r[1]:r[3],r[0]:r[2]][m]=(230,0,0)
    a[int(560*f):]=s[int(560*f):];return a
def okenka(d,T):                                # siluety okének cestujících, čtyřnásobně převzorkované
    m=(T['k']==5)&(T['P'][:,:,2].mean(1)>PRVNI);P=T['P'][m];zs,pr=PROF;z0,z1=zs[0],zs[-1];S=4;I=Image.new('L',(W*S,HT*S),0);dr=ImageDraw.Draw(I);an=np.arctan2(P[:,:,0],P[:,:,1]-np.interp(P[:,:,2],zs,pr[:,0]))/(2*np.pi)+.5;X=(P[:,:,2]-z0)/(z1-z0)*W*S;Y=(an*(HT-8)+4)*S
    for a,b in zip(X,Y):dr.polygon([(float(x),float(y)) for x,y in zip(a,b)],fill=255)
    a=np.asarray(I.resize((W,HT),Image.BOX)).astype(float)[...,None]/255;d[:HT]=(d[:HT]*(1-a)+np.array([20,23,27])*a).astype(np.uint8)
def upec(T,sel,fin,uv,g,src,motor=None):
    d=np.zeros((1216,W,4),np.uint8);s=sel&~g;nm=T['name'].astype(str)[s];U=T['U'][s].copy();U[...,1]=1-U[...,1];n=T['N'][s].mean(1);o=np.argsort((nm!='rudder')*1+2*(~fin[s]|(abs(n[:,0])>.7)),kind='stable');V.raster(d,uv[s][o],U[o],src);d=V.vypln(d);okenka(d,T);d[HT:,1280:]=[238,239,240]
    if motor:                                   # nápis na krytu motoru: na pravém by šel pozpátku, proto zrcadlově
        e=np.asarray(Image.open(motor).convert('RGB').resize((1024,1024))).astype(float);t=Image.fromarray(np.roll(e[:388,:493],70,1).astype(np.uint8))
        for i in(0,1):
            q=np.asarray(t).copy();m=q.min(2)<200;ys,xs=np.nonzero(m);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
            if i:q[y0:y1,x0:x1]=q[y0:y1,x0:x1][:,::-1]
            d[HT+4:HT+508,1284+i*384:1284+i*384+376]=np.asarray(Image.fromarray(q).resize((376,504),Image.LANCZOS))
    return d
if __name__=='__main__':
    n='bcs-'+VAR;R,T=slozit(VAR);sel,fin,U,info,g=archy(VAR,T,R);A,Dt=detaily(T);A.save(OUT+n+'-detail.png');uv=np.where(sel[:,None,None],U,Dt);C=(np.clip(T['C'],0,1)*255).astype(np.uint8);print(n,len(T['P']),'nátěr',sel.sum(),'kostí',len(R.b),info)
    def tab(o):
        return {k:v for k,v in o.items()}
    info['kosti']=[dict(n=a,o=[tab(q) for q in b]) for a,b in R.b];Y=T['P'][:,:,1];bn=np.array([a for a,_ in R.b],dtype=object)[T['b']];info['kola']={k:float(Y[np.isin(bn,l)].min()) for k,l in dict(n=['kolaN'],m=['kolaL','kolaR']).items()}
    mid=lambda b:float((T['P'][bn==b][:,:,2].min()+T['P'][bn==b][:,:,2].max())/2);info['zadni']=mid('kolaL');info['pridove']=mid('kolaN');info['vetrak']=[5.536,DY-4.01626,-6.93,.93];F=R.fus;q=F.reshape(-1,3);info['bricho']=float(q[:,1].min());info['hrbet']=float(q[:,1].max());info['vyska']=float(Y.max());info['rozpeti']=float(np.ptp(T['P'][:,:,0]));info['trupR']=float(abs(q[:,0]).max());w=T['P'][T['name']=='wings'].reshape(-1,3);info['konec']=[float(v) for v in w[w[:,0].argmax()]];json.dump(info,open(OUT+n+'.rig.json','w'),separators=(',',':'));print({k:v for k,v in info.items() if k!='kosti'})
    gr=[('lak',sel&(T['k']!=5)),('detail',~sel&(T['k']!=5)),('sklo',T['k']==5)];h=[]
    with open(OUT+n+'.bin','wb') as f:
        for nm,q in gr:c=int(q.sum())*3;h.append((nm,c));f.write(T['P'][q].astype('<f4').tobytes());f.write(T['N'][q].astype('<f4').tobytes());f.write(uv[q].astype('<f4').tobytes());f.write(np.repeat(T['b'][q],3).astype('u1').tobytes());f.write(np.repeat(T['k'][q],3).astype('u1').tobytes());f.write(np.repeat(C[q],3,0).tobytes())
    json.dump(h,open(OUT+n+'.head.json','w'));Q=OUT+'l/';J=lambda k,a:Image.fromarray(a).save(Q+n+'-'+k+'.png')
    J('cisty',upec(T,sel,fin,uv,g,cista(VAR)));J('SWR',upec(T,sel,fin,uv,g,swiss(VAR)))
    if VAR=='300':J('BTI',upec(T,sel,fin,uv,g,np.asarray(Image.open(FG+'Liveries/CS300/BTI.png').convert('RGB')),FG+'Liveries/CS300/engines-BTI.png'))
