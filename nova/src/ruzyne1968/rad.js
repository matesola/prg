// Květen 1968: z dobových řádů udělá den na ploše. Čistý výpočet bez three.js a bez systémových hodin, aby vyšel všude stejně.
// Tři hodiny: čas v tisku (tisk, nikdy se nemění), čas inscenace (dotyk, nastání, vyjetí, vzlet: rekonstrukce) a čas přehrávače (t ve vteřinách pražského dne, SEČ).
import {rozloz} from './cas.js'
// most k cas.js (ROZHRANÍ): z okamžiku epochy vteřiny pražského dne
export const vterin=t=>{const r=rozloz(t);return r.h*3600+r.mi*60+r.s+(t%1000)/1000}
export const sek=s=>{const[h,m]=s.split(':');return h*3600+m*60},hm=t=>{t=Math.floor(t/60);return String(Math.floor(t/60)).padStart(2,'0')+'.'+String(t%60).padStart(2,'0')}
// opakovatelná náhoda podle dne, spoje a úkonu
export const los=(...k)=>{let a=2166136261;for(const c of k.join('|'))a=Math.imul(a^c.charCodeAt(0),16777619);a=Math.imul(a^a>>>15,a|1);a^=a+Math.imul(a^a>>>7,a|61);return((a^a>>>14)>>>0)/4294967296}
// ODHAD: žádný pramen tyhle doby neuvádí. Čas v řádu bereme jako příjezd na stání a odjezd ze stání.
export const ODHAD={rolPrilet:360,rolOdlet:420,rozestup:150,predOdletem:65*60,poPriletu:55*60,udalostRol:480,udalostStoji:90*60,mezera:8*60}
export const den=n=>'1968-05-'+String(n).padStart(2,'0')
// vrstvy: 'A' | 'AB'. X v datech není a nikdy sem nesmí.
export function polozky(data,day,vrstvy='A'){return data.filter(v=>v.day===day&&vrstvy.includes(v.level))}
export const udalosti=(U,day)=>U.filter(u=>u.day===day&&u.kind==='historical_landing')
// Pobyt: jedno letadlo na ploše. Spojují se jen úseky téhož čísla (through_id), zpáteční let se z čísel nevymýšlí.
export function pobyty(data,U,day,vrstvy='A'){
 const l=polozky(data,day,vrstvy),P=[],hot=new Set(),mk=(v,o)=>({day,let:v.flight,spolecnost:v.airline,typ:v.equipment,imatrikulace:null,vrstva:v.level,pramen:v.source,url:v.url,...o})
 for(const v of l){if(hot.has(v.id))continue;const k=v.through_id&&l.find(w=>w!==v&&w.through_id===v.through_id);hot.add(v.id);if(k)hot.add(k.id)
  const a=v.movement==='ARR'?v:k&&k.movement==='ARR'?k:null,b=v.movement==='DEP'?v:k&&k.movement==='DEP'?k:null,A=a&&sek(a.prg_time),B=b&&sek(b.prg_time)
  P.push(mk(v,{id:k?v.through_id:v.id,pril:a&&{tisk:a.prg_time,z:a.station,id:a.id},odl:b&&{tisk:b.prg_time,do:b.station,id:b.id},nastani:A,vyjeti:B,zac:a?A:B-ODHAD.predOdletem,kon:b?B:A+ODHAD.poPriletu,tranzit:!!k,odstav:{prijezd:!a,odjezd:!b}}))}
 for(const u of udalosti(U,day)){const d=sek(u.prg_time);P.push({day,id:u.id,let:null,spolecnost:'ČSA',typ:u.equipment,imatrikulace:u.registration,vrstva:'udalost',pramen:u.ref,url:u.url,pril:{tisk:u.prg_time,z:null,id:u.id},odl:null,dotyk:d,pevny:true,nastani:d+ODHAD.udalostRol,vyjeti:null,zac:d+ODHAD.udalostRol,kon:d+ODHAD.udalostRol+ODHAD.udalostStoji,tranzit:false,odstav:{prijezd:false,odjezd:true},popis:u.operator_context})}
 drahy(P);P.sort((x,y)=>x.zac-y.zac||(x.id<y.id?-1:1));return P}
// Jedna dráha najednou pro jeden stroj. Přílet při souběhu přistane dřív a déle pojíždí, odlet počká před dráhou. Tisk ani stání se nemění.
function drahy(P){const Z=[],volno=t=>Z.every(z=>Math.abs(z-t)>=ODHAD.rozestup);for(const p of P)if(p.pevny)Z.push(p.dotyk)
 for(const p of P.filter(p=>p.pril&&!p.pevny).sort((a,b)=>a.nastani-b.nastani||(a.id<b.id?-1:1))){let t=p.nastani-ODHAD.rolPrilet;while(!volno(t))t-=10;p.dotyk=t;Z.push(t)}
 let posl=-1e9;for(const p of P.filter(p=>p.odl).sort((a,b)=>a.vyjeti-b.vyjeti||(a.id<b.id?-1:1))){let t=Math.max(p.vyjeti+ODHAD.rolOdlet,posl);while(!volno(t))t+=10;p.vzlet=posl=t;Z.push(t)}}
// odstav: letadlo bez doloženého příletu přijede z odstavné plochy a bez doloženého odletu na ni zajede, na stání se nikdo nezjeví. Kde plocha je, řeknou KULISY.
// Pracovní hypotéza: přílet a pozdější odlet téže společnosti stejným typem mohl být jeden stroj. Jen seznam pro redakci, do děje nevstupuje.
export function hypotezy(P){const l=[];for(const a of P)if(a.pril&&!a.odl&&a.let){const b=P.find(b=>b.odl&&!b.pril&&b.spolecnost===a.spolecnost&&b.typ===a.typ&&b.vyjeti-a.nastani>=25*60&&b.vyjeti-a.nastani<=4*3600);if(b)l.push({prilet:a.let,odlet:b.let,typ:a.typ,minut:(b.vyjeti-a.nastani)/60})}return l}
// kdo je v čase t na stání; stav se vždy počítá z celého dne, takže skok tam i zpátky dá totéž
export const naPlose=(P,t)=>P.filter(p=>t>=p.zac&&t<p.kon)
export function faze(p,t){if(p.dotyk!=null&&t<p.dotyk)return'před příletem';if(p.nastani!=null&&t<p.nastani)return'pojíždí po přistání';if(t<p.zac)return'mimo';if(t<p.kon)return'stojí';if(p.vzlet!=null&&t<p.vzlet)return'pojíždí k odletu';return'pryč'}
// Stání dodají KULISY: [{id, rozpeti}] s největším rozpětím v metrech. Rozdělí je podle začátku pobytu, co se nevejde, nahlásí.
export function stani(P,S,rozpeti=()=>0){const obs=new Map(S.map(s=>[s.id,-1e9])),kolize=[],m=new Map();for(const p of P){const l=S.filter(s=>obs.get(s.id)+ODHAD.mezera<=p.zac&&(s.rozpeti??1e9)>=rozpeti(p.typ)).sort((a,b)=>(a.rozpeti??1e9)-(b.rozpeti??1e9)||S.indexOf(a)-S.indexOf(b))[0];if(!l){kolize.push(p.id);continue}obs.set(l.id,p.kon);m.set(p.id,l.id)}return{m,kolize}}
// kolik stání den potřebuje nejvýš najednou
export function soubeh(P){let n=0;for(const p of P)n=Math.max(n,P.filter(q=>q.zac<=p.zac&&q.kon+ODHAD.mezera>p.zac).length);return n}
// Parta je na dobu práce u letadla jen jedna a nikdy na dvou místech: po každé směně má čas na přesun.
export function party(P,presun=240){const sm=[];for(const p of P){const od=p.zac-(p.nastani!=null?180:0),do_=p.kon+(p.vyjeti!=null?60:0);if(do_-od<=75*60)sm.push({p,od,do:do_});else sm.push({p,od,do:od+20*60},{p,od:do_-35*60,do:do_})}
 sm.sort((a,b)=>a.od-b.od||(a.p.id<b.p.id?-1:1));const K=[];for(const s of sm){let k=K.findIndex(t=>t+presun<=s.od);if(k<0)k=K.push(0)-1;K[k]=s.do;s.parta=k}return{smeny:sm.map(s=>({id:s.p.id,od:s.od,do:s.do,parta:s.parta})),pocet:K.length}}
// nejbližší inscenovaný pohyb na dráze po čase t (tiskové časy a skoky řeší cas.js): {t, co, pobyt}
export function dalsi(P,t){const l=[];for(const p of P){if(p.dotyk!=null)l.push({t:p.dotyk,co:'přistání',pobyt:p});if(p.vzlet!=null)l.push({t:p.vzlet,co:'vzlet',pobyt:p})}return l.filter(q=>q.t>t).sort((a,b)=>a.t-b.t)[0]||null}
