import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {vyzdi,zdivo,sklo,spoj} from './zdivo.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
// Osy scény: x = u po délce prstu C od severozápadu k Terminálu 2, z = w kolmo (stání 17 až 20 mají záporné z), y nahoru. Vše v metrech.
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>a+(b-a)*k,ease=k=>{k=clamp(k);return k*k*(3-2*k)}
const A=34.8*Math.PI/180,CA=Math.cos(A),SA=Math.sin(A),OX=158,OY=-683
export const toScene=(x,y)=>[(x-OX)*CA+(y-OY)*SA,-(x-OX)*SA+(y-OY)*CA],toMap=(u,w)=>[OX+u*CA-w*SA,OY+u*SA+w*CA]
export const turn=(e,s)=>[e*CA+s*SA,-e*SA+s*CA] // směr (východ, jih) → (x, z)
let seed=1;export const reseed=n=>{seed=n},rnd=(a=0,b=1)=>{seed=(seed*16807)%2147483647;return a+(b-a)*(seed/2147483647)}
// ---- společné hodnoty pro všechny povrchy
export const G={noise:{value:null},wet:{value:0},night:{value:0},season:{value:0},snow:{value:0},jaro:{value:0},podzim:{value:0},time:{value:0}}
{ // šum, který na sebe navazuje: r hrubý, g střední, b jemný, a zrno
 const N=256,d=new Uint8Array(N*N*4),h=(x,y,s)=>{let n=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(s,1442695041);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967295}
 const layer=(n,s)=>(x,y)=>{const fx=x/N*n,fy=y/N*n,i=Math.floor(fx),j=Math.floor(fy);let a=fx-i,b=fy-j;a=a*a*(3-2*a);b=b*b*(3-2*b);const q=(p,r)=>h(p%n,r%n,s);return mix(mix(q(i,j),q(i+1,j),a),mix(q(i,j+1),q(i+1,j+1),a),b)}
 const sets=[[4,8,16],[8,16,32],[32,64,128],[128,256]].map((l,k)=>l.map((n,i)=>layer(n,k*7+i)))
 for(let y=0;y<N;y++)for(let x=0;x<N;x++)sets.forEach((l,k)=>{let s=0,a=1,t=0;for(const f of l){s+=a*f(x,y);t+=a;a*=.55}d[(y*N+x)*4+k]=clamp((s/t-.5)*1.5+.5)*255})
 const t=new T.DataTexture(d,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;G.noise.value=t
}
// Povrch: špína, stékance a žebra nebo spáry v souřadnicích součásti, takže drží i na pohyblivém mostu.
export function skin(m,{dirt=.12,streak=.08,rough=.12,ribs=[],scale=1}={}){
 const old=m.onBeforeCompile
 m.onBeforeCompile=(s,r)=>{old?.call(m,s,r);s.uniforms.tN=G.noise;s.uniforms.noc=G.night
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vO,vON;').replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;vON=normal;')
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vO,vON;uniform sampler2D tN;uniform float noc;uniform mat3 normalMatrix;float gR=.5;vec3 bend=vec3(0.);')
  .replace('#include <color_fragment>',`#include <color_fragment>
  {vec3 oa=abs(vON);vec2 q=(oa.y>max(oa.x,oa.z)?vO.xz:oa.x>oa.z?vO.zy:vO.xy)*${scale.toFixed(3)};
  vec4 n1=texture2D(tN,q*.043),n2=texture2D(tN,q*.51+.37);gR=n1.g*.5+n2.b*.5;
  float g=(n1.r-.5)*1.3+(n1.b-.5)*.5+(n2.b-.5)*.5;if(oa.y<.6)g+=${(streak/Math.max(dirt,.01)).toFixed(3)}*(texture2D(tN,vec2(q.x*.83,q.y*.031)).b-.5)*2.;
  diffuseColor.rgb*=1.+${dirt.toFixed(3)}*g;
  ${ribs.map(({axis,pitch,width=.05,depth=.4,at=0,bump=.6})=>`{float p=vO.${axis}-(${at.toFixed(3)}),c=${pitch.toFixed(3)},d=(fract(p/c+.5)-.5)*c,f=max(fwidth(p),1e-4),k=clamp((${(width/2).toFixed(4)}-abs(d))/f+.5,0.,1.)*clamp(${width.toFixed(4)}/f,0.,1.);k=mix(${(width/pitch).toFixed(4)},k,clamp(c/f*.35-.35,0.,1.));
  diffuseColor.rgb*=1.-${depth.toFixed(3)}*k;bend.${axis}+=${bump.toFixed(3)}*k*sign(d);}`).join('\n')}}`)
  .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+(gR-.5)*${rough.toFixed(3)},.03,1.);`)
  .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normal+normalMatrix*bend);')
  // plech těsně pod reflektorem se v noci nesmí přepálit
  .replace('#include <opaque_fragment>','{float l=dot(outgoingLight,vec3(.3,.6,.1)),k=max(l-.42,0.);outgoingLight*=mix(1.,(min(l,.42)+k/(1.+2.1*k))/max(l,.001),noc);}\n#include <opaque_fragment>')
 }
 if(old===T.Material.prototype.onBeforeCompile)m.userData.kuze={dirt,streak,rough,ribs,scale,f:m.onBeforeCompile}
 const key='skin'+JSON.stringify([dirt,streak,rough,ribs,scale])+(old?old.key||'':'');m.customProgramCacheKey=()=>key;return m
}
const std=(color,roughness,metalness=0,o={})=>new T.MeshStandardMaterial({color,roughness,metalness,...o})
// Sklo: tón skla podle úhlu, každá tabule nakloněná o vlas jinak, aby se nebe v pásu lámalo
// uvnitr: výraz GLSL, který pozná líc obrácený do budovy; tudy se kouká ven, sklo tam jen lehce tónuje a skoro nezrcadlí
export function glass(color,base=.42,{cell=[1.5,1.3],shine=1.5,vlna=.020,posun=0,uvnitr='',celne=0}={}){
 const m=new T.MeshStandardMaterial({color,roughness:.05,metalness:0,transparent:true,premultipliedAlpha:true,depthWrite:false})
 m.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vO,vON;').replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;vON=normal;')
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vO,vON;')
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  {vec2 q=floor(vec2((abs(vON.x)>abs(vON.z)?vO.z:vO.x)-(${posun.toFixed(2)}),vO.y)/vec2(${cell.map(c=>c.toFixed(2))}));vec2 h=fract(sin(vec2(dot(q,vec2(12.98,78.23)),dot(q,vec2(39.34,11.13))))*43758.5)-.5;normal=normalize(normal+vec3(h*${vlna.toFixed(4)},0.));}`)
  .replace('#include <opaque_fragment>',`float fr=pow(1.-saturate(dot(normal,normalize(vViewPosition))),5.);float a=mix(${base.toFixed(3)},1.,fr),z=${celne?`mix(${celne.toFixed(2)},${shine.toFixed(2)},smoothstep(0.,.5,fr))`:shine.toFixed(2)};
  ${uvnitr?`if(${uvnitr}){a=.16+.5*fr;z=.35;}`:''}gl_FragColor=vec4((totalDiffuse+totalEmissiveRadiance)*a+totalSpecular*z,a);`).replace('#include <premultiplied_alpha_fragment>','')
 };if(!posun&&!uvnitr&&!celne)m.userData.sklo={base,cell,shine,vlna,f:m.onBeforeCompile};m.customProgramCacheKey=()=>'glass'+[base,cell,shine,vlna,posun,uvnitr,celne].join();return m
}
export const lit=(color,power,day=.35)=>{const m=new T.MeshBasicMaterial({color});m.userData={base:new T.Color(color),power,day};LIT.push(m);return m}
export const LIT=[],INSIDE=[]
export const room=(color,rough,glow)=>{const m=std(color,rough,0,{envMapIntensity:.14});m.emissive=new T.Color(color).multiply(new T.Color(1,.80,.56));m.userData.glow=glow;INSIDE.push(m);return m}
// Místnost, která ví, kde se svítí: svit(p) je hladina umělého světla v místě p, den(p) kolik denního světla tam od oken dojde.
export const mistnost=(color,rough,{svit,den,klic,strop=1})=>{const m=std(color,rough,0,{envMapIntensity:.5});m.onBeforeCompile=s=>{s.uniforms.night=G.night;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vO,vON;').replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;vON=normal;')
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vO,vON;uniform float night;\nfloat svit(vec3 p){${svit}}\nfloat den(vec3 p){${den}}`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.85,.64)*svit(vO)*(vON.y<-.5?${strop.toFixed(2)}:1.)*mix(.13,1.55,night);`).replace('#include <aomap_fragment>','{float d=den(vO);reflectedLight.indirectDiffuse*=d;reflectedLight.indirectSpecular*=d;}')};m.customProgramCacheKey=()=>'mistnost'+klic+strop;return m}
export const MAT={
 roof:skin(std(0xb9bfc3,.42,.55),{dirt:.10,streak:.10,ribs:[{axis:'x',pitch:.6,width:.07,depth:.30,bump:.5},{axis:'x',pitch:12,width:.12,depth:.35,bump:.2}]}),
 roofEnd:skin(std(0xb9bfc3,.42,.55),{dirt:.10,ribs:[{axis:'z',pitch:.6,width:.07,depth:.30,bump:.5}]}),
 panel:skin(std(0xb2b8bb,.46,.30),{dirt:.06,streak:.07,ribs:[{axis:'x',pitch:3,width:.03,depth:.55,bump:.2},{axis:'y',pitch:.82,width:.03,depth:.5,bump:.2,at:.18}]}),
 panelZ:skin(std(0xb2b8bb,.46,.30),{dirt:.06,streak:.07,ribs:[{axis:'z',pitch:3,width:.03,depth:.55,bump:.2},{axis:'y',pitch:.82,width:.03,depth:.5,bump:.2,at:.18}]}),
 alu:skin(std(0xc6cbce,.38,.5),{dirt:.05}),frame:std(0xaeb6ba,.4,.5),dark:std(0x24282b,.6,.2),black:std(0x101214,.8),
 soffit:skin(std(0x53585b,.75),{dirt:.05,ribs:[{axis:'x',pitch:1.5,width:.03,depth:.5,bump:.1}]}),
 steel:skin(std(0x8d969b,.45,.6),{dirt:.12}),galv:skin(std(0x9ea5a8,.55,.6),{dirt:.14}),
 concrete:skin(std(0xaeaba4,.9),{dirt:.16,streak:.14,ribs:[{axis:'y',pitch:1.3,width:.03,depth:.35,bump:.2}]}),
 corr:skin(std(0xb4babd,.5,.45),{dirt:.12,streak:.16,ribs:[{axis:'y',pitch:.22,width:.09,depth:.22,bump:.9}]}),
 corrX:skin(std(0xb4babd,.5,.45),{dirt:.12,streak:.16,ribs:[{axis:'x',pitch:.22,width:.09,depth:.22,bump:.9}]}),
 hvac:skin(std(0xa9aeb0,.6,.3),{dirt:.14,ribs:[{axis:'y',pitch:.16,width:.06,depth:.5,bump:.5}]}),
 membrane:skin(std(0x8c8f8f,.92),{dirt:.22}),
 white:std(0xe4e6e5,.35,.05),yellow:std(0xe0a818,.42),red:std(0xb3211c,.45),orange:std(0xd8571b,.5),rubber:std(0x17181a,.92),blue:std(0x1d4c8c,.45),green:std(0x2f7a57,.5),
 glass:glass(0x0b3a40,.74),turq:glass(0x2a8a92,.88,{cell:[3,2]}),bridgeGlass:glass(0x135053,.40,{cell:[1.6,3]}),screen:glass(0x080c0f,.8,{cell:[9,9]}),
 inFloor:room(0x8d8a84,.35,.55),inWall:room(0xcfcabf,.8,.85),inCeil:room(0xb9bab6,.85,.7),seat:room(0x23292e,.5,.4),wood:room(0x8f7f6c,.6,.45),
 lamp:lit(0xfff0d6,3.4,.9),lampLow:lit(0xffdfb4,3.2,.5),sign:lit(0xf4c22c,1.6,.7),monitor:lit(0x5f9fe0,1.5,.8),flood:lit(0xffe2b8,26,.0),redLamp:lit(0xff2414,9,.6),headlamp:lit(0xfff1da,9,.2),tail:lit(0xff1a10,3,.4)
}
const BOX=new T.BoxGeometry(1,1,1).toNonIndexed(),CYL=new Map(),RND=new Map(),m4=new T.Matrix4(),q4=new T.Quaternion(),e3=new T.Euler(0,0,0,'YXZ'),p3=V(),s3=V()
const at=(x,y,z,sx,sy,sz,ry=0,rx=0,rz=0)=>m4.compose(p3.set(x,y,z),q4.setFromEuler(e3.set(rx,ry,rz)),s3.set(sx,sy,sz))
// Díly staveb: tenké části se kreslí, jen dokud mají na obraze smysl. Do stínů jdou jen zblízka.
const DILY=[],stred=new T.Vector3()
export const STIN={hrube:false}
export function dalka(C,H){const k=H*C.projectionMatrix.elements[5]/2*.27;for(const o of DILY){const g=o.geometry;if(!g.userData.vse)continue;stred.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld);o.userData.tenke=stred.distanceTo(C.position)-g.boundingSphere.radius<k;const n=o.userData.tenke?g.userData.vse:g.userData.silne;g.setDrawRange(0,n);if(!g.userData.silne)o.visible=n>0}}
// co se zapíná a vypíná jen kolem kreslení stínů (auta v patrech garáží)
export const PRO_STIN=[]
const SHADE=new T.MeshBasicMaterial(),SHADES=[]
export function shadows(R){const f=R.shadowMap.render.bind(R.shadowMap),gl=R.getContext(),nastav=R.setRenderTarget
 R.shadowMap.render=(...a)=>{const kresli=R.shadowMap.enabled&&(R.shadowMap.autoUpdate||R.shadowMap.needsUpdate);if(!kresli)return f(...a);for(const o of SHADES)o.visible=!o.userData.jen||(o.userData.jen==='hrube')===STIN.hrube;for(const q of PRO_STIN)q(true);for(const o of DILY)if(o.castShadow)o.geometry.setDrawRange(0,STIN.hrube?o.geometry.userData.silne:o.geometry.userData.vse)
  // hloubka stínové mapy je potřeba jen při jejím kreslení; když se zahodí hned, telefon ji nemusí ukládat do paměti (64 MB)
  const mapy=new Set(a[0].map(l=>l.shadow?.map).filter(Boolean));let ted=null;R.setRenderTarget=function(t,...r){if(ted)gl.invalidateFramebuffer(gl.FRAMEBUFFER,[gl.DEPTH_ATTACHMENT]);nastav.call(R,t,...r);ted=mapy.has(t)?t:null}
  try{f(...a)}finally{R.setRenderTarget=nastav;for(const o of SHADES)o.visible=false;for(const q of PRO_STIN)q(false);for(const o of DILY)if(o.castShadow&&o.userData.tenke===false)o.geometry.setDrawRange(0,o.geometry.userData.silne);else if(o.castShadow)o.geometry.setDrawRange(0,o.geometry.userData.vse)}}}
export const stinitko=(o,parent)=>{o.castShadow=true;o.visible=false;SHADES.push(o);parent.add(o);return o}
// zjednodušené stínítko: hrubá hmota, která jen vrhá stín, a drobnosti kreslené jen zblízka
export function stinidlo(kit,parent){const P=[...kit.map.values()].flat().map(g=>{const q=new T.BufferGeometry();q.setAttribute('position',g.attributes.position);return q}),g=mergeGeometries(P,false);g.computeBoundingSphere();const o=new T.Mesh(g,SHADE);o.castShadow=true;o.visible=false;SHADES.push(o);parent.add(o);kit.map.clear()}
// každá sada instancí chce vlastní obal tvaru: jinak se při každém kreslení znovu nastavují všechny jeho složky
export const sama=g=>{const o=new T.BufferGeometry();for(const a in g.attributes)o.setAttribute(a,g.attributes[a]);o.setIndex(g.index);o.boundingSphere=g.boundingSphere;o.boundingBox=g.boundingBox;return o}
export function zblizka(kit,parent,[x,y,z],dal){const l=new T.LOD(),g=new T.Group();kit.build(g,{cast:false});l.position.set(x,y,z);g.position.set(-x,-y,-z);l.addLevel(g,0);l.addLevel(new T.Object3D(),dal);parent.add(l)}
export class Kit{
 // zem: o kolik se díl zvedne nad letištní plochu; číslo, nebo funkce (u, w), která ho ohne podle terénu
 constructor(){this.map=new Map();this.zem=0}
 add(mat,g,m){g=g.index?g.toNonIndexed():g.clone();if(m)g.applyMatrix4(m);if(this.zem){const p=g.attributes.position,z=this.zem;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+(z.call?z(p.getX(i),p.getZ(i)):z))}for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal'&&!(mat.map&&k==='uv'))g.deleteAttribute(k);if(!this.map.has(mat))this.map.set(mat,[]);this.map.get(mat).push(g);return this}
 box(mat,x,y,z,sx,sy,sz,ry,rx,rz){return this.add(mat,BOX,at(x,y,z,sx,sy,sz,ry,rx,rz))}
 cyl(mat,x,y,z,r0,r1,h,n=20,ry=0,rx=0,rz=0,open=false){const k=[r1/r0,n,open].join();if(!CYL.has(k))CYL.set(k,new T.CylinderGeometry(r1/r0,1,1,n,1,open));return this.add(mat,CYL.get(k),at(x,y,z,r0,h,r0,ry,rx,rz))}
 soft(mat,x,y,z,sx,sy,sz,r=.08,ry,rx,rz){const k=[sx,sy,sz,r].join();if(!RND.has(k))RND.set(k,new RoundedBoxGeometry(sx,sy,sz,2,r));return this.add(mat,RND.get(k),at(x,y,z,1,1,1,ry,rx,rz))}
 bar(mat,a,b,t=.1,t2=t){const d=V().subVectors(b,a),L=d.length();m4.compose(V().addVectors(a,b).multiplyScalar(.5),q4.setFromUnitVectors(V(0,0,1),d.divideScalar(L)),s3.set(t,t2,L));return this.add(mat,BOX,m4)}
 // bok vytažený do šířky: pts = [z, y] obrysu vozidla, zkosené hrany
 profile(mat,pts,width,bevel=.06,x=0,y=0,z=0,ry=0){const s=new T.Shape(pts.map(p=>new T.Vector2(p[0],p[1]))),g=new T.ExtrudeGeometry(s,{depth:width-bevel*2,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2,steps:1,curveSegments:8});g.translate(0,0,-(width-bevel*2)/2);g.rotateY(-Math.PI/2);return this.add(mat,g,at(x,y,z,1,1,1,ry))}
 // pro věci, které se hýbou nebo opakují: [zdivo, sklo] jako holé tvary
 tvary(){return vyzdi(this.map).map(l=>l[0])}
 build(parent,{cast=true,receive=true,stin=false}={}){
  // všechno neprůhledné v jednom kreslení, zvlášť zůstanou jen skla, fotky a zvláštní povrchy
  const[zd,sk]=vyzdi(this.map,48e3);for(const g of zd){const o=new T.Mesh(g,zdivo(G));o.castShadow=cast;o.receiveShadow=receive;DILY.push(o);parent.add(o)}for(const g of sk){const o=new T.Mesh(g,sklo(G));o.receiveShadow=receive;o.renderOrder=4;parent.add(o)}
  // stín se kreslí jedním voláním za celou skupinu, ne zvlášť za každý materiál
  const C=stin?[...this.map].filter(([m])=>!m.transparent&&!m.isMeshBasicMaterial&&m.side!==T.DoubleSide):[],one=C.length>1
  if(one){const P=C.flatMap(([,l])=>l.map(g=>{const q=new T.BufferGeometry();q.setAttribute('position',g.attributes.position);return q})),g=mergeGeometries(P,false);g.computeBoundingSphere();const o=new T.Mesh(g,SHADE);o.castShadow=true;o.visible=false;SHADES.push(o);parent.add(o)}
  const solo=new Set(one?C.map(([m])=>m):[]);for(const [mat,l] of this.map){const hole=l.every(g=>Object.keys(g.attributes).length===2),g=hole?spoj(l.map(g=>({g,ma:0,t:!!mat.userData.drobne}))):mergeGeometries(l,false);if(hole)g.deleteAttribute('ma');g.computeBoundingSphere();const o=new T.Mesh(g,mat);if(mat.userData.drobne)DILY.push(o);o.castShadow=cast&&!mat.transparent&&!mat.isMeshBasicMaterial&&!solo.has(mat);o.receiveShadow=receive&&!mat.isMeshBasicMaterial;if(mat.transparent)o.renderOrder=4;parent.add(o)}this.map.clear();return parent}
}
// tunely mostů jsou v noci uvnitř rozsvícené, sklo z toho má slabý teplý závoj
MAT.bridgeGlass.emissive=new T.Color(1,.80,.54);MAT.bridgeGlass.userData.glow=.075;INSIDE.push(MAT.bridgeGlass)
