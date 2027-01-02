// Živý provoz: hlášení z /api/traffic (adsb.fi). Říkají, kde a kdy letadlo bylo; jak se tam dostane, počítá pilot.js.
// Obraz běží o půl minuty pozadu, takže se ví, co bude: kde letadlo dosedne, kam odbočí a u kterého stání zastaví.
import {known,codeOf} from './planes.js'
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
 // Vrtulník nejezdí po pojezdech ani nepotřebuje dráhu: letí rovnou mezi hlášenými polohami, umí viset a stoupat svisle.
 // Poloha se bere přímo z hlášení (obraz běží o půl minuty pozadu, takže je z čeho) a vyhlazuje se pružinou, ať sebou stroj neškube.
 vrtulnik(o,T,dt){const B=o.B;if(!B.length||T<B[0].t)return false;let i=B.length-1;while(i>0&&B[i].t>T)i--;const a=B[i],b=B[i+1]||a,k=b===a?0:Math.min(1,(T-a.t)/(b.t-a.t)),zem=q=>q.gnd||q.agl<15&&q.gs<1.5&&Math.abs(q.vr)<200,za=zem(a),zb=zem(b),mix=(p,q)=>p+(q-p)*k
  let tx=mix(a.x,b.x),ty=mix(a.y,b.y);const tz=mix(za?0:Math.max(1.5,a.agl),zb?0:Math.max(1.5,b.agl))
  // bez dalšího hlášení letí ještě čtvrt minuty rovně dál, pak zůstane viset
  if(b===a&&!za&&a.tr!=null){const e=Math.min(15,T-a.t);tx+=Math.sin(a.tr)*a.gs*e;ty-=Math.cos(a.tr)*a.gs*e}
  let s=o.vs;if(!s||o.hidden||Math.hypot(tx-s.x,ty-s.y)>400){const e=Math.max(.5,b.t-a.t);s=o.vs={x:tx,y:ty,z:tz,vx:(b.x-a.x)/e,vy:(b.y-a.y)/e,vz:0,w:0,af:0,v:0,tx,ty};o.kurz=a.tr??(o.hd||0)*RAD}
  // stojící stroj drží místo: poloha z družic se i v klidu o pár metrů toulá
  if(za&&zb&&a.gs<.5&&b.gs<.5){const q=s.kotva||(s.kotva={x:tx,y:ty});tx=q.x;ty=q.y}else s.kotva=null
  // hlášení chodí po dvou až pěti vteřinách a mezi nimi je cesta lomená: nejdřív se zaoblí cíl, pak ho stroj dohání
  {const g=1-Math.exp(-dt/.9);s.tx+=(tx-s.tx)*g;s.ty+=(ty-s.ty)*g}
  const W=1.5,h=Math.min(dt,.1);for(const[c,v,t]of[['x','vx',s.tx],['y','vy',s.ty],['z','vz',tz]]){s[v]+=(W*W*(t-s[c])-2*W*s[v])*h;s[c]+=s[v]*h}
  const v=Math.hypot(s.vx,s.vy),gnd=za&&zb&&s.z<.15;let w=0
  if(v>3&&!gnd){let e=(Math.atan2(s.vx,-s.vy)-o.kurz)%(2*Math.PI);if(e>Math.PI)e-=2*Math.PI;else if(e<-Math.PI)e+=2*Math.PI;w=Math.max(-1,Math.min(1,e/.6));o.kurz+=w*dt}
  const g=1-Math.exp(-dt/.8),g2=1-Math.exp(-dt/1.6);s.w+=(w-s.w)*g;if(dt>0)s.af+=((v-s.v)/dt-s.af)*g2;s.v=v
  o.x=s.x;o.y=s.y;o.agl=o.z=gnd?0:Math.max(0,s.z);o.hd=((o.kurz/RAD)%360+360)%360;o.gnd=gnd;o.v=v<.15?0:v;o.vr=gnd?0:s.vz*196.85;o.gs=o.v/.5144;o.alt=gnd?'g':Math.round((o.z/.3048+ELEV)/25)*25
  o.pitch=gnd?0:-Math.max(-.2,Math.min(.17,s.af*.05+v*.0011));o.ba=gnd?0:Math.max(-.45,Math.min(.45,Math.atan(v*s.w/9.81)));o.back=false;o.rw=false;o.hidden=false;o.heli=true
  o.still=gnd&&o.v<.15?(o.still||0)+dt:0;o.ext=Math.max(0,T-B[B.length-1].t)
  // kdy se zvedne: rotor se musí roztočit dřív, než stroj odlepí lyžiny
  o.za=null;if(gnd)for(let j=i+1;j<B.length;j++)if(!zem(B[j])){o.za=B[j].t-T;break}
  return true}
 // posune všechna letadla do času vykreslení
 step(dt){if(this.off!=null){/* hodiny se dorovnávají nepozorovaně, nejvýš o dvě setiny rychleji nebo pomaleji */const e=Math.max(-.02,Math.min(.02,(this.cilOff-this.off)/4));this.hod=(this.hod||0)+(e-(this.hod||0))*Math.min(1,dt/3);this.off+=this.hod*dt}const T=this.now()-ZPOZDENI,out=[];let plany=0;for(const o of this.ac.values()){
   if(codeOf(o.type)==='ec135'){if(this.vrtulnik(o,T,dt))out.push(o);continue}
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
