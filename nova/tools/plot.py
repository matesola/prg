# Oplocení letiště a brány z OpenStreetMap (ODbL) v osách prstu C → public/nova/t/plot.json. Hlavní trasa má v OSM poznámku, že je přesná (ortofoto a obchůzka).
import json,sys;from pathlib import Path
D=json.load(open(Path(__file__).parent/'ref/okoli/osm.json'));N,W,B=D['N'],D['W'],D['B'];AX=[(90,-1270.6,-1781,1931),(-1054.9,591.9,2183,707.5)]
sys.path.insert(0,str(Path(__file__).parent))
def seg(p,a,b):
    dx,dy=b[0]-a[0],b[1]-a[1];t=max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy or 1)));return ((p[0]-a[0]-dx*t)**2+(p[1]-a[1]-dy*t)**2)**.5
# cizí pozemky v Kněževsi, Hostivici a u dálnice ven
VEN={'98479846','161769363','605054868','1535631179','1532974411','1532981790','899438250','899158631','614017701','614017700','357755122','1532982539','895663643','895843408'}
L=[]
for k,(t,q) in W.items():
    if t.get('barrier') not in('fence','wall') or k in VEN:continue
    p=[N[i] for i in q if i in N]
    if len(p)<2:continue
    d=sum(((a[0]-b[0])**2+(a[1]-b[1])**2)**.5 for a,b in zip(p,p[1:]));m=min(seg(x,(a[0],a[1]),(a[2],a[3])) for x in p for a in AX)
    hl='hranice' in t.get('note','')
    if d<40 or m>1150 and not hl or p[0][0]>2450 or p[0][1]>2600 or p[0][1]<-1800:continue
    # za Aviatickou a před terminály stojí vlastní ploty z dřívějška
    if all(541<x<852 and -756<y<-60 or 300<x<560 and -620<y<-196 for x,y in p):continue
    L.append((1 if t['barrier']=='wall' else 0,hl,round(d),k,p))
def zjed(p,e=.12):
    if len(p)<3:return p
    a,b=p[0],p[-1];i,d=max(((i,seg(x,a,b)) for i,x in enumerate(p[1:-1],1)),key=lambda x:x[1])
    return [a,b] if d<e else zjed(p[:i+1],e)[:-1]+zjed(p[i:],e)
G=[p for t,p,*_ in B.values() if t.get('barrier') in('gate','lift_gate')]
out=[]
for z,hl,d,k,p in sorted(L,key=lambda x:-x[2]):
    q=zjed(p);g=[[round(x,1),round(y,1)] for x,y in G if min(seg((x,y),a,b) for a,b in zip(q,q[1:]))<1.2]
    out.append([z,[round(v*10) for x in q for v in x],[round(v*10) for x in g for v in x]])
json.dump(out,open(Path(__file__).parent.parent.parent/'public/nova/t/plot.json','w'),separators=(',',':'));print(len(out),'plotů',sum(x[2] for x in L),'m',sum(len(o[1])//2 for o in out),'bodů',sum(len(o[2])//2 for o in out),'bran');print([(x[3],x[2],x[0]) for x in sorted(L,key=lambda x:-x[2])][:40])
