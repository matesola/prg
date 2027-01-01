import * as T from 'three'
import {V,G,clamp,mix} from './kit.js'
// Pohyblivé letadlo: jeden model na několik délek, kosti s osami závěsů z FlightGearu (GPL v2), nátěr jako jeden arch.
// Každá kost má řetěz pohybů od vnějšího k vnitřnímu, hodnoty bere ze stavu: g podvozek, f klapky, s sloty, b spoilery, v obraceč tahu...
const M=new T.Matrix4(),Mq=new T.Matrix4(),q=new T.Quaternion(),q2=new T.Quaternion(),p=V(),one=V(1,1,1),ax=V(),c1=V(),NULA=new T.Matrix4().makeScale(0,0,0)
const lerp=(t,x)=>{const n=t.length;if(x<=t[0][0])return t[0][1];for(let i=1;i<n;i++)if(x<=t[i][0]){const a=t[i-1],b=t[i];return a[1]+(b[1]-a[1])*(x-a[0])/((b[0]-a[0])||1)}return t[n-1][1]}
function krok(o,x,out){
 if(o.k==='b'){const m=o.m,f=clamp(x)*(m.length-1),i=Math.min(m.length-2,Math.floor(f)),k=f-i,a=m[i],b=m[i+1];p.set(mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k));q.set(a[3],a[4],a[5],a[6]);q2.set(b[3],b[4],b[5],b[6]);return out.compose(p,q.slerp(q2,k),one)}
 if(o.k==='t'){const v=lerp(o.t,x);return out.makeTranslation(o.a[0]*v,o.a[1]*v,o.a[2]*v)}
 const v=o.spin?x*o.spin:lerp(o.t,x);ax.set(o.a[0],o.a[1],o.a[2]);out.makeRotationFromQuaternion(q.setFromAxisAngle(ax,v));c1.set(o.c[0],o.c[1],o.c[2]);p.copy(c1).applyMatrix4(out);out.elements[12]=c1.x-p.x;out.elements[13]=c1.y-p.y;out.elements[14]=c1.z-p.z;return out}
// posun po délce: A319 a A321 z A320, 737-700 a -900 z 737-800; protahuje se jen hladký válec před křídlem a za ním
export const posun=(z,d)=>d?z+d.a*clamp((d.p[1]-z)/(d.p[1]-d.p[0]))-d.b*clamp((z-d.z[0])/(d.z[1]-d.z[0])):z
export function pripravRig(rig,d){const K=rig.kosti.map(k=>({n:k.n,o:k.o.map(o=>{const r={...o};if(o.k==='r'){r.c=[o.c[0],o.c[1],posun(o.c[2],d)];if(o.t.length===2&&Math.abs(o.t[1][0]-1)<1e-6&&Math.abs(Math.abs(o.t[1][1])-1)<1e-4&&'nw'.includes(o.p[0]))r.spin=o.t[1][1]}if(o.k==='b'&&d){const s=o.m[0].length&&/^n(v|nu)/.test(k.n)?d.a:0;if(s)r.m=o.m.map(m=>posunMat(m,s))}return r})}));return{...rig,K}}
// matice M' = T(s)·M·T(−s) pro díly na posunuté přídi
function posunMat(m,s){q.set(m[3],m[4],m[5],m[6]);p.set(0,0,-s).applyQuaternion(q);return[m[0]+p.x,m[1]+p.y,m[2]+p.z+s,m[3],m[4],m[5],m[6]]}
export function pripravGeo(g,d){const P=g.attributes.position,B=g.attributes.uv1,n=P.count,I=new Uint16Array(n*4),W=new Float32Array(n*4),k=new Float32Array(n);if(d)for(let i=0;i<n;i++)P.setZ(i,posun(P.getZ(i),d));for(let i=0;i<n;i++){I[i*4]=Math.round(B.getX(i));W[i*4]=1;k[i]=Math.round(B.getY(i))}g.setAttribute('skinIndex',new T.BufferAttribute(I,4));g.setAttribute('skinWeight',new T.BufferAttribute(W,4));g.setAttribute('druh',new T.BufferAttribute(k,1));g.deleteAttribute('uv1');g.boundingSphere=new T.Sphere(V(0,0,0),30);return g}
const NC=['g','f','s','b','v','e','r','aL','aR','al','ar','cn','cm','t'],nic=()=>{}
export class Stroj{
 constructor(rig,mats,geos){this.rig=rig;this.g=new T.Group();this.st={g:1,f:0,s:0,b:0,v:0,e:0,r:0,al:0,ar:0,cn:.1,cm:.42,t:0,w:0,wn:0,n:0,vir:0};this.bones=rig.K.map(()=>new T.Bone());this.sk=new T.Skeleton(this.bones,this.bones.map(()=>new T.Matrix4()));this.key='';this.lod=-1;this.pryc=new Set()
  this.m=mats.map((m,i)=>{const o=new T.SkinnedMesh(geos[1]?.[i]||geos[0][i],m);o.bindMode='detached';o.bind(this.sk,new T.Matrix4());o.castShadow=i<2;o.receiveShadow=true;o.frustumCulled=true;o.boundingSphere=new T.Sphere(V(0,0,0),32);o.raycast=nic;this.g.add(o);return o});this.geos=geos;this.pose(true)}
 skryj(l){this.pryc=new Set(l);this.pose(true)}
 // do stínové mapy stačí hrubší tvar i u letadla, které je na obraze zblízka
 stin(z){if(this.lod===0&&this.geos[1])this.m.forEach((o,i)=>o.geometry=this.geos[z?1:0][i])}
 setLod(l){if(l===this.lod||!this.geos[l])return;this.lod=l;this.m.forEach((o,i)=>o.geometry=this.geos[l][i])}
 pose(force){const s=this.st;let k='';for(const n of NC)k+=(s[n]||0).toFixed(3)+',';const cele=force||k!==this.key;this.key=k
  this.rig.K.forEach((b,i)=>{const toci=b.n.startsWith('kola')||b.n.startsWith('vetrak')||b.n.startsWith('vir')||b.n.startsWith('kuzel');if(!cele&&!toci)return;const W=this.bones[i].matrixWorld;if(this.pryc.has(b.n)){W.copy(NULA);return}if(b.n.startsWith('vir')&&s.vir<.5||b.n.startsWith('vetrak')&&s.vir>=.5&&1){W.copy(NULA);return}W.identity();for(const o of b.o)W.multiply(krok(o,s[o.p]||0,Mq))})}
}
// ---- povrchy. Druhy: 1 kov, 2 gondola motoru, 3 winglet, 4 guma, 5 sklo, 6 lopatky, 7 točící se větrák
// Okénka v noci: teplé světlo kabiny. Vymodelovaná okénka znají své pořadí (atribut okno), každé čtvrté má staženou roletu; u malovaných se jas jen vlní podél trupu.
const okenko=(z,x)=>`(.40+.13*sin(${z}*1.9+step(0.,${x})*2.)+.09*sin(${z}*4.3))`
export function pocitejOkna(g){const P=g.attributes.position,n=P.count,k=new Float32Array(n);for(const s of[-1,1]){const l=[];for(let i=0;i<n;i++)if(P.getX(i)*s>=0)l.push(i);l.sort((a,b)=>P.getZ(a)-P.getZ(b));let c=0,z=-1e9;for(const i of l){const q=P.getZ(i);if(q-z>.07)c++;z=q;k[i]=c+(s>0?100:0)}}g.setAttribute('okno',new T.BufferAttribute(k,1));return g}
const STLAC='{float l=dot(outgoingLight,vec3(.3,.6,.1)),k=max(l-.42,0.);outgoingLight*=mix(1.,(min(l,.42)+k/(1.+2.1*k))/max(l,.001),night);}'
export function lak(map,rig,okna,reg){const RG={uRT:{value:reg?.t||null},uRA:{value:reg?.a||null},uRB:{value:reg?.b||null}};const m=new T.MeshPhysicalMaterial({map,color:0xe4e5e6,roughness:.40,metalness:0,clearcoat:.9,clearcoatRoughness:.08});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{tN:G.noise,night:G.night},reg?RG:{});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vOP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvOP=position;')
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vOP;uniform sampler2D tN;uniform float night;float lamp=0.;'+(reg?'uniform sampler2D uRT;uniform vec4 uRA,uRB;':''))
  .replace('#include <map_fragment>',`#include <map_fragment>
  {vec4 n1=texture2D(tN,vOP.zy*.05),n2=texture2D(tN,vOP.zx*.33);float lu=dot(diffuseColor.rgb,vec3(.33)),mx=max(max(diffuseColor.r,diffuseColor.b),.004);
  lamp=step(${okna[0].toFixed(2)},vOP.y)*step(vOP.y,${okna[1].toFixed(2)})*step(${okna[2].toFixed(1)},vOP.z)*step(vOP.z,${okna[3].toFixed(1)})*step(${(rig.trupR*.68).toFixed(2)},abs(vOP.x))*(1.-smoothstep(.04,.20,lu))*(1.-smoothstep(.44,.64,1.-min(diffuseColor.r,diffuseColor.b)/mx));
  ${reg?`{vec2 a=(vMapUv-uRA.xy)/uRA.zw,b=(vMapUv-uRB.xy)/uRB.zw;vec2 g=vMapUv.y<${(352/1216).toFixed(4)}&&a.y>-.6&&a.y<1.6?vec2(a.x,1.-a.y):vec2(1.-b.x,b.y);vec4 r=texture2D(uRT,g);if(g.x>0.&&g.x<1.&&g.y>0.&&g.y<1.)diffuseColor.rgb=mix(diffuseColor.rgb,r.rgb/max(r.a,.01),r.a*step(.02,r.a));}`:''}
  diffuseColor.rgb*=1.+(n1.r-.5)*.06+(n2.b-.5)*.045;if(vOP.y<${(rig.bricho+1.4).toFixed(2)})diffuseColor.rgb*=.90+.14*texture2D(tN,vec2(vOP.z*.02,vOP.x*.5)).g;}`)
  .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.,.66,.33)*lamp*night*OKNO;'.replace('OKNO',okenko('vOP.z','vOP.x')))
  // osm reflektorů na bílém laku: nejjasnější místa se stlačí, takže zůstane kresba okének a písmen; ve dne se nic nemění
  .replace('#include <opaque_fragment>',STLAC+'\n#include <opaque_fragment>')};m.customProgramCacheKey=()=>'lak'+okna.join()+(reg?1:0);return m}
export function detail(map,barvy,rig){const vt=rig.vetrak.map(v=>v.toFixed(3));const C=c=>new T.Color(c),U={uG:{value:C(barvy.gondola||'#e9eaec')},uW:{value:C(barvy.winglet||'#e9eaec')},tN:G.noise};const m=new T.MeshPhysicalMaterial({map,vertexColors:true,roughness:.55,metalness:0,clearcoat:.35,clearcoatRoughness:.2,side:T.DoubleSide})
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float druh;varying float vD;varying vec3 vOP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvD=druh;vOP=position;')
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vD;varying vec3 vOP;uniform vec3 uG,uW;uniform sampler2D tN;float dr;').replace('#include <map_fragment>',`#include <map_fragment>
  dr=floor(vD+.5);if(dr==2.)diffuseColor.rgb*=uG*1.05;if(dr==3.)diffuseColor.rgb*=uW;if(dr==4.)diffuseColor.rgb*=.8;if(dr==7.){vec2 q=vec2(abs(vOP.x)-${vt[0]},vOP.y-(${vt[1]}))/${vt[3]};float a=atan(q.y,q.x);diffuseColor.rgb=mix(vec3(.030,.032,.036),vec3(.075,.078,.085),.5+.5*sin(a*3.+length(q)*5.))*(.7+.6*smoothstep(.2,.95,length(q)));}{vec4 n=texture2D(tN,vOP.zx*.11);diffuseColor.rgb*=1.+(n.r-.5)*.10+(n.b-.5)*.06;}`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nif(dr==1.)roughnessFactor=.24;else if(dr==2.||dr==3.)roughnessFactor=.38;else if(dr==4.)roughnessFactor=.92;else if(dr==6.)roughnessFactor=.32;')
  .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nif(dr==1.)metalnessFactor=.92;else if(dr==6.)metalnessFactor=.6;')};m.customProgramCacheKey=()=>'detail'+vt.join();return m}
// skla: kabina zůstává tmavá, okénka cestujících (u Boeingu jsou z geometrie) v noci svítí
export function sklo(od){const m=new T.MeshPhysicalMaterial({color:0x0b0f13,roughness:.08,metalness:.1,clearcoat:1,clearcoatRoughness:.03});m.onBeforeCompile=s=>{s.uniforms.night=G.night;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float okno;varying float vOk;varying vec3 vOP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvOP=position;vOk=okno;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vOP;varying float vOk;uniform float night;').replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.,.66,.33)*night*step(${od.toFixed(1)},vOP.z)*step(abs(vOP.x),2.3)*(.30+.32*fract(sin(floor(vOk+.5)*12.9)*437.5))*step(.25,fract(sin(floor(vOk+.5)*78.2)*913.1));`).replace('#include <opaque_fragment>',STLAC+'\n#include <opaque_fragment>')};m.customProgramCacheKey=()=>'sklo'+od.toFixed(1);return m}
