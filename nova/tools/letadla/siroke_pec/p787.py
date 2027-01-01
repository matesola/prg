import sys;sys.path.insert(0,__file__.rsplit('/',2)[0]);import siroke_natery as N,numpy as np
from concurrent.futures import ProcessPoolExecutor as Ex
M='b787/Models/';V={'788':'8','789':'9','78X':'10'}
L=[('788','TOM','GEnx/TOM','TOM'),('788','AAL','GEnx/AAL','AAL'),('788','ACA','GEnx/ACA','ACA'),('788','LOT','Trent1000/LOT1','LOT'),('788','BAW','Trent1000/BAW','BAW'),('788','cisty','../787-8','GEnx'),
('789','TOM','GEnx/TOM','TOM1'),('789','DLH','GEnx/DLH','GEnx'),('789','THY','GEnx/THY','GEnx'),('789','LOT','Trent1000/LOT','LOT'),('789','KLM','GEnx/KLM1','KLM'),('789','BAW','Trent1000/BAW','BAW'),('789','VIR','Trent1000/VIR','VIR'),('789','cisty','../787-9','GEnx'),
('78X','ETD','GEnx/ETD1','GEnx'),('78X','KLM','GEnx/KLM1','KLM'),('78X','BAW','Trent1000/BAW','BAW'),('78X','EVA','GEnx/EVA','EVA'),('78X','cisty','../787-10','GEnx')]
def f(a):
    v,k,l,e=a;o=N.pec(v,{'GEnx.png':M+f'Liveries-engines/{e}.png','*':M+f'Liveries-{V[v]}/{l}.png'});np.save(f'/tmp/wb/o/{v}-{k}.npy',o.astype(np.uint8));return v,k
if __name__=='__main__':
    import os;os.makedirs('/tmp/wb/o',exist_ok=True)
    for a in L:
        if len(sys.argv)<2 or a[1] in sys.argv[1:]:f(a);N._t.clear()
