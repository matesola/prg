import sys;sys.path.insert(0,__file__.rsplit('/',2)[0]);import siroke_natery as N,numpy as np,os
M='b777/777-VMD/Models/Liveries-';L=[('77W','300ER','blanc','cisty'),('77W','300ER','emirates','UAE'),('772','200ER','blanc','cisty'),('77W','300ER','KLM','KLM'),('77W','300ER','Britsh','BAW'),('772','200ER','KLM','KLM'),('772','200ER','','AFR'),('77W','300ER','','AFR')]
import re
for v,d,x,a in L:
    if len(sys.argv)>1 and not any((v+'-'+a).startswith(q) or a==q for q in sys.argv[1:]):continue
    X=f'/tmp/wb/{M}{d}/AFR2{x}.xml';t=open(X,errors='ignore').read() if os.path.exists(X) else '';T=re.findall(r'<texture>([^<]*AFR(\d)[^<]*)</texture>',t);mp={}
    for f,n in T:mp['AFR1rac.png' if 'rac' in f else f'AFR{n}.png']='b777/777-VMD/Models/'+f
    for n in('1','3','4','5','8'):mp.setdefault(f'AFR{n}.png',M+f'{d}/AFR{n}.png')
    mp.setdefault('AFR1rac.png',M+f'{d}/AFR1rac.png')
    mp={k:w for k,w in mp.items()}
    for k,w in mp.items():
        if not os.path.exists('/tmp/wb/'+w):print('není',w);mp[k]=M+f'{d}/{k}'
    o=N.pec(v,mp);np.save(f'/tmp/wb/o/{v}-{a}.npy',o.astype(np.uint8));N._t.clear();print(v,a,flush=True)
