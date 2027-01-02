import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js'
import {vrtulnik} from './vrtulnik.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {V,G,clamp,lit,Kit,MAT as M,PRO_STIN} from './kit.js'
import {PL3,LIV,ACM,LALIAS} from './livery.js'
import {hrdina,umi,podoba} from './letadlo.js'
import {NATERY} from './natery.js'
import {chovani} from './chovani.js'
// Modely FlightGear / FR24 (GPL v2) z public/m3. Nos míří do −z, kola stojí na y = 0.
const SKINS=new Set('a319-AFR a319-AUA a319-DLH a319-EZY a319-TAP a320-AEE a320-AFR a320-AUA a320-BAW a320-CSA a320-DLH a320-EIN a320-EZY a320-FIN a320-IBE a320-SWR a320-VLG a320-WZZ a321-AEE a321-WZZ b738-EXS b738-KLM b738-RYR b738-THY b738-TRA b773-QTR b773-THY b773-UAE cs100-SWR-eng cs100-SWR cs300-BTI-eng cs300-BTI cs300-SWR-eng cs300-SWR'.split(' ')),dr=new DRACOLoader().setDecoderPath('/vendor/jsm/libs/draco/'),GL=new GLTFLoader().setDRACOLoader(dr),TX=new T.TextureLoader(),TPL={},MATS=new Map()
// přední levé dveře: vzdálenost od nosu a výška prahu
export const DOOR={a319:[5.0,3.4],a320:[5.0,3.4],a321:[5.0,3.4],b737:[4.4,2.7],b738:[4.4,2.7],b739:[4.4,2.7],cs100:[4.9,3.1],cs300:[4.9,3.1],e170:[5.4,2.55],e175:[5.4,2.55],e17l:[5.4,2.55],e190:[5.4,2.6],e195:[5.4,2.6],e290:[5.4,2.85],e295:[5.4,2.7],b788:[6.5,4.4],b789:[6.5,4.4],b78x:[6.5,4.4],a332:[5.75,4.6],a333:[5.75,4.6],a359:[6.9,4.95],a35k:[6.9,4.95],a380:[6.7,5.1],b772:[6.45,4.9],b773:[6.45,4.9]}
export const known=t=>!!ACM[t],codeOf=t=>ACM[t]?.[0]||null
// Modely jsou z letu, podvozek nemají. Přibližné rozměry typů: zdvih nad zem, příďové kolo od nosu, rozvor, půl rozchodu, poloměry kol, páry kol na noze
const LEGS={a319:[.60,5.1,11.0,3.8,.38,.58,1],a320:[.60,5.1,12.6,3.8,.38,.58,1],a321:[.58,5.1,16.9,3.8,.38,.60,1],b737:[.55,4,12.6,2.86,.34,.56,1],b738:[.55,4,15.6,2.86,.34,.56,1],b739:[.55,4,17.2,2.86,.34,.56,1],cs100:[.58,3.6,13,3.35,.34,.53,1],cs300:[.58,3.6,15.1,3.35,.34,.53,1],e170:[.55,4.13,10.6,2.6,.34,.43,1],e175:[.55,4.13,11.4,2.6,.34,.43,1],e17l:[.55,4.13,11.4,2.6,.34,.43,1],e190:[.55,4.13,13.83,2.97,.34,.45,1],e195:[.55,4.13,14.64,2.97,.34,.45,1],e290:[.55,4.55,12.77,3.37,.34,.45,1],e295:[.55,4.55,15.71,3.37,.34,.45,1],
 crj900:[1.05,3.4,17.2,2.05,.26,.45,1],b788:[.75,5.8,22.8,4.9,.5,.68,2],b789:[.75,5.8,25.8,4.9,.5,.68,2],b78x:[.75,5.8,28.9,4.9,.5,.68,2],b772:[.95,5.9,25.9,5.5,.53,.67,3],b773:[.95,5.9,31.2,5.5,.53,.67,3],a332:[.75,6.7,22.2,5.35,.52,.69,2],a333:[.75,6.7,25.4,5.35,.52,.69,2],a359:[.80,5,28.7,5.3,.52,.70,2],a35k:[.80,5,32.5,5.35,.52,.70,3],a380:[1.1,5,29.7,6.2,.6,.70,3],citation:[.72,1.5,5.4,2.4,.2,.28,1]}
const GEAR={};function legs(code,t,dil=0){const kl=code+dil;if(GEAR[kl])return GEAR[kl].clone();const [up,n,base,tr,rn,rm,pairs]=LEGS[code],k=new Kit(),g=new T.Group(),zn=-t.L/2+n,zm=zn+base,D=t.FT-t.FB,belly=up+t.FB
 const tyre=(x,z,r,w)=>{k.cyl(M.rubber,x,r,z,r,r,w*.72,26,0,0,Math.PI/2);k.cyl(M.rubber,x,r,z,r*.93,r*.93,w,26,0,0,Math.PI/2);k.cyl(M.alu,x,r,z,r*.5,r*.5,w+.02,18,0,0,Math.PI/2);k.cyl(M.dark,x,r,z,r*.18,r*.18,w+.05,10,0,0,Math.PI/2)}
 // příď: teleskop, dvě kola, dvířka, pojížděcí světlomet. dil: 0 celé, 1 jen příď, 2 levá noha, 3 pravá
 if(dil<2){for(const s of [-1,1]){tyre(s*rn*.62,zn,rn,rn*.52);k.box(M.white,s*.42,belly-.08,zn-.55,.03,.42,1.25,0,0,s*.12)}k.cyl(M.steel,0,rn,zn,.05,.05,rn*1.3,12,0,0,Math.PI/2);k.cyl(M.alu,0,(rn+belly)/2+.1,zn,.07,.07,belly-rn+.3,14);k.cyl(M.white,0,belly*.72+.22,zn,.11,.11,belly*.75,14);k.bar(M.steel,V(0,rn+.45,zn),V(0,belly+.2,zn-1.15),.07);k.box(M.steel,0,rn+.3,zn+.16,.08,.34,.1,0,.5)
 for(const s of [-1,1]){k.cyl(M.alu,s*.2,rn+.75,zn-.12,.1,.1,.1,14,0,Math.PI/2)}}
 // hlavní nohy pod křídlem
 for(const s of dil===1?[]:dil===2?[-1]:dil===3?[1]:[-1,1]){const x=s*tr,top=belly+D*.34;for(let i=0;i<pairs;i++){const z=zm+(i-(pairs-1)/2)*rm*2.35;for(const q of [-1,1])tyre(x+q*rm*.72,z,rm,rm*.72);k.cyl(M.steel,x,rm,z,.08,.08,rm*1.6,12,0,0,Math.PI/2)}if(pairs>1)k.box(M.steel,x,rm,zm,.22,.24,rm*2.35*(pairs-1)+.4)
  k.bar(M.white,V(x,rm,zm),V(x-s*.12,top,zm-.1),.24);k.bar(M.alu,V(x,rm+.05,zm),V(x-s*.05,rm+(top-rm)*.5,zm-.05),.17);k.bar(M.steel,V(x,rm+.75,zm),V(x-s*tr*.52,top-.12,zm),.1);k.box(M.steel,x,rm+.35,zm+.2,.1,.5,.12,0,.35);k.box(M.white,x+s*.32,(rm+top)/2+.28,zm-.02,.05,(top-rm)*.72,1.05,0,0,-s*.05)}
 k.build(g);return(GEAR[kl]=g).clone()}
// podvozek ostatních typů se zatahuje jako celek: příďová noha dopředu, hlavní k trupu; po cestě ho tvoří tři díly, vysunutý je jeden
function podvozek(code,t){const [up,n,base,tr]=LEGS[code],belly=up+t.FB,D=t.FT-t.FB,zn=-t.L/2+n,g=new T.Group(),cely=legs(code,t),d=[[1,V(0,belly+.25,zn)],[2,V(-tr,belly+D*.30,zn+base)],[3,V(tr,belly+D*.30,zn+base)]].map(([i,c])=>{const q=new T.Group(),m=legs(code,t,i);m.position.copy(c).negate();q.position.copy(c);q.add(m);q.visible=false;q.traverse(o=>{if(o.isMesh)o.castShadow=true});g.add(q);return q});g.add(cely)
 g.userData.g=1;g.nastav=x=>{if(x===g.userData.g)return;g.userData.g=x;cely.visible=x>=1;const a=1-clamp((x-.12)/.76),q=a*a*(3-2*a);d.forEach((o,i)=>{o.visible=x>0&&x<1;const k=x<.16?x/.16:1;o.scale.setScalar(Math.max(.001,k));if(i)o.rotation.z=(i===1?1:-1)*q*1.42;else o.rotation.x=q*1.55})};return g}
// osa motoru a větráku, změřeno na modelech: x, y, poloměr, poloha větráku
const MOT={cs300:[5.54,1.2,1.08,-6.75],b788:[9.72,1.91,1.52,-9.45],b789:[9.72,1.91,1.52,-9.95],a332:[9.41,1.58,1.3,-8.5],a333:[9.41,1.58,1.3,-8.1]}
const VIR=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d');q.fillStyle='#14161a';q.fillRect(0,0,256,256);q.translate(128,128);for(let i=0;i<64;i++){q.rotate(Math.PI/32);const a=.10+.10*Math.sin(i*2.4)*Math.sin(i*.7);q.fillStyle=`rgba(190,200,214,${Math.max(0,a).toFixed(3)})`;q.beginPath();q.moveTo(0,0);q.arc(0,0,128,0,.13);q.fill()}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})(),VIRM=new T.MeshStandardMaterial({map:VIR,roughness:.55,metalness:.4})
function vetraky(code,parent){const m=MOT[code];if(!m)return[];return[-1,1].map(s=>{const o=new T.Mesh(new T.RingGeometry(m[2]*.2,m[2],40).rotateY(Math.PI),VIRM);o.position.set(s*m[0],m[1],m[3]);o.visible=false;o.raycast=()=>{};parent.add(o);return o})}

function norm(raw){
 const v=V();raw.updateMatrixWorld(true);const box=new T.Box3().setFromObject(raw),sz=box.getSize(V()),c=box.getCenter(V()),dims=[sz.x,sz.y,sz.z],up=dims.indexOf(Math.min(...dims)),piv=new T.Group();piv.add(raw);raw.position.set(-c.x,-box.min.y,-c.z);const rot=new T.Group();rot.add(piv);if(up===2)piv.rotation.x=-Math.PI/2;else if(up===0)piv.rotation.z=Math.PI/2;rot.updateMatrixWorld(true)
 const each=(st,fn)=>rot.traverse(n=>{if(n.isMesh){const p=n.geometry.attributes.position;for(let i=0;i<p.count;i+=st){v.fromBufferAttribute(p,i).applyMatrix4(n.matrixWorld);fn(v.x,v.y,v.z)}}})
 let hm=-1e9;each(3,(x,y)=>{if(y>hm)hm=y});let fx=0,fz=0,fn=0;each(3,(x,y,z)=>{if(y>hm*.78){fx+=x;fz+=z;fn++}});fx/=fn;fz/=fn
 if(Math.abs(fx)>Math.abs(fz))rot.rotation.y=fx>0?Math.PI/2:-Math.PI/2;else rot.rotation.y=fz>0?0:Math.PI;rot.updateMatrixWorld(true)
 const X=[],Y=[],Z=[];each(1,(x,y,z)=>{X.push(x);Y.push(y);Z.push(z)});const pct=(a,p)=>{a.sort((x,y)=>x-y);return a[Math.min(a.length-1,Math.max(0,Math.floor(a.length*p)))]}
 const bx=[pct(X,.001),pct(X,.999)],by=[pct(Y,.001),pct(Y,.999)],bz=[pct(Z,.001),pct(Z,.999)],root=new T.Group();root.add(rot);rot.position.set(-(bx[0]+bx[1])/2,-by[0],-(bz[0]+bz[1])/2);root.updateMatrixWorld(true)
 const groups=new Map();let maxW=0;root.traverse(n=>{if(!n.isMesh)return;const b=new T.Box3().setFromObject(n);if(b.min.y>by[1]-by[0]+1||b.max.y<-1||b.min.x>bx[1]-(bx[0]+bx[1])/2+1||b.max.x<bx[0]-(bx[0]+bx[1])/2-1)return
  for(const [gi,mat] of (Array.isArray(n.material)?n.material:[n.material]).entries()){let g=n.geometry.clone();if(Array.isArray(n.material)){const gr=n.geometry.groups[gi];if(!gr)continue;g=g.index?g.toNonIndexed():g;const sub=new T.BufferGeometry();for(const k of['position','normal','uv']){const a=g.attributes[k];if(a)sub.setAttribute(k,new T.BufferAttribute(a.array.slice(gr.start*a.itemSize,(gr.start+gr.count)*a.itemSize),a.itemSize))}g=sub}
   g.applyMatrix4(n.matrixWorld);if(g.index)g=g.toNonIndexed();if(!g.attributes.normal)g.computeVertexNormals();const tw=(mat.userData&&mat.userData.texW)||mat.map?.image?.width||0,tex=!!mat.map&&tw>0&&g.attributes.uv;for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal'&&!(tex&&k==='uv'))g.deleteAttribute(k)
   const col=mat.color?mat.color.getHex():0xffffff,key=tex?'t'+tw:'c'+col;if(tex)maxW=Math.max(maxW,tw);if(!groups.has(key))groups.set(key,{tw:tex?tw:0,col,geos:[]});groups.get(key).geos.push(g)}})
 const parts=[];for(const gr of groups.values()){const geo=mergeGeometries(gr.geos,false);if(geo){geo.computeBoundingSphere();parts.push({geo,tw:gr.tw,col:gr.col})}}
 const L=bz[1]-bz[0],HH=by[1]-by[0];let FT=-1e9,FB=1e9,R=0;for(const p of parts){const a=p.geo.attributes.position.array;for(let i=0;i<a.length;i+=3){if(Math.abs(a[i+2])<L*.3&&Math.abs(a[i])<.6){if(a[i+2]<L*.22&&a[i+1]>FT)FT=a[i+1];if(a[i+1]<FB)FB=a[i+1]}if(a[i+2]<-L*.28&&a[i+2]>-L*.34&&Math.abs(a[i])<4)R=Math.max(R,Math.abs(a[i]))}}
 if(FT<0){FT=HH*.45;FB=HH*.2}let k0=1e9,k1=-1e9;for(const p of parts){const a=p.geo.attributes.position.array;for(let i=0;i<a.length;i+=3)if(a[i+1]>FT+.12&&a[i+2]>L*.16&&Math.abs(a[i])<.5){k0=Math.min(k0,a[i+2]);k1=Math.max(k1,a[i+2])}}let qz=0,qy=0,qn=0;for(const p of parts){const a=p.geo.attributes.position.array;for(let i=0;i<a.length;i+=3)if(a[i+1]>FT+.5&&a[i+2]>0){qz+=a[i+2];qy+=a[i+1];qn++}}
 return{parts,maxW,kyl:[k0,k1],L,SP:bx[1]-bx[0],HH,FT,FB,R:R||2,finZ:qn?qz/qn:L*.4,finY:qn?qy/qn:(FT+HH)/2,finR:Math.max(.6,(HH-FT)*.28)}
}
// model 787-8 nemá skla kabiny, příď má ale stejnou jako 787-9: skla se půjčí odtud
export const template=code=>TPL[code]||(TPL[code]=GL.loadAsync('/m3/'+code+'.glb').then(async g=>{const t=norm(g.scene);if(code==='b788'){const o=await template('b789'),k=o.parts.find(p=>{p.geo.computeBoundingBox();const b=p.geo.boundingBox;return b.max.z<-o.L*.40&&b.min.y>o.FB+1.4&&b.max.x-b.min.x>2});if(k)t.parts.push({...k,geo:k.geo.clone().translate(0,0,(o.L-t.L)/2)})}return t}))
function title(txt,col){const c=document.createElement('canvas');c.width=1024;c.height=128;const q=c.getContext('2d');let f=96;const F=()=>q.font=`700 ${f}px Helvetica,Arial,sans-serif`;F();while(q.measureText(txt).width>980&&f>30){f-=4;F()}q.fillStyle=col;q.textAlign='center';q.textBaseline='middle';q.fillText(txt,512,66);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const schemeOf=p=>{if(PL3[p])return PL3[p];const l=LIV[p];return l?{t:[l[0],l[1]],s:[.66],n:l[2],c:l[0]}:{t:['#c9d0d6']}}
// typy, které mají okénka cestujících vymodelovaná: do laku se jim už žádná nekreslí
// ocas: když má linka skutečný nátěr na A320 nebo 737, vezme si z něj kýl i typ, který vlastní nátěr nemá
const kyl=a=>{for(const[m,H]of[['a320',1216],['b738',1600]])if(m+'-'+a in NATERY){const t=TX.load(`/m4/l/${m}-${a}.webp`);t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return{t,H}}return null}
const OKNA=new Set(['cs100','cs300','a359','crj900'])
// tmavá skla vymodelovaných okének, v noci svítí jako u ostatních
function okna(m,tpl,sklo){m.onBeforeCompile=s=>{Object.assign(s.uniforms,{night:G.night,uL:{value:tpl.L},uFT:{value:tpl.FT},uFB:{value:tpl.FB}});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vOP,vNO;').replace('#include <begin_vertex>','#include <begin_vertex>\nvOP=position;vNO=normal;')
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vOP,vNO;uniform float night,uL,uFT,uFB;float lamp=0.;').replace('#include <map_fragment>',`#include <map_fragment>
 {float D=uFT-uFB,zf=(vOP.z+uL*.5)/uL,y=(vOP.y-uFB)/D;lamp=step(.13,zf)*step(zf,.86)*step(.5,abs(vNO.x))*step(abs(vOP.x),D*.62)*step(.45,y)*step(y,.86);${sklo?'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012,.015,.02),lamp);':''}}`)
 .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nif(lamp>.5){metalnessFactor=.1;}').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.,.80,.52)*lamp*night*.9*(.7+.3*step(.35,fract(sin(floor(vOP.z*1.9)*12.9)*437.5)));')};m.customProgramCacheKey=()=>'okna'+(sklo?1:0);return m}
function finish(m,tpl,sc,mapped,kab,bez,ky){ // lak, spáry potahu, okénka a případně barvy aerolinky
 const C=c=>new T.Color(c),U={tN:G.noise,night:G.night,uL:{value:tpl.L},uFT:{value:tpl.FT},uFB:{value:tpl.FB},uHH:{value:tpl.HH}}
 if(ky)Object.assign(U,{uK:{value:ky.t},uKB:{value:new T.Vector4(tpl.kyl[0],tpl.kyl[1],tpl.FT-.35,tpl.HH)}});if(sc){const t=sc.t.map(C);while(t.length<4)t.push(t[t.length-1]);const s=(sc.s||[]).slice();while(s.length<3)s.push(2);Object.assign(U,{uT:{value:t},uS:{value:V(...s)},uB:{value:C(sc.b||'#ffffff')},uE:{value:C(sc.e||'#ffffff')},uOn:{value:V(sc.b?1:0,sc.e?1:0,sc.n?1:0)},uSP:{value:tpl.SP},uTi:{value:sc.n?title(sc.n,sc.c||'#333'):G.noise.value}})}
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vOP,vNO;').replace('#include <begin_vertex>','#include <begin_vertex>\nvOP=position;vNO=normal;')
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vOP,vNO;uniform sampler2D tN;uniform float night,uL,uFT,uFB,uHH;float lamp=0.;${sc?'uniform float uSP;uniform vec3 uT[4],uS,uB,uE,uOn;uniform sampler2D uTi;'+(ky?'uniform sampler2D uK;uniform vec4 uKB;':''):''}`)
  .replace('#include <map_fragment>',`#include <map_fragment>
  {float D=uFT-uFB,zf=(vOP.z+uL*.5)/uL,side=abs(vNO.x);
  ${sc?`if(uOn.x>.5&&vOP.y<uFB+D*.3&&abs(vOP.x)<D*.62&&zf>.06&&zf<.9)diffuseColor.rgb=uB;if(uOn.y>.5&&abs(vOP.x)>D*.75&&abs(vOP.x)<uSP*.4&&vOP.y<uFB+D*.55&&zf<.5)diffuseColor.rgb=uE;
  if(vOP.y>uFT-D*.05&&zf>.58&&abs(vOP.x)<D*.45){float f=clamp((vOP.y-uFT)/max(.1,uHH-uFT),0.,1.);${ky?`vec2 k=vec2((vOP.z-uKB.x)/(uKB.y-uKB.x),(uKB.w-vOP.y)/(uKB.w-uKB.z));if(k.x>-.01&&vOP.z>uKB.x){${ky.H===1600?'k.x=.33+.67*k.x;':''}k=clamp(k,.012,.985);diffuseColor.rgb=texture2D(uK,vec2((k.x*632.+4.+(vNO.x>0.?640.:0.))/2048.,(708.+k.y*504.)/${ky.H}.)).rgb;}`:'diffuseColor.rgb=f<uS.x?uT[0]:f<uS.y?uT[1]:f<uS.z?uT[2]:uT[3];'}}
  ${kab?`{float a=zf*uL/D,b=(vOP.y-uFB)/D,lo=${kab[2]}+(a-${kab[0]})*.10,hi=${kab[3]}+(a-${kab[0]})*${kab[4]};float w=step(${kab[0]},a)*step(a,${kab[1]})*step(lo,b)*step(b,hi);float an=atan(abs(vOP.x),D*.34-(a-${kab[0]})*D*.2),pr=abs(fract(an*2.1+.02)-.5);w*=smoothstep(.02,.035,pr);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012,.015,.02),w);}`:''}
  if(uOn.z>.5&&side>.3&&abs(vOP.x)>D*.22&&abs(vOP.x)<D*.6&&zf>.16&&zf<.46){float v=(vOP.y-(uFB+D*${bez?bez:'.66'}))/(D*${bez?'.19':'.26'});if(v>0.&&v<1.){float u=(zf-.16)/.30;if(vOP.x>0.)u=1.-u;vec4 t=texture2D(uTi,vec2(u,v));diffuseColor.rgb=mix(diffuseColor.rgb,t.rgb,t.a);}}`:''}
  vec4 n1=texture2D(tN,vOP.zy*.05),n2=texture2D(tN,vOP.zx*.33);diffuseColor.rgb*=1.+(n1.r-.5)*.07+(n2.b-.5)*.05;
  if(vOP.y<uFB+D*.35)diffuseColor.rgb*=.93+.14*texture2D(tN,vec2(vOP.z*.02,vOP.x*.5)).g;
  // příčné spáry potahu
  float f=fwidth(vOP.z),d=abs(fract(vOP.z/2.4)-.5)*2.4;if(abs(vOP.x)<D*.6)diffuseColor.rgb*=1.-.22*clamp((.012-d)/f+.5,0.,1.)*clamp(.024/f,0.,1.);
  // okénka: tam, kde je v livreji nemá, dokreslená; v noci za nimi svítí
  float wy=(vOP.y-(uFB+D*.585))/(D*.040),wz=(fract(vOP.z/.533)-.5)*.533/.12,in1=step(.13,zf)*step(zf,.80)*step(.55,side)*step(abs(vOP.x),D*.62),q=1.-smoothstep(.75,1.15,length(vec2(wz,wy)));float far=clamp(1.5-f/.18,0.,1.);
  ${mapped?`float band=in1*(1.-smoothstep(1.0,1.8,abs(wy)));lamp=band*(1.-smoothstep(.05,.22,dot(diffuseColor.rgb,vec3(.33))))*(1.-smoothstep(.30,.55,1.-min(diffuseColor.r,diffuseColor.b)/max(max(diffuseColor.r,diffuseColor.b),.004)));`:bez?'':`q=in1*mix(.32*(1.-smoothstep(.7,1.1,abs(wy))),q,far);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.02,.025,.03),q*.92);lamp=q;`}}`)
  .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.,.80,.52)*lamp*night*.9;')
 };const key='letadlo'+(sc?1:0)+(mapped?1:0)+(bez||0)+(ky?ky.H:'')+(kab||'');m.customProgramCacheKey=()=>key;return m
}
const SKLO=new T.MeshPhysicalMaterial({color:0x0b0f13,roughness:.08,metalness:.1,clearcoat:1,clearcoatRoughness:.03})
// okna kabiny u modelů, které je mají jen v nátěru: od nosu, do, spodní hrana, horní hrana, sklon (násobky výšky trupu)
const KAB={a332:[.165,.50,.622,.672,.22],a333:[.165,.50,.622,.672,.22],a359:[.27,.55,.55,.62,.45]}
// oba motory sdílejí jednu texturu, na zrcadlové straně by znak šel pozpátku: tam se jeho obdélník převrátí (střed, půlšířka, od, do)
const ZNAK={BTI:[.1067,.108,.150,.216],SWR:[.2286,.045,.125,.215]};function cti(m,z){if(!z)return m;const o=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{o(s,r);const[c,h,a,b]=z.map(v=>v.toFixed(4));s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`{vec2 mu=vMapUv,gx=dFdx(mu),gy=dFdy(mu);if(gx.x*gy.y-gx.y*gy.x>0.&&abs(mu.x-${c})<${h}&&mu.y>${a}&&mu.y<${b})mu.x=2.*${c}-mu.x;diffuseColor*=textureGrad(map,mu,gx,gy);}`)};const k=m.customProgramCacheKey();m.customProgramCacheKey=()=>k+z.join();return m}
function materials(code,tpl,air){
 const key=code+air;if(MATS.has(key))return MATS.get(key);const tex=SKINS.has(code+'-'+air),sc=tex?null:schemeOf(air);let mk;const load=u=>{const t=TX.load('/m3/'+u+'.webp');t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.anisotropy=12;return t}
 const l=tpl.parts.map(p=>{const bb=p.geo.boundingBox||(p.geo.computeBoundingBox(),p.geo.boundingBox),D=tpl.FT-tpl.FB;if(!tex&&bb.max.z<-tpl.L*.40&&bb.min.y>tpl.FB+D*.2&&bb.max.x-bb.min.x>tpl.R*.8)return SKLO;if(code.startsWith('cs')&&!p.tw&&bb.min.z<-tpl.L*.4&&bb.max.y-bb.min.y<1)return okna(SKLO.clone(),tpl,false); // A220: okna kabiny i cestujících jsou jeden šedý díl
  const phys=o=>new T.MeshPhysicalMaterial({roughness:.42,metalness:0,clearcoat:.9,clearcoatRoughness:.09,...o});if(p.tw&&tex){const u=p.tw===tpl.maxW?code+'-'+air:SKINS.has(code+'-'+air+'-eng')&&p.tw===1024?code+'-'+air+'-eng':null;if(u){const m=finish(phys({map:load(u),color:0xd9dadb}),tpl,null,true);return u.endsWith('-eng')?cti(m,ZNAK[air]):m}}
  const c=new T.Color(p.tw?0xd6d7d6:p.col),h={};c.getHSL(h,T.SRGBColorSpace);if(!p.tw&&h.s>.25&&h.l>.12){c.set(0x8d9396);c.getHSL(h,T.SRGBColorSpace)}const bez=OKNA.has(code)&&(code.startsWith('cs')?'.70':'.745'),ky=mk??=kyl(air)||0,ven=m=>bez?okna(m,tpl,true):m;if(h.l>.7)return finish(phys({color:c,side:code.startsWith('a33')?T.DoubleSide:T.FrontSide}),tpl,sc,false,KAB[code],bez,ky||null);if(h.l<.12){c.setHSL(h.h,h.s,.035);return ven(new T.MeshStandardMaterial({color:c,roughness:.6}))}return ven(new T.MeshStandardMaterial({color:c,roughness:.3,metalness:.75}))})
 MATS.set(key,l);return l
}
const NAV={l:lit(0xff1c14,14,.8),r:lit(0x18ff5a,12,.8),t:lit(0xffffff,12,.8),b:lit(0xff2010,40,2),s:lit(0xffffff,30,8)},BALL=new T.SphereGeometry(.11,10,8)
// přistávací a pojezdové světlo: ostrá záře jen zepředu, z boku a zezadu není vidět
const GLOW=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const q=c.getContext('2d'),g=q.createRadialGradient(64,64,0,64,64,64);for(let i=0;i<=12;i++){const r=i/12,a=Math.exp(-r*r*150)+.20*Math.exp(-r*8)*(1-r);g.addColorStop(r,`rgba(255,255,255,${Math.min(1,a).toFixed(3)})`)};q.fillStyle=g;q.fillRect(0,0,128,128);return new T.CanvasTexture(c)})()
const beam=(body,x,y,z)=>{const s=new T.Sprite(new T.SpriteMaterial({map:GLOW,color:new T.Color(5,4.7,4.1),blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));s.position.set(x,y,z);s.visible=false;s.renderOrder=5;s.raycast=()=>{};body.add(s);return s},bq=new T.Vector3(),bf=new T.Vector3()
// rodiny A320 a 737: pohyblivý model s kostmi (letadlo.js), rozhraní pro zbytek aplikace je stejné
// h: hotový popis stroje odjinud (Květen 1968 má vlastní seznam modelů), jinak se najde v dnešních
export async function pohyblive(type,code,air,reg,h){
 h??=await hrdina(type,code,air,reg);const{s,z}=h;PRO_STIN.push(z=>s.stin(z));const root=new T.Group(),body=new T.Group();body.rotation.order='YXZ';root.add(body);body.add(s.g);const box=new T.Mesh(new T.BoxGeometry(h.R*2,h.FT-h.FB,h.L*.94),new T.MeshBasicMaterial({visible:false}));box.position.y=(h.FT+h.FB)/2;root.add(box)
 const ball=(m,p,q=1)=>{const o=new T.Mesh(BALL,m);o.position.set(...p);o.scale.setScalar(q);s.g.add(o);return o},v=h.svetla,lights={l:ball(NAV.l,v.l,.6),r:ball(NAV.r,v.r,.6),t:ball(NAV.t,v.t,.6),b:ball(NAV.b,v.b),b2:ball(NAV.b,v.b2),s1:ball(NAV.s,v.s1),s2:ball(NAV.s,v.s2)},beams=h.lampy.map(p=>beam(s.g,...p)),q=new T.Vector3(),c=h.chovani
 const usad=(pitch,gnd,klon=0)=>{const S=s.st,ym=z.yM(S.cm),yn=z.yN(S.cn),t=(gnd?(ym-yn)/(z.zM-z.zN):0)+pitch;body.rotation.x=t;const cs=Math.cos(t),sn=Math.sin(t);/* náklon se točí kolem osy trupu, ne kolem země */const yc=(h.FT+h.FB)/2;body.rotation.z=-klon;body.position.set(-yc*Math.sin(klon),yc*(1-Math.cos(klon))-(ym*cs-z.zM*sn),z.posz+z.zM-(ym*sn+z.zM*cs))}
 usad(0,true);const ud=root.userData={feet:null,tpl:{L:h.L,SP:h.SP,HH:h.HH,FT:h.FT,FB:h.FB,R:h.R},body,lights,code,typ:type,mot:podoba(type,code,air).v,L:h.L,SP:h.SP,door:h.door,stroj:s,chovani:c}
 ud.krok=(dt,o,cam,fov,H)=>{c.krok(dt,o);if(c.kour){c.kour=0;zakour(root,z)}dymy(dt);s.pose();usad(o.pitch||0,o.y<.6,o.klon||0);const d=q.copy(cam).sub(root.position).length(),px=h.L/(d*2*Math.tan(fov*Math.PI/360))*H;ud.px=px;if(px>(s.lod===0?300:380)&&s.detailne())s.setLod(0);else s.setLod(s.geos[2]&&px<(s.lod===2?125:110)?2:1)}
 zaridSvetla(root,lights,beams);root.userData.blink(0,{});return root}
// obláček z pneumatik při dosednutí
const DYM=[],KOUR=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const q=c.getContext('2d');for(let i=0;i<26;i++){const a=i*2.4,r=8+i*1.5,x=64+Math.cos(a)*r*.75,y=64+Math.sin(a)*r*.6,g=q.createRadialGradient(x,y,0,x,y,30);g.addColorStop(0,'rgba(255,255,255,.13)');g.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=g;q.fillRect(0,0,128,128)}return new T.CanvasTexture(c)})()
function zakour(root,z){if(!root.parent)return;for(const x of[-1,1])for(let i=0;i<2;i++){const s=new T.Sprite(new T.SpriteMaterial({map:KOUR,color:0xb9bdc0,transparent:true,depthWrite:false,opacity:0,rotation:i*2+x}));s.position.set(x*(z.x||(z.m==='a320'?3.8:2.86)),.5,z.zM+z.posz+i*1.2);root.localToWorld(s.position);s.raycast=()=>{};s.userData.t=-i*.12;root.parent.add(s);DYM.push(s)}}
let dymCas=0;function dymy(dt){if(!DYM.length)return;const t=performance.now();if(t===dymCas)return;dymCas=t;for(let i=DYM.length-1;i>=0;i--){const s=DYM[i],a=s.userData.t+=dt;if(a>2.6){s.parent?.remove(s);s.material.dispose();DYM.splice(i,1);continue}const q=Math.max(0,a);s.scale.setScalar(1+q*3.6);s.position.y=.5+q*1.1;s.material.opacity=a<0?0:Math.min(1,q*9)*(1-q/2.6)**1.6*.95*(1-.55*G.night.value);s.material.color.setHex(0xb9bdc0).multiplyScalar(1-.75*G.night.value)}}
function zaridSvetla(root,lights,beams){
 root.userData.blink=(t,{nav=true,beacon=false,strobe=false})=>{const n=t%1.2;lights.l.visible=lights.r.visible=lights.t.visible=nav;lights.b.visible=beacon&&n<.12;lights.b2.visible=beacon&&n>.6&&n<.72;lights.s1.visible=lights.s2.visible=strobe&&(n<.06||n>.16&&n<.22)}
 // k: 0 zhasnuto, 1 pojezdové, 2 přistávací
 root.userData.shine=(k,cam,night,fov=34)=>{if(!k){for(const b of beams)b.visible=false;return}const d=bq.copy(cam).sub(root.position).length();bf.set(0,0,-1).applyQuaternion(root.quaternion);const c=bf.dot(bq.divideScalar(d||1)),a=clamp((c-.35)/.6)**2*(.55+.45*night)*clamp(1.25-d/9000,.12,1);beams.forEach((b,i)=>{b.visible=a>.01&&(k>1||i===2)&&!b.userData.pryc;b.scale.setScalar((i===2?.8:1.15)*(1.6+d*2*Math.tan(fov*Math.PI/360)*(.034+.026*night)));b.material.opacity=a})}}
export async function makePlane(type,airline,reg){{const code=codeOf(type),p3=LALIAS[airline]||airline||'';if(code==='ec135')return vrtulnik(type,p3,reg,{NAV,BALL,beam,zaridSvetla});if(code&&umi(type,code))return pohyblive(type,code,p3,reg)}
 const code=codeOf(type);if(!code)return null;const tpl=await template(code),p3=LALIAS[airline]||airline||'',LG=LEGS[code],zm=LG?-tpl.L/2+LG[1]+LG[2]:0,root=new T.Group(),telo=new T.Group(),body=new T.Group();telo.rotation.order='YXZ';telo.position.z=zm;root.add(telo);telo.add(body);const lift=LG?.[0]||0;body.position.set(0,lift,-zm);const feet=LG?podvozek(code,tpl):null;if(feet){feet.position.z=-zm;telo.add(feet)}
 const mats=materials(code,tpl,p3);tpl.parts.forEach((p,i)=>{const m=new T.Mesh(p.geo,mats[i]);m.castShadow=m.receiveShadow=true;body.add(m)})
 // konce křídel z geometrie, na ně polohová světla
 let tip=[0,2,0];for(const p of tpl.parts){const a=p.geo.attributes.position.array;for(let i=0;i<a.length;i+=3)if(-a[i]>tip[0])tip=[-a[i],a[i+1],a[i+2]]}
 const ball=(m,x,y,z,s=1)=>{const o=new T.Mesh(BALL,m);o.position.set(x,y,z);o.scale.setScalar(s);body.add(o);return o}
 const lights={l:ball(NAV.l,-tip[0]+.15,tip[1]-.1,tip[2]-.3),r:ball(NAV.r,tip[0]-.15,tip[1]-.1,tip[2]-.3),t:ball(NAV.t,0,tpl.FT*.86,tpl.L/2-.25,.8),b:ball(NAV.b,0,tpl.FT+.12,-tpl.L*.05),b2:ball(NAV.b,0,tpl.FB-.08,-tpl.L*.02),s1:ball(NAV.s,-tip[0]+.15,tip[1]-.05,tip[2]),s2:ball(NAV.s,tip[0]-.15,tip[1]-.05,tip[2])}
 const d=DOOR[code]||[4.8,3.2];root.userData={feet,tpl:{...tpl,HH:tpl.HH+lift},body:telo,lights,code,typ:type,L:tpl.L,SP:tpl.SP,door:V(-tpl.R*.985,d[1],-tpl.L/2+d[0])}
 const beams=[beam(body,-tpl.R*1.3,tpl.FB+.5,-tpl.L*.17),beam(body,tpl.R*1.3,tpl.FB+.5,-tpl.L*.17),beam(body,0,tpl.FB*.55,-tpl.L*.36)];zaridSvetla(root,lights,beams)
 // stejné chování jako u pohyblivých modelů, jen se z něj použije podvozek, motory a stlačení
 if(LG){const s={st:{t:0,w:0,wn:0,n:0,f:0,s:0,b:0,v:0,e:0}},c=chovani(s,{stoj:[.4,.1],zM:zm,zN:zm-LG[2],kola:{m:LG[5],n:LG[4]},m:code}),F=vetraky(code,body);root.userData.chovani=c;root.userData.krok=(dt,o)=>{c.krok(dt,o);feet.nastav(s.st.g>.999?1:s.st.g<.001?0:s.st.g);telo.rotation.x=o.pitch||0;telo.rotation.z=-(o.klon||0);telo.position.y=-(s.st.cm-.4)*(o.y<.6?.22:0);if(c.kour){c.kour=0;zakour(root,{m:code,zM:zm,posz:0,x:LG[3]})}dymy(dt);for(const f of F){f.visible=!!s.st.vir;f.rotation.z=s.st.n*3}}}
 root.userData.blink(0,{});return root
}
// směr nosu (dx, dz) → otočení kolem svislé osy
export const facing=(dx,dz)=>Math.atan2(-dx,-dz)
