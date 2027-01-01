import * as T from 'three'
import {V,clamp} from './kit.js'
import {VAL} from './valy.js'
import {teren} from './teren.js'
import {run} from './runway.js'
// Pohled z vyhlídky: kamera stojí ve výšce očí na skutečném místě a otáčí se za letadlem jako fotograf s dlouhým sklem. Táhnutím se rozhlédneš, štípnutím přiblížíš.
const oko=(v,x,z,h)=>{const[u,w]=v.sv(x,z);return[u,h,w]},K=VAL.K,H=VAL.H,P=[446,-1435.5]
export const VYHLIDKY=[
 // blizko: stanoviště u zábradlí, kdy se něco děje; zpet: o kousek zpátky, aby byla vidět plošina a lidé; cil: kam se dívat, když je klid
 {id:'K',n:'Val u Kněževsi',kr:'Kněževes',blizko:oko(K,.25,.66,K.y+1.66),zpet:oko(K,.25,-.72,K.y+1.72),cil:run(0,640),t:'Hliněný val z ledna 2019, vysoký čtyři a půl metru. Dráha 24 je odsud 207 metrů a letadla dosedají skoro naproti.'},
 {id:'H',n:'Val u křížení drah',kr:'Křížení drah',blizko:oko(H,.4,.62,H.y+1.66),zpet:oko(H,.4,-.74,H.y+1.72),cil:[-720,600],t:'Stojí tu od roku 2012 a je z něj vidět na obě dráhy. Podle plánu letiště má na jaře 2027 zmizet, povede tudy nový plot.'},
 {id:'P',n:'Louka u prahu 24',kr:'Práh 24',blizko:[P[0],teren(...P)+1.7,P[1]],zpet:[P[0]+1.6,teren(P[0]+1.6,P[1]-.9)+1.72,P[1]-.9],cil:[300,-1560],t:'Neoficiální místo fotografů za plotem. Přistávající letadla tudy proletí bokem, zhruba třicet metrů nad zemí.'}]
const TAU=Math.PI*2,uhel=a=>((a+Math.PI)%TAU+TAU)%TAU-Math.PI
export function buildPozorovatel(w){
 const{C,orbit,planes}=w;let on=false,m=null,T0=0,yaw=0,pit=0,fv=40,zoom=1,cil=null,ruc=0,ceka=null,klid=0,pos=V(),od=0,drz=null,novy=0;const A=V(),B=V()
 const len=p=>p.userData.L||38
 // kdo stojí za pohled: dráha má přednost, pak blízké pojíždění
 function vyber(l){let b=null,bs=0;for(const{k,q}of l){const p=planes.get(k);if(!p?.visible)continue;const d=p.position.distanceTo(pos);let s=0
   switch(q.ph){case'finale':/* dál než čtyři kilometry je letadlo jen tečka, do té doby se dívá na letiště a popisek ohlásí, kdo letí */s=d<4200?104-q.tt*.42:0;break;case'start':s=d<4200?q.s>4?99-Math.max(0,d-2500)/40:70:0;break;case'stoupa':s=d<4200&&p.position.y<900?92-d/70:0;break;case'dojezd':s=d<1900?88-d/45:0;break;case'ceka':s=d<1500?56-d/60:0;break;case'jede':case'couva':s=d<1300?52-d/40:0}
   if(k===drz)s=Math.max(s,120)*(d<6000?1:0);if(k===cil)s+=s>0?9:0;if(s>bs){bs=s;b=k}}return b}
 function skok(id){m=VYHLIDKY.find(v=>v.id===id)||VYHLIDKY[0];cil=null;drz=null;zoom=1;ruc=0;klid=0;od=T0;pos.set(...m.zpet);const a=Math.atan2(m.cil[0]-pos.x,m.cil[1]-pos.z);yaw=a;pit=-.02;fv=w.base();w.zmena(m)}
 const api={get on(){return on},get misto(){return m},get cil(){return cil},get ruc(){return ruc>T0},
  async zacni(id){if(!on){on=true;T0=0;document.body.classList.add('vyhlidka')}ceka={id,at:T0+(w.still?0:.32)};w.fade(true)},
  konec(){if(!on)return;on=false;ceka=null;w.fade(false);document.body.classList.remove('vyhlidka');const d=V(Math.sin(yaw)*Math.cos(pit),Math.sin(pit),Math.cos(yaw)*Math.cos(pit));orbit.target.copy(C.position).addScaledVector(d,70);w.zmena(null)},
  // tažení: o kolik obrazu se prst posunul
  tah(dx,dy,H_){if(!on||!m)return;const k=C.fov*Math.PI/180/H_;yaw=uhel(yaw+dx*k);pit=clamp(pit+dy*k,-1.1,1.35);ruc=T0+6},
  lupa(f){if(!on)return;zoom=clamp(zoom*f,.45,4.5)},lupa0(){zoom=zoom>1.3?1:2.2},
  sleduj(k){if(!on)return;drz=k||null;if(k)cil=k;ruc=0},
  step(dt){if(!on)return false;T0+=dt;const l=w.kdo(dt);if(ceka&&T0>=ceka.at){const i=ceka.id;ceka=null;skok(i);w.fade(false)}if(!m)return true;
   if((novy-=dt)<0){novy=.35;const n=vyber(l);if(n!==cil){cil=n;zoom=1}}
   const p=cil&&planes.get(cil),q=cil&&l.find(x=>x.k===cil)?.q;let Y=yaw,S=pit,F=w.base();
   klid=p?.visible?Math.max(0,klid-dt*1.1):Math.min(1,klid+dt*.5);if(T0-od<1.6)klid=1;const e=klid*klid*(3-2*klid);C.position.set(...m.blizko).lerp(A.set(...m.zpet),e)
   if(p?.visible){const L=len(p),d=p.position.distanceTo(C.position);B.copy(p.position);B.y+=(p.userData.tpl?.HH||11)*.34;if(q){B.x+=q.vx*.12;B.z+=q.vz*.12}B.sub(C.position);Y=Math.atan2(B.x,B.z);S=Math.atan2(B.y,Math.hypot(B.x,B.z));const s=C.aspect<1?1.55:2.15;const v0=L*s/C.aspect,hv=Math.max(v0,Math.min(1.5*p.position.y,v0*1.5));F=clamp(2*Math.atan(hv/2/Math.max(d,1))*57.3,C.aspect<1?4.6:3.4,w.base()*1.15);/* letadlo sedí kousek nad středem: dole je popisek a v malé výšce se do záběru vejde i horizont */S-=fv*Math.PI/180*(C.aspect<1?.10:.06)}
   else{Y=Math.atan2(m.cil[0]-C.position.x,m.cil[1]-C.position.z)+Math.sin((T0-od)*.10)*.30;S=C.aspect<1?-.13:-.085;F=w.base()*(C.aspect<1?1.1:1.3)}
   F=clamp(F/zoom,2.6,62);const r=ruc>T0;if(!r){const k=1-Math.exp(-dt*(p?.visible?6.5:1.5));yaw=uhel(yaw+uhel(Y-yaw)*(w.still?1:k));pit+=(S-pit)*(w.still?1:k)}fv+=(F-fv)*(w.still?1:1-Math.exp(-dt*(r?5:1.9)))
   // ruka fotografa: nepatrný pohyb úměrný záběru
   const h=w.still?0:fv*.00016,a=yaw+h*(Math.sin(T0*1.7)+.6*Math.sin(T0*2.9+1)),b=pit+h*(Math.sin(T0*1.3+2)+.5*Math.sin(T0*3.1));orbit.target.set(Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)).multiplyScalar(p?.visible?Math.min(900,p.position.distanceTo(C.position)):60).add(C.position);w.fov(fv);C.lookAt(orbit.target)
   if((api.t=(api.t||0)+dt)>.3){api.t=0;w.stav({m,k:cil,ph:q?.ph==='jede'&&q.rw&&!q.arr&&q.s>3?'start':q?.ph,tt:q?.tt,d:p?.visible?p.position.distanceTo(C.position):0,y:p?.position.y||0,s:q?.s||0,ruc:r,dalsi:l.filter(x=>x.k!==cil&&x.q.ph==='finale').sort((a,b)=>a.q.tt-b.q.tt)[0]})}
   return true}}
 return api}
