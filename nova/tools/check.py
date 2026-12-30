# Nic pevného nesmí stát v cestě letadlům: stožáry proti pojezdovým drahám z mapy a proti nahrávce skutečného provozu.
import json,math,re,gzip,os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..');A=math.radians(34.8);C,S=math.cos(A),math.sin(A)
uw=lambda x,y:((x-158)*C+(y+683)*S,-(x-158)*S+(y+683)*C)
src=open(R+'/nova/src/field.js').read();P=json.loads(re.search(r'MASTS=(\[\[.*?\]\])',src)[1])+json.loads(re.search(r'POLES=(\[\[.*?\]\])',src)[1])
def far(p,a,b):
    dx,dy=b[0]-a[0],b[1]-a[1];t=max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/((dx*dx+dy*dy) or 1)));return math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dy*t)
seg=[]
for t in json.load(open(R+'/public/geo.json'))['taxiway']:
    q=[uw(t['p'][i],t['p'][i+1]) for i in range(0,len(t['p']),2)];seg+=list(zip(q,q[1:]))
# rozpětí podle typu; neznámé se bere jako A320
SPAN={'B788':60.1,'B789':60.1,'A332':60.3,'A333':60.3,'A359':64.8,'B77W':64.8,'B763':47.6,'E190':28.7,'E195':28.7,'BCS3':35.1,'BCS1':35.1,'AT76':27.1,'CRJ9':24.9}
kx=111320*math.cos(math.radians(50.1008));tr={}
for l in gzip.open(R+'/qa/telemetrie-prg-2026-11-30-cela.jsonl.gz','rt'):
    d=json.loads(l)['d']
    for q in d['ac']:
        if q.get('alt')=='g' and (q.get('gs') or 0)>3 and q.get('t') and q['t'] not in ('GND','TWR') and q.get('c') not in ('C0','C1','C2'):tr.setdefault((q['h'],q['t']),[]).append((d['now']-(q.get('s') or 0),*uw((q['lon']-14.26)*kx,-(q['lat']-50.1008)*110540)))
bad=0
for i,p in enumerate(P):
    a=min(far(p,*s) for s in seg);m=(999,'')
    for (h,t),v in tr.items():
        v.sort()
        for x,y in zip(v,v[1:]):
            if y[0]-x[0]<12 and math.hypot(y[1]-x[1],y[2]-x[2])<200:m=min(m,(far(p,x[1:],y[1:])-SPAN.get(t,35.8)/2,t))
    ok=a>20 and m[0]>2;bad+=not ok;print(f'{i:2} {p[0]:7.1f} {p[1]:7.1f}  osa dráhy {a:5.1f} m  nejblíž konec křídla {m[0]:6.1f} m {m[1]:5}','' if ok else '<<< PŘEKÁŽÍ')
print('v pořádku' if not bad else f'překáží: {bad}');raise SystemExit(bad>0)
