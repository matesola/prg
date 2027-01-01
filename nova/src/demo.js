import * as T from 'three'
import {V,ease,clamp} from './kit.js'
import {STANDS} from './pier.js'
import {DSTANDS,DNOSE} from './terminal.js'
import {T1STANDS} from './t1.js'
import {MISTO,STANI_T} from './odmraz.js'
// Ukázka: sedmiminutová smyčka, kterou jsme zrežírovali. Není to živý provoz a stránka to tak i říká.
export const LOOP=420,NOSE=-43.7
const path=p=>{const c=new T.CatmullRomCurve3(p.map(q=>V(q[0],0,q[1])),false,'centripetal');c.arcLengthDivisions=400;return{c,L:c.getLength()}}
// Pojíždění jde po skutečných osách pojezdových drah z geo.json, nikdy přes trávu (kontrola: node nova/tools/po-betonu.mjs).
// Ven: J BLUE od stání, spojkou na prostřední pruh J, po něm k odmrazovacímu místu a obloukem na G až ke křižovatce s B, kde začíná cesta na start.
// Dovnitř: od vyčkávacího místa na J u dráhy 06/24 po J a stejnou spojkou zpátky na J BLUE.
const zJ=x=>-119.8-(x+18.7)*.0144,poJ=(a,b)=>{const n=Math.max(1,Math.round(Math.abs(b-a)/45)),o=[];for(let i=1;i<n;i++){const x=a+(b-a)*i/n;o.push([x,zJ(x)])}return o}
const SPOJKA=[[-18.7,-119.8],[-29,-122.3],[-36.9,-126.6],[-44.5,-132.5],[-53,-135.6],[-62,-135.7],[-83.9,-132.9]]
export const VEN=[...SPOJKA,[-125,-133.1],[-165.7,-133.3],[-177.4,-136.1],[-188.1,-144.5],[-193.2,-151.9],[-196.6,-164],[-196.7,-209],[-196.8,-254],[-196.9,-300],[-197,-345]]
export const DOVNITR=[[-494.3,-73.4],[-450.9,-100.3],[-407.5,-127.2],[-387.6,-133.7],[-347.7,-133.6],[-307.9,-133.5],[-268,-133.4],[-228.1,-133.3],[-180,-133.2],[-132,-133],...SPOJKA.slice().reverse()]
export const trasy=(u,w)=>({ven:[[u+32,-121],[u+10,zJ(u+10)],...poJ(u+10,-18.7),...VEN],dovnitr:[...DOVNITR,...poJ(-18.7,u-30),[u-30,zJ(u-30)],[u-12,-118.5],[u-2.4,-108],[u,-94],[u,w-8],[u,w]]})
const trap=(k,r=.18)=>{k=clamp(k);const v=1/(1-r);return k<r?.5*v*k*k/r:k<1-r?.5*v*r+v*(k-r):1-.5*v*(1-k)*(1-k)/r}
export const CAST=[
 {id:'HB-JCJ',type:'BCS3',air:'SWR',stand:18,flight:'SWR1KA',note:'Curych',seed:2},
 {id:'EZY',type:'A319',air:'EZY',stand:17,flight:'easyJet',note:'',seed:3},
 {id:'BTI',type:'BCS3',air:'BTI',stand:19,flight:'airBaltic',note:'',seed:4,out:[150,206,216,281],in:[352,412]},
 {id:'KLM',type:'B738',air:'KLM',stand:20,flight:'KLM',note:'',seed:5,out:[62,116,126,196],in:[283,342],odmraz:true}]
// prst D: stojící letadla dopravců, kteří v Praze létají v Schengenu, tedy z Terminálu 2
export const CASTD=[{id:'LOT',type:'E190',air:'LOT',stand:26,flight:'LOT',seed:2},{id:'DLH',type:'A320',air:'DLH',stand:28,flight:'Lufthansa',seed:3},{id:'TAP',type:'A319',air:'TAP',stand:29,flight:'TAP',seed:4},{id:'TRA',type:'B738',air:'TRA',stand:30,flight:'Transavia',seed:5}]
// Terminál 1: dopravci, kteří létají mimo Schengen
export const CASTT=[{id:'BAW',type:'A320',air:'BAW',stand:'9',flight:'British Airways',seed:2,t1:1},{id:'THY',type:'B738',air:'THY',stand:'10',flight:'Turkish Airlines',seed:3,t1:1},{id:'EIN',type:'A320',air:'EIN',stand:'12',flight:'Aer Lingus',seed:4,t1:1},{id:'UAE',type:'B77W',air:'UAE',stand:'16',flight:'Emirates',seed:5,t1:1},{id:'EXS',type:'B738',air:'EXS',stand:'6',flight:'Jet2',seed:6,t1:1},{id:'EZG',type:'A319',air:'EZY',stand:'4',flight:'easyJet',seed:7,t1:1}]
export function ready(c,L){if(c.t1){const q=T1STANDS[c.stand];c.home=[q.x-q.dx*L/2,q.z-q.dz*L/2];c.dx=q.dx;c.dz=q.dz;return}if(c.stand>25){c.home=[DSTANDS[c.stand],DNOSE+L/2];c.dz=-1;return}const u=STANDS[c.stand],w=NOSE-L/2;c.home=[u,w];if(!c.out)return;c.pPush=path([[u,w],[u,w-14],[u+.6,-98],[u+7,-113],[u+20,-120.5],[u+32,-121]]);const tr=trasy(u,w);c.pTaxi=path(tr.ven);for(let k=0;k<1&&!c.kOdm;k+=.002)if(c.pTaxi.c.getPointAt(k).x<MISTO)c.kOdm=k;c.pIn=path(tr.dovnitr)}
const on=(p,k)=>{const q=clamp(k,0,1),a=p.c.getPointAt(q),t=p.c.getTangentAt(q);return[a.x,a.z,t.x,t.z]}
// stav letadla v čase smyčky: poloha, směr nosu, most, technika, světla
// v mrazu nebo za sněžení se letadlo cestou ke dráze zastaví na odmrazení: [začátek rolování, zastavení, rozjezd, konec]
export const odmCas=c=>{const d=c.out[2];return[d,d+30,d+30+STANI_T,d+30+STANI_T+48]}
export function pose(c,t,mraz){
 const s={x:c.home[0],z:c.home[1],dx:c.dx||0,dz:c.dz||1,shown:true,dock:true,gear:true,beacon:false,push:null,v:0};if(!c.out)return s
 let [a,b,d,e]=c.out,[f,g]=c.in;const od=mraz&&c.odmraz?odmCas(c):null;if(od)e=od[3];if(t<a-22)return s;if(t<a){s.dock=false;s.gear=t<a-14;s.beacon=t>a-10;return s}
 if(t<b){const [x,z,dx,dz]=on(c.pPush,trap((t-a)/(b-a)));return{...s,x,z,dx:-dx,dz:-dz,dock:false,gear:false,beacon:true,push:1,v:-1.2}}
 if(t<d){const [x,z,dx,dz]=on(c.pTaxi,0);return{...s,x,z,dx,dz,dock:false,gear:false,beacon:true,push:t<d-5?1:0}}
 if(od&&t>=d&&t<e){const st=t>=od[1]&&t<od[2],k=t<od[1]?c.kOdm*trap((t-d)/30,.3):st?c.kOdm:c.kOdm+(1-c.kOdm)*trap((t-od[2])/48,.14),[x,z,dx,dz]=on(c.pTaxi,k);return{...s,x,z,dx,dz,dock:false,gear:false,beacon:true,lamp:!st,odmraz:st,v:st?0:8}}
 if(t<e){const [x,z,dx,dz]=on(c.pTaxi,trap((t-d)/(e-d),.12));return{...s,x,z,dx,dz,dock:false,gear:false,beacon:true,lamp:true,v:8}}
 if(t<f)return{...s,shown:false,dock:false,gear:false}
 if(t<g){const k=(t-f)/(g-f),[x,z,dx,dz]=on(c.pIn,1-Math.pow(1-clamp(k),1.55));return{...s,x,z,dx,dz,dock:false,gear:false,beacon:true,lamp:k<.8,v:8*(1-k)}}
 s.beacon=t<g+3;s.dock=t>g+4;s.gear=t>g+7;return s
}

// příďový podvozek při vytlačování: kde je a kam míří tahač, který ho drží; ry je směr od letadla
const pnos=(c,k,r)=>{const[x,z,dx,dz]=on(c.pPush,k);return[x-dx*r,z-dz*r]}
export function vlecna(c,t,r){const T=c.out[1]-c.out[0],k=trap(t/T),a=pnos(c,Math.max(0,k-.004),r),b=pnos(c,Math.min(1,k+.004),r),n=pnos(c,k,r);return[n[0],n[1],Math.atan2(a[0]-b[0],a[1]-b[1])]}
