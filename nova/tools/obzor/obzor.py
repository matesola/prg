# Skutečný obzor z Ruzyně: z výškového modelu ČÚZK DMR 5G (tady převzorkovaného na 183 m) spočítá pro každý směr, jak vysoko nad vodorovnou rovinou
# vystupuje terén ve čtyřech pásmech vzdálenosti (3 až 8, 8 až 20, 20 až 45, 45 až 90 km). Počítá se zakřivením Země a lomem (k = 0,13).
# Spouštět z nova/tools:  python3 obzor/obzor.py  →  nova/src/data/obzor.json (720 směrů po půl stupni, osa scény, hodnoty = sinus výšky × 10000, se znaménkem, oříznuté na ±0,73°)
# Data: curl "https://ags.cuzk.gov.cz/arcgis2/rest/services/dmr5g/ImageServer/exportImage?bbox=13.0,49.29,15.52,50.91&bboxSR=4326&imageSR=32633&size=1000,1000&format=tiff&pixelType=F32&interpolation=RSP_BilinearInterpolation&noData=-9999&f=image" -o ref/dmr_okoli.tif
import numpy as np,math,json,sys,os
sys.path.insert(0,'.');from geo import ll;from frame import world,U,W
from PIL import Image
a=np.array(Image.open('ref/dmr_okoli.tif')).astype(np.float32);X0,Y0,X1,Y1=354570.49959735735,5459086.9807826327,537812.73104315996,5642329.2122284351;N=a.shape[0];px=(X1-X0)/N
def utm(lon,lat):
    A_,f=6378137.,1/298.257223563;e2=f*(2-f);k0=.9996;l0=math.radians(15);p=math.radians(lat);l=math.radians(lon);n=A_/math.sqrt(1-e2*math.sin(p)**2);t=math.tan(p)**2;c=e2/(1-e2)*math.cos(p)**2;A=(l-l0)*math.cos(p)
    M=A_*((1-e2/4-3*e2**2/64-5*e2**3/256)*p-(3*e2/8+3*e2**2/32+45*e2**3/1024)*math.sin(2*p)+(15*e2**2/256+45*e2**3/1024)*math.sin(4*p)-(35*e2**3/3072)*math.sin(6*p))
    return 500000+k0*n*(A+(1-t+c)*A**3/6+(5-18*t+t*t+72*c-58*e2/(1-e2))*A**5/120),k0*(M+n*math.tan(p)*(A*A/2+(5-t+9*c+4*c*c)*A**4/24+(61-58*t+t*t+600*c-330*e2/(1-e2))*A**6/720))
def vyska(x,y):
    i=(x-X0)/px-.5;j=(Y1-y)/px-.5;i0=np.clip(np.floor(i).astype(int),0,N-2);j0=np.clip(np.floor(j).astype(int),0,N-2);fi=np.clip(i-i0,0,1);fj=np.clip(j-j0,0,1)
    v=a[j0,i0]*(1-fi)*(1-fj)+a[j0,i0+1]*fi*(1-fj)+a[j0+1,i0]*(1-fi)*fj+a[j0+1,i0+1]*fi*fj;ok=(a[j0,i0]>-1000)&(a[j0,i0+1]>-1000)&(a[j0+1,i0]>-1000)&(a[j0+1,i0+1]>-1000)&(i>0)&(i<N-1)&(j>0)&(j<N-1);return np.where(ok,v,np.nan)
POZ=(1000,-300);ex,ey=world(*POZ);lon,lat=ll(ex,ey);x0,y0=utm(lon,lat);h0=float(vyska(np.array([x0]),np.array([y0]))[0])+3;print('stanoviště',round(lon,5),round(lat,5),'výška oka',round(h0,1),'m')
# sbíhavost poledníků: sever sítě UTM je proti zeměpisnému pootočený
gam=math.atan(math.tan(math.radians(lon-15))*math.sin(math.radians(lat)))
PAS=[(3000,8000),(8000,20000),(20000,45000),(45000,90000)];R=6371000.;k=.13;M=720;out=np.zeros((4,M),np.float32);kde=np.zeros((4,M),np.float32)
for m in range(M):
    fi=2*math.pi*m/M                                   # úhel ve scéně: směr (cos fi, sin fi) v osách (x = u, z = w)
    de=math.cos(fi)*U[0]+math.sin(fi)*W[0];ds=math.cos(fi)*U[1]+math.sin(fi)*W[1]   # východ, jih
    az=math.atan2(de,-ds)                              # zeměpisný azimut
    g=az-gam;d=np.arange(3000,90000,120.);h=vyska(x0+d*math.sin(g),y0+d*math.cos(g));el=(h-h0-d*d*(1-k)/(2*R))/d
    for i,(d0,d1) in enumerate(PAS):
        q=(d>=d0)&(d<d1)&~np.isnan(el)
        out[i,m]=-.0128
        if q.any():j=np.argmax(np.where(q,el,-9));out[i,m]=float(np.clip(el[j],-.0128,.0127));kde[i,m]=d[j]
# Dvě bližší pásma (3 až 8 a 8 až 20 km) z modelu povrchu DMP 1G, tedy i se stavbami a porostem (obzor/stahni.py). Počítá se po 0,05°
# a do půlstupně jde medián, aby jednotlivé věže a domy nedělaly hrby: ty stojí ve 3D zvlášť (obzor/dominanty.py).
if os.path.exists('ref/dmp_blizko.npy'):
    def sada(nm,r):
        A=np.load(f'ref/{nm}.npy');n=A.shape[0];p=2*r/n
        def v(x,y):
            i=(x-(x0-r))/p-.5;j=((y0+r)-y)/p-.5;i0=np.clip(np.floor(i).astype(int),0,n-2);j0=np.clip(np.floor(j).astype(int),0,n-2);fi=np.clip(i-i0,0,1);fj=np.clip(j-j0,0,1)
            return A[j0,i0]*(1-fi)*(1-fj)+A[j0,i0+1]*fi*(1-fj)+A[j0+1,i0]*(1-fi)*fj+A[j0+1,i0+1]*fi*fj
        return v
    PB=sada('dmp_blizko',9000);PD=sada('dmp_dal',21000);h0=float(sada('dmr_dal',21000)(np.array([x0]),np.array([y0]))[0])+3;J=10;fine=np.zeros((2,M*J),np.float32)
    for m in range(M*J):
        fi=2*math.pi*(m-J/2+.5)/(M*J);de=math.cos(fi)*U[0]+math.sin(fi)*W[0];ds=math.cos(fi)*U[1]+math.sin(fi)*W[1];g=math.atan2(de,-ds)-gam;sg,cg=math.sin(g),math.cos(g)
        for b,(d,F) in enumerate(((np.arange(3000,8000,6.),PB),(np.arange(8000,20000,14.),PD))):fine[b,m]=((F(x0+d*sg,y0+d*cg)-h0-d*d*(1-k)/(2*R))/d).max()
    for b in range(2):out[b]=np.clip(np.median(fine[b].reshape(M,J),axis=1),-.0128,.0127)
    print('bližší pásma z modelu povrchu, oko',round(h0,1),'m')
for i in range(4):print(PAS[i],'největší výška',round(math.degrees(out[i].max()),2),'° ve směru scény',round(np.argmax(out[i])/2,1),'° vzdálenost',round(float(kde[i,np.argmax(out[i])])/1000,1),'km, medián',round(math.degrees(float(np.median(out[i]))),2),'°')
json.dump({'puvod':'Obzor z Ruzyně spočítaný z DMR 5G (ČÚZK), stanoviště uprostřed letiště, oko 3 m nad terénem, zakřivení Země a lom k = 0,13. Čtyři pásma vzdálenosti: 3 až 8, 8 až 20, 20 až 45, 45 až 90 km. Dvě bližší jsou z modelu povrchu DMP 1G (se stavbami a porostem, medián po půlstupni), dvě vzdálenější z terénu.','krok':360/M,'pasma':[[int(round(v*1e4)) for v in out[i]] for i in range(4)]},open('../src/data/obzor.json','w'),separators=(',',':'))
