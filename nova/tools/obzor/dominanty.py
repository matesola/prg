# Co z letiště opravdu vyčnívá nad obzor: věže, komíny, chladicí věže, vodojemy a stožáry ze ZABAGED (ČÚZK, výšky většinou z VGHMÚř)
# a vysoké domy změřené z modelu povrchu DMP 1G (ČÚZK), ověřené v RÚIAN, že tam stojí stavba.
# U každého objektu se počítá přímá viditelnost ze středu letiště (oko 3 m nad zemí) proti modelu povrchu (stavby a porost dál než 3 km) se zakřivením Země a lomem.
# Spouštět z nova/tools po obzor/stahni.py:  python3 obzor/dominanty.py  →  nova/src/data/dominanty.json
import sys,math,json,os,subprocess,io
import numpy as np,cv2
from PIL import Image
from scipy.ndimage import label,find_objects
sys.path.insert(0,'.');from geo import ll,KX,KY;from frame import world,uw,U,W
src=open('obzor/obzor.py').read();exec(src[src.index('def utm'):src.index('def vyska')])
R=6371000.;k=.13;ex,ey=world(1000,-300);lon0,lat0=ll(ex,ey);x0,y0=utm(lon0,lat0);gam=math.atan(math.tan(math.radians(lon0-15))*math.sin(math.radians(lat0)))
def sada(nm,r):
    a=np.load(f'ref/{nm}.npy');n=a.shape[0];px=2*r/n
    def v(x,y):
        i=(x-(x0-r))/px-.5;j=((y0+r)-y)/px-.5;i0=np.clip(np.floor(i).astype(int),0,n-2);j0=np.clip(np.floor(j).astype(int),0,n-2);fi=np.clip(i-i0,0,1);fj=np.clip(j-j0,0,1)
        return a[j0,i0]*(1-fi)*(1-fj)+a[j0,i0+1]*fi*(1-fj)+a[j0+1,i0]*(1-fi)*fj+a[j0+1,i0+1]*fi*fj
    v.a=a;v.px=px;v.r=r;return v
PB=sada('dmp_blizko',9000);PD=sada('dmp_dal',21000);TD=sada('dmr_dal',21000)
def T1(x,y):return float(TD(np.array([x]),np.array([y]))[0])
DATUM=T1(x0,y0)                                   # výška terénu uprostřed letiště = nula scény pro obzor
MISTA=[(1000,-300)]   # střed letiště (osy scény), totéž místo jako obzor oblohy: co je odtud vidět nad obzorem, to se staví, a od výšky, od které je to vidět
def stan(p):
    a,b=world(*p);lo,la=ll(a,b);x,y=utm(lo,la);return x,y,T1(x,y)+3
ST=[stan(p) for p in MISTA]
def los(st,x,y,top):
    xs,ys,h=st;d=math.hypot(x-xs,y-ys)
    if d<1500:return None
    t=np.arange(600,d-40,6. if d<8500 else 10.)/d;px=xs+(x-xs)*t;py=ys+(y-ys)*t;dd=t*d
    inb=(np.abs(px-x0)<8990)&(np.abs(py-y0)<8990);s=np.where(inb,PB(px,py),PD(px,py))
    # překážky jen dál než 3 km od středu letiště: blíž je model sám (rovná zem a stavby ve 3D), dál je obzor oblohy
    e=np.where(np.hypot(px-x0,py-y0)>=3000,(s-h-dd*dd*(1-k)/(2*R))/dd,-9.);blk=float(e.max()) if e.size else -9.
    if blk<-1:blk=-.02
    et=(top-h-d*d*(1-k)/(2*R))/d
    return d,et,blk,h+d*blk+d*d*(1-k)/(2*R)      # vzdálenost, výška vrcholu (rad), výška překážky (rad), nadmořská výška, od které je objekt vidět
def videt(x,y,top):
    v=[los(s,x,y,top) for s in ST];v=[q for q in v if q];
    if not v:return -9,0
    b=max(v,key=lambda q:q[1]-q[2]);return math.degrees(b[1]-b[2]),b[3]
def scena(x,y):                                   # UTM 33N → osy scény (u, w)
    lo,la=14.28,50.1
    for _ in range(7):
        X,Y=utm(lo,la);la+=(y-Y)/111200;lo+=(x-X)/(111200*math.cos(math.radians(la)))
    return uw((lo-14.26)*KX,(50.1008-la)*KY),(lo,la)
def get(url,par):
    q=subprocess.run(['curl','-s','-m','120','-G',url]+sum([['--data-urlencode',f'{a}={b}'] for a,b in par.items()],[]),capture_output=True).stdout
    return json.loads(q)
os.makedirs('ref/dom',exist_ok=True)
# 1) ZABAGED
ZAB=((26,'vez'),(27,'vodojem'),(31,'komin'),(109,'chladici'))
out=[]
for L,typ in ZAB:
    f=f'ref/dom/zabaged{L}.json'
    if not os.path.exists(f):
        json.dump(get(f'https://ags.cuzk.gov.cz/arcgis/rest/services/ZABAGED_POLOHOPIS/MapServer/{L}/query',{'where':'1=1','geometry':'13.97,49.91,14.58,50.30','geometryType':'esriGeometryEnvelope','inSR':4326,'spatialRel':'esriSpatialRelIntersects','outFields':'*','returnGeometry':'true','outSR':4326,'f':'json'}),open(f,'w'))
    for ft in json.load(open(f))['features']:
        g=ft['geometry'];a=ft['attributes'];hv=a.get('vyska_obj')
        if not hv:continue
        prumer=0
        if 'x' in g:lo,la=g['x'],g['y']
        else:
            r=np.array(g['rings'][0]);lo,la=r[:,0].mean(),r[:,1].mean();prumer=2*math.sqrt(a['Shape_Area']/math.pi)
        x,y=utm(lo,la)
        if max(abs(x-x0),abs(y-y0))>20900 or math.hypot(x-x0,y-y0)<3000:continue
        pod=a.get('podtypob_p') or '';t=typ
        if typ=='vez':t='kostel' if 'kostel' in pod else 'stozar' if 'vysílač' in pod and hv<100 else 'vez'
        ter=T1(x,y);zdroj='ZABAGED, výška '+(a.get('zdrojvys_p') or '')
        # Žižkovský vysílač: 216 m a pata 258,4 m n. m. (prague.eu, tzb-info.cz, cs.wikipedia), ZABAGED uvádí 222. Cukrák: 193,5 m (běžně uváděná výška), ZABAGED uvádí 196.
        if 'Žižkov' in (a.get('jmeno') or ''):t='zizkov';hv=216.;ter=258.4;zdroj='poloha ZABAGED, výška 216 m a pata 258,4 m n. m. podle prague.eu a tzb-info.cz'
        if 'Cukrák' in (a.get('jmeno') or ''):t='cukrak';hv=193.5;zdroj='poloha ZABAGED, výška 193,5 m (běžně uváděná), terén DMR 5G'
        vid,od=videt(x,y,ter+hv)
        if vid<(.15 if t in('stozar','kostel') else .10):continue
        out.append(dict(t=t,jm=a.get('jmeno') or '',lo=lo,la=la,x=x,y=y,ter=ter,h=float(hv),od=od,vid=vid,prumer=prumer,zdroj=zdroj))
print('ZABAGED vidět',len(out),{t:sum(1 for o in out if o['t']==t) for t in set(o['t'] for o in out)})
# 2) vysoké domy z modelu povrchu
def crop(svc,x,y,r=120):
    f=f'ref/dom/{svc}_{int(x)}_{int(y)}.npy'
    if os.path.exists(f):return np.load(f)
    n=r;u=f"https://ags.cuzk.gov.cz/arcgis2/rest/services/{svc}/ImageServer/exportImage?bbox={x-r},{y-r},{x+r},{y+r}&bboxSR=32633&imageSR=32633&size={n},{n}&format=tiff&pixelType=F32&interpolation=RSP_NearestNeighbor&noData=-9999&f=image"
    for _ in range(3):
        q=subprocess.run(['curl','-s','-m','90',u],capture_output=True).stdout
        try:a=np.array(Image.open(io.BytesIO(q)));np.save(f,a);return a
        except Exception:pass
kand=[]
for F,rmin,rmax in((PB,3000,8600),(PD,8600,20900)):
    n=F.a.shape[0];px=F.px;jj,ii=np.mgrid[0:n,0:n];X=x0-F.r+(ii+.5)*px;Y=y0+F.r-(jj+.5)*px;H=F.a-TD(X,Y);D=np.hypot(X-x0,Y-y0)
    lab,nl=label((H>=22)&(D>=rmin)&(D<rmax))
    for c,sl in enumerate(find_objects(lab),1):
        m=lab[sl]==c;plocha=m.sum()*px*px
        if plocha>30000:continue                   # les, ne dům
        h=np.where(m,F.a[sl],0);j,i=np.unravel_index(np.argmax(h),h.shape);x=float(X[sl][j,i]);y=float(Y[sl][j,i]);vid,od=videt(x,y,float(h[j,i]))
        if vid>=.10:kand.append((x,y,float(h[j,i]),vid,od))
print('kandidátů z povrchu',len(kand))
domy=[];RU=json.load(open('ref/dom/ruian.json')) if os.path.exists('ref/dom/ruian.json') else {}
for x,y,top0,vid0,od0 in kand:
    s=crop('dmp1g',x,y);t=crop('dmr5g',x,y)
    if s is None or t is None:continue
    h=s-t;j,i=np.unravel_index(np.argmax(np.where(np.hypot(*np.mgrid[-60:60,-60:60])<30,s,0)),s.shape);top=float(s[j,i]);hv=float(h[j,i])
    if hv<24:continue
    lab,_=label(s>=top-max(6,.25*hv));m=lab==lab[j,i];pl=int(m.sum())*4
    if pl<120 or pl>9000:continue                  # jeřáb, stožár nebo les
    strecha=float(np.median(s[m]))
    if np.std(s[m])>.18*hv:continue                # koruny stromů nejsou rovné
    pts=np.argwhere(m)[:,::-1].astype(np.float32);(cx,cy),(a,b),rot=cv2.minAreaRect(pts)
    X=x-120+(cx+.5)*2;Y=y+120-(cy+.5)*2;ter=float(np.median(t[m]))
    (u,w),(lo,la)=scena(X,Y)
    kl=f'{lo:.5f},{la:.5f}'
    if kl not in RU:
        try:RU[kl]=get('https://ags.cuzk.gov.cz/arcgis/rest/services/RUIAN/Vyhledavaci_sluzba_nad_daty_RUIAN/MapServer/3/query',{'geometry':f'{lo},{la}','geometryType':'esriGeometryPoint','inSR':4326,'spatialRel':'esriSpatialRelIntersects','outFields':'kod,cisladomovni,pocetpodlazi,zpusobvyuzitikod','returnGeometry':'false','f':'json'}).get('features',[]);json.dump(RU,open('ref/dom/ruian.json','w'))
        except Exception:RU[kl]=None
    r=RU[kl]
    if any(math.hypot(X-q['x'],Y-q['y'])<15 for q in domy):continue   # tentýž dům z obou sítí
    if not r:continue                              # v RÚIAN tam stavba není: strom, jeřáb, halda
    vid,od=videt(X,Y,strecha)
    if vid<.08:continue
    # směr delší strany ve scéně: bod o 10 m dál ve směru obdélníku
    ang=math.radians(rot);(u2,w2),_=scena(X+10*math.cos(ang),Y-10*math.sin(ang))
    domy.append(dict(t='dum',jm='',lo=lo,la=la,x=X,y=Y,ter=ter,h=strecha-ter,od=od,vid=vid,a=a*2,b=b*2,rot=math.atan2(w2-w,u2-u),zdroj='DMP 1G (výška a půdorys vysoké části), RÚIAN stavební objekt '+str(r[0]['attributes'].get('kod')),ruian=r[0]['attributes']))
print('domů',len(domy))
out+=domy
res=[]
for o in out:
    (u,w),_=scena(o['x'],o['y']);d=math.hypot(o['x']-x0,o['y']-y0);drop=d*d*(1-k)/(2*R);z0=o['ter']-DATUM-drop;z1=z0+o['h'];zc=max(z0,o['od']-DATUM-drop-2-d*.0009)   # o 0,05° níž, ať objekt nikdy nevisí nad obzorem oblohy
    if z1-zc<3:continue
    e=dict(t=o['t'],u=round(u),w=round(w),z=[round(zc,1),round(z1,1)],h=round(o['h'],1))
    if o['t']=='dum':e.update(a=round(o['a'],1),b=round(o['b'],1),r=round(o['rot'],3))
    if o.get('prumer'):e['p']=round(o['prumer'],1)
    if o['jm']:e['jm']=o['jm']
    res.append(e);o['e']=e
res.sort(key=lambda e:(e['t'],e['u']))
json.dump({'puvod':'Objekty, které z letiště vyčnívají nad obzor. Věže, komíny, chladicí věže, vodojemy a stožáry: ZABAGED (ČÚZK), výšky podle atributu vyska_obj (většinou VGHMÚř). Domy: výška a půdorys vysoké části z DMP 1G (ČÚZK), existence stavby ověřená v RÚIAN. Viditelnost spočítaná ze středu letiště proti modelu povrchu. u, w jsou osy scény, z = [odkud je objekt vidět, vrchol] v metrech nad nulou scény po odečtení zakřivení Země, h výška objektu.','datum':round(DATUM,1),'objekty':res},open('../src/data/dominanty.json','w'),ensure_ascii=False,separators=(',',':'))
json.dump(out,open('ref/dom/prehled.json','w'),ensure_ascii=False,default=str)
print('celkem',len(res),'velikost',os.path.getsize('../src/data/dominanty.json'))
for o in sorted(out,key=lambda o:-o['vid'])[:40]:
    d=math.hypot(o['x']-x0,o['y']-y0);az=math.degrees(math.atan2(o['x']-x0,o['y']-y0)+gam)%360
    print('%-8s %5.1f km az %5.1f  výška %5.1f  vidět %.2f°  %.5f %.5f %s'%(o['t'],d/1000,az,o['h'],o['vid'],o['la'],o['lo'],o['jm']))
