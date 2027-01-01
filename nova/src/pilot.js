import {toScene,toMap} from './kit.js'
import {run,off} from './runway.js'
// Jak letadlo letí a jede. Hlášení z vysílače říkají jen kde a kdy bylo, samotný pohyb je vypočtený:
// 1. cesta: na zemi vede po osách pojezdových drah a po dráze, ve vzduchu je to vyrovnaná křivka, na finále osa dráhy,
// 2. průběh po cestě: hladká křivka (kubický splajn), která sedí na polohy i hlášené rychlosti a přitom má co nejmenší trhnutí,
// 3. výška, příď a náklon: sestup, podrovnání, dosednutí, rotace, odlepení a stoupání podle letové mechaniky.
// Nové hlášení plán upřesní, rozdíl se ale rozpustí plynule (poloha, rychlost i zrychlení navazují), takže letadlo nikdy neposkočí.
const {hypot,atan2,cos,sin,min,max,abs,PI,exp,round,floor}=Math,cl=(x,a=0,b=1)=>min(b,max(a,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},uh=a=>((a+PI)%(2*PI)+2*PI)%(2*PI)-PI,mix=(a,b,k)=>a+(b-a)*k
// ---- kubický splajn s rovnoměrnými uzly: řádky [čas, derivace, hodnota, váha], váha je 1/odchylka
const B3=(u,d)=>d===0?[(1-u)**3/6,(3*u**3-6*u*u+4)/6,(-3*u**3+3*u*u+3*u+1)/6,u**3/6]:d===1?[-((1-u)**2)/2,(3*u*u-4*u)/2,(-3*u*u+2*u+1)/2,u*u/2]:[1-u,3*u-2,1-3*u,u]
export class Krivka{
 constructor(t0,t1,h){this.t0=t0;this.h=h;this.n=max(1,Math.ceil((t1-t0)/h-1e-9));this.t1=t0+this.n*h}
 baze(t,d){const q=cl((t-this.t0)/this.h,0,this.n),i=min(this.n-1,floor(q));return[i,B3(q-i,d),this.h**-d]}
 // trh: o kolik se smí měnit zrychlení (m/s³); vpred: průběh nesmí couvat; robust: kolikrát se mají přebít odlehlé body
 uloz(R,trh,vpred=false,robust=1){const N=this.n+3,w=R.map(r=>r[3]);let zak=new Set(),c=null
  for(let k=0;k<(vpred?7:robust+1);k++){const A=new Float64Array(N*4),b=new Float64Array(N),pr=(i0,v,y,q)=>{q*=q;for(let i=0;i<v.length;i++){b[i0+i]+=q*v[i]*y;for(let j=0;j<=i;j++)A[(i0+i)*4+i-j]+=q*v[i]*v[j]}}
   R.forEach((r,i)=>{const[j,v,m]=this.baze(r[0],r[1]);pr(j,v.map(x=>x*m),r[2],w[i])});const q=this.h**.5/(trh*this.h**3);for(let i=0;i<N-3;i++)pr(i,[-1,3,-3,1],0,q);for(let i=0;i<N;i++)A[i*4]+=1e-9;for(const i of zak)pr(i,[-1,1],0,400)
   for(let i=0;i<N;i++)for(let j=max(0,i-3);j<=i;j++){let s=A[i*4+i-j];for(let m=max(0,i-3,j-3);m<j;m++)s-=A[i*4+i-m]*A[j*4+j-m];A[i*4+i-j]=i===j?Math.sqrt(max(s,1e-12)):s/A[j*4]}
   c=new Float64Array(N);for(let i=0;i<N;i++){let s=b[i];for(let j=max(0,i-3);j<i;j++)s-=A[i*4+i-j]*c[j];c[i]=s/A[i*4]}for(let i=N-1;i>=0;i--){let s=c[i];for(let j=i+1;j<=min(N-1,i+3);j++)s-=A[j*4+j-i]*c[j];c[i]=s/A[i*4]}this.c=c
   if(k<robust)R.forEach((r,i)=>{if(!r[4]){const e=abs(this.v(r[0],r[1])-r[2])*r[3];w[i]=r[3]/Math.sqrt(1+(e/3)**2)}})
   if(vpred){let nove=0;for(let i=0;i<N-1;i++)if(c[i+1]-c[i]<-1e-4&&!zak.has(i)){zak.add(i);nove=1}if(!nove&&k>=robust)break}}
  return this}
 v(t,d=0){if(t<this.t0)return d===0?this.v(this.t0)+(t-this.t0)*this.v(this.t0,1):d===1?this.v(this.t0,1):0;if(t>this.t1)return d===0?this.v(this.t1)+(t-this.t1)*this.v(this.t1,1):d===1?this.v(this.t1,1):0;const[i,v,m]=this.baze(t,d),c=this.c;return m*(v[0]*c[i]+v[1]*c[i+1]+v[2]*c[i+2]+v[3]*c[i+3])}
 // kdy průběh dosáhne hodnoty (jen pro rostoucí)
 kdy(y,a=this.t0,b=this.t1){for(let i=0;i<40;i++){const m=(a+b)/2;this.v(m)<y?a=m:b=m}return(a+b)/2}}
// ---- cesta: body po čtyřech metrech, mezi nimi hladce
const KR=4
class Cesta{
 constructor(p,sig=0){const d=[0];for(let i=1;i<p.length;i++)d.push(d[i-1]+hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));this.L=max(d[d.length-1],.01);const n=max(1,round(this.L/KR)),o=[];this.h=this.L/n;for(let i=0,j=0;i<=n;i++){const s=i*this.h;while(j<p.length-2&&d[j+1]<s)j++;const u=p.length>1?cl((s-d[j])/max(1e-6,d[j+1]-d[j])):0,a=p[j],b=p[min(j+1,p.length-1)];o.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u])}
  this.p=o;sig=min(sig,this.L/7);if(sig>1){const r=Math.ceil(2.6*sig/this.h),w=[];let s=0;for(let i=-r;i<=r;i++){const q=exp(-((i*this.h/sig)**2)/2);w.push(q);s+=q}this.p=o.map((_,i)=>{if(!i||i===n)return o[i];let x=0,y=0;for(let j=-r;j<=r;j++){const q=this.bod(i+j,o),v=w[j+r]/s;x+=q[0]*v;y+=q[1]*v}return[x,y]})}}
 // za konci se cesta prodlouží středovou souměrností, takže konce zůstanou na místě
 bod(i,o=this.p){const n=o.length-1;if(i<0){const q=o[min(n,-i)],a=o[0];return[2*a[0]-q[0],2*a[1]-q[1]]}if(i>n){const q=o[max(0,2*n-i)],a=o[n];return[2*a[0]-q[0],2*a[1]-q[1]]}return o[i]}
 v(s){const q=s/this.h;let i=floor(q),u=q-i;const n=this.p.length-1;if(i<0){const a=this.p[0],b=this.p[1];return[a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q]}if(i>=n){const a=this.p[n-1],b=this.p[n];return[b[0]+(b[0]-a[0])*(q-n),b[1]+(b[1]-a[1])*(q-n)]}
  const a=this.bod(i-1),b=this.p[i],c=this.p[i+1],d=this.bod(i+2),f=k=>.5*(2*b[k]+(c[k]-a[k])*u+(2*a[k]-5*b[k]+4*c[k]-d[k])*u*u+(3*b[k]-a[k]-3*c[k]+d[k])*u*u*u);return[f(0),f(1)]}
 smer(a,b){const p=this.v(a),q=this.v(b);return atan2(q[0]-p[0],-(q[1]-p[1]))}
 // nejbližší místo na cestě v daném úseku
 kde(x,y,a=0,b=this.L){let m=a,bd=1e18;for(let s=a;s<=b+.01;s+=KR){const q=this.v(min(s,b)),d=(q[0]-x)**2+(q[1]-y)**2;if(d<bd){bd=d;m=min(s,b)}}for(let h=KR/2;h>.05;h/=2)for(const s of[m-h,m+h]){if(s<a||s>b)continue;const q=this.v(s),d=(q[0]-x)**2+(q[1]-y)**2;if(d<bd){bd=d;m=s}}return[m,Math.sqrt(bd)]}}
// ---- síť os: pojezdové dráhy z mapy, dráhy podle naší osy. Křížení a skoro dotknuté konce se propojí.
const N=[],S=[],MR=new Map(),MC=60;const DR=[3711,3241]
const uzel=(x,y,tol=1.2)=>{for(let i=0;i<N.length;i++)if(abs(N[i].x-x)<tol&&abs(N[i].y-y)<tol)return i;N.push({x,y,s:[]});return N.length-1}
export function sit(geo){if(S.length)return;const L=[];for(const t of geo.taxiway)for(let i=2;i<t.p.length;i+=2)L.push({a:[t.p[i-2],t.p[i-1]],b:[t.p[i],t.p[i+1]],k:0,d:[],kraj:[i===2,i===t.p.length-2]});for(const n of[0,1])for(let a=0;a<DR[n];a+=200)L.push({a:toMap(...run(n,a)),b:toMap(...run(n,min(DR[n],a+200))),k:n+1,d:[],kraj:[0,0]})
 const promit=(s,p)=>{const dx=s.b[0]-s.a[0],dy=s.b[1]-s.a[1],l=dx*dx+dy*dy||1,t=cl(((p[0]-s.a[0])*dx+(p[1]-s.a[1])*dy)/l);return[t,hypot(s.a[0]+dx*t-p[0],s.a[1]+dy*t-p[1])]},navic=[]
 for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const p=L[i],q=L[j];if(max(p.a[0],p.b[0])+9<min(q.a[0],q.b[0])||max(q.a[0],q.b[0])+9<min(p.a[0],p.b[0])||max(p.a[1],p.b[1])+9<min(q.a[1],q.b[1])||max(q.a[1],q.b[1])+9<min(p.a[1],p.b[1]))continue
  const r=[p.b[0]-p.a[0],p.b[1]-p.a[1]],s=[q.b[0]-q.a[0],q.b[1]-q.a[1]],D=r[0]*s[1]-r[1]*s[0];if(abs(D)>1e-6){const e=[q.a[0]-p.a[0],q.a[1]-p.a[1]],t=(e[0]*s[1]-e[1]*s[0])/D,u=(e[0]*r[1]-e[1]*r[0])/D;if(t>0&&t<1&&u>0&&u<1){p.d.push(t);q.d.push(u)}}
  for(const[f,g]of[[p,q],[q,p]])[f.a,f.b].forEach((e,m)=>{const[t,d]=promit(g,e);if(d<(f.kraj[m]?9:.6)&&t>0&&t<1){g.d.push(t);if(d>.6)navic.push([e,[g.a[0]+(g.b[0]-g.a[0])*t,g.a[1]+(g.b[1]-g.a[1])*t]])}})}
 const hrana=(a,b,k)=>{const i=uzel(...a),j=uzel(...b);if(i===j)return;const l=hypot(N[i].x-N[j].x,N[i].y-N[j].y),e=S.length;S.push({i,j,l,k,t:atan2(N[j].x-N[i].x,-(N[j].y-N[i].y))});N[i].s.push([e,j]);N[j].s.push([e,i]);const n=max(1,Math.ceil(l/MC));for(let q=0;q<=n;q++){const key=floor((N[i].x+(N[j].x-N[i].x)*q/n)/MC)+','+floor((N[i].y+(N[j].y-N[i].y)*q/n)/MC);let m=MR.get(key);if(!m)MR.set(key,m=[]);if(m[m.length-1]!==e)m.push(e)}}
 for(const s of L){const t=[0,...s.d.sort((a,b)=>a-b),1];for(let i=1;i<t.length;i++)if(t[i]-t[i-1]>1e-5)hrana([mix(s.a[0],s.b[0],t[i-1]),mix(s.a[1],s.b[1],t[i-1])],[mix(s.a[0],s.b[0],t[i]),mix(s.a[1],s.b[1],t[i])],s.k)}for(const[a,b]of navic)hrana(a,b,0)
 return{uzlu:N.length,hran:S.length}}
// kandidáti pro hlášení: nejbližší místa na osách a hlášený bod sám (stojánky a plochy bez čar)
function kandidati(b){if(b.K)return b.K;/* kdo jede rychle po dráze, drží její osu */const rych=b.gs>17&&!!draha(b.x,b.y,b.tr??0,24),o=[],cx=floor(b.x/MC),cy=floor(b.y/MC),seen=new Set();for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const e of MR.get((cx+i)+','+(cy+j))||[]){if(seen.has(e))continue;seen.add(e);const s=S[e],a=N[s.i],c=N[s.j],u=cl(((b.x-a.x)*(c.x-a.x)+(b.y-a.y)*(c.y-a.y))/(s.l*s.l)),x=a.x+(c.x-a.x)*u,y=a.y+(c.y-a.y)*u,d=hypot(x-b.x,y-b.y);if(d<45&&(s.k||!rych))o.push({e,u:u*s.l,x,y,d})}
 o.sort((a,b)=>a.d-b.d);const k=[];for(const q of o){if(k.length>=5)break;if(!k.some(r=>hypot(r.x-q.x,r.y-q.y)<1.5&&abs(cos(S[r.e].t-S[q.e].t))>.9))k.push(q)}
 const K=[];for(const q of k)for(const s of[1,-1]){const t=S[q.e].t+(s<0?PI:0);let c=(q.d/5.5)**2/2;if(b.tr!=null&&b.gs>3)c+=min(4,(b.gs>8?6:2.5)*(1-(b.gs>8?cos(t-b.tr):abs(cos(t-b.tr)))));K.push({...q,s,t,c})}K.push({e:-1,x:b.x,y:b.y,c:b.st?3:5,d:0});return b.K=K}
// nejkratší cesty od uzlu, dál než lim se nehledá
function strom(z,lim,bez){const D=new Map([[z,0]]),O=new Map(),F=[[0,z]];while(F.length){let m=0;for(let i=1;i<F.length;i++)if(F[i][0]<F[m][0])m=i;const[d,i]=F.splice(m,1)[0];if(d>D.get(i)||d>lim)continue;for(const[e,j]of N[i].s){if(i===z&&e===bez)continue;const q=d+S[e].l;if(q<(D.get(j)??1e9)&&q<=lim){D.set(j,q);O.set(j,i);F.push([q,j])}}}return{D,O}}
function prechod(a,b,lim,pam){if(a.e<0||b.e<0){const l=hypot(a.x-b.x,a.y-b.y);return{l,p:[],c:l<2?0:a.e===b.e?0:1.2}}
 if(a.e===b.e&&a.s===b.s&&(b.u-a.u)*a.s>=-3)return{l:max(0,(b.u-a.u)*a.s),p:[],c:0}
 const A=S[a.e],Z=S[b.e],od=a.s>0?A.j:A.i,la=a.s>0?A.l-a.u:a.u,ke=b.s>0?Z.i:Z.j,lb=b.s>0?b.u:Z.l-b.u;const kl=a.e+(a.s>0?'+':'-');let t=pam.get(kl);if(!t)pam.set(kl,t=strom(od,lim,a.e));const d=t.D.get(ke);if(d==null)return null;const p=[];for(let i=ke;i!=null;i=t.O.get(i))p.push([N[i].x,N[i].y]);p.reverse();return{l:la+d+lb,p,c:0}}
// nejpravděpodobnější cesta přes všechna hlášení na zemi
function poOsach(Q){let P=kandidati(Q[0]).map(k=>({k,c:k.c,z:null}));const V=[P];for(let i=1;i<Q.length;i++){const a=Q[i-1],b=Q[i],e=hypot(a.x-b.x,a.y-b.y),K=kandidati(b),dt=max(.5,b.t-(a.te||a.t)),lim=e*1.5+160;if(!b.P||b.Pz!==a){b.P=[];b.Pz=a;const pam=new Map(),KA=kandidati(a);const volno=a.st||a.gs<2.5;for(const x of KA)b.P.push(K.map(y=>{let m=prechod(x,y,lim,pam);if(volno&&x.e>=0){const q=prechod({...x,s:-x.s},y,lim,pam);if(q&&(!m||abs(q.l-e)+30<abs(m.l-e)))m={...q,c:q.c+3,spoj:0}}return m}))}
  const nyni=K.map((k,j)=>{let m=null;P.forEach((p,r)=>{if(!p)return;const q=b.P[r]?.[j];if(!q)return;const c=p.c+q.c+abs(q.l-e)/(9+e*.03)+(q.l>dt*max(a.gs,b.gs,3)*1.5+50?6:0);if(!m||c<m.c)m={k,c:c+k.c,z:p,q}});return m});
  // z místa na místo se po síti nedá, obrat na místě: naváže se přímo
  if(nyni.every(x=>!x)){const m=P.filter(Boolean).reduce((a,b)=>a.c<b.c?a:b);P=K.map(k=>({k,c:m.c+12+k.c,z:m,q:{p:[],l:e,spoj:0}}))}else P=nyni;const m=P.filter(Boolean).reduce((a,b)=>a.c<b.c?a:b);P=P.map((p,j)=>p||{k:K[j],c:m.c+14+K[j].c,z:null});V.push(P)}
 let p=P.reduce((a,b)=>a.c<b.c?a:b);const o=[];let i=Q.length-1;while(p){o.push({x:p.k.x,y:p.k.y,k:p.k,p:p.q?.p||[],spoj:p.q?.spoj??1,b:Q[i]});i--;p=p.z}return{b:o.reverse(),od:i+1}}
const rw=(n,x,y)=>off(n,...toScene(x,y)),bodR=(n,a,b=0)=>toMap(...run(n,a,b)),SR=[0,1].map(n=>{const a=bodR(n,0),b=bodR(n,100);return atan2(b[0]-a[0],-(b[1]-a[1]))})
// která dráha a kterým směrem: letadlo je u osy a letí podél ní
export function draha(x,y,tr,sir=70){let m=null;for(const n of[0,1]){const[a,b]=rw(n,x,y),c=cos(tr-SR[n]),e=c>0?1:-1;if(abs(c)<.96||a<-400||a>DR[n]+400||abs(b)>sir)continue;if(!m||abs(b)<abs(m.b))m={n,e,a,b}}return m}
const TEZKE=/^(A3[345]|A38|B7[4678]|MD11|IL)/,VRT=/^(AT[47]|DH8|SF34|D328|BE|C208|PC12|B190|L410)/
const VLOF=t=>TEZKE.test(t)?82:VRT.test(t)?57:/^(C[25]|CL|GL|E[35]5|F[29A]|LJ|H25|PC24)/.test(t)?62:74,VAPP=t=>TEZKE.test(t)?73:VRT.test(t)?56:/^(C[25]|PC24)/.test(t)?55:69
// sestup: rovina 3°, pod 14 m podrovnání až na půl metru za vteřinu; d = metry do dosednutí
const DF=450,GP=.0524,GT=.009,profil=d=>d<=0?0:d<DF?GT*d+(GP-GT)*d*d/(2*DF):(GT+GP)/2*DF+GP*(d-DF)
// ---- plán letadla z posledních hlášení; T je čas, který se právě kreslí
export function plan(o,T,stani){
 // stojící letadlo hlásí polohu s rozptylem: celé stání je jedno místo
 const Q=[];for(const b of o.B){const l=Q[Q.length-1];if(b.gnd&&b.gs<.35&&l?.st&&hypot(b.x-l.x,b.y-l.y)<22){const n=++l.n;l.x+=(b.x-l.x)/n;l.y+=(b.y-l.y)/n;l.te=b.t;if(b.tr!=null)l.tr=b.tr;l.K=null;continue}if(b.gnd&&b.gs<.35)Q.push({...b,tr:b.tr,st:1,n:1,te:b.t,K:null,P:null});else Q.push(b)}
 // ojedinělé přepnutí země a vzduch je chyba vysílače
 const Z=Q.map(b=>!!b.gnd);
for(let i=1;i<Z.length-1;i++)if(Z[i]!==Z[i-1]&&Z[i]!==Z[i+1])Z[i]=Z[i-1];
 const zakl=naDraze(Q,Z,o.type||'');if(zakl.start!=null)o.chyba=zakl.start;if(!Q.length||!Q[0].gnd&&Q.length<3&&!o.pl)return null
 const skut=Q[Q.length-1];rozjezd(Q,Z,o.type||'');const posl=Q[Q.length-1],prvni=Q[0];for(const q of Q)if(q.st){const s=stani?.(q.x,q.y,q.tr,o);if(s){q.x=s.x;q.y=s.y;q.hs=s.hd;q.K=[{e:-1,x:s.x,y:s.y,c:0,d:0}]}}
 const us=[];for(let i=0;i<Q.length;){let j=i;while(j+1<Q.length&&Z[j+1]===Z[i])j++;us.push({g:Z[i],a:i,b:j});i=j+1}
 const dal=30,ta=min(prvni.t,T)-(prvni.gnd?2:35),te=max(posl.te||posl.t,T)+dal,out={T,o};let P=[],C=[],znam=[],li=null,lo=null
 const pridej=(x,y)=>{const l=P[P.length-1];if(!l||hypot(l[0]-x,l[1]-y)>.3)P.push([x,y])}
 const konec=()=>{P=bezZpatky(P);if(P.length>1)C.push(new Cesta(P,13));else if(P.length)C.push(new Cesta([P[0],P[0]]));P=[]}
 for(const[k,u]of us.entries()){const pred=us[k-1],po=us[k+1]
  if(!u.g){ // vzduch: vyrovnaná křivka v čase
   const a=pred?pred.b:u.a,b=po?po.a:u.b,t0=Q[a].te||Q[a].t,t1=Q[b].t,X=new Krivka(t0-(pred?0:2),t1+(po?0:2),2),Y=new Krivka(X.t0,X.t1,2),rx=[],ry=[];for(let i=a;i<=b;i++){const q=Q[i],t=i===a?t0:q.t,w=1/12;rx.push([t,0,q.x,w]);ry.push([t,0,q.y,w]);if(q.tr!=null&&q.gs>20){rx.push([t,1,sin(q.tr)*q.gs,1/2.2]);ry.push([t,1,-cos(q.tr)*q.gs,1/2.2])}}
   X.uloz(rx,.45,false,2);Y.uloz(ry,.45,false,2)
   const f=Q[u.b],e=Q[u.a],kl=atan2(X.v(f.t,1),-Y.v(f.t,1)),kz=atan2(X.v(e.t,1),-Y.v(e.t,1));
   if(po){const g=Q[po.a],r=draha(g.x,g.y,g.gs>15&&g.tr!=null?g.tr:kl,90);if(r)li={...r,lo:f,hi:g}}else if((f.vr||0)<200&&f.agl<620){const[n,d]=[0,1].map(n=>[n,draha1(n,X.v(f.t),Y.v(f.t),kl)]).filter(q=>q[1]).sort((a,b)=>a[1].zb-b[1].zb)[0]||[];if(d&&d.zb>0&&d.zb*GP*1.8+70>f.agl)li={n,e:d.e,lo:f,hi:null}}
   if(pred){const g=Q[pred.b],r=draha(g.x,g.y,g.gs>15&&g.tr!=null?g.tr:kz,90);if(r)lo={...r,lo:g,hi:e}}
   // na finále a po vzletu drží osu dráhy
   const aL=li&&(li.e>0?0:DR[li.n]),aV=lo&&rw(lo.n,lo.hi.x,lo.hi.y)[0],stred=(x,y,h)=>{for(const[r,m]of[[li,0],[lo,1]])if(r){const[a,b]=rw(r.n,x,y),d=m?(a-aV)*r.e:(aL-a)*r.e,k=m?ss((d-150)/900):ss((d-250)/2200);if(cos(h-SR[r.n])*r.e>.9&&abs(b)<400)return bodR(r.n,a,b*k)}return[x,y]}
   for(let t=X.t0;t<=X.t1+.01;t+=.5){if(pred&&t===X.t0||po&&t>X.t1-.01)continue;const q=stred(X.v(t),Y.v(t),atan2(X.v(t,1),-Y.v(t,1)));if(lo&&pred&&(rw(lo.n,...q)[0]-rw(lo.n,lo.lo.x,lo.lo.y)[0])*lo.e<20)continue;if(li?.hi&&(rw(li.n,li.hi.x,li.hi.y)[0]-rw(li.n,...q)[0])*li.e<20)continue;pridej(...q)}
   if(!po&&li){const d=rw(li.n,...P[P.length-1])[0],kon=li.e>0?DR[li.n]-150:150;for(let a=d+li.e*60;(kon-a)*li.e>0;a+=li.e*60){const b=rw(li.n,...P[P.length-1])[1];pridej(...bodR(li.n,a,b*.9))}}
   continue}
  // země: po osách, při změně směru (vytlačení od stání) se cesta rozdělí
  const G=Q.slice(u.a,u.b+1);if(pred&&li?.hi===G[0]){const[a]=rw(li.n,G[0].x,G[0].y),q=bodR(li.n,a);G[0]={...G[0],x:q[0],y:q[1],K:null,P:null}}if(po){const g=G[G.length-1],r=draha(g.x,g.y,g.tr??0,90);if(r&&g.gs>15){const q=bodR(r.n,r.a);G[G.length-1]={...g,x:q[0],y:q[1],K:null,P:null}}}
  const{b:M}=poOsach(G);vyrovnej(M);for(const[i,m]of M.entries()){for(const p of m.p)pridej(...p);const l=P[P.length-1];
   // bod, ve kterém se směr otočí, ukončí kus cesty
   if(P.length>1&&M[i+1]){const a=P[P.length-2],nx=M[i+1].p[0]||[M[i+1].x,M[i+1].y],h1=atan2(m.x-a[0],-(m.y-a[1])),h2=atan2(nx[0]-m.x,-(nx[1]-m.y));if(hypot(nx[0]-m.x,nx[1]-m.y)>4&&hypot(m.x-a[0],m.y-a[1])>1&&cos(h1-h2)<-.5&&(G[i].st||G[i].gs<2.5)){pridej(m.x,m.y);konec();pridej(m.x,m.y);continue}}
   const naOse=q=>q&&q.k.e>=0&&!q.v&&!q.b.st;if(naOse(m)&&naOse(M[i-1])&&naOse(M[i+1])&&M[i+1].spoj!==0)continue;if(!l||hypot(l[0]-m.x,l[1]-m.y)>.5)pridej(m.x,m.y)}
  {const m=M[M.length-1];if(!po&&m.b===skut&&!m.b.st&&m.b.gs>1.5&&m.k.e>=0&&!m.v)for(const p of dalCestou(m.k,min(420,m.b.gs*34)))pridej(...p)}
  // ke stání a od něj vede cesta přesně po jeho ose
  const A=G[0],E=G[G.length-1];if(E.hs!=null&&P.length>1){osa(P,E,-1)}if(A.hs!=null&&P.length>1&&!C.length){osa(P,A,1)}}
 konec();if(!C.length)return null
 // kusy za sebou: společná délka, u každého jestli se couvá
 let s0=0;for(const c of C){c.s0=s0;s0+=c.L}out.C=C
 const D0=s0; const smS=prvni.st?prvni.hs??prvni.tr??(o.pl?o.hd*PI/180:null):null;
 if(D0<3){const h=smS??posl.hs??posl.tr??0,c=C[0],a=c.p[0];c.p=[a,[a[0]+sin(h)*KR,a[1]-cos(h)*KR]];c.L=c.h=KR;C.length=1;out.smer=h}
 // promítnutí hlášení na cestu, vždy dopředu
 let sp=0,tp=prvni.t;const R=[],D=s0;for(const[i,q]of Q.entries()){const dt=max(0,q.t-tp),b=min(D,sp+dt*max(q.gs||0,Q[max(0,i-1)].gs||0,3)*1.6+90);let m=[sp,1e9];for(const c of C){const x=max(0,sp-c.s0-(i?6:0)),y=min(c.L,b-c.s0);if(y<x-1e-6)continue;const r=c.kde(q.x,q.y,x,max(x,y));if(r[1]<m[1]-.5)m=[r[0]+c.s0,r[1]]}
  q.s=m[0];q.od=m[1];const vz=!q.gnd;if(q.st){for(let t=q.t;t<=q.te+.01;t+=1)R.push([t,0,q.s,2,1],[t,1,0,20,1]);if(q===posl)for(let t=q.te+1;t<te;t+=1)R.push([t,1,0,20,1])}else{R.push([q.t,0,q.s,1/(vz?14:5+q.gs*.16)/(1+q.od/30)]);if(q.gs>0){/* hlášená rychlost bývá i pár vteřin stará; když nesedí na ujetou cestu, má malou váhu */const a=Q[max(0,i-1)],b=Q[min(Q.length-1,i+1)],vp=b.t-(a.te||a.t)>1?hypot(b.x-a.x,b.y-a.y)/(b.t-(a.te||a.t)):q.gs;R.push([q.t,1,q.gs,1/(abs(q.gs-vp)>max(1.5,vp*.05)?6:vz?1.1:.8)])}}sp=max(sp,q.s);tp=q.te||q.t}
 // směr trupu na zemi hlásí vysílač sám. Váže se na ujetou cestu, ne na čas, takže se letadlo nikdy neotočí na místě.
 if(out.smer==null&&Z.some(Boolean)){const c0=s=>C.findLast(c=>s>=c.s0-1e-6)||C[0];for(const c of C){let v=0;for(const q of Q)if(q.gnd&&q.tr!=null&&q.gs<6&&q.s>=c.s0-.5&&q.s<=c.s0+c.L+.5){const u=q.s-c.s0;v+=cos(q.tr-c.smer(max(0,u-4),min(c.L,u+4)||1))}c.zp=v<-.4}
  const g=Q.filter((q,i)=>Z[i]),s0=max(0,g[0].s-40),s1=min(D0,g[g.length-1].s+150),H=new Krivka(s0,max(s1,s0+8),8),h=[],tec=s=>{const c=c0(s),u=s-c.s0;return c.smer(max(0,u-9),min(c.L,u+7)||1)+(c.zp?PI:0)};let l=g[0].hs??g[0].tr??tec(g[0].s);const od=(a,s,w,e)=>{l=l+uh(a-l);h.push([s,0,l,1/w,e])},B=[];/* hlášený směr bývá i desítky vteřin starý; jedoucí letadlo ale nemůže mířit jinam, než jede */for(const q of g)if(q.hs!=null||q.tr!=null&&!(q.gs>1.2&&abs(uh(q.tr-tec(q.s)))>(q.gs>5?.5:1)))B.push([q.s,q.hs??q.tr,q.hs!=null?.004:.05]);for(let s=s0;s<=s1;s+=8)B.push([s,tec(s),.16]);B.sort((a,b)=>a[0]-b[0]);
  // tečna cesty rozhoduje jen tam, kde hlášený směr chybí
  for(const q of B){if(q[2]===.16){const d=min(...g.filter(w=>w.tr!=null&&w.gs<1.2).map(w=>abs(w.s-q[0])),99);if(abs(uh(q[1]-l))>1.1&&d<25)continue;od(q[1],q[0],d<12?.3:.13,1)}else od(q[1],q[0],q[2],1)}H.uloz(h,.00016);out.H=H}
 const Sx=new Krivka(ta,te,1);
 if(!posl.st){if(posl.gnd){const v=posl.gs,a=v>25?1.6:.4;for(let t=1;t<dal;t++)R.push([posl.t+t,1,max(v>25?9:0,v-a*max(0,t-(v>25?4:9))),1/1.5,1])}
  else if(li&&!li.hi){const c=C[C.length-1],aim=li.e>0?520:DR[li.n]-520,m=c.kde(...bodR(li.n,aim))[0]+c.s0,v=max(50,min(85,posl.gs)),tt=max(0,(m-posl.s)/v);out.sd=m;for(let t=1;t<dal;t++)R.push([posl.t+t,1,t<tt?v:max(18,v-1.5*(t-tt)),1/1.5,1])}
  else for(let t=2;t<dal;t+=2)R.push([posl.t+t,1,posl.gs,1/3,1])}
 if(!prvni.st&&!prvni.gnd)for(let t=2;t<36;t+=2)R.push([prvni.t-t,1,prvni.gs,1/3,1]);if(prvni.st)R.push([ta,0,prvni.s,2,1],[ta+1,1,0,20,1])
 Sx.uloz(R,.3,true,2);
 // do zatáčky se na pojezdu zpomaluje: kde by vyšlo velké odstředivé zrychlení, průběh se přepočítá s nižší rychlostí
 for(let kolo=0;kolo<2;kolo++){let n=0;for(let t=max(ta,T-4);t<te;t+=1){const s=Sx.v(t),v=Sx.v(t,1);if(v<3||v>24)continue;const c=C.findLast(c=>s>=c.s0)||C[0],u=s-c.s0;if(u<8||u>c.L-8)continue;const k=abs(uh(c.smer(u,u+10)-c.smer(u-10,u)))/10,m=Math.sqrt(1.5/max(k,1e-4));if(v>m*1.06){R.push([t,1,m,1/.6,1]);n++}}if(!n)break;Sx.uloz(R,.3,true,2)}out.S=Sx;out.od=prvni.st||!prvni.gnd?-1e9:prvni.t;out.do=skut.te||skut.t;out.st=posl.st;out.klid=posl.st?posl.t:1e18
 // dosednutí a odlepení: místo leží mezi posledním hlášením ze vzduchu a prvním ze země (nebo naopak)
 const sN=(r,a)=>{let m=null;for(const c of C){const k=c.kde(...bodR(r.n,a));if(!m||k[1]<m[1])m=[k[0]+c.s0,k[1]]}return m[1]<60?m[0]:null}
 if(li){const aim=li.e>0?520:DR[li.n]-520,s=out.sd??sN(li,aim);out.sd=li.hi?cl(s??li.hi.s,li.lo.s+max(0,(li.lo.agl-25)/GP*.5),max(li.lo.s+1,li.hi.s)):s;if(out.sd!=null)out.td=Sx.kdy(out.sd,li.lo.t,te)}
 if(lo){const v=VLOF(o.type||'');let t=lo.lo.te||lo.lo.t;while(t<lo.hi.t&&Sx.v(t,1)<v)t+=.1;out.tl=max((lo.lo.te||lo.lo.t)+.1,min(t,lo.hi.t-.1));out.sl=Sx.v(out.tl)}
 // výška podle hlášení, ve vzduchu
 const V=Q.filter((q,i)=>!Z[i]);if(V.length){const z=new Krivka(min(V[0].t,T)-35,max(V[V.length-1].t,T)+dal,2);const ch=q=>q.syn?0:zakl.start!=null&&q.t>Q[zakl.od].t?zakl.start:zakl.dosed!=null&&posl.t>=q.t?zakl.dosed:o.chyba||0;out.ch=ch(V[V.length-1]);z.uloz(V.flatMap(q=>[[q.t,0,max(0,q.agl-ch(q)*(1-ss((q.agl-400)/1200))),1/9],[q.t,1,(q.vr||0)*.00508,1/.9]]),.22,false,2);out.Z=z
  if(out.tl!=null){const W=V.filter(q=>q.t>out.tl+3&&q.t<out.tl+30&&q.vr>300).map(q=>q.vr*.00508);out.wc=cl(W.length?W.reduce((a,b)=>a+b)/W.length:VRT.test(o.type||'')?8:11,6,18);out.zk=stoup(13,out.wc)-z.v(out.tl+13)}}
 out.zem=us[0].g&&out.tl==null&&!V.length;out.vap=VAPP(o.type||'');return out}
// Když se hlášení uprostřed rozjezdu odmlčí, letadlo ve skutečnosti jede dál: dopočítá se rozjezd, odlepení i první stoupání.
function rozjezd(Q,Z,typ){const n=Q.length,q=Q[n-1],p=Q[n-2];if(!p||!Z[n-1]||q.st||q.gs<9)return;const d=draha(q.x,q.y,q.tr??0,30),a=(q.gs-p.gs)/max(.5,q.t-(p.te||p.t));if(!d||a<(q.gs>45?.15:.7))return;const u=(d.e>0?d.a:DR[d.n]-d.a);if(u>2600)return
 const V=VLOF(typ),am=cl(a,1.5,TEZKE.test(typ)?1.9:2.3);let v=q.gs,s=0,tl=null;for(let t=2;t<=36;t+=2){const w=min(V+7,v+am*2*(1-.35*v/V));s+=v+w;v=w;if(tl==null&&v>=V)tl=t;const[x,y]=bodR(d.n,d.a+d.e*s),g=tl==null;Q.push({t:q.t+t,x,y,gs:v,tr:SR[d.n]+(d.e<0?PI:0),agl:g?0:stoup(t-tl,10),vr:g?0:10*(1-exp(-(t-tl)/3.2))*196.85,gnd:g,syn:1});Z.push(g)}}
// kam letadlo nejspíš pojede, než přijde další hlášení: po síti dál, na křižovatkách co nejrovněji
function dalCestou(k,len){const o=[];let e=k.e,sm=k.s,u=sm>0?S[e].l-k.u:k.u;for(let i=0;i<60&&len>0;i++){const z=sm>0?S[e].j:S[e].i,t0=S[e].t+(sm<0?PI:0);if(u>=len){const f=(S[e].l-(u-len))/S[e].l,A=sm>0?N[S[e].i]:N[S[e].j],B=N[z];o.push([mix(A.x,B.x,f),mix(A.y,B.y,f)]);break}o.push([N[z].x,N[z].y]);len-=u;let m=null;for(const[f,j]of N[z].s){if(f===e)continue;const q=S[f].i===z?1:-1,d=abs(uh(S[f].t+(q<0?PI:0)-t0));if(d<1.05&&(!m||d<m.d))m={f,q,d}}if(!m)break;e=m.f;sm=m.q;u=S[e].l}return o}
// Odpovídač se hlásí ze vzduchu už při rozjezdu a ještě i při dojezdu (asi nad 80 uzlů). Na dráze proto rozhoduje výška: dokud se nemění, kola jsou na zemi.
// Ta výška je zároveň skutečná chyba tlakového výškoměru, takže se ví, jak vysoko letadlo opravdu je.
function naDraze(Q,Z,typ){const na=q=>{const d=draha(q.x,q.y,q.tr??0,45);return d&&d.a>-120&&d.a<DR[d.n]+120?d:null},z={};
 for(let i=1;i<Q.length;i++)if(Z[i-1]&&!Z[i]){const q=Q[i];if(na(q)&&q.gs<VLOF(typ)+4&&(q.vr||0)<500){let j=i;z.start=q.agl;z.od=i;while(j<Q.length&&!Q[j].gnd&&na(Q[j])&&Q[j].agl<=z.start+8.5&&(Q[j].vr||0)<700){z.start=min(z.start,Q[j].agl);Z[j++]=true}z.do=j;i=j}}
 for(let i=Q.length-1;i>0;i--)if(Z[i]&&!Z[i-1]){const q=Q[i-1],d=na(q);if(d&&(d.e>0?d.a:DR[d.n]-d.a)>250&&q.gs<VAPP(typ)+6&&abs(q.vr||0)<500){let j=i-1;z.dosed=q.agl;while(j>=0&&!Q[j].gnd){const e=na(Q[j]);if(!e||(e.e>0?e.a:DR[e.n]-e.a)<250||Q[j].agl>z.dosed+8.5||(Q[j].vr||0)<-450)break;Z[j--]=true}i=j+1}}
 return z}
// výběžek tam a zpátky (bod se promítl kousek za předchozí) z cesty zmizí
function bezZpatky(P){const o=[];for(const p of P){while(o.length>1){const a=o[o.length-2],b=o[o.length-1],x=b[0]-a[0],y=b[1]-a[1],u=p[0]-b[0],v=p[1]-b[1];if(x*u+y*v<-.3*hypot(x,y)*hypot(u,v))o.pop();else break}o.push(p)}return o}
// mimo nakreslené osy (vytlačení, najetí na dráhu) vede cesta vyrovnanou křivkou přes hlášení
function vyrovnej(M){const vne=(m,i)=>m.k.e<0||m.k.d>3.2&&!m.b.st&&(M[i-1]?.v||M[i+1]?.k.e<0);for(let i=0;i<M.length;i++)M[i].v=vne(M[i],i);for(let i=M.length-2;i>=0;i--)M[i].v=M[i].v||M[i+1].v&&M[i].k.d>3.2;for(let i=0;i<M.length;i++){if(!M[i].v||M[i].b.st)continue;let j=i;while(j+1<M.length&&M[j+1].v&&!M[j+1].b.st)j++;for(let q=i;q<=j;q++){M[q].x=M[q].b.x;M[q].y=M[q].b.y}const a=max(0,i-1),b=min(M.length-1,j+1);if(b-a>=2){const t=q=>q===M[a]?q.b.te||q.b.t:q.b.t,X=new Krivka(t(M[a]),t(M[b]),2),Y=new Krivka(X.t0,X.t1,2),rx=[],ry=[];for(let q=a;q<=b;q++){const m=M[q],w=q===a||q===b?1/.8:1/3.5;rx.push([t(m),0,m.x,w]);ry.push([t(m),0,m.y,w]);if(m.b.tr!=null&&m.b.gs>3.5){rx.push([t(m),1,sin(m.b.tr)*m.b.gs,1]);ry.push([t(m),1,-cos(m.b.tr)*m.b.gs,1])}}X.uloz(rx,.12);Y.uloz(ry,.12);for(let q=i;q<=j;q++){const m=M[q],z=t(M[q-1]||M[a]),p=[];if(q>a)for(let u=z+1.5;u<t(m)-.7;u+=1.5)p.push([X.v(u),Y.v(u)]);m.p=q>a?p:m.p;m.x=X.v(t(m));m.y=Y.v(t(m))}if(b>j){const m=M[b];m.p=[];for(let u=t(M[j])+1.5;u<t(m)-.7;u+=1.5)m.p.push([X.v(u),Y.v(u)])}}i=j}}
function draha1(n,x,y,tr){const[a,b]=rw(n,x,y),c=cos(tr-SR[n]),e=c>0?1:-1,zb=e>0?-a:a-DR[n];return abs(c)>.985&&abs(b)<60+max(0,zb)*.05&&zb<9000?{e,zb:max(zb,1)}:null}
const stoup=(t,w)=>t<=0?0:w*(t-3.2*(1-exp(-t/3.2)))
// posledních 26 m ke stání (nebo prvních od něj) vede po jeho ose
function osa(P,q,k){const h=q.hs,f=(x,y)=>(x-q.x)*sin(h)-(y-q.y)*cos(h);if(k<0)P.reverse();let i=0;while(i<P.length-1&&hypot(P[i][0]-q.x,P[i][1]-q.y)<46)i++;const zb=P.slice(i),d=zb.length?f(...zb[0]):-60;P.length=0;P.push([q.x,q.y]);const s=d<=0?-1:1;for(const m of[13,26])P.push([q.x+sin(h)*m*s,q.y-cos(h)*m*s]);P.push(...zb);if(k<0)P.reverse()}
// ---- stav letadla v čase t podle plánu
export function stav(p,t){const s=cl(p.S.v(t),-4000,1e9),v=max(0,p.S.v(t,1)),a=p.S.v(t,2),C=p.C;let c=C[0];for(const q of C)if(s>=q.s0-1e-6)c=q;const u=s-c.s0,[x,y]=c.v(c===C[C.length-1]?u:min(u,c.L)),zem=p.td!=null&&t>=p.td||p.tl!=null&&t<p.tl||p.td==null&&p.tl==null&&p.zem,zv=p.tl!=null&&t>=p.tl
 // na zemi míří trup podle předního a hlavního kola, ve vzduchu podle dráhy letu
 let hd;if(p.smer!=null)hd=p.smer;else{const l=30;hd=c.smer(u-l*.6,u+l*.5);if(p.H){const k=zem?(p.sd!=null&&p.td!=null?ss((s-p.sd)/160):1)*(p.sl!=null?ss((p.sl-s)/160):1):0;if(k>0)hd+=uh(p.H.v(cl(s,p.H.t0,p.H.t1))-hd)*k}}
 let z=0,vz=0,th=0,ba=0;if(!zem){const d=p.sd!=null?p.sd-s:1e9,f=q=>{const sq=p.S.v(q),dq=p.sd!=null?p.sd-sq:1e9;let h=p.Z?p.Z.v(q):0;if(zv){const r=q-p.tl,m=stoup(r,p.wc),k=p.zk*(1-ss((r-12)/26));h=mix(m,h+k,ss((r-7)/12))}
   if(p.sd!=null&&dq<11000){const g=profil(dq),w=abs(h-g)>70+g*.7&&dq>3000?0:ss((10500-dq)/4500);h=mix(h,g,w)}return max(0,h)}
  z=f(t);vz=(f(t+.25)-f(t-.25))/.5;const g=atan2(vz,max(30,v)),al=cl(.1*(p.vap/max(40,v))**2,.018,.115);th=cl(g+al,-.06,.27)
  const w=max(20,v*1.6),k=uh(c.smer(u+w*.5,u+w*1.5)-c.smer(u-w*1.5,u-w*.5))/(2*w);ba=cl(Math.atan(v*v*k/9.81),-.5,.5)*ss((z-12)/60)}
 if(p.tl!=null&&t>p.tl-3.3&&t<p.tl+14){const r=p.wc/78+.095,cil=mix(r,zv?th:r,ss((t-p.tl-1.5)/8));th=cil*ss((t-p.tl+3.3)/6.4)}
 if(p.td!=null&&t>=p.td){const e=t-p.td;th=p.thd??(p.thd=stav(p,p.td-.05).th);th*=1-ss((e-.7)/3.6)}
 return{x,y,z,hd,v,a,vz,th,ba,zem,zp:zem&&!!c.zp&&v>.05,s}}
// ---- plynulé navázání: rozdíl starého a nového plánu se rozpustí polynomem, který drží polohu, rychlost i zrychlení
const KAN=['x','y','z','hd','th','ba'];
export const zbyde=(o,i,t)=>{const[L,p,v,a]=o.d[i],u=(t-o.T)/L;if(u>=1||u<0)return 0;const u2=u*u,u3=u2*u,u4=u3*u,u5=u4*u;return p*(1-10*u3+15*u4-6*u5)+v*L*(u-6*u3+8*u4-3*u5)+a*L*L*.5*(u2-3*u3+3*u4-u5)}
// dokud se rozdíl rozpouští, míří letadlo tam, kam se opravdu pohybuje, a podle toho se i naklání
function oprava(r,o,t){if(r.v<3||r.zp||t-o.T>max(o.d[0][0],o.d[1][0]))return[0,0];const e=.25,x0=zbyde(o,0,t),y0=zbyde(o,1,t),t1=t-o.T<e?t+e:t,xa=zbyde(o,0,t1-e),xb=zbyde(o,0,t1+e),ya=zbyde(o,1,t1-e),yb=zbyde(o,1,t1+e),vx=(xb-xa)/(2*e),vy=(yb-ya)/(2*e),ax=(xb-2*(t1===t?x0:zbyde(o,0,t1))+xa)/(e*e),ay=(yb-2*(t1===t?y0:zbyde(o,1,t1))+ya)/(e*e),c=cos(r.hd),q=sin(r.hd),V=max(5,r.v+vx*q-vy*c),n=vx*c+vy*q,an=ax*c+ay*q,k=ss((r.v-3)/5);return[atan2(n,V)*k,r.zem?0:cl(Math.atan(an/9.81),-.4,.4)*ss((r.z-12)/60)]}
export function navaz(stary,novy,T){const D=.5,A=[T-D,T,T+D].map(stary),B=[T-D,T,T+D].map(t=>stav(novy,t)),w=(j,k)=>k==='hd'?uh(A[j][k]-B[j][k]):A[j][k]-B[j][k],Sn=B[1],zem=Sn.zem,d=hypot(w(1,'x'),w(1,'y'));if(d>(zem?Sn.v>12||A[1].v>12?1500:260:3500)||abs(w(1,'z'))>600)return null
 const rv=hypot(w(2,'x')-w(0,'x'),w(2,'y')-w(0,'y')),Tx=cl(2.5+Math.sqrt(d)*1.45+rv*(Sn.v>12?.9:.5),4,zem?30:45),o={T,hs:null,d:KAN.map((k,i)=>{const p=w(1,k),v=(w(2,k)-w(0,k))/(2*D),a=(w(2,k)-2*p+w(0,k))/(D*D);return[i<2?Tx:i===2?cl(4+Math.sqrt(abs(p))*1.3,6,24):i===3?cl(2+abs(p)*5,3,9):3.5,p,v,i<2?cl(a,-4,4):0]})};
 const[h,b]=oprava(Sn,o,T);o.d[3][1]-=h;o.d[5][1]-=b;if(zem)o.hs=[Sn.s,max(35,Sn.v*4),o.d[3][1]];return o}
export function vysledek(p,o,t){const r=stav(p,t);if(o){const[h,b]=oprava(r,o,t);KAN.forEach((k,i)=>{r[k]+=k==='hd'&&o.hs?o.hs[2]*(1-ss((r.s-o.hs[0])/o.hs[1])):zbyde(o,i,t)});r.hd+=h;r.ba+=b}r.z=max(0,r.zem?r.z*cl(1-(t-(p.td??-1e9))/.8):r.z);return r}
