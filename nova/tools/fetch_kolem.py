# Prstenec kolem letiště v osách prstu C, 0,75 m na bod: ostřejší přechod mezi podrobnou plochou a krajinou. Podklad: Ortofoto ČR © ČÚZK, CC BY 4.0
import subprocess
from geo import *
from frame import *
E=(-900,1300,-1150,650);R=.75
Q=[world(u,w) for u,w in((E[0],E[2]),(E[1],E[2]),(E[1],E[3]),(E[0],E[3]))];b=(int(min(p[0] for p in Q))-5,int(min(p[1] for p in Q))-5,int(max(p[0] for p in Q))+5,int(max(p[1] for p in Q))+5)
W,H=int((b[2]-b[0])/.7),int((b[3]-b[1])/.7);print(b,W,H)
r=subprocess.run(['curl','-s','-m','240','-o','ref/kolem.jpg','-w','%{http_code} %{size_download}',f"https://ags.cuzk.gov.cz/arcgis1/rest/services/ORTOFOTO/MapServer/export?bboxSR=4326&imageSR=3857&format=jpg&f=image&bbox={bbox(*b)}&size={W},{H}"],capture_output=True,text=True);print(r.stdout)
a=load('ref/kolem.jpg');o=rect(a,b,*E,R)
from runway_marks import finish   # staveniště z jara 2026 bylo od 14. 8. 2026 hotové
o=finish(o[:,:,::-1].copy(),lambda u,w:((u-E[0])/R,(w-E[2])/R),R)[:,:,::-1];Image.fromarray(o).save('../../public/nova/t/kolem.webp',quality=72,method=6);print(o.shape)
