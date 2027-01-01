// Živý provoz: pohybové jádro převzaté z public/app.js (buffer se zpožděním 15 s, přitažení k ose pojezdové dráhy, Catmull-Rom v čase).
// Nic se nevymýšlí: letadlo je tam, kde ho vysílač hlásil. Dopočítaný je jen plynulý pohyb mezi hlášeními.
import {known} from './planes.js'
const KX=111320*Math.cos(50.1008*Math.PI/180),KY=110540,toW=(lat,lon)=>[(lon-14.26)*KX,-(lat-50.1008)*KY],ELEV=1234,DELAY=15,SC=60
const SEG=[],GRID=new Map();export function index(geo){const add=(x0,y0,x1,y1,k,id)=>{const i=SEG.length;SEG.push([x0,y0,x1,y1,k,id]);const L=Math.hypot(x1-x0,y1-y0),n=Math.max(1,Math.ceil(L/SC));for(let j=0;j<=n;j++){const key=Math.floor((x0+(x1-x0)*j/n)/SC)+','+Math.floor((y0+(y1-y0)*j/n)/SC);let a=GRID.get(key);if(!a)GRID.set(key,a=[]);if(a[a.length-1]!==i)a.push(i)}};let id=0;for(const [l,k] of [[geo.taxiway,'t'],[geo.runway,'r']])for(const t of l){const a=t.p;for(let i=2;i<a.length;i+=2)add(a[i-2],a[i-1],a[i],a[i+1],k,id);id++}}
function match(x,y,ux,uy,prev){let best=null,bs=1e9;const cx=Math.floor(x/SC),cy=Math.floor(y/SC),seen=new Set();for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const k of GRID.get((cx+i)+','+(cy+j))||[]){if(seen.has(k))continue;seen.add(k);const s=SEG[k],dx=s[2]-s[0],dy=s[3]-s[1],L2=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((x-s[0])*dx+(y-s[1])*dy)/L2)),px=s[0]+dx*t,py=s[1]+dy*t,d=Math.hypot(x-px,y-py),al=ux||uy?Math.abs((dx*ux+dy*uy)/Math.sqrt(L2)):1,sc=d+28*(1-al)+(prev!=null&&s[5]!==prev?6:0);if(sc<bs){bs=sc;best={px,py,d,id:s[5],k:s[4],al}}}return best}
export class Live{
 constructor({clock=()=>Date.now()/1000}={}){this.ac=new Map();this.clock=clock;this.off=null;this.ok=false;this.qnh=1013;this.count=0;this.far=[]}
 now(){return this.clock()+(this.off||0)}
 async poll(){try{const r=await fetch('/api/traffic',{cache:'no-store'});if(!r.ok)throw 0;const d=await r.json();if(d.now){const o=d.now-this.clock();this.off=this.off==null?o:this.off+(o-this.off)*.2}this.ok=true;this.far=[];const seen=new Set(),t=performance.now()
   for(const a of d.ac){if(a.c==='C0'||a.c==='C1'||a.c==='C2'||a.t==='TWR'||a.t==='GND'||!known(a.t))continue;const [x,y]=toW(a.lat,a.lon),km=Math.hypot(x,y)/1000;if(a.alt!=='g'&&a.f&&km>3)this.far.push({h:a.h,f:a.f.replace(/@/g,''),agl:9999,km,vr:a.vr||0});if(km>16)continue;seen.add(a.h);const agl=a.alt==='g'||a.alt==null?0:(a.alt+(this.qnh-1013.25)*27-ELEV)*.3048;let o=this.ac.get(a.h);if(!o){o={h:a.h,x,y,hd:a.tr??0,agl:Math.max(0,agl),B:[],hidden:true};this.ac.set(a.h,o)}Object.assign(o,{f:(a.f||'').replace(/@/g,'')||o.f||'',type:a.t,desc:a.d,r:a.r,gs:a.gs,alt:a.alt,vr:a.vr||0,last:t});this.push(o,a,d.now||this.now(),x,y,agl)}
   for(const [h,o] of this.ac)if(!seen.has(h)&&t-o.last>45000){o.gone=true;this.ac.delete(h);this.onGone?.(o)}this.count=seen.size}catch{this.ok=false}
  this.timer=setTimeout(()=>this.poll(),document.hidden?15000:2500)}
 push(o,a,now,x,y,agl){const t=now-(a.s||0),B=o.B,last=B[B.length-1];if(last&&t<=last.t+.15)return;const b={t,x,y,gs:(a.gs||0)*.5144,tr:a.tr,agl,vr:a.vr||0,gnd:a.alt==='g'}
  // po odlepení se výška počítá od země: tlakový výškoměr tu ukazuje klidně o třicet metrů méně
  if(!b.gnd){if(last?.gnd)o.kor=Math.max(-25,Math.min(75,5-b.agl));b.agl=Math.max(0,b.agl+(o.kor||0))}else o.kor=0
  if(last){const dt=Math.max(.5,t-last.t),v=Math.hypot(x-last.x,y-last.y)/dt,lim=b.gnd?Math.max(30,b.gs*2.2+12):Math.max(140,b.gs*1.8+60);if(v>lim){if(!o.sus||Math.hypot(x-o.sus.x,y-o.sus.y)>Math.max(60,b.gs*(t-o.sus.t)*1.6+40)){o.sus=b;return}o.sus=null}else o.sus=null}
  if(b.gnd&&b.gs<1){const q=o.q||(o.q=[]);q.push([x,y]);if(q.length>9)q.shift();const m=i=>q.map(p=>p[i]).sort((a,b)=>a-b)[q.length>>1];if(q.length>=3&&Math.hypot(x-m(0),y-m(1))<18){b.x=m(0);b.y=m(1)}b.st=1}else o.q=null
  if(b.gnd&&b.gs>=1&&SEG.length){const tr=(b.tr!=null?b.tr:last?Math.atan2(x-last.x,-(y-last.y))*180/Math.PI:0)*Math.PI/180,m=match(b.x,b.y,Math.sin(tr),-Math.cos(tr),o.seg);if(m&&m.d<26&&m.al>.8){const w=Math.max(0,Math.min(1,(26-m.d)/16));b.x+=(m.px-b.x)*w;b.y+=(m.py-b.y)*w;o.seg=m.id;b.rw=m.k==='r'}else if(!m||m.d>40)o.seg=null}
  B.push(b);while(B.length>2&&B[1].t<now-DELAY-25)B.shift();if(B.length>40)B.shift()}
 at(o,T){const B=o.B,n=B.length;if(!n||T<B[0].t)return null;let i=n-2;while(i>0&&B[i].t>T)i--
  const slide=(b,E)=>{const tau=T-b.t,tt=Math.min(tau,E),f=E?tt-tt*tt/(2*E):0,tr=(b.tr??0)*Math.PI/180,v=b.st?0:b.gs,vx=Math.sin(tr)*v,vy=-Math.cos(tr)*v,k=E?Math.max(0,1-tau/E):0;return{x:b.x+vx*f,y:b.y+vy*f,vx:vx*k,vy:vy*k,agl:Math.max(0,b.agl+b.vr*.00508*Math.min(tau,8)),gnd:b.gnd,st:b.st,ext:tau,rw:b.rw,tr:b.tr}}
  if(T>=B[n-1].t||n<2)return slide(B[n-1],B[n-1].gnd?(B[n-1].st?0:6):12)
  const a=B[Math.max(0,i-1)],p=B[i],q=B[i+1],c=B[Math.min(n-1,i+2)],h=q.t-p.t,u=(T-p.t)/h,u2=u*u,u3=u2*u;if(h>14&&p.gnd&&Math.hypot(q.x-p.x,q.y-p.y)>40)return{...slide(p,p.st?0:6),gap:1}
  const H=(k,g)=>{const m0=(q[k]-a[k])/Math.max(.1,q.t-a.t)*h,m1=(c[k]-p[k])/Math.max(.1,c.t-p.t)*h;return g?((6*u2-6*u)*p[k]+(3*u2-4*u+1)*m0+(6*u-6*u2)*q[k]+(3*u2-2*u)*m1)/h:(2*u3-3*u2+1)*p[k]+(u3-2*u2+u)*m0+(3*u2-2*u3)*q[k]+(u3-u2)*m1},st=p.st&&q.st
  return{x:st?q.x:H('x'),y:st?q.y:H('y'),vx:st?0:H('x',1),vy:st?0:H('y',1),agl:p.agl+(q.agl-p.agl)*u,gnd:u<.5?p.gnd:q.gnd,st,ext:0,rw:p.rw||q.rw,tr:q.tr}}
 // zrychlení podle hlášené rychlosti v m/s²: data běží 15 s napřed, takže se pozná rozjezd od dojezdu
 trend(o){const T=this.now()-DELAY,B=o.B,l=B[B.length-1];if(!l)return null;let p=B[0];for(const b of B)if(b.t<=T)p=b;const dt=l.t-p.t;return dt>=3?(l.gs-p.gs)/dt:null}
 // posune všechna letadla do času vykreslení
 step(dt){const T=this.now()-DELAY,out=[];for(const o of this.ac.values()){const q=this.at(o,T);if(!q)continue;if(o.hidden){o.hidden=false;o.x=q.x;o.y=q.y;o.agl=q.agl;if(q.tr!=null)o.hd=q.tr}
   const k=1-Math.exp(-dt/.28),ex=q.x-o.x,ey=q.y-o.y;if(Math.hypot(ex,ey)>(q.gnd?90:900)){o.x=q.x;o.y=q.y}else{o.x+=ex*k;o.y+=ey*k}o.agl+=(q.agl-o.agl)*k;o.gnd=q.gnd;const v=o.v=Math.hypot(q.vx,q.vy);let want=null
   if(q.gnd){if(v>.5){const mv=Math.atan2(q.vx,-q.vy)*180/Math.PI,back=Math.abs(((mv-o.hd+540)%360)-180)>120&&v<4;o.back=back;want=back?mv+180:mv}else o.back=false}else want=v>20?Math.atan2(q.vx,-q.vy)*180/Math.PI:q.tr??null
   if(want!=null){const d=((want-o.hd+540)%360+360)%360-180,m=(q.gnd?16:6)*dt*(q.gnd&&v<3?.6:1);o.hd=(o.hd+Math.max(-m,Math.min(m,d))+360)%360}
   if(q.gnd&&v<.4)o.still=(o.still||0)+dt;else o.still=0;o.ext=q.ext;o.rw=q.rw;out.push(o)}return out}
}
export async function weather(){const m=await(await fetch('/api/metar')).json(),raw=m.rawOb||'';if(!raw)throw 0;const v=/CAVOK/.test(raw)?9999:(raw.match(/\s(\d{4})(?:\s|NDV)/)||[])[1],vis=v?+v:9999,wx=(m.wxString||'')+' '+raw.split(' ').slice(3).join(' '),cov={FEW:1,SCT:2,BKN:3,OVC:4,VV:4}
 return{raw,vis,cover:Math.max(0,...(m.clouds||[]).map(c=>cov[c.cover]||0)),rain:/(^|[\s+-])(RA|DZ|SHRA|TSRA)/.test(wx),snow:/(^|[\s+-])(SN|SG|SHSN|BLSN)/.test(wx),temp:m.temp,wind:m.wspd,smer:+m.wdir||null,qnh:m.altim}}
