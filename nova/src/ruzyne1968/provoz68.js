// Květen 1968: provoz bez hodin. Smyčka, ve které se na staré Ruzyni střídá všechno, co sem tehdy létalo: přiblížení, přistání, pojíždění, stání, vzlet.
// Není to přehrávání řádu. Kdo přijede dřív a kde zastaví, je režie. Doložené je jen to, KDO a NA ČEM létal (data/pohyby.json).
// Čistý výpočet bez three.js: letadlo(j,t) dá polohu letu j v čase t, takže se dá spočítat kdykoli a zkontrolovat v uzlu (nova/tools/letadla68/provoz.mjs).
// VOLBA, ne doklad: používá se dráha 04/22 směrem 22, protože leží u staré plochy a vede kolem ní jednosměrný okruh. Která dráha byla kdy v provozu, nevíme.
import {bod,DRAHY,OKRUH} from './misto.js'
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
// ---- dráha 22 je z misto.js: a běží od severního prahu na jih. Okruh pojezdů taky (OKRUH).
const[R0,RK]=DRAHY['04/22'].osa,RL=Math.hypot(RK[0]-R0[0],RK[1]-R0[1]),Rd=[(RK[0]-R0[0])/RL,(RK[1]-R0[1])/RL],RX=z=>R0[0]+(z-R0[1])*Rd[0]/Rd[1]
export const draha=a=>[R0[0]+a*Rd[0],R0[1]+a*Rd[1]]
// hladká cesta přes body: dostředivý Catmull-Rom, rozložený po metru
function cesta(B){const P=[[2*B[0][0]-B[1][0],2*B[0][1]-B[1][1]],...B,[2*B.at(-1)[0]-B.at(-2)[0],2*B.at(-1)[1]-B.at(-2)[1]]],o=[];
 for(let i=1;i<P.length-2;i++){const[p0,p1,p2,p3]=[P[i-1],P[i],P[i+1],P[i+2]],d=(a,b)=>Math.max(1e-4,Math.hypot(a[0]-b[0],a[1]-b[1])**.5),t1=d(p0,p1),t2=t1+d(p1,p2),t3=t2+d(p2,p3),n=Math.ceil(Math.hypot(p2[0]-p1[0],p2[1]-p1[1]))
  for(let k=0;k<n;k++){const t=t1+(t2-t1)*k/n,q=[0,1].map(c=>{const l=(a,b,ta,tb)=>a+(b-a)*(t-ta)/(tb-ta),A=l(p0[c],p1[c],0,t1),Q=l(p1[c],p2[c],t1,t2),C=l(p2[c],p3[c],t2,t3);return l(l(A,Q,0,t2),l(Q,C,t1,t3),t1,t2)});o.push(q)}}
 o.push(B.at(-1));const s=[0];for(let i=1;i<o.length;i++)s.push(s[i-1]+Math.hypot(o[i][0]-o[i-1][0],o[i][1]-o[i-1][1]));const L=s.at(-1)
 const kde=x=>{x=clamp(x,0,L);let l=0,r=s.length-1;while(r-l>1){const m=l+r>>1;s[m]<=x?l=m:r=m}const k=(x-s[l])/Math.max(1e-6,s[r]-s[l]);return[o[l][0]+(o[r][0]-o[l][0])*k,o[l][1]+(o[r][1]-o[l][1])*k]}
 return{L,kde,smer(x){const a=kde(Math.max(0,x-4)),b=kde(Math.min(L,x+4)),d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[0]-a[0])/d,(b[1]-a[1])/d]}}}
// ---- rychlost po trase podle oblouků, plynulé rozjezdy a brzdění
function jizda(p,{v0=0,max=13,mez=[],a=.6,b=.6,bok=.75}={}){const n=Math.ceil(p.L/3),h=p.L/n,T=Array.from({length:n+1},(_,i)=>p.smer(i*h)),v=new Float64Array(n+1)
 for(let i=0;i<=n;i++){const q=T[Math.max(0,i-3)],r=T[Math.min(n,i+3)],u=Math.acos(clamp(q[0]*r[0]+q[1]*r[1],-1,1));v[i]=Math.min(max,Math.max(3.2,Math.sqrt(bok*6*h/Math.max(u,1e-4))));for(const[od,po,m]of mez)if(i*h>=od&&i*h<=po)v[i]=m}
 v[n]=0;v[0]=v0;for(let i=1;i<=n;i++)v[i]=Math.min(v[i],Math.sqrt(v[i-1]**2+2*a*h));for(let i=n-1;i>=0;i--)v[i]=Math.min(v[i],Math.sqrt(v[i+1]**2+2*(i*h<(v0?1100:0)?2.1:b)*h));const t=[0];for(let i=1;i<=n;i++)t.push(t[i-1]+2*h/Math.max(.1,v[i]+v[i-1]))
 return{T:t[n],kde(x){if(x<=0)return[0,v[0]];if(x>=t[n])return[p.L,0];let l=0,r=n;while(r-l>1){const m=l+r>>1;t[m]<=x?l=m:r=m}const k=(x-t[l])/(t[r]-t[l]);return[l*h+(v[l]*k+.5*(v[r]-v[l])*k*k)*(t[r]-t[l]),v[l]+(v[r]-v[l])*k]}}}
// ---- stání v provozu. A1 a B1 jsou z F1, A2 a B2 jsou proti mapě 1966 posunuté o 45 m k jihovýchodu, aby mezi dvojicemi byl průjezd a každý stroj zajel i odjel vlastní silou.
export const MISTA={A1:{s:-20,q:75.7},B1:{s:-.2,q:114.3},A2:{s:118,q:75.7},B2:{s:118,q:123}}
const DOSED=300 // m od prahu, kde se dosedá
const K_PLOSE=OKRUH.kPlose,NA_DRAHU=OKRUH.naDrahu // okruh pojezdů je v data/okruh68.json, zem68.py pod ním kreslí zpevněný pás
const sq=l=>l.map(q=>bod(...q))
const PRIJEZD={A1:[[0,181],[-12,166],[-38,157],[-76,152],[-104,136],[-113,112],[-106,90],[-92,78.5]],B1:[[0,182],[-12,167],[-38,160],[-84,156],[-110,146],[-117,131],[-108,118],[-94,114.5]],A2:[[2,182],[10,163],[28,141],[45,114],[58,90],[72,77.5]],B2:[[2,182],[12,164],[29,145],[46,130],[62,124]]}
const ODJEZD={A1:[[9,75.7],[26,79],[39,94],[42,113],[39,134],[27,153],[2,162]],B1:[[12,114.3],[27,119],[35,133],[27,152],[2,162]],A2:[[110,75.7],[127,77.5],[144,88],[150,106],[150,129],[140,154],[118,167],[90,171],[50,170],[2,163.5]],B2:[[106,123],[120,126],[130,139],[123,157],[104,167],[80,168.5],[50,168],[2,163.5]]}
const ROZJEZD_A=75,LINKA=OKRUH.linka
// trasy závisí na délce stroje: střed stojícího letadla je L/2 za místem přídě
const tr=new Map();function trasy(misto,L){const k=misto+L;if(!tr.has(k)){const m=MISTA[misto],c=m.s-L/2,f=bod(c,m.q),pr=PRIJEZD[misto].filter(p=>p[0]<c-12||p[1]>m.q+8),vj=ODJEZD[misto].filter(p=>p[0]>c+10||p[1]>m.q+2)
  const dov=cesta([draha(DOSED),...K_PLOSE,...sq(pr),f]),ven=cesta([f,...sq(vj),...NA_DRAHU]),lin=cesta(LINKA);let od=0;for(;od<dov.L;od+=5)if(dov.kde(od)[1]>628)break
  tr.set(k,{dov,ven,lin,jd:jizda(dov,{v0:66,max:14,mez:[[0,900,66],[900,od,26],[dov.L-34,dov.L,3.4]]}),jv:jizda(ven,{max:12.5}),jl:jizda(lin,{max:7.5,a:.5,b:.5})})}return tr.get(k)}
// ---- rytmus: co KROK přistane jeden stroj a mezi dvěma přistáními jeden odletí
export let KROK=150,CEKA=75
export const ladeni=(k,c)=>{KROK=k;CEKA=c}
export const PORADI=['A1','B1','A2','B2'],NA_PRISTANI=72,ROZJEZD=46,START=57,STOUPA=62
const A=1.62,VR=A*ROZJEZD
// let j: dosedne v j·KROK, zajede na své stání a odjede dřív, než na něj dojede další
const uz=new Map();export function let68(j,L){const k=j%4+4*Math.round(L*100),m=PORADI[((j%4)+4)%4],id=m+L;let u=uz.get(id);if(!u){const r=trasy(m,L);u={m,r,T_in:r.jd.T,T_ven:r.jv.T,T_lin:r.jl.T};uz.set(id,u)}
 const dos=j*KROK,stoji=dos+u.T_in,start=(j+PORADI.length+1)*KROK+START,linka=start-u.T_lin-3
 return{...u,dos,stoji,linka,vyjede:linka-u.T_ven-CEKA,start,konec:start+ROZJEZD+STOUPA}}
// stav letu: {x,z,dx,dz,y,pitch,v,co,stoji,drah}; null = není vidět
export function stav(j,t,L){const f=let68(j,L),r=f.r;if(t<f.dos-NA_PRISTANI||t>f.konec)return null
 if(t<f.dos){const l=(f.dos-t)*68,[x,z]=draha(DOSED-l);return{x,z,dx:Rd[0],dz:Rd[1],y:l>260?l*.0524-6.8:6.8*(l/260)**1.7,pitch:l>260?.04:.04+.05*(1-l/260),v:68,vr:l>260?-700:-220,co:'přistává',drah:true}}
 const po=(p,x,v,o)=>{const[X,Z]=p.kde(x),[dx,dz]=p.smer(x);return{x:X,z:Z,dx,dz,y:0,pitch:0,v,co:o,drah:Math.abs(X-RX(Z))<26&&Z<640}}
 if(t<f.stoji){const e=t-f.dos,[x,v]=r.jd.kde(e),s=po(r.dov,x,v,'po přistání');s.pitch=Math.max(0,.09*(1-e/3.4));if(f.stoji-t<1)s.co='stojí';return s}
 if(t<f.vyjede){const[x,z]=r.ven.kde(0),[dx,dz]=r.ven.smer(0);return{x,z,dx,dz,y:0,pitch:0,v:0,co:'stojí',stoji:Math.min(t-f.stoji,999),odjezd:f.vyjede-t}}
 if(t<f.linka){const[x,v]=r.jv.kde(t-f.vyjede);return po(r.ven,x,v,'k odletu')}
 if(t<f.start){const[x,v]=r.jl.kde(t-f.linka);return po(r.lin,x,v,'k odletu')}
 const e=t-f.start,q=ROZJEZD,a0=ROZJEZD_A+25,l=e<q?A*e*e/2:A*q*q/2+VR*(e-q)+.5*(e-q)**2*.4,h=e-q-2.6,[x,z]=draha(a0+l);return{x,z,dx:Rd[0],dz:Rd[1],y:h<0?0:Math.min(9.5*h,1.1*h*h),pitch:e<q?0:Math.min(.19,(e-q)*.05),v:Math.min(95,e<q?A*e:VR+.4*(e-q)),vr:h>0?1600:0,co:'vzlétá',drah:true}}
// ---- kdo létal: [typ v řádu, společnost, kde v seznamu modelů]. Střídají se dokola podle rozpětí: A1 a B1 do 35 m, A2 do 38 m, B2 pro největší. An-24 stojí na A2, protože tam má obsluha k zadním dveřím volnou cestu.
// A2 má dvakrát tolik položek co B2, takže se potkávají pořád stejné dvojice: obsluha An-24 by se Il-62 nebo DC-8 na B2 pletla do cesty.
// Doklad je řád z léta 1968, nebo snímek z Ruzyně z jara 1968 (sloupec doklad v letadla.js). Kdo doložený není (Interflug, Swissair, Austrian, Alitalia), tady chybí.
export const KDO={
 A1:['SE-210|Air France|F-BHRN','727|Lufthansa|D-ABIO','Tu-124|ČSA|OK-TEA','Trident 1C|BEA|G-ARPU','Comet 4C|United Arab Airlines','Il-14|Malév','SE-210|Sabena|OO-SRF','Il-14|ČSA|OK-MCI'],
 B1:['Tu-104A|ČSA|OK-LDC','Tu-104A|Aeroflot','DC-9|KLM|PH-DNA','Tu-104A|ČSA|OK-LDA','SE-210|JAT|YU-AHB'],
 A2:['Il-18|ČSA|OK-WAJ','An-24|LOT|SP-LTB','DC-6B|Aéromaritime|F-BGOB','Il-18|LOT','Il-18|TAROM','Il-18|ČSA|OK-PAE','Il-18|Bulgarian Air Transport|LZ-BEL','Il-18|Malév','Il-18|ČSA|OK-OAC','Il-18|Aeroflot'],
 B2:['Il-62|ČSA|CCCP-86666','707|Pan Am|N759PA','Britannia 318|Cubana|CU-T668','DC-8|SAS|SE-DBE','707|Air-India']}
// záběr při vstupu: kdy stojí vedle sebe dvojice z F1 (let 0 na A1, let 1 na B1)
export const VSTUP=480
export const kdo=(j,je=()=>true)=>{const m=PORADI[((j%4)+4)%4],l=KDO[m].filter(je),k=Math.floor(j/4);return l[((k%l.length)+l.length)%l.length]}
// letadla odstavená stranou, nikam nejezdí. U hangárů: [klíč, s, q] místo přídě, příď k výpravně.
// Na trávě jihozápadně od plochy: [klíč, x, z, směr přídě], místa a natočení tří Il-14 jsou odečtené z mapy 1966; že tam Il-14 ČSA stávaly i v květnu 1968, ukazuje pozadí snímku LZ-BEL (planes.cz 1007221). Která to byla, nevíme.
const SIKMO=[-.903,-.43]
export const ODSTAVENE=[['Tu-124|ČSA|OK-TEB',131,234],['Il-18|ČSA|OK-PAG',133,284],['Tu-104A|ČSA|OK-NDF',136,338],['Il-14|ČSA|OK-MCU',1818.7,-69,SIKMO],['Il-14|ČSA|OK-MCX',1799,-37.5,SIKMO],['Il-14|ČSA|OK-MCY',1740.5,-36,SIKMO],
 // řada devíti L-60 Brigadýr na trávě pod nimi: špička vrtule a směr přídě každého stroje z mapy 1966 (rozpětí, rovné křídlo a jeden motor sedí na L-60). Kolik jich tu bylo v květnu 1968, nevíme. Kde stál OK-MIB (v Ruzyni 1965), je volba.
 ...[[1793.5,-5.9,.83,.558],[1783.2,10.4,.851,.525],[1775.4,23.6,.851,.526],[1767.2,36.2,.837,.547],[1758.3,49.5,.824,.567],[1750.9,62.2,.849,.528],[1742.8,74.5,.841,.541],[1734.8,86.3,.838,.546],[1722.8,104.4,.8,.6]].map(([x,z,a,b],i)=>['L-60 Brigadýr|ČSA Agrolet'+(i?'':'|OK-MIB'),x,z,[a,b]]),
 // za plotem u hangáru: na mapě 1966 dvoumotorové letadlo s rozpětím asi 12 m a dvojitým ocasem, tedy Morava. Dvě menší letadla vedle ní jsme neurčili, proto tu nejsou.
 ['L-200 Morava|ČSA Aerotaxi',2091.3,-169,[.719,.695]]]
