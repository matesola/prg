import * as T from 'three'
import {u0,w0,krok,nu,nw,lsb,data} from './teren_data.js'
import {k0,l0,kk,ku,kw,kraj} from './krajina_data.js'
// Terén na straně města: příjezd před Terminálem 1 leží 5 m nad letištní plochou, u Terminálu 2 necelé 3 m. Plocha sama zůstává v modelu rovná (y = 0).
// Výšky z DMR 5G © ČÚZK po 4 m, zpracování a zjednodušení popisuje nova/tools/teren.py.
const H=Float32Array.from(atob(data),c=>c.charCodeAt(0)*lsb),u1=u0+(nu-1)*krok,w1=w0+(nw-1)*krok
export const MESTO=5.2,PRED2=2.8
// Širší kraj kolem drah po 25 m (nova/tools/krajina.py), vyhlazený kvadratickým splajnem. Uvnitř jemné mřížky a na zpevněných plochách je nula, u okraje jemné mřížky se k nule plynule vrací.
const Q=Int8Array.from(atob(kraj),c=>c.charCodeAt(0)<<24>>24),KR=Float32Array.from(Q,q=>q*Math.abs(q)*.0022)
export function sirsi(u,w){const a=(u-k0)/kk,b=(w-l0)/kk,i=Math.round(a),j=Math.round(b);if(i<1||j<1||i>=ku-1||j>=kw-1)return 0;const s=a-i,t=b-j,x=[.5*(.5-s)*(.5-s),.75-s*s,.5*(.5+s)*(.5+s)],y=[.5*(.5-t)*(.5-t),.75-t*t,.5*(.5+t)*(.5+t)];let h=0;for(let q=0;q<3;q++){const n=(j+q-1)*ku+i-1;h+=y[q]*(x[0]*KR[n]+x[1]*KR[n+1]+x[2]*KR[n+2])}
 if(h){const d=Math.hypot(Math.max(u0-u,u-u1,0),Math.max(w0-w,w-w1,0));if(d<40)h*=d/40;/* okraj kraje se k nule vrací zvolna, jinak by na něm stál sráz */const e=Math.min(u-k0,k0+(ku-1)*kk-u,w-l0,l0+(kw-1)*kk-w)/600;if(e<1)h*=e<0?0:e*e*(3-2*e)}return h}
// vyhlídkové valy: travnatý kopec s rovnou plošinou, tvar popisuje vyhlidky.js
export const VALY=[]
const val=(u,w)=>{for(const v of VALY)if(Math.abs(u-v.u)<v.r&&Math.abs(w-v.w)<v.r)return v.h(u,w);return 0}
export function teren(u,w){if(u<=u0||u>=u1||w<=w0||w>=w1)return sirsi(u,w)+val(u,w);const a=(u-u0)/krok,b=(w-w0)/krok,i=a|0,j=b|0,s=a-i,t=b-j,n=j*nu+i;return(H[n]*(1-s)+H[n+1]*s)*(1-t)+(H[n+nu]*(1-s)+H[n+nu+1]*s)*t}
// stavba nebo strom: nejnižší místo pod půdorysem
export const pata=p=>Math.min(...p.map(([u,w])=>teren(u,w)))
// kde paprsek narazí na zem; bez terénu by dvojí klepnutí mířilo pod silnici
export function naZem(o,d,dal=6000){if(d.y>-1e-3&&o.y>8)return null;let a=0;const h=t=>o.y+d.y*t-teren(o.x+d.x*t,o.z+d.z*t);if(d.y<0&&o.y>8)a=(8-o.y)/d.y;if(h(a)<0)return a;for(let t=a,k=0;k<4000&&t<dal;k++){const c=h(t),n=t+Math.max(.5,c*.5);if(h(n)<=0){let p=t,q=n;for(let i=0;i<18;i++){const m=(p+q)/2;h(m)>0?p=m:q=m}return q}t=n;if(d.y>=0&&o.y+d.y*t>8)return null}return null}
// Zvedne plochý plech na terén. Nejdřív se rozřeže po 24 m, pak se trojúhelníky dělí po hranách. O každé hraně rozhoduje jen ona sama, takže sousední díly na sebe vždycky navážou.
const DIL=24,VELKY=120,K1=k0+(ku-1)*kk,L1=l0+(kw-1)*kk,jemne=(u,w)=>u>=u0&&u<=u1&&w>=w0&&w<=w1||VALY.some(v=>Math.abs(u-v.u)<=v.r&&Math.abs(w-v.w)<=v.r)
function delit(a,b){const L=Math.hypot(b[0]-a[0],b[1]-a[1]),f=jemne(...a)&&jemne(...b),od=f?.05:.3;if(L<(f?VALY.some(v=>Math.abs(a[0]-v.u)<=v.r&&Math.abs(a[1]-v.w)<=v.r)?.9:2.4:24))return false;const h0=teren(...a),h1=teren(...b),n=Math.max(3,Math.ceil(L/(f?L<12?1:3:12)));for(let i=1;i<n;i++){const t=i/n;if(Math.abs(teren(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)-h0-(h1-h0)*t)>od)return true}return false}
// rozřízne mnohoúhelník přímkou x = c (o = 0) nebo z = c (o = 1)
function rez(p,o,c){const A=[],B=[],n=p.length;for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n],d=a[o]-c,e=b[o]-c;if(d<=0)A.push(a);if(d>=0)B.push(a);if(d*e<0){const t=d/(d-e),q=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];q[o]=c;A.push(q);B.push(q)}}return[A,B]}
// přímky řezu: celým krajem po 120 m, v jemné mřížce po 24 m a na vyhlídkových valech po 6 m; drobné řezy jen tam, kam patří
const zasah=(a,b,c,d)=>q=>{let n=1e9,m=-1e9,o=1e9,p=-1e9;for(const v of q){if(v[0]<n)n=v[0];if(v[0]>m)m=v[0];if(v[1]<o)o=v[1];if(v[1]>p)p=v[1]}return m>a+.01&&n<b-.01&&p>c+.01&&o<d-.01}
function kdeRezat(){const l=[],okno=(a,b,c,d,k)=>{const z=zasah(a,b,c,d);for(const[e,f,o]of[[a,b,0],[c,d,1]]){l.push([e,o,z],[f,o,z]);for(let x=e+k;x<f;x+=k)l.push([x,o,z])}};for(let c=k0;c<=K1;c+=VELKY)l.push([c,0]);for(let c=l0;c<=L1;c+=VELKY)l.push([c,1]);okno(u0,u1,w0,w1,DIL);for(const v of VALY)okno(v.u-v.r,v.u+v.r,v.w-v.r,v.w+v.r,6);return l}
export function naTeren(g){const rezy=kdeRezat();const p=g.attributes.position,J=g.index?[...g.index.array]:[...Array(p.count).keys()],X=[],I=[],cis=new Map(),bod=q=>{const k=Math.round(q[0]*200)+','+Math.round(q[1]*200);let i=cis.get(k);if(i===undefined)cis.set(k,i=X.push(q)-1);return i}
 for(let i=0;i<J.length;i+=3){let l=[[0,1,2].map(j=>[p.getX(J[i+j]),p.getZ(J[i+j])])];for(const[c,o,ma]of rezy){const n=[];for(const q of l){if(q.every(v=>v[o]<=c)||q.every(v=>v[o]>=c)||ma&&!ma(q)){n.push(q);continue}for(const r of rez(q,o,c))if(r.length>2)n.push(r)}l=n}
  for(const q of l){const v=q.map(bod).filter((i,j,m)=>i!==m[(j+1)%m.length]);if(v.length===3)I.push(...v);else if(v.length>3){/* vějíř ze středu: body bývají na jedné přímce a z rohu by vznikaly trojúhelníky bez plochy */const s=bod([0,1].map(o=>v.reduce((a,i)=>a+X[i][o],0)/v.length));v.forEach((i,j)=>I.push(s,i,v[(j+1)%v.length]))}}}
 const pul=new Map(),klic=(i,j)=>i<j?i*2097152+j:j*2097152+i,mid=(i,j)=>{const k=klic(i,j);let m=pul.get(k);if(m===undefined){m=delit(X[i],X[j])?X.push([(X[i][0]+X[j][0])/2,(X[i][1]+X[j][1])/2])-1:-1;pul.set(k,m)}return m}
 let st=[],out=[];for(let i=0;i<I.length;i+=3)st.push([I[i],I[i+1],I[i+2]])
 while(st.length){const[a,b,c]=st.pop();if(Math.abs((X[b][0]-X[a][0])*(X[c][1]-X[a][1])-(X[c][0]-X[a][0])*(X[b][1]-X[a][1]))<.04){out.push(a,b,c);continue}const x=mid(a,b),y=mid(b,c),z=mid(c,a),n=(x>=0)+(y>=0)+(z>=0);if(!n){out.push(a,b,c);continue}
  if(n===3)st.push([a,x,z],[x,b,y],[z,y,c],[x,y,z]);else if(n===1){if(x>=0)st.push([a,x,c],[x,b,c]);else if(y>=0)st.push([b,y,a],[y,c,a]);else st.push([c,z,b],[z,a,b])}
  else if(x<0)st.push([c,z,y],[z,a,b],[z,b,y]);else if(y<0)st.push([a,x,z],[x,b,c],[x,c,z]);else st.push([b,y,x],[y,c,a],[y,a,x])}
 // sukně: hrana, kterou má jen jeden trojúhelník, dostane pásek půl metru dolů. Kde na sebe díly nenavazují bod na bod, není pak mezi nimi vidět skulina.
 {const h=new Map();for(let i=0;i<out.length;i+=3)for(const[a,b]of[[0,1],[1,2],[2,0]]){const x=out[i+a],y=out[i+b],k=klic(x,y);h.set(k,h.has(k)?null:[x,y])}const dolu=new Map(),d=i=>{let j=dolu.get(i);if(j===undefined)dolu.set(i,j=X.push([X[i][0],X[i][1],-.5])-1);return j};for(const q of h.values())if(q&&(teren(...X[q[0]])||teren(...X[q[1]])))out.push(q[1],q[0],d(q[0]),q[1],d(q[0]),d(q[1]))}
 const P=new Float32Array(X.length*3),e=.6,N=new Float32Array(X.length*3);X.forEach(([u,w,dz],i)=>{P.set([u,teren(u,w)+(dz||0),w],i*3);const a=(teren(u-e,w)-teren(u+e,w))/2/e,b=(teren(u,w-e)-teren(u,w+e))/2/e,l=Math.hypot(a,1,b);N.set([a/l,1/l,b/l],i*3)})
 const o=new T.BufferGeometry();o.setAttribute('position',new T.BufferAttribute(P,3));o.setAttribute('normal',new T.BufferAttribute(N,3));o.setAttribute('uv',new T.BufferAttribute(new Float32Array(X.length*2),2));o.setIndex(out);return o}
