# Nátěry, které pro danou délku v předloze chybí, se přenesou z jiné délky nebo typu (po /tmp/wb/t/hot.py, tedy už bez imatrikulací)
import sys,json,numpy as np
from PIL import Image
import siroke_natery as N
f=N.OUT+'l/si.json';B=json.load(open(f));C=lambda k:np.asarray(Image.open(N.OUT+f'l/si-{k}.png')).astype(np.float32);HT,HK=N.HT,N.HK
# cíl, zdroj, za a zb (metry od nosu, mezi nimi se trup natahuje), barva gondol, barva konců křídel
L=[('789','KAL','333',26,40,(205,207,210),None),('78X','KAL','333',26,40,(205,207,210),None),('359','KAL','333',26,40,(205,207,210),(146,206,230)),('77W','KAL','333',26,40,(205,207,210),None),
('788','QTR','359',25,45,(200,200,202),None),('789','QTR','359',25,45,(200,200,202),None),('77W','QTR','359',25,45,(200,200,202),None),('789','ETD','78X',30,38,0,None),
('333','CHH','332',24,38,0,0),('789','CHH','332',24,38,(238,238,238),None),('789','AAL','788',20,36,0,None),('789','ACA','788',22,36,0,None),('333','ACA','788',22,36,(238,238,238),(20,20,22)),
('332','TSC','333',26,42,0,0),('332','CCA','333',26,42,0,0),('77W','THY','333',26,40,(244,244,244),None),('359','UAE','77W',26,50,(244,244,244),(244,244,244)),('78X','QTR','359',25,45,(200,200,202),None)]
for c,a,z,za,zb,go,ko in L:
    if len(sys.argv)>1 and a not in sys.argv[1:] and c+'-'+a not in sys.argv[1:]:continue
    o=C(z+'-'+a);c2=C(c+'-cisty');r,m=N.prenes(None,o,C(z+'-cisty'),z,c,c2,za,zb)
    if go:r[HT:HT+HK,1920:]=c2[HT:HT+HK,1920:]*np.array(go)/246
    if ko:r[HT+HK:]=np.minimum(255,c2[HT+HK:]*np.array(ko)/240)
    elif ko is None:r[HT+HK:]=c2[HT+HK:]
    k=c+'-'+a;N.uloz(k,r);b=m(B[z+'-'+a][0]);B[k]=[[round(x,1) for x in b],[round(x,1) for x in N.zr(b)],B[z+'-'+a][2]];print(k,end=' ',flush=True)
json.dump(B,open(f,'w'));print(len(B))
