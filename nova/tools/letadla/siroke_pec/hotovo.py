# z napečených archů (/tmp/wb/o) udělá hotové: smaže imatrikulace, zapíše l/si.json
import sys,json,os;sys.path.insert(0,__file__.rsplit('/',2)[0]);import siroke_natery as N,numpy as np,glob
from siroke_nat import REG,MAZ,MAZ1
f=N.OUT+'l/si.json';B=json.load(open(f)) if os.path.exists(f) else {}
for p in sorted(glob.glob('/tmp/wb/o/*.npy')):
    k=os.path.basename(p)[:-4]
    if k not in REG or len(sys.argv)>1 and not any(k.startswith(a) or k.endswith(a) for a in sys.argv[1:]):continue
    o=np.load(p).astype(np.float32);b,c=REG[k]
    for r in [b]*('cisty' not in k)+MAZ.get(k,[]):N.smaz(o,r);N.smaz(o,N.zr(r))
    for r in MAZ1.get(k,[]):N.smaz(o,r)
    N.uloz(k,o);B[k]=[[round(x,1) for x in b],[round(x,1) for x in N.zr(b)],c]
json.dump(B,open(f,'w'));print(len(B))
