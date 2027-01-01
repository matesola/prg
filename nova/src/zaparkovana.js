import * as T from 'three'
import {V,stinitko} from './kit.js'
// Zaparkovaná auta: devět set stojících aut ve třech typech. Kreslí se po typech najednou (instance), dál od kamery z hrubšího tvaru,
// a jen ta, která jsou v záběru. Stín vrhá vždycky nejhrubší tvar, o pár procent menší, aby auto nestínilo samo sebe.
const TYPY=['auto','kombi','dodavka'],MALE=40,M=new T.Matrix4(),F=new T.Frustum(),PV=new T.Matrix4(),S=new T.Sphere(V(),2.7)
const mini=d=>{const g=new T.BufferGeometry(),a=(n,l,k)=>g.setAttribute(n,new T.Float32BufferAttribute(l,k));a('position',d.p,3);a('normal',d.n,3);a('uv',d.uv,2);a('uv1',d.uv1,2);a('color',d.c,3);g.setIndex(d.i);return g}
export class Zaparkovana{
 constructor(scene,P,auta,J){
  this.auta=auta;this.kl='';this.s={};const g=new T.Group();g.name='vozy';const mk=(geo,n,mat)=>{const o=new T.InstancedMesh(geo,mat,n);o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3),3);for(const a of[o.instanceMatrix,o.instanceColor])a.setUsage(T.DynamicDrawUsage);o.frustumCulled=false;o.raycast=()=>{};o.count=0;o.visible=false;o.receiveShadow=true;g.add(o);return o}
  for(const t of TYPY){const l=auta.filter(v=>v.typ===t),m=mini(J[t]),pole=new Map();for(const v of l)if(v.nx===undefined){const k=Math.floor(v.x/300)+','+Math.floor(v.z/300);if(!pole.has(k))pole.set(k,[]);pole.get(k).push(v)}
   for(const r of pole.values()){const st=new T.InstancedMesh(m,undefined,r.length);r.forEach((v,i)=>{const c=Math.cos(v.ry)*.96,s=Math.sin(v.ry)*.96;st.setMatrixAt(i,M.set(c,0,s,v.x,0,.96,0,v.y,-s,0,c,v.z,0,0,0,1))});st.computeBoundingSphere();st.raycast=()=>{};stinitko(st,g)}
   this.s[t]={dal:mk(P.tvar['dal.'+t],l.length,P.b.material),mini:mk(m,l.length,P.b.material)}}
  scene.add(g)}
 // po posunu kamery: kdo je v záběru a z jakého tvaru; H je výška obrazu v bodech
 step(C,H){PV.multiplyMatrices(C.projectionMatrix,C.matrixWorldInverse);const e=PV.elements;let kl=H+'|'+(this.zmena||0);for(let i=0;i<16;i++)kl+=','+e[i].toFixed(5);if(kl===this.kl)return;this.kl=kl
  F.setFromProjectionMatrix(PV);const k=H*C.projectionMatrix.elements[5]/2,p=C.position,s=this.s;for(const t of TYPY)s[t].dal.count=s[t].mini.count=0
  for(const v of this.auta){if(v.blizky||v.vid===false)continue;S.center.set(v.x,v.y+.8,v.z);if(!F.intersectsSphere(S))continue;const d=Math.hypot(v.x-p.x,v.y-p.y,v.z-p.z),o=s[v.typ][k*4.4/d>MALE?'dal':'mini'],j=o.count++,a=o.instanceMatrix.array,b=o.instanceColor.array,i=j*16,c=Math.cos(v.ry),z=Math.sin(v.ry)
   a[i]=c;a[i+2]=-z;a[i+5]=1;a[i+8]=z;a[i+10]=c;a[i+12]=v.x;a[i+13]=v.y;a[i+14]=v.z;a[i+15]=1;b[j*3]=v.barva[0];b[j*3+1]=v.barva[1];b[j*3+2]=v.barva[2]}
  for(const t of TYPY)for(const o of[s[t].dal,s[t].mini]){o.visible=o.count>0;if(!o.count)continue;for(const[a,n]of[[o.instanceMatrix,16],[o.instanceColor,3]]){a.clearUpdateRanges();a.addUpdateRange(0,o.count*n);a.needsUpdate=true}}}
}
