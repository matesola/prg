import {V,G,clamp} from './kit.js'
import {letadla,DEL as DL} from './zvuk_letadel.js'
// Zvuk ze skutečných nahrávek (nova/tools/zvuk/strih.py), ve výchozím stavu vypnutý. Nahrávky jsou odjinud, skutečné je jen to, co je spouští:
// tah a otáčky z chovani.js, jízda a couvání vozů, pás, vzdálenost kamery. Zvuk k ní letí 340 m/s a s dálkou ztrácí výšky.
const U='/zvuk/',OKRAJ=.25,DEL={...DL,plocha:18.5,motor:13.5,pas:12.5,skrivan:41,pipa:2.9618}
const BEZ=new Set(['klec','plosinak','kuzel','agregat','schody'])// nemají vlastní motor
const PORADI=['plocha','svist','tah','motor','pipa','pas','prelet1','start1','piskot','prelet2','hlaseni1','hlaseni2','skrivan']
const SMYCKA=(c,buf,n)=>{const s=c.createBufferSource();s.buffer=buf;s.loop=true;s.loopStart=OKRAJ;s.loopEnd=OKRAJ+DEL[n];return s}
export class Zvuk{
 constructor(w){this.w=w;this.on=false;this.b={};this.hlasy=new Map();this.vozy=new Map();this.pohyb=new WeakMap();this.klipy=new Map();this.v=V();this.t=0;this.hl=0
  document.addEventListener('visibilitychange',()=>{if(!this.c||!this.on)return;document.hidden?this.c.suspend():this.c.resume()})}
 async prepni(b=!this.on){if(b===this.on)return b;this.on=b;if(b){if(!this.c){const A=window.AudioContext||window.webkitAudioContext;if(!A){this.on=false;return false}try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
    const c=this.c=new A({latencyHint:'playback'});this.m=c.createGain();this.m.gain.value=0;const k=c.createDynamicsCompressor();k.threshold.value=-15;k.knee.value=12;k.ratio.value=5;k.attack.value=.012;k.release.value=.3;this.m.connect(k).connect(c.destination);this.konec=k;this.nacti()}
   clearTimeout(this.sp);this.c.resume();this.hl=this.c.currentTime+7;this.c0=null}else{this.sp=setTimeout(()=>{if(!this.on)this.c.suspend()},900)}this.hlavni();return b}
 async nacti(){for(const n of PORADI)await this.chci(n)}
 async chci(n){if((this.chteny||(this.chteny=new Set())).has(n))return;this.chteny.add(n);try{const r=await fetch(U+n+'.mp3');if(!r.ok)throw r.status;this.b[n]=await this.c.decodeAudioData(await r.arrayBuffer())}catch(e){console.warn('zvuk',n,e)}}
 hlavni(){if(!this.c)return;const t=this.c.currentTime,g=this.on?this.w.ztlum():0;if(g===this.g)return;this.g=g;this.m.gain.cancelScheduledValues(t);this.m.gain.setTargetAtTime(g*.95,t,g?.35:.18)}
 // hlas: smyčky přes společný filtr a stranu; n = {název: hlasitost}
 hlas(jm){const c=this.c,f=c.createBiquadFilter(),p=c.createStereoPanner?c.createStereoPanner():null,h={f,p,g:{},s:{},r:.95+Math.random()*.1};f.type='lowpass';f.frequency.value=8000;f.Q.value=.3;(p?f.connect(p):f).connect(this.m);for(const n of jm)if(this.b[n]){const g=c.createGain();g.gain.value=0;const s=SMYCKA(c,this.b[n],n);s.playbackRate.value=h.r;s.connect(g).connect(f);s.start(0,OKRAJ+Math.random()*DEL[n]);h.g[n]=g;h.s[n]=s}return h}
 ladi(h,n,g,pan,fc,rate,za,T,hned){const t=this.c.currentTime,k=h.g[n];if(!k)return;const P=(p,v,w,q)=>{if(hned){p.cancelScheduledValues(t);p.setTargetAtTime(v,t,.05)}else p.setTargetAtTime(v,t+w,q)};P(k.gain,g,za,T);P(h.s[n].playbackRate,rate*h.r,za,T);if(h.p)P(h.p.pan,pan,za,T);P(h.f.frequency,fc,za,T)}
 pust(h,T=.4){const t=this.c.currentTime;for(const n in h.g){h.g[n].gain.cancelScheduledValues(t);h.g[n].gain.setTargetAtTime(0,t,T/3);h.s[n].stop(t+T*2)}setTimeout(()=>{h.f.disconnect();h.p?.disconnect()},T*2000+200)}
 smer(x,y,z){const C=this.w.C,v=this.v.set(x,y,z).sub(C.position),d=Math.max(1,v.length()),e=C.matrixWorld.elements;return[d,clamp((v.x*e[0]+v.y*e[1]+v.z*e[2])/d*.85,-.85,.85)]}
 // t je čas snímku, podle něj se počítala poloha letadel i vozů; hodiny v okamžiku volání by při nízké frekvenci snímků zkreslily rychlost
 krok(dt,t){if(!this.c||!this.on&&this.g===0)return;const T=t/1000,h=T-(this.t||T-.1);if(h<.09)return;this.t=T;if(h>2){this.c0=null;return}this.hlavni();if(!this.on||this.c.state!=='running')return;const p=this.w.C.position,skok=!this.c0||this.c0.distanceTo(p)>Math.max(28,h*90),stoji=this.c0&&this.c0.distanceTo(p)<h*4;this.kl=stoji?(this.kl||0)+h:0;this.c0=p.clone()
  this.pozadi(p,h,skok);this.letadla(p,h,skok);this.technika(p,h,skok);this.halo(p,skok)}
 // ---- ruch na ploše blízko stání, skřivani jen v sezóně, ve dne a dál od betonu
 pozadi(p,h,skok){if((this.tb=(this.tb||0)+h)<.4&&!skok)return;this.tb=0;let d=1e9;for(const s of this.w.stani())d=Math.min(d,Math.hypot(s[0]-p.x,s[1]-p.z));this.beton=d;const n=(j,g,fc)=>{let x=this[j+'H'];if(g<.002&&!x)return;if(!x){if(!this.b[j])return;x=this[j+'H']=this.hlas([j]);x.r=1}this.ladi(x,j,g,0,fc,1,0,.5,false)};n('plocha',.30*Math.exp(-Math.max(0,d-25)/150)*Math.exp(-Math.max(0,p.y-10)/170),clamp(9000*Math.exp(-d/260),700,9000))
  const m=this.w.mesic(),z=this.w.slunce()>2&&m>=2&&m<=6&&!this.w.prsi();n('skrivan',z?.27*(1-Math.exp(-Math.max(0,d-40)/160))*Math.exp(-p.y/140):0,12000)}
 // ---- letadla: nova/src/zvuk_letadel.js
 // ---- vozy: motor tří nejbližších, které jedou nebo před chvílí jely; couvající vůz pípá; běžící pás
 technika(p,h,skok){const l=[],t=this.c.currentTime;for(const v of this.w.vozy()){if(!v.on||v.parkuje||BEZ.has(v.typ))continue;const dx=v.x-p.x,dz=v.z-p.z;if(dx*dx+dz*dz>14400)continue;const m=this.pohyb.get(v)||{x:v.x,z:v.z,v:0,c:0,j:-99};const x=v.x-m.x,z=v.z-m.z,s=Math.hypot(x,z)/h;if(s<30){m.v+=(s-m.v)*.4;const w=s>.12?(x*Math.sin(v.ry)+z*Math.cos(v.ry))/h/s:0;m.c+=((w<-.5?1:0)-m.c)*.5;if(s>.12)m.j=t}m.x=v.x;m.z=v.z;this.pohyb.set(v,m);if(t-m.j>14)continue;const[d,pan]=this.smer(v.x,v.y+1,v.z);l.push({v,m,d,pan,g:.55*(9/(9+d))**1.35*(m.v>.2?1:.55)})}
  l.sort((a,b)=>b.g-a.g);const top=new Set(l.slice(0,3).map(q=>q.v));for(const[k,x]of this.vozy)if(!top.has(k)){this.pust(x,.3);this.vozy.delete(k)}
  for(const a of l.slice(0,3)){let x=this.vozy.get(a.v);if(!x){if(!this.b.motor)break;x=this.hlas(['motor','pipa']);this.vozy.set(a.v,x)}const fc=clamp(9000*Math.exp(-a.d/90),900,9000);this.ladi(x,'motor',a.g,a.pan,fc,.86+Math.min(.5,a.m.v/18),0,.15,skok);if(x.g.pipa){x.g.pipa.gain.setTargetAtTime(a.m.c>.5?.5*(13/(13+a.d))**1.2:0,t,.05);x.s.pipa.playbackRate.value=1}}
  const q=this.w.pas(p);if(q||this.pasH){if(!this.pasH&&this.b.pas)this.pasH=this.hlas(['pas']);if(this.pasH){const[d,pan]=q?this.smer(q.x,2,q.z):[99,0];this.ladi(this.pasH,'pas',q?.42*(7/(7+d))**1.25:0,pan,clamp(8000*Math.exp(-d/70),900,8000),1,0,.3,skok)}}}
 // ---- hlášení z haly: přes zeď a dálku, jen u terminálů, jednou za minutu a půl
 halo(p){const t=this.c.currentTime,x=this.hal;if(x&&t<x.do){const d=Math.min(...this.w.haly().map(a=>Math.hypot(a[0]-p.x,a[1]-p.y,a[2]-p.z)));x.g.gain.setTargetAtTime(d>330?0:.95*(55/(55+d))**1.1,t,.2);return}if(t<this.hl)return;let b=null,bd=170;for(const a of this.w.haly()){const d=Math.hypot(a[0]-p.x,a[1]-p.y,a[2]-p.z);if(d<bd){bd=d;b=a}}if(!b){this.hl=t+2;return}
  const n=this.kt?'hlaseni2':'hlaseni1',u=this.b[n];if(!u)return;this.kt=!this.kt;const c=this.c,s=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter();s.buffer=u;f.type='lowpass';f.frequency.value=3200;g.gain.value=.95*(55/(55+bd))**1.1;s.connect(f).connect(g).connect(this.m);s.start();this.hal={g,do:t+u.duration};this.hl=t+u.duration+55+Math.random()*40}
}
Zvuk.prototype.letadla=letadla
