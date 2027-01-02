import * as T from 'three'
import OBZOR from './data/obzor.json'
import {MRAK,MRAK_GLSL} from './mraky.js'
// obzor: 720 směrů × 4 pásma v jedné řádce, bajt = sinus výšky × 10000 + 128
const obzorTex=()=>{const n=OBZOR.pasma[0].length,d=new Uint8Array(n*4);for(let i=0;i<n;i++)for(let c=0;c<4;c++)d[i*4+c]=Math.max(0,Math.min(255,OBZOR.pasma[c][i]+128));const t=new T.DataTexture(d,n,1,T.RGBAFormat);t.wrapS=T.RepeatWrapping;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t}
// One sun and one film laboratory for the dioramas, grown out of the Bullitt chase.
// daylight() patches the shader chunks before anything compiles, film() turns the scene into a frame.
// Malá Ruzyně: převzato z MOVIERAMA. Rozdíl: slunce tu putuje, takže záře v oparu bere směr a barvu ze světla scény, ne z konstanty.
const f=v=>Number(v).toFixed(5)
const NOISE=`float hh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hh(i),hh(i+vec2(1.,0.)),u.x),mix(hh(i+vec2(0.,1.)),hh(i+1.),u.x),u.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}`
// ------------------------------------------------------------------ light
// sun: direction towards the sun. glow: how golden the haze gets in front of it.
export function daylight(sun,{glow=1,taps=12,search=6,tone=[1.25,.72,.26]}={}){
 const S=sun.clone().normalize(),C=T.ShaderChunk
 C.shadowmap_pars_fragment=C.shadowmap_pars_fragment.replace('float getShadow(','float plainShadow(')+`
#if NUM_SPOT_LIGHT_COORDS > 0 || NUM_DIR_LIGHT_SHADOWS > 0 || defined( USE_SHADOWMAP )
// The further the caster, the softer its edge. A thin pole far away needs more search taps or it gets missed. radius carries the size of the sun in the units of the map.
float getShadow(sampler2D m,vec2 size,float strength,float bias,float radius,vec4 at){
 vec3 c=at.xyz/at.w;c.z+=bias;
 if(c.x<0.||c.x>1.||c.y<0.||c.y>1.||c.z>1.)return 1.;
 if(radius<=0.){float q=0.,a=6.2831*fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))),r=-radius/size.x;for(int i=0;i<7;i++){float k=float(i)+.5,g=a+k*2.39996;q+=step(c.z,unpackRGBAToDepth(texture2D(m,c.xy+r*sqrt(k*.142857)*vec2(cos(g),sin(g)))));}return mix(1.,q*.142857,strength);}
 float n=6.2831*fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))),sum=0.,far=0.,hit=0.,r1=clamp(radius*.18,.002,.02);
 for(int i=0;i<${search};i++){float k=float(i)+.5,g=n+k*2.39996;float d=unpackRGBAToDepth(texture2D(m,c.xy+r1*sqrt(k/${f(search)})*vec2(cos(g),sin(g))));if(d<c.z){far+=c.z-d;hit+=1.;}}
 if(hit<.5)return 1.;if(hit>${f(search-.5)})return 1.-strength;
 float r=clamp(far/hit*radius,1.2/size.x,r1);
 for(int i=0;i<${taps};i++){float k=float(i)+.5,g=n+k*2.39996;sum+=step(c.z,unpackRGBAToDepth(texture2D(m,c.xy+r*sqrt(k/${f(taps)})*vec2(cos(g),sin(g)))));}
 return mix(1.,sum/${f(taps)},strength);
}
#endif
`
 C.lights_fragment_begin=C.lights_fragment_begin.replaceAll('directLight.visible && receiveShadow','directLight.visible && receiveShadow && dot( geometryNormal, directLight.direction ) > 0.')
 C.lights_fragment_begin=C.lights_fragment_begin.replaceAll('RE_Direct( directLight,','if(directLight.visible&&dot(geometryNormal,directLight.direction)>0.)RE_Direct( directLight,')
 C.fog_pars_vertex='#ifdef USE_FOG\nvarying float vFogDepth;varying vec3 vHaze;\n#endif'
 C.fog_vertex='#ifdef USE_FOG\nvFogDepth=-mvPosition.z;vHaze=mvPosition.xyz;\n#endif'
 C.fog_pars_fragment='#ifdef USE_FOG\nuniform vec3 fogColor;varying float vFogDepth;varying vec3 vHaze;\n#ifdef FOG_EXP2\nuniform float fogDensity;\n#else\nuniform float fogNear,fogFar;\n#endif\n#endif'
 C.fog_fragment=`#ifdef USE_FOG
 #ifdef FOG_EXP2
 float fD=abs(fogDensity);
 // přízemní mlha (záporná hustota z light.js): řídne s výškou, věž a ocasy letadel z ní vyčnívají. Počítá se celá cesta paprsku vrstvou.
 if(fogDensity<0.){float yc=max(cameraPosition.y,0.),yf=max(dot(viewMatrix[1].xyz,vHaze)+cameraPosition.y,0.),dy=yf-yc,e0=exp(-yc/14.),e1=exp(-yf/14.);fD*=.24+.76*clamp(abs(dy)<.5?e0:14.*(e0-e1)/dy,0.,1.);}
 float fogFactor=1.-exp(-fD*fD*vFogDepth*vFogDepth);
 #else
 float fogFactor=smoothstep(fogNear,fogFar,vFogDepth);
 #endif
 {float hs=0.;vec3 haze=fogColor;
 #if NUM_DIR_LIGHTS > 0 && ( defined( STANDARD ) || defined( LAMBERT ) )
 hs=max(dot(normalize(vHaze),directionalLights[0].direction),0.);haze+=directionalLights[0].color*${f(glow)}*(pow(hs,3.)*.045+pow(hs,14.)*.085);
 #endif
 fogFactor=clamp(fogFactor*(1.+.25*pow(hs,4.)),0.,1.);gl_FragColor.rgb=mix(gl_FragColor.rgb,haze,fogFactor);}
#endif`
 return S
}
// A directional light set up for those shadows: half is half the width of the lit patch in metres.
// Střed se posouvá po celých bodech stínové mapy, okraje stínů proto při posunu nepoblikávají.
const sx=new T.Vector3(),sy=new T.Vector3(),NAHORU=new T.Vector3(0,1,0)
export function shine(light,S,half,{size=2048,far=60,bias=-.0004,normal=.02,at=new T.Vector3(),soft=1}={}){
 sx.crossVectors(NAHORU,S).normalize();sy.crossVectors(S,sx).normalize();{const b=2*half/size,x=at.dot(sx),y=at.dot(sy);at=at.clone().addScaledVector(sx,Math.round(x/b)*b-x).addScaledVector(sy,Math.round(y/b)*b-y)}
 light.position.copy(S).multiplyScalar(far*.55).add(at);light.target.position.copy(at);light.castShadow=true
 light.shadow.mapSize.set(size,size);Object.assign(light.shadow.camera,{left:-half,right:half,top:half,bottom:-half,near:.1,far});light.shadow.camera.updateProjectionMatrix()
 light.shadow.bias=bias;light.shadow.normalBias=normal;light.shadow.radius=soft*.016*far/half
 return light
}
// What lacquer and chrome see: the same sky, a hot sun, a dark line of houses or trees on the horizon and the lit ground.
export function surroundings(renderer,S,{low,high,flare,ground,band=new T.Color(.10,.09,.08),height=.13,ragged=.5,sunPower=70,strips=0}){
 const dome=new T.Mesh(new T.SphereGeometry(40,64,48),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{low:{value:low},high:{value:high},flare:{value:flare},ground:{value:ground},band:{value:band},S:{value:S}},vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 d;uniform vec3 low,high,flare,ground,band,S;${NOISE}
  void main(){vec3 v=normalize(d);float y=v.y,s=max(dot(v,S),0.),a=atan(v.x,v.z);vec3 c=mix(low,high,1.-exp(-max(y,0.)*3.2))+flare*(pow(s,5.)*.45+pow(s,40.)*1.6);
  c+=low*.55*smoothstep(.50,.8,fbm(v.xz/(abs(y)+.14)*1.3+3.))*smoothstep(.04,.3,y);
  float top=${f(height)}*(1.-${f(ragged)}+${f(ragged)}*2.*vn(vec2(a*7.+20.,1.)));c=mix(band*(1.+1.4*max(0.,dot(normalize(vec3(-v.x,0.,-v.z)),S))),c,smoothstep(top-.012,top+.012,y));
  c=mix(ground*(.55+.45*smoothstep(-.9,-.05,y)),c,smoothstep(-.015,.0,y));
  ${strips?'c+=vec3(1.,.97,.9)*'+f(strips)+'*smoothstep(.10,.06,abs(y-.72))*smoothstep(.5,.4,abs(sin(a)));':''}
  gl_FragColor=vec4(c,1.);}`})),s=new T.Scene();s.add(dome)
 if(sunPower){const lamp=new T.Mesh(new T.SphereGeometry(1.5,16,12),new T.MeshBasicMaterial({color:new T.Color(flare.x,flare.y,flare.z).multiplyScalar(sunPower)}));lamp.position.copy(S).multiplyScalar(36);s.add(lamp)}
 const pm=surroundings.pm||(surroundings.pm=new T.PMREMGenerator(renderer)),rt=pm.fromScene(s,0,.1,100),out=rt.texture;/* jeden generátor na celou dobu: nový při každé změně světla nechával v paměti své pomocné tvary *//* uklidit i lampu slunce a celý cíl kreslení, jinak při každé změně světla zůstane v paměti geometrie a obrázek */s.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});out.dispose=()=>rt.dispose();return out
}
// ------------------------------------------------------------------ surfaces
// Plain painted materials get dirt, grain and a fine relief, laid out in world space so nothing repeats from box to box.
export function weathered(m,{scale=1,dirt=.35,relief=.5,rough=.18}={}){
 const old=m.onBeforeCompile,key=[scale,dirt,relief,rough].join()
 m.onBeforeCompile=(s,r)=>{
  old?.call(m,s,r)
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWear,vWearN;').replace('#include <fog_vertex>',`#include <fog_vertex>
 {vec4 w=vec4(transformed,1.);
 #ifdef USE_BATCHING
 w=batchingMatrix*w;
 #endif
 #ifdef USE_INSTANCING
 w=instanceMatrix*w;
 #endif
 vWear=(modelMatrix*w).xyz;vWearN=(vec4(transformedNormal,0.)*viewMatrix).xyz;}`)
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vWear,vWearN;${NOISE}
 vec2 wearAt(){vec3 a=abs(vWearN);return a.y>max(a.x,a.z)?vWear.xz:a.x>a.z?vWear.zy:vWear.xy;}float wearG=.5;`)
  .replace('#include <color_fragment>',`#include <color_fragment>
 {vec2 p=wearAt()*${f(scale)};float far=clamp(1.-length(fwidth(p))*5.,0.,1.);float a=fbm(p*1.1+3.),b=fbm(p*7.+17.);wearG=mix(.5,vn(p*46.),far);
 float streak=abs(vWearN.y)<.5?fbm(vec2(p.x*5.,p.y*.55)):.5;
 diffuseColor.rgb*=1.+${f(dirt)}*((a-.48)*1.15+(b-.48)*.55+(wearG-.5)*.35+(streak-.48)*.7);
 diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.72,.66,.58),${f(dirt)}*smoothstep(.55,.75,a)*.55);}`)
  .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+(wearG-.5)*${f(rough)},.04,1.);`)
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 {vec2 p=wearAt()*${f(scale)}*46.;float far=clamp(1.-length(fwidth(p))*.9,0.,1.);if(far>0.){float h=vn(p);vec2 g=vec2(vn(p+vec2(.35,0.))-h,vn(p+vec2(0.,.35))-h)*${f(relief)}*far*.55;
 vec3 a=abs(vWearN),t=a.y>max(a.x,a.z)?vec3(g.x,0.,g.y):a.x>a.z?vec3(0.,g.y,g.x):vec3(g,0.);normal=normalize(normal-(viewMatrix*vec4(t,0.)).xyz);}}`)
 }
 m.customProgramCacheKey=()=>'wear'+key+(old?String(old).length:'');return m
}
// ------------------------------------------------------------------ glow
// Záře: stejný výpočet jako UnrealBloomPass z three.js (pět rozostřených vrstev s týmiž váhami), ale nejjemnější vrstva běží ve čtvrtinovém rozlišení
// a výsledek přičte až závěrečný průchod. Přes celý obraz se tak kvůli ní nekreslí ani jednou navíc.
function zare(draw,pass,{strength,radius,threshold}){
 const typ={type:T.HalfFloatType,depthBuffer:false},V2=(...a)=>new T.Vector2(...a),DEL=[4,4,8,16,32],JADRO=[3,5,7,9,11]/* první vrstva má kulaté jádro, jinak je kolem bodového světla vidět čtverec */,rt=()=>new T.WebGLRenderTarget(1,1,typ),svetla=rt(),H=DEL.map(rt),S=DEL.map(rt),ven=rt()
 const vyber=pass(`varying vec2 uvv;uniform sampler2D t;uniform vec2 px;uniform float prah;
 vec3 b(vec2 o){vec3 c=texture2D(t,uvv+o*px).rgb;c=any(isnan(c))||any(isinf(c))?vec3(0.):min(c,vec3(48.));return c*smoothstep(prah,prah+.01,dot(c,vec3(.2126,.7152,.0722)));}
 void main(){gl_FragColor=vec4((b(vec2(-1.))+b(vec2(1.,-1.))+b(vec2(-1.,1.))+b(vec2(1.)))*.25,1.);}`,{t:{value:null},px:{value:V2()},prah:{value:threshold}})
 const jadra=new Map(),jadro=k=>{if(!jadra.has(k))jadra.set(k,pass(`varying vec2 uvv;uniform sampler2D t;uniform vec2 smer;
 void main(){float w=1.;vec3 s=texture2D(t,uvv).rgb;for(int i=1;i<${k};i++){float x=float(i),g=exp(-.5*x*x/${f(k===3?.9:k*k)});s+=(texture2D(t,uvv+smer*x).rgb+texture2D(t,uvv-smer*x).rgb)*g;w+=2.*g;}gl_FragColor=vec4(s/w,1.);}`,{t:{value:null},smer:{value:V2()}}));return jadra.get(k)}
 const slozit=pass(`varying vec2 uvv;uniform sampler2D a,b,c,d,e;uniform float sila;void main(){gl_FragColor=vec4(sila*(texture2D(a,uvv).rgb*${f(1+(.2-1)*radius)}+texture2D(b,uvv).rgb*${f(.8+(.4-.8)*radius)}+texture2D(c,uvv).rgb*${f(.6)}+texture2D(d,uvv).rgb*${f(.4+(.8-.4)*radius)}+texture2D(e,uvv).rgb*${f(.2+(1-.2)*radius)}),1.);}`,Object.fromEntries([...'abcde'].map((k,i)=>[k,{value:S[i].texture}]).concat([['sila',{value:strength}]])))
 JADRO.forEach(jadro);return{strength,latky:[vyber,slozit,...jadra.values()],texture:ven.texture,setSize(w,h){const q=d=>[Math.max(1,Math.round(w/d)),Math.max(1,Math.round(h/d))];svetla.setSize(...q(4));ven.setSize(...q(4));DEL.forEach((d,i)=>{H[i].setSize(...q(d));S[i].setSize(...q(d))});vyber.uniforms.px.value.set(1/w,1/h)},
  render(src){vyber.uniforms.t.value=src;draw(vyber,svetla);let t=svetla.texture;DEL.forEach((d,i)=>{const m=jadro(JADRO[i]);m.uniforms.t.value=t;m.uniforms.smer.value.set(1/H[i].width,0);draw(m,H[i]);m.uniforms.t.value=H[i].texture;m.uniforms.smer.value.set(0,1/H[i].height);draw(m,S[i]);t=S[i].texture});slozit.uniforms.sila.value=3*this.strength**2;/* three přičítalo záři ještě jednou násobenou její průhledností, součet vah je 3 */draw(slozit,ven)}}
}
// ------------------------------------------------------------------ laboratory
const VS='varying vec2 uvv;void main(){uvv=uv;gl_Position=vec4(position.xy,0.,1.);}'
const DEPTH=`uniform sampler2D tDepth;uniform mat4 unproject;uniform vec2 px;
float raw(vec2 u){return texture2D(tDepth,u).r;}
vec3 eye(vec2 u,float d){vec4 p=unproject*vec4(vec3(u,d)*2.-1.,1.);return p.xyz/p.w;}`
const KOUTY=`uniform sampler2D tAO;uniform float hasAO;uniform vec2 apx;
vec3 kouty(vec3 c,float d){if(hasAO<=0.||d>=.99999)return c;vec4 q=unproject*vec4(0.,0.,d*2.-1.,1.);float z=-q.z/q.w;if(z>140.)return c;
 vec2 p=uvv/apx-.5,i=floor(p),e=p-i;float a=0.,w=1e-5;for(int y=0;y<2;y++)for(int x=0;x<2;x++){vec2 o=vec2(x,y),t=texture2D(tAO,(i+o+.5)*apx).rg,b=mix(1.-e,e,o);float k=(b.x*b.y+.02)/(.02+abs(t.g-z)/z*18.);a+=t.r*k;w+=k;}
 float o=mix(1.,a/w,hasAO);o=mix(o,1.,smoothstep(55.,140.,z));float l=dot(c,vec3(.3,.6,.1));o=mix(o,1.,smoothstep(.7,2.6,l)*.75);return c*mix(vec3(o),vec3(1.),vec3(.06,.03,0.)*(1.-o));}`
const pass=(fragmentShader,uniforms,defines={})=>new T.ShaderMaterial({vertexShader:VS,fragmentShader,uniforms,defines,depthTest:false,depthWrite:false})
const V=(...a)=>new T.Vector3(...a),val=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,{value:v}]))
export function film(renderer,scene,camera,{sun=V(0,1,0),layers=null,wings=null,wingspan=1,tier=2,ao=1,reach=.075,near=.12,wide=1.4,bloom:[bs,br,bt]=[.28,.6,1.1],...look}={}){
 const S=sun.clone().normalize(),half={type:T.HalfFloatType,depthBuffer:false},quad=new T.Mesh(new T.PlaneGeometry(2,2)),flat=new T.OrthographicCamera(-1,1,1,-1,0,1)
 quad.frustumCulled=false;const stage=new T.Scene();stage.add(quad)
 let main,shadeMap,shadeBlur,mix,ray,spare,w=0,h=0,iris=1,samples=4
 const draw=(material,target)=>{quad.material=material;renderer.setRenderTarget(target);renderer.render(stage,flat)}
 const bloom=zare(draw,pass,{strength:bs,radius:br,threshold:bt}),unproject=new T.Matrix4(),world=new T.Matrix4(),px=new T.Vector2(),P=V()
 const U={unproject:{value:unproject},px:{value:px},tDepth:{value:null}}
 const shade=pass(`varying vec2 uvv;uniform mat4 projection;${DEPTH}
 void main(){
  vec2 o=uvv+px*.5;float d=raw(o);if(d>.99999){gl_FragColor=vec4(1.,1e4,0.,1.);return;}
  vec3 p=eye(o,d);float z=-p.z;
  vec3 a=eye(o+vec2(px.x,0.),raw(o+vec2(px.x,0.)))-p,b=p-eye(o-vec2(px.x,0.),raw(o-vec2(px.x,0.))),c=eye(o+vec2(0.,px.y),raw(o+vec2(0.,px.y)))-p,e=p-eye(o-vec2(0.,px.y),raw(o-vec2(0.,px.y)));
  vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(e.z)?c:e));
  float R=clamp(z*${f(reach)},${f(near)},${f(wide)}),sum=0.,k=6.2831*fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
  vec2 s=R*vec2(projection[0][0],projection[1][1])*.5/z;
  for(int i=0;i<13;i++){
   float q=(float(i)+.5)/13.,g=k+float(i)*2.39996;vec2 u=o+s*sqrt(q)*q*vec2(cos(g),sin(g));
   vec3 v=eye(u,raw(u))-p;float l=dot(v,v);sum+=max(0.,dot(v,n)/sqrt(l+1e-4)-.10-.002*z)*smoothstep(R*R*1.6,R*R*.15,l);
  }
  gl_FragColor=vec4(clamp(1.-1.75*sum/13.,0.,1.),z,0.,1.);
 }`,{...U,projection:{value:camera.projectionMatrix}})
 const blur=pass(`varying vec2 uvv;uniform sampler2D tAO;uniform vec2 apx;void main(){vec2 s=texture2D(tAO,uvv).rg;float a=0.,w=1e-4;for(int y=-1;y<=2;y++)for(int x=-1;x<=2;x++){vec2 t=texture2D(tAO,uvv+vec2(x,y)*apx).rg;float k=1./(.02+abs(t.g-s.g)/s.g*18.);a+=t.r*k;w+=k;}gl_FragColor=vec4(a/w,s.g,0.,1.);}`,val({tAO:null,apx:new T.Vector2()}))
 // The sky: painted layers if the diorama has them, otherwise air, sun and cloud worked out for every direction.
 const mkS=new T.Vector4();/* mraky pro oblohu: na nejnižším stupni jen nízká vrstva */const heaven=pass(`varying vec2 uvv;uniform sampler2D tSky,tFlock,tObzor;uniform float painted,flying,span,ridges,summit,dip,clouds,starry,time,plain,gain,disk;uniform vec3 low,high,flare,sunD,ground,hill,peak;uniform vec4 bl;uniform mat4 unproject,world;${NOISE}${MRAK_GLSL}
 vec3 heavens(){
  if(painted>.5){vec3 s=texture2D(tSky,uvv).rgb;vec4 b=texture2D(tFlock,uvv);s=mix(s,b.rgb,b.a);float l=max(s.r,max(s.g,s.b));return s*gain*(1.+2.6*smoothstep(.86,1.,l)*disk);}
  if(plain>.5)return low;
  vec4 e=unproject*vec4(uvv*2.-1.,1.,1.);vec3 v=normalize((world*vec4(normalize(e.xyz/e.w),0.)).xyz);
  float s=max(dot(v,sunD),0.);v=normalize(v+vec3(0.,dip,0.));float y=max(v.y,0.);vec3 c=mix(low,high,1.-exp(-y*3.6));
  c+=flare*(pow(s,5.)*.30+pow(s,34.)*.55+pow(s,420.)*3.2*disk);
  if(v.y>.003&&mk.x+mk.y+mk.z>.01){vec2 p=v.xz/(v.y+.07)+mp.xy,sl=normalize(sunD.xz+1e-4)*.55;float od=smoothstep(.003,.07,v.y),deka=max(mk.w,smoothstep(.62,.92,mk.x));
    vec3 sv=mix(low*1.12+flare*(.30+.9*pow(s,6.)),low*1.04,deka),st=mix(low*.82,low*mix(.84,.64,mk.w),deka);
    if(mk.z>.01){vec2 r=vec2(p.x*.8+p.y*.6,p.y*.8-p.x*.6);float f=texture2D(mt,r*vec2(.028,.15)+vec2(mp.z*.0004,0.)).b,w=texture2D(mt,r*vec2(.021,.034)+.37).b;c=mix(c,sv,smoothstep(.4,1.,f)*smoothstep(1.-mk.z,1.4-mk.z,w)*.72*od);}
    if(mk.y>.01){vec2 b=p*.19+vec2(mp.z*.0008,0.);b+=(texture2D(mt,p*.11+.3).rb-.5)*.05;float f=texture2D(mt,b).g*.8+texture2D(mt,b*3.1).r*.2,w=texture2D(mt,p*.034+.61).r,a=smoothstep(.36,.72,f+.25*smoothstep(.7,1.,mk.y))*smoothstep(1.-mk.y,1.25-mk.y,w);c=mix(c,mix(st,sv,.4+.6*smoothstep(.4,.95,f)),a*.88*od);}
    if(mk.x>.01){float n=mrN(p),m2=mrN(p+sl),dk=smoothstep(.7,.95,mk.x),l=mix(.86+(n-m2)*1.25-(n-1.+mk.x)*.75,.42+(n-.5)*.5+(n-m2)*.3,dk);c=mix(c,mix(st,sv,clamp(l,0.,1.)),mrA(n)*od);
     /* blesk: oblak se rozsvítí zevnitř, nejvíc ve směru výboje */if(bl.x>.001)c+=bl.x*vec3(.72,.80,1.)*(.26+2.6*pow(max(dot(normalize(v.xz+1e-4),bl.yz),0.),4.))*mrA(n)*od*(.45+.8*n);}}
   if(starry>0.){vec2 q=vec2(atan(v.x,v.z)*170.,asin(clamp(v.y,-1.,1.))*170.),i=floor(q);float k=hh(i);vec2 o=fract(q)-.5-.35*(vec2(hh(i+7.),hh(i+13.))-.5);c+=vec3(.9,.95,1.)*step(.985,k)*smoothstep(.16,.02,length(o))*starry*smoothstep(.04,.3,v.y)*(.4+1.4*fract(k*917.));}
  c=mix(ground,c,smoothstep(-.02,.004,v.y));
  if(ridges>0.&&v.y<-.02){vec2 a=normalize(v.xz);vec3 air=low+flare*(pow(s,4.)*.34);float lit=.62+.62*max(0.,dot(vec3(-a.x,0.,-a.y),sunD));c=mix(mix(hill*max(lit,.18)*(1.+flare*.9*max(lit-.7,0.)),air,.2),air,.55);}/* pod obzorem je vidět jen výplň hor, čtyři vrstvy šumu se tam nepočítají */
   else if(ridges>0.&&v.y<ridges*.19+summit*1.4+.01){vec2 a=normalize(v.xz);float across=dot(a,vec2(peak.z,-peak.x)),front=step(0.,dot(a,peak.xz)),tilt=dot(vec2(peak.z,-peak.x),sunD.xz);vec3 air=low+flare*(pow(s,4.)*.34);
   vec4 ob=texture2D(tObzor,vec2(atan(a.y,a.x)*.15915494+.5/720.,.5));
   for(int i=0;i<4;i++){float j=float(i),q=5.+j*2.6;vec2 p=a*q+j*11.3;
    // výška hřebene je skutečný obzor z Ruzyně (DMR 5G ČÚZK, nova/tools/obzor/obzor.py): čtyři pásma vzdálenosti, nejdál první
    float top=((i==0?ob.a:i==1?ob.b:i==2?ob.g:ob.r)*255.-128.)*1e-4*ridges*6.25,e=fwidth(v.y)*1.1;
    if(i==0){float u=across+.02*(vn(a*40.)-.5);top+=front*summit*(.80*exp(-abs(u)/.062)+.42*exp(-pow((u-.13)/.07,2.))+.36*exp(-pow((u+.15)/.09,2.)))*(.80+.42*(1.-abs(2.*fbm(a*31.)-1.)));}
    // Buttresses and gullies: relief read as height, the sunny side of each lit
    vec2 g=vec2(across*(17.+j*7.)+(top-v.y)*5.*sin(j*2.+across*9.),v.y*(30.+j*6.)+j*3.7);
    float face=(fbm(g*1.7+vec2(.16*sign(tilt),.07))-fbm(g*1.7))*3.4*min(1.,max(top,0.)*40.)/* nízké vzdálené kopce jsou hladké, žlaby patří až horám */,k=smoothstep(-e,e,top-v.y);
    float lit=.62+.62*max(0.,dot(vec3(-a.x,0.,-a.y),sunD))+face;
    vec3 r=mix(hill*max(lit,.18)*(1.+flare*.9*max(lit-.7,0.)),air,.88-.13*j/* opar podle skutečné vzdálenosti pásma: 45 až 90 km skoro splývá s nebem, 3 až 8 km je zřetelné */);r=mix(r,air,.55*smoothstep(top*.7,-.015,v.y));c=mix(c,r,k);}
  }
  if(flying>0.){float y=(uvv.y-1.+span)/span;if(y>0.){vec4 b=texture2D(tFlock,vec2(uvv.x,y));c=mix(c,b.rgb*gain,b.a*flying);}}
  return c;
 }
 void main(){gl_FragColor=vec4(heavens(),1.);}`,{unproject:{value:unproject},...val({tSky:null,tFlock:null,tObzor:obzorTex(),painted:layers?1:0,flying:wings?1:0,span:wingspan,ridges:0,summit:0,dip:0,hill:V(.12,.15,.13),peak:V(0,0,-1),clouds:.5,mt:MRAK.tex,mk:mkS,mp:MRAK.mp,bl:MRAK.bl,starry:0,time:0,plain:0,gain:1,disk:1,low:V(.80,.78,.70),high:V(.16,.34,.62),flare:V(1,.72,.40),sunD:S,ground:V(.3,.28,.25),world})})
 // obloha jako poslední neprůhledný díl scény na zadní rovině: počítá se jen v bodech, které nic nezakrylo
 const nebe=new T.Mesh(quad.geometry,new T.ShaderMaterial({vertexShader:'varying vec2 uvv;void main(){uvv=uv;gl_Position=vec4(position.xy,1.,1.);}',fragmentShader:heaven.fragmentShader,uniforms:heaven.uniforms,depthWrite:false,depthFunc:T.LessEqualDepth,fog:false}));nebe.frustumCulled=false;nebe.renderOrder=1e5;nebe.visible=false;nebe.raycast=()=>{};nebe.name='obloha';nebe.userData.stale=1;scene.add(nebe)
 // jen pro foto mód: obraz se stíněním v koutech, než se rozostří podle hloubky
 const develop=pass(`varying vec2 uvv;uniform sampler2D tColor;${DEPTH}${KOUTY}
 void main(){vec4 c=texture2D(tColor,uvv);c=any(isnan(c))||any(isinf(c))?vec4(0.,0.,0.,1.):min(c,vec4(48.));gl_FragColor=vec4(kouty(c.rgb,raw(uvv)),1.);}`,{...U,...val({tColor:null,tAO:null,hasAO:ao,apx:new T.Vector2()})})
 const shafts=pass(`varying vec2 uvv;uniform sampler2D tColor,tDepth;uniform vec2 centre;uniform vec3 tint;uniform float power,aspect;
 void main(){vec2 v=(centre-uvv)*.045;vec2 u=uvv+v*fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));float s=0.,k=1.;
  for(int i=0;i<20;i++){vec2 q=(u-centre)*vec2(aspect,1.);s+=step(.99999,texture2D(tDepth,u).r)*exp(-dot(q,q)*6.)*k;k*=.94;u+=v;}
  gl_FragColor=vec4(tint*s*power/20.,1.);}`,val({tColor:null,tDepth:null,centre:new T.Vector2(),tint:V(1,.72,.42),power:0,aspect:1}))
 // foto mód: rozostření podle hloubky scény. coc = podíl výšky obrazu, foc = vzdálenost ostření v metrech
 const depthOfField=pass(`varying vec2 uvv;uniform sampler2D tColor;uniform float coc,foc,aspect,pocet;${DEPTH}
 float kruh(float z){return clamp(coc*(z-foc)/z,-coc*1.6,coc);}
 float hloubka(vec2 u){float d=raw(u);return d>.99999?1e5:-eye(u,d).z;}
 void main(){float z=hloubka(uvv),c0=kruh(z),R=coc*1.6,j=6.2831*fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);vec3 s=texture2D(tColor,uvv).rgb;float k=1.;
  for(int i=0;i<128;i++){if(float(i)>=pocet)break;float r=sqrt((float(i)+.5)/pocet)*R,a=j+float(i)*2.39996;vec2 u=uvv+r*vec2(cos(a)/aspect,sin(a));if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)continue;
   float q=hloubka(u),c=abs(kruh(q));if(q>z*1.02)c=min(c,abs(c0));float w=smoothstep(r-px.y*1.5,r+px.y*.5,c);s+=min(texture2D(tColor,u).rgb,vec3(14.))*w;k+=w;}
  gl_FragColor=vec4(s/k,1.);}`,{...U,...val({tColor:null,coc:0,foc:40,aspect:1,pocet:28})})
 const print=pass(`varying vec2 uvv;uniform sampler2D tColor,tRay,tGlow,tDepth;uniform mat4 unproject;${KOUTY}
 // záře je ve čtvrtinovém rozlišení: hladké zvětšení čtyřmi vzorky místo kosočtverců a čtverců
 vec3 zar(vec2 u){vec2 s=vec2(textureSize(tGlow,0)),p=u*s-.5,i=floor(p),e=p-i,a=e*e,b=a*e;vec2 w0=(1.-3.*e+3.*a-b)/6.,w1=(4.-6.*a+3.*b)/6.,w3=b/6.,w2=1.-w0-w1-w3,g0=w0+w1,g1=w2+w3,h0=(i-.5+w1/g0)/s,h1=(i+1.5+w3/g1)/s;return g0.y*(g0.x*texture2D(tGlow,vec2(h0.x,h0.y)).rgb+g1.x*texture2D(tGlow,vec2(h1.x,h0.y)).rgb)+g1.y*(g0.x*texture2D(tGlow,vec2(h0.x,h1.y)).rgb+g1.x*texture2D(tGlow,vec2(h1.x,h1.y)).rgb);}
 uniform float time,grain,aspect,exposure,contrast,saturation,vignette,lift,ink,fringe,mono,kino;uniform vec3 warm,cool;
 float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 void main(){
  vec2 c=uvv-.5;float r=dot(c*vec2(aspect,1.),c*vec2(aspect,1.))/max(1.,aspect*aspect*.25+.25);vec2 o=c*fringe*r;
  vec3 x=vec3(texture2D(tColor,uvv+o).r,texture2D(tColor,uvv).g,texture2D(tColor,uvv-o).b);x=any(isnan(x))||any(isinf(x))?vec3(0.):min(x,vec3(48.));if(hasAO>0.)x=kouty(x,texture2D(tDepth,uvv).r);x+=zar(uvv)+texture2D(tRay,uvv).rgb;
  x*=exposure*(1.-vignette*smoothstep(.10,1.05,r));
  x=mat3(.88,.045,.028,.095,.91,.09,.025,.045,.882)*x;x=clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);
  float l=dot(x,vec3(.299,.587,.114));x=mix(vec3(l),x,saturation*mix(1.,1.14,smoothstep(.02,.35,l)));
  x.b=mix(x.b,max(x.r,x.g),ink*clamp((x.b-max(x.r,x.g))*12.,0.,1.)*(1.-smoothstep(.05,.42,l)));
  x+=warm*smoothstep(.4,1.,l)+cool*(1.-smoothstep(0.,.40,l));
  if(mono>0.){float g=dot(x,vec3(.40,.50,.10));x=mix(x,vec3(g*1.06),mono);}
  if(kino>0.)x=mix(x,x*vec3(1.05,1.,.90)+vec3(-.004,.004,.012)*(1.-l),kino);
  x=pow(clamp(x,0.,1.),vec3(1./2.2));x=mix(x,x*x*(3.-2.*x),contrast+mono*.28);if(kino>0.)x=mix(x,x*.91+.045,kino);x=x*(1.-lift)+lift;
  x+=(h(uvv*vec2(1733.,977.)+fract(time*13.7))-.5)*grain*(1.-l*.55);
  gl_FragColor=vec4(clamp(x,0.,1.),1.);
 }`,{unproject:{value:unproject},...val({tColor:null,tRay:null,tGlow:null,tDepth:null,tAO:null,hasAO:0,apx:new T.Vector2(),time:0,grain:.035,aspect:1,exposure:.8,contrast:.2,saturation:1.02,vignette:.38,lift:0,ink:0,fringe:.0018,mono:0,kino:0,warm:V(.018,.004,-.020),cool:V(.001,.002,.003)})})
 const air=heaven.uniforms,dev=develop.uniforms,lab=print.uniforms;let base=.8,rays=.30
 const set=o=>{for(const k in o){const u=lab[k]||air[k];if(k==='exposure')base=o[k];else if(k==='rays')rays=o[k];else if(k==='tint')shafts.uniforms.tint.value.copy(o[k]);else if(u)u.value?.copy&&o[k].isVector3?u.value.copy(o[k]):u.value=o[k]}}
 set(look)
 const dark=new T.DataTexture(new Uint8Array(4),1,1);dark.needsUpdate=true
 const sheets=(layers||(wings?[null,wings]:[])).map(c=>{if(!c)return null;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=false;t.minFilter=T.LinearFilter;return t});air.tSky.value=sheets[0]||dark;air.tFlock.value=sheets[1]||dark

 const free=()=>{for(const t of [main,shadeMap,shadeBlur,mix,ray,spare])if(t){t.depthTexture?.dispose();t.dispose()}main=spare=mix=null}
 function fit(W,H){
  free();w=W;h=H;main=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples});main.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType)
  const a=[Math.ceil(w/2),Math.ceil(h/2)];shadeMap=new T.WebGLRenderTarget(...a,{...half,format:T.RGFormat,minFilter:T.NearestFilter,magFilter:T.NearestFilter});shadeBlur=shadeMap.clone();ray=new T.WebGLRenderTarget(Math.ceil(w/4),Math.ceil(h/4),half)
  px.set(1/w,1/h);for(const u of[dev,lab,blur.uniforms])u.apx.value.set(1/a[0],1/a[1]);bloom.setSize(w,h)
 }
 const size=new T.Vector2(),facing=V(),clear=new T.Color()
 const foto={coc:0,foc:40,pocet:28,ev:0,set mono(v){lab.mono.value=v},set kino(v){lab.kino.value=v}}
 // Kvalita podle toho, co telefon zvládne: nejdřív ubere stínění v koutech, pak vyhlazení hran, nakonec jemnost obrazu. Když má dlouho rezervu, zkusí stupeň přidat.
 // Medián, ne průměr: jedno zakuckání při načítání nesmí kvalitu shodit. Když ubírání nepomáhá (úsporný režim drží 30 snímků sám od sebe), vrátí se zpět.
 const STUPNE=[[2,1],[1,1],[0,1],[0,.85],[0,.72]];let stupen=STUPNE.findIndex(q=>q[0]===tier),okno=[],last=0,zamek=false,klidDo=0,uloz=0,dobre=0,cekej=10,pokus=0,min_=0,marne=0,pauza=6e4
 const jdi=(n,t)=>{stupen=n;const[a,b]=STUPNE[n],m=api.meritko;tier=a;samples=a?4:2;api.meritko=b;w=0;klidDo=t+900;okno=[];if(m!==b)api.velikost?.();clearTimeout(uloz);uloz=setTimeout(()=>{try{zamek||localStorage.setItem('kvalita',n+','+Date.now())}catch{}},12000)}
 // minule zjištěný stupeň platí týden, ať se každé otevření znovu neprokousává od nejvyššího; když má telefon rezervu, sám přidá
 try{const[n,t]=(localStorage.getItem('kvalita')||'').split(',').map(Number);if(n>0&&n<STUPNE.length&&Date.now()-t<6048e5){stupen=n;[tier]=STUPNE[n];samples=tier?4:2}}catch{}
 function watch(now){const d=now-last;last=now;if(zamek||!api.hlidej||d>250||d<=0||now<klidDo){if(d>250)okno=[];return}okno.push(d);if(okno.length<60)return;const m=[...okno].sort((a,b)=>a-b)[30];okno=[]
  if(m>21.5){dobre=0;if(pokus){/* přidání se nepovedlo */pokus=0;cekej=Math.min(cekej*3,600);return jdi(Math.min(stupen+1,STUPNE.length-1),now)}
   if(min_&&m>min_*.93)marne++;else marne=0;if(marne>1){marne=0;min_=0;const t=now+pauza;pauza=Math.min(pauza*3,18e5);jdi(Math.max(0,stupen-2),now);klidDo=t;return}if(stupen<STUPNE.length-1){min_=m;jdi(stupen+1,now)}return}
  min_=0;marne=0;if(pokus&&(pokus+=m*.06)>6)pokus=0;if(m<17.8&&stupen>0&&!pokus){dobre+=m*.06;if(dobre>cekej){dobre=0;pokus=.001;jdi(stupen-1,now)}}else dobre=0}
 let zbyva=[];const vyber=l=>({traverse:f=>l.forEach(f),traverseVisible(){}})
 const api={
  pred:null,meritko:STUPNE[stupen][1],velikost:null,hlidej:false,set,air,lab,bloom,foto,sun:S,get tier(){return tier},get vzorky(){return samples},
  // jen pro měření: pevná kvalita bez samočinného ubírání
  pevne(t,s=t>0?4:2,m=1){zamek=t!=null;okno=[];if(zamek){tier=t;samples=s;w=0;if(api.meritko!==m){api.meritko=m;api.velikost?.()}}else jdi(stupen,performance.now())},get stupen(){return stupen},
  // programy pro grafiku se začnou překládat všechny najednou a na pozadí; při prvním kreslení by se na každý čekalo zvlášť
  priprav(){renderer.getDrawingBufferSize(size);fit(size.x,size.y);const st=new T.Scene();for(const m of[shade,blur,shafts,print,...bloom.latky])st.add(new T.Mesh(quad.geometry,m));
   // napřed jen to, co stojí do 330 m od prstu C; hotel, parkovací dům nebo Aviatická počkají, až bude první obraz venku (dopriprav)
   const u=[],ost=[],q=new T.Vector3();scene.updateMatrixWorld();scene.traverse(o=>{if(!o.material)return;const g=o.geometry;if(!g||o.isSprite||o.isSkinnedMesh||o.isInstancedMesh||o.frustumCulled===false)return u.push(o);if(!g.boundingSphere)g.computeBoundingSphere();const b=g.boundingSphere;q.copy(b.center).applyMatrix4(o.matrixWorld);(Math.hypot(q.x-100,q.z+90)-b.radius*o.matrixWorld.getMaxScaleOnAxis()>330?ost:u).push(o)})
   const M=new Set(u.map(o=>o.material));zbyva=ost.filter(o=>!M.has(o.material)&&M.add(o.material));renderer.setRenderTarget(main);const a=[renderer.compileAsync(vyber(u),camera,scene),renderer.compileAsync(st,flat)];renderer.setRenderTarget(null);return Promise.all(a)},
  // zbytek po pěti, ať to na obraze není znát
  dopriprav(){if(!zbyva.length)return;const t=renderer.getRenderTarget();renderer.setRenderTarget(main);renderer.compile(vyber(zbyva.splice(0,5)),camera,scene);renderer.setRenderTarget(t);setTimeout(()=>api.dopriprav(),250)},
  repaint(k){if(k===undefined)for(const t of sheets)if(t)t.needsUpdate=true;else if(sheets[k])sheets[k].needsUpdate=true},
  render({still=false,light=1}={}){
   if(!still)watch(performance.now())
   renderer.getDrawingBufferSize(size);if(size.x!==w||size.y!==h||!main)fit(size.x,size.y)
   camera.updateMatrixWorld();api.pred?.(camera,h)
   P.copy(S).multiplyScalar(500).add(camera.position);const front=facing.copy(S).dot(camera.getWorldDirection(V()));P.project(camera)
   const x=P.x*.5+.5,y=P.y*.5+.5,off=Math.max(0,Math.abs(x-.5)-.5,Math.abs(y-.5)-.5),power=front>0&&!air.plain.value?Math.max(0,1-off*1.7)*light:0
   const paprsky=power>0&&tier>0,bg=scene.background,alpha=renderer.getClearAlpha();renderer.getClearColor(clear)
   unproject.copy(camera.projectionMatrixInverse);world.copy(camera.matrixWorld);air.time.value+=still?0:.016;MRAK.mp.set(camera.position.x/MRAK.H,camera.position.z/MRAK.H,air.time.value*.37,0);mkS.copy(MRAK.mk);if(!tier)mkS.y=mkS.z=0
   air.plain.value=bg&&bg.isColor?1:0;if(air.plain.value){air.low.value.set(bg.r,bg.g,bg.b);scene.background=null}
   const shading=tier>1&&ao>0,hloubka=shading||foto.coc>0||paprsky;main.resolveDepthBuffer=hloubka;renderer.setClearColor(0,0);renderer.setRenderTarget(main);renderer.clear();nebe.visible=true;const auto=renderer.autoClear;renderer.autoClear=false;renderer.render(scene,camera);renderer.autoClear=auto;nebe.visible=false;renderer.setClearColor(clear,alpha);scene.background=bg
   shade.uniforms.tDepth.value=dev.tDepth.value=shafts.uniforms.tDepth.value=main.depthTexture
   if(shading){draw(shade,shadeMap);blur.uniforms.tAO.value=shadeMap.texture;draw(blur,shadeBlur)}
   dev.tAO.value=lab.tAO.value=shadeBlur.texture;dev.hasAO.value=shading?ao:0;lab.hasAO.value=shading&&!(foto.coc>0)?ao:0;lab.tDepth.value=main.depthTexture
   let out=main;if(foto.coc>0){mix=mix||new T.WebGLRenderTarget(w,h,half);spare=spare||new T.WebGLRenderTarget(w,h,half);dev.tColor.value=main.texture;draw(develop,mix);const u=depthOfField.uniforms;u.tDepth.value=main.depthTexture;u.tColor.value=mix.texture;u.coc.value=foto.coc;u.foc.value=foto.foc;u.pocet.value=foto.pocet;u.aspect.value=w/h;draw(depthOfField,spare);out=spare}else if(spare){spare.dispose();mix.dispose();spare=mix=null}
   if(power>0&&tier){const u=shafts.uniforms;u.centre.value.set(x,y);u.power.value=power*rays;u.aspect.value=w/h;draw(shafts,ray)}
   bloom.render(out.texture)
   lab.tColor.value=out.texture;lab.tGlow.value=bloom.texture;lab.tRay.value=power>0&&tier?ray.texture:dark;if(!still)lab.time.value=(lab.time.value+.0167)%100;lab.aspect.value=w/h
   iris=1-.18*power;lab.exposure.value=base*iris*2**foto.ev
   draw(print,null)
  }
 };return api
}
