# Okolní budovy a lesy z OpenStreetMap (public/geo.json, ODbL) v osách prstu C, výšky z výškového modelu ČÚZK tam, kde je máme.
import json;from frame import *
g=json.load(open('../../public/geo.json'));h=np.load('ref/hterm.npy');h1=np.load('ref/ht1.npy');out=[]
def hgt(p):
    u=[int(a+120) for a,_ in p];w=[int(b+420) for _,b in p]
    if min(u)<2 or min(w)<2 or max(u)>h.shape[1]-3 or max(w)>h.shape[0]-3:
        q=[((a+120)*2,(b+660)*2) for a,b in p]
        if min(a for a,_ in q)<2 or min(b for _,b in q)<2 or max(a for a,_ in q)>h1.shape[1]-3 or max(b for _,b in q)>h1.shape[0]-3:return None
        m=np.zeros(h1.shape,np.uint8);cv2.fillPoly(m,[np.array(q,np.int32)],1);return float(np.percentile(h1[m>0],50))
    m=np.zeros(h.shape,np.uint8);cv2.fillPoly(m,[np.array(list(zip(u,w)),np.int32)],1);v=h[m>0];return float(np.percentile(v,72)) if v.size else None
C=[(-14,222,-32,46),(205,500,-104,75),(-14,362,-530,-96),(80,280,-625,-490),(414,424,-284,-250)]   # prst C, Terminál 2 a Terminál 1 jsou modelované ručně
def area(p):return abs(sum(p[i][0]*p[(i+1)%len(p)][1]-p[(i+1)%len(p)][0]*p[i][1] for i in range(len(p))))/2
for kind in('terminal','hangar','building'):
    for b in g[kind]:
        p=[uw(b['p'][i],b['p'][i+1]) for i in range(0,len(b['p']),2)]
        if p[0]==p[-1]:p=p[:-1]
        if len(p)<3:continue
        cx=sum(a for a,_ in p)/len(p);cw=sum(b_ for _,b_ in p)/len(p)
        if any(a<cx<b_ and c<cw<d for a,b_,c,d in C):continue
        if np.hypot(cx-100,cw)>2600:continue
        a=area(p);H=hgt(p) or float(str(b.get('height') or 0).split()[0].replace(',','.')) or (4.5 if a<150 else 7 if a<900 else 10 if a<5000 else 13)
        if H<2.2 or a<18:continue
        out.append(dict(k=0 if kind=='terminal' else 1 if kind=='hangar' or a>4200 else 2,h=round(H,1),p=[round(v,1) for q in p for v in q]))
rng=np.random.default_rng(3);T=[]
for f in g['wood']:
    q=np.array(f['p'],float).reshape(-1,2).astype(np.float32);x0,y0=q.min(0);x1,y1=q.max(0);n=int(min(1500,(x1-x0)*(y1-y0)/210))
    for x,y in zip(rng.uniform(x0,x1,n),rng.uniform(y0,y1,n)):
        if cv2.pointPolygonTest(q.reshape(-1,1,2),(float(x),float(y)),False)>0:
            u,w=uw(x,y);d=np.hypot(u-100,w)
            if d<3600:T.append((d,round(u),round(w),round(float(rng.uniform(7,15)))))
rng.shuffle(T);T=[t for t in T[:4200] if not(290<t[1]<480 and -610<t[2]<-200)]   # před Terminálem 1 jsou stromy podle snímku
json.dump(dict(b=out,t=[int(v) for t in T for v in t[1:]]),open('../../public/nova/t/okoli.json','w'),separators=(',',':'))
print(len(out),len(T),[ (o['h'],len(o['p'])) for o in out if o['k']==0])
