import sys,json
from playwright.sync_api import sync_playwright
T0,T1,DT=map(float,sys.argv[1:4]);DAL=sys.argv[4] if len(sys.argv)>4 else 'svetlo=rano' # třeba cover=4&snih
JS='''([T0,T1,DT])=>{const n=__n,P=n.provoz.P;window.requestAnimationFrame=()=>0;n.lab.render=()=>{};n.seek(T0);const z=performance.now();const out={},k=(v)=>v.typ+'#'+P.vozy.indexOf(v);
const obb=(a,b,m)=>{for(const [p,q] of [[a,b],[b,a]]){const s=Math.sin(p.ry),c=Math.cos(p.ry);for(const [ux,uz,h] of [[s,c,p.L/2],[c,-s,p.W/2]]){const d=Math.abs((q.x-p.x)*ux+(q.z-p.z)*uz),qs=Math.sin(q.ry),qc=Math.cos(q.ry);const r=Math.abs(qs*ux+qc*uz)*q.L/2+Math.abs(qc*ux-qs*uz)*q.W/2;if(d>h+r-m)return false}}return true}
const B=v=>({x:v.x,z:v.z,ry:v.ry,L:v.D.L,W:v.D.W,y:v.y,v});let max=0,ms=0;const vid={};
for(let t=0;t<T1-T0;t+=DT){const a=Date.now();n.draw(DT,z+t*1000);ms+=Date.now()-a;const l=P.vozy.filter(v=>v.on&&!v.parkuje).map(B);max=Math.max(max,l.length);
 for(const p of n.planes.values())if(p?.visible&&p.position.y<2){const u=p.userData;l.push({x:p.position.x,z:p.position.z,ry:p.rotation.y,L:u.L-1,W:u.SP>45?5:3.3,y:0,pl:p.userData.key||'?',v:{typ:'LET '+(p.children[0]?.userData.key||'')}})}
 for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++){const a=l[i],b=l[j];if(Math.abs(a.y-b.y)>3)continue;if((a.x-b.x)**2+(a.z-b.z)**2>900)continue;if(a.pl&&b.pl)continue;if((a.pl||b.pl)&&/tbl|schopf/.test(a.v.typ+b.v.typ))continue;if(/^trol/.test(a.v.typ)&&/^trol/.test(b.v.typ))continue;const ca=/^cisterna/.test(a.v.typ)?a.v:b.v,na=ca===a.v?b.v:a.v;if(/^cisterna/.test(ca.typ)&&/^naves/.test(na.typ)&&P.vozy.indexOf(na)-P.vozy.indexOf(ca)===1)continue;if(/klec|tahac|plosinak/.test(a.v.typ)&&/klec|tahac|plosinak/.test(b.v.typ)&&Math.abs(P.vozy.indexOf(a.v)-P.vozy.indexOf(b.v))<4&&0)continue;
  if(obb(a,b,.22)){const K=(a.pl?a.v.typ:k(a.v))+' x '+(b.pl?b.v.typ:k(b.v));const o=out[K]||(out[K]=[+(T0+t).toFixed(1),0,a.x|0,a.z|0,b.x|0,b.z|0]);o[1]=+(T0+t).toFixed(1)}}}
 return {out,max,ms:ms/((T1-T0)/DT),vozu:P.vozy.length,inst:P.b.instanceCount}}'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page(viewport={'width':300,'height':200});pg.on('pageerror',lambda e:print('ERR',str(e)[:600]));pg.on('console',lambda m:print('LOG',m.text[:400]) if m.type in('error','warning') and '404' not in m.text and 'GPU' not in m.text else 0)
    pg.set_default_timeout(900000);pg.goto('http://localhost:3111/?mod=ukazka&stuj&mp=.2&'+DAL);pg.wait_for_function('window.__n&&window.__n.plno',timeout=250000)
    r=pg.evaluate(JS,[T0,T1,DT]);o=r.pop('out');print(r);
    for k,v in sorted(o.items(),key=lambda q:q[1][0]):print(k,v)
    b.close()
