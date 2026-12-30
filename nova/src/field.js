import * as T from 'three'
import {WET} from './wet.js'
// lampy na příjezdu před Terminálem 2
export const LAND=[[408,-128],[440,-133],[470,-128],[505,-131],[536,-128],[560,-118],[352,-150],[365,-110],[420,-106],[455,-106.5],[490,-106]]
import {V,Kit,MAT as M,G,skin,toScene,toMap,rnd,reseed,lit} from './kit.js'
// Zem ve třech plánech: 6 cm, 25 až 30 cm a 1,5 m na bod, značení je zvlášť v marks.js. Podklad Ortofoto ČR © ČÚZK (CC BY 4.0), stání 17 až 20 překreslená podle nového plánu.
// vysoké stožáry: paty odečtené z ortofota (0 až 3 u nových stání prstu C podle fotek po přestavbě); kontrola nova/tools/check.py
export const MASTS=[[8,-29.5],[92.5,-29.5],[128,-29.5],[198.5,-29.5],[2.5,39.6],[79.8,38.8],[133.3,39.1],[336,71.2],[425.4,71],[521.4,67.4],[202.6,-160.1],[-102,-276.3],[-101.8,-183.1],[-88.7,-35.8],[-97.8,126.1],[-127.8,227.9],[62.1,230.3],[-4.3,-327.3],[26.1,-269.2],[85.4,-269.7],[149,-272.1]],POLES=[[37.8,34.5],[166.4,34],[512,61.5]]
export const POOLS=MASTS.map(m=>V(m[0],m[1],1));const pools={value:POOLS},NEAR=[-40,216,-150,106],PD=[216,536,46,160],PR=[304,541,-200,-60],MID=[-120,560,-420,330],ZAP=[-520,-120,-700,330],SEV=[-120,560,-700,-420],OPS=[-520,560,-700,330],FAR=[-3000,-3000,3000,2400]
export function ground(map,{near=false,far=false,raised=false,street=false,line=false}={}){
 const m=new T.MeshStandardMaterial({map,roughness:.88,metalness:0});if(near)m.envMapIntensity=.9
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{tN:G.noise,wet:G.wet,night:G.night,season:G.season,pools,...WET})
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 at;'+(line?'attribute vec2 nn;attribute vec3 ss;varying vec4 rib;':'')).replace('#include <begin_vertex>','#include <begin_vertex>\nat=position.xz;'+(line?`{float d=length((modelViewMatrix*vec4(position,1.)).xyz),px=d*2./(projectionMatrix[1][1]*900.),hw=ss.y+ss.z,h=max(hw,.55*px);transformed.xz+=nn*(h+px);rib=vec4(ss.x*(h+px),h,ss.y/hw*h,min(1.,hw/h));}`:''))
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 at;uniform sampler2D tN;uniform float wet,night,season;uniform sampler2D tM;uniform mat4 mirror;uniform float on;uniform vec3 pools['+MASTS.length+'];'+(line?'varying vec4 rib;':'')+'float gR=.5,puddle=0.,gG=0.;vec2 gN=vec2(0.);')
  .replace('#include <color_fragment>',`#include <color_fragment>
  ${line?'{float s=abs(rib.x),f=max(fwidth(rib.x),.002),o=1.-smoothstep(rib.y-f*.5,rib.y+f*.5,s),i=1.-smoothstep(rib.z-f*.5,rib.z+f*.5,s);vec3 lem=vec3(.022);diffuseColor.rgb=mix(lem,diffuseColor.rgb,i);diffuseColor.a*=o*rib.w*mix(.55,.95,i)*(.80+.28*texture2D(tN,at*.9).b);if(diffuseColor.a<.01)discard;}':''}
  {vec4 a=texture2D(tN,at*.011),b=texture2D(tN,at*.16+.3),c=texture2D(tN,at*1.7);gR=b.g;
  float green=clamp((diffuseColor.g-max(diffuseColor.r*1.02,diffuseColor.b*1.05))*14.,0.,1.);gG=green;float l=dot(diffuseColor.rgb,vec3(.3,.6,.1));diffuseColor.rgb=mix(diffuseColor.rgb,pow(diffuseColor.rgb,vec3(1.25))*vec3(1.02,1.,.95),1.-green)*mix(.62,.8,green);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.22,1.05,.62)*l*.8*(.8+.5*b.r),green*season*.72);
  ${near?`diffuseColor.rgb*=1.+(c.a-.5)*.16+(c.b-.5)*.12+(b.b-.5)*.09;gN=vec2(texture2D(tN,at*1.7+vec2(.004,0.)).b-c.b,texture2D(tN,at*1.7+vec2(0.,.004)).b-c.b);`:'diffuseColor.rgb*=1.+(b.r-.5)*.14+(c.a-.5)*.14+(c.b-.5)*.10;'}
  ${far?'diffuseColor.rgb*=.92+.16*a.r;':''}
  puddle=wet*smoothstep(.46,.74,a.g*.5+b.r*.5+.06*wet)*(1.-green);diffuseColor.rgb*=mix(1.,.56,wet*(1.-green*.5))*mix(1.,.72,puddle);}`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor+(gR-.5)*.14,.42,wet*.8);roughnessFactor=mix(roughnessFactor,.12,puddle);')
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>\nnormal=normalize(normal+(viewMatrix*vec4(gN.x,0.,gN.y,0.)).xyz*${near?'.8':'0.'}*(1.-puddle));`)
  // v noci: světlo stožárů mimo dosah skutečných reflektorů a teplý pruh pod prstem
  .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
  if(night>.01){float e=0.;${raised?`{vec2 d=vec2((fract((at.x-330.)/22.+.5)-.5)*22.,at.y+85.5);e+=1.1/(1.+dot(d,d)/70.)/(1.+dot(d,d)/900.)+.9*smoothstep(-80.,-62.,at.y)*step(at.x,478.);}`:street?`{vec2 L[${LAND.length}];${LAND.map((l,i)=>`L[${i}]=vec2(${l[0].toFixed(1)},${l[1].toFixed(1)});`).join('')}for(int i=0;i<${LAND.length};i++){vec2 d=at-L[i];e+=.75/(1.+dot(d,d)/70.)/(1.+dot(d,d)/900.);}e+=.35*smoothstep(-101.,-97.,at.y)*step(at.x,520.);}`:`for(int i=0;i<${MASTS.length};i++){vec2 d=at-pools[i].xy;e+=pools[i].z/(1.+dot(d,d)/520.)/(1.+dot(d,d)/2600.);}`}
  vec2 b=vec2(max(abs(at.x-102.)-108.,0.),min(abs(at.y+9.),abs(at.y-20.)));float strip=exp(-dot(b,b)/22.)*.9;
  totalEmissiveRadiance+=diffuseColor.rgb*night*(vec3(1.,.86,.68)*e*.8+vec3(1.,.78,.5)*strip*.55);}`)
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`if(on>.5&&wet>.01&&${raised?0:1}==1){
   vec4 q=mirror*vec4(at.x,0.,at.y,1.);vec2 u=q.xy/q.w*.5+.5;float dist=length(vViewPosition),sp=mix(.055,.010,puddle)*clamp(26./dist,.25,1.);vec4 r=vec4(0.);float w=0.,j=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5;
   for(int i=0;i<9;i++){float t=(float(i)-4.+j)/4.;float g=exp(-t*t*1.6);vec4 c=texture2D(tM,u+vec2(gN.x,gN.y)*mix(.05,.012,puddle)+vec2(t*sp*.10*fract(float(i)*.618),t*sp));r+=vec4(min(c.rgb,vec3(2.6)),c.a)*g;w+=g;}r/=w;
   float cs=saturate(dot(vec3(0.,1.,0.),(vec4(normalize(vViewPosition),0.)*viewMatrix).xyz)),fr=.03+.97*pow(1.-cs,5.);fr*=mix(.55,1.,puddle)*wet*(1.-gG);
   outgoingLight=totalDiffuse+totalEmissiveRadiance+mix(totalSpecular*mix(.55,.8,puddle),vec3(0.),r.a)+r.rgb*min(fr*1.5,.85);}
  #include <opaque_fragment>`)
 };m.customProgramCacheKey=()=>'zem'+near+far+raised+street+line;return m
}
function sheet(outer,hole,uv,mat,y=0){const s=new T.Shape(outer.map(p=>new T.Vector2(p[0],-p[1])));for(const h of hole?(Array.isArray(hole[0][0])?hole:[hole]):[])s.holes.push(new T.Path(h.map(p=>new T.Vector2(p[0],-p[1]))));const g=new T.ShapeGeometry(s);g.rotateX(-Math.PI/2);const p=g.attributes.position,t=g.attributes.uv;for(let i=0;i<p.count;i++){const q=uv(p.getX(i),p.getZ(i));t.setXY(i,q[0],q[1])}const o=new T.Mesh(g,mat);o.position.y=y;o.receiveShadow=true;return o}
// ČÚZK vrátil výřez o 0,7 % širší, viz nova/tools/frame.py
const ASP=1.0072
const rect=([a,b,c,d])=>[[a,c],[b,c],[b,d],[a,d]]
export function buildField(scene,load,max){
 const tex=(u,a)=>{const t=load(u);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(a,max);return t},near=tex('/nova/t/near.webp',12),mid=tex('/nova/t/mid.webp',8),far=tex('/nova/t/far.webp',6)
 const n=sheet(rect(NEAR),null,(x,z)=>[(x-NEAR[0])/256,1-(z-NEAR[2])/256],ground(near,{near:true}))
 const midUV=(x,z)=>[(x-MID[0])/680,1-(z-MID[2])/750],farUV=(x,z)=>{const [e,s]=toMap(x,z);return[e/6000/ASP+.5,1-(s-FAR[1])/5400]}
 const box=(b,u)=>sheet(rect(b),null,(x,z)=>[(x-b[0])/(b[1]-b[0]),1-(z-b[2])/(b[3]-b[2])],ground(tex(u,8),{near:true}))
 const midM=ground(mid,{near:true}),farM=ground(far,{far:true}),corners=[[FAR[0],FAR[1]],[FAR[2],FAR[1]],[FAR[2],FAR[3]],[FAR[0],FAR[3]]].map(p=>toScene(...p))
 const rim=[];for(let i=0;i<48;i++)rim.push([Math.cos(i/48*Math.PI*2)*15000,Math.sin(i/48*Math.PI*2)*15000])
 const land=new T.MeshStandardMaterial({color:0x5a5f42,roughness:1})
 land.onBeforeCompile=s=>{Object.assign(s.uniforms,{tN:G.noise,season:G.season});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 at;').replace('#include <begin_vertex>','#include <begin_vertex>\nat=position.xz;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 at;uniform sampler2D tN;uniform float season;').replace('#include <color_fragment>','#include <color_fragment>\n{vec2 c=floor(at/vec2(420.,260.)+.6*texture2D(tN,at*.00007).r);float h=fract(sin(dot(c,vec2(12.98,78.2)))*4375.5);diffuseColor.rgb=mix(mix(vec3(.10,.14,.05),vec3(.24,.21,.11),h),vec3(.16,.13,.08),season*step(.35,h))*(.8+.5*texture2D(tN,at*.0009).g);}')};land.customProgramCacheKey=()=>'kraj'
 const plates=[n,sheet(rect(MID),[[[-40,-150],[216,-150],[216,46],[536,46],[536,160],[216,160],[216,106],[-40,106]],rect(PR)],midUV,midM),sheet(rect(PD),null,(x,z)=>[(x-PD[0])/320,1-(z-PD[2])/114],ground(tex('/nova/t/prstd.webp',12),{near:true})),sheet(rect(PR),null,(x,z)=>[(x-PR[0])/237,1-(z-PR[2])/140],ground(tex('/nova/t/prijezd.webp',10),{near:true,street:true})),box(ZAP,'/nova/t/zapad.webp'),box(SEV,'/nova/t/sever.webp'),sheet(corners,rect(OPS),farUV,farM),sheet(rim,corners,()=>[0,0],land)];scene.add(...plates)
 return{plates,deck:tex('/nova/t/most.webp',12),midM,farM,midUV,farUV}
}
export function buildMasts(scene){
 const k=new Kit(),heads=[];
 MASTS.forEach(([x,z],i)=>{const H=i===10?20:i===16?18:25
  k.box(M.concrete,x,.55,z,1.7,1.1,1.7);k.cyl(M.galv,x,1.1+(H-1)/2,z,.30,.13,H-1,14)
  k.box(M.galv,x,1.9,z+.33,.4,1,.3);k.cyl(M.galv,x,H-.1,z,.95,.95,.10,20,0,0,0,true);k.cyl(M.galv,x,H+.25,z,.07,.07,.9,8);for(let a=0;a<3;a++)k.box(M.galv,x,H-.1,z,1.9,.07,.07,a*Math.PI/3)
  const face=i<4?-1:1,aim=i<4?[[-1.1,.62],[-.45,.7],[.25,.7],[.95,.62],[2.4,.5],[-2.6,.5]]:[0,1,2,3,4,5].map(j=>[j*Math.PI/3,.6])
  for(const [a,t] of aim){const dx=Math.sin(a),dz=Math.cos(a)*(i<4?face:1),yaw=Math.atan2(dx,dz);k.box(M.dark,x+dx*1.05,H-.28,z+dz*1.05,.62,.5,.26,yaw,t);k.box(M.flood,x+dx*1.17,H-.36,z+dz*1.17,.5,.36,.05,yaw,t)}
  k.box(M.redLamp,x,H+.75,z,.16,.2,.16);heads.push(V(x,H-.2,z))})
 for(const [x,z] of POLES){k.box(M.concrete,x,.35,z,.8,.7,.8);k.cyl(M.galv,x,5,z,.11,.07,9.4,12);for(const e of [-1,1]){k.box(M.dark,x+e*.45,9.65,z,.55,.16,.34);k.box(M.lamp,x+e*.45,9.55,z,.42,.03,.26)}}
 k.build(scene);return heads
}
// drobnosti, které na fotkách leží na stálých místech: betonové zábrany, sloupky, hydranty, kužely
export function buildSmall(scene){
 const k=new Kit();for(let i=0;i<16;i++){const z=-57+i*2.05;k.profile(i%2?M.white:M.red,[[-.3,0],[.3,0],[.12,.8],[-.12,.8]],1.95,.02,-20.3,0,z,Math.PI/2)}
 for(let i=0;i<11;i++)k.profile(i%2?M.white:M.red,[[-.3,0],[.3,0],[.12,.8],[-.12,.8]],1.95,.02,4+i*2.05,0,44,0)
 for(const u of [13,59,103,133,205])for(const s of [-1,1]){k.cyl(M.yellow,u+s*1.1,.55,-25.3,.09,.09,1.1,12);k.cyl(M.black,u+s*1.1,.8,-25.3,.095,.095,.16,12)}
 for(const u of [18,64,109,155]){k.box(M.white,u,.8,-25.6,.9,1.5,.5);k.box(M.dark,u,.95,-25.87,.6,.8,.03);k.box(M.red,u+1.4,.45,-25.6,.4,.9,.35)}
 // tabule stání na fasádě: číslo a dokovací systém
 for(const [n,u] of [[20,28.5],[19,74],[18,119.6],[17,165.1]]){const c=document.createElement('canvas');c.width=256;c.height=128;const q=c.getContext('2d');q.fillStyle='#14161a';q.fillRect(0,0,256,128);q.fillStyle='#f6c51e';q.font='700 104px Helvetica,Arial,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText(n,128,70);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
  const mat=lit(0xffffff,1.2,.9);mat.map=t;const o=new T.Mesh(new T.PlaneGeometry(2.3,1.15).rotateY(Math.PI),mat);o.position.set(u+2.4,10.55,-12.32);scene.add(o);k.box(M.dark,u+2.4,10.55,-12.2,2.5,1.35,.2);k.box(M.dark,u,10.5,-12.35,1.1,1.5,.4);k.box(M.sign,u,10.62,-12.57,.75,.16,.03);k.box(M.sign,u,10.25,-12.57,.10,.42,.03)}
 k.build(scene)
}
// dráhová a pojezdová světla podle mapy
export function buildLights(scene,geo){
 const P=[],C=[],S=[];const put=(x,y,h,c,s)=>{const [u,w]=toScene(x,y);if(Math.abs(u-85)<140&&Math.abs(w+22)<128||u>200&&u<560&&w>-206&&w<158)return;P.push(u,h,w);C.push(...c);S.push(s)}
 const along=(p,step,off,f)=>{for(let i=2;i<p.length;i+=2){const ax=p[i-2],ay=p[i-1],dx=p[i]-ax,dy=p[i+1]-ay,L=Math.hypot(dx,dy)||1;for(let t=0;t<L;t+=step)f(ax+dx*t/L-dy/L*off,ay+dy*t/L+dx/L*off)}}
 for(const r of geo.runway)for(const o of [-23,23])along(r.p,60,o,(x,y)=>put(x,y,.4,[1,.93,.78],1.5));for(const r of geo.runway)along(r.p,30,0,(x,y)=>put(x,y,.1,[1,.95,.85],1.0))
 for(const t of geo.taxiway)along(t.p,24,0,(x,y)=>put(x,y,.1,[.12,1,.42],.7));// modrá postranní světla jen tam, kde má dráha okraj: ne na betonové ploše a ne uvnitř křižovatek
 const seg=[];for(const t of geo.taxiway)for(let i=2;i<t.p.length;i+=2)seg.push([t.p[i-2],t.p[i-1],t.p[i],t.p[i+1]])
 const inside=(x,y)=>{const [u,w]=toScene(x,y);if(u>-455&&u<540&&w>-420&&w<245)return true;for(const [a,b,c,d] of seg){const dx=c-a,dy=d-b,t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/((dx*dx+dy*dy)||1)));if(Math.hypot(x-a-dx*t,y-b-dy*t)<12.4)return true}return false}
 for(const t of geo.taxiway)for(const o of [-13,13])along(t.p,60,o,(x,y)=>{if(!inside(x,y))put(x,y,.4,[.12,.3,1],.8)})
 for(const r of geo.road_major)along(r.p,38,8,(x,y)=>put(x,y,9,[1,.62,.28],1.8));for(const r of geo.road_minor.slice(0,700))along(r.p,55,4,(x,y)=>put(x,y,7,[1,.70,.38],1.1))
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('size',new T.Float32BufferAttribute(S,1))
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,premultipliedAlpha:true,blending:T.AdditiveBlending,uniforms:{night:G.night,px:{value:900},haze:{value:.0002}},vertexShader:'attribute float size;attribute vec3 color;varying vec3 c;uniform float px,haze;void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;float s=size*.55*px/-p.z;gl_PointSize=clamp(s,1.6,26.);c=color*min(1.,max(s,.35)/1.6)*exp(-pow(haze*-p.z,2.));}',fragmentShader:'varying vec3 c;uniform float night;void main(){vec2 q=gl_PointCoord-.5;float d=max(0.,1.-length(q)*2.);gl_FragColor=vec4(c*night*(d*d*2.2+pow(d,8.)*5.),0.);}'})
 const o=new T.Points(g,m);o.frustumCulled=false;o.renderOrder=3;scene.add(o);return o
}
