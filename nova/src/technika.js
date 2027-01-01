import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js'
import {V,G,clamp} from './kit.js'
import {Davka} from './davka.js'
import {dalka,zhusteny} from './dalka.js'
// Vozový park: všechny vozy na letišti se kreslí jedním voláním (BatchedMesh). Každý vůz je tělo, kola a pohyblivé díly na svých osách.
// Modely: nova/tools/technika (převzaté z FlightGearu pod GPL v2 a vlastní podle fotografií z Ruzyně), soubor /m4/technika.glb.
const M=new T.Matrix4(),L=new T.Matrix4(),R=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(0,0,0,'YXZ'),p=V(),one=V(1,1,1),col=new T.Vector4()
const mat=(o,x,y,z,rx=0,ry=0,rz=0)=>o.compose(p.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz)),one)
export const SV={svetla:1,majak:2,brzda:4,levy:8,pravy:16} // co na voze svítí, bity ve stavu instance
function lak(map){
 const m=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.4,metalness:0,envMapIntensity:1})
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{tN:G.noise,night:G.night,time:G.time})
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 uv1;varying vec2 vSk;varying float vSt;varying vec3 vOP;')
  .replace('#include <color_vertex>',`vec4 bc=vec4(1.,1.,1.,0.);
  #ifdef USE_BATCHING_COLOR
  {int j=int(getIndirectIndex(gl_DrawID)),z=textureSize(batchingColorTexture,0).x;bc=texelFetch(batchingColorTexture,ivec2(j%z,j/z),0);}
  #endif
  #ifdef USE_INSTANCING_COLOR
  bc=vec4(instanceColor,0.);
  #endif
  vec3 cs=color*(color*(color*.305306011+.682171111)+.012522878);vColor=uv1.x>3.5?cs*bc.rgb:cs;vSk=uv1;vSt=bc.a;vOP=position;`)
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vSk;varying float vSt;varying vec3 vOP;uniform sampler2D tN;uniform float night,time;float leskle=0.;bool bit(float s,float b){return mod(floor(s/b),2.)>.5;}')
  .replace('#include <map_fragment>',`vec4 tx=texture2D(map,vMapUv);if(vMapUv.x<-.5)tx=vec4(1.);else if(tx.a<.27)discard;leskle=vMapUv.x<-.5?0.:smoothstep(.86,.62,tx.a);diffuseColor.rgb*=tx.rgb;/* bílá technika není bělejší než lak letadla */{float b=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b));diffuseColor.rgb*=mix(1.,.80,smoothstep(.55,.92,b));}`)
  .replace('#include <color_fragment>',`#include <color_fragment>
  {vec3 a=abs(vOP);vec4 n1=texture2D(tN,(a.x>1.?vOP.zy:vOP.xz)*.31);float sp=smoothstep(1.3,.1,vOP.y);diffuseColor.rgb*=1.+(n1.g-.5)*.10-sp*.10*(.4+n1.b);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.15,.14),sp*.10*n1.g);}`)
  .replace('#include <roughnessmap_fragment>',`float k=floor(vSk.x+.5);float roughnessFactor=k==1.?.06:k==2.?.86:k==3.?.44:k==4.?.27:.36;roughnessFactor=mix(roughnessFactor,.07,leskle);`)
  .replace('#include <metalnessmap_fragment>','float metalnessFactor=k==3.?.72:0.;')
  .replace('#include <emissivemap_fragment>',`{float l=floor(vSk.y+.5),st=floor(vSt),f=fract(vSt);bool sv=bit(st,1.);vec3 E=vec3(0.);
  if(l==1.&&sv)E=vec3(1.,.93,.80)*mix(1.6,10.,night);
  else if(l==2.)E=vec3(1.,.05,.03)*(bit(st,4.)?mix(1.8,5.,night):sv?mix(.25,1.6,night):0.);
  else if(l==3.&&bit(st,2.)){float c=max(0.,sin((time*1.15+f)*6.2832));E=vec3(1.,.42,.04)*(.5+pow(c,10.)*mix(9.,22.,night));}
  else if(l==4.&&bit(st,2.)){float c=fract(time*1.6+f+step(0.,vOP.x)*.5);E=vec3(.08,.25,1.)*(.3+(c<.09||c>.16&&c<.25?mix(12.,26.,night):0.));}
  else if((l==5.&&bit(st,8.)||l==6.&&bit(st,16.))&&fract(time*1.45+f)<.5)E=vec3(1.,.42,.03)*mix(4.,9.,night);
  else if(l==7.&&sv)E=vec3(1.,.84,.60)*.30*night*smoothstep(.4,2.7,vOP.y)*(.55+.9*texture2D(tN,vOP.zy*vec2(.11,.05)).g);
  else if(l==8.&&sv)E=vec3(1.,.45,.08)*mix(.2,1.4,night);
  else if(l==9.)E=diffuseColor.rgb*mix(1.2,2.6,night);
  totalEmissiveRadiance+=E;}`)}
 m.customProgramCacheKey=()=>'technika';return m
}
export class Park{
 constructor(scene,g,tex,max=1500,V={}){
  tex.colorSpace=T.SRGBColorSpace;tex.flipY=false;tex.anisotropy=6;this.V=g.scene.userData.vozy||g.userData.vozy;this.id={};this.tvar={}
  const l=[];g.scene.traverse(o=>{if(o.isMesh)l.push(o)});let nv=0,ni=0;for(const o of l){nv+=o.geometry.attributes.position.count;ni+=o.geometry.index.count}
  this.mini={};this.stin={};for(const o of l){const n=jmeno(o).slice(4),v=jmeno(o).startsWith('dal.')&&V[n];if(!v)continue;[this.mini[n],this.stin[n]]=v.map(d=>zhusteny(o.geometry,d));const m=this.mini[n];if(m){nv+=m.attributes.position.count;ni+=m.index.count}}
  const b=this.b=new T.BatchedMesh(max,nv,ni,lak(tex));b.sortObjects=false;b.castShadow=b.receiveShadow=true;b.frustumCulled=false;b.raycast=()=>{}
  for(const o of l){const s=o.geometry,d=new T.BufferGeometry();for(const a of['position','normal','uv','color','uv1'])d.setAttribute(a,s.attributes[a]);d.setIndex(s.index);d.computeBoundingSphere();d.computeBoundingBox();this.tvar[jmeno(o)]=d;this.id[jmeno(o)]=b.addGeometry(d)}
  scene.add(b);b.setColorAt&&b._initColorsTexture?.();this.davka=new Davka(scene,b,lak(tex));for(const n in this.mini)if(this.mini[n])this.davka.mensi.set(this.id['dal.'+n],b.addGeometry(this.mini[n]));this.vozy=[];this.veci=[];this.hra=0
  // světlo reflektorů na zemi, jen za tmy
  const n=48,gz=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),z=this.z=new T.InstancedMesh(gz,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{night:G.night},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float night;void main(){float d=clamp(1.-u.y,0.,1.);float w=mix(.12,.5,d),x=abs(u.x-.5);float a=smoothstep(w,w*.25,x)*smoothstep(0.,.06,d)*pow(1.-d,1.6);gl_FragColor=vec4(vec3(1.,.90,.72)*a*.62*night,1.);}'}),n);z.count=0;z.frustumCulled=false;z.raycast=()=>{};z.renderOrder=3;scene.add(z)
 }
 inst(g){const i=this.b.addInstance(this.id[g]);this.b.setVisibleAt(i,false);this.b.setColorAt(i,col.set(1,1,1,0));return i}
 novy(typ,o){const v=new Vuz(this,typ,o);this.vozy.push(v);return v}
 // po posunu vozů: úroveň podrobností podle velikosti na obraze a kužely světel
 step(cam,fov,H,night){const k=H/(2*Math.tan(fov*Math.PI/360));let n=0;for(const v of this.vozy){if(!v.on)continue;const d=Math.hypot(v.x-cam.x,v.y-cam.y,v.z-cam.z);v.uroven(k*v.D.L/Math.max(d,1)<(v.near?80:100)?1:0);if(night>.25&&v.D.lampy&&v.stav&1&&n<48&&d<420){const c=Math.sin(v.ry),s=Math.cos(v.ry);L.compose(p.set(v.x+c*(v.D.L/2+7),v.y+.07,v.z+s*(v.D.L/2+7)),q.setFromEuler(e.set(0,v.ry,0)),R1.set(9,1,15));this.z.setMatrixAt(n++,L)}}this.z.count=n;this.z.visible=n>0;if(n)this.z.instanceMatrix.needsUpdate=true}
}
// drobnost bez kol: kužel, klín
export class Vec{constructor(P,g){this.P=P;this.a=P.id[g];this.b=P.id[g+'|1'];this.i=P.inst(g);this.on=false;P.veci.push(this)}
 poloz(x,z,ry=0,y=0){this.x=x;this.y=y;this.z=z;this.P.b.setMatrixAt(this.i,mat(L,x,y,z,0,ry));return this}
 ukaz(b){if(b!==this.on){this.on=b;this.P.b.setVisibleAt(this.i,b)}return this}}
const R1=V(),jmeno=o=>o.userData.name||o.name||o.parent.name
export class Vuz{
 constructor(P,typ,{barva,taxi}={}){this.P=P;this.typ=typ;const D=this.D=P.V[typ];this.barva=barva||[1,1,1];this.x=this.z=this.y=this.ry=0;this.sk=0;this.steer=0;this.ujel=0;this.stav=0;this.faze=(P.hra=(P.hra+.381)%1)*.98;this.on=false;this.near=null;this.st={};this.dirty=true
  this.t=P.inst(D.telo);this.d=P.inst(D.dal);this.k=D.kola.map(k=>P.inst(k.g));this.o=(D.dily||[]).map(k=>[P.inst(k.g),k,P.id[k.g],P.id[k.g+'|1']]);if(D.oje)this.oj=[P.inst(D.oje.g),P.id[D.oje.g],P.id[D.oje.g+'|1']];this.nakl=[];if(taxi)this.nalozi('taxi');this.vse=[this.t,this.d,...this.k,...this.o.map(o=>o[0]),...(this.oj?[this.oj[0]]:[])];this.barvi()}
 nalozi(g,l=[0,0,0,0]){const P=this.P,o={i:P.inst(g),l,a:P.id[g],b:P.id[g+'|1'],on:true};this.nakl.push(o);P.b.setColorAt(o.i,col.set(...this.barva,this.stav+this.faze));this.dirty=true;return o}
 barvi(){const s=this.stav+this.faze;if(s===this._s)return;this._s=s;col.set(...this.barva,s);for(const i of this.vse)this.P.b.setColorAt(i,col);for(const n of this.nakl)this.P.b.setColorAt(n.i,col)}
 sviti(bity){if(bity!==this.stav){this.stav=bity;this.barvi()}}
 ukaz(b){if(b===this.on)return;this.on=b;this.near=null;if(!b){for(const i of this.vse)this.P.b.setVisibleAt(i,false);for(const n of this.nakl)this.P.b.setVisibleAt(n.i,false)}this.dirty=true}
 stin(b){const B=this.P.b,l=this.near;B.setVisibleAt(this.t,b&&!l);B.setVisibleAt(this.d,b&&!!l);for(const i of this.k)B.setVisibleAt(i,b&&!l);for(const o of this.o)B.setVisibleAt(o[0],b);for(const n of this.nakl)B.setVisibleAt(n.i,b&&n.on)}
 uroven(l){if(l!==this.near){this.near=l;const b=this.P.b;b.setVisibleAt(this.t,!l);b.setVisibleAt(this.d,!!l);for(const i of this.k)b.setVisibleAt(i,!l);for(const [i,,a,c] of this.o){b.setVisibleAt(i,true);b.setGeometryIdAt(i,l?c:a)}if(this.oj){b.setVisibleAt(this.oj[0],true);b.setGeometryIdAt(this.oj[0],this.oj[l?2:1])}this.dirty=true}
  for(const n of this.nakl){this.P.b.setVisibleAt(n.i,n.on);this.P.b.setGeometryIdAt(n.i,l&&n.b!=null?n.b:n.a)}if(this.dirty)this.zapis()}
 poloz(x,z,ry,y=0,sk=0){if(this.on&&Math.abs(x-this.x)+Math.abs(z-this.z)+Math.abs(ry-this.ry)+Math.abs(y-this.y)<1e-4)return false;this.x=x;this.z=z;this.ry=ry;this.y=y;this.sk=sk;this.dirty=true;return true}
 zapis(){this.dirty=false;const b=this.P.b,D=this.D,l=this.near;mat(M,this.x,this.y,this.z,this.sk,this.ry);const put=(i,m)=>b.setMatrixAt(i,R.multiplyMatrices(M,m))
  b.setMatrixAt(l?this.d:this.t,M);if(!l)D.kola.forEach((k,i)=>put(this.k[i],mat(L,k.p[0],k.p[1],k.p[2],(k.o?-1:1)*(this.ujel/k.r%6.28319),(k.s?this.steer:0)+(k.o?Math.PI:0))))
  for(const [i,k] of this.o)put(i,dil(this,k.n,k.p));if(this.oj){const o=D.oje;put(this.oj[0],mat(L,o.p[0],o.p[1],o.p[2],0,this.st.oje||0))}
  for(const n of this.nakl)if(n.on)put(n.i,n.m||mat(L,n.l[0],n.l[1],n.l[2],n.l[4]||0,n.l[3]||0))}
 // zápis změny pohyblivého dílu: h zdvih, u sklon pásu...
 nastav(o){let c=false;for(const k in o)if(Math.abs((this.st[k]??-9)-o[k])>1e-4){this.st[k]=o[k];c=true}if(c)this.dirty=true;return c}
}
// místní poloha pohyblivého dílu podle stavu vozu
function dil(v,n,c=[0,0,0]){const s=v.st,h=s.h||0;switch(n){
 case'skrin':return L.makeTranslation(0,h,0)
 case'ramenoA':case'ramenoB':{const[y,z0,z1]=v.D.nuz,a=Math.asin(clamp(h/(z1-z0),0,.9)),A=n==='ramenoA',z=A?z0:z1;mat(L,0,y,z,A?-a:a);return L.multiply(R.makeTranslation(0,-y,-z))}
 case'opery':return L.makeTranslation(0,-(s.op||0)*.36,0)
 // odmrazovač: vy zdvih ramene, vo jeho natočení; kabinka na konci zůstává svisle
 case'vylo':return mat(L,c[0],c[1],c[2],-(s.vy||0),s.vo||0)
 case'kos':{const[x,y,z]=konecRamene(v,c);return mat(L,x,y,z,0,s.vo||0)}
 case'pas':return mat(L,c[0],c[1],c[2],-(s.u||0))
 case'loze':return L.makeTranslation(0,s.h||0,0)
 case'mustek':return L.makeTranslation(0,s.hm||0,0)
 case'nuzA':case'nuzB':case'nuzC':case'nuzD':{const zad=n<'nuzC',h=zad?s.h||0:s.hm||0,[z0,z1,y]=zad?[-4.0,.7,.33]:[1.35,4.0,1.18],a=Math.asin(clamp(h/(z1-z0),0,.95)),A=n==='nuzA'||n==='nuzC';return mat(L,0,y,A?z0:z1,A?-a:a)}
 case'vlek':case'vlekkola':{const a=s.lom||0;mat(L,0,0,1.2,0,a);return L.multiply(R.makeTranslation(c[0],c[1],c[2]-1.2))}
 }return L.identity()}
export const konecRamene=(v,c=[0,2.15,-2.45])=>{const a=v.st.vy||0,o=v.st.vo||0,d=5.75*Math.cos(a)-.17*Math.sin(a);return[c[0]+Math.sin(o)*d,c[1]+.17*Math.cos(a)+5.75*Math.sin(a),c[2]+Math.cos(o)*d]}
export async function park(scene,max){const gl=new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath('/vendor/jsm/libs/draco/'));const [g,t,J]=await Promise.all([gl.loadAsync('/m4/technika.glb'),new T.TextureLoader().loadAsync('/m4/technika.webp'),dalka]);return new Park(scene,g,t,max,J?.vozy||{})}
