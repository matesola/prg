import sys;sys.path.insert(0,'.')
from geo import *
import subprocess
def go(u,o):
    r=subprocess.run(['curl','-s','-m','180','-o',o,'-w','%{http_code} %{size_download}',u],capture_output=True,text=True);print(o.split('/')[-1],r.stdout)
B={'near':((0,-840,480,-440),3840,3200),'term':((-100,-1240,900,-240),4000,4000),'far':((-3000,-3000,3000,2400),4096,3686)}
for n,(b,w,h) in B.items():
    go(f"https://ags.cuzk.gov.cz/arcgis1/rest/services/ORTOFOTO/MapServer/export?bboxSR=4326&imageSR=3857&format=jpg&f=image&bbox={bbox(*b)}&size={w},{h}",f'ref/{n}.jpg')
for s in('dmp','dmp1g','dmr5g'):
    for n,(b,w,h) in B.items():
        if n=='far':
            if s!='dmr5g':continue
            w,h=1000,900
        else:w,h=(960,800) if n=='near' else (1500,1500)
        go(f"https://ags.cuzk.gov.cz/arcgis2/rest/services/{s}/ImageServer/exportImage?bboxSR=4326&imageSR=3857&format=tiff&pixelType=F32&interpolation=RSP_BilinearInterpolation&f=image&bbox={bbox(*b)}&size={w},{h}",f'ref/{s}_{n}.tif')
