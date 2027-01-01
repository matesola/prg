import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
// Zdivo: všechny neprůhledné povrchy staveb v jednom materiálu. Dřív byl každý povrch (plech, beton, hliník, svítidlo...) samostatné kreslení,
// jen letiště jich mělo přes tisíc na snímek. Teď má každý vrchol číslo povrchu, vlastnosti povrchu leží v malé tabulce a stavba se nakreslí najednou.
// Výpočet špíny, spár a žeber je stejný jako ve skin() v kit.js; když se změní tam, musí se změnit i tady.
const S=8,N=256,data=new Float32Array(S*N*4),tab=new T.DataTexture(data,S,N,T.RGBAFormat,T.FloatType),cis=new Map(),OSA={x:0,y:1,z:2}
// povrch, který se dá zapsat do tabulky: číslo řádku, jinak -1
export function povrch(m){
 if(cis.has(m))return cis.get(m);const u=m.userData,k=u.kuze;let i=-1
 if(!m.transparent&&!m.map&&!m.emissiveMap&&!m.alphaTest&&!m.polygonOffset&&!m.vertexColors&&m.side===T.FrontSide&&!m.isMeshPhysicalMaterial&&radku<N&&(m.isMeshBasicMaterial&&u.base&&!u.pevne||m.isMeshStandardMaterial&&(u.glow||!m.emissive.getHex())&&(k?k.f===m.onBeforeCompile:m.onBeforeCompile===T.Material.prototype.onBeforeCompile)&&(k?.ribs.length||0)<3)){
  i=radku++;const r=[];if(m.isMeshBasicMaterial)r.push(0,0,0,1,0,0,0,0,u.base.r,u.base.g,u.base.b,0,1,2,u.day,u.power)
  else{r.push(m.color.r,m.color.g,m.color.b,m.roughness,m.metalness,k?k.dirt:0,k?k.streak/Math.max(k.dirt,.01):0,k?k.rough:0);if(u.glow)r.push(m.emissive.r,m.emissive.g,m.emissive.b,u.glow);else r.push(0,0,0,0);r.push(k?k.scale:1,k?1:0,0,0);for(const{axis,pitch,width=.05,depth=.4,at=0,bump=.6}of k?.ribs||[])r.push(OSA[axis]+1,pitch,width,depth,at,bump,0,0)}
  data.set(r,i*S*4);tab.needsUpdate=true}
 cis.set(m,i);return i}
let radku=0;const hotove=new Map()
// paleta: díly, které se hýbou (mosty), mají polohu v textuře a vrchol ví, ke kterému dílu patří; celá skupina se tak nakreslí najednou
const PAL_N='#include <beginnormal_vertex>\nobjectNormal=mat3(texelFetch(pal,ivec2(0,int(dil+.5)),0).xyz,texelFetch(pal,ivec2(1,int(dil+.5)),0).xyz,texelFetch(pal,ivec2(2,int(dil+.5)),0).xyz)*objectNormal;',
 PAL_P='{int i=int(dil+.5);transformed=(mat4(texelFetch(pal,ivec2(0,i),0),texelFetch(pal,ivec2(1,i),0),texelFetch(pal,ivec2(2,i),0),texelFetch(pal,ivec2(3,i),0))*vec4(position,1.)).xyz;}'
const naPaletu=(s,pal)=>{if(!pal)return;s.uniforms.pal={value:pal};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float dil;uniform highp sampler2D pal;').replace('#include <beginnormal_vertex>',PAL_N).replace('#include <begin_vertex>','#include <begin_vertex>\n'+PAL_P)}
export function paletaStin(pal){const m=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});m.onBeforeCompile=s=>naPaletu(s,pal);m.customProgramCacheKey=()=>'paleta';return m}
export function zdivo(G,pal=null){if(hotove.has(pal))return hotove.get(pal);const mat=new T.MeshStandardMaterial({roughness:1,metalness:0});hotove.set(pal,mat);mat.onBeforeCompile=s=>{naPaletu(s,pal);s.uniforms.tN=G.noise;s.uniforms.noc=G.night;s.uniforms.tab={value:tab}
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float ma;varying vec3 vO,vON;flat varying int vMa;').replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;vON=normal;vMa=int(ma+.5);')
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vO,vON;flat varying int vMa;uniform highp sampler2D tab;uniform sampler2D tN;uniform float noc;uniform mat3 normalMatrix;float gR=.5;vec3 bend=vec3(0.);vec4 P0,P1,P2,P3;')
  .replace('#include <color_fragment>',`#include <color_fragment>
  P0=texelFetch(tab,ivec2(0,vMa),0);P1=texelFetch(tab,ivec2(1,vMa),0);P2=texelFetch(tab,ivec2(2,vMa),0);P3=texelFetch(tab,ivec2(3,vMa),0);diffuseColor.rgb=P0.rgb;
  if(P3.y==1.){vec3 oa=abs(vON);vec2 q=(oa.y>max(oa.x,oa.z)?vO.xz:oa.x>oa.z?vO.zy:vO.xy)*P3.x,dx=dFdx(q),dy=dFdy(q);
   vec4 n1=textureGrad(tN,q*.043,dx*.043,dy*.043),n2=textureGrad(tN,q*.51+.37,dx*.51,dy*.51);gR=n1.g*.5+n2.b*.5;
   float g=(n1.r-.5)*1.3+(n1.b-.5)*.5+(n2.b-.5)*.5;if(oa.y<.6)g+=P1.z*(textureGrad(tN,vec2(q.x*.83,q.y*.031),vec2(dx.x*.83,dx.y*.031),vec2(dy.x*.83,dy.y*.031)).b-.5)*2.;
   diffuseColor.rgb*=1.+P1.y*g;vec3 fw=fwidth(vO);
   for(int i=0;i<2;i++){vec4 R=texelFetch(tab,ivec2(4+i*2,vMa),0);if(R.x<.5)break;vec2 Q=texelFetch(tab,ivec2(5+i*2,vMa),0).xy;int o=int(R.x+.5)-1;float p=vO[o]-Q.x,c=R.y,d=(fract(p/c+.5)-.5)*c,f=max(fw[o],1e-4),k=clamp((R.z*.5-abs(d))/f+.5,0.,1.)*clamp(R.z/f,0.,1.);k=mix(R.z/c,k,clamp(c/f*.35-.35,0.,1.));
    diffuseColor.rgb*=1.-R.w*k;bend[o]+=Q.y*k*sign(d);}}`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=P3.y==1.?clamp(P0.a+(gR-.5)*P1.w,.03,1.):P0.a;')
  .replace('#include <metalnessmap_fragment>','float metalnessFactor=P1.x;')
  .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nif(P3.y==1.)normal=normalize(normal+normalMatrix*bend);')
  .replace('#include <emissivemap_fragment>','totalEmissiveRadiance=P2.rgb*P2.a*mix(.05,2.6,noc);')
  .replace('#include <opaque_fragment>','if(P3.y==2.)outgoingLight=P2.rgb*mix(P3.z,P3.w,noc);else if(P3.y==1.){float l=dot(outgoingLight,vec3(.3,.6,.1)),k=max(l-.42,0.);outgoingLight*=mix(1.,(min(l,.42)+k/(1.+2.1*k))/max(l,.001),noc);}\n#include <opaque_fragment>')
 };mat.customProgramCacheKey=()=>'zdivo'+(pal?'p':'');return mat}
// obyčejné sklo z glass() v kit.js, parametry tabulí z téže tabulky
const skla=new Map()
export function sklo(G,pal=null){if(skla.has(pal))return skla.get(pal);const msk=new T.MeshStandardMaterial({roughness:1,metalness:0,transparent:true,premultipliedAlpha:true,depthWrite:false});skla.set(pal,msk);msk.onBeforeCompile=s=>{naPaletu(s,pal);s.uniforms.tab={value:tab};s.uniforms.noc=G.night
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float ma;varying vec3 vO,vON;flat varying int vMa;').replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;vON=normal;vMa=int(ma+.5);')
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vO,vON;flat varying int vMa;uniform highp sampler2D tab;uniform float noc;vec4 P0,P1;')
  .replace('#include <color_fragment>','#include <color_fragment>\nP0=texelFetch(tab,ivec2(0,vMa),0);P1=texelFetch(tab,ivec2(1,vMa),0);vec3 P2=texelFetch(tab,ivec2(2,vMa),0).xyz;diffuseColor.rgb=P0.rgb;')
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=P0.a;').replace('#include <metalnessmap_fragment>','float metalnessFactor=P2.y;').replace('#include <emissivemap_fragment>','if(P2.z>0.)totalEmissiveRadiance=texelFetch(tab,ivec2(3,vMa),0).rgb*P2.z*mix(.05,2.6,noc);')
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  {vec2 q=floor(vec2(abs(vON.x)>abs(vON.z)?vO.z:vO.x,vO.y)/P1.yz);vec2 h=fract(sin(vec2(dot(q,vec2(12.98,78.23)),dot(q,vec2(39.34,11.13))))*43758.5)-.5;normal=normalize(normal+vec3(h*P2.x,0.));}`)
  .replace('#include <opaque_fragment>','float fr=pow(1.-saturate(dot(normal,normalize(vViewPosition))),5.);float a=mix(P1.x,1.,fr);gl_FragColor=vec4((totalDiffuse+totalEmissiveRadiance)*a+totalSpecular*P1.w,a);').replace('#include <premultiplied_alpha_fragment>','')
 };msk.customProgramCacheKey=()=>'sklo'+(pal?'p':'');return msk}
function tabule(m){if(ciss.has(m))return ciss.get(m);const q=m.userData.sklo;let i=-1;if(q&&q.f===m.onBeforeCompile&&!m.map&&m.side===T.FrontSide&&radku<N){i=radku++;const g=m.userData.glow||0;data.set([m.color.r,m.color.g,m.color.b,m.roughness,q.base,q.cell[0],q.cell[1],q.shine,q.vlna,m.metalness,g,0,...(g?m.emissive.toArray():[0,0,0]),0],i*S*4);tab.needsUpdate=true}ciss.set(m,i);return i}
const ciss=new Map()
// z mapy materiál → tvary vyzvedne všechno, co se do zdiva a skla vejde, a vrátí dva tvary (nebo null)
export function vyzdi(map){const l=[[],[]];for(const[m,q]of[...map]){const s=m.transparent?1:0,i=s?tabule(m):povrch(m);if(i<0)continue;for(const g of q){const n=g.attributes.position.count,z=new T.BufferGeometry(),a=g.attributes.normal.array,b=new Int16Array(n*4);for(let j=0;j<n;j++)for(let c=0;c<3;c++)b[j*4+c]=Math.round(Math.max(-1,Math.min(1,a[j*3+c]))*32767);z.setAttribute('position',g.attributes.position);z.setAttribute('normal',new T.BufferAttribute(b,4,true));z.setAttribute('ma',new T.BufferAttribute(new Uint8Array(n).fill(i),1));l[s].push(z)}map.delete(m)}
 return l.map(q=>{if(!q.length)return null;const g=mergeGeometries(q,false);g.computeBoundingSphere();return g})}
