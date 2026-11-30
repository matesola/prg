# Motion QA Lab: syntetické scénáře (jasně oddělené od skutečných záznamů)
import json,math,random
G=json.load(open('/home/claude/prg/public/geo.json'))
LAT0,LON0=50.1008,14.26;KX=111320*math.cos(math.radians(LAT0));KY=110540
def ll(x,y):return LAT0-y/KY,LON0+x/KX
T=G['taxiway']
def poly(idx_list,rev=()):
    pts=[]
    for i in idx_list:
        p=T[i]['p'];q=[(p[j],p[j+1]) for j in range(0,len(p),2)]
        if i in rev:q=q[::-1]
        if pts and math.hypot(pts[-1][0]-q[0][0],pts[-1][1]-q[0][1])<2:q=q[1:]
        pts+=q
    return pts
def along(pts,d):
    for i in range(1,len(pts)):
        L=math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1])
        if d<=L or i==len(pts)-1:
            f=max(0,min(1,d/L if L else 0));x=pts[i-1][0]+(pts[i][0]-pts[i-1][0])*f;y=pts[i-1][1]+(pts[i][1]-pts[i-1][1])*f
            return x,y,math.degrees(math.atan2(pts[i][0]-pts[i-1][0],-(pts[i][1]-pts[i-1][1])))%360
        d-=L
def plen(pts):return sum(math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]) for i in range(1,len(pts)))
# paralelní dvojice: najdi dvě rovné pojezdové dráhy 35 až 120 m od sebe se stejným směrem
def straight(i):
    p=T[i]['p'];a=(p[0],p[1]);b=(p[-2],p[-1]);return a,b
best=None
for i in range(len(T)):
    a,b=straight(i);L=math.hypot(b[0]-a[0],b[1]-a[1])
    if L<300:continue
    ux,uy=(b[0]-a[0])/L,(b[1]-a[1])/L
    for j in range(len(T)):
        if j==i:continue
        c,d=straight(j);L2=math.hypot(d[0]-c[0],d[1]-c[1])
        if L2<250:continue
        vx,vy=(d[0]-c[0])/L2,(d[1]-c[1])/L2
        if abs(ux*vx+uy*vy)<.995:continue
        sep=abs((c[0]-a[0])*-uy+(c[1]-a[1])*ux)
        if 35<sep<110 and (best is None or sep<best[2]):best=(i,j,sep)
PAR=best
RWY=[r for r in G['runway'] if r['ref']=='06/24'][0]['p']
A=(RWY[0],RWY[1]);B=(RWY[-2],RWY[-1])
STAND=[s for s in G['stand'] if s.get('r')][10]['p']
def lin(t,a,b,t0,t1):f=max(0,min(1,(t-t0)/(t1-t0)));return a+(b-a)*f
SCN={}
def taxi_path(pts,speed,acc=1.0,t_start=5):
    L=plen(pts)
    def f(t):
        tt=max(0,t-t_start);ta=speed/acc
        d=acc*tt*tt/2 if tt<ta else speed*ta/2+speed*(tt-ta)
        d=min(d,L);v=0 if d>=L else (acc*tt if tt<ta else speed)
        x,y,h=along(pts,d);return dict(x=x,y=y,tr=h,gs=v,gnd=True,agl=0)
    return f
SCN['A1_rovne']=dict(t='A320',f='SYN001',fn=taxi_path(poly([2]),8),dt=2.5,noise=4)
SCN['A2_zataceni']=dict(t='A320',f='SYN002',fn=taxi_path(poly([69]),7),dt=2.5,noise=4)
SCN['A3_navaznost']=dict(t='B738',f='SYN003',fn=taxi_path(poly([50,2]),8),dt=2.5,noise=4)
SCN['A4_paralelni']=dict(t='A321',f='SYN004',fn=taxi_path(poly([PAR[0]]),8),dt=3,noise=14)
def stand(t):return dict(x=STAND[0],y=STAND[1],tr=215,gs=0,gnd=True,agl=0)
SCN['A5_stani_jitter']=dict(t='A20N',f='SYN005',fn=stand,dt=2,noise=7,trnoise=25)
def push(t):
    x0,y0=STAND[0]+120,STAND[1]+60;h=215;ux,uy=math.sin(math.radians(h)),-math.cos(math.radians(h))
    if t<25:return dict(x=x0,y=y0,tr=h,gs=0,gnd=True,agl=0)
    if t<55:d=-1.4*(t-25);return dict(x=x0+ux*d,y=y0+uy*d,tr=(h+180)%360,gs=1.4,gnd=True,agl=0)
    return dict(x=x0+ux*-42,y=y0+uy*-42,tr=h,gs=0,gnd=True,agl=0)
SCN['A6_pushback']=dict(t='B38M',f='SYN006',fn=push,dt=2.5,noise=3)
L_r=math.hypot(B[0]-A[0],B[1]-A[1]);ux,uy=(B[0]-A[0])/L_r,(B[1]-A[1])/L_r;H=math.degrees(math.atan2(ux,-uy))%360
def takeoff(t):
    tt=max(0,t-10);a=2.0;d=a*tt*tt/2;v=a*tt
    if v<75:return dict(x=A[0]+ux*d,y=A[1]+uy*d,tr=H,gs=v,gnd=True,agl=0,vr=0)
    t1=75/a;d1=a*t1*t1/2;dd=d1+75*(tt-t1);h=8*(tt-t1)
    return dict(x=A[0]+ux*dd,y=A[1]+uy*dd,tr=H,gs=75,gnd=False,agl=h,vr=1600)
SCN['A7_vzlet']=dict(t='A321',f='SYN007',fn=takeoff,dt=2,noise=3)
def landing(t):
    # přiblížení k prahu B směrem na A, dosednutí v t=40, brzdění, opuštění v konci
    hd=(H+180)%360;vx,vy=-ux,-uy;td=40
    if t<td:d=70*(td-t);return dict(x=B[0]-vx*d+vx*300,y=B[1]-vy*d+vy*300,tr=hd,gs=70,gnd=False,agl=3.5*(td-t),vr=-700)
    tt=t-td;dec=2.2;v=max(10,70-dec*tt);d=(70*tt-dec*tt*tt/2) if 70-dec*tt>10 else (70*((60)/dec)-dec*((60)/dec)**2/2+10*(tt-60/dec))
    return dict(x=B[0]+vx*300+vx*d,y=B[1]+vy*300+vy*d,tr=hd,gs=v,gnd=True,agl=0)
SCN['A8_pristani']=dict(t='B788',f='SYN008',fn=landing,dt=2,noise=3)
SCN['A9_neprav']=dict(t='E190',f='SYN009',fn=taxi_path(poly([18]),7),dt='irr',noise=5)
SCN['A10_vypadek']=dict(t='A319',f='SYN010',fn=taxi_path(poly([181]),7),dt=2.5,noise=4,gap=(25,55))
SCN['A11_odlehly']=dict(t='A320',f='SYN011',fn=taxi_path(poly([0]),7),dt=2.5,noise=4,outlier=(30,400))
SCN['A13_korekce']=dict(t='A320',f='SYN013',fn=lambda t:(lambda r:dict(r,x=r['x']+(150 if t>35 else 0)))(taxi_path(poly([46]),7)(t)),dt=2.5,noise=4)
SCN['A14_zmizeni']=dict(t='A320',f='SYN014',fn=taxi_path(poly([42]),7),dt=2.5,noise=4,until=40)
def schedule(sc,dur=120,seed=1):
    r=random.Random(seed);ts=[];t=0.3+r.random()
    while t<dur:
        ts.append(t)
        if sc['dt']=='irr':t+=r.choice([1,1.5,2,3,5,8])
        else:t+=sc['dt']*(0.8+0.4*r.random())
    if 'gap' in sc:ts=[x for x in ts if not(sc['gap'][0]<x<sc['gap'][1])]
    if 'until' in sc:ts=[x for x in ts if x<sc['until']]
    return ts
SCHED={k:schedule(v,seed=i+3) for i,(k,v) in enumerate(SCN.items())}
def obs(k,t_obs,seed):
    sc=SCN[k];r=random.Random(hash((k,round(t_obs,2),seed))&0xffffffff);st=sc['fn'](t_obs);n=sc.get('noise',0)
    x=st['x']+r.gauss(0,n/2);y=st['y']+r.gauss(0,n/2);tr=st['tr']+(r.gauss(0,sc.get('trnoise',3)))
    if 'outlier' in sc and abs(t_obs-sc['outlier'][0])<1.3:x+=sc['outlier'][1]
    return x,y,tr,st
def response(tau,start):
    ac=[]
    for i,(k,sc) in enumerate(SCN.items()):
        past=[x for x in SCHED[k] if x<=tau]
        if not past:continue
        if 'until' in sc and tau>sc['until']+50:continue
        to=past[-1];x,y,tr,st=obs(k,to,1);lat,lon=ll(x,y)
        ac.append(dict(h='5yn%03d'%i,f=sc['f'],t=sc['t'],r='SY-N%02d'%i,c='A3',alt='g' if st['gnd'] else int(380+st['agl']/0.3048),gs=round(st['gs']/0.5144,1),tr=round(tr%360,1),vr=st.get('vr',0),lat=lat,lon=lon,s=round(tau-to,2)))
    return json.dumps(dict(now=start+tau,ac=ac))
def truth(k,t):return SCN[k]['fn'](t)
