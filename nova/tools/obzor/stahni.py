# Stáhne výškové modely ČÚZK kolem letiště do nova/tools/ref (neverzuje se): povrch DMP 1G (stavby a porost) a terén DMR 5G.
# Spouštět z nova/tools:  python3 obzor/stahni.py   (po dlaždicích 1000 × 1000 bodů, větší výřez server odmítá)
import sys,math,subprocess,os,io
import numpy as np
from PIL import Image
sys.path.insert(0,'.');from geo import ll;from frame import world
src=open('obzor/obzor.py').read();exec(src[src.index('def utm'):src.index('def vyska')])
ex,ey=world(1000,-300);lon,lat=ll(ex,ey);x0,y0=utm(lon,lat)
SADY=(('dmp_blizko','dmp1g',9000,3000),('dmp_dal','dmp1g',21000,3000),('dmr_dal','dmr5g',21000,3000))   # název, služba, polovina strany v m, bodů na stranu
if __name__=='__main__':
    for nm,svc,r,n in SADY:
        f=f'ref/{nm}.npy'
        if os.path.exists(f):print(nm,'je');continue
        a=np.full((n,n),-9999,np.float32);k=n//1000;d=2*r/k
        for j in range(k):
            for i in range(k):
                bx=(x0-r+i*d,y0+r-(j+1)*d,x0-r+(i+1)*d,y0+r-j*d)
                u=f"https://ags.cuzk.gov.cz/arcgis2/rest/services/{svc}/ImageServer/exportImage?bbox={bx[0]},{bx[1]},{bx[2]},{bx[3]}&bboxSR=32633&imageSR=32633&size=1000,1000&format=tiff&pixelType=F32&interpolation=RSP_BilinearInterpolation&noData=-9999&f=image"
                for pokus in range(3):
                    q=subprocess.run(['curl','-s','-m','200',u],capture_output=True).stdout
                    try:a[j*1000:(j+1)*1000,i*1000:(i+1)*1000]=np.array(Image.open(io.BytesIO(q)));break
                    except Exception as e:print(nm,i,j,'znovu',len(q))
                print(nm,i,j,flush=True)
        np.save(f,a);print(nm,a.shape,float(a[a>-1000].min()),float(a.max()),'bez dat',float((a<-1000).mean()))
