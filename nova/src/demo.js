import * as T from 'three'
import {V,clamp,toScene} from './kit.js'
import {STANDS} from './pier.js'
import {DSTANDS,DNOSE} from './terminal.js'
import {T1STANDS} from './t1.js'
import {MISTO,STANI_T} from './odmraz.js'
import {run,off} from './runway.js'
// Ukázka: smyčka, kterou jsme zrežírovali. Není to živý provoz a stránka to tak i říká.
// Stání žije v kole po 420 s (obsluha, technika, lidé), letadla mají periodu tři kola: na stáních 19 a 20 se střídají po třech. Každé letadlo tak stihne celou cestu,
// od vytlačení přes vzlet až po přistání a návrat na stání, a na zemi se nikdy neobjeví ani nezmizí. Kontrola: node nova/tools/po-betonu.mjs
export const LOOP=420,KOLA=3,PERIODA=LOOP*KOLA,NOSE=-43.7
const path=p=>{const c=new T.CatmullRomCurve3(p.map(q=>V(q[0],0,q[1])),false,'centripetal');c.arcLengthDivisions=Math.max(400,p.length*40);return{c,L:c.getLength()}}
// Pojíždění jde po skutečných osách pojezdových drah z geo.json, nikdy přes trávu.
// Ven: J BLUE od stání, spojkou na prostřední pruh J, po něm k odmrazovacímu místu, obloukem na G, přes křižovatku s B na A a na práh dráhy 24.
// Dovnitř: po dojezdu z dráhy po D až k terminálu, obloukem na J a stejnou spojkou zpátky na J BLUE.
const zJ=x=>-119.8-(x+18.7)*.0144,poJ=(a,b)=>{const n=Math.max(1,Math.round(Math.abs(b-a)/45)),o=[];for(let i=1;i<n;i++){const x=a+(b-a)*i/n;o.push([x,zJ(x)])}return o}
const SPOJKA=[[-18.7,-119.8],[-29,-122.3],[-36.9,-126.6],[-44.5,-132.5],[-53,-135.6],[-62,-135.7],[-83.9,-132.9]]
const hust=p=>p.flatMap((q,i)=>{const r=p[i+1];if(!r)return[q];const n=Math.max(1,Math.round(Math.hypot(r[0]-q[0],r[1]-q[1])/55));return Array.from({length:n},(_,k)=>[q[0]+(r[0]-q[0])*k/n,q[1]+(r[1]-q[1])*k/n])})
const NA_G=[...SPOJKA,[-125,-133.1],[-165.7,-133.3],[-177.4,-136.1],[-188.1,-144.5],[-193.2,-151.9],[-196.6,-164],[-196.7,-209],[-196.8,-254],[-196.9,-300],[-197,-345]]
// z G na A a na dráhu: poloha podél a kolmo k dráze 24
const NA_DRAHU=[[919.7,-204.9],[904.3,-197.7],[889.7,-192.4],[875.4,-190.2],[760,-190],[630,-190],[500,-190],[368,-190],[237,-190],[154,-190],[72,-190],[44,-188],[19,-162],[9,-131],[12.5,-99.5],[31,-62],[59,-28],[87.5,-12],[131,-1],[190,.55],[230,.55]].map(q=>run(0,...q))
// z konce dojezdu po D k terminálu a na J
const PO_D=hust([[-919.4,1084.7],[-902.5,1082.7],[-883,1074],[-871.5,1066],[-768.4,960.3],[-756.2,944.5],[-560.2,609.8],[-526.9,552.5],[-517.4,539.9],[-385.2,404.1],[-371.7,388.6],[-361,369],[-351.7,345.5],[-348.3,322.4],[-347.5,246.4],[-349.1,67.2],[-349.3,-103.1],[-342.9,-118.5],[-332.6,-128.1],[-320.2,-133.1],[-298.6,-133.5],[-228.1,-133.5],[-165.7,-133.3],[-125,-133.1]])
let VYJEZD=null // dráha od místa dosednutí a výjezd D, doplní se z mapy
export function zMapy(geo){const D=geo.taxiway.filter(t=>t.ref==='D').map(t=>{const o=[];for(let i=0;i<t.p.length;i+=2)o.push(toScene(t.p[i],t.p[i+1]));return o}).find(o=>o.some(q=>Math.abs(off(0,...q)[1])<3)&&o.length>10);if(Math.abs(off(0,...D[0])[1])>Math.abs(off(0,...D.at(-1))[1]))D.reverse()
 const a0=off(0,...D[0])[0];VYJEZD=[...Array.from({length:Math.floor((a0-60-DOSED)/50)},(_,i)=>run(0,DOSED+i*50,.4)),...D]}
const DOSED=420 // m od prahu 24, kde letadla v ukázce dosedají
export const trasy=(u,w)=>({ven:[[u+32,-121],[u+10,zJ(u+10)],...poJ(u+10,-18.7),...NA_G,...NA_DRAHU],dovnitr:[...VYJEZD,...PO_D,...SPOJKA.slice().reverse(),...poJ(-18.7,u-30),[u-30,zJ(u-30)],[u-12,-118.5],[u-2.4,-108],[u,-94],[u,w-8],[u,w]]})
const trap=(k,r=.18)=>{k=clamp(k);const v=1/(1-r);return k<r?.5*v*k*k/r:k<1-r?.5*v*r+v*(k-r):1-.5*v*(1-k)*(1-k)/r}
// out: začátek a konec vytlačení, začátek pojíždění; in: zastavení na stání. Platí pro každé kolo stání, letadla se střídají podle poradi.
const S19={stand:19,out:[150,206,216],in:412},S20={stand:20,out:[62,116,126],in:342,odmraz:true}
export const CAST=[
 {id:'HB-JCJ',type:'BCS3',air:'SWR',stand:18,flight:'SWR1KA',note:'Curych',seed:2},
 {id:'EZY',type:'A319',air:'EZY',stand:17,flight:'easyJet',note:'',seed:3},
 {id:'BTI',type:'BCS3',air:'BTI',flight:'airBaltic',note:'',seed:4,poradi:0,...S19},
 {id:'KLM',type:'B738',air:'KLM',flight:'KLM',note:'',seed:5,poradi:0,...S20},
 {id:'EZS',type:'A320',air:'EZY',flight:'easyJet',note:'',seed:6,poradi:1,...S19},
 {id:'RYR',type:'B738',air:'RYR',flight:'Ryanair',note:'',seed:7,poradi:1,...S20},
 {id:'DL2',type:'A320',air:'DLH',flight:'Lufthansa',note:'',seed:8,poradi:2,...S19},
 {id:'TVS',type:'B738',air:'TVS',flight:'Smartwings',note:'',seed:9,poradi:2,...S20}]
// prst D: stojící letadla dopravců, kteří v Praze létají v Schengenu, tedy z Terminálu 2
export const CASTD=[{id:'LOT',type:'E190',air:'LOT',stand:26,flight:'LOT',seed:2},{id:'DLH',type:'A320',air:'DLH',stand:28,flight:'Lufthansa',seed:3},{id:'TAP',type:'A319',air:'TAP',stand:29,flight:'TAP',seed:4},{id:'TRA',type:'B738',air:'TRA',stand:30,flight:'Transavia',seed:5}]
// Terminál 1: dopravci, kteří létají mimo Schengen
export const CASTT=[{id:'BAW',type:'A320',air:'BAW',stand:'9',flight:'British Airways',seed:2,t1:1},{id:'THY',type:'B738',air:'THY',stand:'10',flight:'Turkish Airlines',seed:3,t1:1},{id:'EIN',type:'A320',air:'EIN',stand:'12',flight:'Aer Lingus',seed:4,t1:1},{id:'UAE',type:'A388',air:'UAE',stand:'16',flight:'Emirates',seed:5,t1:1},{id:'EXS',type:'B738',air:'EXS',stand:'6',flight:'Jet2',seed:6,t1:1},{id:'EZG',type:'A319',air:'EZY',stand:'4',flight:'easyJet',seed:7,t1:1}]
// ---- jízdní řád po trase: rychlost podle oblouků, plynulé rozjezdy a brzdění. zast: [{s, doba}] nebo [{s, do: čas}], mez: [od, do, rychlost]
const KROK=2
function jizda(p,t0,{vz=0,zast=[],mez=[],a=.8,b=.7,max=13,bok=1.1}={}){
 const n=Math.ceil(p.L/KROK),h=p.L/n,v=new Float64Array(n+1),tg=Array.from({length:n+1},(_,i)=>p.c.getTangentAt(i/n)),dz=Math.max(1,Math.round(7/h))
 for(let i=0;i<=n;i++){const q=tg[Math.max(0,i-dz)],r=tg[Math.min(n,i+dz)],u=Math.acos(Math.min(1,q.x*r.x+q.z*r.z)),l=(Math.min(n,i+dz)-Math.max(0,i-dz))*h;v[i]=Math.min(max,Math.sqrt(bok*l/Math.max(u,1e-4)));for(const[od,po,m]of mez)if(i*h>=od&&i*h<=po)v[i]=m}
 const st=zast.map(z=>({...z,i:Math.round(z.s/h)}));for(const z of st)v[z.i]=0;v[n]=0;v[0]=vz
 for(let i=1;i<=n;i++)v[i]=Math.min(v[i],Math.sqrt(v[i-1]**2+2*a*h));for(let i=n-1;i>=0;i--)v[i]=Math.min(v[i],Math.sqrt(v[i+1]**2+2*(i*h<(vz?1400:0)?1.85:b)*h))
 const t=new Float64Array(n+1),ceka=[];t[0]=t0;let pauza=0;for(let i=1;i<=n;i++){t[i]=t[i-1]+pauza+2*h/Math.max(.05,v[i]+v[i-1]);pauza=0;const z=st.find(z=>z.i===i);if(z){pauza=Math.max(0,z.do!=null?z.do-t[i]:z.doba);ceka.push([t[i],t[i]+pauza])}}
 return{t,h,n,L:p.L,ceka,konec:t[n],kde(x){if(x<=t[0])return 0;if(x>=t[n])return p.L;let l=0,r=n;while(r-l>1){const m=l+r>>1;t[m]<=x?l=m:r=m}const c=ceka.find(c=>c[0]===t[l]),z=c?c[1]:t[l];if(x<=z)return l*h;const k=(x-z)/(t[r]-z),T=t[r]-z;/* konstantní zrychlení v kroku */const s=(v[l]*k+.5*(v[r]-v[l])*k*k)*T;return l*h+Math.min(h,s)}}}
export function ready(c,L){if(c.t1){const q=T1STANDS[c.stand];c.home=[q.x-q.dx*L/2,q.z-q.dz*L/2];c.dx=q.dx;c.dz=q.dz;return}if(c.stand>25){c.home=[DSTANDS[c.stand],DNOSE+L/2];c.dz=-1;return}const u=STANDS[c.stand],w=NOSE-L/2;c.home=[u,w];if(!c.out)return
 c.pPush=path([[u,w],[u,w-14],[u+.6,-98],[u+7,-113],[u+20,-120.5],[u+32,-121]]);const tr=trasy(u,w);c.pTaxi=path(tr.ven);c.pIn=path(tr.dovnitr)
 for(let k=0;k<1;k+=.0008){const q=c.pTaxi.c.getPointAt(k);if(c.kOdm==null&&q.x<MISTO)c.kOdm=k;if(off(0,q.x,q.z)[1]>-97&&off(0,q.x,q.z)[0]<60){c.kCek=k;break}}
 c.rad=[rad(c,false),rad(c,true)]}
// celá cesta letadla v jeho vlastním čase (0 = začátek kola, ve kterém odlétá)
const V0=70,PRIBLIZENI=62,STOUPANI=56,ROZJEZD=37
function rad(c,mraz){const d=c.out[2],L=c.pTaxi.L,r={}
 // v mrazu: ze stání 20 se jede přes odmrazení, letadlo ze stání 19 počká, až bude volno, a pak u dráhy, dokud to před ním neodstartuje
 const od=mraz&&c.odmraz,za=mraz&&!c.odmraz;r.ven=jizda(c.pTaxi,d+(za?ZA_ODM:0),{zast:od?[{s:c.kOdm*L,doba:STANI_T}]:za?[{s:c.kCek*L,do:VOLNO}]:[]});if(od)r.odm=r.ven.ceka[0]
 r.start=r.ven.konec+(za?1.5:5);r.vzduch=r.start+ROZJEZD+3;r.pryc=r.vzduch+STOUPANI
 const q=c.pTaxi.c.getPointAt(1);r.a0=off(0,q.x,q.z)[0]
 let vj=0;for(let k=1200;k<c.pIn.L&&!vj;k+=10){const p=c.pIn.c.getPointAt(k/c.pIn.L);if(Math.abs(off(0,p.x,p.z)[1])>40)vj=k}
 r.dovnitr=jizda(c.pIn,0,{vz:V0,max:c.stand===19?14.5:13,mez:[[0,1150,V0],[1150,vj,28],[c.pIn.L-52,c.pIn.L,3.6]]});r.stoji=(KOLA-1)*LOOP+c.in;r.dosed=r.stoji-r.dovnitr.konec;r.tam=r.dosed-PRIBLIZENI;return r}
const ZA_ODM=4,VOLNO=397
export const cas=(c,T)=>((T-(c.poradi||0)*LOOP)%PERIODA+PERIODA)%PERIODA
// je letadlo u svého stání, nebo se u něj aspoň chystá obsluha? (o stání 19 a 20 se dělí tři letadla)
export const uStani=(c,T)=>{if(!c.out)return true;const t=cas(c,T);return t<c.out[1]+95||t>(KOLA-1)*LOOP+c.in-85}
const on=(p,k)=>{const q=clamp(k,0,1),a=p.c.getPointAt(q),t=p.c.getTangentAt(q);return[a.x,a.z,t.x,t.z]}
// odmrazení: [zastavení, rozjezd]
export const odmCas=c=>c.rad[1].odm
// stav letadla v čase ukázky: poloha, směr nosu, výška, most, technika, světla a co zrovna dělá
export function pose(c,T,mraz){
 const s={x:c.home[0],z:c.home[1],y:0,pitch:0,dx:c.dx||0,dz:c.dz||1,shown:true,dock:true,gear:true,beacon:false,push:null,v:0,co:'stoji'};if(!c.out)return s
 const t=cas(c,T),r=c.rad[mraz?1:0],[a,b]=c.out,g=r.stoji,ven={...s,dock:false,gear:false,beacon:true}
 if(t<a-22)return s;if(t<a)return{...s,dock:false,gear:t<a-14,beacon:t>a-10}
 if(t<b){const[x,z,dx,dz]=on(c.pPush,trap((t-a)/(b-a)));return{...ven,x,z,dx:-dx,dz:-dz,push:1,v:-1.2,co:'ven'}}
 const d=r.ven.t[0];if(t<d){const[x,z,dx,dz]=on(c.pTaxi,0);return{...ven,x,z,dx,dz,push:t<c.out[2]-5?1:0,co:'ven'}}
 if(t<r.start){const k=r.ven.kde(t),[x,z,dx,dz]=on(c.pTaxi,k/c.pTaxi.L),st=r.ven.ceka.some(q=>t>=q[0]&&t<q[1]),odm=!!r.odm&&t>=r.odm[0]&&t<r.odm[1];return{...ven,x,z,dx,dz,lamp:!st,odmraz:odm,v:st?0:8,co:'ven',strobe:Math.abs(off(0,x,z)[1])<30}}
 if(t<r.pryc){const e=t-r.start,A=2.05,q=ROZJEZD,l=e<q?A*e*e/2:A*q*q/2+76*(e-q)+.25*(e-q)*(e-q),h=e-q-3,[x,z]=run(0,r.a0+l,.55),[x1,z1]=run(0,r.a0+l+1,.55);return{...ven,x,z,dx:x1-x,dz:z1-z,y:h<0?0:Math.min(12*h,1.4*h*h),pitch:e<q?0:Math.min(.24,(e-q)*.055),v:Math.min(80,A*e),strobe:true,lamp:true,co:'vzlet'}}
 if(t<r.tam)return{...s,shown:false,dock:false,gear:false,co:'pryc'}
 if(t<r.dosed){const l=(r.dosed-t)*V0,[x,z]=run(0,DOSED-l,.5),[x1,z1]=run(0,DOSED+1-l,.5);return{...ven,x,z,dx:x1-x,dz:z1-z,y:l>260?l*.0524-6.8:Math.max(0,6.8*Math.pow(l/260,1.7)),pitch:l>260?.045:.045+.05*(1-l/260),v:V0,strobe:true,lamp:true,co:'pristani'}}
 if(t<g){const e=t-r.dosed,k=r.dovnitr.kde(e),[x,z,dx,dz]=on(c.pIn,k/c.pIn.L),dr=Math.abs(off(0,x,z)[1])<30;return{...ven,x,z,dx,dz,pitch:Math.max(0,.095*(1-e/3.2)),v:dr?30:8,strobe:dr,lamp:g-t>10,co:dr?'pristani':'dovnitr'}}
 return{...s,beacon:t<g+3,dock:t>g+4,gear:t>g+7}
}
// co se na dráze děje v celé ukázce: [kdy to začne být vidět, kdo, co], seřazené podle času
export const deje=mraz=>CAST.filter(c=>c.rad).flatMap(c=>{const r=c.rad[mraz?1:0],k=t=>(t+c.poradi*LOOP)%PERIODA;return[[k(r.start-9),c.id,'vzlet'],[k(r.tam+9),c.id,'přistání']]}).sort((a,b)=>a[0]-b[0])

// příďový podvozek při vytlačování: kde je a kam míří tahač, který ho drží; ry je směr od letadla
const pnos=(c,k,r)=>{const[x,z,dx,dz]=on(c.pPush,k);return[x-dx*r,z-dz*r]}
export function vlecna(c,t,r){const T=c.out[1]-c.out[0],k=trap(t/T),a=pnos(c,Math.max(0,k-.004),r),b=pnos(c,Math.min(1,k+.004),r),n=pnos(c,k,r);return[n[0],n[1],Math.atan2(a[0]-b[0],a[1]-b[1])]}
