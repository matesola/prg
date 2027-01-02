// Květen 1968, část ROZHRANÍ: počasí scény z měření ČHMÚ (data/pocasi.json, stanice Praha Ruzyně P1PRUZ01, © ČHMÚ, CC BY 4.0).
// Pravidla ze zadání: termíny měření jsou 7, 14 a 21 h SEČ, před sedmou a po jednadvacáté platí nejbližší měření, mezi termíny se
// interpolují složky vektoru větru a teplota a stav se označí „odhad mezi měřeními“. O dešti v určitou hodinu se nic netvrdí.
// Oblaka a dohlednost stanice v těchto řadách nemá: jsou režijní volba a předávají se zvenčí.
import DATA from './data/pocasi.json'
import {rozloz,hodiny} from './cas.js'
const RAD=Math.PI/180,TERM=[7,14,21],KLIC=['07','14','21'],NEBE=['jasno','skoro jasno','polojasno','oblačno','zataženo'],ODKUD=['severu','severovýchodu','východu','jihovýchodu','jihu','jihozápadu','západu','severozápadu']
const VE=[2,3,4,12,13,14,20,21,22,23],v=h=>VE.includes(h)?'ve':'v',cs=(x,d=1)=>x.toLocaleString('cs-CZ',{minimumFractionDigits:d,maximumFractionDigits:d}),LIC='<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>'
export const mereni=den=>DATA.find(d=>d.day===den)||null
// stav v daný okamžik (UTC ms). Vrací i vitr {ms, ze} pro rukáv, trávu, vlajky a zvuk; wind je v uzlech jako u dnešního počasí
export function pocasi68(utc,rezie={cover:2,vis:25000}){const r=rozloz(utc),m=mereni(r.den);if(!m)return null
 const h=r.h+r.mi/60,i=h<=TERM[0]?0:h>=TERM[2]?2:h<TERM[1]?0:1,j=h<=TERM[0]||h>=TERM[2]?i:i+1,q=i===j?0:(h-TERM[i])/(TERM[j]-TERM[i]),mezi=i!==j&&q>0
 const T=k=>m['temp_c_'+KLIC[k]],slozky=k=>{const v=m['wind_ms_'+KLIC[k]],a=m['wind_from_deg_'+KLIC[k]]*RAD;return[-v*Math.sin(a),-v*Math.cos(a)]},a=slozky(i),b=slozky(j)
 const temp=T(i)+(T(j)-T(i))*q,u=a[0]+(b[0]-a[0])*q,w=a[1]+(b[1]-a[1])*q,ms=Math.hypot(u,w),ze=ms<.05?null:(Math.atan2(-u,-w)/RAD+360)%360
 const cover=rezie.cover??2,vitr=ze==null?'bezvětří':`vítr ${cs(ms)} m/s od ${ODKUD[Math.round(ze/45)%8]}`
 const srazky=m.sra_mm>0?`napršelo ${cs(m.sra_mm)} mm, hodinu deště záznam neuvádí`:m.sra_flag==='T'?'srážky byly jen stopové':'nepršelo'
 return{cover,vis:rezie.vis??25000,temp:Math.round(temp*10)/10,wind:Math.round(ms*1.944),smer:ze==null?null:Math.round(ze),n:NEBE[cover],vitr:{ms,ze},mezi,den:r.den,
  slovy:`${r.d}. května ${v(r.h)} ${hodiny(utc)}: ${NEBE[cover]}, ${cs(temp)} °C, ${vitr}`,
  /* kredit je první, ať je vidět i na malém telefonu, kde se zbytek textu posouvá */
  pramen:`Data © ČHMÚ, ${LIC}. ${mezi?`Teplota a vítr jsou odhad mezi měřeními ${v(TERM[i])} ${TERM[i]} a ${v(TERM[j])} ${TERM[j]} hodin (${cs(T(i))} a ${cs(T(j))} °C).`:`Teplota a vítr jsou z měření ${v(TERM[i])} ${TERM[i]} hodin.`} Ten den svítilo slunce ${cs(m.sun_h)} hodiny a ${srazky}. Oblaka jsou režijní volba.`}}
