# Sestaví letadlo: díly -> tris.npz + rig.json, archy textur -> png. Spuštění: python3 vyroba.py a320|b738
import sys,json,os
import numpy as np
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import stavba as B
from ac import load
Image.MAX_IMAGE_PIXELS=None
FG,OUT='/tmp/fg/','/tmp/fg/out/';os.makedirs(OUT,exist_ok=True)
W,H,HT=2048,1216,704                       # arch nátěru: nahoře plášť trupu rozvinutý kolem osy, dole kýl zleva a zprava a winglet
A3={'cfm':('CFM56.ac','engine-CFM56.png',-2.26943),'leap':('CFMLEAP1A.ac','engine-leap1a.png',-2.33038),'iae':('IAEV2500.ac','engine-IAE-V2500.png',-2.28545),'pw':('PW1100G.ac','engine-pwpp.png',-2.33034)}
DROP=('Cargo1.Inner','Cargo2.Inner','Cargo3.Inner','DoorHinge','Placards','RatSpinner','ULD','NurbsPath','MLGCables','LockStay','Lockstay','GearLDoorActuator','FlapMechanism','SpoilerActuator','CargoDoorActuators','ReverserActuators','rearwindows.int','windows.int','seats','apuflap','Group20','EngineLEAPR.003','EngineIAEV2500R.004','Circle.006','doorrhrear','dorrhfront','doorLF.001','fuselage.001','oldlanding')
def rozmer(m):                              # Boeing má pod kýlem ještě pás s kryty motorů, protože je aerolinky malují
    global H
    H=1600 if m=='b738' else 1216
PAS=(.12,.694,.334,.608)                    # výřez krytů motorů v předloze Boeingu (x0,x1,y0,y1 shora)
k_=dict(lak=0,kov=1,gondola=2,winglet=3,guma=4,sklo=5,vetrak=6,vir=7)
def profil(P):                              # osa trupu po délce, pro rozvinutí pláště: válec má osu pevnou, na přídi a na zádi ji určuje spodek a šířka
    Q=np.concatenate([P.reshape(-1,3),(P[:,0]+P[:,1])/2,(P[:,1]+P[:,2])/2,(P[:,2]+P[:,0])/2,P.mean(1)]);x,y,z=Q.T;zs=np.linspace(z.min(),z.max(),180);c=[]
    for a in zs:
        m=(abs(z-a)<.5)&(y<2.3);q=y[m&(abs(x)<.45)];c.append((q.min() if len(q) else np.nan,abs(x[m]).max() if m.any() else np.nan))
    c=np.array(c);w=np.minimum(c[:,1],2.0);v=c[:,0]+w;val=(zs>-12)&(zs<-7);c0=np.nanmedian(v[val]);v=np.where((zs>-13)&(zs<9),c0,v);ok=~np.isnan(v);v=np.interp(zs,zs[ok],v[ok]);k=np.ones(9)/9;v=np.convolve(np.pad(v,4,'edge'),k,'valid');return zs,np.c_[v,w]
MX=(1.135,1.05,.13,-.42)                    # motor LEAP-1B proti CFM56-7B: větrák 1,76 m proti 1,55 m, posunutý dopředu a nahoru
def max8(P,s,n):
    c=np.array([s*5.145,-1.2,-3.3]);Q=(P-c)*[MX[0],MX[0],MX[1]]+c+[0,MX[2],MX[3]]
    if n.startswith('lreverserib'):         # pilovitá zadní hrana krytu
        z=Q[...,2];zm=(-1.61+3.3)*MX[1]-3.3+MX[3];a=np.arctan2(Q[...,1]-c[1]-MX[2],Q[...,0]-c[0]);t=np.abs((a/(2*np.pi)*18)%1-.5)*2;w=np.clip((z-zm+.42)/.42,0,1);Q[...,2]=z+w*(t-.35)*.30
    return Q
def slozit(model,var):
    rozmer(model)
    if model=='a320':
        eac,etex,B.ENG['c']=A3[var];R=B.a320();src=[(FG+'a320/Models/Fuselage/res/A320-216.ac',''),(FG+'a320/Models/Fuselage/res/'+eac,'')];tip='Sharklet';no='---'
        if var in('cfm','iae','cfmF','iaeF'):pass
    else:
        R=B.b738(var);M=FG+'yv/Models/';src=[(M+'737-800.ac',''),(M+'LWing.ac','L:'),(M+'LWing.ac','R:'),(M+'nosegear.ac','N:'),(M+'HorzStab.ac',''),(M+'VertStab.ac',''),(M+'winglet2.ac','')];tip='winglet';no='---'
    out=dict(P=[],N=[],U=[],b=[],k=[],C=[],t=[]);names=[];miss=set(R.ob)
    for path,pre in src:
        mats,obs=load(path)
        for o in obs:
            n=o['name']
            if not o['surfs'] or n=='Rat' or n.startswith('Door') and n.endswith('Inner') or any(d.lower() in n.lower() for d in DROP) or no in n or 'glass.sharklet' in n and tip!='Sharklet':continue
            q=B.rohy(o,mats)
            if q is None:continue
            P,N,U,mi,D=q
            if pre=='R:' and n in('engnose.001','lreverserib_0','lreverserib_1'):P=P+[10.29,0,0]
            elif pre=='R:':P=P*[-1,1,1];N=N*[-1,1,1];P,N,U=P[:,::-1],N[:,::-1],U[:,::-1]
            if var=='leap' and model=='b738' and pre in('L:','R:') and n in('engnose','engnose.001','lreverserib_0','lreverserib_1','engcore','tailpipe','fan','fan_1'):P=max8(P,-1 if pre=='L:' else 1,n)
            full=n if pre not in('L:','R:') and not(pre=='N:' and n in('Bearing','Tires')) else pre+n;bone=R.ob.get(full,0);miss.discard(full);names.append((full,bone,len(P)))
            tex=o['tex'].split('/')[-1] if o['tex'] else None;col=np.array([mats[j][1] for j in mi]);kk=np.zeros(len(P),int)
            if n.startswith('FanSpinning'):kk[:]=k_['vir']
            elif n.startswith('Fan') and 'Fairing' not in n or n in('fan','fan_1'):kk[:]=k_['vetrak']
            elif n.startswith('Intake') or n=='engnose':kk[:]=k_['kov']
            elif 'Fence' in n:kk[:]=k_['lak']
            elif tip in n and 'glass' not in n:kk[:]=k_['winglet']
            elif 'glass' in n or n in('Windsheild','windows.ext','rearwindows.ext') or 'LightWing' in n:kk[:]=k_['sklo']
            elif (n.startswith('Engine') and not n.endswith('Inner') and 'Fairing' not in n) or n.startswith('Reverser') and not n.endswith('Inner') or n in('engnose.001','lreverserib_0','lreverserib_1'):kk[:]=k_['gondola']
            elif n=='Tires':kk[:]=k_['guma']
            elif tex is None and model!='a320' and n in('tailpipe','engcore','mglhlowerstrut','nlowerstrut','mglhaxle'):kk[:]=k_['kov']
            if tex is None and model=='a320':col[:]=.55
            for a,v in(('P',P),('N',N),('U',U),('b',np.full(len(P),bone)),('k',kk),('C',col if tex is None else np.ones((len(P),3))),('t',np.array([tex or '-']*len(P),dtype=object))):out[a].append(v)
            if a and n in('fuselage','Fuselage'):R.fus=P
    if model=='b738':                        # Boeing nemá v předloze rozmazaný větrák: doplněný kotouč ve stejném místě
        for s,n in((1,'L'),(-1,'R')):
            a=np.linspace(0,2*np.pi,41);c=np.array([s*-5.16,-1.2,-4.66]);r1,r2=.27,.775;mm=(lambda P,s:max8(P,s,'disk')) if var=='leap' else (lambda P,s:P);e=lambda r,q:c+np.stack([r*np.cos(q),r*np.sin(q),0*q+(r-r1)*.02],-1);P=np.concatenate([np.stack([e(r1,a[:-1]),e(r2,a[1:]),e(r2,a[:-1])],1),np.stack([e(r1,a[:-1]),e(r1,a[1:]),e(r2,a[1:])],1)]);P=mm(P,-1 if n=='L' else 1);q=len(P);full=n+':disk';miss.discard(full);names.append((full,R.ob[full],q))
            for k,v in(('P',P),('N',np.tile([0,0,-1.],(q,3,1))),('U',np.zeros((q,3,2))),('b',np.full(q,R.ob[full])),('k',np.full(q,7)),('C',np.ones((q,3))),('t',np.array(['-']*q,dtype=object))):out[k].append(v)
    T={a:np.concatenate(v) for a,v in out.items()};T['name']=np.concatenate([np.array([n]*c,dtype=object) for n,_,c in names])
    R.plast=T['P'][[n in('fuselage','Fuselage','lhngdoor','rhngdoor') or n.startswith(('NLGForewardDoor','NLGAftDoor')) and not n.endswith('Inner') for n in T['name'].astype(str)]]   # plášť i s dvířky podvozku: bez nich je v přídi díra a osa by v ní uskočila nahoru
    if miss:print('chybí díly',sorted(miss)[:30])
    return R,T
# ---- co patří na arch nátěru
LIV=lambda model,n:(n in('Fuselage','Rudder','GPUServiceDoor','AvionicsVentDoor','ApuFlap','OutflowValveDoor1','OutflowValveDoor2','Cargo1','Cargo2','Cargo3') or n.startswith(('Door','NLGForewardDoor','NLGAftDoor','MLGGearDoor','Antenna')) and not n.endswith('Inner')) if model=='a320' else n in('fuselage','rudder','vstab','cargodoorF','cargodoorR','lhfairing','lhngdoor','rhngdoor','L:lhfairing','R:lhfairing') or n.startswith(('door','Eexit'))
def rozvin(model,R,T):
    zs,pr=profil(R.plast);z0,z1=zs[0],zs[-1];nm=T['name'];u8=np.array([LIV(model,a) for a in np.unique(nm)]);sel=np.isin(nm,np.unique(nm)[u8]);P,N=T['P'],T['N'];C=P.mean(1);n=N.mean(1)
    yf=2.35 if model=='a320' else 2.75;zf=9.5 if model=='a320' else 6.;fin=sel&(P[:,:,1].min(1)>yf-.55)&(C[:,1]>yf)&(C[:,2]>zf)&(abs(C[:,0])<.55)|np.isin(nm,['Rudder','rudder','vstab'])
    U=np.zeros((len(P),3,2));yc=np.interp(P[:,:,2],zs,pr[:,0]);an=np.arctan2(P[:,:,0],P[:,:,1]-yc)/(2*np.pi)+.5   # 0 = spodek zleva, .5 = hřbet
    c=an.mean(1);sp=an.max(1)-an.min(1)>.5;an=np.where((sp[:,None])&(an<.5)&(np.median(an,1)>.5)[:,None],an+1,an);an=np.where((sp[:,None])&(an>.5)&(np.median(an,1)<=.5)[:,None],an-1,an)
    U[...,0]=(P[:,:,2]-z0)/(z1-z0);U[...,1]=np.clip(an,-.02,1.02)*(HT-8)/H+4/H
    f=P[fin];fy0,fy1,fz0,fz1=f[:,:,1].min(),f[:,:,1].max(),f[:,:,2].min(),f[:,:,2].max();sd=(np.where(abs(C[:,0])>.012,C[:,0],n[:,0])>0)
    U[fin,:,0]=((P[fin][:,:,2]-fz0)/(fz1-fz0)*632+4+np.where(sd[fin],640,0)[:,None])/W;U[fin,:,1]=(HT+4+(fy1-P[fin][:,:,1])/(fy1-fy0)*504)/H
    if model=='a320':T['k'][(T['k']==3)&(C[:,1]<.62)]=0
    pas=np.zeros(len(P),bool)
    if model=='b738':
        pas=np.isin([a.split(':')[-1] for a in nm.astype(str)],['engnose.001','lreverserib_0','lreverserib_1'])&(nm!='x');u=T['U'][pas];U[pas,:,0]=(8+np.clip((u[...,0]-PAS[0])/(PAS[1]-PAS[0]),0,1)*1008)/W;U[pas,:,1]=(HT+512+8+np.clip((1-u[...,1]-PAS[2])/(PAS[3]-PAS[2]),0,1)*368)/H
    tip=T['k']==3;info=dict(z0=float(z0),z1=float(z1),fin=[float(v) for v in(fy0,fy1,fz0,fz1)])
    if tip.any():
        q=P[tip];y0,y1,a0,a1=q[:,:,1].min(),q[:,:,1].max(),q[:,:,2].min(),q[:,:,2].max();ven=(n[tip][:,0]*C[tip][:,0]>0);U[tip,:,0]=(1280+4+np.where(ven,0,384)[:,None]+(q[:,:,2]-a0)/(a1-a0)*376)/W;U[tip,:,1]=(HT+4+(y1-q[:,:,1])/(y1-y0)*504)/H;info['tip']=[float(v) for v in(y0,y1,a0,a1)]
    return sel|tip|pas,fin,U,info,(zs,pr)
def raster(dst,Ud,Us,src,wrap=True):       # přenese src (uv Us, počátek vlevo nahoře) do dst podle cílových uv Ud
    h,w=dst.shape[:2];sh,sw=src.shape[:2]
    for a,s in zip(Ud*[w,h],Us):
        x0,y0=np.floor(a.min(0)-1.5).astype(int);x1,y1=np.ceil(a.max(0)+1.5).astype(int);x0,y0=max(0,x0),max(0,y0);x1,y1=min(w,x1),min(h,y1)
        if x1<=x0 or y1<=y0:continue
        X,Y=np.meshgrid(np.arange(x0,x1)+.5,np.arange(y0,y1)+.5);d=(a[1,1]-a[2,1])*(a[0,0]-a[2,0])+(a[2,0]-a[1,0])*(a[0,1]-a[2,1])
        if abs(d)<1e-9:continue
        l0=((a[1,1]-a[2,1])*(X-a[2,0])+(a[2,0]-a[1,0])*(Y-a[2,1]))/d;l1=((a[2,1]-a[0,1])*(X-a[2,0])+(a[0,0]-a[2,0])*(Y-a[2,1]))/d;l2=1-l0-l1;t=1.2/max(1,np.sqrt(abs(d)));m=(l0>-t)&(l1>-t)&(l2>-t)
        if not m.any():continue
        u=l0[m]*s[0,0]+l1[m]*s[1,0]+l2[m]*s[2,0];v=l0[m]*s[0,1]+l1[m]*s[1,1]+l2[m]*s[2,1];iu=np.clip(((u%1) if wrap else np.clip(u,0,1))*sw,0,sw-1).astype(int);iv=np.clip(((v%1) if wrap else np.clip(v,0,1))*sh,0,sh-1).astype(int);dst[Y[m].astype(int),X[m].astype(int),:3]=src[iv,iu,:3]
        if dst.shape[2]>3:dst[Y[m].astype(int),X[m].astype(int),3]=255
def vypln(img):                              # prázdná místa doplní nejbližší barvou, ať se nic neprolíná do černa
    from scipy import ndimage as nd
    i=nd.distance_transform_edt(img[...,3]==0,return_distances=False,return_indices=True);return img[i[0],i[1],:3]

# ---- společný arch detailů (křídla, podvozek, motory, šachty)
LV={'a320':['PW-NEO/4k/DLH','CFM-NEO/4k/SAS','CFM-NEO/4k/BAW','CFM/4k/AUA','CFM/4k/SWR','IAE/4k/SAS','IAE/4k/QTR']}
def neutral():
    f=OUT+'neutral.png'
    if not os.path.exists(f):
        a=np.stack([np.asarray(Image.open(FG+'a320/Models/Liveries/'+l+'-fuselage.png').convert('RGB')) for l in LV['a320']]);Image.fromarray(np.median(a,0).astype(np.uint8)).save(f)
    return Image.open(f).convert('RGB')
def detaily(model,var,T,sel):
    t=T['t'].astype(str);U=T['U'];D=np.zeros_like(U);
    if model=='a320':
        w=h=2048;A=Image.new('RGB',(w,h),(222,224,226));N=neutral();A.paste(N.crop((0,int(.43*4096),4096,4096)).resize((2048,1167),Image.LANCZOS),(0,0));A.paste(N.crop((0,0,4096,246)).resize((2048,123),Image.LANCZOS),(0,1168))
        def rgb(p):m=Image.open(p).convert('RGBA');b=Image.new('RGBA',m.size,(150,152,155,255));b.alpha_composite(m);return b.convert('RGB')
        r=FG+'a320/Models/Fuselage/res/';A.paste(rgb(r+'LandingGears.png').resize((720,720),Image.LANCZOS),(0,1300));A.paste(rgb(r+'Static-Elements.png').resize((716,716),Image.LANCZOS),(722,1300));E=np.asarray(rgb(r+A3[var][1])).copy()
        e=E.astype(int)                       # nálepky výrobců motorů na skutečných linkách nejsou: přemalovat okolní barvou
        if var=='leap':
            q=(e[...,0]>150)&(e[...,1]<90)&(e[...,2]<90);ys=np.nonzero(q.any(1))[0]
            for yy in range(max(0,ys[0]-14),min(2048,ys[-1]+15)):
                if q[max(0,yy-14):yy+15].any():c0,c1=E[yy,295].astype(float),E[yy,488].astype(float);k=np.linspace(0,1,193)[:,None];E[yy,295:488]=c0*(1-k)+c1*k
        if var=='pw':
            for y0,y1 in((520,634),(1408,1526)):
                a,b=np.median(E[y0:y1,280:296],1)[:,None].astype(float),np.median(E[y0:y1,496:512],1)[:,None].astype(float);k=np.linspace(0,1,212)[None,:,None];E[y0:y1,290:502]=a*(1-k)+b*k
            q=E[:,:240].astype(int);z=(q[...,1]-q[...,0]>40);E[:,:240][z]=[58,62,66]
        A.paste(Image.fromarray(E).resize((606,606),Image.LANCZOS),(1440,1300))
        R={'LandingGears.png':(0,1300,720,720),'Static-Elements.png':(722,1300,716,716),A3[var][1]:(1440,1300,606,606)};x,y=U[...,0]%1.0000001,1-U[...,1]%1.0000001;m=t=='Fuse-Main.png';lo=y.mean(1)>.24
        D[...,0]=x*2048;D[...,1]=np.where(lo[:,None],(y-.43)/.57*1167,1168+y*2048);bad=m&~sel&lo&(y.min(1)<.425);print('  mimo výřez',bad.sum(),np.unique(T['name'][bad].astype(str))[:12])
        bad|=np.isin(T['name'].astype(str),['FairingL3','FairingR3'])|np.char.startswith(T['name'].astype(str),'WingtipFence')|(np.char.startswith(T['name'].astype(str),'Sharklet')&~sel);D[bad,:,1]=1295;D[bad,:,0]=100
    else:
        w,h=2048,1024;A=Image.new('RGB',(w,h),(255,255,255));M=FG+'yv/Models/'
        def rgb(p,bg=(160,162,165,255)):m=Image.open(p).convert('RGBA');b=Image.new('RGBA',m.size,bg);b.alpha_composite(m);return b.convert('RGB')
        L=[('newwings.png',0,0,512,512),('HorzStab.png',512,0,512,512),('gear.png',0,512,512,512),('mainwheel.png',512,512,512,256),('fans-spiral.png',512,768,256,256),('Fairing.png',768,768,110,138),('737-800.png',1024,0,1024,1024)];R={}
        for n,a,b,c,d in L:A.paste(rgb(M+(n if n!='737-800.png' else 'Liveries-800/blnk.png')).resize((c,d),Image.LANCZOS),(a,b));R[n]=(a,b,c,d)
        R['-']=(960,960,4,4);x,y=U[...,0],1-U[...,1]
        x=np.where((x>=0)&(x<=1),x,x%1);y=np.where((y>=0)&(y<=1),y,y%1)
    for n,(a,b,c,d) in R.items():m=t==n;D[m,:,0]=a+1+x[m]*(c-2);D[m,:,1]=b+1+y[m]*(d-2)
    return A,D/[w,h]
ulozit=lambda img,f:(img if isinstance(img,Image.Image) else Image.fromarray(img)).save(f)
if __name__=='__main__':
    m,v=sys.argv[1],sys.argv[2];R,T=slozit(m,v);sel,fin,U,info,_=rozvin(m,R,T);A,D=detaily(m,v,T,sel);n=m+'-'+v;ulozit(A,OUT+n+'-detail.png')
    print(m,v,len(T['P']),'nátěr',sel.sum(),'kostí',len(R.b),info);uv=np.where(sel[:,None,None],U,D);C=(np.clip(T['C'],0,1)*255).astype(np.uint8)
    np.savez(OUT+n+'.npz',P=T['P'].astype('f4'),N=T['N'].astype('f4'),uv=uv.astype('f4'),b=T['b'].astype('u1'),k=T['k'].astype('u1'),C=C,liv=sel,fin=fin,U0=T['U'],t=T['t'].astype(str),name=T['name'].astype(str))
    def tab(o):
        if o['k']!='b':return o
        M=[np.array(m) for m in o['m']];q=[np.array(B.quat(m)) for m in M]
        for i in range(1,len(q)):
            if q[i]@q[i-1]<0:q[i]=-q[i]
        return dict(k='b',p=o['p'],m=[[round(float(v),5) for v in(*m[:3,3],*w)] for m,w in zip(M,q)])
    info['kosti']=[dict(n=a,o=[tab(q) for q in b]) for a,b in R.b];Y=T['P'][:,:,1];bn=np.array([a for a,_ in R.b],dtype=object)[T['b']];info['kola']={k:float(Y[np.isin(bn,l)].min()) for k,l in dict(n=['kolaN'],m=['kolaL','kolaR']).items()};info['zadni']=float(T['P'][bn=='kolaL'][:,:,2].mean());info['pridove']=float(T['P'][bn=='kolaN'][:,:,2].mean());q=T['P'][(T['k']==7)&(T['P'][:,0,0]>0)].reshape(-1,3);info['vetrak']=[float(v) for v in(*((q.min(0)+q.max(0))/2),np.ptp(q[:,1])/2)];zs,pr=profil(R.fus);c=pr[int(np.argmin(abs(zs+7)))];info['bricho']=float(c[0]-c[1]);info['hrbet']=info['bricho']+(4.14 if m=='a320' else 4.01);info['vyska']=float(Y.max());info['rozpeti']=float(np.ptp(T['P'][:,:,0]));info['trupR']=float(abs(R.fus[abs(R.fus[:,:,2].mean(1))<8][:,:,0]).max());json.dump(info,open(OUT+n+'.rig.json','w'),separators=(',',':'))
    # surová data pro node
    g=[('lak',sel&(T['k']!=5)),('detail',~sel&(T['k']!=5)),('sklo',T['k']==5)];h=[]
    with open(OUT+n+'.bin','wb') as f:
        for nm,q in g:
            c=int(q.sum())*3;h.append((nm,c));f.write(T['P'][q].astype('<f4').tobytes());f.write(T['N'][q].astype('<f4').tobytes());f.write(uv[q].astype('<f4').tobytes());f.write(np.repeat(T['b'][q],3).astype('u1').tobytes());f.write(np.repeat(T['k'][q],3).astype('u1').tobytes());f.write(np.repeat(C[q],3,0).tobytes())
    json.dump(h,open(OUT+n+'.head.json','w'))
