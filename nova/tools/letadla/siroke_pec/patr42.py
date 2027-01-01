# arch ATR 42 z archu ATR 72: dva kusy trupu se vystřihnou mezi okny (stejné míry jako Z42 v siroke_cfg.py)
import sys;sys.path.insert(0,__file__.rsplit('/',2)[0]);import numpy as np
from siroke_natery import W,HT
L7,L4=27.166,22.67;c=np.load('/tmp/wb/o/AT7-cisty.npy').astype(float);p=255-np.minimum(c[240:285].min((0,2)),c[610:660].min((0,2)));tma=lambda d:p[int(np.clip(d/L7*W,0,W-1))-3:int(np.clip(d/L7*W,0,W-1))+4].max()
def sev(a,b,k):r=np.arange(a,b,.01);return float(r[np.argmin([tma(x)+tma(x+k)+.3*abs(x-(a+b)/2) for x in r])])
s1=sev(7.1,8.2,1.99);s2=sev(15.35,16.3,2.506);print('řezy od nosu',round(s1,2),round(s2,2))
x=(np.arange(W)+.5)/W*L4;d=x+np.where(x>s1,1.99,0)+np.where(x+1.99>s2,2.506,0);s=d/L7*W-.5;i=np.clip(np.floor(s).astype(int),0,W-2);f=np.clip(s-i,0,1)[None,:,None]
for a in('cisty','DTR','FDX'):o=np.load(f'/tmp/wb/o/AT7-{a}.npy').astype(float);r=o.copy();r[:HT]=o[:HT,i]*(1-f)+o[:HT,i+1]*f;np.save(f'/tmp/wb/o/AT4-{a}.npy',r.astype(np.uint8))
