import json
from playwright.sync_api import sync_playwright
JS='''()=>{const n=__n,V=n.provoz,P=V.P;window.requestAnimationFrame=()=>0;n.lab.render=()=>{};n.seek(0);const z0=performance.now();
const pl=V.linky.filter(l=>l.plocha),ost=V.linky.filter(l=>!l.plocha);const box=(v,m=.7,w=.4)=>[v.x,v.z,Math.sin(v.ry),Math.cos(v.ry),v.D.L/2+m,v.D.W/2+w];
V.linky=[];for(const l of [...pl,...ost])for(const v of l.voz)v.ukaz(false);
const W=[];for(let k=0;k<420;k+=.5){n.draw(.5,z0+k*1000);const l=P.vozy.filter(v=>v.on&&!v.parkuje).map(v=>box(v));for(const p of n.planes.values())if(p?.visible&&p.position.y<3){const u=p.userData;l.push([p.position.x,p.position.z,Math.sin(p.rotation.y),Math.cos(p.rotation.y),u.L/2,u.SP/2])}W.push(l)}
const obb=(a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1];for(const [p,q] of [[a,b],[b,a]]){const [,,s,c]=p,qs=q[2],qc=q[3];for(const [ux,uz,h] of [[s,c,p[4]],[c,-s,p[5]]]){if(Math.abs(dx*ux+dz*uz)>h+Math.abs(qs*ux+qc*uz)*q[4]+Math.abs(qc*ux-qs*uz)*q[5])return false}}return true};
const R=[],info=[];pl.forEach((l,i)=>{l.slot=0;l.hh=null;l.ceka=0;const tr=[];let h=0;l.krok(.1,[],[],0,true);for(let k=0;k<800;k++){for(let q=0;q<5;q++){l.krok(.1,[],[],50,true)}if(!l.voz[0].on)break;tr.push(l.voz.map(v=>box(v,1.2,.4)))}for(const v of l.voz)v.ukaz(false);
 const c=[];for(let s=0;s<840;s++){let k=0;for(let q=0;q<tr.length&&k<9;q++){const w=W[(s+q)%840];for(const a of tr[q])for(const b of w){const dx=a[0]-b[0],dz=a[1]-b[1];if(dx*dx+dz*dz<2500&&obb(a,b))k++}}c.push(k)}
 // nejblíž rovnoměrnému rozložení
 const cil=i*840/pl.length;let b=null;for(let s=0;s<840;s++){let d=Math.abs(s-cil);d=Math.min(d,840-d);const u=c[s]*1e4+d;if(b==null||u<b[0])b=[u,s]}R.push(b[1]/2);info.push([l.voz[0].typ,tr.length/2,c.filter(x=>!x).length/2,c[b[1]]]);for(let q=0;q<tr.length;q++)W[(b[1]+q)%840].push(...tr[q])});return {R,info}}'''
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page(viewport={'width':300,'height':200});pg.on('pageerror',lambda e:print('ERR',str(e)[:600]))
    pg.set_default_timeout(900000);pg.goto('http://localhost:3111/nova/index.html?mod=ukazka&svetlo=rano&stuj&mp=.2');pg.wait_for_function('window.__n&&window.__n.plno',timeout=250000)
    r=pg.evaluate(JS);print(json.dumps(r));b.close()
import re
f='/home/claude/prg/nova/src/provoz.js';s=open(f).read();m=re.search(r"export const PLOCHA=(.*)",s);L=eval(m[1])
for q,x in zip(L,r['R']):q[2]=x
s=s.replace(m[0],"export const PLOCHA="+json.dumps(L,separators=(',',':')).replace('"',"'"));open(f,'w').write(s)
