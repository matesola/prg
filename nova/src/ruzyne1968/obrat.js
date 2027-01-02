// Stavebnice obratu v květnu 1968: schody, cesty vozů, souprava za plošinou a podávání kufrů z ruky do ruky. Čistý výpočet bez three.js.
// Kdo kdy kam jede, určuje plocha.js.
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>a+(b-a)*k,ease=k=>{k=clamp(k);return k*k*(3-2*k)},PI=Math.PI
// ---- schody: podesta u prahu, rameno a základna na kolech. Výška se vždy bere z prahu letadla, základna vždy stojí na zemi.
// Délka je stálá, rameno se zvedá: hn je výška, na kterou je model nakreslený, hp přepravní poloha.
export const SCHODY={vysoke:{L:6.19,podesta:1.35,sirka:1.15,zakladna:3.5,hn:4.36,hp:3.3},nizke:{L:4.85,podesta:1.25,sirka:1.15,zakladna:3.3,hn:2.5,hp:2.05},siroke:{L:7.4,podesta:1.9,sirka:2.3,zakladna:4.2,hn:3.85,hp:3}}
export const delkaSchodu=d=>SCHODY[d].L
// výška chodidla na schodech: u = vzdálenost od prahu směrem od letadla
export const naSchodech=(d,h,u)=>{const s=SCHODY[d];return u<=s.podesta?h:Math.max(0,h*(1-(u-s.podesta)/(s.L-s.podesta)))}
// ---- cesta se zaoblenými rohy a souprava, kde každá náprava jde vlastní stopou
export function trasa(P){const X=[],put=(a,b)=>{const q=X[X.length-1];if(!q||Math.hypot(a-q[0],b-q[1])>.01)X.push([a,b])};P.forEach((p,i)=>{if(!i||i===P.length-1)return put(p[0],p[1]);const A=P[i-1],B=P[i+1],r=p[2]||3,u=[A[0]-p[0],A[1]-p[1]],v=[B[0]-p[0],B[1]-p[1]],lu=Math.hypot(...u),lv=Math.hypot(...v),d=Math.min(r,lu*.49,lv*.49);for(let k=0;k<=12;k++){const t=k/12,q=[p[0]+u[0]/lu*d,p[1]+u[1]/lu*d],w=[p[0]+v[0]/lv*d,p[1]+v[1]/lv*d],m=1-t;put(m*m*q[0]+2*m*t*p[0]+t*t*w[0],m*m*q[1]+2*m*t*p[1]+t*t*w[1])}})
 const S=[0];for(let i=1;i<X.length;i++)S.push(S[i-1]+Math.hypot(X[i][0]-X[i-1][0],X[i][1]-X[i-1][1]));const L=S.at(-1);return{L,at(s){let i=1;if(s<=0)i=1;else{while(i<X.length-1&&S[i]<s)i++}const k=(s-S[i-1])/(S[i]-S[i-1]);return[X[i-1][0]+(X[i][0]-X[i-1][0])*k,X[i-1][1]+(X[i][1]-X[i-1][1])*k]}}}
export const VOZIK={L:2.5,W:1.2,rozvor:1.45,oj:.95,lozna:.64},PLOSINA={L:2.6,W:1.1,rozvor:1.5,lozna:.5}
const KROK=.1
// poloha každého článku předem po deseti centimetrech: stejná cesta dá vždy stejnou stopu
// Tabulka je jedno souvislé pole čísel (pět na článek a krok). Dřív to byla tři malá pole na krok a všechny cesty dohromady držely asi 60 MB paměti, teď necelých 10 MB. Výsledky jsou do posledního bitu stejné.
export function souprava(c,n){const clanky=[];let s0=-14,tab=[];const t0=c.at(s0),t1=c.at(s0+1),u=[t1[0]-t0[0],t1[1]-t0[1]];let z=PLOSINA.L/2;const st=[];for(let i=0;i<n;i++){const F=z+VOZIK.oj,R=F+VOZIK.rozvor;st.push({F:[t0[0]-u[0]*F,t0[1]-u[1]*F],R:[t0[0]-u[0]*R,t0[1]-u[1]*R]});z=R+(VOZIK.L-VOZIK.rozvor)/2}
 const tah=(p,q,d)=>{const x=q[0]-p[0],y=q[1]-p[1],l=Math.hypot(x,y)||1;return[q[0]-x/l*d,q[1]-y/l*d]}
 for(let s=s0;s<=c.L+14;s+=KROK){const a=c.at(s-PLOSINA.rozvor/2),b=c.at(s+PLOSINA.rozvor/2),l=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/l,(b[1]-a[1])/l],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],r=[[...m,...d,0]];let H=[m[0]-d[0]*PLOSINA.L/2,m[1]-d[1]*PLOSINA.L/2];for(const k of st){k.F=tah(k.F,H,VOZIK.oj);k.R=tah(k.R,k.F,VOZIK.rozvor);const e=[(k.F[0]-k.R[0])/VOZIK.rozvor,(k.F[1]-k.R[1])/VOZIK.rozvor],M=[(k.F[0]+k.R[0])/2,(k.F[1]+k.R[1])/2],o=[(H[0]-k.F[0])/VOZIK.oj,(H[1]-k.F[1])/VOZIK.oj];r.push([...M,...e,Math.atan2(e[0]*o[1]-e[1]*o[0],e[0]*o[0]+e[1]*o[1])]);H=[M[0]-e[0]*VOZIK.L/2,M[1]-e[1]*VOZIK.L/2]}for(const p of r)for(const h of p)tab.push(h)}
 const W=(n+1)*5,TAB=Float64Array.from(tab),N=TAB.length/W;tab=null
 return s=>{const x=clamp((s-s0)/KROK,0,N-1.001),i=Math.floor(x),f=x-i,ven=[];for(let j=0;j<=n;j++){const p=i*W+j*5,q=p+W,v=[0,0,0,0,0];for(let k=0;k<5;k++){const a=TAB[p+k];v[k]=a+(TAB[q+k]-a)*f}const l=Math.hypot(v[2],v[3]);ven.push({a:v[0],b:v[1],da:v[2]/l,db:v[3]/l,oj:v[4]})}return ven}}
// ---- jízda po úsecích: dopředu nebo couvání, stejný rozjezd i dojezd. pose(t) → {s,q,ds,dq,jede,v}; směr je tam, kam míří předek vozu.
export function rozjezd(L,v,a){let ta=v/a;if(L<v*ta)ta=Math.sqrt(L/a);const vm=a*ta,T=L/vm+ta;return{T,x:t=>t<=0?0:t>=T?L:t<ta?a*t*t/2:t>T-ta?L-a*(T-t)**2/2:vm*(t-ta/2)}}
export class Jizda{
 constructor(useky,{v=2.6,a=.6,rozvor=2,bok=0}={}){let T=0,L=0;this.w=rozvor;this.bok=bok;this.u=useky.map(k=>{const c=trasa(k.b),r=rozjezd(c.L,k.v||v,a),o={c,r,zpet:!!k.zpet,od:T,L0:L};T+=r.T+(k.stoj??1);L+=c.L;return o});this.T=T-1}
 // počkat po prvním úseku o d vteřin déle
 pauza(d){for(let i=1;i<this.u.length;i++)this.u[i].od+=d;this.T+=d}
 misto(u,x){const A=u.c.at(x-this.w/2),B=u.c.at(x+this.w/2),l=Math.hypot(B[0]-A[0],B[1]-A[1])||1,z=u.zpet?-1:1;return{s:(A[0]+B[0])/2,q:(A[1]+B[1])/2,ds:(B[0]-A[0])/l*z,dq:(B[1]-A[1])/l*z}}
 pose(t){let i=this.u.length-1;while(i&&t<this.u[i].od)i--;const u=this.u[i],e=t-u.od,x=u.r.x(e),v=(u.r.x(e+.05)-u.r.x(e-.05))*10*(u.zpet?-1:1);return{...this.misto(u,x),jede:(u.zpet?-1:1)*x,v,u:i,x}}
}
// ---- řetěz zavazadel: klip 'kufr' trvá 5 s, kufr je v rukou mezi BERE a DAVA. Polohy rukou jsou stejné jako v nova/tools/lide/pohyb.py.
export const T5=5,BERE=.12,DAVA=.62,TAKT=7,C=[[.10,.52,.80,.34,1],[.20,.50,.92,.34,1],[.36,.22,1.06,.42,.25],[.52,-.44,.98,.38,-.8],[.62,-.56,.84,.34,-1],[.72,-.42,1.02,.32,-.7]]
export function ruce(k,nahoru=0){let i=0;while(i<C.length-2&&C[i+1][0]<=k)i++;const p=C[i],q=C[i+1];let w=clamp((k-p[0])/(q[0]-p[0]));w=w*w*(3-2*w);const o=mix(p[4],q[4],w),zv=nahoru?ease((k-.30)/(DAVA-.30))*(nahoru-.84):0;return[mix(p[1],q[1],w),mix(p[2],q[2],w)+zv,mix(p[3],q[3],w)*(1-.35*Math.abs(o))+.06]}
export const ROZTEC=ruce(BERE)[0]-ruce(DAVA)[0]
// dvanáct kufrů na voze: šest dole, šest na nich
export const KUS=12,NAVOZ=6
export const slot=i=>({r:i<NAVOZ?0:1,l:((i%NAVOZ)-(NAVOZ-1)/2)*.36})
