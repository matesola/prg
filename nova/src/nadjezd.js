import * as T from 'three'
import {V,Kit,stinidlo,MAT as M,skin} from './kit.js'
import {teren} from './teren.js'
// Nadjezd Aviatické přes ulici K Letišti: dvě mostovky. Obrys z ortofota a OpenStreetMap, výška navazuje na terén na obou koncích (ve skutečnosti leží asi o metr výš,
// terén města je v modelu snížený). Tloušťka desky, sloupy pod ní a tvar zábradlí jsou odhad, zespodu jsme most neviděli.
const MOSTY=[{p:[[543.5,-741],[519.5,-708.5],[500,-686.5],[511.5,-678],[535,-702],[549.4,-717.6],[560.6,-733]],a:[505.8,-682.2],b:[552,-737],okraje:[[0,1,2],[3,4,5,6]]},{p:[[562.6,-736.4],[550.4,-717.6],[536.4,-698],[535.2,-690],[545.6,-689.4],[560.4,-710.5],[578,-731]],a:[540.4,-689.7],b:[570.3,-733.7],okraje:[[0,1,2,3],[4,5,6]]}]
const uvnitr=(p,u,w)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>w)!==(p[j][1]>w)&&u<(p[j][0]-p[i][0])*(w-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c}
const vyska=(m,u,w)=>{const dx=m.b[0]-m.a[0],dz=m.b[1]-m.a[1],t=Math.min(1,Math.max(0,((u-m.a[0])*dx+(w-m.a[1])*dz)/(dx*dx+dz*dz)));return teren(...m.a)*(1-t)+teren(...m.b)*t+.06}
// povrch, po kterém se jezdí: terén, nebo mostovka nad ním
export function povrch(u,w){const y=teren(u,w);if(u<498||u>580||w<-742||w>-676)return y;for(const m of MOSTY)if(uvnitr(m.p,u,w))return Math.max(y,vyska(m,u,w));return y}
export const naMoste=(u,w)=>MOSTY.some(m=>uvnitr(m.p,u,w))
export function buildNadjezd(scene,{horni,dolni,sheet}){
 const E=[492,592,-752,-672],uv=o=>(x,z)=>[((x-E[0])/(E[1]-E[0])+o)/2,1-(z-E[2])/(E[3]-E[2])]
 const zem=sheet([[498,-684],[513,-675],[549,-685],[566,-707],[582,-730],[566,-742],[542,-746],[516,-711]],null,uv(1),dolni,.10);
 const P=[],N=[],U=[],k=new Kit(),St=new Kit(),bet=skin(new T.MeshStandardMaterial({color:0xa9a69d,roughness:.9}),{dirt:.16,streak:.10})
 for(const m of MOSTY){const y=(u,w)=>vyska(m,u,w),g=new T.ShapeGeometry(new T.Shape(m.p.map(q=>new T.Vector2(q[0],-q[1])))).toNonIndexed().attributes.position;for(let i=0;i<g.count;i++){const x=g.getX(i),z=-g.getY(i);P.push(x,y(x,z),z);N.push(0,1,0);U.push(...uv(0)(x,z))}
  const dolu=[];for(let i=0;i<g.count;i+=3)for(const j of[0,2,1]){const x=g.getX(i+j),z=-g.getY(i+j);dolu.push(x,y(x,z)-1,z)}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(dolu,3));q.computeVertexNormals();k.add(bet,q);St.add(bet,q)
  for(const o of m.okraje)for(let i=0;i<o.length-1;i++){const a=m.p[o[i]],b=m.p[o[i+1]],A=V(a[0],y(...a),a[1]),B=V(b[0],y(...b),b[1]),d=V(0,1,0),z=h=>[A.clone().addScaledVector(d,h),B.clone().addScaledVector(d,h)];k.bar(bet,...z(-.42),.34,1.3);St.bar(bet,...z(-.42),.34,1.3);k.bar(M.galv,...z(1.1),.06);k.bar(M.galv,...z(.72),.07,.28);const L=A.distanceTo(B),n=Math.ceil(L/2.5);for(let j=0;j<=n;j++){const s=A.clone().lerp(B,j/n);k.box(M.galv,s.x,s.y+.62,s.z,.08,1,.08)}}}
 // sloupy po stranách vozovky pod mostem
 const a=V(595.73,0,-702.68),d=V(-.971,0,-.238),n=V(.238,0,-.971);for(const s of[-9.6,9.6])for(let t=22;t<86;t+=5.2){const p=a.clone().addScaledVector(d,t).addScaledVector(n,s);for(const m of MOSTY)if(uvnitr(m.p,p.x,p.z)){const y0=teren(p.x,p.z)-.3,y1=vyska(m,p.x,p.z)-.95;if(y1-y0>.6){k.cyl(bet,p.x,(y0+y1)/2,p.z,.42,.42,y1-y0,14)}}}
 k.build(scene,{cast:false});stinidlo(St,scene);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));const o=new T.Mesh(g,horni);o.receiveShadow=true;scene.add(o,zem);return zem
}
