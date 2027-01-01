import {clamp} from './kit.js'
// Zvuk letadel podle motoru a podle toho, co letadlo zrovna dělá (otáčky, tah a obraceč z chovani.js). Nahrávky: nova/tools/zvuk/strih.py a letadla.py.
// Nahrávky nejsou z konkrétních typů: typ rozhoduje, která se vybere, jak je hlasitá a jak vysoko zní.
export const DEL={svist:11,tah:10.3,piskot:24,vrtule:7.4},VRCHOL={prelet1:16.04,prelet2:14.27,start1:18.91,start2:15.03,start3:17.63,startT:16.56,startC:8.33,preletT:15.93,preletV:14.57}
const C0=340,NEO={A19N:1,A20N:1,A21N:1,B38M:1,B39M:1,B37M:1,A338:1,A339:1}
// hlas na zemi (svist starší motory, piskot motory od roku 2011, vrtule), hlasitost v dB proti A320 (odhad podle hlukových osvědčení), výška tónu (větší větrák níž), skupina nahrávek
const M={a319:[0,0,1.02],a320:[0,0,1],a321:[0,2,.98],b737:[0,0,1.02],b738:[0,1,1],b739:[0,2,.98],cs100:[1,-5,1.02],cs300:[1,-5,1],e170:[0,-2,1.14],e175:[0,-2,1.14],e17l:[0,-2,1.14],e190:[0,-1,1.1],e195:[0,-1,1.1],e290:[1,-6,1.05],e295:[1,-5,1.05],
 crj900:[0,-3,1.18],citation:[0,-6,1.3],atr42:[2,-6,1.04,'v'],q400:[2,-5,.9,'v'],b788:[1,0,.86,'t'],b789:[1,1,.86,'t'],b78x:[1,2,.86,'t'],b763:[0,4,.9,'t'],a332:[0,5,.86,'t'],a333:[0,5,.86,'t'],a359:[1,0,.84,'t'],a35k:[1,3,.83,'t'],b772:[0,5,.82,'t'],b773:[0,6,.8,'t'],a380:[0,6,.84,'c']}
const HLAS=['svist','piskot','vrtule'],KLIP={start:{t:['startT','start1'],c:['startC'],v:['preletV']},prelet:{t:['preletT','prelet1'],v:['preletV'],c:['preletT']}},UZKE={start:['start1','start2','start3'],prelet:['prelet1','prelet2']}
export function motor(u){const m=M[u.code]||M.a320,neo=NEO[u.typ];return{n:HLAS[neo&&!m[0]?1:m[0]],g:10**((m[1]-(neo?5:0))/25),r:m[2]*(neo?.97:1),sk:m[3]||'u'}}
// za jak dlouho letadlo mine kameru; při rozjezdu zrychluje zhruba o 2 m/s za vteřinu, tak vychází i rozjezd v ukázce
const ZA=(tc,v,roz)=>roz&&tc>0?(Math.sqrt(v*v+4*tc*v)-v)/2:tc
// volá se jako metoda Zvuku: svist větráku podle otáček jde hlavně dopředu, hukot proudu podle tahu dozadu; hrají čtyři nejhlasitější
export function letadla(p,h,skok){const l=[],t=this.c.currentTime
 for(const[k,q]of this.w.planes){if(!q?.visible)continue;const c=q.userData.chovani;if(!c)continue;const x=q.position,m=this.pohyb.get(q)||{x:x.clone(),v:x.clone().set(0,0,0),r:[],mo:motor(q.userData)},s=x.distanceTo(m.x),e=m.mo;if(s>150*h+20){m.v.set(0,0,0);m.r.length=0}
  m.r.push([this.t,x.clone()]);while(m.r.length>2&&this.t-m.r[1][0]>1.1)m.r.shift();const j=m.r[0];m.o=this.t-j[0];if(m.o>.05)m.v.copy(x).sub(j[1]).divideScalar(m.o);m.x.copy(x);this.pohyb.set(q,m)
  const[d,pan]=this.smer(x.x,x.y+3,x.z),r=c.rpm||0,o=c.rpm?clamp((c.tah-.35)/.65,0,1):0,rv=q.userData.stroj?.st.v||0,cs=this.v.set(0,0,-1).applyQuaternion(q.quaternion).dot(p.clone().sub(x))/d,vr=e.sk==='v'
  const sv=vr?r*(.45+.55*o)*1.15*(140/(140+d))**1.5*e.g:r*.62*(.72+.42*clamp(cs+.3))*(42/(42+d))**1.25*(.6+.4*e.g),tu=vr?0:r*(.05+.95*o**1.25)*1.25*(.78+.5*clamp(-cs+.1))*(1+.25*rv)*(170/(170+d))**1.55*e.g;if(sv+tu>.0025)l.push({k,q,m,d,pan,sv,tu,o,c,e,rv})}
 l.sort((a,b)=>b.sv+b.tu-a.sv-a.tu);const top=new Set(l.slice(0,4).map(q=>q.k));for(const[k,x]of this.hlasy)if(!top.has(k)){this.pust(x);this.hlasy.delete(k)}
 for(const a of l.slice(0,4)){const n=this.b[a.e.n]?a.e.n:(this.chci(a.e.n),'svist');let x=this.hlasy.get(a.k);if(x&&x.n!==n){this.pust(x);x=null}if(!x){if(!this.b.tah||!this.b[n])continue;x=this.hlas([n,'tah']);x.n=n;this.hlasy.set(a.k,x)}
  const vr=(a.d-(x.d??a.d))/h;x.vr=skok||Math.abs(vr)>160?0:(x.vr||0)*.7+vr*.3;x.d=a.d;const dop=clamp(1/(1+x.vr/C0),.72,1.4),kl=this.klipy.has(a.k)?.3:1,za=skok?0:Math.min(5,a.d/C0),fc=clamp(15000*Math.exp(-a.d/750),420,15000)
  this.ladi(x,n,a.sv*kl,a.pan,fc,dop*a.e.r*(n==='vrtule'?.72+.18*a.o+.1*(a.c.rpm||0):.80+.32*a.o+.12*(a.c.rpm||0)),za,.18,skok);this.ladi(x,'tah',a.tu*kl,a.pan,fc,dop*a.e.r**.5*(.86+.2*a.o-.1*a.rv),za,.18,skok)}
 // přelet a vzlet: celá nahrávka, spuštěná tak, aby její vrchol sedl na okamžik největšího přiblížení
 for(const[k,x]of this.klipy)if(x.do<t||skok&&t>x.od+.3){if(x.do>=t){x.g.gain.cancelScheduledValues(t);x.g.gain.setTargetAtTime(0,t,.12);x.s.stop(t+.7)}this.klipy.delete(k)}
 for(const a of l){const x=this.klipy.get(a.k),v=a.m.v,vv=v.lengthSq();if(vv>900&&a.e.sk!=='u')for(const u in KLIP)this.chci(KLIP[u][a.e.sk][0])   // nahrávky pro velká a vrtulová letadla se stahují, až když takové letadlo jede nebo letí v doslechu
  if(x){x.p?.pan.setTargetAtTime(a.pan,t+Math.min(4,a.d/C0),.15);x.poz+=(t-x.t)*x.r;x.t=t;const zb=VRCHOL[x.n]-x.poz;if(zb>.8&&vv>900&&a.m.o>.6){const r=this.v.copy(a.m.x).sub(p),tl=Math.max(0,-r.dot(v)/vv),dm=r.addScaledVector(v,tl).length(),tc=ZA(tl,Math.sqrt(vv),a.o>.75&&v.y<1);x.r=clamp(zb/Math.max(.5,tc+dm/C0),.86,1.16);x.tc=tc;x.dm=dm}else x.r+=(1-x.r)*.08;x.s.playbackRate.setTargetAtTime(x.r,t,.25);x.do=t+(x.dl-x.poz)/x.r;continue}
  if(this.kl<.7&&!skok||a.m.o<.9||vv<1400||(this.byl?.[a.k]||0)>t)continue;const r=this.v.copy(a.m.x).sub(p),tl=-r.dot(v)/vv,tc=ZA(tl,Math.sqrt(vv),a.o>.75&&v.y<1);if(tc<1.5||tc>26)continue;const st=v.y>1.5||a.o>.75,sada=KLIP[st?'start':'prelet'][a.e.sk]||UZKE[st?'start':'prelet'];const dm=r.addScaledVector(v,tl).length()+4;if(dm>800)continue
  const mam=sada.filter(n=>this.b[n]);if(!mam.length)continue;const n=mam[(this.por=(this.por||0)+1)%mam.length],b=this.b[n],od=VRCHOL[n]-tc-dm/C0;if(od<0)continue
  const c=this.c,s=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter(),q=c.createStereoPanner?.();s.buffer=b;f.type='lowpass';f.frequency.value=clamp(17000*Math.exp(-dm/700),900,17000);g.gain.value=0;g.gain.setTargetAtTime(Math.min(1.25,.95*(.5+.5*a.e.g))*(120/(120+dm))**1.05,t,.5);s.connect(f).connect(g);(q?g.connect(q):g).connect(this.m);if(q)q.pan.value=a.pan
  const z=Math.min(od,b.duration-1);s.start(t,z);(this.byl||(this.byl={}))[a.k]=t+45;this.klipy.set(a.k,{s,g,p:q,od:t,do:t+b.duration-od,n,tc,dm,poz:z,t,r:1,dl:b.duration})}}
