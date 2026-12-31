# Převod modelů pozemní techniky z FlightGear (GPL v2, repozitář FGMEMBERS-TERRAGIT/terragit) na díly pro Malou Ruzyni.
# Vstup: /tmp/gse/tg/Models/Airport. Výstup: /tmp/gse/out/predlohy.{json,bin} (díly po trojúhelnících) a atlas.png.
# Osy výsledku: příď vozu +z, vpravo −x, y nahoru, metry; z=0 je střed vozu.
import sys,os,json
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','letadla'))
import numpy as np,stavba as B
from ac import load
from PIL import Image,ImageDraw,ImageFont,ImageFilter
R='/tmp/gse/tg/Models/Airport/';V=R+'Vehicle/';O='/tmp/gse/out/';os.makedirs(O,exist_ok=True);A=2048
BIL=(236,238,237);ORANZ=(243,158,24)
# ---- dlaždice atlasu: jméno -> (x, y, w, h) v pixelech
DL=dict(kab=(0,0,512,512),cis=(512,0,512,512),cat=(1024,0,512,512),led=(1536,0,512,512),sch=(0,512,512,512),fol=(512,512,512,512),pan=(1024,512,512,512),gpu=(1536,512,512,512),mul=(0,1024,512,1024),nap=(512,1024,1024,512),uld=(1536,1024,512,512),kon=(512,1536,384,384),kuf=(896,1536,512,256),akh=(1408,1536,256,512),tyc=(896,1792,512,256),sch3=(1664,1536,384,384),bar=(512,1920,384,128))
atlas=Image.new('RGBA',(A,A),(128,128,128,255))
def rgb(f):return Image.open(f).convert('RGBA')
def vloz(n,im,skla=None,orez=False):
    """alfa atlasu: 0 díra, 140 lesklé sklo, 255 lak"""
    x,y,w,h=DL[n];im=im.convert('RGBA');a=np.array(im.split()[3]);al=np.where(a<100,0,255).astype('u1') if orez else np.full(a.shape,255,'u1');al=Image.fromarray(al)
    if skla:
        d=ImageDraw.Draw(al)
        for p in skla:d.polygon(p,fill=140)
    k=im.convert('RGB').resize((w,h),Image.LANCZOS);k.putalpha(al.resize((w,h),Image.BILINEAR));atlas.paste(k,(x,y))
def ton(im,box,od,na,sila=1.):
    """odstín plochy podobné barvě 'od' posune na 'na' a nechá stíny a spáry"""
    a=np.array(im.convert('RGB')).astype(float);x0,y0,x1,y1=box;p=a[y0:y1,x0:x1];l=p.mean(-1,keepdims=True);od=np.array(od,float);d=np.abs(p/np.maximum(l,1)-od/od.mean()).max(-1)
    m=np.clip((.16-d)/.05,0,1)*np.clip((l[...,0]-60)/50,0,1)*sila;q=np.clip(l/od.mean(),0,1.25)*np.array(na,float);p[:]=p*(1-m[...,None])+np.clip(q,0,255)*m[...,None];o=Image.fromarray(a.astype('u1')).convert('RGBA');o.putalpha(im.split()[3]) if im.mode=='RGBA' else 0;return o
def plocha(im,box,barva=None):
    """přemaluje cizí nápis okolní barvou"""
    d=ImageDraw.Draw(im);x0,y0,x1,y1=box;c=barva or tuple(int(v) for v in np.median(np.array(im.convert('RGB'))[max(0,y0-3):y0,x0:x1].reshape(-1,3),0));d.rectangle(box,fill=c+(255,));return im
KREM=(196,196,186)
# Volvo FM: bílá kabina, lesklá skla
k=rgb(V+'fuel/Fuel_Truck_Short_VolvoFM.png');k=ton(ton(k,(130,0,512,256),KREM,BIL),(68,256,512,512),KREM,BIL);SKLO=[[(184,31),(247,31),(271,88),(262,92),(192,84),(183,70)],[(370,31),(437,31),(440,78),(434,84),(355,92),(351,85)],[(82,280),(274,280),(281,345),(74,345)],[(264,22),(272,18),(306,95),(294,97)],[(350,18),(360,24),(326,97),(314,97)]]
vloz('kab',k,SKLO)
c=ton(rgb(V+'fuel/Fuel_Truck_Short_VolvoFM_cargo.png'),(0,0,512,512),KREM,BIL);vloz('cis',c)
c=ton(rgb(V+'catering/Catering_Loader_Truck_half_VolvoFM_cargo.png'),(0,0,512,512),KREM,BIL);vloz('cat',c)
c=ton(rgb(V+'deicing/volvo_deicing_truck_cargo.png'),(0,0,512,512),KREM,BIL);vloz('led',c)
s=rgb(V+'pushback/SCHOPF_F160.png');vloz('sch',s,[[(20,12),(76,12),(76,78),(14,78)],[(350,125),(420,125),(430,170),(396,190),(350,168)],[(8,412),(170,412),(170,450),(8,450)],[(186,408),(356,408),(356,455),(186,455)]])
# Transporter provozu letiště: na fotkách z plochy je jednobarevně žlutooranžový, předloha má berlínskou šachovnici
e=rgb(V+'EDDI-FollowMe.png');f=Image.new('RGBA',e.size,ORANZ+(255,));m=Image.new('L',e.size,0);d=ImageDraw.Draw(m)
OKNA=[[(28,20),(34,16),(128,16),(133,22),(141,62),(18,62),(20,34)],[(8,178),(180,178),(180,219),(1,219)],[(193,178),(236,178),(266,206),(266,220),(196,220)],[(86,412),(86,402),(118,370),(159,370),(156,412)],[(170,370),(344,370),(351,412),(170,412)],[(357,128),(372,112),(400,101),(466,101),(495,112),(506,126),(492,176),(470,165),(396,165),(372,176)]]
for p in OKNA:d.polygon(p,fill=255)
for b in [(290,0,318,30),(208,38,336,46),(230,53,313,60),(208,110,334,127),(232,130,310,134),(418,0,446,30),(482,0,510,30),(364,49,511,82),(0,106,163,146),(10,90,27,108),(132,90,149,108),(316,237,340,254),(488,250,501,267),(10,428,34,447),(362,442,374,460),(372,480,512,512),(174,222,182,236),(188,222,195,236),(157,415,168,428),(0,236,86,241),(82,287,262,298),(100,480,276,490),(498,235,512,242)]:d.rectangle(b,fill=255)
f.paste(e,(0,0),m);d=ImageDraw.Draw(f)
for l in [[(85,219),(85,288)],[(185,172),(185,288)],[(196,256),(196,288)],[(155,448),(155,480)],[(79,62),(79,92)],[(3,77),(149,77)]]:d.line(l,fill=(120,72,10),width=1)
for q in [((58,96),32),((283,92),32)]:pass
for cx,cy in [(50,290),(281,286),(69,486),(302,486)]:d.arc((cx-34,cy-34,cx+34,cy+34),180,360,fill=(66,44,14),width=2)
d.rectangle((92,98,102,102),fill=ORANZ);d.rectangle((416,484,464,494),fill=(238,238,236));d.rectangle((32,96,74,106),fill=(238,238,236));d.ellipse((265,113,277,125),fill=(26,27,28))
vloz('fol',f,OKNA)
# Panther: předloha je osmikolová a šedočervená, pražské vozy jsou šestikolové a celé červené (fotky z letiště)
p=rgb(V+'Rosenbauer_FLF_Panther8x8.png');q=np.array(p.convert('RGB')).astype(float);l=q.mean(-1);sed=(q[...,2]>q[...,0]*1.05)&(q[...,2]<q[...,0]*1.75)&(l>44)&(l<175)
Y,X=np.mgrid[:512,:512];sed&=~((X>438)&(X<496)&(Y>38)&(Y<100));kde=((Y>26)&(Y<152)&(X>84)&(X<512)&~((X>495)&(Y<44)))|((Y>250)&(X>256)&(Y<460)&~((Y<284)&((X>474)|(X<300)))&~((X>345)&(X<430)&(Y>280)&(Y<362)))|((Y>388)&(Y<470)&(X<224)&(X>26))
kolo=np.zeros_like(kde)
for cx in(112,195,352,421):kolo|=(X-cx)**2+(Y-146)**2<31**2
m=(sed&kde&~kolo);mm=np.array(Image.fromarray((m*255).astype('u1')).filter(ImageFilter.GaussianBlur(.7)))/255.;r=np.stack([np.clip(l*1.72+18,0,214),l*.17,l*.15],-1);q=q*(1-mm[...,None])+r*mm[...,None];p2=Image.fromarray(np.clip(q,0,255).astype('u1')).convert('RGBA')
for b,c in [((138,42,163,103),(196,22,18)),((459,124,490,128),(150,18,14)),((99,378,148,394),(30,31,33)),((36,378,58,392),(30,31,33)),((462,329,488,348),(176,22,18)),((474,390,501,404),(160,20,16)),((494,50,508,78),(190,22,18)),((266,482,306,496),(18,18,19)),((450,482,490,496),(18,18,19)),((30,182,60,192),(200,202,204))]:plocha(p2,b,c)
vloz('pan',p2,[[(44,64),(76,50),(108,44),(97,92),(70,96),(40,134),(26,112)],[(118,48),(136,44),(136,84),(120,78)],[(34,264),(218,264),(213,354),(36,354)]])
# agregát: bez cizí značky, světle šedé plochy na bílou
g=rgb(V+'generic-trailer-GPU.png').crop((0,0,512,512));d=ImageDraw.Draw(g)
for b in [(243,14,334,58),(240,206,336,250),(28,344,68,440)]:plocha(g,b,(236,236,238))
q=np.array(g).astype(float);l=q[...,:3].mean(-1);m=(q[...,:3].max(-1)-q[...,:3].min(-1)<16)&(l>95)&(l<232);m[:,440:]=False;q[m,:3]=(l[m]*.2+232*.8)[:,None];g=Image.fromarray(q.astype('u1'));vloz('gpu',g)
mu=rgb(V+'loader/Mulag_orbiter75.png');plocha(mu,(330,608,384,654),(232,232,232));vloz('mul',mu,[[(96,20),(248,20),(248,68),(96,68)],[(396-0,130),(470,130),(470,190),(372,190)],[(30,290),(80,290),(80,340),(14,340)]] if mu.width==512 else None)
u=rgb(V+'uldloader-gen1.png');vloz('uld',u)
t=rgb(V+'trailer/container_trailer.png');plocha(t,(378,452,464,500),(120,124,126));vloz('kon',t)
t=rgb(V+'trailer/baggage_trailer_bags.png');plocha(t,(188,122,222,150),(20,22,25));vloz('kuf',t)
t=rgb(V+'trailer/container_AKH.png');W,H=t.size
for b in [(100,535,395,680),(100,765,395,875)]:plocha(t,b)
vloz('akh',t)
vloz('tyc',rgb(V+'towbar/towbar.png'))
s=rgb(V+'stairs3-lirq1.png');q=np.array(s).astype(float);l=q[...,:3].mean(-1);mo=(q[...,2]>q[...,0]*1.35)&(q[...,2]>40);ze=(q[...,1]>q[...,0]*1.25)&(q[...,1]>q[...,2]*1.05);q[mo|ze,:3]=(222,224,223);hn=(q[...,0]>q[...,2]*1.22)&(q[...,0]>90)&(q[...,0]<235);hn[:,:]&=(np.mgrid[:256,:256][0]>105);q[hn,:3]=(46,56,60);sv=(q[...,:3].max(-1)-q[...,:3].min(-1)<34)&(q[...,:3].mean(-1)>150)&(np.mgrid[:256,:256][0]>80);q[sv,:3]=q[sv,:3]*.25+np.array([226,228,227])*.75;s=Image.fromarray(q.astype('u1'));d=ImageDraw.Draw(s)
for b in [(0,84,124,116),(186,112,214,138),(134,230,152,246)]:d.rectangle(b,fill=(226,228,227,255))
vloz('sch3',s)
atlas.save(O+'atlas0.png')
# ---- díly
VOZY={};BIN=[]
UV={'Fuel_Truck_Short_VolvoFM.png':'kab','Catering_Loader_Truck_half_VolvoFM.png':'kab','volvo_deicing_truck.png':'kab','volvo_TJS560.png':'kab','Fuel_Truck_Short_VolvoFM_cargo.png':'cis','Catering_Loader_Truck_half_VolvoFM_cargo.png':'cat','volvo_TJS560_cargo.png':'cat','volvo_deicing_truck_cargo.png':'led','SCHOPF_F160.png':'sch','EDDI-FollowMe.png':'fol','Rosenbauer_FLF_Panther8x8.png':'pan','generic-trailer-GPU.png':'gpu','Mulag_orbiter75.png':'mul','DFZ30.png':'mul','container_trailer.png':'kon','baggage_trailer_bags.png':'kuf','container_AKH.png':'akh','towbar.png':'tyc','stairs3-lirq1.png':'sch3','uldloader-gen1.png':'uld'}
BOD=(-1,-1)     # bez textury: barva je ve vrcholech, uv ukazuje na bílý bod atlasu
def nacti(f,vyhod=()):
    """vrátí pole trojúhelníků s atributy: P N U C(barva) S(povrch, světlo) a jméno objektu"""
    mats,obs=load(R+f);L=[]
    for o in obs:
        if not o['surfs'] or o['name'] in vyhod:continue
        q=B.rohy(o,mats)
        if q is None:continue
        P,N,U,M,_=q;t=(o['tex'] or '').split('/')[-1];n=len(P);dv=np.zeros(n,bool)
        if 'glass' in t:       # průhledná výplň oken se zahodí, rám zůstane tmavý
            im=np.array(Image.open(os.path.join(os.path.dirname(R+f),o['tex'])).convert('RGBA'))[...,3];c=U.mean(1);al=im[np.clip(((1-c[:,1])*im.shape[0]).astype(int),0,im.shape[0]-1),np.clip((c[:,0]*im.shape[1]).astype(int),0,im.shape[1]-1)];ok=al>200;P,N=P[ok],N[ok];n=len(P);U=np.full((n,3,2),-1.);C=np.full((n,3,3),.06)
        elif t in UV:
            U=U-np.floor(U.min(1,keepdims=True)+1e-4);U=np.clip(U,0,1);x,y,w,h=DL[UV[t]]
            if t.startswith('generic'):U[...,0]*=2;U=np.clip(U,0,1)
            pad=1.0;U=np.stack([(x+pad+U[...,0]*(w-2*pad))/A,(y+pad+(1-U[...,1])*(h-2*pad))/A],-1);C=np.ones((n,3,3))
        else:U=np.full((n,3,2),-1.);C=np.repeat(np.array([mats[j][1] for j in M],float)[:,None],3,1)
        nm=o['name'];lam=1 if 'front' in nm.lower() and 'light' in nm.lower() and 'signal' not in nm else 2 if 'rear' in nm and 'ight' in nm else 8 if nm in('Lights_side','Light_signal_fr') else 3 if nm in('warning_light_glass','lift_05_siren') or nm=='Sphere' and 'SCHOPF' in f else 0
        S=np.zeros((n,3,2));S[...,1]=lam;L.append((nm,P.copy(),N.copy(),U,C,S))
    return L
def spoj(L):return [np.concatenate([l[i] for l in L]) for i in range(1,6)] if L else None
def vyber(D,m):return [d[m] for d in D]
def otoc(D):  # předloha má příď −z, scéna +z
    for d in(D[0],D[1]):d[...,0]*=-1;d[...,2]*=-1
    return D
def rez(D,z,strana):
    """ořízne trojúhelníky rovinou z; nechá stranu +1 (větší z) nebo −1"""
    out=[[] for _ in D]
    for i in range(len(D[0])):
        s=(D[0][i][:,2]-z)*strana
        if (s>=0).all():
            for k,d in enumerate(D):out[k].append(d[i])
            continue
        if (s<0).all():continue
        pol=[]
        for a in range(3):
            b=(a+1)%3
            if s[a]>=0:pol.append([d[i][a] for d in D])
            if (s[a]>=0)!=(s[b]>=0):t=s[a]/(s[a]-s[b]);pol.append([d[i][a]*(1-t)+d[i][b]*t for d in D])
        for j in range(1,len(pol)-1):
            for k in range(len(D)):out[k].append(np.stack([pol[0][k],pol[j][k],pol[j+1][k]]))
    return [np.array(o) if o else np.zeros((0,)+D[k].shape[1:]) for k,o in enumerate(out)]
def uloz(voz,dily,**rig):
    """dily: {jméno: D}; z se srovná na střed vozu (rig zs)"""
    V={'dily':[],**{k:v for k,v in rig.items() if k!='zs'}};zs=rig.get('zs',0)
    for n,D in dily.items():
        if D is None or not len(D[0]):print('  prázdný díl',voz,n);continue
        D=[d.astype('f4') for d in D];D[0][...,2]-=zs;p=D[0].reshape(-1,3);V['dily'].append(dict(n=n,c=len(p),od=sum(b.nbytes for b in BIN),min=p.min(0).round(4).tolist(),max=p.max(0).round(4).tolist()))
        BIN.extend([D[0],D[1],D[2],D[3],D[4]])
    VOZY[voz]=V;print(voz,{d['n']:d['c']//3 for d in V['dily']})
def rozdel(L,pravidla,zbytek='telo'):
    g={zbytek:[]}
    for l in L:
        k=next((n for n,s in pravidla.items() if l[0] in s),zbytek);g.setdefault(k,[]).append(l)
    return {k:otoc(spoj(v)) for k,v in g.items() if v}
def strany(D):  # kola jedné nápravy na levé a pravé
    m=D[0].mean(1)[:,0]>0;return vyber(D,m),vyber(D,~m)
VOL=['Cylinder.001','Cylinder.002','Cylinder.003']      # dvojmontáž zadní nápravy
# cisterna
g=rozdel(nacti('Vehicle/fuel/Fuel_Truck_Short_VolvoFM.ac'),{'zadni':VOL,'zadni2':['Cylinder.014','Cylinder.018'],'predniP':['fr_wheels_right'],'predniL':['fr_wheels_left']});uloz('cisterna',g,zs=-.38)
g=rozdel(nacti('Vehicle/catering/Catering_Loader_Truck_half_VolvoFM-stowed.ac',('Cube.027',)),{'zadni':VOL,'predni':['Cylinder.008'],'skrin':['cargo_box','warning_light_glass','platform_0','platform_1','Lights_side'],'ramenoA':['arm_bottom'],'ramenoB':['arm_top'],'opery':['piston_02_left','piston_02_right']});g['predniL'],g['predniP']=strany(g.pop('predni'));uloz('catering',g,zs=-.2)
g=rozdel(nacti('Vehicle/deicing/volvo_deicing_truck.ac'),{'zadni':VOL,'predni':['Cylinder.008']});g['predniL'],g['predniP']=strany(g.pop('predni'));uloz('led',g,zs=.2)
L=nacti('Vehicle/sweeper/volvo_TJS560.ac')
for l in L:   # pluh a smeták: na fotkách z Ruzyně je zimní technika žlutá a oranžová
    if (l[3]<0).all():
        z=l[1][...,2].mean();cern=l[0] in('Cylinder.012','Cylinder.017','Cube.081','Cube.084');l[4][:]=(.05,.05,.055) if cern else (.93,.60,.05) if l[0] not in('Cube.061','Cube.062','Cube.063','Cylinder.013','Cylinder.014') else (.45,.46,.47)
predek={l[0] for l in L if l[1][...,2].max()<1.25};g=rozdel(L,{'zadni':['Cylinder.001','Cylinder.002','Cylinder.003'],'predni':['Cylinder.008'],'vlekkola':['Cylinder'],'vlek':[l[0] for l in L if l[0] not in predek and l[0]!='Cylinder']+['Cube.020','Cube.022']})
g['predniL'],g['predniP']=strany(g.pop('predni'));uloz('pluh',g,zs=-1.5)
g=rozdel(nacti('Vehicle/pushback/SCHOPF_F160.ac'),{'kola':['Cylinder']});k=g.pop('kola');z=k[0].mean(1)[:,2]
for n,m in(('predni',z>-3.7),('zadni',z<=-3.7)):g[n+'L'],g[n+'P']=strany(vyber(k,m))
uloz('schopf',g,zs=-3.03)
L=nacti('Vehicle/loader/loader_Mulag_orbiter75.ac');g=rozdel(L,{'pas':['loader_arm_0','loader_arm_1'],'zadni':['Cylinder'],'predniL':['fr_wheel_left'],'predniP':['fr_wheel_right']})
for n in('telo','pas'):
    D=g[n]
    if n=='pas':
        P=D[0];nn=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);ar=np.linalg.norm(nn,axis=1)/2;ny=nn[:,1]/np.maximum(ar*2,1e-9);sir=P[...,0].max(1)-P[...,0].min(1);gum=(np.abs(ny)>.8)&(sir>.45)&(ar>.03);D[4][gum,:,0]=2;D[3][gum]=.13;print('pás',gum.sum())
    b=(D[2]<0).all((1,2));sv=D[3][b].mean((1,2))>.7;x=D[3][b];x[sv]=(.90,.91,.90);D[3][b]=x
uloz('pas',g,zs=.3)
g=rozdel(nacti('Vehicle/tow_volk_DFZ30/DFZ30.ac'),{'zadni':['Cylinder'],'predniL':['fr_wheel_left'],'predniP':['fr_wheel_right']});uloz('tahac',g,zs=0)
L=nacti('Vehicle/trailer/container_trailer.ac',('Bar_parking',));g=rozdel(L,{'predek':['Axle_front.003','Axle_front.004','Bar_down','Cube.078'],'predni':['Axle_front.005'],'zadni':['Cylinder.005']});uloz('plosinak',g,zs=-4.25)
uloz('kontejner',{'telo':otoc(spoj(nacti('Vehicle/trailer/container_AKH.ac')))});uloz('kufry',{'telo':otoc(spoj(nacti('Vehicle/trailer/baggage_trailer_bags.ac')))},zs=-2.44)
uloz('tyc',{'telo':otoc(spoj(nacti('Vehicle/towbar/towbar.ac')))},zs=0)
def koule(D,stredy,r,w):   # trojúhelníky kol podle středu a poloměru
    m=np.full(len(D[0]),-1);c=D[0]
    for i,(x,z) in enumerate(stredy):ok=((np.abs(c[...,0]-x)<w)&(np.hypot(c[...,1]-r,c[...,2]-z)<r*1.08)).all(1);m[ok]=i
    return m
D=otoc(spoj(nacti('Vehicle/generic-trailer-GPU.ac')));uloz('agregat',{'telo':D},zs=.36)
D=otoc(spoj(nacti('Vehicle/EDDI-FollowMe.ac')));x,y,w,h=DL['fol'];u=(D[2]*A-[x,y])/[w,h];m=((u[...,0]>.80)&(u[...,1]<.065)).all(1)&(D[0][...,1].max(1)<.8)&(np.abs(D[0][...,0]).min(1)>.6);K=vyber(D,m);T=vyber(D,~m);z=K[0].mean(1)[:,2];g={'telo':T}
for n,q in(('predni',z>0),('zadni',z<=0)):
    if q.any():g[n+'L'],g[n+'P']=strany(vyber(K,q))
uloz('transporter',g)
def bod(D,dl,px):
    x,y,w,h=DL[dl];u=np.array([(x+px[0])/A,(y+px[1])/A]);a,b,c=D[2][:,0],D[2][:,1],D[2][:,2];d=(b[:,0]-a[:,0])*(c[:,1]-a[:,1])-(b[:,1]-a[:,1])*(c[:,0]-a[:,0]);ok=np.abs(d)>1e-10;d=np.where(ok,d,1.);s=((u[0]-a[:,0])*(c[:,1]-a[:,1])-(u[1]-a[:,1])*(c[:,0]-a[:,0]))/d;t=((b[:,0]-a[:,0])*(u[1]-a[:,1])-(b[:,1]-a[:,1])*(u[0]-a[:,0]))/d;i=np.flatnonzero(ok&(s>=0)&(t>=0)&(s+t<=1));return [((D[0][j][0]+(D[0][j][1]-D[0][j][0])*s[j]+(D[0][j][2]-D[0][j][0])*t[j]).round(3).tolist(),D[1][j].mean(0).round(2).tolist()) for j in i]
for n,q in(('svetlo',(220,119)),('zadni',(18,98)),('boční',(328,246))):print('T4',n,bod(T,'fol',q)[:3])
# Panther 8x8 -> 6x6: vyříznout druhou nápravu a zbytek roztáhnout na skutečných 11,8 m
D=otoc(spoj(nacti('Vehicle/Rosenbauer_FLF_Panther8x8.ac')))
zk=lambda px:6.68-px/512*12.48
r=.70;osy=[zk(112),zk(195),zk(352),zk(421)];kolo=np.full(len(D[0]),-1)
for i,z in enumerate(osy):kolo[((np.hypot(D[0][...,1]-r,D[0][...,2]-z)<r*1.12)&(np.abs(D[0][...,0])>.55)).all(1)]=i
KO=[vyber(D,kolo==i) for i in range(4)];print('panther kola',[len(k[0]) for k in KO]);T=vyber(D,kolo<0);za,zb=zk(153.5),zk(236)
pred,zad=rez(T,za,1),rez(T,zb,-1);dz=za-zb;PR=1.32;z0=zk(317)      # po výřezu chybí metr a půl do skutečné délky šestikolu, roztáhne se hladký střed
def tah(D):z=D[0][...,2];D[0][...,2]=np.where(z>z0,z0+(z-z0)*(1+PR/(zb-z0)),z);return D
zad=tah(zad);pred[0][...,2]+=PR-dz;KO[0][0][...,2]+=PR-dz;T=[np.concatenate(x) for x in zip(pred,zad)];zs=(T[0][...,2].max()+T[0][...,2].min())/2;g={'telo':T}
# kola předlohy mají jen spodní půlku, vrchní je namalovaná na boku; nahradí je celá kola ze souboru vozy.mjs
print('osy pantheru',[round(float(z+(PR-dz if i==0 else 0)-zs),3) for i,z in enumerate(osy) if i!=1])
uloz('panther',g,zs=zs)
for q in((45,440),(200,440),(270,400)):print('panther',q,[(np.round(np.array(a)-[0,0,zs],3).tolist(),b) for a,b in bod(T,'pan',q)[:3]])
# schody: předloha leží podél osy x a u letadla má x=0
D=otoc(spoj(nacti('Vehicle/stairs3-lirq.ac')))
for d in(D[0],D[1]):x=d[...,0].copy();d[...,0]=d[...,2];d[...,2]=-x
sp=D[0][...,1].max(1)<.5;kol=sp&(np.abs(D[0][...,0]).min(1)>.84)
uloz('schody',{'telo':vyber(D,~kol),'kola':vyber(D,kol)},zs=-2.8)
# nakladač kontejnerů pro širokotrupá letadla: lože je zvlášť, aby se dalo zvednout
D=otoc(spoj(nacti('Vehicle/uldloader-gen.ac')))
for d in(D[0],D[1]):x=d[...,0].copy();d[...,0]=d[...,2];d[...,2]=-x
def kom(P):
    _,inv=np.unique(np.round(P.reshape(-1,3),3),axis=0,return_inverse=True);inv=inv.reshape(-1,3);p=list(range(inv.max()+1))
    def f(a):
        while p[a]!=a:p[a]=p[p[a]];a=p[a]
        return a
    for t in inv:p[f(t[1])]=f(t[0]);p[f(t[2])]=f(t[0])
    return np.array([f(t[0]) for t in inv])
k=kom(D[0]);loze=np.zeros(len(k),bool)
for c in np.unique(k):
    m=k==c;q=D[0][m].reshape(-1,3);lo,hi=q.min(0),q.max(0)
    if hi[1]<.46 and lo[2]<-4 and hi[2]<1.2:loze|=m
T=vyber(D,~loze)
def osa(D):  # záměna y a z, aby šel použít řez podle z
    for d in(D[0],D[1]):d[...,[1,2]]=d[...,[2,1]]
    return D
# přední plošina s obsluhou se zvedá celá: odřízne se nad podvozkem
v=T[0][...,2].mean(1)>.9;Q=osa(vyber(T,v));dol,hor=rez(Q,1.36,-1),rez(Q,1.36,1);uloz('nakladac',{'telo':[np.concatenate(x) for x in zip(vyber(T,~v),osa(dol))],'loze':vyber(D,loze),'mustek':osa(hor)})
with open(O+'predlohy.bin','wb') as f:
    for b in BIN:f.write(b.astype('f4').tobytes())
json.dump(VOZY,open(O+'predlohy.json','w'))
