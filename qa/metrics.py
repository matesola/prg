import json,math,sys,statistics as S
sys.path.insert(0,'/tmp/mqa');import scen
G=scen.G;SEGS=[]
for t in G['taxiway']:
    p=t['p']
    for i in range(2,len(p),2):SEGS.append((p[i-2],p[i-1],p[i],p[i+1]))
for r in G['runway']:
    p=r['p'];SEGS.append((p[0],p[1],p[-2],p[-1]))
def dseg(x,y):
    b=1e9
    for x0,y0,x1,y1 in SEGS:
        dx,dy=x1-x0,y1-y0;L2=dx*dx+dy*dy or 1;t=max(0,min(1,((x-x0)*dx+(y-y0)*dy)/L2));d=math.hypot(x-x0-dx*t,y-y0-dy*t)
        if d<b:b=d
    return b
def ana(path):
    J=json.load(open(path));st=J['start'];D=J['eng'].get('DELAY',0) or 0;out={}
    keys=list(scen.SCN)
    for i,k in enumerate(keys):
        h='5yn%03d'%i;arr=[r for r in J['S'].get(h,[]) if not r[6]]
        if len(arr)<10:out[k]=None;continue
        jumps=0;hr=0;err=[];geo=[];vis=[]
        for a,b in zip(arr,arr[1:]):
            dt=b[0]-a[0]
            if dt<=0:continue
            el=b[0]-st-D;tru=scen.truth(k,el)
            d=math.hypot(b[1]-a[1],b[2]-a[2]);lim=(tru['gs']*dt*3+3) if tru['gnd'] else (tru['gs']*dt*3+30)
            if d>lim:jumps+=1
            dh=abs(((b[3]-a[3]+540)%360)-180)/dt
            if tru['gnd'] and dh>45 and dt<.1:hr+=1
            err.append(math.hypot(b[1]-tru['x'],b[2]-tru['y']))
        mov=[r for r in arr[::10] if (lambda tr:tr['gnd'] and tr['gs']>1)(scen.truth(k,r[0]-st-D))]
        geo=[dseg(r[1],r[2]) for r in mov] if k[:3] in('A1_','A2_','A3_','A4_','A9_','A10','A11','A13') else []
        o=dict(n=len(arr),skoky=jumps,otocky_nad45=hr,chyba_med=round(S.median(err),1),chyba_p95=round(sorted(err)[int(len(err)*.95)],1))
        if geo:o.update(geo_med=round(S.median(geo),1),geo_p95=round(sorted(geo)[int(len(geo)*.95)],1))
        if k=='A5_stani_jitter':
            q=[r for r in arr if r[0]-st>15];o.update(stani_poloha_sd=round(math.hypot(S.pstdev([r[1] for r in q]),S.pstdev([r[2] for r in q])),2),stani_smer_sd=round(S.pstdev([r[3] for r in q]),2))
        if k=='A6_pushback':
            q=[r for r in arr if 30<r[0]-st-D<52];o.update(push_smer_min=round(min(r[3] for r in q),1),push_smer_max=round(max(r[3] for r in q),1),faze=sorted(set(r[5] for r in q)))
        if k=='A10_vypadek':
            g0,g1=scen.SCN[k]['gap'];last=[r for r in arr if r[0]-st-D<=g0+1];q=[r for r in arr if g0+1<r[0]-st-D<g1]
            if last and q:o.update(extrap_m=round(max(math.hypot(r[1]-last[-1][1],r[2]-last[-1][2]) for r in q),1))
        if k=='A11_odlehly':
            q=[r for r in arr if 25<r[0]-st-D<40];o.update(max_odchylka_odlehly=round(max(math.hypot(r[1]-scen.truth(k,r[0]-st-D)['x'],r[2]-scen.truth(k,r[0]-st-D)['y']) for r in q),1))
        ph=[r[5] for r in arr];o['zmeny_faze']=sum(1 for a,b in zip(ph,ph[1:]) if a!=b)
        out[k]=o
    return out
for name in sys.argv[1:]:
    print('==',name);R=ana(name)
    for k,v in R.items():print(k,v)
