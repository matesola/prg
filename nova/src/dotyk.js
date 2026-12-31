import * as T from 'three'
import {V,mix,clamp} from './kit.js'
import {teren} from './teren.js'
import {povrch} from './nadjezd.js'
import {MASTS,POLES} from './field.js'
// Stíny dotyku: kolik oblohy zakryje zemi to, co na ní stojí. Pro každé letadlo a vůz je to spočítané předem z jeho skutečného tvaru (nova/tools/dotyk),
// takže to nestojí skoro nic, kreslí se to jedním voláním a nezávisí to na tom, jestli telefon zrovna ubral stínění v koutech.
const VS=`attribute vec4 a,b,c;attribute vec2 d;varying vec2 q;varying float s,vz;varying vec4 r;
void main(){q=position.xz;r=c;s=b.z;vec2 l=position.xz*b.xy;float co=cos(a.w),si=sin(a.w);vec2 w=vec2(l.x*co+l.y*si,-l.x*si+l.y*co);
 vec4 p=viewMatrix*vec4(a.x+w.x,a.y+.014+dot(w,d),a.z+w.y,1.);vz=-p.z;gl_Position=projectionMatrix*p;}`
const FS=`varying vec2 q;varying float s,vz;varying vec4 r;uniform sampler2D t;uniform float sila,mlha;
void main(){float o=min(.96,texture2D(t,r.xy+vec2(abs(q.x),q.y*.5+.5)*r.zw).r*s*sila)*exp(-mlha*mlha*vz*vz);if(o<.004)discard;gl_FragColor=vec4(0.,0.,0.,o);}`
const v=V(),B=[0,0,0,0],TAXI={taxi:'auto'}
export class Dotyk{
 constructor(scene,arch,J,max=2800){
  this.D={};const[W,H]=J.a;for(const k in J.d){const{r,h,k:kola}=J.d[k];this.D[k]={uv:[r[0]/W,1-r[1]/H,r[2]/W,-r[3]/H],h,kola}} // první řádek dlaždice je příď
  const g=this.g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,0,-1,-1,0,1,1,0,1,1,0,-1],3));g.setIndex([0,1,2,0,2,3])
  this.max=max;this.A=[['a',4],['b',4],['c',4],['d',2]].map(([n,k])=>{const a=new T.InstancedBufferAttribute(new Float32Array(max*k),k);a.setUsage(T.DynamicDrawUsage);g.setAttribute(n,a);return a});g.instanceCount=0;this.n=this.pevnych=0
  this.u={t:{value:arch},sila:{value:1},mlha:{value:0}}
  const m=this.m=new T.Mesh(g,new T.ShaderMaterial({uniforms:this.u,vertexShader:VS,fragmentShader:FS,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-12}));m.frustumCulled=false;m.raycast=()=>{};m.renderOrder=-.5;m.name='dotyk';scene.add(m)}
 // dlaždice k v místě x, z; mx a mz násobí její rozměr, sx a sz jsou sklony země
 dej(k,x,y,z,ry,s=1,mx=1,mz=mx,sx=0,sz=0){const D=this.D[k];if(!D||this.n>=this.max)return;const i=this.n++,j=i*4,[a,b,c,d]=this.A.map(q=>q.array),u=D.uv;a[j]=x;a[j+1]=y;a[j+2]=z;a[j+3]=ry;b[j]=D.h[0]*mx;b[j+1]=D.h[1]*mz;b[j+2]=s;c[j]=u[0];c[j+1]=u[1];c[j+2]=u[2];c[j+3]=u[3];d[i*2]=sx;d[i*2+1]=sz}
 // totéž na terénu: sklon se vezme z okolí o poloměru o
 naZemi(k,x,z,ry,s=1,m=1,o=1.2,y=povrch(x,z)){this.dej(k,x,y,z,ry,s,m,m,(povrch(x+o,z)-povrch(x-o,z))/2/o,(povrch(x,z+o)-povrch(x,z-o))/2/o)}
 // co se nehýbe: zaparkovaná auta, stožáry, patky mostů, svodidla, sloupky
 pevne(park,mosty){this.n=0;for(const p of park){const t=TAXI[p.typ]||p.typ;if(p.patro||p.y>teren(p.x,p.z)+1)this.dej(t,p.x,p.y,p.z,p.ry);else this.naZemi(t,p.x,p.z,p.ry)}
  for(const[x,z]of MASTS)this.dej('blok',x,teren(x,z),z,0,1,1.7);for(const[x,z]of POLES)this.dej('blok',x,teren(x,z),z,0,1,.8)
  for(const b of mosty){b.root.updateWorldMatrix(true,false);v.setFromMatrixPosition(b.root.matrixWorld);const m=b.frame?.matrixWorld.elements;this.dej('patka',v.x,0,v.z,m?Math.atan2(m[8],m[10]):0)}
  this.dej('zed',-20.3,0,-41.6,0,1,.8,16.4);this.dej('zed',14.2,0,44,Math.PI/2,1,.8,11.3)
  for(const u of[13,59,103,133,205])for(const s of[-1,1])this.dej('blok',u+s*1.1,0,-25.3,0,.8,.3)
  for(const u of[18,64,109,155]){this.dej('blok',u,0,-25.6,0,1,.9,.6);this.dej('blok',u+1.4,0,-25.6,0,1,.4)}
  this.pevnych=this.n;for(const a of this.A){a.clearUpdateRanges();a.needsUpdate=true}this.nova=true}
 step({planes,provoz,lide,bridges,cam,nalada,mlha,mokro}){
  if(!provoz)return;if(!this.pevnych)this.pevne(provoz.park,bridges.list);this.n=this.pevnych
  for(const[,p]of planes){if(!p?.visible)continue;const c=p.userData.code,D=this.D[c],{x,y,z}=p.position,h=y-teren(x,z);if(!D||h>9)continue;const ry=p.rotation.y,co=Math.cos(ry),si=Math.sin(ry),k=1-clamp(h/9),d=Math.hypot(x-cam.x,y-cam.y,z-cam.z)
   this.dej(c,x,y-h,z,ry,k*k,1+h*.04);if(h<.3&&d<700)for(let i=0;i<D.kola.length;i+=3){const a=D.kola[i],b=D.kola[i+1];this.dej('kolo',x+a*co+b*si,y-h,z-a*si+b*co,ry,1.6,D.kola[i+2])}}
  const P=provoz.P;for(const q of P.vozy)if(q.on&&!q.parkuje)this.naZemi(q.typ,q.x,q.z,q.ry,1,1,1.6,q.y)
  for(const q of P.veci)if(q.on&&q.x!=null){if(q.a===P.id.kuzel)this.dej('kuzel',q.x,q.y,q.z,0);else if(q.a===P.id.klin)this.dej('klin',q.x,q.y,q.z,q.ry||0)}
  // lidé: pod každou botou zvlášť, podle toho, jak je v kroku zvednutá; z dálky jeden stín pro celou postavu
  if(lide)for(const c of lide.D.vsichni){if(!c.on)continue;const d=Math.hypot(c.x-cam.x,c.y-cam.y,c.z-cam.z);if(d>300)continue;const y=povrch(c.x,c.z);if(Math.abs(c.y-y)>.25)continue;let x=0,z=0;for(let j=0;j<2;j++){c.bota(j,B);x+=B[0]/2;z+=B[1]/2;const s=1-clamp(B[2]/.22);if(d<90&&s>.02)this.dej('bota',B[0],c.y,B[1],B[3],s*1.6)}this.dej('clovek',x,c.y,z,c.ry,.8)}
  for(const b of bridges.list){const m=b.bogie.matrixWorld.elements;this.dej('mostkola',m[12],0,m[14],Math.atan2(m[8],m[10]))}
  this.g.instanceCount=this.n;for(const a of this.A){if(!this.nova){a.clearUpdateRanges();const k=a.itemSize;a.addUpdateRange(this.pevnych*k,(this.n-this.pevnych)*k)}a.needsUpdate=true}this.nova=false
  // v plném slunci dělá hlavní práci stín od slunce; čím je slunce slabší, tím víc zem tmavne jen takhle. Kola a boty mají sílu vyšší, stojí vždycky i ve vlastním stínu.
  this.u.sila.value=mix(mix(.9,.52,clamp(nalada.power/5)),.94,nalada.night)*(1-.15*mokro);this.u.mlha.value=mlha}
}
export const nactiDotyk=(scene,load)=>fetch('/nova/t/dotyk.json').then(r=>r.json()).then(J=>{const t=load('/nova/t/dotyk.webp');t.generateMipmaps=false;t.minFilter=T.LinearFilter;return new Dotyk(scene,t,J)})
