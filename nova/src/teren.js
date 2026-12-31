import * as T from 'three'
import {u0,w0,krok,nu,nw,lsb,data} from './teren_data.js'
// Terén na straně města: příjezd před Terminálem 1 leží 5 m nad letištní plochou, u Terminálu 2 necelé 3 m. Plocha sama zůstává v modelu rovná (y = 0).
// Výšky z DMR 5G © ČÚZK po 4 m, zpracování a zjednodušení popisuje nova/tools/teren.py.
const H=Float32Array.from(atob(data),c=>c.charCodeAt(0)*lsb),u1=u0+(nu-1)*krok,w1=w0+(nw-1)*krok
export const MESTO=5.2,PRED2=2.8
export function teren(u,w){if(u<=u0||u>=u1||w<=w0||w>=w1)return 0;const a=(u-u0)/krok,b=(w-w0)/krok,i=a|0,j=b|0,s=a-i,t=b-j,n=j*nu+i;return(H[n]*(1-s)+H[n+1]*s)*(1-t)+(H[n+nu]*(1-s)+H[n+nu+1]*s)*t}
// stavba nebo strom: nejnižší místo pod půdorysem
export const pata=p=>Math.min(...p.map(([u,w])=>teren(u,w)))
// kde paprsek narazí na zem; bez terénu by dvojí klepnutí mířilo pod silnici
export function naZem(o,d,dal=6000){if(d.y>-1e-3&&o.y>8)return null;let a=0;const h=t=>o.y+d.y*t-teren(o.x+d.x*t,o.z+d.z*t);if(d.y<0&&o.y>8)a=(8-o.y)/d.y;if(h(a)<0)return a;for(let t=a,k=0;k<4000&&t<dal;k++){const c=h(t),n=t+Math.max(.5,c*.5);if(h(n)<=0){let p=t,q=n;for(let i=0;i<18;i++){const m=(p+q)/2;h(m)>0?p=m:q=m}return q}t=n;if(d.y>=0&&o.y+d.y*t>8)return null}return null}
// Zvedne plochý plech na terén. Nejdřív se rozřeže po 24 m, pak se trojúhelníky dělí po hranách. O každé hraně rozhoduje jen ona sama, takže sousední díly na sebe vždycky navážou.
const DIL=24,daleko=(u,w)=>u<u0||u>u1||w<w0||w>w1
function delit(a,b){const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<2.4)return false;const h0=teren(...a),h1=teren(...b),n=Math.max(3,Math.ceil(L/3));for(let i=1;i<n;i++){const t=i/n;if(Math.abs(teren(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)-h0-(h1-h0)*t)>.05)return true}return false}
// rozřízne mnohoúhelník přímkou x = c (o = 0) nebo z = c (o = 1)
function rez(p,o,c){const A=[],B=[],n=p.length;for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n],d=a[o]-c,e=b[o]-c;if(d<=0)A.push(a);if(d>=0)B.push(a);if(d*e<0){const t=d/(d-e),q=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];q[o]=c;A.push(q);B.push(q)}}return[A,B]}
export function naTeren(g){const p=g.attributes.position,J=g.index?[...g.index.array]:[...Array(p.count).keys()],X=[],I=[],cis=new Map(),bod=q=>{const k=Math.round(q[0]*200)+','+Math.round(q[1]*200);let i=cis.get(k);if(i===undefined)cis.set(k,i=X.push(q)-1);return i}
 for(let i=0;i<J.length;i+=3){let l=[[0,1,2].map(j=>[p.getX(J[i+j]),p.getZ(J[i+j])])];for(const[o,a,b]of[[0,u0,u1],[1,w0,w1]])for(let c=a;c<=b;c+=DIL){const n=[];for(const q of l){if(q.every(v=>v[o]<=c)||q.every(v=>v[o]>=c)){n.push(q);continue}for(const r of rez(q,o,c))if(r.length>2)n.push(r)}l=n}
  for(const q of l){const v=q.map(bod).filter((i,j,m)=>i!==m[(j+1)%m.length]);if(v.length===3)I.push(...v);else if(v.length>3){/* vějíř ze středu: body bývají na jedné přímce a z rohu by vznikaly trojúhelníky bez plochy */const s=bod([0,1].map(o=>v.reduce((a,i)=>a+X[i][o],0)/v.length));v.forEach((i,j)=>I.push(s,i,v[(j+1)%v.length]))}}}
 const pul=new Map(),klic=(i,j)=>i<j?i*2097152+j:j*2097152+i,mid=(i,j)=>{const k=klic(i,j);let m=pul.get(k);if(m===undefined){m=delit(X[i],X[j])?X.push([(X[i][0]+X[j][0])/2,(X[i][1]+X[j][1])/2])-1:-1;pul.set(k,m)}return m}
 let st=[],out=[];for(let i=0;i<I.length;i+=3)st.push([I[i],I[i+1],I[i+2]])
 while(st.length){const[a,b,c]=st.pop();if(Math.abs((X[b][0]-X[a][0])*(X[c][1]-X[a][1])-(X[c][0]-X[a][0])*(X[b][1]-X[a][1]))<.04){out.push(a,b,c);continue}const x=mid(a,b),y=mid(b,c),z=mid(c,a),n=(x>=0)+(y>=0)+(z>=0);if(!n){out.push(a,b,c);continue}
  if(n===3)st.push([a,x,z],[x,b,y],[z,y,c],[x,y,z]);else if(n===1){if(x>=0)st.push([a,x,c],[x,b,c]);else if(y>=0)st.push([b,y,a],[y,c,a]);else st.push([c,z,b],[z,a,b])}
  else if(x<0)st.push([c,z,y],[z,a,b],[z,b,y]);else if(y<0)st.push([a,x,z],[x,b,c],[x,c,z]);else st.push([b,y,x],[y,c,a],[y,a,x])}
 const P=new Float32Array(X.length*3),e=.6,N=new Float32Array(X.length*3);X.forEach(([u,w],i)=>{P.set([u,teren(u,w),w],i*3);const a=(teren(u-e,w)-teren(u+e,w))/2/e,b=(teren(u,w-e)-teren(u,w+e))/2/e,l=Math.hypot(a,1,b);N.set([a/l,1/l,b/l],i*3)})
 const o=new T.BufferGeometry();o.setAttribute('position',new T.BufferAttribute(P,3));o.setAttribute('normal',new T.BufferAttribute(N,3));o.setAttribute('uv',new T.BufferAttribute(new Float32Array(X.length*2),2));o.setIndex(out);return o}

// Rozdělí hustý plech na díly po 240 m se společnými body, ať se nekreslí terén za zády.
export function naDily(o){const g=o.geometry,x=g.index.array,p=g.attributes.position,D=new Map();if(x.length<9000)return[o]
 for(let i=0;i<x.length;i+=3){const u=(p.getX(x[i])+p.getX(x[i+1])+p.getX(x[i+2]))/3,w=(p.getZ(x[i])+p.getZ(x[i+1])+p.getZ(x[i+2]))/3,k=daleko(u,w)?'':Math.floor(u/240)+','+Math.floor(w/240);if(!D.has(k))D.set(k,[]);D.get(k).push(x[i],x[i+1],x[i+2])}
 return[...D.values()].map(l=>{const q=new T.BufferGeometry(),b=new T.Box3(),v=new T.Vector3();for(const n in g.attributes)q.setAttribute(n,g.attributes[n]);q.setIndex(l);for(const i of l)b.expandByPoint(v.fromBufferAttribute(p,i));q.boundingBox=b;q.boundingSphere=b.getBoundingSphere(new T.Sphere());const m=new T.Mesh(q,o.material);m.receiveShadow=true;return m})}
