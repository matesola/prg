# Nátěry E-Jetů: z bočních archů předlohy (YV3399/E-jet-family-YV, GPL v2) na společný arch 2048 × 1472 pro každou délku trupu.
# Trup jde podle úhlu kolem osy, příď a záď drží svou polohu, natahuje se jen prázdné místo mezi nápisy. Spouští se po ejet.py.
import sys,os,json
import numpy as np
from PIL import Image,ImageDraw,ImageFont
from scipy import ndimage as nd
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import vyroba as V,ejet as E
OUT,W,HT,H=E.OUT,E.W,E.HT,E.H;L_=E.FG+'Liveries/';S=2;R_=1.505;os.makedirs(OUT+'l',exist_ok=True)
def nacti(p):                                    # arch předlohy bez pozadí: kolem dílů se roztáhne nejbližší barva
    m=Image.open(p).convert('RGBA');m=m.resize((4096,2048),Image.LANCZOS) if m.size!=(4096,2048) else m;a=np.asarray(m).copy();r=a[2,2,:3].astype(int);bg=(a[...,3]<200)|(abs(a[...,:3].astype(int)-r).max(2)<9)
    if r.min()<200:l,n=nd.label(bg);c=np.bincount(l.ravel());bg=np.isin(l,[i for i in range(1,n+1) if c[i]>20000]);bg=nd.binary_dilation(bg,iterations=3)
    else:bg=a[...,3]<200
    i=nd.distance_transform_edt(bg,return_distances=False,return_indices=True);return a[i[0],i[1],:3]
def smaz(a,r,okraj=8):                          # přemaže obdélník (souřadnice v archu 2048 × 1024) barvou okolí
    x0,y0,x1,y1=[int(2*v) for v in r];q=a[y0-okraj:y1+okraj,x0-okraj:x1+okraj].reshape(-1,3);ring=np.concatenate([a[y0-okraj:y0,x0:x1].reshape(-1,3),a[y1:y1+okraj,x0:x1].reshape(-1,3)]);a[y0:y1,x0:x1]=np.median(ring,0)
_g={}
def zdroj(f):                                    # geometrie předlohy v původní délce, rozvinutá stejně jako cíl
    if f in _g:return _g[f]
    D=E.casti(f);tr=D['trupovka'];E.nastavOsu(tr['P']);osa_=E._o;n0,n1=tr['lo'][2],tr['hi'][2];l=[]
    for n in ['trupovka','kryt']+[k for k in D if k.startswith('door') and not k.endswith('.in')]+[k for k in D if k.startswith('geardoor.f')]:
        q=D[n];P=q['P'];U=np.zeros((len(P),3,2));U[...,0]=(P[:,:,2]-n0)/(n1-n0);U[...,1]=(np.clip(E.uhel(P),-.005,1.005)*(HT-8)+4)/HT;s=q['U'].copy();s[...,1]=1-s[...,1];nr=abs(q['N'].mean(1)[:,0]);l.append((U,s,np.argsort(nr,kind='stable')))
    P=np.concatenate([D[n]['P'] for n in('vstab','rudder')]);N=np.concatenate([D[n]['N'] for n in('vstab','rudder')]).mean(1);s=np.concatenate([D[n]['U'] for n in('vstab','rudder')]).copy();s[...,1]=1-s[...,1]
    y0,y1,z0,z1=P[:,:,1].min(),P[:,:,1].max(),P[:,:,2].min(),P[:,:,2].max();C=P.mean(1);pr=np.where(abs(C[:,0])>.012,C[:,0],N[:,0])>0;U=np.zeros((len(P),3,2));U[...,0]=((P[:,:,2]-z0)/(z1-z0)*632+4+np.where(pr,640,0)[:,None])/1280;U[...,1]=(4+(y1-P[:,:,1])/(y1-y0)*504)/512
    fin=(U,s,np.argsort(abs(N[:,0]),kind='stable'))
    fit={}                                       # bod bočního archu -> poloha na trupu, zvlášť pro levý a pravý bok
    q=tr;c=q['P'].mean(1);nn=q['N'].mean(1)
    for sd,m in((-1,(c[:,0]<-1)&(abs(nn[:,0])>.8)),(1,(c[:,0]>1)&(abs(nn[:,0])>.8))):u=q['U'][m].reshape(-1,2);p=q['P'][m].reshape(-1,3);A=np.c_[u,np.ones(len(u))];fit[sd]=(np.linalg.lstsq(A,p[:,2],rcond=None)[0],np.linalg.lstsq(A,p[:,1],rcond=None)[0])
    _g[f]=dict(l=l,fin=fin,n=(n0,n1),osa=osa_,fit=fit,D=D);return _g[f]
def rozvin(f,a):
    g=zdroj(f);d=np.zeros((HT*S,W*S,4),np.uint8)
    for U,s,o in g['l']:V.raster(d,U[o],s[o],a)
    k=np.zeros((512*S,1280*S,4),np.uint8);U,s,o=g['fin'];V.raster(k,U[o],s[o],a);return V.vypln(d),V.vypln(k)
def cil(v):
    J=json.load(open(OUT+f'ej-{v}.rig.json'));Z=np.load(OUT+f'ej-{v}.npz');E.nastavOsu(Z['P'][Z['name']=='trupovka']);return dict(J=J,osa=E._o,n=(J['z0'],J['z1']),okna=Z['P'][Z['name']=='okno'])
def sloupce(f,c,cf,ca):                          # cílový sloupec -> zdrojové z; cf a ca jsou místa, kde se trup prodlužuje nebo zkracuje
    (a0,a1),(b0,b1)=zdroj(f)['n'],c['n'];z=b0+(np.arange(W*S)+.5)/(W*S)*(b1-b0);of,oa=a0-b0,a1-b1;r=z.copy();p=z+of<cf;r=np.where(z<ca,z,ca)
    mez=cf-of;r=np.where(z<mez,z+of,np.maximum(r,cf) if of>0 else r);m2=ca-oa;r=np.where(z+oa>=ca,z+oa,np.where(z>=min(ca,m2),np.minimum(r,ca),r));return r
def ry(c,z,y,sd):yc=np.interp(z,*c['osa']);d=np.clip(np.asarray(y)-yc,-1.69,1.69);return ((np.arctan2(sd*R_*np.sqrt(np.maximum(0,1-(d/1.69)**2)),d)/(2*np.pi)+.5)*(HT-8)+4)*S
def cx(c,z):return (np.asarray(z)-c['n'][0])/(c['n'][1]-c['n'][0])*W*S
def obraz(c,d,im,z0,z1,y0,y1,sd,oblouk=0):    # položí obrázek (RGBA) na bok: z0 až z1 po délce, y0 dole, y1 nahoře; písmo se čte zleva
    im=np.asarray(im.convert('RGBA')).astype(float);X0,X1=int(cx(c,z0)),int(cx(c,z1));ys=np.array([ry(c,(z0+z1)/2,y,sd) for y in(y0,y1)]);A,B=int(ys.min()),int(ys.max())+1;yy=np.linspace(y0,y1,400);rr=ry(c,(z0+z1)/2,yy,sd)
    if oblouk:r0=ry(c,(z0+z1)/2,y0,sd);rr=r0+(1 if sd<0 else -1)*np.linspace(0,oblouk*138.,400);A,B=int(rr.min()),int(rr.max())+1   # oblouk: výška měřená po plášti, ne z boku
    o=np.argsort(rr)
    for r in range(A,B):
        y=np.interp(r+.5,rr[o],yy[o]);t=(y1-y)/(y1-y0)*im.shape[0]-.5
        if not 0<=t<im.shape[0]-1:continue
        i=int(t);row=im[i]*(1-t+i)+im[i+1]*(t-i);u=np.linspace(0,im.shape[1]-1,X1-X0);u=u if sd<0 else u[::-1];q=np.stack([np.interp(u,np.arange(im.shape[1]),row[:,k]) for k in range(4)],-1);al=q[:,3:]/255;d[r,X0:X1]=d[r,X0:X1]*(1-al)+q[:,:3]*al
def okenka(c,d,vylez,barva,vz):
    I=Image.new('L',(W*S,HT*S),0);dr=ImageDraw.Draw(I);P=c['okna']
    for t in P:
        x=cx(c,t[:,2]);y=((np.arctan2(t[:,0],t[:,1]-np.interp(t[:,2],*c['osa']))/(2*np.pi)+.5)*(HT-8)+4)*S;dr.polygon([(float(a),float(b)) for a,b in zip(x,y)],fill=255)
    m=np.asarray(I).astype(float)[...,None]/255
    for z in vylez:                              # obrys nouzového východu kolem nejbližšího okénka
        for sd in(-1,1):
            zs=np.unique(P[P[:,:,0].mean(1)*sd>0][:,:,2].mean(1).round(1));z0=min(zs,key=lambda w:abs(w-z));z0=np.median(P[(P[:,:,0].mean(1)*sd>0)&(abs(P[:,:,2].mean(1)-z0)<.3)][:,:,2]);O=Image.new('L',(W*S,HT*S),0);q=ImageDraw.Draw(O);h=[(z0+.29*np.sign(np.cos(w))*abs(np.cos(w))**.35,1.18+.53*np.sign(np.sin(w))*abs(np.sin(w))**.35) for w in np.linspace(0,2*np.pi,90)];pt=[(float(cx(c,a)),float(ry(c,a,b,sd))) for a,b in h];q.line(pt,fill=255,width=3);o=np.asarray(O).astype(float)[...,None]/255*.8;d[:]=d*(1-o)+np.array(vz)*o
    d[:]=d*(1-m)+np.array([20,23,27])*m
def panel(a,box,wh):x0,x1,y0,y1=box;return np.asarray(Image.fromarray(a[int((1-y1)*2048):int((1-y0)*2048),int(x0*4096):int(x1*4096)]).resize(wh,Image.LANCZOS))
def slozit(d,k,gon,wl,wr):
    o=np.full((H,W,3),238,np.uint8);o[:HT]=np.asarray(Image.fromarray(np.clip(d,0,255).astype(np.uint8)).resize((W,HT),Image.LANCZOS));o[HT:HT+512,:1280]=np.asarray(Image.fromarray(np.clip(k,0,255).astype(np.uint8)).resize((1280,512),Image.LANCZOS))
    o[HT:HT+512,1280:]=238;o[HT+4:HT+508,1284:2044]=gon;o[HT+512:,:1024]=238
    for x,w in((4,wl),(516,wr)):o[HT+516:HT+764,x:x+504]=w;o[HT+512:HT+516,x:x+504]=w[0];o[HT+764:,x:x+504]=w[-1]
    return o
# ---- úpravy jednotlivých linek
def znak(gon,cist,barva,mer,posun=(0,0)):        # zmenší znak na gondole na skutečnou velikost; gondola je v archu dvakrát (každý bok zvlášť)
    o=cist.astype(float).copy();w=o.shape[1]//2
    for i in(0,1):
        q=gon[:,i*w:(i+1)*w].astype(float);m=barva(q);l,n=nd.label(nd.binary_dilation(m,iterations=12))
        if not n:continue
        j=1+int(np.argmax(nd.sum(m,l,range(1,n+1))));ys,xs=np.nonzero(m&(l==j));y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1;c=q[y0:y1,x0:x1];al=nd.gaussian_filter(m[y0:y1,x0:x1].astype(float),.7);sz=(max(2,int((x1-x0)*mer)),max(2,int((y1-y0)*mer)));A=np.asarray(Image.fromarray((al*255).astype(np.uint8)).resize(sz,Image.LANCZOS)).astype(float)[...,None]/255;C=np.median(c[m[y0:y1,x0:x1]],0);px=int((x0+x1)/2-sz[0]/2+posun[0]*(1 if i==0 else -1))+i*w;py=int((y0+y1)/2-sz[1]/2+posun[1]);o[py:py+sz[1],px:px+sz[0]]=o[py:py+sz[1],px:px+sz[0]]*(1-A)+C*A
    return o
modra=lambda q:(q[...,2]-q[...,0]>70)&(q[...,2]>120)
tmava=lambda q:q.max(2)<110
def priprav(k):                                  # k: název linky -> zdrojový arch a jeho úpravy
    c=NAT[k];a=nacti(c['p'])
    for r in c.get('smaz',[]):smaz(a,r)
    for s in 'RL':
        if s in c:smaz(a,c[s])
    q=a.astype(float)
    if k=='LOT':m=np.clip((q[...,2]-q[...,0]-8)/20,0,1)[...,None];al=np.clip((246-q.max(2))/198,0,1)[...,None];a=(q*(1-m)+(255*(1-al)+np.array([27,25,88])*al)*m).astype(np.uint8)     # odstín podle fotek SP-LNQ a SP-LIC
    if k=='LOT':                                # vyjme nápisy jako samostatné obrázky a z trupu je smaže
        for n,r in(('LOT',(380,826,752,962)),('POLISH',(754,800,1092,846))):x0,y0,x1,y1=[2*v for v in r];w=a[y0:y1,x0:x1].astype(float);I=np.zeros((*w.shape[:2],4),np.uint8);I[...,:3]=(27,25,88);I[...,3]=np.clip((240-w.max(2))/140,0,1)*255;l,nn=nd.label(I[...,3]>90);sz=nd.sum(I[...,3]>90,l,range(1,nn+1));I[...,3][~nd.binary_dilation(np.isin(l,[j+1 for j,t in enumerate(sz) if t>260]),iterations=2)]=0;I=Image.fromarray(I);NAP[n]=I.crop(I.getbbox())
        for r in((380,800,1092,962),(956,382,1655,546)):x0,y0,x1,y1=[2*v for v in r];w=a[y0:y1,x0:x1];g=w.astype(float);w[nd.binary_dilation((g[...,2]-g[...,0]>10),iterations=7)]=255
    if k=='KLM':m=np.clip((q[...,2]-q[...,0]-40)/60,0,1)[...,None]*(q[...,1]>110)[...,None];a=(q*(1-m)+q*np.array([1,.90,.935])*m).astype(np.uint8)                                 # odstín podle fotek PH-NXH a PH-EXB
    return c,a
def lem(g):                                     # proužek holého kovu u náběžné hrany patří jen lemu, ten je zvlášť
    f=lambda u:int((u/2048-E.GON[0])/(E.GON[1]-E.GON[0])*760);a,b,m=f(897),f(1071),f(984);g=g.copy();g[:,a:m]=g[:,a-4:a-3];g[:,m:b]=g[:,b+3:b+4];return g
cist_gon=lambda:lem(panel(nacti(E.FG+'blank190.png'),E.GON,(760,504)))
NAP={}
NAT={'KLM':dict(p=L_+'E190/KLC.png',f='190',cf=-5.0,ca=5.2,R=(540,396,608,424),L=(1398,808,1467,836),typ=[(292,408,388,434),(1620,822,1712,848)],na=['17L','190','295'],vz=(236,240,244),c='#ffffff'),
 'LOT':dict(p=L_+'E195/LOT.png',f='195',cf=-6.0,ca=4.5,R=(450,452,524,484),L=(1488,864,1560,892),typ=[(288,406,376,432),(1622,818,1712,842)],na=['170','175','190','195','295'],c='#15171f'),
 'OAW':dict(p=L_+'E190/OAW.png',f='190',cf=-1.9,ca=5.0,R=(462,402,545,424),L=(1460,815,1542,838),smaz=[(950,412,994,484),(1012,824,1054,898)],na=['190','195','290','295'],c='#202226'),
 'FIN':dict(p=L_+'E190/Finnair.png',f='190',cf=-5.0,ca=5.0,R=(494,399,570,424),L=(1434,811,1510,837),na=['190'],c='#101014'),
 'BAW':dict(p=L_+'E170/BritishAirways.png',f='170',cf=-1.0,ca=4.2,R=(568,483,672,512),L=(1382,877,1486,907),na=['190'],c='#101014'),
 'SAS':dict(p=L_+'E195/SVS.png',f='195',cf=-6.6,ca=5.0,R=(602,457,678,480),L=(1330,871,1404,894),na=['195'],c='#8c8c8c')}
def misto(f,c,r,sd,mapa):                        # kam na archu padne imatrikulace z předlohy
    g=zdroj(f);fz,fy=g['fit'][sd];q=[(r[0],r[3]),(r[2],r[1])];z=[np.dot(fz,(x/2048,1-y/1024,1)) for x,y in q];y=[np.dot(fy,(x/2048,1-y_/1024,1)) for x,y_ in q];zs=sorted(z);col=[float(np.interp(w,mapa,np.arange(W*S))) for w in zs];zz=c['n'][0]+np.array(col)/(W*S)*(c['n'][1]-c['n'][0]);return pole(c,zz[0]+.10,zz[1]-.10,min(y)+.08,max(y)-.08,sd)
def pole(c,z0,z1,y0,y1,sd):r=sorted(ry(c,(z0+z1)/2,np.array([y0,y1]),sd)/S);x=cx(c,np.array([z0,z1]))/S;return [round(float(v),1) for v in(x[0],r[0],x[1],r[1])]
META={}
def uloz(k,v,o,l,r,barva):Image.fromarray(o).save(OUT+f'l/ej-{v}-{k}.png');META[f'{v}-{k}']=[l,r,barva] if l else 0;print(v,k,l,r,flush=True)
def udelej(k):
    c_,a=priprav(k);f=c_['f']
    for v in c_['na']:
        b=a
        if E.VAR[v]['f']!=f or 'e2' in E.VAR[v] or k in('LOT','KLM') and v not in(f,):
            b=a.copy();[smaz(b,r) for r in c_.get('typ',[]) if v!=f]
        d0,kyl=rozvin(f,b);c=cil(v)
        if k=='OAW':                             # slabé obrysy krytu křídla patří jiné délce
            z=c_['f'];n0,n1=zdroj(z)['n'];x0,x1=[int((q-n0)/(n1-n0)*W*S) for q in(-7.6,4.4)];q=d0[:,x0:x1];m=(q.min(2)>165)&(q.max(2).astype(int)-q.min(2)<14);q[m]=255
        mapa=sloupce(f,c,c_['cf'],c_['ca']);n0,n1=zdroj(f)['n'];sl=np.clip((mapa-n0)/(n1-n0)*W*S-.5,0,W*S-1);i=sl.astype(int);t=(sl-i)[None,:,None];d=d0[:,i]*(1-t)+d0[:,np.minimum(i+1,W*S-1)]*t
        l,r=[misto(f,c,c_[s],sd,mapa) for s,sd in(('L',-1),('R',1))]
        if k=='LOT':                             # nápisy podle fotek SP-LNQ, SP-LEA a SP-LIC: předloha je má o pětinu větší a přes dveře
            zn=c['n'][0];bl=cisty(v)[1];x0,x1=int(cx(c,zn+4.2)),int(cx(c,zn+6.4));kr=v in('170','175')
            for sd in(-1,1):
                p=(4.75 if kr else 6.1) if sd<0 else (4.5 if kr else 5.8);obraz(c,d,NAP['LOT'],zn+p,zn+p+5.9,-.27,1.64,sd);p+=6.35 if sd<0 else 5.95;obraz(c,d,NAP['POLISH'],zn+p,zn+p+5.75,1.56,1.97,sd)
            q=d[:,x0:x1];al=np.clip((236-bl[:,x0:x1].min(2))/120,0,1)[...,None];d[:,x0:x1]=q*(1-al)+np.array([176,178,184])*al
        if k=='LOT' and v in('170','175'):       # značka je na krátkých verzích až za zadními dveřmi
            zd=zdroj(E.VAR[v]['f'])['D']['door.l2']['hi'][2]+(c['n'][1]-zdroj(E.VAR[v]['f'])['n'][1]);l,r=[pole(c,zd+.15,zd+1.45,1.02,1.30,sd) for sd in(-1,1)]
        okenka(c,d,E.VYLEZ.get(v,[]),None,c_.get('vz',(150,153,156)));g=panel(b,E.GON,(760,504)).copy();g=g if k=='SAS' else lem(g);wl,wr=panel(b,E.KRL,(504,248)),panel(b,E.KRP,(504,248))
        if k=='KLM':g=znak(g,cist_gon(),modra,.36,(40,0))
        uloz(k,v,slozit(d,kyl,g,wl,wr),l,r,c_['c'])
def cisty(v):                                    # bílý trup s dveřmi, základ pro linky bez vlastního nátěru
    f=E.VAR[v]['f'];a=nacti(E.FG+('blank.png' if f=='170' else f'blank{f}.png'));d0,kyl=rozvin(f,a);c=cil(v);mapa=sloupce(f,c,-7.2,4.3);n0,n1=zdroj(f)['n'];i=np.clip((mapa-n0)/(n1-n0)*W*S-.5,0,W*S-1).astype(int);return c,d0[:,i].astype(float),kyl,lem(panel(a,E.GON,(760,504))),panel(a,E.KRL,(504,248)),panel(a,E.KRP,(504,248))
def jmeno(txt,font,barva,h=200):
    F=ImageFont.truetype(font,h);b=F.getbbox(txt);I=Image.new('RGBA',(b[2]-b[0]+8,b[3]-b[1]+8),(*barva,0));ImageDraw.Draw(I).text((4-b[0],4-b[1]),txt,font=F,fill=(*barva,255));return I
SANS='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def dolomiti(v):                                 # dnešní podoba podle fotek I-ADJS (2020) a I-JENK (2024): bílý trup, modrozelená záď a kýl, tmavý nápis nad okénky
    T=np.array([14,122,150.]);a=nacti(L_+'E195/DLA.png');c,d,kyl,g,wl,wr=cisty(v);d0,k0=rozvin('195',a);n0,n1=zdroj('195')['n'];mapa=sloupce('195',c,-7.2,7.5);i=np.clip((mapa-n0)/(n1-n0)*W*S-.5,0,W*S-1).astype(int);q=d0[:,i].astype(float)
    zz=c['n'][0]+(np.arange(W*S)+.5)/(W*S)*(c['n'][1]-c['n'][0]);yv=np.cos((((np.arange(HT*S)+.5)/S-4)/(HT-8)-.5)*2*np.pi);hr=c['n'][0]+c['J']['L']-6.1-3.3*(1-np.clip((yv+1)/2,0,1))**.8;m=nd.gaussian_filter((zz[None,:]>hr[:,None]).astype(float),1)[...,None];d=d*(1-m)+np.clip(d/250,.6,1)*T*m
    k=k0.astype(float);bi=k.min(2)>222;l,n=nd.label(bi);sz=nd.sum(bi,l,range(1,n+1));bi=np.isin(l,[j+1 for j,s in enumerate(sz) if s>900]);bi=nd.gaussian_filter(bi.astype(float),.8)[...,None];kyl=T*(1-bi)+250*bi
    b=a[int(2*388):int(2*436),int(2*1236):int(2*1396)];na=np.zeros((*b.shape[:2],4),np.uint8);na[...,:3]=(24,27,66);na[...,3]=np.clip((225-b.max(2).astype(int))*1.6,0,255);na=Image.fromarray(na);na=na.crop(na.getbbox());zn=c['n'][0]
    ko=a[int(2*388):int(2*428),int(2*1184):int(2*1240)];zk=np.zeros((*ko.shape[:2],4),np.uint8);zk[...,:3]=T;zk[...,3]=np.clip((ko[...,2].astype(int)-ko[...,0])*1.6,0,255);zk=Image.fromarray(zk);zk=zk.crop(zk.getbbox());sk=jmeno('LUFTHANSA GROUP',SANS,(90,94,104),60)
    for sd in(-1,1):
        o=na if sd<0 else na;obraz(c,d,na,zn+6.15,zn+9.65,1.60,2,sd,3.5*na.height/na.width);obraz(c,d,sk,zn+6.15,zn+8.1,.52,.64,sd)
        Z=zk.transpose(Image.FLIP_LEFT_RIGHT) if sd<0 else zk;obraz(c,d,Z if sd>0 else zk,zn+2.3,zn+2.95,.52,.92,sd)
    bile=np.zeros_like(np.asarray(zk));bile[...,:3]=250;bile[...,3]=np.asarray(zk)[...,3];bz=Image.fromarray(bile).resize((70,46),Image.LANCZOS)
    def kon(w,x,y,obr):o=Image.new('RGB',(504,248),tuple(int(t) for t in T));o.paste(obr,(x,y),obr);return np.asarray(o)
    wl,wr=kon(wl,250,110,bz),kon(wr,180,110,bz.transpose(Image.FLIP_LEFT_RIGHT));okenka(c,d,E.VYLEZ.get(v,[]),None,(150,153,156));l2=zdroj(E.VAR[v]['f'])['D']['door.l2']['lo'][2]+c['n'][1]-zdroj(E.VAR[v]['f'])['n'][1];vl=Image.new('RGBA',(90,60));ImageDraw.Draw(vl).rectangle((0,0,29,59),fill=(0,140,69,255));ImageDraw.Draw(vl).rectangle((30,0,59,59),fill=(244,245,240,255));ImageDraw.Draw(vl).rectangle((60,0,89,59),fill=(205,33,42,255))
    r=[]
    for sd in(-1,1):z=l2-3.1;obraz(c,d,vl if sd<0 else vl,(z if sd<0 else z+1.55),(z+.42 if sd<0 else z+1.97),.66,.92,sd);r.append(pole(c,z+.55 if sd<0 else z+.02,z+1.95 if sd<0 else z+1.42,.66,.92,sd))
    uloz('DLA',v,slozit(d,kyl,g,wl,wr),r[0],r[1],'#1a1c22')
def austrian(v='195'):                           # dnešní podoba podle OE-LWD (2025)
    Image.MAX_IMAGE_PIXELS=None;CR=np.array([200,16,26.]);c,d,kyl,g,wl,wr=cisty(v);A=np.asarray(Image.open('/tmp/fg/a320/Models/Liveries/CFM/4k/AUA-fuselage.png').convert('RGB')).astype(int);b=A[244:440,618:1540];m=(b[...,0]-b[...,1]>70);okno=(b.max(2)<175)&(b.max(2)-b.min(2)<30)
    # okénka A320 zakrývají spodek písmen: doplní se podle řádků těsně nad oknem a pod ním
    l,n=nd.label(nd.binary_dilation(okno,iterations=3));pl=m.copy()
    for o_ in nd.find_objects(l):
        ys,xs=o_
        if ys.stop-ys.start<14:continue
        u,w=m[max(0,ys.start-2),xs],m[min(m.shape[0]-1,ys.stop+1),xs];n_=ys.stop-ys.start
        for j in range(n_):pl[ys.start+j,xs]|=(u if j<n_/2 else w)
    pl=nd.binary_closing(pl,iterations=2);ys,xs=np.nonzero(pl);pl=pl[ys.min():ys.max()+1,xs.min():xs.max()+1];I=np.zeros((*pl.shape,4),np.uint8);I[...,:3]=CR;I[...,3]=nd.gaussian_filter(pl.astype(float),.6)*255;na=Image.fromarray(I);zn=c['n'][0]
    zz=c['n'][0]+(np.arange(W*S)+.5)/(W*S)*(c['n'][1]-c['n'][0])
    rr=np.arange(HT*S)+.5;an=(rr/S-4)/(HT-8)-.5;yv=np.cos(an*2*np.pi);hr=zn+31.2+(1-np.clip((yv+1)/2,0,1))**.75*2.6;M=(zz[None,:]>hr[:,None]).astype(float);M=nd.gaussian_filter(M,1)[...,None];d=d*(1-M)+np.clip(d/250,.7,1)*CR*M
    for sd in(-1,1):obraz(c,d,na,zn+6.6,zn+14.7,.90,2,sd,8.1*na.height/na.width)
    a3=np.asarray(Image.open('/home/claude/prg/public/m4/l/a320-AUA.webp').convert('RGB')).astype(float);kyl=np.zeros((1024,2560,3));f=a3[704:1216]
    # kýl podle fotky: červená pata, bílý pás se šipkou, červená špička
    k=np.ones((512,640,3))*242;yy,xx=np.mgrid[0:512,0:640]/np.array([512,640])[:,None,None];k[(yy<.205+.03*xx)|(yy>.60+.10*(1-abs(xx-.3)))]=CR;sp=f[250:382,212:498];mm=np.clip((sp[...,0]-sp[...,1]-50)/60,0,1);tm=(sp[...,0]<170)&(mm>.5)
    ss=np.zeros((*sp.shape[:2],4),np.uint8);ss[...,:3]=CR;ss[tm,:3]=(150,20,28);ss[...,3]=mm*255;ss=Image.fromarray(ss);K=[]
    for sd in(0,1):q=Image.fromarray(k.astype(np.uint8));z=ss.resize((230,104),Image.LANCZOS);q.paste(z,(352,196),z);K.append(np.asarray(q))
    kyl=np.asarray(Image.fromarray(np.concatenate(K,1)).resize((2560,1024),Image.LANCZOS)).astype(float);wl=wr=np.full((248,504,3),CR,np.uint8)
    okenka(c,d,E.VYLEZ[v],None,(150,153,156));l2=zdroj('195')['D']['door.l2']['lo'][2]+c['n'][1]-zdroj('195')['n'][1];vl=Image.new('RGBA',(200,60));q=ImageDraw.Draw(vl)
    q.rectangle((0,0,89,59),fill=(0,51,153,255));[q.ellipse((45+18*np.cos(t)-3,30+18*np.sin(t)-3,45+18*np.cos(t)+3,30+18*np.sin(t)+3),fill=(255,204,0,255)) for t in np.arange(12)*np.pi/6];q.rectangle((108,0,199,59),fill=(200,16,46,255));q.rectangle((108,20,199,39),fill=(255,255,255,255));r=[]
    for sd in(-1,1):z=l2-3.3;obraz(c,d,vl,z if sd<0 else z+1.75,z+1.0 if sd<0 else z+2.75,1.70,1.98,sd);r.append(pole(c,z+1.15 if sd<0 else z+.1,z+2.75 if sd<0 else z+1.65,1.70,1.98,sd))
    uloz('AUA',v,slozit(d,kyl,g,wl,wr),r[0],r[1],'#15171a')
if __name__=='__main__':
    co=sys.argv[1:] or [*NAT,'DLA','AUA','cisty']
    for k in co:
        if k=='DLA':dolomiti('190');dolomiti('195')
        elif k=='AUA':austrian()
        elif k=='cisty':
            for v in E.VAR:
                if v=='17L':continue
                c,d,kyl,g,wl,wr=cisty(v);okenka(c,d,E.VYLEZ.get(v,[]),None,(150,153,156));zd=c['n'][1]-7.9;uloz('cisty',v,slozit(d,kyl,g,wl,wr),*[pole(c,zd-1.6,zd-.25,.72,.98,sd) for sd in(-1,1)],'#23262c')
        else:udelej(k)
    f=OUT+'l/ej.json';old=json.load(open(f)) if os.path.exists(f) else {};old.update(META)
    for k,(l,p,b) in old.items():                 # imatrikulace LOT: v předloze se dotýká okének, posune se těsně pod ně
        if k.endswith('-LOT'):d=max(0,l[3]-198);e=max(0,506-p[1]);old[k]=[[l[0],l[1]-d,l[2],l[3]-d],[p[0],p[1]+e,p[2],p[3]+e],b]
    json.dump(old,open(f,'w'))
