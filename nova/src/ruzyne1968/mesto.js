// Veřejná strana staré Ruzyně v květnu 1968: autobus linky 119, parkoviště, lidé mezi vchodem a zastávkou. Čistý výpočet bez three.js, stav závisí jen na čase.
// DOLOŽENÉ: linka 119 tu měla konečnou (na nové letiště jela až od 4. 7. 1968), vůz Karosa ŠM 11 č. 5035, tabule STANICE AUTOBUSŮ, nástup předními dveřmi,
//   nástupiště vlevo od silnice při pohledu k výpravně (T3, Archiv DP, asi 1966). Skladba a místa aut u vchodu podle P3 (60. léta): dva vozy jako Škoda 1000 MB,
//   Octavia, malý Fiat 600 nebo Zastava, Tatra 603, velký tmavý sedan napříč u vchodu (nejspíš Volha).
// ODHAD: poloha zastávky (z T3 vychází čelo autobusu asi 140 až 160 m od věže na silnici k hlavní třídě), řady aut (P3: 27 a 18 m od fotografa), barvy aut.
// REŽIE: jízdní doby, interval, počty lidí, otočení autobusu na parkovišti, projíždějící auta. Jak se autobus otáčel, nevíme.
// Osy: s podél výpravny k jihovýchodu, q od ní na plochu, město je v záporném q (misto.js).
import {trasa,clamp,ease} from './obrat.js'
const los=(...k)=>{let h=2166136261;for(const c of k.join('~')){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}h^=h>>>13;h=Math.imul(h,1540483477);h^=h>>>15;return(h>>>0)/4294967296}
// rychlost po trase: omezená oblouky, plynulé rozjezdy a brzdění
class Ulice{constructor(b,{vmax=11,bok=1.5,a=.9,v0=0,v1=0,rozvor=2.4}={}){const c=this.c=trasa(b),n=Math.ceil(c.L),h=c.L/n,v=new Float64Array(n+1);this.w=rozvor;const sm=x=>{const A=c.at(x-.6),B=c.at(x+.6);return Math.atan2(B[1]-A[1],B[0]-A[0])};for(let i=0;i<=n;i++){let u=sm(Math.min(c.L,i*h+2))-sm(Math.max(0,i*h-2));u=Math.abs(u-Math.round(u/6.28319)*6.28319);v[i]=Math.min(vmax,Math.sqrt(bok*4/Math.max(u,1e-3)))}
  v[0]=Math.min(v[0],Math.max(.25,v0));v[n]=Math.min(v[n],Math.max(.25,v1));for(let i=1;i<=n;i++)v[i]=Math.min(v[i],Math.sqrt(v[i-1]**2+2*a*h));for(let i=n-1;i>=0;i--)v[i]=Math.min(v[i],Math.sqrt(v[i+1]**2+2*a*h));const t=[0];for(let i=1;i<=n;i++)t.push(t[i-1]+2*h/(v[i]+v[i-1]));Object.assign(this,{v,t,h,n,T:t[n],L:c.L})}
 x(u){if(u<=0)return[0,0];if(u>=this.T)return[this.L,0];let l=0,r=this.n;const t=this.t;while(r-l>1){const m=l+r>>1;t[m]<=u?l=m:r=m}const k=(u-t[l])/(t[r]-t[l]),d=t[r]-t[l];return[l*this.h+(this.v[l]*k+.5*(this.v[r]-this.v[l])*k*k)*d,this.v[l]+(this.v[r]-this.v[l])*k]}
 misto(x){const A=this.c.at(x-this.w/2),B=this.c.at(x+this.w/2),l=Math.hypot(B[0]-A[0],B[1]-A[1])||1;return{s:(A[0]+B[0])/2,q:(A[1]+B[1])/2,ds:(B[0]-A[0])/l,dq:(B[1]-A[1])/l}}
 pose(u){const[x,v]=this.x(u);return{...this.misto(x),v,x}}}
// ---- rozměry [délka, šířka, výška]: ŠM 11 podle imhd.sk (typ 1608), Octavia, 1000 MB, ostatní katalogové; rozvor autobusu odhad
export const AUTA={mb:[4.17,1.62,1.39],octavia:[4.065,1.6,1.43],t603:[5.065,1.91,1.53],fiat:[3.215,1.38,1.405],volha:[4.81,1.8,1.62],bus:[10.985,2.5,2.985]}
export const BUS={dvereP:1.0,dvereS:5.25,dvereZ:9.25,napravaP:2.47,rozvor:5.55,podlaha:.885}// vzdálenosti od čela vozu
// střed modelu je v půlce délky, trasa vede středem mezi nápravami
const BS=5.4925-(BUS.napravaP+BUS.rozvor/2)
// ---- silnice (osy z mapy 1966): hlavní a odbočka k výpravně; jezdí se vpravo
const H=[[330,-329],[150,-251],[4,-188],[-128,-131],[-191,-138]],pruh=(P,o)=>P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[p[0]-(b[1]-a[1])/l*o,p[1]+(b[0]-a[0])/l*o,26]})
const K_MESTU=pruh([...H].reverse(),2.2),OD_MESTA=pruh(H,2.2)
const naOse=(P,s)=>{for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i];if((s-a[0])*(s-b[0])<=0)return[s,a[1]+(b[1]-a[1])*(s-a[0])/(b[0]-a[0])]}}
// zastávka: nástupiště na straně k jihovýchodu, autobus čelem k městu
export const ZASTAVKA={celo:-150,s:28.72,nastupiste:{s:[30.15,33.2],q:[-173,-86],v:.13},tabule:[33.6,-151.5]}
const Z=ZASTAVKA,PRUH_TAM=23.9,ZAT=5.5,stop=[Z.s,Z.celo+BUS.napravaP+BUS.rozvor/2]
// ---- autobus: jeden vůz, který přijede, otočí se na parkovišti, vystoupí a nastoupí lidé, odjede
export const OBEH=420
const busTam=new Ulice([...OD_MESTA.slice(0,2),[...naOse(OD_MESTA,PRUH_TAM),11],[PRUH_TAM,-96,10],[13.2,-77,8],[13.2,-57.5,9.2],[32.4,-57.5,9.2],[32.4,-78,8],[Z.s,-96,10],stop],{vmax:11,bok:1.3,a:.8,rozvor:BUS.rozvor})
const busZpet=new Ulice([stop,[...naOse(K_MESTU,Z.s),9],...K_MESTU.slice(-2)],{vmax:11,bok:1.3,a:.8,rozvor:BUS.rozvor})
const PRIJEZD=60,STOJI=95,T1=PRIJEZD+busTam.T,T2=T1+STOJI
// ---- parkoviště: šikmá stání čelem k výpravně, vzdálenost řad podle P3
const UH=-20*Math.PI/180,SM=[Math.sin(UH),Math.cos(UH)],BARVY={mb:['#e9e6dc','#dfe3e2','#8fa5a2','#a9b59a','#b9483c','#d8c9a4'],octavia:['#aab0b0','#7f9aa6','#d9d3bf','#6f8a72','#9c4a3c'],t603:['#9aa0a2','#1d1f22','#5b6468'],fiat:['#e8e6de','#cfd8d6','#b4543f'],volha:['#1c1d20','#6d7679','#b8b7ab']}
const P3=[['mb',-11,-47.5,'#e9e6dc'],['mb',-14,-47.5,'#e6e4dc'],['fiat',-22,-47.5,'#e8e6de'],['t603',-25.5,-47.5,'#9aa0a2'],['octavia',-15.2,-57.5,'#aab0b0']]
export const STOJICI=(()=>{const o=P3.map(([druh,s,q,barva])=>({druh,s,q,barva,ds:SM[0],dq:SM[1],p3:1})),lampy=[[-13,-58],[9,-58],[-24,-36],[-2,-36],[20,-36]],dr=['mb','mb','octavia','mb','octavia','fiat','volha','mb','t603'];let n=0
 for(const[q,a,b,pl]of[[-47.5,-50,16.5,.74],[-57.5,-50,5,.42]])for(let s=a;s<=b;s+=2.75,n++){const r=los('auto',n);if(r>pl||o.some(c=>c.q===q&&Math.abs(c.s-s)<2.55)||lampy.some(l=>Math.hypot(l[0]-s,(l[1]-q)*.5)<2.1))continue;const druh=dr[Math.floor(los('druh',n)*dr.length)],B=BARVY[druh];o.push({druh,s,q:q+(los('q',n)-.5)*.5,barva:B[Math.floor(los('b',n)*B.length)],ds:SM[0],dq:SM[1]})}return o})()
// ---- velký tmavý sedan z P3: přijede k vchodu, čeká napříč, odjede k městu
const volTam=new Ulice([...OD_MESTA.slice(0,2),[...naOse(OD_MESTA,PRUH_TAM),9],[PRUH_TAM,-41.2,7],[-36,-41.2,4.9],[-36,-31.4,4.9],[-19.4,-31.4]],{vmax:13,bok:1.8,a:1.1,rozvor:2.7})
const volZpet=new Ulice([[-19.4,-31.4],[Z.s+.3,-31.4,7],[Z.s+.3,-90,10],[...naOse(K_MESTU,Z.s+.3),8],...K_MESTU.slice(-2)],{vmax:13,bok:1.8,a:1.1,rozvor:2.7})
const VOL={od:OBEH-50,stoji:250}// přijede půl cyklu mimo autobus
// ---- projíždějící auta na hlavní silnici
const PROJ=[new Ulice(OD_MESTA,{vmax:14,v0:14,v1:14,bok:3}),new Ulice(K_MESTU,{vmax:13,v0:13,v1:13,bok:3})],ROZESTUP=[37,29]
// kdy je který pruh hlavní silnice potřeba pro autobus nebo sedan (i odbočení přes protisměr), tehdy se projíždějící auto nepustí
const VOLNO=[[[PRIJEZD-14,PRIJEZD+46],[VOL.od-14,VOL.od+40]],[[PRIJEZD+14,PRIJEZD+46],[T2+4,T2+busZpet.T+6],[VOL.od+10,VOL.od+40],[VOL.od+volTam.T+VOL.stoji+8,VOL.od+volTam.T+VOL.stoji+volZpet.T+6]]]
const volno=(k,od,T)=>{const a=((od%OBEH)+OBEH)%OBEH;return VOLNO[k].every(([x,y])=>[-OBEH,0,OBEH].every(o=>a+T<x+o||a>y+o))}
// ---- lidé: od dveří pod stříškou kolem sloupů, podél parkoviště a po nástupišti
const DVERE=[-21,-24.4],cesta=q=>[DVERE,[-20.2,-26.6,1],[6.5,-26.6,2],[20,-33.5,4],[36.2,-38,4],[36.2,-80,3],[31.9,-89,3],[31.9,q]]
const LIDI=9,VYST=8,fronta=i=>[31.0+(los('fr',i)-.5)*.5,Z.celo+BUS.dvereP+1.0+i*.78]
const nast=Array.from({length:LIDI},(_,i)=>{const f=fronta(i),c=trasa([...cesta(f[1]+1.6).map(p=>[p[0],p[1],p[2]??1]),f]);return{i,f,c,v:1.22+.14*los('v',i)}}),vyst=Array.from({length:VYST},(_,i)=>({i,c:trasa([[30.75,Z.celo+BUS.dvereZ],...cesta(Z.celo+BUS.dvereZ+1.6).map(p=>[p[0],p[1],p[2]??1]).reverse().map((p,k,a)=>k===a.length-1?[DVERE[0],DVERE[1]]:p)]),v:1.25+.12*los('vv',i)}))
const jde=(c,x)=>{const A=c.at(x-.15),B=c.at(x+.15),l=Math.hypot(B[0]-A[0],B[1]-A[1])||1,m=c.at(x);return{s:m[0],q:m[1],ds:(B[0]-A[0])/l,dq:(B[1]-A[1])/l}}
const mod=(a,n)=>((a%n)+n)%n
const chodnik=(s,q)=>s>Z.nastupiste.s[0]&&s<Z.nastupiste.s[1]&&q>Z.nastupiste.q[0]&&q<Z.nastupiste.q[1]?Z.nastupiste.v:0
// stav v čase t (vteřiny): {vozy:[{id,druh,s,q,ds,dq,v,barva?,dvere?}], lide:[...]}
export function mesto(t){const vozy=[],lide=[],a=mod(t,OBEH),n=Math.floor(t/OBEH)
 // autobus
 if(a>=PRIJEZD&&a<T2+busZpet.T){const p=a<T1?busTam.pose(a-PRIJEZD):busZpet.pose(a-T2),d=ease((a-T1-.8)/1.6)*ease((T2-2-a)/1.6);vozy.push({id:'bus',druh:'bus',...p,s:p.s-p.ds*BS,q:p.q-p.dq*BS,dvere:a>T1&&a<T2?d:0})}
 // tmavý sedan
 {const b=mod(t-VOL.od,OBEH),T=volTam.T,S=T+VOL.stoji;if(b<S+volZpet.T){const p=b<S?volTam.pose(b):volZpet.pose(b-S);vozy.push({id:'sedan',druh:'volha',...p,barva:'#1c1d20'})}
  // řidič postává u vozu, dva muži u vchodu (jako na P3)
  if(b>T+4&&b<S-5)lide.push({id:'m|ridic',role:'u vchodu',s:-16.6,q:-30.0,ds:-.5,dq:-.86,y:0,k:'ceka',f:t})}
 lide.push({id:'m|u1',role:'u vchodu',s:-27.4,q:-26.4,ds:.3,dq:-.95,y:0,k:'stoj',f:t},{id:'m|u2',role:'u vchodu',s:-9.7,q:-24.9,ds:.9,dq:-.4,y:0,k:'ceka2',f:t+7},{id:'m|u3',role:'u vchodu',s:-8.9,q:-24.7,ds:-.85,dq:.5,y:0,k:'rozhled',f:t+3})
 // projíždějící
 PROJ.forEach((u,k)=>{const R=ROZESTUP[k],n0=Math.floor((t-u.T)/R);for(let j=n0;j<=t/R+1;j++){const od=j*R+los('proj',k,j)*R*.55;if(t<od||t>=od+u.T||los('jede',k,j)>.8||!volno(k,od,u.T))continue;const druh=['mb','octavia','mb','fiat','octavia','t603','volha'][Math.floor(los('pd',k,j)*7)],B=BARVY[druh];vozy.push({id:`p${k}${mod(j,9)}`,druh,...u.pose(t-od),barva:B[Math.floor(los('pb',k,j)*B.length)]})}})
 // kdo odjíždí: přichází do fronty během čekání na autobus, nastupuje předními dveřmi po jednom
 for(const p of nast){const T=p.c.L/p.v,nastup=T1+26+p.i*4.1;for(const m of[a,a-OBEH]){/* kdo jde až na příští autobus */const od=T1-38-(LIDI-1-p.i)*13-T+los('od',m===a?n:n+1,p.i)*6;if(m<od||m>=nastup+2.4)continue;const id=`m|n${p.i}`,x=(m-od)*p.v;if(x<p.c.L){const e=jde(p.c,x),o=.6*ease(x/5)*ease((p.c.L-x)/2.2),s=e.s-e.dq*o,q=e.q+e.ds*o;lide.push({id,role:'cestující',...e,s,q,y:chodnik(s,q),k:'chuze2',f:x});break}
   // fronta popojde, jakmile ten před ním nastoupí
   const krok_=clamp((m-T1-26)/4.1,0,p.i),c0=Math.floor(krok_),po=c0+ease((krok_-c0)/.45),q=p.f[1]-po*.78,s=p.f[0];if(m<nastup){const hyb=m>T1+26&&krok_-c0<.45&&c0<p.i;lide.push({id,role:'cestující',s,q,ds:m>T1+20?-.35:-.1,dq:-.94,y:Z.nastupiste.v,k:hyb?'chuze2':['stoj','ceka','ceka2'][p.i%3],f:hyb?po*.78:t+p.i*3})}
   else{const u=(m-nastup)/2.4;lide.push({id,role:'cestující',s:p.f[0]-u*1.9,q:Z.celo+BUS.dvereP+1-ease(u*1.6),ds:-1,dq:-.15,y:Z.nastupiste.v+ease((u-.25)/.5)*(BUS.podlaha-Z.nastupiste.v),k:'chuze2',f:u*2.2})}break}}
 // kdo přijel: vystupuje zadními dveřmi
 for(const p of vyst){const T=p.c.L/p.v;for(const m of[a,a+OBEH]){const od=T1+3+p.i*2.6+los('vy',m===a?n:n-1,p.i)*.6,u=m-od;if(u<-1.3||u>=T)continue;if(u<0){const w=(u+1.3)/1.3;lide.push({id:`m|v${p.i}`,role:'cestující',s:29.4+w*1.35,q:Z.celo+BUS.dvereZ,ds:1,dq:0,y:Z.nastupiste.v+(1-ease(w*1.3))*(BUS.podlaha-Z.nastupiste.v),k:'chuze2',f:w*1.4});break}const e=jde(p.c,u*p.v),o=(.45+(p.i%2)*.5)*ease(u/4)*ease((T-u)/4);lide.push({id:`m|v${p.i}`,role:'cestující',...e,s:e.s-e.dq*o,q:e.q+e.ds*o,y:chodnik(e.s-e.dq*o,e.q+e.ds*o),k:'chuze2',f:1.4+u*p.v});break}}
 return{vozy,lide}}
export const casy={T1,T2,OBEH}
