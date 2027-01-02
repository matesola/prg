// Živý provoz: hlášení z /api/traffic (adsb.fi). Říkají, kde a kdy letadlo bylo; jak se tam dostane, počítá pilot.js.
// Obraz běží o půl minuty pozadu, takže se ví, co bude: kde letadlo dosedne, kam odbočí a u kterého stání zastaví.
import {known} from './planes.js'
import {sit,plan,stav,navaz,vysledek,draha} from './pilot.js'
const KX=111320*Math.cos(50.1008*Math.PI/180),KY=110540,toW=(lat,lon)=>[(lon-14.26)*KX,-(lat-50.1008)*KY],ELEV=1234,RAD=Math.PI/180
export const ZPOZDENI=30
export const index=geo=>sit(geo)
export class Live{
 constructor({clock=()=>Date.now()/1000}={}){this.ac=new Map();this.clock=clock;this.off=null;this.ok=false;this.qnh=1013;this.count=0;this.far=[];this.stani=null}
 now(){return this.clock()+(this.off||0)}
 // v roce 1968 se dnešní provoz nestahuje: zastav() dotazy přeruší, pokracuj() je po návratu do dneška zase rozběhne
 zastav(){this.stoji=true;clearTimeout(this.timer)}
 pokracuj(){if(!this.stoji)return;this.stoji=false;this.poll()}
 async poll(){if(this.stoji)return;try{const r=await fetch('/api/traffic',{cache:'no-store'});if(!r.ok)throw 0;this.data(await r.json())}catch{this.ok=false}
  if(!this.stoji)this.timer=setTimeout(()=>this.poll(),document.hidden?15000:2500)}
 data(d){if(d.now){/* odpověď může ležet pár vteřin v mezipaměti, pravdivý je nejmenší rozdíl za poslední dobu */const o=d.now-this.clock(),R=this.roz||(this.roz=[]);R.push(o);if(R.length>24)R.shift();this.cilOff=Math.max(...R);if(this.off==null||Math.abs(this.cilOff-this.off)>12)this.off=this.cilOff}this.ok=true;this.far=[];const seen=new Set(),t=performance.now()
  for(const a of d.ac){if(a.c==='C0'||a.c==='C1'||a.c==='C2'||a.t==='TWR'||a.t==='GND'||!known(a.t))continue;const [x,y]=toW(a.lat,a.lon),km=Math.hypot(x,y)/1000;if(a.alt!=='g'&&a.f&&km>3)this.far.push({h:a.h,f:a.f.replace(/@/g,''),agl:9999,km,vr:a.vr||0});if(km>18)continue;seen.add(a.h);const agl=a.alt==='g'||a.alt==null?0:(a.alt+(this.qnh-1013.25)*27-ELEV)*.3048;let o=this.ac.get(a.h);if(!o){o={h:a.h,x,y,hd:a.tr??0,agl:Math.max(0,agl),B:[],hidden:true,vr:a.vr||0,gs:a.gs,alt:a.alt};this.ac.set(a.h,o)}Object.assign(o,{f:(a.f||'').replace(/@/g,'')||o.f||'',type:a.t,desc:a.d,r:a.r,sq:a.sq||'',last:t});this.push(o,a,d.now||this.now(),x,y,agl)}
  for(const [h,o] of this.ac)if(!seen.has(h)&&t-o.last>(o.gnd&&o.v<1?600000:60000)){o.gone=true;this.ac.delete(h);this.onGone?.(o)}this.count=seen.size}
 push(o,a,now,x,y,agl){const t=now-(a.s||0),B=o.B,last=B[B.length-1];if(last&&t<=last.t+.25)return;const b={t,x,y,gs:(a.gs||0)*.5144,tr:a.tr==null?null:a.tr*RAD,agl,/* tlaková výška, u země klidně i záporná: práh 24 leží 23 m pod letištěm */vr:a.vr||0,gnd:a.alt==='g'||a.alt==null&&(a.gs||0)<40};if(b.gnd&&b.gs<.35)b.st=1
  // bod, kam by letadlo nedojelo ani nedoletělo, je chyba polohy; platí až ve chvíli, kdy ho potvrdí další
  if(last){const dt=Math.max(.5,t-last.t),v=Math.hypot(x-last.x,y-last.y)/dt,lim=b.gnd?Math.max(30,b.gs*2.2+12):Math.max(140,b.gs*1.8+60);if(v>lim){if(!o.sus||Math.hypot(x-o.sus.x,y-o.sus.y)>Math.max(60,b.gs*(t-o.sus.t)*1.6+40)){o.sus=b;return}o.sus=null;B.length=0}else o.sus=null}
  if(b.gnd)b.rw=draha(x,y,b.tr??0)?1:null;B.push(b);const T=now-ZPOZDENI;while(B.length>3&&(B[1].t<T-45||B.length>90)){const z=B.shift();if(z.st&&B[0].st&&z.t1==null)B[0].t1=z.t}o.novy=true}
 // zrychlení v m/s²: kladné se rozjíždí, záporné brzdí; plán zná i nejbližší vteřiny dopředu
 trend(o){if(!o.pl)return null;const T=this.now()-ZPOZDENI;return(stav(o.pl,T+9).v-stav(o.pl,T).v)/9}
 // kam letadlo dojede a za jak dlouho tam zastaví (pro navigátora a obsluhu stání)
 cil(o){const p=o.pl;if(!p?.st)return null;const T=this.now()-ZPOZDENI,q=stav(p,p.do),B=o.B;let i=B.length-1;while(i>0&&B[i-1].st)i--;return{x:q.x,y:q.y,hd:q.hd,za:B[i].t-T}}
 // posune všechna letadla do času vykreslení
 step(dt){if(this.off!=null){/* hodiny se dorovnávají nepozorovaně, nejvýš o dvě setiny rychleji nebo pomaleji */const e=Math.max(-.02,Math.min(.02,(this.cilOff-this.off)/4));this.hod=(this.hod||0)+(e-(this.hod||0))*Math.min(1,dt/3);this.off+=this.hod*dt}const T=this.now()-ZPOZDENI,out=[];let plany=0;for(const o of this.ac.values()){
   // stojící letadlo nový plán nepotřebuje, ostatní se střídají po jednom na snímek, ať se telefon nezadrhne
   {const B=o.B,b=B[B.length-1],a=B[B.length-2];if(o.novy&&o.pl?.st&&b?.st&&a?.st&&b.t-o.pl.T<300&&T>o.pl.klid+1){o.novy=false;o.pl.do=b.t}}
   if((o.novy||o.pl&&T>o.pl.do+22&&T-o.pl.T>5)&&(!o.pl||plany<1)){if(o.pl)plany++;o.novy=false;let p=null;try{p=plan(o,T,this.stani)}catch(e){console.warn('plán',o.f,e)}if(p){const s=o.pl,z=o.zb;o.zb=s&&!o.hidden?navaz(t=>vysledek(s,z,t),p,T):null;o.pl=p}}
   const p=o.pl;if(!p||T<p.od)continue;const q=vysledek(p,o.zb,T),nove=o.hidden||Math.hypot(q.x-o.x,q.y-o.y)>60+q.v*2;o.hidden=false
   // letadlo se netočí rychleji, než dovolí podvozek
   if(nove||o.kurz==null)o.kurz=q.hd;else{let e=(q.hd-o.kurz)%(2*Math.PI);if(e>Math.PI)e-=2*Math.PI;else if(e<-Math.PI)e+=2*Math.PI;const m=q.zem?.06+Math.min(.16,q.v*.03):.16;o.kurz+=Math.max(-m,Math.min(m,e/.3))*dt}
   o.x=q.x;o.y=q.y;o.agl=o.z=q.z;o.hd=((o.kurz/RAD)%360+360)%360;o.gnd=q.zem;o.v=q.v<.04?0:q.v;o.vr=q.vz*196.85;o.pitch=q.th;o.ba=q.ba;o.back=q.zp;o.gs=q.v/.5144;o.alt=q.zem?'g':Math.round((q.z/.3048+ELEV)/25)*25
   o.still=q.zem&&o.v<.15?(o.still||0)+dt:0;o.ext=Math.max(0,T-p.do);o.rw=q.zem&&!!draha(o.x,o.y,q.hd,28);out.push(o)}return out}
}
export async function weather(){const m=await(await fetch('/api/metar')).json(),raw=m.rawOb||'';if(!raw)throw 0;const v=/CAVOK/.test(raw)?9999:(raw.match(/\s(\d{4})(?:\s|NDV)/)||[])[1],vis=v?+v:9999,wx=(m.wxString||'')+' '+raw.split(' ').slice(3).join(' '),cov={FEW:1,SCT:2,BKN:3,OVC:4,VV:4}
 return{raw,vis,cover:Math.max(0,...(m.clouds||[]).map(c=>cov[c.cover]||0)),vrstvy:[0,1,2].map(i=>Math.max(0,...(m.clouds||[]).filter(c=>{const b=+c.base||0;return i===0?b<6500:i===1?b>=6500&&b<20000:b>=20000}).map(c=>cov[c.cover]||0))),rain:/(^|[\s+-])(RA|DZ|SHRA|TSRA)/.test(wx),snow:/(^|[\s+-])(SN|SG|SHSN|BLSN)/.test(wx),temp:m.temp,wind:m.wspd,smer:+m.wdir||null,qnh:m.altim}}
