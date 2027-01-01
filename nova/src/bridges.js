import * as T from 'three'
import {V,Kit,MAT as M,G as GL,mix,ease,clamp} from './kit.js'
import {zdivo,sklo,paletaStin} from './zdivo.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {STUBS} from './pier.js'
import {DSTANDS} from './terminal.js'
import {T1BRIDGES} from './t1.js'
// Pevné krčky na změřených místech, na nich rotunda, teleskopický tunel, podvozek a kabina s měchem.
// Nové mosty z roku 2026 na žádné dostupné fotce nejsou: tvar kabiny a podvozku je podle mostů, které u prstu C stály předtím.
const OUT=-28,FLOOR=4.25
// harmonikové těsnění mezi kabinou a trupem: hřebeny světlejší než sklady
const MECH=new T.MeshStandardMaterial({color:0x34393d,roughness:.85})
function shell(k,z0,z1,w,h,y,truss=2.3){ // skleněný tunel podél osy z
 const L=z1-z0,c=(z0+z1)/2
 k.box(M.steel,0,y-.14,c,w,.28,L);k.box(M.inFloor,0,y+.02,c,w-.2,.04,L);k.box(M.alu,0,y+h,c,w+.06,.16,L);k.box(M.roof,0,y+h+.10,c,w-.1,.08,L);k.box(M.inCeil,0,y+h-.09,c,w-.1,.03,L-.1);k.box(M.lamp,0,y+h-.13,c,.12,.05,L*.92)
 for(const s of [-1,1]){const x=s*w/2;k.box(M.bridgeGlass,x,y+h*.5,c,.03,h-.5,L);k.box(M.alu,x,y+.24,c,.1,.36,L);k.box(M.alu,x,y+h-.18,c,.1,.24,L);k.box(M.inWall,x-s*.06,y+.25,c,.02,.34,L-.05);k.box(M.inWall,x-s*.06,y+h-.2,c,.02,.22,L-.05)
  const n=Math.max(2,Math.round(L/truss));for(let i=0;i<=n;i++){const z=z0+L*i/n;k.box(M.steel,x+s*.05,y+h/2,z,.09,h-.2,.09);if(i<n){const e=z0+L*(i+1)/n,u=i%2;k.bar(M.steel,V(x+s*.05,y+(u?.4:h-.3),z),V(x+s*.05,y+(u?h-.3:.4),e),.055)}}}
}
export class Bridges{
 constructor(scene,PM,F){this.F=F
  const k=new Kit(),g=new T.Group();this.list=[];this.tvary=new Map();this.dily=[]
  for(const q of STUBS){const {u}=q
   // krček: prosklená chodba s oblou stříbrnou střechou, mírně klesá od budovy
   const y=4.62,L=13.4,z=-18.7,a=.045,b=(yy,m,sx,sy,dx=0,sz=L)=>k.box(m,u+dx,yy,z,sx,sy,sz,0,-a)
   b(y-.18,M.steel,3.5,.36);b(y+.03,M.inFloor,3.3,.05);b(y+3.42,M.alu,3.7,.2);b(y+3.56,M.roof,3.3,.12);b(y+3.66,M.roof,2.5,.1);b(y+3.31,M.inCeil,3.3,.03);b(y+3.27,M.lamp,.14,.05,0,L*.9)
   for(const s of [-1,1]){b(y+.45,M.panelZ,.12,.9,s*1.72);b(y+1.95,M.bridgeGlass,.04,2.1,s*1.72);b(y+3.15,M.panelZ,.12,.4,s*1.72);b(y+1.95,M.frame,.1,.07,s*1.76);for(let i=0;i<=9;i++)k.box(M.frame,u+s*1.76,y+1.95-(i/9-.5)*-L*Math.sin(a)*-1,z+(i/9-.5)*L,.1,2.15,.08)}
   k.cyl(M.galv,u,2.05,-24.3,.36,.36,4.1,24);k.box(M.steel,u,4.12,-24.3,2.6,.3,.5)
   if(q.closed){k.box(M.panel,u,6,-25.5,3.6,3.9,.14);continue}
   k.cyl(M.corr,u,FLOOR+1.75,OUT,2.15,2.15,3.5,36);k.cyl(M.alu,u,FLOOR+3.6,OUT,2.35,2.35,.2,36);k.cyl(M.steel,u,FLOOR-.1,OUT,2.3,2.3,.3,36);k.box(M.panelZ,u,FLOOR+1.75,-26.2,3.3,3.5,1.6)
   k.cyl(M.galv,u,2,OUT,.48,.48,4,24);k.box(M.concrete,u,.3,OUT,2,.6,2);for(const s of [-1,1])k.box(M.yellow,u+s*1.03,.3,OUT,.03,.5,1.9)
   if(q.stairs){ // únikové schodiště sklopené k zemi
    const s=u>150?-1:1,x=u+s*2.9;for(let i=0;i<2;i++)k.box(M.concrete,x+s*i*2.4,2.2,-21.6+0*i,.22,4.4,5.2);k.box(M.concrete,x+s*1.2,2.2,-19.1,2.6,4.4,.22)
    k.bar(M.concrete,V(x+s*1.2,.1,-24.2),V(x+s*1.2,4.2,-19.6),2.2,.22);k.box(M.corrX,x+s*1.2,4.75,-21.6,2.9,.14,5.6);for(const y of [5.05])k.box(M.frame,x+s*1.2,y,-24.3,2.8,.06,.06)}
   this.list.push(this.make(scene,q))
  }
  for(const [s,c] of Object.entries(DSTANDS)){const u=c-20.8,z=69.8,y=4.55;k.cyl(M.corr,u,y+1.7,z,2.1,2.1,3.5,36);k.cyl(M.alu,u,y+3.55,z,2.3,2.3,.2,36);k.cyl(M.steel,u,y-.1,z,2.25,2.25,.3,36);k.cyl(M.galv,u,2.1,z,.48,.48,4.2,24);k.box(M.concrete,u,.3,z,2,.6,2);k.box(M.panelZ,u+.4,y+1.7,z-1.9,3,3.4,1.2);this.list.push(this.make(scene,{u,z,y,s:+s,f:-1,L:11.2}))}
  k.build(g,{stin:true});scene.add(g)
  // Terminál 1: rotundy na krčcích prstů A a B; polohy v soustavě prstu
  for(const f of new Set(T1BRIDGES.map(q=>q[0]))){const G=F.get(f),k=new Kit();for(const [q,u,z,x1,z1,s] of T1BRIDGES)if(q===f){const y=4.45,D=Math.hypot(x1-u,z1-z);k.cyl(M.corr,u,y+1.65,z,1.95,1.95,3.4,28);k.cyl(M.alu,u,y+3.45,z,2.15,2.15,.2,28);k.cyl(M.steel,u,y-.1,z,2.1,2.1,.3,28);k.cyl(M.galv,u,2.05,z,.46,.46,4.1,18);k.box(M.concrete,u,.3,z,1.9,.6,1.9);this.list.push(this.make(G,{u,z,y,s,f:z1<0?1:-1,L:Math.max(8,D-3.4),park:{x:x1,y:3.4,z:z1},frame:G,far:1}))}k.build(G,{stin:true})}
  this.slozit(scene)
 }
 // díl mostu: stejné tvary se sdílejí, každý most má jen vlastní polohu
 dil(k,g,n){let t=this.tvary.get(n);if(!t){this.tvary.set(n,t=k.tvary());if(k.map.size)console.warn('most: povrch mimo zdivo',n)}k.map.clear();this.dily.push([g,t])}
 // až jsou všechny mosty hotové: každý prst má všechny své mosty ve dvou kresleních (díly a skla), poloha dílů je v paletě
 slozit(scene){const n=this.list.reduce((a,b)=>a+b.dily.length,0),pal=this.pal=new T.DataTexture(new Float32Array(n*16),4,n,T.RGBAFormat,T.FloatType),sk=new Map();let i=0
  for(const b of this.list){const k=b.frame||(b.f<0?'D':'C');if(!sk.has(k))sk.set(k,[]);sk.get(k).push(b);for(const d of b.dily)d[2]=i++}
  const stin=paletaStin(pal);for(const l of sk.values())for(const s of[0,1]){const P=[],bb=new T.Box3();for(const b of l){b.root.updateWorldMatrix(true,true);bb.expandByPoint(new T.Vector3().setFromMatrixPosition(b.root.matrixWorld));for(const[,t,j]of b.dily)if(t[s]){const g=new T.BufferGeometry(),c=t[s].attributes.position.count;for(const a in t[s].attributes)g.setAttribute(a,t[s].attributes[a]);g.setIndex(t[s].index);g.setAttribute('dil',new T.BufferAttribute(new Uint16Array(c).fill(j),1));P.push(g)}}
   const g=mergeGeometries(P,false);g.boundingSphere=bb.getBoundingSphere(new T.Sphere());g.boundingSphere.radius+=34;const o=new T.Mesh(g,s?sklo(GL,pal):zdivo(GL,pal));o.castShadow=!s;o.receiveShadow=true;if(s)o.renderOrder=4;else o.customDepthMaterial=stin;o.raycast=()=>{};o.name='mosty';scene.add(o)}for(const b of this.list)this.zapis(b)}
 zapis(b){if(!this.pal)return;for(const g of[b.root,b.legs,b.bogie])g.updateWorldMatrix(true,true);for(const[g,,i]of b.dily)g.matrixWorld.toArray(this.pal.image.data,i*16);this.pal.needsUpdate=true}
 make(scene,q){
  q={f:1,z:OUT,y:FLOOR,...q};const far=q.s===19||q.s===18,L=q.L||(far?19.5:11.2),A=new T.Group(),B=new T.Group(),C=new T.Group(),D=new T.Group(),legs=new T.Group(),root=new T.Group(),fin=(k,g,n)=>this.dil(k,g,n+(n==='A'||n==='B'?L:''));root.position.set(q.u,q.y,q.z);root.rotation.order='YXZ'
  let k=new Kit();shell(k,1.7,1.7+L,2.55,2.75,.12);fin(k,A,'A');k=new Kit();shell(k,-L,0,3.05,3.1,-.06);k.box(M.steel,0,-.42,-L*.42,3.4,.3,.5);fin(k,B,'B')
  // kabina: válec, hranatá budka s okny, měch a nárazník
  k=new Kit();k.cyl(M.corr,0,1.55,0,1.95,1.95,3.3,32);k.cyl(M.alu,0,3.26,0,2.1,2.1,.16,32);k.cyl(M.steel,0,-.12,0,2.05,2.05,.3,32);fin(k,C,'C')
  k=new Kit();k.box(M.alu,-1.5,1.5,1.2,.12,3.1,2.4);k.box(M.alu,1.5,1.5,1.2,.12,3.1,2.4);k.box(M.alu,0,3.1,1.2,3.1,.12,2.5);for(const s of[-1,1]){k.box(M.steel,s*1.57,1.5,2.36,.05,3.1,.07);k.box(M.steel,s*1.57,2.75,1.2,.04,.05,2.3)}k.box(M.steel,0,3.17,2.36,3.2,.05,.07);k.box(M.steel,0,-.1,1.35,3.2,.24,2.8);k.box(M.inFloor,0,.04,1.35,2.9,.04,2.7)
  for(const s of [-1,1]){k.box(M.screen,s*1.57,1.85,1.35,.04,1.1,1.3);k.box(M.yellow,s*1.57,.35,1.35,.03,.18,2)}k.box(M.lamp,0,2.98,1.2,1.4,.05,.3)
  for(let i=0;i<7;i++){const z=2.43+i*.078,d=i%2?.10:0,m=i%2?M.black:MECH;for(const s of [-1,1])k.box(m,s*(1.54-d),1.55,z,.12,3.1-d,i%2?.05:.082);k.box(m,0,3.14-d,z,3.2-2*d,.12,i%2?.05:.082)}k.box(M.rubber,0,-.05,2.95,3.1,.22,.18);fin(k,D,'D')
  // podvozek s pojezdem a zvedacími sloupy; servisní schody
  k=new Kit();for(const s of [-1,1]){k.box(M.steel,s*1.85,0,0,.34,1,.34)}fin(k,legs,'nohy');const bogie=new T.Group();k=new Kit();k.box(M.steel,0,.95,0,4.1,.42,.6);k.box(M.steel,0,.62,0,.8,.5,1.5);k.box(M.yellow,0,.95,.31,4.1,.1,.02)
  for(const s of [-1,1]){k.cyl(M.rubber,s*.62,.55,0,.55,.55,.42,28,0,0,Math.PI/2);k.cyl(M.alu,s*.85,.55,0,.26,.26,.05,18,0,0,Math.PI/2)}fin(k,bogie,'kola')
  const st=new T.Group();k=new Kit();const H=3.55;for(const s of [-.42,.42]){k.bar(M.galv,V(s,-.1,0),V(s,-H,-3.4),.06,.22);k.bar(M.galv,V(s,.95,0),V(s,-H+1.05,-3.4),.045);for(let i=0;i<=5;i++){const t=i/5;k.bar(M.galv,V(s,-.1-t*(H-.1),-3.4*t),V(s,.95-t*H+.05*t,-3.4*t),.035)}}for(let i=1;i<14;i++)k.box(M.galv,0,-.1-i*.247,-i*.243,.84,.04,.26);k.box(M.galv,0,-.1,.5,1,.06,1.1);fin(k,st,'schody')
  root.add(A,B,C,st);C.add(D);scene.add(root,legs,bogie)
  const b={...q,dily:this.dily.splice(0),L,A,B,C,D,legs,bogie,st,root,k:0,want:0,door:null,home:this.home(q,L)};this.pose(b);return b
 }
 home(q,L){if(q.park)return q.park;if(q.f<0){const D=L+5.2;return{x:q.u+Math.sin(.34)*D,y:3.6,z:q.z+Math.cos(.34)*D}}
  const a=({20:-.16,19:-.55,18:-.50,17:-.14})[q.s],D=L+5.2;return{x:q.u+Math.sin(a)*D,y:3.5,z:OUT-Math.cos(a)*D}}
 // door: bod prahu předních levých dveří ve scéně, nebo null = zpět do základní polohy
 aim(stand,door){const b=this.list.find(b=>b.s&&String(b.s)===String(stand));if(!b)return;if(door)b.door=b.frame?b.frame.worldToLocal(door.clone()):door.clone();b.want=door?1:0}
 docked(stand){return this.list.find(b=>String(b.s)===String(stand))?.k??0}
 pose(b){
  const k=ease(b.k),h=b.home,d=b.door||h,x=mix(h.x,b.door?d.x+b.f*2.98:h.x,k),y=mix(h.y,b.door?d.y:h.y,ease(clamp(b.k*1.4))),z=mix(h.z,d.z,k),dx=x-b.u,dy=y-b.y,dz=z-b.z,D=Math.hypot(dx,dy,dz),yaw=Math.atan2(dx,dz),pitch=-Math.asin(dy/D)
  b.root.rotation.set(pitch,yaw,0);b.B.position.z=D-1.6;b.C.position.z=D;b.C.rotation.set(-pitch,0,0);b.D.rotation.y=mix(0,-b.f*Math.PI/2-yaw,k);b.st.position.set(2.25,0,D-1.9)
  const t=D-1.6-b.L*.42,lx=b.u+dx/D*t,lz=b.z+dz/D*t,ly=b.y+dy/D*t-.5;b.legs.position.set(lx,(ly+1)/2,lz);b.legs.scale.y=ly-1+.2;b.legs.rotation.y=yaw;b.bogie.position.set(lx,0,lz);b.bogie.rotation.y=yaw+(b.k>0&&b.k<1?.9:0);this.zapis(b)
 }
 step(dt){let moved=false;for(const b of this.list){if(b.k===b.want)continue;const d=dt/16*(b.want>b.k?1:-1);b.k=clamp(b.k+d);if(Math.abs(b.k-b.want)<Math.abs(d)*.6)b.k=b.want;this.pose(b);moved=true}return moved}
}
