// Deník pozorování. Klíč i tvar záznamu jsou stejné jako ve staré verzi, takže zápisy z ní rovnou fungují: {r,h,t,d,al,f,first,last,n}
const KEY='spot1',DOBA=6*36e5
const read=()=>{try{const d=JSON.parse(localStorage.getItem(KEY)||'{}');return d&&typeof d==='object'&&!Array.isArray(d)?d:{}}catch{return{}}}
const write=d=>{try{localStorage.setItem(KEY,JSON.stringify(d));return true}catch{return false}}
export const all=()=>Object.values(read()).filter(e=>e&&typeof e==='object').sort((a,b)=>(b.last||0)-(a.last||0))
export const seen=o=>{const e=read()[o.r||o.h];return e?{n:e.n||1,fresh:Date.now()-(e.last||0)<DOBA}:null}
export function spot(o,name,al){const d=read(),k=o.r||o.h,l=Object.values(d),n=Date.now(),e=d[k],typ=!!o.type&&!l.some(q=>q.t===o.type),spol=!!al&&!l.some(q=>q.al===al)
 if(e){if(n-(e.last||0)<DOBA)return'Už ho dneska máš';e.last=n;e.n=(e.n||1)+1;e.f=o.f||e.f;if(al&&!e.al)e.al=al}else d[k]={r:o.r||'',h:o.h,t:o.type||'',d:name,al:al||'',f:o.f||'',first:n,last:n,n:1}
 if(!write(d))return'Prohlížeč uložení nepustil';return e?`${o.r||o.f}: už ${d[k].n}×`:typ?`Nový typ: ${name}`:spol?`Nová aerolinka: ${al}`:`Zapsáno: ${o.r||o.f||name}`}
// obrázky karet zvlášť, ať starý tvar deníku zůstane beze změny; drží se posledních osmdesát
const FOTKY='karty1',cti=()=>{try{const d=JSON.parse(localStorage.getItem(FOTKY)||'{}');return d&&typeof d==='object'&&!Array.isArray(d)?d:{}}catch{return{}}}
export const fotky=cti
export function fotka(o,f,c){const d=cti(),k=o.r||o.h;delete d[k];d[k]={f,c};for(const x of Object.keys(d).slice(0,-80))delete d[x];for(let i=0;i<4;i++)try{localStorage.setItem(FOTKY,JSON.stringify(d));return}catch{for(const x of Object.keys(d).slice(0,12))delete d[x]}}
// celé holo karty (údaje, prostřední snímek a pásy s jedenácti úhly) jsou v IndexedDB, do localStorage by se nevešly
let DB=null;const db=()=>DB||(DB=new Promise((r,j)=>{const q=indexedDB.open('ruzyne',1);q.onupgradeneeded=()=>q.result.createObjectStore('karty');q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)}).catch(e=>{DB=null;throw e})),
 pozadavek=async(m,f)=>{const d=await db();return new Promise((r,j)=>{const t=d.transaction('karty',m),q=f(t.objectStore('karty'));t.oncomplete=()=>r(q.result);t.onerror=t.onabort=()=>j(t.error)})}
export const karta=k=>pozadavek('readonly',s=>s.get(k)).catch(()=>null)
export const ulozKartu=async(k,o)=>{const x=await karta(k)||{};return pozadavek('readwrite',s=>s.put({...x,...o},k)).catch(e=>console.warn('sbírka',e))}
// ---- vzpomínky z roku 1968: vlastní seznam vedle deníku. Dnešní pozorování se jimi nepřepisují ani nepočítají,
// nemají počty ani body. Záznam: {hist, h:'v68:'+klíč, t typ, al společnost, z značka jen doložená, first}
const VZP='ruzyne-vzpominky',ctiV=()=>{try{const d=JSON.parse(localStorage.getItem(VZP)||'{}');return d&&typeof d==='object'&&!Array.isArray(d)?d:{}}catch{return{}}}
export const vzpominky=()=>Object.values(ctiV()).filter(e=>e&&e.h).sort((a,b)=>(a.first||0)-(b.first||0))
export const maVzpominku=k=>!!ctiV()['v68:'+k]
export function vzpomen(k,o){const d=ctiV(),h='v68:'+k;if(d[h])return false;d[h]={...o,hist:true,h,first:Date.now()};try{localStorage.setItem(VZP,JSON.stringify(d));return true}catch{return false}}
export const clear=()=>{try{localStorage.removeItem(FOTKY);localStorage.removeItem(VZP)}catch{}pozadavek('readwrite',s=>s.clear()).catch(()=>{});return write({})}
export const text=()=>['Sbírka letadel, Malá Ruzyně',...all().map(e=>[new Date(e.last||0).toLocaleDateString('cs-CZ'),e.f,e.d||e.t,e.r,e.al,(e.n||1)>1?e.n+'×':''].filter(Boolean).join(', ')),...(v=>v.length?['Vzpomínky, květen 1968',...v.map(e=>[e.t,e.al,e.z].filter(Boolean).join(', '))]:[])(vzpominky())].join('\n')
