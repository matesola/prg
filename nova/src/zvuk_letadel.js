// Zvuk letadel se počítá za běhu, žádné nahrávky. Skládá se z toho, co u skutečného letadla hlučí:
// proud z motoru (šum podle tahu), větrák (tón lopatek a u velkého tahu zubatý bzukot), kompresor, drak s podvozkem a klapkami, pneumatiky a pomocná jednotka.
// Zvuk ke kameře doopravdy letí: zpoždění o vzdálenost dělá Dopplerův posun samo, druhý paprsek odražený od země dělá klouzavé „fázování“, vzduch ubírá výšky a čechrá hlasitost.
// Spektra jsou srovnaná se skutečnými přelety (nova/tools/zvuk/letadla/, popis v docs/letadla.md).
import {clamp} from './kit.js'
const C0=340,ss=x=>{x=clamp(x);return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k,inter=(x,X,Y)=>{if(x<=X[0])return Y[0];for(let i=1;i<X.length;i++)if(x<=X[i])return mix(Y[i-1],Y[i],(x-X[i-1])/(X[i]-X[i-1]));return Y[Y.length-1]}
// motor: lopatky větráku, otáčky při 100 % (za minutu), velikost (1 úzkotrupé, víc = hlubší), hlasitost v dB proti A320 s CFM56, síla bzukotu, síla tónu, počet motorů
// LEAP a CFM56-7B podle typových listů EASA, PW1100G z nich dopočtený (převodovka 1 : 3,0625), ostatní jsou zaokrouhlené obvyklé hodnoty
const E={cfm5:[36,5000,1,0,1,1],cfm7:[24,5175,1,0,1,1],iae:[22,5650,1,0,1.1,1],leapA:[18,3856,1.12,-4,.6,.7],leapB:[18,4397,1.05,-3,.65,.75],pw11:[20,3281,1.18,-6,.3,.6],pw15:[18,3460,1.1,-6,.3,.6],cf34:[24,5950,.85,-2,1,1],cf348:[28,7400,.75,-3,1,1],cf6:[38,3280,1.5,4,1.1,1],trent7:[26,3900,1.6,5,1.2,1],genx:[18,2560,1.75,0,.5,.8],xwb:[22,2700,1.8,0,.6,.8],ge90:[22,2355,2.05,5,1,1],trent9:[24,2900,1.8,5,.8,.9,4],maly:[20,12500,.5,-7,.5,.9]}
const V={pw127:[6,1200,120],pw150:[6,1020,102],pw119:[6,1300,130],pt6:[4,1700,113]}
const TYP={cs100:'pw15',cs300:'pw15',e170:'cf348',e175:'cf348',e17l:'cf348',e190:'cf34',e195:'cf34',e290:'pw15',e295:'pw15',crj900:'cf348',citation:'maly',b788:'genx',b789:'genx',b78x:'genx',a332:'trent7',a333:'trent7',a359:'xwb',a35k:'xwb',b772:'ge90',b773:'ge90',a380:'trent9',at42:'pw127',at72:'pw127',q400:'pw150',d328:'pw119',b190:'pt6'}
export function motor(u){if(u.motor)return u.motor;const c=u.code||'a320',n=u.typ==='B763'||u.typ==='B762'||u.typ==='B764'?'cf6':c[0]==='b'&&c[2]==='3'&&c[1]==='7'?u.mot==='leap'?'leapB':'cfm7':/^a3[12]/.test(c)&&TYP[c]==null?u.mot==='pw'?'pw11':u.mot==='leap'?'leapA':u.mot==='iae'?'iae':'cfm5':TYP[c]||'cfm7';
 if(V[n]){const q=V[n];return{n,vrt:1,f:q[2],vel:.8,g:10**(-2/20),pocet:2}}const[B,ot,vel,db,bz,to,p=2]=E[n];return{n,B,f:ot/60,vel,g:10**(db/20),bz,to,pocet:p,howl:n==='pw11'||n==='pw15',dira:/^a3[12]/.test(c)&&(u.mot==='cfm'||u.mot==='iae')}}
// ---- šumy se spočítají jednou, po kouskách, ať se obraz nezadrhne
const PAUZA=()=>new Promise(r=>setTimeout(r,0))
export async function sumy(c){const sr=c.sampleRate,naBuf=(x,r)=>{const b=c.createBuffer(1,x.length,r);b.copyToChannel(x,0);return b},spoj=(x,n)=>{/* konec se prolne do začátku, smyčka nemá šev */const m=x.length-n,y=x.slice(0,m);for(let i=0;i<n;i++){const k=i/n;y[i]=x[i]*Math.sqrt(k)+x[m+i]*Math.sqrt(1-k)}return y}
 const w=new Float32Array(sr*7|0);for(let i=0;i<w.length;i++){w[i]=Math.random()*2-1;if(i%60000===59999)await PAUZA()}
 const p=new Float32Array(sr*9.5|0);{let a=0,b=0,d=0,e=0,f=0,g=0,h=0;for(let i=0;i<p.length;i++){const q=Math.random()*2-1;a=.99886*a+q*.0555179;b=.99332*b+q*.0750759;d=.969*d+q*.153852;e=.8665*e+q*.3104856;f=.55*f+q*.5329522;g=-.7616*g-q*.016898;p[i]=(a+b+d+e+f+g+h+q*.5362)*.19;h=q*.115926;if(i%60000===59999)await PAUZA()}}
 // kolísání: pomalé poryvy a rychlejší chvění, obojí zhruba v mezích -1 až 1
 const R=8000,kol=(T,fc)=>{const x=new Float32Array(R*T);let a=0,b=0;const k=1-Math.exp(-6.283*fc/R);let m=0;for(let i=-R;i<x.length;i++){a+=((Math.random()*2-1)-a)*k;b+=(a-b)*k;if(i>=0){x[i]=b;m+=b*b}}m=1/(2.1*Math.sqrt(m/x.length));for(let i=0;i<x.length;i++)x[i]=clamp(x[i]*m,-1,1);return naBuf(spoj(x,R),R)}
 return{w:naBuf(w,sr),p:naBuf(spoj(p,sr*.3|0),sr),por:kol(21,.55),chv:kol(13,14),boj:kol(17,2.6)}}
// tvar vlny: harmonické otáček hřídele, mezi nimi tón lopatek. Lopatky nejsou úplně stejné, proto má každý motor svoji směs
const nah=s=>()=>(s=(s*16807)%2147483647)/2147483647
function vlna(c,B,druh,sem){const r=nah(sem),n=druh==='bzuk'?Math.min(3*B,110):druh==='list'?18:4,re=new Float32Array(n+1),im=new Float32Array(n+1);for(let k=1;k<=n;k++){let a;if(druh==='bzuk'){const x=k/B;a=Math.exp(-(((x-.62)/.5)**2))*(.25+1.1*r()**1.6)+(k===B?1.5:k===2*B?.7:k===3*B?.25:0)}else if(druh==='list')a=.72**(k-1)*(k===1?.8:1)*(.8+.4*r());else a=[0,1,.38,.14,.05][k];const f=r()*6.283;re[k]=a*Math.cos(f);im[k]=a*Math.sin(f)}return c.createPeriodicWave(re,im)}
class Hlas{
 constructor(Z,mo,t){const c=Z.c,S=Z.S;this.Z=Z;this.c=c;this.mo=mo;this.zdroje=[];const g=(v,do_)=>{const q=c.createGain();q.gain.value=v;if(do_)q.connect(do_);return q},f=(typ,fr,Q,do_)=>{const q=c.createBiquadFilter();q.type=typ;q.frequency.value=fr;q.Q.value=Q;if(do_)q.connect(do_);return q}
  const smyc=(b,do_,r=1)=>{const s=c.createBufferSource();s.buffer=b;s.loop=true;s.playbackRate.value=r;s.start(t,Math.random()*b.duration*.9);for(const d of [].concat(do_))s.connect(d);this.zdroje.push(s);return s},osc=(w,fr,do_)=>{const o=c.createOscillator();if(typeof w==='string')o.type=w;else o.setPeriodicWave(w);o.frequency.value=fr;o.connect(do_);o.start(t);this.zdroje.push(o);return o}
  // za cestou vzduchem: útlum výšek, chvění, hlasitost podle vzdálenosti, strana
  this.pan=c.createStereoPanner?c.createStereoPanner():g(1);this.pan.connect(Z.out);this.roz=g(0,this.pan);this.v2=f('lowpass',9000,.35,this.roz);this.v1=f('lowpass',12000,.35,this.v2);this.cech=g(1,this.v1)
  this.porH=g(0,this.cech.gain);smyc(S.por,this.porH,.9+Math.random()*.3);this.bojH=g(0,this.cech.gain);smyc(S.boj,this.bojH)
  this.pr=c.createDelay(6);this.pr.connect(this.cech);this.odG=g(0,this.cech);this.odF=f('lowpass',2100,.3,this.odG);this.od=c.createDelay(6);this.od.connect(this.odF);const Q=this.smes=g(0);Q.gain.setValueAtTime(0,t);Q.gain.linearRampToValueAtTime(1,t+.7);Q.connect(this.pr);Q.connect(this.od)
  // proud a spalování
  this.G={};const G=this.G;G.proud=g(0,Q);this.pH=f('highpass',90,.3,G.proud);this.pL=f('lowpass',900,.2,this.pH);const tr=g(1,this.pL);const trH=g(.16,tr.gain);smyc(S.chv,trH);G.jadro=g(0,Q);this.jF=f('bandpass',260,.45,G.jadro);G.drak=g(0,Q);this.dF=f('bandpass',620,.35,G.drak);smyc(S.p,[tr,this.jF,this.dF])
  // šum větráku
  G.vetr=g(0,Q);this.vF=f('bandpass',1500,.45,G.vetr);G.syk=g(0,Q);this.sF=f('bandpass',4200,.6,G.syk);smyc(S.w,[this.vF,this.sF])
  // tóny: každý motor je rozladěný jinak, v otáčkách se trochu vznáší
  const lad=g(mo.vrt?4:9),lad2=g(mo.vrt?4:9);smyc(S.boj,lad,.8);smyc(S.boj,lad2,1.13);if(!mo.vrt)for(const q of[lad,lad2])smyc(S.chv,g(.55,q),.9);const trT=(do_)=>{const q=g(.66,do_);smyc(S.chv,g(.42,q.gain),.7+Math.random()*.5);return q};const sem=mo.n.length*977+mo.n.charCodeAt(0)*31+mo.n.charCodeAt(mo.n.length-1)*7
  this.osc=[];const par=(druh,G0,k)=>{for(const[i,q]of[[0,1],[1,1.0045]]){const o=osc(vlna(c,mo.B||6,druh,sem+i*91),100,G0);(i?lad2:lad).connect(o.detune);this.osc.push([o,k,q])}}
  if(mo.vrt){G.list=g(0,Q);const a=trT(G.list);par('list',a,'list');/* listy sekají i šum kolem sebe */G.sek=g(0,Q);const m=g(0,f('bandpass',900,.4,G.sek));smyc(S.p,m);const mm=g(.9,m.gain);this.osc[0][0].connect(mm);G.hp=g(0,Q);const h=osc('sine',5200,trT(G.hp));this.osc.push([h,'hp',1])}
  else{G.bzuk=g(0,Q);par('bzuk',trT(G.bzuk),'hridel');G.ton=g(0,Q);par('ton',trT(G.ton),'lopatky');G.hp=g(0,Q);const a=trT(G.hp);for(const q of[1,1.011]){const h=osc('triangle',4000,a);lad.connect(h.detune);this.osc.push([h,'hp',q])}
   if(mo.howl){G.howl=g(0,Q);const a=trT(G.howl);for(const q of[1,1.5]){const h=osc('triangle',300,a);lad2.connect(h.detune);this.osc.push([h,'howl',q])}}}
  if(mo.dira){G.dira=g(0,Q);const h=osc('sine',590,trT(G.dira));lad.connect(h.detune)}
  G.apu=g(0,Q);const ap=f('lowpass',2600,.3,G.apu);smyc(S.p,f('highpass',160,.4,ap));const a2=g(.05,G.apu);osc('triangle',1420,a2)
  this.posl=0;this.ticho=t}
 cil(p,v,t,T=.1){p.setTargetAtTime(v,t,T)}
 // co teď letadlo dělá: n1 (0 až 1), v (m/s), klapky, podvozek, obraceč; cs = 1 kamera před přídí, -1 za ocasem
 zdroj(a,t){const{mo,G}=this,{n1,v,cs,rv}=a,vz=v/75,ra=ss((.55-cs)/1.25)*(.55+.45*ss((cs+1.05)/.35)),pr=.34+.66*ss((cs+.45)/.9),C=(k,x,T)=>G[k]&&this.cil(G[k].gain,x,t,T);
  C('drak',.95*vz**2.4*(.35+.35*a.f+.45*a.g)*(a.zem?.35:1)+(a.zem?.05*(v/60)**1.5:0));this.cil(this.dF.frequency,a.zem?330:540+120*vz,t);C('dira',a.zem?0:.06*ss((vz-.7)/.35)*a.pris*ss((cs+.5)/.8));C('apu',a.apu*.05,.8)
  const h=x=>x*mo.g;
  if(mo.vrt){const n=a.n1,tah=a.tah;C('list',h((.10+.85*tah**1.3)*ss(n/.5)*(.6+.4*(1-cs*cs))));C('sek',h((.16+.42*tah)*ss(n/.5)));C('jadro',h(.5*n*(.25+.5*tah)));C('hp',h(.012*n*(.5+.5*cs)));C('vetr',h(.03*n+.05*tah));C('syk',h(.02*n));this.cil(this.vF.frequency,1700,t);const fr=mo.f*n;for(const[o,k,q]of this.osc)this.cil(o.frequency,k==='hp'?4300+1500*n:Math.max(4,fr*q),t,.15);return}
  const n=n1,J=n**4.2,bz=ss((n-.76)/.14),bpf=mo.B*mo.f*n,V=mo.vel;
  C('proud',h((5.2*J+1.3*rv)*mix(.22,1,rv>.1?.7:ra)));this.cil(this.pL.frequency,(640+960*n*n)/V**.7,t);this.cil(this.pH.frequency,110/V,t)
  C('jadro',h(.98*n**1.05*(.55+.45*ra)*(1-.6*J)));this.cil(this.jF.frequency,(190+260*n)/V**.5,t)
  C('vetr',h((.78*n**1.9+.10*ss(n/.2)+.5*rv)*mix(pr,.75,.35)));this.cil(this.vF.frequency,clamp(bpf*1.15,500,4200),t);C('syk',h(.16*n**1.2*mix(pr,.6,.3)));this.cil(this.sF.frequency,clamp(2900+bpf*.9,2800,7000),t)
  C('bzuk',h(.95*mo.bz*Math.max(bz,.6*rv)*pr*pr));C('ton',h(.16*mo.to*n**1.1*(1-.45*bz)*mix(pr,.62,.4)*(1+.35*a.pris)));C('hp',h(.0095*ss(n/.16)*(1-.75*ss((n-.3)/.35))*pr));C('howl',h(.085*ss((n-.17)/.06)*(1-ss((n-.5)/.15))))
  const f={hridel:mo.f*n,lopatky:bpf,hp:(2600+2900*Math.sqrt(n))/V**.35,howl:150+520*n};for(const[o,k,q]of this.osc)this.cil(o.frequency,Math.max(3,f[k]*q),t,.12)}
 // cesta ke kameře. d vzdálenost teď, D vzdálenost v okamžiku, kdy zvuk letadlo opustil; hz, hk výška letadla a kamery nad zemí
 cesta(d,D,pan,hz,hk,h,skok,t){const dr=Math.sqrt(d*d+4*hz*hk),z=Math.min(5.9,d/C0),zo=Math.min(5.95,dr/C0);
  if(skok||!this.posl){/* kamera přeskočila: krátké ztišení a nová dráha zvuku */const g=this.roz.gain;g.cancelScheduledValues(t);g.setTargetAtTime(0,t,.015);for(const[p,x]of[[this.pr,z],[this.od,zo]]){p.delayTime.cancelScheduledValues(t);p.delayTime.setValueAtTime(x,t+.07)}this.posl=t+.08;this.ticho=t+.08}
  else{const te=Math.max(this.posl+.01,t+.24);this.pr.delayTime.linearRampToValueAtTime(z,te);this.od.delayTime.linearRampToValueAtTime(zo,te);this.posl=te}
  const q=Math.max(t,this.ticho),R=46;this.cil(this.roz.gain,(R/(R+D))**1.14*1.65,q,.1);if(this.pan.pan)this.cil(this.pan.pan,pan,q,.1);const fc=clamp(6300*(300/D)**.66,380,17000);this.cil(this.v1.frequency,fc,q);this.cil(this.v2.frequency,clamp(fc*1.6,700,20000),q)
  this.cil(this.odG.gain,hz+hk<1?.2:(.34+.28*Math.exp(-D/500))*ss((hz+1)/5),q,.2);this.cil(this.porH.gain,.08+.22*ss(D/600),q,.3);this.cil(this.bojH.gain,.06+.24*ss(D/350),q,.3)}
 // gumy při dosednutí: dvě krátká zakvičení a žuchnutí
 gumy(t,sila=1){const c=this.c,S=this.Z.S;for(const[k,z]of[[0,1],[.16,.7]]){const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),q=t+k;s.buffer=S.w;f.type='bandpass';f.Q.value=5;f.frequency.setValueAtTime(1500,q);f.frequency.exponentialRampToValueAtTime(620,q+.3);g.gain.setValueAtTime(0,q);g.gain.linearRampToValueAtTime(1.5*z*sila,q+.018);g.gain.setTargetAtTime(0,q+.07,.075);s.connect(f).connect(g).connect(this.smes);s.start(q,Math.random()*5);s.stop(q+.8)}
  const o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(95,t);o.frequency.exponentialRampToValueAtTime(42,t+.25);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.5*sila,t+.02);g.gain.setTargetAtTime(0,t+.05,.09);o.connect(g).connect(this.smes);o.start(t);o.stop(t+.9)}
 konec(t,T=.25){this.roz.gain.cancelScheduledValues(t);this.roz.gain.setTargetAtTime(0,t,T/2);for(const s of this.zdroje)s.stop(t+T*4);this.zdroje[0].onended=()=>{this.pan.disconnect();this.smes.disconnect()}}}
// ---- kdo je slyšet
export class ZvukLetadel{
 constructor(c,out,w){this.c=c;/* měkký strop: silný vzlet zhoustne, ale nepraská; hluboké vlny, které telefon stejně nepřehraje, jen berou místo */const k=c.createWaveShaper(),f=c.createBiquadFilter(),b=c.createBiquadFilter(),y=new Float32Array(1025);for(let i=0;i<1025;i++){const x=(i-512)/512*2,a=Math.abs(x);y[i]=Math.sign(x)*(a<.4?a:.4+.55*Math.tanh((a-.4)/.55))}k.curve=y;const z=c.createGain();z.gain.value=.5;f.type='highpass';f.frequency.value=48;f.Q.value=.5;b.type='lowshelf';b.frequency.value=170;b.gain.value=-3.5;f.connect(b).connect(z).connect(k).connect(out);this.out=f;this.w=w;this.hlasy=new Map();this.st=new WeakMap();sumy(c).then(S=>this.S=S)}
 // e = matice kamery (strany), p = kamera, h = doba od minula, skok = kamera přeskočila jinam
 krok(p,e,h,skok){if(!this.S)return;const t=this.c.currentTime,l=[];for(const[k,q]of this.w.planes){if(!q?.visible)continue;const u=q.userData,c=u.chovani;if(!c)continue;const x=q.position;let m=this.st.get(q);if(!m)this.st.set(q,m={mo:motor(u),H:[],v:0,ds:c.dosed,wob:Math.random()*99});const H=m.H,j=H[H.length-1];if(j){const s=Math.hypot(x.x-j[1],x.y-j[2],x.z-j[3]);if(s>150*h+25){H.length=0;m.v=0}else if(h>0)m.v+=(s/h-m.v)*Math.min(1,h/.25)}H.push([t,x.x,x.y,x.z]);while(H.length>2&&t-H[1][0]>6)H.shift()
   const dx=x.x-p.x,dy=x.y+2-p.y,dz=x.z-p.z,d=Math.max(4,Math.hypot(dx,dy,dz));if(d>6500)continue
   // kde bylo letadlo, když odešel zvuk, který je slyšet právě teď
   let r=H[0],D=d;for(let i=H.length-1;i>=0;i--){const a=H[i],b=Math.hypot(a[1]-p.x,a[2]+2-p.y,a[3]-p.z);if((t-a[0])*C0>=b||!i){r=a;D=Math.max(4,b);break}}
   const pan=clamp(((r[1]-p.x)*e[0]+(r[2]+2-p.y)*e[1]+(r[3]-p.z)*e[2])/D*.9,-.85,.85),S=u.stroj?.st||c.S||{},ry=q.rotation.y,cs=((dx*Math.sin(ry)+dz*Math.cos(ry))/d)
   const tah=c.rpm?c.tah||.35:0,prist=c.pristava&&!c.zem||0;m.wob+=h;/* na sestupu automat tahu pořád trochu přidává a ubírá */const w=c.zem?0:.028*Math.sin(m.wob*.55)+.02*Math.sin(m.wob*1.27+1);const n1=(c.rpm||0)*(inter(tah,[.35,.6,.8,1],[.215,.55,.76,.95])+w)
   const a={n1:m.mo.vrt?(c.rpm||0)*inter(tah,[.35,.6,.8,1],[.72,.86,.9,1]):n1,tah:clamp((tah-.35)/.65),v:m.v,cs,rv:S.v||0,f:S.f||0,g:S.g??1,zem:!!c.zem,pris:prist?1:0,apu:(c.rpm||0)<.25&&(c.stoji??999)<240?1-(c.rpm||0)*4:0}
   const A=(46/(46+D))**1.14,hl=m.mo.g*A*(1.4*a.n1**4+.3*a.n1**1.2)+A*(.25*(m.v/75)**2.4*(a.zem?.2:1)+a.apu*.04);if(hl>.0012)l.push({k,q,m,a,d,D,pan,hl:hl*(this.hlasy.has(k)?1.35:1),hz:Math.max(1.6,x.y+2),c})}
  l.sort((a,b)=>b.hl-a.hl);const top=new Set(l.slice(0,3).map(q=>q.k));for(const[k,x]of this.hlasy)if(!top.has(k)){x.konec(t);this.hlasy.delete(k)}
  for(const a of l.slice(0,3)){let x=this.hlasy.get(a.k);if(!x){x=new Hlas(this,a.m.mo,t);this.hlasy.set(a.k,x)}x.zdroj(a.a,t);x.cesta(a.d,a.D,a.pan,a.hz,Math.max(.8,p.y),h,skok,t);if(a.c.dosed>0&&!(a.m.ds>0))x.gumy(t);a.m.ds=a.c.dosed}}
 ticho(){const t=this.c.currentTime;for(const x of this.hlasy.values())x.konec(t,.1);this.hlasy.clear()}}
