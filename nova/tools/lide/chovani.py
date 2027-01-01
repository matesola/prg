# Projede smyčku Ukázky se všemi lidmi a hlásí: člověka ve voze, dva lidi v sobě, zmizení nebo objevení na otevřené ploše a příliš rychlý přesun.
# Potřebuje běžící `node dev.mjs` (PORT=3111). Použití: chovani.py OD DO KROK [další parametry adresy]
import sys
from playwright.sync_api import sync_playwright
T0,T1,DT=map(float,sys.argv[1:4]);DAL=sys.argv[4] if len(sys.argv)>4 else 'svetlo=rano'
# páté: změny ruchu v čase, třeba '[[30,0],[500,1]]' (vteřina, podíl)
RUCH=sys.argv[5] if len(sys.argv)>5 else '[]'
JS='''([T0,T1,DT])=>{const n=__n,P=n.provoz.P,Li=n.lide;window.requestAnimationFrame=()=>0;n.lab.render=()=>{};n.seek(T0);const z=performance.now(),s0=Li.step.bind(Li);Li.step=(dt,t,p,s,C,f,H,tl)=>s0(dt,t,p,s,C,f,2e5,tl);
const kdo=new Map(),jm=c=>{if(kdo.has(c))return kdo.get(c);let r='?';for(const[k,p]of Li.pa){const i=p.lidi.indexOf(c);if(i>=0){const q=p.r.findIndex(q=>q.c===c);r='stání '+k+' '+c.o.n+' role '+q}}for(const[k,q]of Li.haly.Z.m)if(q===c)r='most nebo hala '+k.split(':')[0];if(Li.haly.personal.includes(c))r='most nebo hala, obsluha';const i=Li.pred.findIndex(q=>q.c===c);if(i>=0)r='předhalí '+i;if(Li.ridici.includes(c))r='řidič';if(r!=='?'&&!/most/.test(r))kdo.set(c,r);return r};
const A={},zap=(k,t,x)=>{const o=A[k]||(A[k]=[t,t,0,x]);o[1]=t;o[2]++;o[4]=x};const byl=new Map();let max=0;
for(let t=0;t<T1-T0;t+=DT){for(const[a,p]of RUCH)if(Math.abs(t-a)<DT/2)n.provoz.ryt.p=p;n.draw(DT,z+t*1000);const T=+(T0+t).toFixed(1),l=Li.D.vsichni.filter(c=>c.on&&!/most/.test(jm(c))),v=P.vozy.filter(v=>v.on&&!v.parkuje);max=Math.max(max,l.length);const teď=new Set(l);
 for(const c of l){const j=jm(c);if(j==='řidič')continue;const b=byl.get(c);
  for(const q of v){if(Math.abs(q.y-c.y)>1.5)continue;const a=c.x-q.x,e=c.z-q.z;if(a*a+e*e>120)continue;const s=Math.sin(q.ry),k=Math.cos(q.ry),f=a*s+e*k,w=a*k-e*s;if(Math.abs(f)<q.D.L/2-.1&&Math.abs(w)<q.D.W/2-.12)zap('VE VOZE '+j+' × '+q.typ+' ['+c.k+']',T,[w,f].map(x=>+x.toFixed(1)))}
  if(b&&t>0){const d=Math.hypot(c.x-b[0],c.z-b[1])/DT;if(d>3.2)zap('RYCHLE '+j,T,[+d.toFixed(1),c.k,...[b[0],b[1],c.x,c.z].map(x=>x.toFixed(1))])}
  if(!b&&t>0){const bl=v.some(q=>q.D.ridic&&Math.hypot(q.x-c.x,q.z-c.z)<q.D.L/2+1.6);if(!bl&&!/most/.test(j))zap('OBJEVÍ SE '+j,T,[c.x|0,c.z|0])}}
 for(const[c,b]of byl)if(!teď.has(c)){const j=jm(c);if(j==='řidič')continue;const bl=v.some(q=>q.D.ridic&&Math.hypot(q.x-b[0],q.z-b[1])<q.D.L/2+1.6);if(!bl&&!/most/.test(j))zap('ZMIZÍ '+j,T,[b[0]|0,b[1]|0])}
 for(let i=0;i<l.length;i++)for(let k=i+1;k<l.length;k++){const a=l[i],b=l[k];if(Math.abs(a.y-b.y)<1&&Math.hypot(a.x-b.x,a.z-b.z)<.36){const p=jm(a),q=jm(b);if(p!=='řidič'&&q!=='řidič')zap('V SOBĚ '+p+' × '+q,T,[a.k,b.k])}}
 byl.clear();for(const c of l)byl.set(c,[c.x,c.z])}
return{A,max}}'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page(viewport={'width':300,'height':200});pg.on('pageerror',lambda e:print('ERR',str(e)[:600]))
    pg.set_default_timeout(900000);pg.goto('http://localhost:3111/?mod=ukazka&stuj&mp=.1&'+DAL);pg.wait_for_function('window.__n&&window.__n.plno&&window.__n.lide',timeout=250000)
    r=pg.evaluate(JS.replace('of RUCH','of '+RUCH),[T0,T1,DT]);print('nejvíc lidí',r['max'])
    for k,o in sorted(r['A'].items()):print(k,o)
    b.close()
