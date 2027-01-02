// Plocha v květnu 1968: každý stroj a každý člověk má svoje místo, odjede odtud k letadlu a zase se vrátí. Nic se neobjevuje ani nemizí na otevřené ploše.
// Čistý výpočet bez three.js, stav závisí jen na čase (zkoušky: nova/tools/ruzyne1968/plocha.mjs).
// DOLOŽENÉ je podle fotografie F1 jen to, CO u letadel stálo a kde zhruba (schody, skříně, vozík u podvozku, světlý vůz, dvě soupravy s kufry).
// REŽIE: trasy, pořadí, počty lidí, minuty, odstavná místa u zábrany i to, že kufry končí a začínají u budovy.
// Kdo kde stojí a jak dlouho, určuje provoz LETADEL (provoz68.js). Osy: s podél výpravny k jihovýchodu, q od ní na plochu (misto.js).
import * as Pr from './provoz68.js'
import LISTY from './data/letadla68.json'
import {kontakt} from './kontakty.js'
import {SCHODY,VOZIK,PLOSINA,trasa,souprava,Jizda,rozjezd,ruce,slot,naSchodech,clamp,mix,ease,KUS,TAKT,T5,BERE,DAVA,ROZTEC} from './obrat.js'
export const DELKA={};for(const k in LISTY)DELKA[LISTY[k].kontakt.typ]=LISTY[k].delka
export const typ=klic=>klic.split('|')[0]
const los=(...k)=>{let h=2166136261;for(const c of k.join('~')){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}h^=h>>>13;h=Math.imul(h,1540483477);h^=h>>>15;return(h>>>0)/4294967296}
// jízdní pruhy před zábranou, jezdí se vpravo: schody a vozy k severozápadu po 50, k jihovýchodu po 54 (konec křídel první řady je na 57),
// soupravy s kufry blíž k zábraně, 32,5 a 36,5
const TAM=50,ZPET=54,VT=32.5,VZ=36.5,PRED=-170// s před zastavením letadla začíná jeho obsluha
// ---- odstavná místa: [druh, stání, pořadí, s]; střed vozu, předek k ploše
const QP=43.4,ROZ=3.9,mista=(s0,l)=>{let s=s0;return l.map(([druh,m,i])=>{const w=druh==='siroke'?3.1:ROZ/2;s+=w;const o={druh,m,i,s,q:druh==='siroke'?41:QP,id:druh+m+i};s+=w;return o})}
export const VOZY=[{druh:'skrin',m:'A1',i:0,s:-104,q:QP,id:'skrinA10',zapad:1},...mista(12,[['zdvih','B1',0],['kombi','B1',0],['nizke','A1',0],['nizke','A1',1],['skrin','B1',0],['vysoke','B1',0],['vysoke','B1',1],['nizke','B1',0],['nizke','B1',1]]),
 ...mista(149,[['skrin','A2',0],['nizke','A2',0],['nizke','A2',1],['skrin','B2',0],['siroke','B2',0],['siroke','B2',1],['nizke','B2',0],['nizke','B2',1]])]
// osa kol od počátku modelu (u schodů je počátek na prahu) a rozvor
const stredKol=d=>SCHODY[d]?SCHODY[d].L-.12-SCHODY[d].zakladna/2:0,ROZVOR={skrin:2.4,zdvih:1.2,kombi:2.45,vysoke:2.5,nizke:2.3,siroke:3.2}
// ---- stání: nahoru a dolu jsou sloupce, kterými se před přídí jezdí k letadlu a zpátky
const ST={A1:{r:'A',nahoru:-11,nahoru2:-6.5,dolu:-9.5,zapad:1,skrin:[-19,72],skrinVen:5,g:1,bay:[13,17]},B1:{r:'B',nahoru:1.5,dolu:6.5,skrin:[-1.6,111],skrinVen:14,g:1,bay:[18,21.5]},A2:{r:'A',nahoru:124,dolu:130,skrin:[119,72],skrinVen:132,g:-1,bay:[11,14.5]},B2:{r:'B',nahoru:126,dolu:131.5,skrin:[119.6,118.6],skrinVen:136,g:-1,bay:[18,21.5]}}
for(const m in ST)Object.assign(ST[m],{s0:Pr.MISTA[m].s,q0:Pr.MISTA[m].q})
// soupravy z fotografie F1: odjíždějící kufry z Caravelly a naložená souprava, která čeká na Tupolev. [s,q,ds,dq] plošiny
export const F1={ven:[-12.7,70.2,.64,-.768],ceka:[-17.1,65,-.89,-.456]}
const parkuj=(h,z=h.zapad?-7:7,l=h.zapad?48.5:ZPET)=>({b:[[h.s+z,l],[h.s,l,5],[h.s,h.q]],zpet:true,v:1.3})
// cesty jednoho stroje k letadlu a zpátky
function cesty(h,S,x){const st=SCHODY[h.druh],v=st?1.6:2.6,o={v,rozvor:ROZVOR[h.druh],bok:st?1.75:0},lt=h.zapad?47.1:TAM,start=[[h.s,h.q],[h.s,lt,3]]
 if(st){const{sd,qd,i}=x,zc=stredKol(h.druh)
  if(x.zprava)/* Il-14: dveře má vpravo, schody objedou ocas */return[new Jizda([{b:[...start,[-54,TAM,5],[-54,92.6,5],[sd,92.6,4],[sd,qd+zc]]}],o),new Jizda([{b:[[sd,qd+zc],[sd,92.6,3.4],[sd+5,92.6]],zpet:true,v:1.2},{b:[[sd+5,92.6],[-54,92.6,5],[-54,ZPET,5],[h.s+7,ZPET]]},parkuj(h)],o)]
  const cil=[sd,qd-zc]
  if(S.r==='A')return[new Jizda([{b:[...start,[sd,TAM,5],cil]}],o),new Jizda([{b:[cil,[sd,ZPET,5],[sd-9,ZPET]],zpet:true,v:1.3},{b:[[sd-9,ZPET],[h.s+7,ZPET]],v:1.9},parkuj(h)],o)]
  // druhá řada: přední dveře zpříma kolem přídě, zadní uličkou mezi konci křídel
  const sl=S.g>0?(i?-1.5:sd):127,ul=S.g>0?(i?87.5:0):98.4,dolu=S.g>0?3:127,qc=S.g>0?(i?90:96.5):98.4
  const tam=S.g>0&&!i?[...start,[sd,TAM,5],cil]:[...start,[sl,TAM,5],[sl,ul,5],[sd,ul,4.5],cil]
  return[new Jizda([{b:tam}],o),new Jizda([{b:[cil,[sd,qc,5],[sd-9,qc]],zpet:true,v:1.3},{b:[[sd-9,qc],[dolu,qc,6],[dolu,ZPET,6],[h.s+7,ZPET]],v:1.9},parkuj(h)],o)]}
 if(h.druh==='kombi')return[new Jizda([{b:[...start,[-7.4,TAM,5],[-7.4,96,6],[-11.6,106.4]]}],o),new Jizda([{b:[[-11.6,106.4],[-7.6,96.2,5],[-16,94.6]],zpet:true,v:1.6},{b:[[-16,94.6],[6,94.6,6],[6,ZPET,6],[h.s+7,ZPET]]},parkuj(h)],o)]
 const[sf,qf]=h.druh==='zdvih'?[-14.4,103.6]:S.skrin,sx=h.druh==='zdvih'?4:S.skrinVen
 return[new Jizda([{b:[...start,[sf+5.5,lt,4.5],[sf+5.5,qf,4.5],[sf+14,qf]]},{b:[[sf+14,qf],[sf,qf]],zpet:true,v:1.4}],o),new Jizda([{b:h.zapad?[[sf,qf],[-9.5,qf,5],[-9.5,48.5,5],[h.s-7,48.5]]:[[sf,qf],[sx,qf,5],[sx,ZPET,5],[h.s+7,ZPET]]},parkuj(h)],o)]}
// ---- souprava: plošina se stojícím řidičem a jeden vozík. Jízdy za sebou: [kdy vyrazit, cesta, odkud, kam]; kam < odkud je couvání (jen po přímce).
const ROZSAH=3.505// střed plošiny od středu vozíku, když jedou rovně
class Cesta{constructor(b){this.c=trasa(b);this.L=this.c.L;this.vl=souprava(this.c,1)}
 misto(x){const[p,w]=this.vl(x),f=c=>({s:c.a,q:c.b,ds:c.da,dq:c.db,oj:c.oj});return[f(p),f(w)]}
 najdi(s,q,ds,dq){let b=0,e=1e9;for(let x=0;x<this.L;x+=.05){const[w]=this.misto(x),d=Math.hypot(w.s-s,w.q-q)+(w.ds*ds+w.dq*dq<.85?50:0);if(d<e){e=d;b=x}}return b}}
const VV=2.9,trva=(l,v=VV)=>rozjezd(Math.abs(l),v,.6).T
class Vlak{constructor(z){let j=0;this.z=z.map(([od,c,x0,x1])=>{const l=Math.abs(x1-x0),r=rozjezd(l,x1<x0?1.5:VV,.6),o={od,c,x0,z:x1<x0?-1:1,r,do:od+r.T,j};j+=l;return o})}
 stav(t){let i=0;while(i<this.z.length-1&&t>=this.z[i+1].od)i++;const z=this.z[i],e=z.r.x(t-z.od),v=(z.r.x(t-z.od+.05)-z.r.x(t-z.od-.05))*10*z.z;let kol=0;for(const y of this.z)kol+=y.z*y.r.x(t-y.od);return{v:t>z.od&&t<z.do?v:0,l:z.c.misto(z.x0+z.z*e),kol}}}
// ---- chůze po lomené cestě se zaoblenými rohy
class Chuze{constructor(b,v=1.4){this.c=trasa(b.map(p=>[p[0],p[1],p[2]??1.2]));this.v=v;this.T=this.c.L/v}
 v_(x){const A=this.c.at(x-.12),B=this.c.at(x+.12),l=Math.hypot(B[0]-A[0],B[1]-A[1])||1,m=this.c.at(x);return{s:m[0],q:m[1],ds:(B[0]-A[0])/l,dq:(B[1]-A[1])/l}}}
// člověk s programem: [[od, 'stoj', s,q,ds,dq,klip] | [od, Chuze]]
const clovek=(pr,t)=>{let i=0;while(i<pr.length-1&&t>=pr[i+1][0])i++;const p=pr[i];if(p[1]instanceof Chuze){const x=clamp((t-p[0])*p[1].v,0,p[1].c.L);if(x<p[1].c.L)return{...p[1].v_(x),k:'chuze',f:x};const e=p[1].v_(p[1].c.L-.2),[s,q]=p[1].c.at(p[1].c.L);return{...e,s,q,k:'stoj',f:t}}return{s:p[2],q:p[3],ds:p[4],dq:p[5],k:p[6],f:p[7]==='od'?t-p[0]:t}}
const HA=[-16.4,9],PA=[-16.4,30],HB=[-13.4,9],PB=[-12.9,30]/* prosklený díl haly k ploše končí na q 9,5 */,VA=[[42.6,-1.2],[43.4,8.6],[64,8.6]],VB=[[44.6,-1.2],[45.2,5.6],[67.5,5.6]]/* vstup k ploše ve spojovacím dílu (KULISY, mapa 1966 a P4), pak podél jihovýchodního bloku */
// pěší cesta od budovy k patě schodů
function pesky(m,S,x){const{sd,pata,i}=x;if(x.zprava)return[HA,PA,[-30,46],[-51.5,60],[-51.5,86],[sd-1,89,1.5],[sd,pata]]
 if(m==='A1')return[HA,PA,[mix(-16.4,sd,.75),50],[sd,pata-5,2],[sd,pata]]
 if(m==='B1')return i?[HB,PB,[-3.6,40],[-4.8,52],[-5,87],[-11,95],[-22,96.4],[sd,pata-4,2],[sd,pata]]:[HB,PB,[-3.6,40],[-4.8,52],[-5.4,93],[sd,pata]]
 if(m==='A2')return[...VA,[64,42],[sd-4,42],[sd,pata-7,2],[sd,pata]]
 return[...VB,[67.5,45.5],[136,45.5,3],[136,96],[sd+6,pata-5.5],[sd,pata-2],[sd,pata]]}
// ---- plán jednoho stání: časy jsou vteřiny od zastavení, D je doba stání
const plany=new Map()
export function plan(m,ty,D){const kl=m+ty;if(plany.has(kl))return plany.get(kl);const S=ST[m],K=kontakt(ty),N=K.naklad,o={m,S,K,D,ty,vozy:new Map(),lidi:[],kufry:N.a>0}
 const b2=(a,b)=>[S.s0-b,S.q0+a]
 // schody ke každým dveřím, které nemají vlastní
 const dv=K.dvere.filter(d=>d.schody!=='vlastni'),otevri=dv.some(d=>d.a>0)?50:28,zavri=D-93
 o.dvere={od:otevri,do:zavri,i:dv.map(d=>K.dvere.indexOf(d))}
 dv.forEach((d,i)=>{const h=VOZY.find(v=>v.m===m&&v.druh===d.schody&&v.i===i)||VOZY.find(v=>v.m===m&&v.druh==='nizke'&&v.i===i),sd=S.s0-d.b,qd=S.q0+d.a,zprava=d.a>0,z=zprava?1:-1,st=SCHODY[h.druh],x={sd,qd,i,zprava,pata:qd+z*st.L},[tam,zp]=cesty(h,S,x),dojel=zprava?44:22+(dv.length-1-i)*3
  o.vozy.set(h.id,{h,tam,zp,od:dojel-tam.T,ven:D-84+(dv.length-1-i)*5+(h.id.startsWith('nizkeB1')?8:0),vyska:d.prah})
  // cestující: nejdřív všichni ven předními dveřmi, až potom druzí dovnitř zadními (kde jsou jen jedny, těmi samými)
  const c=new Chuze(pesky(m,S,x).map(p=>[p[0],p[1],p[2]??3]),1.22),T=c.T
  const je=j=>dv.length<2||i===j,nn=m==='B1'?9:12
  for(let k=0;k<nn;k++){const r=los(ty,m,i,k),z_={i,c,st,druh:h.druh,h:d.prah,sd,qd,z};if(je(0))o.lidi.push({...z_,id:`v${i}${k}`,ven:true,od:otevri+6+k*2.05+r*1.25});if(je(1))o.lidi.push({...z_,id:`d${i}${k}`,ven:false,od:(m==='B1'?Math.max(107+T-32,160):143)+k*2.05+r*1.25-T})}})
 for(const[druh,dojel,ven]of[['skrin',{A1:8,B1:74,A2:56,B2:64}[m],{A1:D-(ty==='Comet 4C'?58:51),A2:D-46}[m]||D-100],['zdvih',16,D-112],['kombi',35,D-132]]){const h=VOZY.find(v=>v.m===m&&v.druh===druh);if(!h||druh!=='skrin'&&!ty.startsWith('Tu-104'))continue;const[tam,zp]=cesty(h,S);o.vozy.set(h.id,{h,tam,zp,od:dojel-tam.T,ven})}
 // ---- zavazadla. Nakladač A bere z vozu, B podává dovnitř; oba hledí k ocasu. Souprava přijede před příď a k dveřím prostoru rovně zacouvá.
 const aV=N.a+.10+2*ROZTEC+.28,g=S.g,bay=S.bay;o.N=N;o.aV=aV
 // vozík nesmí zasahovat do vrtule: u Il-18 stojí o metr blíž k přídi a nakladač dojde
 const bV=K.motor.reduce((x,[a,b,r])=>r>2&&Math.abs(a-aV)<r+.7?Math.min(x,b-.5-VOZIK.L/2):x,N.b)
 if(o.kufry){const qL=S.q0+aV,sw=S.s0-bV+ROZSAH,W=S.zapad,n2=S.nahoru2??S.nahoru,ot=S.nahoru+11.5,ot2=n2+11.5,lt=W?45:g>0?VT:VZ,lz=W?41.5:g>0?VZ:VT,ven=q=>W?[[-76,q],[-62,q,4],[-62,lt,5]]:g>0?[[44,q],[56,q,4],[56,lt,5]]:[[91,q],[80,q,4],[80,lt,5]],domu=q=>W?[[-90,lz,4],[-90,q,4],[-76,q]]:g>0?[[33,lz,4],[33,q,4],[44,q]]:[[106,lz,4],[106,q,4],[91,q]],bod=(p,l)=>[p[0]+p[2]*l,p[1]+p[3]*l],k=[[S.nahoru,qL,4],[ot,qL]],k2=[[n2,qL,4],[ot2,qL]]
  const primka=new Cesta([[sw-12,qL],[ot2,qL]]),zpet=[primka,ot-sw+12,12],zpet2=[primka,ot2-sw+12,12],tamP=new Cesta([...ven(bay[0]),[S.nahoru,lt,5],...k]),F=m==='B1'?F1.ceka:null
  const tamQ=new Cesta(F?[...ven(bay[1]),[4.5,lt,5],[...bod(F,(4.5-F[0])/F[2]),6],[...bod(F,7.5),4],[F[0]+F[2]*7.5,57,3],[S.nahoru,57,5],...k2]:[...ven(bay[1]),[n2,lt,5],...k2])
  const V1=F1.ven,l0=(qL-V1[1])/V1[3],domuP=new Cesta(m==='A1'?[[sw,qL],[...bod(V1,l0),3],[...bod(V1,4.6),4],[bod(V1,4.6)[0],lz,5],...domu(bay[0])]:[[sw,qL],[S.dolu,qL,5],[S.dolu,lz,5],...domu(bay[0])]),domuQ=new Cesta([[sw,qL],[S.dolu,qL,5],[S.dolu,lz,5],...domu(bay[1])])
  const Tz2=trva(ot2-sw,1.5),Tz=trva(ot-sw,1.5),T1=trva(tamP.L),vyloz=Math.max(52,24+Tz);o.vyloz=vyloz;const hot=vyloz+(KUS-1)*TAKT+6.5,z0=vyloz-3-Tz
  const P=m==='A1'?(()=>{const x=domuP.najdi(...V1);return[[z0-1-T1,tamP,0,tamP.L],[z0,...zpet],[hot+2,domuP,0,x],[268,domuP,x,domuP.L]]})():[[z0-1-T1,tamP,0,tamP.L],[z0,...zpet],[hot+2,domuP,0,domuP.L]]
  // druhá souprava čeká ve sloupci u zábrany, nebo (pro Tupolev) na místě z fotografie, a jede, až první odjede a je volno
  const h=W?tamQ.najdi(-13,lt,1,0):tamQ.najdi(S.nahoru,F?84:m==='A2'?44:39.5,0,1),vj=Math.max(hot+9,m==='A1'?166:m==='B2'?152:0),z1=vj+trva(tamQ.L-h)+1;o.naloz=z1+Tz2+3;const kq=o.kq=m==='A1'?8:KUS,hot2=o.naloz+(kq-1)*TAKT+6.5,odj=Math.max(hot2+2,m==='A1'?273:m==='A2'?284:m==='B1'?283:0);o.odj=odj;let Q
  if(F){const f=tamQ.najdi(...F);Q=[[-46-trva(f),tamQ,0,f],[95,tamQ,f,h]]}else Q=[[m==='A1'?110-trva(h):vj-28-trva(h),tamQ,0,h]];Q.push([vj,tamQ,h,tamQ.L],[z1,...zpet2],[odj,domuQ,0,domuQ.L])
  o.vlaky=[new Vlak(P),new Vlak(Q)];o.hot=hot;o.hot2=hot2;o.bV=bV
  // ---- dva nakladači: od odstavných míst k letadlu a zpátky
  const aA=aV-.30-ruce(BERE)[0],aB=aA-ROZTEC,zt=ruce(BERE)[2],bS=N.b-zt;Object.assign(o,{aA,aB,bS});const vs={A1:-7,B1:7.4,A2:122.8,B2:122.4}[m]
  o.nak=[0,1].map(i=>{const dom=[...DOMA[m][i]],a=i?aB:aA,pr=b2(a,1.5),cil=b2(a,bS),cst=[[...dom,dom[2]],[vs+i*.7+(S.g>0?1:3),47.4],[vs+i*.7,58],b2(1.9-i*.9,-4.6-i*.5),pr,cil],tam=new Chuze(cst),zp=new Chuze([...cst].reverse()),jde=Math.max(hot2+2,m==='A1'?285:odj+(m==='A2'?6:2))+i*2;return[[PRED,'stoj',dom[0],dom[1],DOMA.d[i][0],DOMA.d[i][1],i?'ceka':'stoj'],[vyloz-6+i-tam.T,tam],[vyloz-6+i,'stoj',...cil,-1,0,'stoj'],[hot+1,'stoj',...cil,-1,0,i?'ceka2':'ceka'],[jde,zp],[jde+zp.T,'stoj',dom[0],dom[1],DOMA.d[i][0],DOMA.d[i][1],i?'ceka':'stoj']]})}
 if(N.a<0&&S.zapad)nosici(o,S,K,D)
 // ---- návraty na odstavná místa jeden po druhém: kdo by přijel moc brzy, počká po vycouvání
 {let kdy=-1e9;for(const u of[...o.vozy.values()].filter(u=>!u.h.zapad).map(u=>({u,t:u.ven+u.zp.u.at(-1).od})).sort((a,b)=>a.t-b.t)){const d=Math.max(0,kdy+(m==='A1'?29:24)-u.t);if(d)u.u.zp.u.length>2?u.u.zp.pauza(d):u.u.ven+=d;kdy=u.t+d}}
 // ---- mechanik: klíny u příďového kola, pak stojí u přídě, před odjezdem klíny pryč a z bezpečného místa se dívá
 {const dom=DOMA[m][2],kl=K.kola[0],ven={A1:-8,B1:8.8,A2:123.6,B2:123.4}[m],ce=[[...dom],[ven+(S.g>0?1:3),47.8],[ven,58],b2(-1.3,-4.4),b2(-1.1,-1),b2(-kl[2]-.35,kl[1])],tam=new Chuze(ce),us=b2(-1.9,.9),k1=new Chuze([ce[5],ce[4],us]),k2=new Chuze([us,ce[4],ce[5]]),klid={A1:[-8,47.4],A2:[130,47.4],B1:[6.8,91],B2:[134.5,93]}[m],pryc=new Chuze([ce[5],ce[4],b2(-1.5,-5),[klid[0],klid[1]+4],klid]),z=new Chuze(S.r==='A'?[klid,[dom[0]-2.5,44.6],dom]:[klid,[klid[0],58],dom])
  const t1={A1:6,B1:-6,A2:6,B2:-14}[m]+tam.T,st=(t,p,d,k,x)=>[t,'stoj',p[0],p[1],d[0],d[1],k,x];o.mech=[st(PRED,dom,[0,1],'ceka2'),[t1-tam.T,tam],st(t1,ce[5],[0,1],'ohne','od'),[t1+9,k1],st(t1+9+k1.T,us,[-.8,-.6],'rozhled'),[D-56-k2.T,k2],st(D-56,ce[5],[0,1],'ohne','od'),[D-48,pryc],st(D-48+pryc.T,klid,S.r==='A'?[.3,.95]:[.3,.95],'rozhled'),[D+22,z],st(D+22+z.T,dom,[0,1],'ceka2')]}
 plany.set(kl,o);return o}
// ---- Il-14: nákladová dvířka má vlevo za křídlem a skoro tři metry nad zemí, ze země se tam kufr nepodá. Dva muži nosí kufry po jednom v ruce po druhých nízkých schodech,
// souprava stojí vedle jejich paty. Tenhle způsob nakládky je REŽIE, doklad pro Ruzyni nemáme.
const NOS=6,NS=.72,NV=1.3,UVNITR=2,UVOZU=2.4,NL=.27,KU=.95
function nosici(o,S,K,D){const N=K.naklad,sd=S.s0-N.b,qd=S.q0-1.29,h=VOZY.find(v=>v.id==='nizkeA11'),st=SCHODY.nizke,[tam,zp]=cesty(h,S,{sd,qd,i:0}),pata=qd-st.L,sc=sd-3.3,qv=pata-4.1,nahoru=sd-10.2,vrch=pata-.2
 // jedna dlouhá smyčka: od budovy, sloupcem nahoru, za patou schodů otočit a dolů ke schodům, pak zpátky k budově
 const smyc=(q,n)=>{const c=new Cesta([[-76,q],[-62,q,4],[-62,45,5],[nahoru,45,5],[nahoru,vrch,3.45],[sc,vrch,3.45],[sc,41.5,4],[-90,41.5,4],[-90,q,4],[-76,q]]);return{c,x:c.najdi(sc,qv-ROZSAH,0,-1),w:c.najdi(-55,45,1,0)}},A=smyc(S.bay[0]),B=smyc(S.bay[1])
 const misto_=j=>[sc+VOZIK.W/2+.42,qv-slot(j).l],cesty_=j=>[0,1].map(dolu=>{const p=misto_(j),l=dolu?NL:-NL,b=[p,[sd+l-(dolu?0:.1),pata-1.0,.8],[sd+l,pata]];return new Chuze(dolu?b.reverse():b,NV)}),C_=[...Array(NOS).keys()].map(cesty_)
 const Ts=Math.hypot(st.L-st.podesta,N.prah)/NS,Tp=(st.podesta+.5)/1.1,tz=Math.max(...C_.map(c=>Math.max(c[0].T,c[1].T))),cyk=2*(tz+Ts+Tp)+UVNITR+UVOZU,prace=cyk*(NOS/2+.5)
 const z0=45,ven=z0+prace+1,z1=ven+9+trva(B.x-B.w)+3,odj=z1+prace+1
 o.vlaky2=[new Vlak([[26-trva(A.x),A.c,0,A.x],[ven,A.c,A.x,A.c.L]]),new Vlak([[95-trva(B.w),B.c,0,B.w],[ven+9,B.c,B.w,B.x],[odj,B.c,B.x,B.c.L]])]
 o.vozy.set(h.id,{h,tam,zp,od:31-tam.T,ven:odj+4,vyska:N.prah});o.dvirka={od:z0-4,do:odj+2}
 o.nosi={sd,qd,pata,st,N,C_,misto_,Ts,Tp,tz,cyk,prace,z:[z0,z1]}
 o.nak=[0,1].map(i=>{const dom=DOMA.A1[i],p=misto_(i*3),q=misto_(i*3+2),cst=c=>[[...dom,dom[2]],[3+i*.8,47.4],[-20,51.6+i*.8,4],[sd+2.2+i*.7,58,3],[sd+.4+i*.5,pata-5.4,2],c],tam=new Chuze(cst(p)),zp=new Chuze(cst(q).reverse()),dal=odj+14+i*2.5;return[[PRED,'stoj',dom[0],dom[1],DOMA.d[i][0],DOMA.d[i][1],i?'ceka':'stoj'],[z0-4+i*2-tam.T,tam],[z0-4+i*2,'stoj',...p,-1,0,'stoj'],[z0+prace,'stoj',...q,-1,0,i?'ceka2':'ceka'],[dal,zp],[dal+zp.T,'stoj',dom[0],dom[1],DOMA.d[i][0],DOMA.d[i][1],i?'ceka':'stoj']]})}
// kde je nosič i v čase a: null, když zrovna nenosí; u = uvnitř letadla; nese = číslo kufru, pk = 0 na voze až 1 v ruce
function nosic(P,i,a){const R=P.nosi;for(const n of[0,1]){const u=a-R.z[n]-i*R.cyk/2;if(u<0||u>=R.cyk*NOS/2)continue;const k=Math.floor(u/R.cyk),j=i*3+k,tu=R.tz+R.Ts+R.Tp;let w=u-k*R.cyk
  // pohyb mezi vozem a dvířky: x vteřin od vozu
  const jde=(x,c,dolu,nese)=>{const cg=c[dolu].c.L/NV;/* kratší cesta: o to déle počká u vozu */x-=R.tz-cg;if(x<0){const p=R.misto_(C.indexOf(c));return{s:p[0],q:p[1],ds:-1,dq:0,y:0,k:'stoj',f:a,nese,pk:1}}
   if(x<cg){const e=c[dolu].v_(dolu?c[dolu].c.L-x*NV:x*NV),z=dolu?-1:1;return{s:e.s,q:e.q,ds:e.ds,dq:e.dq,y:0,k:'chuze',f:dolu?100-x*NV:x*NV,nese,pk:1}}
   const r=x<cg+R.Ts?R.st.L-(x-cg)/R.Ts*(R.st.L-R.st.podesta):R.st.podesta-(x-cg-R.Ts)*1.1;if(r<-.25)return{u:1,nese};const d=dolu?-1:1;return{s:R.sd+(dolu?NL:-NL),q:R.qd-r,ds:0,dq:d,y:naSchodech('nizke',R.N.prah,r),k:'chuze2',f:x*NV*.9*d+100,nese,pk:1}},C=R.C_,uv=(jj,nese,pk)=>{const p=R.misto_(jj);return{s:p[0],q:p[1],ds:-1,dq:0,y:0,k:'stoj',f:a,nese,pk}}
  if(!n){const od=k?j-1:j;if(w<tu)return jde(w,C[od],0,-1);w-=tu;if(w<UVNITR)return{u:1,nese:j};w-=UVNITR;if(w<tu)return jde(tu-w,C[j],1,j);w-=tu;return uv(j,w<.9?j:-1,1-ease(w/.9))}
  const dal=k<2?j+1:j;if(w<UVOZU)return uv(j,w>UVOZU-1?j:-1,ease((w-UVOZU+1)/.9));w-=UVOZU;if(w<tu)return jde(w,C[j],0,j);w-=tu;if(w<UVNITR)return{u:1,nese:-1};return jde(tu-(w-UVNITR),C[dal],1,-1)}
 return null}
// které kufry už jsou na voze (n = 0 vykládka, 1 nakládka)
const naVozeNos=(P,n,j,a)=>{const R=P.nosi,i=j>=3?1:0,k=j-i*3,t0=R.z[n]+i*R.cyk/2+k*R.cyk;return n?a<t0+UVOZU-1:a>=t0+R.cyk-UVOZU+.9}
// kde postávají, když není co dělat: dva nakladači a mechanik každého stání
const DOMA={A1:[[10.3,46.6],[11.2,47.2],[12.3,44.5]],B1:[[8.6,39.9],[9.8,39.4],[10.9,40]],A2:[[145.2,46.6],[146.1,47.2],[144.1,45.1]],B2:[[145.8,39],[144.6,40.2],[146.9,40]],d:[[.6,.8],[-.8,-.3]]}
for(const m of Pr.PORADI)for(const p of DOMA[m])p.push(1.2)
// ---- kdo se právě obsluhuje: poslední letadlo, jehož obsluha už začala
export function sluzba(m,t,je){const x=Pr.PORADI.indexOf(m),f=j=>{const k=Pr.kdo(j,je),l=Pr.let68(j,DELKA[typ(k)]);return{j,klic:k,ty:typ(k),Z:l.stoji,E:l.vyjede}};let j=x+4*Math.floor((t-x*Pr.KROK-240-PRED)/(4*Pr.KROK)),p=f(j);for(let n=f(j+4);t>=n.Z+PRED;n=f(j+4)){j+=4;p=n}while(t<p.Z+PRED){j-=4;p=f(j)}return p}
// plány všech typů dopředu (po jednom), aby se nepočítaly až při příjezdu letadla
export const predem=()=>Pr.PORADI.flatMap(m=>[...new Set(Pr.KDO[m].map(typ))].map(ty=>()=>{const f=Pr.let68(Pr.PORADI.indexOf(m),DELKA[ty]);plan(m,ty,f.vyjede-f.stoji)}))
// při odchodu z roku 1968: plány se příště spočítají znovu
export const zapomen=()=>{plany.clear();nn.clear()}
// ---- stav celé plochy v čase t
export function plocha(t,je){const o={vozy:[],lide:[],kufry:[],dvere:[],dvirka:[]};for(const m of Pr.PORADI)stani(m,t,je,o);return o}
function stani(m,t,je,o){const p=sluzba(m,t,je),a=t-p.Z,P=plan(m,p.ty,p.E-p.Z),S=P.S,b2=(x,y)=>[S.s0-y,S.q0+x],id=m+'|'
 // ---- stroje
 for(const h of VOZY){if(h.m!==m)continue;const u=P.vozy.get(h.id),st=SCHODY[h.druh];let q={s:h.s,q:h.q,ds:0,dq:1,jede:0,v:0},zd=0,jede=false;if(u){if(a>=u.ven){q=u.zp.pose(a-u.ven);jede=a<u.ven+u.zp.T;zd=u.zp.u[0].r.x(a-u.ven);zd=1-clamp((zd-1.5)/4)}else if(a>=u.od){q=u.tam.pose(a-u.od);jede=a<u.od+u.tam.T;const c=u.tam.u.at(-1);zd=clamp(1-(c.c.L-q.x-1)/6)}}
  const v={id:h.id,druh:h.druh,m,...q,v:jede?q.v:0};if(st){v.h=mix(st.hp,u?u.vyska:st.hp,ease(zd));v.dokov=!!u&&a>=u.od+u.tam.T&&a<u.ven;const zc=stredKol(h.druh);v.s0=q.s+q.ds*zc;v.q0=q.q+q.dq*zc
   // obsluha schodů jde vedle nich, na místě stojí u paty
   const bs=1.75,zz=-.4,ps=q.s+q.dq*bs+q.ds*zz,pq=q.q-q.ds*bs+q.dq*zz;let d=[q.ds,q.dq];if(jede&&q.v<0)d=[-q.ds,-q.dq];o.lide.push({id:'obsluha'+h.id,role:'obsluha schodů',s:ps,q:pq,ds:d[0],dq:d[1],y:0,k:jede&&Math.abs(q.v)>.05?'chuze':'ceka',f:jede&&Math.abs(q.v)>.05?Math.abs(q.jede):t,bila:1})}
  o.vozy.push(v);if(h.druh==='zdvih')o.lide.push({id:'ridic'+h.id,role:'řidič',s:q.s-q.ds*.42,q:q.q-q.dq*.42,ds:q.ds,dq:q.dq,y:.52,k:'sedi',f:t,sedi:1})}
 // ---- dveře letadla
 if(a>P.dvere.od-5&&a<P.dvere.do+8)o.dvere.push({j:p.j,i:P.dvere.i,k:ease((a-P.dvere.od+4)/4)*ease((P.dvere.do+6-a)/6)});else o.dvere.push({j:p.j,i:P.dvere.i,k:0})
 // ---- soupravy a kufry
 const nh=P.N.prah+.14;let prac=null,l=null
 if(P.vlaky){P.vlaky.forEach((V,n)=>{const s=V.stav(a),[pl,w]=s.l;o.vozy.push({id:id+'plosina'+n,druh:'plosina',m,...pl,jede:s.kol,v:s.v},{id:id+'vozik'+n,druh:'vozik',m,...w,jede:s.kol,v:0});o.lide.push({id:id+'ridic'+n,role:'řidič',s:pl.s-pl.ds*1.1,q:pl.q-pl.dq*1.1,ds:pl.ds,dq:pl.dq,y:PLOSINA.lozna*.55,k:'pult',f:t})
   // vůz v osách letadla: a = q − q0, b = s0 − s
   const c={a:w.q-S.q0,b:S.s0-w.s,da:w.dq,db:-w.ds},zac=n?P.naloz:P.vyloz,naVoze=i=>{const z=slot(i),x=[c.db,-c.da],kl=z.r?.10*Math.sin(i*2.4):0;return{a:c.a+c.da*(z.l+kl)+x[0]*(.12-z.r*.08),b:c.b+c.db*(z.l+kl)+x[1]*(.12-z.r*.08),y:VOZIK.lozna+.24+z.r*.47,smer:[c.da,c.db],kl:z.r?.14*Math.sin(i*5.1+1):0}},st=(aa,bb,r)=>({a:aa+r[0],b:bb+r[2],y:r[1]}),zt=ruce(BERE)[2]
   const doma=n?a<V.z[0].od:a>=V.z.at(-1).do;/* u budovy se kufry po jednom skládají a nakládají, třídírnu nevidíme */
   /* při vykládce dojde nakladač s kufrem k jeho místu na voze a vrátí se až během dalšího podání */const posun=n?0:[...Array(KUS).keys()].reduce((x,k)=>{const e=a-zac-k*TAKT;return e<3||e>8.6?x:x+(P.bV-P.N.b-slot(k).l)*ease((e-3.1)/2.5)*(1-ease((e-5.8)/2.6))},0);
   for(let k=0;k<(n?P.kq:KUS);k++){const i=n?P.kq-1-k:k,z=zac+k*TAKT,T=T5*(2*DAVA-BERE)+.6;let u=a-z;if(!n)u=T-u;if(n&&doma&&a<V.z[0].od-5-k*2)continue;if(!n&&doma&&a>V.z.at(-1).do+4+k*2)continue
    const off=-slot(i).l+P.bV-P.N.b,posA=uu=>n?P.bS+off*(uu<0?ease((uu+1.9)/1.8):1-ease((uu/T5-BERE)/(DAVA-BERE))):P.bS+posun,kA=u/T5,kB=u/T5-(DAVA-BERE),hA=st(P.aA,posA(u),ruce(clamp(kA,BERE,DAVA))),hB=()=>st(P.aB,P.bS,ruce(clamp(kB,BERE,DAVA),nh));let r,kde
    if(kA<BERE){r=naVoze(i);kde='vozík'}else if(kA<DAVA){r=hA;kde='A';const q=clamp((kA-BERE)/.06);if(q<1){const v=naVoze(i);r={a:mix(v.a,r.a,q),b:mix(v.b,r.b,q),y:mix(v.y,r.y,q)}}}
    else if(kB<DAVA){r=hB();kde='B';const q=clamp((kB-BERE)/.05);if(q<1)r={a:mix(hA.a,r.a,q),b:mix(hA.b,r.b,q),y:mix(hA.y,r.y,q)}}
    else{const q=ease((u-T5*(2*DAVA-BERE))/.6),e=st(P.aB,P.bS,ruce(DAVA,nh));r={a:mix(e.a,P.N.a-.9,q),b:e.b,y:e.y};kde=q>=1?'letadlo':'práh'}
    if(n?a>=z-1.9&&a<z+TAKT-1.9:a>=z&&a<z+TAKT+(k===KUS-1?1.7:0))prac={kA,kB,b:posA(Math.max(u,-1.9))};if(kde==='letadlo')continue
    const[s,q]=b2(r.a,r.b),sm=r.smer?[-r.smer[1],r.smer[0]]:[-1,0];o.kufry.push({id:id+n+i,s,q,y:r.y,ds:sm[0],dq:sm[1],kl:r.kl||0,kde,b:los(m,p.j,n,i),sled:n===1&&i===P.kq-4})}})
  P.nak.forEach((pr,i)=>{const c=clovek(pr,a),r={id:id+'nak'+i,role:'nakladač',y:0,...c};if(prac&&c.k!=='chuze'){const kk=i?prac.kB:prac.kA;if(!i)[r.s]=b2(0,prac.b);if(kk>0&&kk<1){r.k=i?'kufrnahoru':'kufr';r.f=kk*T5;r.v=nh}else r.k='stoj'}o.lide.push(r)})}
 else if(P.nosi){const R=P.nosi;P.vlaky2.forEach((V,n)=>{const s=V.stav(a),[pl,w]=s.l;o.vozy.push({id:id+'plosina'+n,druh:'plosina',m,...pl,jede:s.kol,v:s.v},{id:id+'vozik'+n,druh:'vozik',m,...w,jede:s.kol,v:0});o.lide.push({id:id+'ridic'+n,role:'řidič',s:pl.s-pl.ds*1.1,q:pl.q-pl.dq*1.1,ds:pl.ds,dq:pl.dq,y:PLOSINA.lozna*.55,k:'pult',f:t})
   const doma=n?a<V.z[0].od-5:a>V.z.at(-1).do+4;for(let j=0;j<NOS;j++)if(!doma&&naVozeNos(P,n,j,a)){const z=slot(j);o.kufry.push({id:id+n+j,s:w.s+w.ds*z.l-w.dq*-.12,q:w.q+w.dq*z.l+w.ds*-.12,y:VOZIK.lozna+.24,ds:-w.dq,dq:w.ds,kl:0,kde:'vozík',b:los(m,p.j,n,j),sled:n===1&&j===4})}})
  P.nak.forEach((pr,i)=>{const r=nosic(P,i,a),n=a<R.z[1]?0:1;if(!r){o.lide.push({id:id+'nak'+i,role:'nakladač',y:0,...clovek(pr,a)});return}if(r.u)return;const{nese,pk,...c}=r;o.lide.push({id:id+'nak'+i,role:'nakladač',...c})
   if(nese>=0){const V=P.vlaky2[n].stav(a).l[1],z=slot(nese),v={s:V.s+V.ds*z.l+V.dq*.12,q:V.q+V.dq*z.l-V.ds*.12,y:VOZIK.lozna+.24},ven=c.k==='stoj'?1:0,px=c.dq,pq=-c.ds/* vlevo od směru */,ru=-1/* pravá ruka, k zábradlí */,hx=c.s+px*.33*ru+c.ds*.02,hq=c.q+pq*.33*ru+c.dq*.02,e=ease(pk);
    o.kufry.push({id:id+n+nese,s:mix(v.s,hx,e),q:mix(v.q,hq,e),y:mix(v.y,c.y+.50,e)+Math.sin(e*Math.PI)*.22,ds:mix(-V.dq,px,e),dq:mix(V.ds,pq,e),kl:0,kde:'ruka',b:los(m,p.j,n,nese),sled:n===1&&nese===4,ruka:pk>=1?id+'nak'+i:null})}})}
 else for(const i of[0,1]){const d=DOMA[m][i];o.lide.push({id:id+'nak'+i,role:'nakladač',s:d[0],q:d[1],ds:DOMA.d[i][0],dq:DOMA.d[i][1],y:0,k:i?'ceka':'stoj',f:t})
  const[w,z]=doma0(S,S.bay[i]);o.vozy.push({id:id+'plosina'+i,druh:'plosina',m,...w,jede:0,v:0},{id:id+'vozik'+i,druh:'vozik',m,...z,jede:0,v:0});o.lide.push({id:id+'ridic'+i,role:'řidič',s:w.s-w.ds*1.1,q:w.q,ds:w.ds,dq:0,y:PLOSINA.lozna*.55,k:'pult',f:t})}
 if(P.dvirka){const k=ease((a-P.dvirka.od)/3)*ease((P.dvirka.do+3-a)/3);if(k>0)o.dvirka.push({s:S.s0-P.K.naklad.b,q:S.q0,prah:P.K.naklad.prah,k})}
 o.lide.push({id:id+'mech',role:'mechanik',y:0,...clovek(P.mech,a)})
 // ---- cestující: po schodech pomaleji, po ploše v jedné řadě, ven vpravo a dovnitř vlevo
 for(const c of P.lidi){const u=a-c.od;if(u<0)continue;const sk=c.st,vS=.66,pod=sk.podesta,sch=sk.L-pod,ts=Math.hypot(sch,c.h)/vS,tp=(pod+1)/1.1,Tc=c.c.T,T=tp+ts+Tc,w=c.ven?u:T-u;if(w<0||w>T)continue;const jit=(los(c.id,m,p.j)-.5)*.7,faze=los(c.id,p.j,'f')*3,z=c.ven?1:-1;let s,q,y=0,d,k='chuze2',f
  if(w<tp+ts){const r=w<tp?w*1.1-1:pod+(w-tp)/ts*sch;if(r<-.2)continue;y=r<0?c.h:naSchodech(c.druh,c.h,r);s=c.sd+jit*.3;q=c.qd+c.z*r;d=[0,c.z*z];f=(r+5)*(w<tp?1:1.25)}
  else{const x=c.c.c.L-(w-tp-ts)*1.22,e=c.c.v_(x),n=.8*ease((w-tp-ts)/5)+jit*(.3+.6*ease((w-tp-ts)/4))+.12*Math.sin(x*.35+faze*2)*ease((w-tp-ts)/5),dx=c.ven?-1:1;/* pravá strana ve směru chůze */d=[e.ds*dx,e.dq*dx];s=e.s-d[1]*n;q=e.q+d[0]*n;f=Math.abs(w-tp-ts)*1.22}
  o.lide.push({id:id+c.id+p.j%8,role:'cestující',s,q,y,ds:d[0],dq:d[1],k,f:(c.ven?f:-f+1000)+faze})}}
// souprava na svém místě u budovy, když letadlo zavazadla nemá (Il-14 má prostor vlevo, zatím bez vozíků)
const nn=new Map(),doma0=(S,q)=>{const k=S.g+'|'+(S.zapad||0)+q;if(!nn.has(k))nn.set(k,new Cesta(S.zapad?[[-76,q],[-62,q]]:S.g>0?[[44,q],[56,q]]:[[91,q],[80,q]]).misto(0));return nn.get(k)}
