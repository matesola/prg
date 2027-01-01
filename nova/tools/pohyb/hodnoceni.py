# čísla k nahrávce: skoky, zrychlení, trhnutí, otáčení a odchylka od hlášení
import json,numpy as np
R=json.load(open('/tmp/pohyb.json'))
print('let     typ   t[s] | skok m | podél 95/max m/s2 | napříč max | svisle max | trh95 | otáč max | odch med/p95 | výška med/p95')
for r in sorted(R,key=lambda r:-len(r['S'])):
    S=np.array(r['S'],float)
    if len(S)<100:continue
    # mezery (letadlo zmizelo a vrátilo se)
    g=np.where(np.diff(S[:,0])>1)[0]
    if len(g):S=S[g[-1]+1:]
    t=S[:,0];dt=np.median(np.diff(t));x,y,z=S[:,1:4].T;dx=np.hypot(np.diff(x),np.diff(y));v=dx/dt
    if dx.sum()<50 or len(S)<100:continue
    k=max(1,int(round(.5/dt)));V=np.stack([(x[k:]-x[:-k]),(y[k:]-y[:-k])],1)/(k*dt);A=(V[k:]-V[:-k])/(k*dt);sp=np.linalg.norm(V,axis=1)[:-k];W=(V[:-k]+V[k:])/2;n=np.maximum(np.linalg.norm(W,axis=1),.3)[:,None]
    al=(A*W/n).sum(1);at=(A[:,0]*W[:,1]-A[:,1]*W[:,0])/n[:,0];vz=(z[k:]-z[:-k])/(k*dt);az=(vz[k:]-vz[:-k])/(k*dt);J=np.linalg.norm((A[k:]-A[:-k])/(k*dt),axis=1)
    hd=np.unwrap(np.radians(S[:,4]));w=np.degrees(np.diff(hd))/dt;sk=np.abs(np.diff(v)).max()*dt
    B=np.array([[q if q is not None else np.nan for q in b] for b in r['B']],float);m=(B[:,0]>t[0])&(B[:,0]<t[-1]);B=B[m];bx=np.interp(B[:,0],t,x);by=np.interp(B[:,0],t,y);bz=np.interp(B[:,0],t,z);d=np.hypot(bx-B[:,1],by-B[:,2]);vv=B[:,6]==0;e=np.abs(bz-B[:,3])[vv]
    g=S[:,8].astype(bool)
    print(f"{r['f']:8}{r['ty']:5}{t[-1]-t[0]:5.0f} {'Z' if g.all() else 'V' if not g.any() else 'V>Z' if g[-1] else 'Z>V':4}|{sk:6.2f} |{np.percentile(abs(al),95):5.2f}{np.abs(al).max():6.2f} |{np.abs(at).max():6.2f} |{np.abs(az).max():5.2f} |{np.percentile(J,95):5.2f} |{np.abs(w).max():6.1f} |{np.median(d) if len(d) else 0:5.1f}{np.percentile(d,95) if len(d) else 0:6.1f} |{np.median(e) if len(e) else 0:5.1f}{np.percentile(e,95) if len(e) else 0:6.1f}")
