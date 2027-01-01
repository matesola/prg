# Kontrola lidí uvnitř terminálů a v mostech: výstup a nástup naráz, člověk v nábytku nebo ve zdi, skok, zjevení a zmizení uprostřed místnosti.
# Potřebuje běžící `node dev.mjs` (PORT=3111). Použití: haly.py OD DO KROK [další parametry adresy]
import sys
from playwright.sync_api import sync_playwright
T0,T1,DT=map(float,sys.argv[1:4]);DAL=sys.argv[4] if len(sys.argv)>4 else 'svetlo=rano'
MISTA=[['prst C, 17',183,9,-30],['prst C, 18',146,9,-30],['prst C, 19',110,9,-30],['prst C, 20',41,9,-30],['prst C jih',100,9,40],['prst D, 26',255,8,62],['prst D, 28',350,8,62],['prst D, 30',440,8,62],['hala T2',392,11,-75],['hala T2 západ',330,11,-75],['stará hala',315,9,-285],['spojovací hala',226,8,40]]
JS='''([T0,T1,DT,MISTA])=>{const n=__n,Li=n.lide,H=Li.haly;window.requestAnimationFrame=()=>0;n.lab.render=()=>{};const A={},zap=(k,t,x)=>{const o=A[k]||(A[k]=[t,t,0,x]);o[1]=t;o[2]++;o[4]=x};let zas=0,max=0;const zk={};let inst=0,poc=0;
const FR=n.T1F,box=[];const b=(z,x0,x1,z0,z1,jm)=>box.push({z,x0,x1,z0,z1,jm}),C=H.C,D=H.Dz;
for(let j=0;j<9;j++){b(H.T2,322+j*17.6-2.65,322+j*17.6+2.65,-46.5,-25.5,'pult T2')}for(let j=0;j<11;j++)for(const w of[-49,-24])b(H.T2,312.7+j*14.92-.26,312.7+j*14.92+.26,w-.26,w+.26,'sloup T2');
const BP=[[2,12],[52,65],[88,100],[116,131],[159,172],[197,211.5]],BZ=[[20,33],[58,71],[98,111],[150,163],[186,199]];for(const[p,q]of BP)b(C,p,q,-5.4,1,'blok');for(const[p,q]of BZ)b(C,p,q,10.2,16.6,'blok');for(let u=-3.75;u<211;u+=7.5)for(const z of[-9.2,.9,10.3,20.4])b(C,u-.31,u+.31,z-.31,z+.31,'sloup C');for(const[p,q]of[[16,94],[112,190]])for(const z of[4.6,6.6])b(C,p,q,z-.06,z+.06,'pás');for(const u of[41,75.6,110,146,183.3]){b(C,u-5.7,u-3.5,-8.72,-8.08,'pult C');b(C,u-5.9,u-3.3,-6.96,-6.84,'stěna C')}for(const u of[26,50,66,86,101,114,132,156,174,195])b(C,u-.04,u+.04,-11.4,.9,'přepážka');
for(const[i,q]of C.sedadla.entries())b(C,q.x-Math.sign(q.ry)*.38-.02,q.x-Math.sign(q.ry)*.38+.02,q.z-.2,q.z+.2,'sedačka');for(let u=242.2;u<476;u+=5.2)for(const z of[44,41.6])b(D,u-1.55,u+1.55,z-.3,z-.15,'lavice');
for(const f of[H.A,H.B]){for(let u=4;u<f.L-3;u+=4.6)for(const z of[f.n0+2.6,f.n0+4.9,f.s1-2.6,f.s1-4.9])b(f,u-1.55,u+1.55,z-.29,z-.15,'lavice');b(f,0,f.L,f.n0+8.2,f.s1-8.2,'zeď')}
for(const z of[8,24,40,56,72,88]){b(H.T1,256,276,z-1.1,z+1.1,'pult T1');for(const x of[253,279])b(H.T1,x-.26,x+.26,z-.26,z+.26,'sloup T1')}
const loc=(z,c)=>{if(!z.f)return[c.x,c.z];const co=Math.cos(z.r),s=Math.sin(z.r),dx=c.x-z.f.x,dz=c.z-z.f.z;return[dx*co-dz*s,dx*s+dz*co]};
for(const[jm,x,y,z0]of MISTA){const z=performance.now();n.seek(T0);n.C.position.set(x,y,z0);n.orbit.target.set(x+(jm=='stará hala'?-20:0),y-2,jm=='stará hala'?z0:z0<0?0:20);n.C.lookAt(n.orbit.target);const byl=new Map();let kl=0;
 for(let t=0;t<T1-T0;t+=DT){n.C.position.set(x,y,z0);n.draw(DT,z+t*1000);const T=+(T0+t).toFixed(1);max=Math.max(max,H.kus);zas=Math.max(zas,H.Z.m.size);zk[jm]=Math.max(zk[jm]||0,H.Z.m.size);inst=Math.max(inst,Li.D.b.instanceCount);poc=Math.max(poc,Li.D.pocet);
  for(const m of Li.mosty)if(m.ven&&m.nas)zap('NARÁZ most '+m.b.s,T,[m.ven,m.nas]);
  {const v=Li.pred.filter(q=>q.druh==='vystup'&&q.c.on&&q.c.x>338),s=Li.pred.filter(q=>q.druh==='zast'&&q.st==='nastup'&&t>0&&q.c.x>336.8&&q.c.on);if(v.length&&s.length)zap('NARÁZ trolejbus',T,[v.length,s.length])}
  const kraj=(x,z)=>x>280&&z<-71||x>309&&z>-11.6&&z<-8||x>212&&x<214&&Math.abs(z-3)<1.2||x<239.6&&x>238&&z>33&&z<37||x<282&&x>280&&z<-250||x>299.6&&x<302&&z<-240||Li.mosty.some(m=>m.c&&Math.hypot(m.c.P.at(-1).x-x,m.c.P.at(-1).z-z)<1.6);const ted=new Map();for(const[k,c]of H.Z.m){if(!c.on)continue;ted.set(k,[c.x,c.z,c.y,c.k]);const dr=String(k).split(':')[0],p=byl.get(k),px=1.8*H.e.k/Math.hypot(c.x-x,c.y+1-y,c.z-z0);
   if(t>DT*2){if(p){const d=Math.hypot(c.x-p[0],c.z-p[1])/DT;if(d>2.6)zap(jm+' SKOK '+dr,T,[+d.toFixed(1),k,p[3]+'>'+c.k,...[p[0],p[1],c.x,c.z].map(v=>+v.toFixed(1))])}else if(T>T0+18&&Math.abs(T-420)>1.5&&px>H.prah*1.5&&!kraj(c.x,c.z))zap(jm+' OBJEVÍ SE '+dr,T,[k,c.k,+c.x.toFixed(1),+c.z.toFixed(1)])}
   if(['sedim','ctu'].includes(c.k))continue;for(const b of box){if(Math.abs(c.y-b.z.y)>1.2)continue;const[u,w]=loc(b.z,c);if(u>b.x0-.12&&u<b.x1+.12&&w>b.z0-.12&&w<b.z1+.12)zap(jm+' V NÁBYTKU '+b.jm+' × '+dr,T,[k,c.k,+u.toFixed(2),+w.toFixed(2)])}}
  if(t>DT*2)for(const[k,p]of byl)if(!ted.has(k)){const px=1.8*H.e.k/Math.hypot(p[0]-x,p[2]+1-y,p[1]-z0);if(T>T0+18&&Math.abs(T-420)>1.5&&px>H.prah*1.5&&!kraj(p[0],p[1]))zap(jm+' ZMIZÍ '+String(k).split(':')[0],T,[k,p[3],+p[0].toFixed(1),+p[1].toFixed(1)])}
  const l=[...H.Z.m.values()].filter(c=>c.on);for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++)if(Math.abs(l[i].y-l[j].y)<1&&Math.hypot(l[i].x-l[j].x,l[i].z-l[j].z)<.3){kl++;const q=[...H.Z.m].filter(e=>e[1]===l[i]||e[1]===l[j]).map(e=>e[0]);zap(jm+' V SOBĚ '+q.map(k=>k.split(':')[0]).join(' '),T,[...q,l[i].k,l[j].k,+l[i].x.toFixed(1),+l[i].z.toFixed(1)])};
  byl.clear();for(const[k,v]of ted)byl.set(k,v)}
 A[jm+' těsně u sebe (dvojic za snímek)']=+(kl/((T1-T0)/DT)).toFixed(2)}
return{zk,A,max,inst,poc}}'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page(viewport={'width':1369,'height':885});pg.on('pageerror',lambda e:print('ERR',str(e)[:600]))
    pg.set_default_timeout(1800000);pg.goto('http://localhost:3111/?mod=ukazka&stuj&mp=.1&'+DAL);pg.wait_for_function('window.__n&&window.__n.plno&&window.__n.lide',timeout=250000)
    r=pg.evaluate(JS,[T0,T1,DT,MISTA]);print('postav u místa',r['zk']);print('nejvíc uvnitř',r['max'],'celkem lidí',r['poc'],'instancí',r['inst'])
    for k,o in sorted(r['A'].items(),key=lambda q:str(q)):print(k,o)
    b.close()
