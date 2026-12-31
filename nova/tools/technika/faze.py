import json
from playwright.sync_api import sync_playwright
JS='''()=>{const n=__n,V=n.provoz,P=V.P;window.requestAnimationFrame=()=>0;for(const l of V.linky)for(const v of l.voz)v.ukaz(false);
for(const[,o]of V.st)o.pryc();V.st.clear();const O=V.Obsluha;
const st={17:['A319'],18:['BCS3'],19:['BCS3',1],20:['B738',1],26:['E190'],27:['A320'],28:['A320'],29:['A319'],30:['B738'],31:['A320'],9:['A320'],10:['B738'],11:['A320'],12:['A320'],4:['A319'],6:['B738']},L={A319:33.8,A320:37.6,B738:39.5,BCS3:38.7,E190:36.2};
const D={},info={};const zaber=(s,typ,cyk)=>{const o=new O(P,V.puj,s,{typ,L:L[typ],SP:34,cyklus:cyk,trvale:cyk});const r=[];for(let t=0;t<420;t++){const tau=cyk?t:(()=>{const g=s==19?412:342;return t>g-60?t-g:t+420-g})();o.krok(tau,false);r.push(o.vse.filter(v=>v.on).map(v=>[v.x,v.z,Math.sin(v.ry),Math.cos(v.ry),v.D.L/2+.7,v.D.W/2+.45]))}
 info[s+(cyk?'':'f')]=o.akce.map(a=>[a.voz[0].typ,a.t0|0,a.t|0]);o.pryc();return r};
const obb=(a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1];if(dx*dx+dz*dz>200)return false;for(const [p,q] of [[a,b],[b,a]]){const [,,s,c]=p,qs=q[2],qc=q[3];for(const [ux,uz,h] of [[s,c,p[4]],[c,-s,p[5]]]){if(Math.abs(dx*ux+dz*uz)>h+Math.abs(qs*ux+qc*uz)*q[4]+Math.abs(qc*ux-qs*uz)*q[5])return false}}return true};
// uvnitř jednoho stání: posun cisterny a cateringu
const uv={};const sam=(s,c)=>{V.POSUN[s]=c;const o=new O(P,V.puj,s,{typ:st[s][0],L:L[st[s][0]],SP:34,cyklus:true,trvale:true});let k=0;const kdo={};for(let t=0;t<420;t++){o.krok(t,false);const l=o.akce.map(a=>a.voz.filter(v=>v.on).map(v=>[v.x,v.z,Math.sin(v.ry),Math.cos(v.ry),v.D.L/2+.35,v.D.W/2+.2]));for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++)for(const x of l[i])for(const y of l[j])if(obb(x,y)){k++;const n=o.akce[i].voz[0].typ+i+'x'+o.akce[j].voz[0].typ+j;(kdo[n]=kdo[n]||[]).push(t)}}o.pryc();return [k,Object.entries(kdo).map(([a,b])=>a+' '+b[0]+'-'+b.at(-1)).join('; ')]};
for(const s in st){let b=null;for(let c=20;c<110&&!(b&&b[0]===0);c+=6)for(let d=190;d<300;d+=6){const r=sam(s,{cis:c,cat:d});if(!b||r[0]<b[0])b=[r[0],c,d,r[1]];if(!r[0])break}uv[s]=b;V.POSUN[s]={cis:b[1],cat:b[2]}}
for(const s in st)D[s]=zaber(s,st[s][0],true);const F19=zaber('19','BCS3',false),F20=zaber('20','B738',false);
const konf=(A,B)=>{const r=new Array(420).fill(0);for(let o=0;o<420;o++)for(let t=0;t<420;t++){const a=A[t],b=B[(t+o)%420];for(const x of a)for(const y of b)if(obb(x,y))r[o]++}return r};
// r[o]: B jede o o vteřin napřed proti A
const sk=[['17','18','19','20'],['26','27','28','29','30','31'],['9','10','11','12'],['4','6']],F={};const zpr=[];
for(const g of sk){const K={};for(let i=0;i<g.length;i++)for(let j=i+1;j<g.length;j++)K[g[i]+'-'+g[j]]=konf(D[g[i]],D[g[j]]);const fix={};if(g[0]=='17')for(const s of ['17','18']){fix[s]=konf(F19,D[s]).map((v,i,a)=>v);const f2=konf(F20,D[s]);fix[s]=fix[s].map((v,i)=>v+f2[i])}
 let best=null,sd=12345;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;const cena=f=>{let c=0;for(let i=0;i<g.length;i++){for(let j=i+1;j<g.length;j++)c+=K[g[i]+'-'+g[j]][(f[j]-f[i]+840)%420];if(fix[g[i]])c+=fix[g[i]][f[i]]*3}return c};
 for(let k=0;k<300;k++){let f=g.map(()=>rnd()*420|0),c=cena(f);for(let it=0;it<8;it++){let ch=false;for(let i=0;i<g.length;i++){for(let v=0;v<420;v++){const h=[...f];h[i]=v;const d=cena(h);if(d<c){c=d;f=h;ch=true}}}if(!ch)break}if(!best||c<best[0])best=[c,f];if(best[0]===0)break}
 g.forEach((s,i)=>F[s]=best[1][i]);zpr.push([g.join(),best[0],Object.entries(K).map(([k,v])=>k+':'+v.filter(x=>!x).length).join(' '),Object.entries(fix).map(([k,v])=>k+':'+v.filter(x=>!x).length).join(' ')])}

return {F,zpr,info,uv}}'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page(viewport={'width':300,'height':200});pg.on('pageerror',lambda e:print('ERR',str(e)[:600]))
    pg.set_default_timeout(900000);pg.goto('http://localhost:3111/nova/index.html?mod=ukazka&svetlo=rano&stuj&mp=.2');pg.wait_for_function('window.__n&&window.__n.plno',timeout=250000)
    r=pg.evaluate(JS);print(json.dumps(r['F']));print(json.dumps({k:{'cis':v[1],'cat':v[2]} for k,v in r['uv'].items()}));[print('uvnitr',k,v) for k,v in r['uv'].items() if v[0]];[print(z) for z in r['zpr']];[print(k,v) for k,v in r['info'].items()]
    b.close()
