// Deník pozorování. Klíč i tvar záznamu jsou stejné jako ve staré verzi, takže zápisy z ní rovnou fungují: {r,h,t,d,al,f,first,last,n}
const KEY='spot1',DOBA=6*36e5
const read=()=>{try{const d=JSON.parse(localStorage.getItem(KEY)||'{}');return d&&typeof d==='object'&&!Array.isArray(d)?d:{}}catch{return{}}}
const write=d=>{try{localStorage.setItem(KEY,JSON.stringify(d));return true}catch{return false}}
export const all=()=>Object.values(read()).filter(e=>e&&typeof e==='object').sort((a,b)=>(b.last||0)-(a.last||0))
export const seen=o=>{const e=read()[o.r||o.h];return e?{n:e.n||1,fresh:Date.now()-(e.last||0)<DOBA}:null}
export function spot(o,name,al){const d=read(),k=o.r||o.h,l=Object.values(d),n=Date.now(),e=d[k],typ=!!o.type&&!l.some(q=>q.t===o.type),spol=!!al&&!l.some(q=>q.al===al)
 if(e){if(n-(e.last||0)<DOBA)return'Už ho dneska máš';e.last=n;e.n=(e.n||1)+1;e.f=o.f||e.f;if(al&&!e.al)e.al=al}else d[k]={r:o.r||'',h:o.h,t:o.type||'',d:name,al:al||'',f:o.f||'',first:n,last:n,n:1}
 if(!write(d))return'Prohlížeč zápis nepustil';return e?`${o.r||o.f}: už ${d[k].n}×`:typ?`Nový typ: ${name}`:spol?`Nová aerolinka: ${al}`:`Zapsáno: ${o.r||o.f||name}`}
export const clear=()=>write({})
export const text=()=>['Deník pozorování, Malá Ruzyně',...all().map(e=>[new Date(e.last||0).toLocaleDateString('cs-CZ'),e.f,e.d||e.t,e.r,e.al,(e.n||1)>1?e.n+'×':''].filter(Boolean).join(', '))].join('\n')
