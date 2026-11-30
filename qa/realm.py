# metriky na skutečné telemetrii (bez znalosti pravdy): skoky, otočky, chvění stojících, odchylka od geometrie
import json,math,sys,statistics as S
sys.path.insert(0,'/tmp/mqa');from metrics import dseg
def ana(p):
    J=json.load(open(p));res=dict(objektu=0,snimku=0,skoky=0,otocky_nad60=0,stani_sd=[],geo=[])
    for h,arr in J['S'].items():
        arr=[r for r in arr if not r[6]]
        if len(arr)<20:continue
        res['objektu']+=1;res['snimku']+=len(arr)
        for a,b in zip(arr,arr[1:]):
            dt=b[0]-a[0]
            if dt<=0 or dt>.2:continue
            d=math.hypot(b[1]-a[1],b[2]-a[2])
            if d>max(6,90*dt*1.5) and a[4]<5:res['skoky']+=1
            dh=abs(((b[3]-a[3]+540)%360)-180)/dt
            if dh>60 and a[4]<5:res['otocky_nad60']+=1
        # stojící: okna 10 s, kde se objekt posunul méně než 15 m
        i=0
        while i<len(arr):
            j=i
            while j<len(arr) and arr[j][0]-arr[i][0]<10:j+=1
            w=arr[i:j]
            if len(w)>30 and w[-1][4]<5 and max(math.hypot(r[1]-w[0][1],r[2]-w[0][2]) for r in w)<15:
                res['stani_sd'].append(math.hypot(S.pstdev([r[1] for r in w]),S.pstdev([r[2] for r in w]))+0*S.pstdev([r[3] for r in w]))
                res.setdefault('stani_smer_sd',[]).append(S.pstdev([r[3] for r in w]))
            i=j
        mv=[r for k,r in enumerate(arr[1:]) if r[4]<5 and math.hypot(r[1]-arr[k][1],r[2]-arr[k][2])/max(1e-3,r[0]-arr[k][0])>3]
        res['geo']+= [dseg(r[1],r[2]) for r in mv[::25] if abs(r[1])<4000 and abs(r[2])<3000]
    q=lambda a,p:round(sorted(a)[int(len(a)*p)],2) if a else None
    return dict(objektu=res['objektu'],snimku=res['snimku'],skoky=res['skoky'],otocky_nad60_s=res['otocky_nad60'],stani_poloha_sd_med=q(res['stani_sd'],.5),stani_poloha_sd_p90=q(res['stani_sd'],.9),stani_smer_sd_med=q(res.get('stani_smer_sd',[]),.5),stani_smer_sd_p90=q(res.get('stani_smer_sd',[]),.9),geo_med=q(res['geo'],.5),geo_p90=q(res['geo'],.9),n_geo=len(res['geo']))
for p in sys.argv[1:]:print(p.split('/')[-1],ana(p))
