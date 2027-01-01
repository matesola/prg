// Květen 1968, část ROZHRANÍ: čas epochy, tři vstupy, položky dne a skok k dalšímu ději.
// Čisté funkce bez scény, bez sítě a bez DOM, aby šly zkoušet v node (node nova/tools/test-1968.mjs).
// Čas je vždy pražský SEČ (UTC+1, v květnu 1968 bez letního času) a počítá se aritmetikou, nikdy pásmem zařízení.
const POSUN=3600e3,DNY=['pondělí','úterý','středa','čtvrtek','pátek','sobota','neděle']
export const okamzik=(den,cas)=>{const[y,m,d]=den.split('-').map(Number),[h,mi]=cas.split(/[:.]/).map(Number);return Date.UTC(y,m-1,d,h,mi)-POSUN}
export const OD=okamzik('1968-05-01','0:00'),DO=okamzik('1968-06-01','0:00') // květen včetně, červen bez nové datové sady ne
export const rozloz=t=>{const u=new Date(t+POSUN);return{den:u.toISOString().slice(0,10),d:u.getUTCDate(),h:u.getUTCHours(),mi:u.getUTCMinutes(),s:u.getUTCSeconds(),tyden:(u.getUTCDay()+6)%7+1}}
export const hodiny=t=>{const r=rozloz(t);return r.h+'.'+String(r.mi).padStart(2,'0')}
export const datum=t=>{const r=rozloz(t);return`${DNY[r.tyden-1]} ${r.d}. května 1968`}
export const jeKveten=t=>typeof t==='number'&&t>=OD&&t<DO

// tři vstupy ze zadání. Scéna z fotografie nemá den ani hodinu, proto t:null
export const VSTUPY=[{id:'il62',t:okamzik('1968-05-02','17:28'),nazev:'2. května v 17.28',pod:'Přílet Iljušinu'},{id:'poledne',t:okamzik('1968-05-07','11:15'),nazev:'7. května v 11.15',pod:'Úterní poledne'},{id:'foto',t:null,nazev:'Z fotografie',pod:'Květen bez přesného dne'}]
export const TEXT='Květen 1968. Výběr z dobových letových řádů. Pohyb na ploše je rekonstrukce.'

// první zapnutí otevře 2. 5. v 17.28, příště poslední vybraný okamžik. Ukládá se jen to, co si člověk sám vybral
const KLIC='ruzyne-1968',sklad=()=>{try{return globalThis.localStorage}catch{return null}}
export function posledni(ul=sklad()){try{const o=JSON.parse(ul?.getItem(KLIC)||'null');if(o?.foto)return{foto:true,t:null};if(jeKveten(o?.t))return{t:o.t}}catch{}return{t:VSTUPY[0].t,prvni:true}}
export function zapamatuj(s,ul=sklad()){try{ul?.setItem(KLIC,JSON.stringify(s.foto?{foto:true}:{t:Math.round(s.t)}))}catch{}}

// Položky jednoho pražského dne: řád úrovně A, úroveň B jen na požádání, úroveň X nikdy.
// Zvláštní událost (přistání Il-62) se přidá jen ve svůj den a právě jednou. Letová čísla zůstávají text.
export function polozky(pohyby,udalosti,den,{b=false}={}){const o=[],mam=new Set()
 for(const p of pohyby)if(p.day===den&&(p.level==='A'||(b&&p.level==='B'))&&!mam.has(p.id)){mam.add(p.id);o.push({id:p.id,t:Date.parse(p.prg_iso),cas:p.prg_time.replace(':','.'),smer:p.movement==='ARR'?'prilet':'odlet',let:String(p.flight),spolecnost:p.airline,misto:p.station,typ:p.equipment,uroven:p.level,pramen:p.source,url:p.url,spoj:p.through_id||'',druh:'rad',presnost:'plán podle letového řádu'})}
 for(const u of udalosti||[])if(u.day===den&&!mam.has(u.id)){mam.add(u.id);o.push({id:u.id,t:okamzik(u.day,u.prg_time),cas:u.prg_time.replace(':','.'),smer:'prilet',let:'',spolecnost:u.operator_context,misto:'',typ:u.equipment,reg:u.registration,uroven:'udalost',pramen:u.ref,url:u.url,spoj:'',druh:'udalost',presnost:'přistání podle písemného záznamu, pramen neuvádí časové pásmo'})}
 return o.sort((a,b)=>a.t-b.t||(a.id<b.id?-1:1))}

// Další děj téhož dne po čase t: všechny položky se stejným nejbližším časem. posunMin říká, o kolik se posunou hodiny,
// rozhraní to musí ukázat. Přes půlnoc se samo nejde: den mění jen člověk, žádné skryté přepnutí dne.
export function dalsiDej(pol,t){const n=pol.find(p=>p.t>t);if(!n)return null;return{t:n.t,polozky:pol.filter(p=>p.t===n.t),posunMin:Math.max(1,Math.round((n.t-t)/60000))}}
export const posunSlovy=min=>'o '+(min<60?min+' min':Math.floor(min/60)+' h'+(min%60?' '+min%60+' min':''))
// sousední den ve stejnou hodinu. Na konci května se nabízí návrat na začátek měsíce, do června se nepokračuje
export function jinyDen(t,o){const n=t+o*864e5;return n>=DO?{konec:true,t:OD+(t-OD)%864e5}:n<OD?null:{t:n}}
