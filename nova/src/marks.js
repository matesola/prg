import * as T from 'three'
import {ground} from './field.js'
import {teren} from './teren.js'
// Značení provozní plochy: pásky počítané ve vertex shaderu. Blízko mají skutečnou šířku a černý lem, daleko nejméně pixel a místo tenčí jsou průhlednější, takže neblikají.
const COL={Y:[.90,.66,.18],O:[.80,.33,.15],B:[.13,.33,.60],R:[.60,.09,.075],W:[1.5,1.5,1.46]},LEM={Y:.09,O:.09,B:.07,R:0,W:0}
export function buildMarks(scene,data,load,max){
 const P=[],N=[],S=[],C=[],I=[],add=(p,w,k,o=0)=>{const n=p.length;if(n<2)return;const c=COL[k],b=P.length/3
  for(let i=0;i<n;i++){const a=p[Math.max(0,i-1)],q=p[Math.min(n-1,i+1)],m=p[i];let x1=m[0]-a[0],y1=m[1]-a[1],x2=q[0]-m[0],y2=q[1]-m[1];const l1=Math.hypot(x1,y1)||1,l2=Math.hypot(x2,y2)||1;if(!i){x1=x2/l2;y1=y2/l2}else{x1/=l1;y1/=l1}if(i===n-1){x2=x1;y2=y1}else{x2/=l2;y2/=l2}
   let tx=x1+x2,ty=y1+y2;const l=Math.hypot(tx,ty)||1;tx/=l;ty/=l;const s=1/Math.max(.45,tx*x1+ty*y1),nx=-ty*s,ny=tx*s;for(const e of [-1,1]){P.push(m[0]+nx*o,.012+teren(m[0]+nx*o,m[1]+ny*o),m[1]+ny*o);N.push(nx*e,ny*e);S.push(e,w/2,LEM[k]);C.push(...c)}if(i<n-1)I.push(b+i*2,b+i*2+1,b+i*2+2,b+i*2+1,b+i*2+3,b+i*2+2)}}
 // kusy čáry podle délky: čárka, mezera; „zip" je dvojice řad, kde se čárky střídají
 const cut=(p,a,b)=>{const D=[0];for(let i=1;i<p.length;i++)D.push(D[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const at=d=>{let i=1;while(i<D.length-1&&D[i]<d)i++;const t=(d-D[i-1])/((D[i]-D[i-1])||1);return[p[i-1][0]+(p[i][0]-p[i-1][0])*t,p[i-1][1]+(p[i][1]-p[i-1][1])*t]};const o=[at(a)];for(let i=1;i<D.length-1;i++)if(D[i]>a+.02&&D[i]<b-.02)o.push(p[i]);o.push(at(b));return o},len=p=>p.reduce((s,q,i)=>i?s+Math.hypot(q[0]-p[i-1][0],q[1]-p[i-1][1]):0,0)
 for(const [k,w,ds,f] of data.c){const p=[];for(let i=0;i<f.length;i+=2)p.push([f[i]/20,f[i+1]/20])
  if(k==='Z'){const L=len(p);for(let d=0,j=0;d<L-.4;d+=.95,j++)add(cut(p,d,Math.min(L,d+.95)),.26,'W',j%2?.15:-.15)}else if(ds){const L=len(p);for(let d=0;d<L-.2;d+=ds[0]+ds[1])add(cut(p,d,Math.min(L,d+ds[0])),w,k)}else add(p,w,k)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(P.map((v,i)=>i%3===1?1:0),3));g.setAttribute('nn',new T.Float32BufferAttribute(N,2));g.setAttribute('ss',new T.Float32BufferAttribute(S,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I)
 const flat=m=>Object.assign(m,{transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-12}),lines=flat(ground(null,{near:true,line:true}));lines.vertexColors=true
 const q=[],t=[],[W,H]=data.a;for(const [u,w,th,a,b,x,y,tw,hh] of data.q){const c=Math.cos(th*Math.PI/180),s=Math.sin(th*Math.PI/180),v=(X,Y,i,j)=>{q.push(u+X*c-Y*s,.016+teren(u+X*c-Y*s,w+X*s+Y*c),w+X*s+Y*c);t.push((x+tw*i)/W,1-(y+hh*j)/H)};v(-a/2,-b/2,0,0);v(-a/2,b/2,0,1);v(a/2,b/2,1,1);v(-a/2,-b/2,0,0);v(a/2,b/2,1,1);v(a/2,-b/2,1,0)}
 const e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(q,3));e.setAttribute('normal',new T.Float32BufferAttribute(q.map((v,i)=>i%3===1?1:0),3));e.setAttribute('uv',new T.Float32BufferAttribute(t,2))
 const map=load('/nova/t/napisy.webp');map.colorSpace=T.SRGBColorSpace;map.anisotropy=Math.min(16,max);const signs=flat(ground(map,{near:true}))
 const out=[[g,lines,1],[e,signs,2]].map(([g,m,r])=>{const o=new T.Mesh(g,m);o.receiveShadow=true;o.frustumCulled=false;o.renderOrder=r-3;scene.add(o);return o});return out
}
