// Obrat letadla na ploše v květnu 1968. Čistý výpočet v souřadnicích stání: a doprava od osy, b od přídě k ocasu, y nahoru, metry.
// Chování, počty lidí i minuty jsou INSCENOVANÉ (žádný pramen je neuvádí). Stav závisí jen na čase, takže skok tam i zpátky dá totéž.
import {kontakt} from './kontakty.js'
import {los} from './rad.js'
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>a+(b-a)*k,ease=k=>{k=clamp(k);return k*k*(3-2*k)},PI=Math.PI
// ---- schody: podesta u prahu, rameno a základna na kolech. Výška se vždy bere z prahu letadla, základna vždy stojí na zemi.
export const SCHODY={vysoke:{sklon:42*PI/180,podesta:1.35,sirka:1.15,zakladna:3.5},nizke:{sklon:35*PI/180,podesta:1.25,sirka:1.15,zakladna:3.3},siroke:{sklon:35*PI/180,podesta:1.9,sirka:2.3,zakladna:4.2}}
export const delkaSchodu=(d,h)=>SCHODY[d].podesta+h/Math.tan(SCHODY[d].sklon)
// výška chodidla na schodech: u = vzdálenost od prahu směrem od letadla
export const naSchodech=(d,h,u)=>{const s=SCHODY[d];return u<=s.podesta?h:Math.max(0,h-(u-s.podesta)*Math.tan(s.sklon))}
// ---- cesta se zaoblenými rohy a souprava, kde každá náprava jde vlastní stopou
export function trasa(P){const X=[],put=(a,b)=>{const q=X[X.length-1];if(!q||Math.hypot(a-q[0],b-q[1])>.01)X.push([a,b])};P.forEach((p,i)=>{if(!i||i===P.length-1)return put(p[0],p[1]);const A=P[i-1],B=P[i+1],r=p[2]||3,u=[A[0]-p[0],A[1]-p[1]],v=[B[0]-p[0],B[1]-p[1]],lu=Math.hypot(...u),lv=Math.hypot(...v),d=Math.min(r,lu*.49,lv*.49);for(let k=0;k<=12;k++){const t=k/12,q=[p[0]+u[0]/lu*d,p[1]+u[1]/lu*d],w=[p[0]+v[0]/lv*d,p[1]+v[1]/lv*d],m=1-t;put(m*m*q[0]+2*m*t*p[0]+t*t*w[0],m*m*q[1]+2*m*t*p[1]+t*t*w[1])}})
 const S=[0];for(let i=1;i<X.length;i++)S.push(S[i-1]+Math.hypot(X[i][0]-X[i-1][0],X[i][1]-X[i-1][1]));const L=S.at(-1);return{L,at(s){let i=1;if(s<=0)i=1;else{while(i<X.length-1&&S[i]<s)i++}const k=(s-S[i-1])/(S[i]-S[i-1]);return[X[i-1][0]+(X[i][0]-X[i-1][0])*k,X[i-1][1]+(X[i][1]-X[i-1][1])*k]}}}
export const VOZIK={L:2.5,W:1.2,rozvor:1.45,oj:.95,lozna:.64},PLOSINA={L:2.6,W:1.1,rozvor:1.5,lozna:.5}
const KROK=.1
// poloha každého článku předem po deseti centimetrech: stejná cesta dá vždy stejnou stopu
export function souprava(c,n){const clanky=[];let s0=-14,tab=[];const t0=c.at(s0),t1=c.at(s0+1),u=[t1[0]-t0[0],t1[1]-t0[1]];let z=PLOSINA.L/2;const st=[];for(let i=0;i<n;i++){const F=z+VOZIK.oj,R=F+VOZIK.rozvor;st.push({F:[t0[0]-u[0]*F,t0[1]-u[1]*F],R:[t0[0]-u[0]*R,t0[1]-u[1]*R]});z=R+(VOZIK.L-VOZIK.rozvor)/2}
 const tah=(p,q,d)=>{const x=q[0]-p[0],y=q[1]-p[1],l=Math.hypot(x,y)||1;return[q[0]-x/l*d,q[1]-y/l*d]}
 for(let s=s0;s<=c.L+14;s+=KROK){const a=c.at(s-PLOSINA.rozvor/2),b=c.at(s+PLOSINA.rozvor/2),l=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/l,(b[1]-a[1])/l],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],r=[[...m,...d,0]];let H=[m[0]-d[0]*PLOSINA.L/2,m[1]-d[1]*PLOSINA.L/2];for(const k of st){k.F=tah(k.F,H,VOZIK.oj);k.R=tah(k.R,k.F,VOZIK.rozvor);const e=[(k.F[0]-k.R[0])/VOZIK.rozvor,(k.F[1]-k.R[1])/VOZIK.rozvor],M=[(k.F[0]+k.R[0])/2,(k.F[1]+k.R[1])/2],o=[(H[0]-k.F[0])/VOZIK.oj,(H[1]-k.F[1])/VOZIK.oj];r.push([...M,...e,Math.atan2(e[0]*o[1]-e[1]*o[0],e[0]*o[0]+e[1]*o[1])]);H=[M[0]-e[0]*VOZIK.L/2,M[1]-e[1]*VOZIK.L/2]}tab.push(r)}
 return s=>{const x=clamp((s-s0)/KROK,0,tab.length-1.001),i=Math.floor(x),f=x-i;return tab[i].map((p,j)=>{const q=tab[i+1][j],v=p.map((a,k)=>a+(q[k]-a)*f),l=Math.hypot(v[2],v[3]);return{a:v[0],b:v[1],da:v[2]/l,db:v[3]/l,oj:v[4]}})}}
// rozjezd a dojezd: kolik cesty L je za sebou v čase t z doby T
const jizda=(k)=>{k=clamp(k);const r=.18;return k<r?k*k/(2*r*(1-r)):k>1-r?1-(1-k)**2/(2*r*(1-r)):(k-r/2)/(1-r)}
// ---- řetěz zavazadel: klip 'kufr' trvá 5 s, kufr je v rukou mezi BERE a DAVA. Polohy rukou jsou stejné jako v nova/tools/lide/pohyb.py.
const T5=5,BERE=.12,DAVA=.62,TAKT=8,C=[[.10,.52,.80,.34,1],[.20,.50,.92,.34,1],[.36,.22,1.06,.42,.25],[.52,-.44,.98,.38,-.8],[.62,-.56,.84,.34,-1],[.72,-.42,1.02,.32,-.7]]
export function ruce(k,nahoru=0){let i=0;while(i<C.length-2&&C[i+1][0]<=k)i++;const p=C[i],q=C[i+1];let w=clamp((k-p[0])/(q[0]-p[0]));w=w*w*(3-2*w);const o=mix(p[4],q[4],w),zv=nahoru?ease((k-.30)/(DAVA-.30))*(nahoru-.84):0;return[mix(p[1],q[1],w),mix(p[2],q[2],w)+zv,mix(p[3],q[3],w)*(1-.35*Math.abs(o))+.06]}
const ROZTEC=ruce(BERE)[0]-ruce(DAVA)[0]
export const KUS=12,NAVOZ=6
const slot=i=>({v:i<NAVOZ?1:2,l:((i%NAVOZ)-(NAVOZ-1)/2)*.33})
// ---- plán jednoho pobytu
const plany=new Map()
export function plan(p){const kl=p.day+p.id;if(plany.has(kl))return plany.get(kl);const K=kontakt(p.typ);if(!K){plany.set(kl,null);return null}
 const Z=p.zac,E=p.kon,pril=!!p.pril,odl=!!p.odl,N=K.naklad,dv=K.dvere.filter(d=>d.schody!=='vlastni'),R=(...k)=>los(p.day,p.id,...k)
 // vozíky objedou příď, najedou na pravobok těsně před hlavním podvozkem, podél trupu míří k přídi a před ní odjíždějí zpátky
 const aV=N.a+.10+ruce(BERE)[0]-ruce(DAVA)[0]*1+ROZTEC+.30-.02,bN=Math.min(N.b+4.1,K.kola[2][1]-K.kola[2][2]-.95),cesta=trasa([[-28,-9],[19,-9,6],[19,bN,5],[aV,bN,Math.max(2.9,Math.min(3.2,bN-N.b-.2))],[aV,-4.6,4],[-12,-4.6,5],[-30,-13]]),vlak=souprava(cesta,2)
 // kde na cestě stojí první a druhý vozík středem u dveří prostoru
 const najdi=j=>{let b=0,e=1e9;for(let s=60;s<cesta.L;s+=.05){const q=vlak(s)[j],x=q.db<-.9?Math.hypot(q.a-aV,q.b-N.b):1e9;if(x<e){e=x;b=s}}return b},s1=najdi(1),s2=najdi(2)
 const v1=pril?{od:Z+95,smer:-1}:null,v2=odl?{od:E-25*60,smer:1}:null/* druhý závoz */,navst=[v1,v2].filter(Boolean).map(v=>{const pj=(s1)/2.6,A=v.od+pj,q={...v,pj,A,prace:A+14,prejezd:5};q.B=q.prace+NAVOZ*TAKT;q.konec=q.B+q.prejezd+3+NAVOZ*TAKT;q.odjezd=q.konec+12;q.pryc=q.odjezd+(cesta.L-s2)/2.6;return q})
 const sch=dv.map((d,i)=>{const s=SCHODY[d.schody],L=delkaSchodu(d.schody,d.prah);return{i,d,druh:d.schody,h:d.prah,L,prijezd:Z+48+i*26,dojel:Z+104+i*26,odjezd:E-330+i*24,pryc:E-280+i*24}})
 const dvere={od:Z+128,do:E-345}
 // cestující: u průběžného spoje vystoupí jen část, ostatní pokračují (kolik, nevíme)
 const lidi=[],hl=sch.length?sch:[];const davka=(n,od,smer)=>{hl.forEach((s,j)=>{let t=od+j*9+R('p',smer,j)*4;const m=Math.round(n/hl.length);for(let i=0;i<m;i++){const stop=R('stop',smer,j,i)<.14?1.6+R('s',smer,j,i):0;lidi.push({s,smer,t,stop,kdo:`${smer}:${j}:${i}`,v:1.18});t+=1.9+stop+(R('sk',smer,j,i)<.3?4+R('m',smer,j,i)*5:0)}})}
 const n=p.typ==='Il-62'?30:22;if(pril)davka(p.tranzit?Math.round(n*.55):n,Z+168,-1);if(odl)davka(p.tranzit?Math.round(n*.55):n,Math.max(E-23*60,Z+(pril?14*60:5*60)),1)
 const q={p,K,Z,E,N,aV,cesta,vlak,s1,s2,navst,sch,dvere,lidi,barva:R('kufr')};plany.set(kl,q);return q}
// ---- stav v čase t
const smerNa=(x,y)=>{const l=Math.hypot(x,y)||1;return[x/l,y/l]}
function kamJde(o,t){for(let i=o.length-1;i>=0;i--)if(t>=o[i][0]||!i){const q=o[i],n=o[i+1];if(n){const l=[q,...(n[6]||[]).map(w=>[0,...w]),n];let L=0;const S=[0];for(let j=1;j<l.length;j++)S.push(L+=Math.hypot(l[j][1]-l[j-1][1],l[j][2]-l[j-1][2]));const v=Math.max(1.35,L/Math.max(1,n[0]-q[0])),s=L-(n[0]-t)*v;if(L>.25&&s>0){let j=1;while(j<l.length-1&&S[j]<s)j++;const k=clamp((s-S[j-1])/(S[j]-S[j-1]||1)),d=smerNa(l[j][1]-l[j-1][1],l[j][2]-l[j-1][2]);return{a:mix(l[j-1][1],l[j][1],k),b:mix(l[j-1][2],l[j][2],k),d,k:'chuze',s}}}return{a:q[1],b:q[2],d:smerNa(...q[3]),k:q[4],f:q[5]==='od'?t-q[0]:t}}}
export function stav(p,t){const q=plan(p);if(!q||t<q.Z-240||t>q.E+120)return null;const{K,Z,E,N,sch}=q,o={schody:[],vozy:[],lide:[],kufry:[],spalky:t>Z+38&&t<E-165,dvere:clamp((t-q.dvere.od)/6)*clamp((q.dvere.do+6-t)/6),odhad:K.odhad}
 // schody najíždějí rovně k boku, poslední metr krokem
 for(const s of sch){const k=t<s.odjezd?ease((t-s.prijezd)/(s.dojel-s.prijezd)):1-ease((t-s.odjezd)/(s.pryc-s.odjezd)),dal=13*(1-k)**1.6;o.schody.push({druh:s.druh,h:s.h,a:s.d.a-dal,b:s.d.b,dokov:k>=1,L:s.L,jede:dal})}
 // souprava
 const dv=q.navst.find(v=>t<v.pryc)||q.navst.at(-1);let prac=null;if(dv){let s;if(t<dv.A)s=q.s1*jizda((t-dv.od)/dv.pj);else if(t<dv.B)s=q.s1;else if(t<dv.odjezd)s=mix(q.s1,q.s2,jizda((t-dv.B)/dv.prejezd));else s=mix(q.s2,q.cesta.L,jizda((t-dv.odjezd)/(dv.pryc-dv.odjezd)));const l=q.vlak(s),vid=t>=dv.od-180&&t<dv.pryc+30;o.vozy=vid?l.map((c,i)=>({druh:i?'vozik':'plosina',...c,s})):[]
  // ---- kufry: číslo i je na voze ve svém místě, potom v rukou A, v rukou B a v letadle; při vykládce totéž pozpátku
  const zac=i=>dv.prace+i*TAKT+(i>=NAVOZ?dv.prejezd+3:0),nh=N.prah+.14,bA=N.b,kL=[0,1]/* lidé hledí k ocasu: vlevo mají vozík, vpravo letadlo */
  const st=(aa,bb,r)=>({a:aa+r[0],b:bb+r[2],y:r[1]})
  const aA=q.aV-.30-ruce(BERE)[0],aB=aA-ROZTEC,zt=ruce(BERE)[2],bS=bA-zt
  const naVoze=i=>{const s=slot(i),c=l[s.v],n=[c.db,-c.da];/* kraj vozíku blíž k letadlu */return{a:c.a+c.da*s.l+n[0]*.30,b:c.b+c.db*s.l+n[1]*.30,y:VOZIK.lozna+.24,smer:[c.da,c.db]}}
  let fa=null;for(let i=0;i<KUS;i++){const z=zac(i),T=T5*(2*DAVA-BERE)+.6;let u=t-z;if(dv.smer<0)u=T-u/* vykládka */
   const j=i%NAVOZ,off=-slot(i).l/* vozík míří k přídi */;const posA=uu=>bS+off*(uu<0?ease((uu+1.9)/1.8):1-ease((uu/T5-BERE)/(DAVA-BERE)))/* k místu na voze přistoupí a s kufrem se vrátí */
   const kA=u/T5,kB=(u/T5)-(DAVA-BERE);let r;const hA=st(aA,posA(u),ruce(clamp(kA,BERE,DAVA))),hB=()=>st(aB,bS,ruce(clamp(kB,BERE,DAVA),nh));let w,kde
   if(kA<BERE){w=naVoze(i);kde='vozík'}else if(kA<DAVA){w=hA;kde='A';const m=clamp((kA-BERE)/.05);if(m<1){const v=naVoze(i);w={a:mix(v.a,w.a,m),b:mix(v.b,w.b,m),y:mix(v.y,w.y,m)}}}
   else if(kB<DAVA){w=hB();kde='B';const m=clamp((kB-BERE)/.05);if(m<1)w={a:mix(hA.a,w.a,m),b:mix(hA.b,w.b,m),y:mix(hA.y,w.y,m)}}
   else{const m=ease((u-T5*(2*DAVA-BERE))/.6),e=st(aB,bS,ruce(DAVA,nh));w={a:mix(e.a,N.a-.9,m),b:e.b,y:e.y};kde=m>=1?'letadlo':'práh'}
   o.kufry.push({i,...w,kde,vid:kde!=='letadlo'&&(vid||kde!=='vozík'),sledovany:i===KUS-1})
   if(dv.smer>0?t>=z-1.9&&t<z+TAKT-1.9:t>=z&&t<z+TAKT)prac={u,kA,kB,a:posA(Math.max(u,-1.9)),i}}
  // ---- lidé u zavazadel
  const par=(kdo,aa,kk,bb,kl)=>{const p0=[-8.5-kdo*1.1,-7.3],ces=[[1.6-kdo*.9,-2.6-kdo*.6],[aa,1.5]],cek=[[q.navst[0].od-60,...p0,[1,.5],'ceka']];q.navst.forEach((v,i)=>{const dal=q.navst[i+1],blizko=i&&v.od-q.navst[i-1].pryc<100;if(!blizko)cek.push([v.od-4+kdo*2,aa,bS,kL,'stoj',0,ces]);cek.push([v.konec+2,aa,bS,kL,'ceka2']);if(!dal||dal.od-v.pryc>=100)cek.push([v.pryc+22+kdo*2,...p0,[1,.5],'ceka2',0,[...ces].reverse()])});const c=kamJde(cek,t);if(c.k!=='chuze'&&t>=dv.prace-1.9&&t<dv.konec&&prac&&kk(prac)>0&&kk(prac)<1){c.b=bb(prac);c.k=kl;c.f=kk(prac)*T5}else if(c.k==='stoj'&&prac)c.b=bb(prac);return{role:kdo?'nakladač B':'nakladač A',...c}}
  if(t>Z-60&&t<E-60){o.lide.push(par(0,aA,x=>x.kA,x=>x.a,'kufr'),par(1,aB,x=>x.kB,()=>bS,'kufrnahoru'))}
  // řidič stojí vzadu na plošině
  if(o.vozy.length){const c=l[0];o.lide.push({role:'řidič',a:c.a-c.da*1.10,b:c.b-c.db*1.10,y:PLOSINA.lozna*.55,d:[c.da,c.db],k:'pult',f:t})}}
 // ---- mechanik: klíny, schody, před odjezdem všechno obráceně
 const kl=K.kola[0],m=sch[0],x=m?m.d.a-m.L-1.2:-7;const C1=[[Z-90,-7,-2,[.9,1],'stoj'],[Z+30,-kl[2]-.35,kl[1],[1,0],'ohne','od'],[Z+62,x-1.5,(m?.d.b??6)+2.6,[1,-.6],'stoj',0,[[-3,-1.5]]],[Z+150,-6.2,-1.6,[.8,1],'ceka2'],[E-360,x-1.5,(m?.d.b??6)+2.6,[1,-.6],'stoj'],[E-178,-kl[2]-.35,kl[1],[1,0],'ohne','od',[[-3.4,-1.5]]],[E-120,-9.5,-2.2,[.8,1],'rozhled']];if(t<E+60)o.lide.push({role:'mechanik',...kamJde(C1,t)})
 // ---- cestující
 for(const c of q.lidi){const s=c.s,u=t-c.t;if(u<0)continue;const uvn=1.2,vS=.62,sk=SCHODY[s.druh],lp=uvn+sk.podesta*.7,Lh=s.L-sk.podesta,tp=lp/c.v,ts=Lh/Math.cos(sk.sklon)/vS,dal=40,T=tp+c.stop+ts+dal/c.v;let w=c.smer<0?u:T-u;if(w<0||w>T)continue;let d;if(w<tp)d=w*c.v;else if(w<tp+c.stop)d=lp;else if(w<tp+c.stop+ts)d=lp+(w-tp-c.stop)/ts*(Lh+sk.podesta*.3);else d=uvn+s.L+(w-tp-c.stop-ts)*c.v
  const r=d-uvn,y=r<0?s.h:naSchodech(s.druh,s.h,r),a=s.d.a-r,bok=(los(c.kdo,p.id)-.5)*.3;o.lide.push({role:'cestující',kdo:c.kdo,a,b:s.d.b+bok,y,d:[c.smer<0?-1:1,0],k:w>=tp&&w<tp+c.stop?'stoj':'chuze2',s:d,f:t,uvnitr:r<0,za:r>s.L?r-s.L:0})}
 return o}
export {TAKT}
