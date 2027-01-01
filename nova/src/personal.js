import {teren} from './teren.js'
import * as T from 'three'
import {Color} from 'three'
import {VAL} from './valy.js'
import {V,clamp} from './kit.js'
import {svet,STANI} from './obsluha.js'
import {CESTUJICI} from './lide.js'
import {DECK} from './terminal.js'
// Kdo je kde a co zrovna dělá. Každý člověk má rozvrh v čase obsluhy svého stání, takže je s vozy vždy ve stejném okamžiku.
// Lidi nikdo nevysílá: je to naše režie podle běžných postupů, stejná v ukázce i naživo.
const KROK={chuze:1.47,chuze2:.99,svizne:2.09,skufrem:.82},TAU=Math.PI*2,o2=[0,0],mod=(a,b)=>((a%b)+b)%b
const los=s=>{let a=Math.imul(s+11,2654435761)>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const KUFRY=['#1b1d22','#2b3040','#7a2f3b','#223a5e','#8a8f94','#2f6b3c','#b9862f','#5b2b6d','#c9ccc8','#a8431f'].map(h=>new Color(h))
// rozvrh: [kdy tam má být, a, b, kam se dívá [da,db], klip, průchozí body]; do dalšího bodu vyjde právě včas
class Role{
 constructor(c,S,plan,o={}){this.c=c;this.S=S;this.p=plan;this.o=o;this.d=plan.map((q,i)=>{if(!i)return 0;const l=[plan[i-1],...(q[5]||[]).map(v=>[0,...v]),q];let L=0;for(let j=1;j<l.length;j++)L+=Math.hypot(l[j][1]-l[j-1][1],l[j][2]-l[j-1][2]);return L})}
 smer(da,db){const f=this.S.f;return Math.atan2(-f[0]*db-f[1]*da,-f[1]*db+f[0]*da)}
 krok(t){const p=this.p,c=this.c,o=this.o;if(t<p[0][0]||o.do!=null&&t>o.do){c.ukaz(false);return}let i=p.length-1;while(i>0&&t<p[i][0])i--;const q=p[i],n=p[i+1];let ry;
  if(n){const L=this.d[i+1],T=n[0]-q[0],v=Math.max(o.v||1.42,L/Math.max(.5,T)),s=L-(n[0]-t)*v;if(L>.3&&s>0){const l=[q,...(n[5]||[]).map(w=>[0,...w]),n];let z=s,j=1;for(;j<l.length-1;j++){const d=Math.hypot(l[j][1]-l[j-1][1],l[j][2]-l[j-1][2]);if(z<=d)break;z-=d}const a=l[j-1],b=l[j],d=Math.hypot(b[1]-a[1],b[2]-a[2])||1,k=clamp(z/d);const[x,y]=svet(this.S,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k);ry=this.smer(b[1]-a[1],b[2]-a[2]);const kl=v>1.85?'svizne':'chuze';this.otoc(ry,t);c.poloz(x,y,this.ry,o.y||0).ukaz(true).hraj(kl,s/KROK[kl]+c.fz);this.jde=true;return}}
  const[x,z]=svet(this.S,q[1],q[2]);const tq=q[6]?q[6](t):q[3];ry=this.smer(tq[0],tq[1]);this.otoc(ry,t);const K=typeof q[4]==='function'?q[4](t,t-q[0]):q[4];this.jde=false;c.poloz(x,z,this.ry,o.y||0).ukaz(true);if(Array.isArray(K))c.hraj(K[0],K[1]);else c.hraj(K||'stoj',K==='ohne'||K==='stop'?t-q[0]:t+c.fz*9)}
 // tělo se do nového směru natočí za půl vteřiny
 otoc(ry,t){const dt=t-(this.t??-1e9);this.t=t;if(this.ry==null||dt<0||dt>1){this.ry=ry;return}let d=mod(ry-this.ry+Math.PI,TAU)-Math.PI;this.ry+=clamp(d,-5.5*dt,5.5*dt)}
}
// parta u jednoho stání
class Parta{
 constructor(D,ob,s,n,seed){this.D=D;this.ob=ob;this.r=[];const S=ob.S,m=ob.m,{L,SP}=ob.r,r=los(seed),cl=(o,...v)=>{const c=D.novy(o,{r});for(const g of v)c.dej(...[].concat(g));this.lidi.push(c);return c};this.lidi=[];const cyk=ob.r.cyklus,trv=ob.r.trvale,K=ob.kufry,P=this.P=ob.perioda||420
  const role=(c,plan,o={})=>{const q=new Role(c,S,plan,o);q.cyk=o.cyk;this.r.push(q);return q},kl=SP/2,tyc=c=>{const v=c.dej('tycka');const w=c.dej('tycka');w.l=1;return c}
  this.role=role;this.cl=cl;this.siroky=SP>45
  // ---- navigátor: vede letadlo na stání, zkříží tyčky, ukáže špalky; jen u letadla, které právě přijíždí
  if(!trv){const c=tyc(cl('vesta','sluch')),b=-Math.min(8.6,-S.hl-1.8>9?8.6:7),z=ob.r.ziv?-22:0;/* živá obsluha počítá čas od 22 vteřin po zastavení */role(c,[[z-46,-1.2,b,[0,1],'stoj'],[z-30,-1.2,b,[0,1],'vpred'],[z-4.2,-1.2,b,[0,1],'stop'],[8+z*.6,-1.2,b,[0,1],'spalky'],[17,-3.4,b+1.5,[1,2],'ceka'],[60,-4.4,-4.6,[1,1],'ceka2']],{do:P-10});this.navig=c}
  // ---- handler: špalky k příďovému kolu a potom kužely kolem letadla
  if(!trv){const c=cl('tricko','sluch'),body=[[6,.95,m.pn,[-1,0],'ohne'],[16,-1.5,-1.2,[1,0],'ohne'],[28,-7.2,L*.33-.6,[0,1],'ohne'],[42,-kl+.3,L*.56-.9,[0,1],'ohne'],[62,-.7,L+1.6,[1,0],'ohne',[[-6,L*.8]]]];role(c,[[-46,3.6,-5.4,[-.4,1],'stoj'],...body,[108,-6.8,L*.62,[1,-.4],'stoj',[[-6,L*.86]]],[130,-4.9,-2.6,[1,1],'ceka',[[-7.6,L*.2]]]],{do:P-10});ob.kuzOd=[62+30,42+2.6,62+2.6,28+22,28+2.6,16+2.6]}
  // ---- vedoucí odbavení s telefonem u přídě, obchází letadlo
  {const c=cl('zena');c.dej('mobil');role(c,[[trv?-1:2,2.4,-4.2,[-1,1],'telefon'],[70,2.6,m.pn+1.2,[-1,.6],'stoj'],[92,5.0,m.pn+5,[-1,.5],'ceka2'],[120,2.8,2.4,[-1,0],'telefon'],[210,2.2,-3.0,[-1,1],'ceka2'],[330,2.4,-4.2,[-1,1],'telefon']],{cyk:1})}
  // ---- bagážníci: dva v řetězu mezi klecí a pásem (co jeden pustí, druhý v tu chvíli bere), třetí obsluhuje pás
  if(K){const zp=6.15+(K.pv.D.pas?.zz||0),od=Math.min(...K.okna.map(o=>o[0])),klid=[8.6,m.kd-3.6];
   const prace=(f)=>(t)=>{const o=K.okna.find(o=>t>o[0]-1&&t<o[1]);if(!o)return'stoj';let k=mod((t-o[0]+f)/5,1);return['kufr',(o[2]?k:1-k)*5]};this.prace=prace
   const okna=K.okna,sch=(a,b,f,cek)=>{const l=[[cyk?22:okna[0][0]-26,cek[0],cek[1],[-1,.3],'stoj']];for(const o of okna){l.push([o[0]+1,a,b,[-.6,.8],prace(f),[[10.4,m.kd-1.4]]]);l.push([o[1]+9,cek[0],cek[1],[-1,.4],'ceka',[[10.4,m.kd-1.4]]])}return l}
   for(const[a,b,f,cek,os]of[[9.25,m.kd+.8,0,[klid[0],klid[1]],'vesta'],[10.15,m.kd+1.7,2.5,[klid[0]+1.3,klid[1]-.5],'bunda']]){const c=cl(os,'sluch'),v=c.dej('kufr',KUFRY[(r()*KUFRY.length)|0]);v.on=false;const q=role(c,sch(a,b,f,cek),{cyk:1});q.kuf=v;q.f=f;q.okna=okna}
   {const c=cl('tricko','sluch');role(c,[[cyk?24:-4,8.9,m.kd-2.5,[-1,.6],'stoj'],[Math.max(30,od-3),7.0,m.kd-1.58,[0,1],'pult'],[(okna.at(-1)[1])+4,9.0,m.kd-3,[-1,.5],'ceka2']],{cyk:1})}}
  // ---- tankista u hadice
  const cis=ob.akce.find(a=>a.voz[0].typ==='cisterna');if(cis){const k=cis.k.find(k=>k.T===118);const c=cl('bunda','sluch');this.r.push(Object.assign(new Role(c,S,[[k.a+4,9.0,m.kr-3.6,[-1,0],'stoj'],[k.a+9,7.9,m.kr+.5,[-1,0],'pult'],[k.a+60,8.4,m.kr-.6,[0,-1],'ceka'],[k.a+88,7.9,m.kr+.5,[-1,0],'pult'],[k.b-7,9.0,m.kr-3.6,[1,0],'stoj']],{do:k.b-1}),{ak:cis}))}
 }
 vytlac(q){if(this.tl)return;const{r}=this.ob,S=this.ob.S,L=r.L,kl=r.SP/2,D=this.D,z=los(77+this.r.length),mk=(...v)=>{const c=D.novy('vesta',{r:z});for(const g of v)c.dej(g);this.lidi.push(c);return c};const a=mk('sluch'),b=mk('sluch'),c=mk('sluch');b.dej('tycka');b.dej('tycka').l=1;c.dej('tycka');c.dej('tycka').l=1
  this.tl={a,krid:[new Role(b,S,[[-70,-kl+2,-4,[1,1],'stoj'],[-24,-kl-2.4,L*.62,[1,.3],'kridlo'],[14,-kl-2.4,L*.62-9,[1,0],'stoj'],[34,-6,-6.4,[1,1],'stoj']],{do:q.T+12}),new Role(c,S,[[-70,kl-4,-4.4,[-1,1],'stoj'],[-24,kl+2.4,L*.62,[-1,.3],'kridlo'],[14,kl+2.4,L*.62-9,[-1,0],'stoj'],[34,7.4,-6.4,[-1,1],'stoj']],{do:q.T+12})],pred:new Role(a,S,[[-70,-3.4,-3.2,[1,1],'ceka2'],[-12,-3.0,this.ob.m.pn-.4,[1,.2],'pult']],{})}}
 krok(tau,s){const P=this.P,cyk=this.ob.r.cyklus,trv=this.ob.r.trvale;
  for(const q of this.r){let t=tau;if(q.ak)t=this.ob.cas(q.ak,tau);else if(cyk&&q.cyk&&tau>=0){const k=Math.floor(tau/P);t=tau-k*P;/* v dalších kolech už nikdo nepřichází znovu, jen pokračuje */if((k>0||trv)&&t<q.p[0][0])t=q.p.at(-1)[0]+60}else if(cyk&&tau>P-10&&!q.cyk&&q.o.do){t=1e9}q.krok(t);
   if(q.kuf){const o=q.okna.find(o=>t>o[0]-1&&t<o[1]);let on=false;if(o&&!q.jde){const k0=mod((t-o[0]+q.f)/5,1),k=o[2]?k0:1-k0;on=k>.12&&k<.60;if(!on)q.kuf.bar=1;else if(q.kuf.bar){q.kuf.bar=0;const h=KUFRY[Math.abs(Math.floor((t+q.f)/5)*7)%KUFRY.length],a=this.D.tOs.image.data;a.set([h.r,h.g,h.b],q.kuf.i*16+4)}}q.kuf.on=on}}
  if(s.tlak){this.vytlac(s.tlak);const t=s.tlak.t,l=this.tl;for(const k of l.krid)k.krok(t);
   if(t<0)l.pred.krok(t);else{const T=s.tlak.T,q=s.tlak.poloha(Math.min(t,T)),q1=s.tlak.poloha(Math.min(t,T)+.4),x=q[0]-Math.cos(q[2])*3.1,z=q[1]+Math.sin(q[2])*3.1,v=Math.hypot(q1[0]-q[0],q1[1]-q[1])/.4;
    if(t<T+4){l.s=(l.s||0)+(l.x==null?0:Math.min(.5,Math.hypot(x-l.x,z-l.z)));l.x=x;l.z=z;l.a.poloz(x,z,v>.25?q[2]+Math.PI:q[2]+Math.PI*.5).ukaz(true).hraj(v>.25?'chuze2':'pult',v>.25?l.s/KROK.chuze2:t)}
    else{/* konec: odstoupí stranou a zvednutou tyčkou dá volno */const d=Math.min(1,(t-T-4)/6)*9;const X=x-Math.cos(q[2])*d,Z=z+Math.sin(q[2])*d;l.a.poloz(X,Z,d<9?q[2]-Math.PI/2:q[2]+Math.PI/2).ukaz(t<T+45).hraj(d<9?'chuze':'kridlo',d<9?d/KROK.chuze:t)}}}
  else if(this.tl){for(const k of this.tl.krid)k.c.ukaz(false);this.tl.a.ukaz(false)}}
 skryj(){for(const c of this.lidi)c.ukaz(false)}
 pryc(){this.skryj();for(const c of this.lidi)this.D.zrus(c)}
}
// výstup a nástup v čase obsluhy; druhá dvojice platí pro krátké odbavení v ukázce
const OKNA=[[24,112,1],[176,372,0]],KRATCE=[[20,58,1],[62,108,0]]
// cestující na cestě mostem: zástup, kde každý vyjde ve svůj čas
class Most{
 constructor(D,b,i){this.D=D;this.b=b;this.i=i;this.l=[]}
 cesta(){const b=this.b,q=(x,y,z)=>{const v=V(x,y,z);return b.frame?b.frame.localToWorld(v):v},C=b.C.getWorldPosition(V()),P=[];if(b.f>0&&!b.frame)P.push(q(b.u,4.75,-12.4),q(b.u,4.55,-25.4));P.push(q(b.u,b.y+.1,b.z));P.push(V(C.x,C.y+.1,C.z));const d=b.frame?b.frame.localToWorld(b.door.clone()):b.door.clone(),n=d.clone().sub(C).setY(0).normalize();d.addScaledVector(n,1.1);d.y=C.y+.1;P.push(d);let L=[0];for(let j=1;j<P.length;j++)L.push(L[j-1]+P[j].distanceTo(P[j-1]));return{P,L,T:L.at(-1)}}
 // ven: vystupují; okna v čase obsluhy
 krok(tau,on,okna){const b=this.b;let n=0;if(on&&b.k>.985&&b.door){if(this.kl!==b.door.x+b.door.z){this.kl=b.door.x+b.door.z;this.c=this.cesta()}const{P,L,T}=this.c,v=1.12,roz=2.15;for(const[a,z,ven]of okna){const i0=Math.max(0,Math.ceil((tau-a-T/v-3)/roz)),i1=Math.min((z-a)/roz,(tau-a)/roz);for(let i=i0;i<=i1;i++){const h=Math.abs(Math.sin((i+1)*127.1+this.i*311.7)*43758.5)%1,h2=(h*37.7)%1;if(!ven&&h<.22&&i%7>4)continue;const s=(tau-a-(i+h*.8)*roz)*v*(.94+.12*h2);if(s<0||s>T)continue;const w=ven?T-s:s;let j=1;while(j<P.length-1&&w>L[j])j++;const k=(w-L[j-1])/(L[j]-L[j-1]||1),A=P[j-1],B=P[j],dx=B.x-A.x,dz=B.z-A.z,l=Math.hypot(dx,dz)||1,bok=(h-.5)*1.1*(j===P.length-1?1-k*.8:1);const c=this.clovek(n++,i*3+(ven?0:101));const x=A.x+dx*k-dz/l*bok,y=A.y+(B.y-A.y)*k,zz=A.z+dz*k+dx/l*bok;c.poloz(x,zz,Math.atan2(dx,dz)+(ven?Math.PI:0),y).ukaz(true).hraj(c.kl,s/KROK[c.kl])}}}
  for(let i=n;i<this.l.length;i++)this.l[i].ukaz(false);this.n=n}
 clovek(n,id){let c=this.l.find(q=>q.id===id&&q.uz!==this.tik);if(!c){c=this.l.find(q=>!q.on);if(!c){if(this.l.length>15||this.D.plno()&&this.l.length)return this.l[n%this.l.length];c=this.D.cestujici(this.l.length+this.i*5);this.l.push(c)}c.id=id}return c}
}
export class Personal{
 constructor(D,bridges){this.D=D;this.pa=new Map();this.mosty=bridges.list.filter(b=>b.s).map((b,i)=>new Most(D,b,i));this.B=bridges;this.pred=this.predhalim();this.div=this.divaci();this.ridici=[]}
 // za volant se sadí jen řidiči nejbližších vozů
 rid(t,P,C,k){const l=[];for(const v of P.vozy){const r=v.D.ridic;if(!r||!v.on)continue;const d=Math.hypot(v.x-C.x,v.y+1.5-C.y,v.z-C.z);if(1.8*k/d>15)l.push([d,v])}l.sort((a,b)=>a[0]-b[0]);const chci=l.slice(0,14).map(q=>q[1]);for(const c of this.ridici)if(c.voz&&!chci.includes(c.voz)){c.voz=null;c.ukaz(false)}
  for(const v of chci){let c=this.ridici.find(c=>c.voz===v);if(!c){c=this.ridici.find(c=>!c.voz);if(!c){const i=this.ridici.length;c=this.D.novy(['bunda','vesta','tricko','bunda'][i%4],{r:los(900+i)});this.ridici.push(c)}c.voz=v}const[x,y,z]=v.D.ridic,cs=Math.cos(v.ry),sn=Math.sin(v.ry);c.vys=.94;c.poloz(v.x+cs*x+sn*(z-.08),v.z-sn*x+cs*(z-.08),v.ry,v.y+y-.40).ukaz(true).hraj('sedi',t+c.fz*7)}}
 // před terminály: odlety Terminálu 2 na estakádě a zastávka trolejbusu u Terminálu 1
 predhalim(){const r=los(4242),l=[],D=this.D;
  for(let i=0;i<13;i++){const c=D.cestujici(200+i),u=332+i*11.2+r()*4;const ceka=i%3!==1;l.push({c,ceka,x:u,z:ceka?-65.4-r()*2.4:-62.4-(i%2)*1.1,ry:r()*TAU,y:DECK+.09+teren(u,-65),v:.9+r()*.4,d:22+r()*20,f:r()*99,k:['ceka','ceka2','telefon','stoj'][r()*4|0]})}
  for(let i=0;i<9;i++){const c=D.cestujici(300+i);l.push({c,ceka:i<7,x:334.7+r()*1.6,z:-291+i*2.1+r(),ry:Math.PI/2+(r()-.5)*1.6,y:.13+teren(335.5,-291+i*2.1),v:1.1,d:34,f:r()*99,k:['ceka','ceka2','telefon','stoj'][r()*4|0],osa:1})}return l}
 // fanoušci letadel na obou valech a u plotu: stojí u zábradlí a natáčejí se za letadlem, které je zrovna na dráze. V dlouhém skle by soused zakryl celý záběr, tak v něm není.
 divaci(){const D=this.D,l=[],r=los(777),K=VAL.K,H=VAL.H;[[K,-3.25,.42,0],[K,-2.15,.50,1],[K,-1.35,.36,1],[K,1.75,.46,0],[K,3.0,.44,2],[H,-3.9,.30,0],[H,-1.55,.40,1],[H,2.35,.36,0],[H,3.35,.42,2],[null,443.1,-1434.2,0],[null,442.0,-1435.5,2]].forEach(([v,x,z,n],i)=>{const c=D.novy(CESTUJICI[[0,5,2,7,3,3,4,6,0,2,6][i]],{r});if(i%3===0)c.dej('batoh');if(i%2)c.dej('kulich',new T.Color().setHSL(r(),.35,.22));const[u,w]=v?v.sv(x,z):[x,z],ry=v?Math.atan2(v.n[0],v.n[1]):-.75;l.push({c,x:u,z:w,y:v?v.y:teren(u,w),ry,smer:ry,n,f:r()*60,k:['ceka','stoj','ceka2','telefon'][i%4],r:.9+r()*.8})});return l}
 // naživo jde technik se sluchátky vedle příďového kola, dokud tahač tlačí
 zivytlak(dt,tl,videt){const M=this.zt||(this.zt=new Map());for(const[k,c]of M)if(!tl.some(q=>q.klic===k)){this.D.zrus(c);M.delete(k)}for(const q of tl){let c=M.get(q.klic);if(!c){if(this.D.plno())continue;c=this.D.novy('vesta',{r:los(q.klic.length*77+5)});c.dej('sluch');c.s=0;c.vv=0;M.set(q.klic,c)}const x=q.x-Math.cos(q.ry)*3.1,z=q.z+Math.sin(q.ry)*3.1;if(!videt(x,z)){c.ukaz(false);continue}if(c.on&&dt>0){const d=Math.min(.6,Math.hypot(x-c.x,z-c.z));c.s+=d;c.vv+=(d/dt-c.vv)*Math.min(1,dt*3)}c.poloz(x,z,c.vv>.3?q.ry+Math.PI:q.ry+Math.PI/2).ukaz(true).hraj(c.vv>.3?'chuze2':'pult',c.vv>.3?c.s/KROK.chuze2:c.s+performance.now()/1000)}}
 step(dt,t,provoz,stani,C,fov,H,tlaky=[]){const D=this.D,k=H/(2*Math.tan(fov*Math.PI/360)),videt=(x,z)=>1.8*k/Math.max(1,Math.hypot(x-C.x,C.y,z-C.z))>8.5
  for(const[n,p]of this.pa){const o=provoz.st.get(n);if(o!==p.ob){p.pryc();this.pa.delete(n)}}
  for(const[n,ob]of provoz.st){const s=stani[n];if(!s||ob.S.jen)continue;const x=ob.S.N[0]-ob.S.f[0]*18,z=ob.S.N[1]-ob.S.f[1]*18;let p=this.pa.get(n);if(!videt(x,z)){if(p?.on){p.skryj();p.on=false}continue}if(!p){if(D.plno()){/* místo uvolní parta, kterou zrovna nikdo nevidí */const z=[...this.pa].find(([,q])=>!q.on);if(!z)continue;z[1].pryc();this.pa.delete(z[0])}p=new Parta(D,ob,s,n,+n*31+7);this.pa.set(n,p)}p.on=true;p.krok(ob.tau,s)}
  for(const m of this.mosty){const s=stani[m.b.s],P=m.P||(m.P=m.b.root.getWorldPosition(V())),ob=provoz.st.get(String(m.b.s));let tau=s?s.tau:-1;if(s?.cyklus&&tau>=0)tau%=ob?.perioda||420;m.krok(tau,!!s&&videt(P.x,P.z),s?.cyklus?OKNA:KRATCE)}
  for(const q of this.pred){const c=q.c;if(!videt(q.x,q.z)){c.ukaz(false);continue}if(q.ceka){c.poloz(q.x,q.z,q.ry,q.y).ukaz(true).hraj(q.k,t+q.f);for(const v of c.veci)if(v.g==='kufrik')v.stoji=1}else{const T=q.d/q.v,h=mod(t+q.f,2*T),tam=h<T,s=(tam?h:2*T-h)*q.v-q.d/2,ry=(q.osa?0:Math.PI/2)+(tam?0:Math.PI);c.poloz(q.x+(q.osa?0:s),q.z+(q.osa?s:0),ry,q.y).ukaz(true).hraj(c.kl,h*q.v/KROK[c.kl])}}
  for(const q of this.div){const c=q.c;if(q.n>(this.tma?0:2)||!videt(q.x,q.z)||fov<18&&Math.hypot(q.x-C.x,q.z-C.z)<14){c.ukaz(false);continue}let a=q.smer;if(this.cil&&Math.hypot(this.cil.x-q.x,this.cil.z-q.z)<4200){const b=mod(Math.atan2(this.cil.x-q.x,this.cil.z-q.z)-q.smer+Math.PI,Math.PI*2)-Math.PI;a=q.smer+clamp(b,-1.75,1.75)}const d=a-q.ry,w=clamp(d*1.6,-q.r,q.r);if(Math.abs(d)>.05||Math.abs(q.w||0)>.02){q.w=w;q.ry+=w*Math.min(dt,.1)}c.poloz(q.x,q.z,q.ry,q.y).ukaz(true).hraj(this.cil&&q.k==='telefon'?'stoj':q.k,t+q.f)}
  this.zivytlak(dt,tlaky,videt);this.rid(t,provoz.P,C,k);D.step(dt,C,fov,H);this.hybe=D.blizko}
}
