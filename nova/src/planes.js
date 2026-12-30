import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {V,G,clamp,lit,Kit,MAT as M} from './kit.js'
import {PL3,LIV,ACM,LALIAS} from './livery.js'
// Modely FlightGear / FR24 (GPL v2) z public/m3. Nos míří do −z, kola stojí na y = 0.
const SKINS=new Set('a319-AFR a319-AUA a319-DLH a319-EZY a319-TAP a320-AEE a320-AFR a320-AUA a320-BAW a320-CSA a320-DLH a320-EIN a320-EZY a320-FIN a320-IBE a320-SWR a320-VLG a320-WZZ a321-AEE a321-WZZ b738-EXS b738-KLM b738-RYR b738-THY b738-TRA b773-QTR b773-THY b773-UAE cs100-SWR-eng cs100-SWR cs300-BTI-eng cs300-BTI cs300-SWR-eng cs300-SWR e170-LOT e190-CLH e190-HOP e190-KLC e190-KLM e190-LOT'.split(' ')),dr=new DRACOLoader().setDecoderPath('/vendor/jsm/libs/draco/'),GL=new GLTFLoader().setDRACOLoader(dr),TX=new T.TextureLoader(),TPL={},MATS=new Map()
// přední levé dveře: vzdálenost od nosu a výška prahu
export const DOOR={a319:[5.0,3.4],a320:[5.0,3.4],a321:[5.0,3.4],b737:[4.4,2.7],b738:[4.4,2.7],b739:[4.4,2.7],cs100:[4.9,3.1],cs300:[4.9,3.1],e170:[4.2,2.6],e190:[4.2,2.7]}
export const known=t=>!!ACM[t],codeOf=t=>{const c=ACM[t]?.[0];return c==='b763'?'b788':c||null}
// Modely jsou z letu, podvozek nemají. Přibližné rozměry typů: zdvih nad zem, příďové kolo od nosu, rozvor, půl rozchodu, poloměry kol, páry kol na noze
const LEGS={a319:[.60,5.1,11.0,3.8,.38,.58,1],a320:[.60,5.1,12.6,3.8,.38,.58,1],a321:[.58,5.1,16.9,3.8,.38,.60,1],b737:[.55,4,12.6,2.86,.34,.56,1],b738:[.55,4,15.6,2.86,.34,.56,1],b739:[.55,4,17.2,2.86,.34,.56,1],cs100:[.58,3.6,13,3.35,.34,.53,1],cs300:[.58,3.6,15.1,3.35,.34,.53,1],e170:[.55,3.4,10.6,2.6,.3,.5,1],e190:[.55,3.4,13.8,2.97,.3,.5,1],
 atr42:[.80,2.2,8.8,2.05,.24,.42,1],q400:[1.05,2.4,13.9,4.3,.28,.43,1],crj900:[1.05,3.4,17.2,2.05,.26,.45,1],b788:[.75,5.8,22.8,4.9,.5,.68,2],b789:[.75,5.8,25.8,4.9,.5,.68,2],b772:[.95,5.9,25.9,5.5,.53,.67,3],b773:[.95,5.9,31.2,5.5,.53,.67,3],a332:[.75,6.7,22.2,5.35,.52,.69,2],a333:[.75,6.7,25.4,5.35,.52,.69,2],a359:[.80,5,28.7,5.3,.52,.70,2],a380:[1.1,5,29.7,6.2,.6,.70,3],citation:[.72,1.5,5.4,2.4,.2,.28,1]}
const GEAR={};function legs(code,t){if(GEAR[code])return GEAR[code].clone();const [up,n,base,tr,rn,rm,pairs]=LEGS[code],k=new Kit(),g=new T.Group(),zn=-t.L/2+n,zm=zn+base,D=t.FT-t.FB,belly=up+t.FB
 const tyre=(x,z,r,w)=>{k.cyl(M.rubber,x,r,z,r,r,w*.72,26,0,0,Math.PI/2);k.cyl(M.rubber,x,r,z,r*.93,r*.93,w,26,0,0,Math.PI/2);k.cyl(M.alu,x,r,z,r*.5,r*.5,w+.02,18,0,0,Math.PI/2);k.cyl(M.dark,x,r,z,r*.18,r*.18,w+.05,10,0,0,Math.PI/2)}
 // příď: teleskop, dvě kola, dvířka, pojížděcí světlomet
 for(const s of [-1,1]){tyre(s*rn*.62,zn,rn,rn*.52);k.box(M.white,s*.42,belly-.08,zn-.55,.03,.42,1.25,0,0,s*.12)}k.cyl(M.steel,0,rn,zn,.05,.05,rn*1.3,12,0,0,Math.PI/2);k.cyl(M.alu,0,(rn+belly)/2+.1,zn,.07,.07,belly-rn+.3,14);k.cyl(M.white,0,belly*.72+.22,zn,.11,.11,belly*.75,14);k.bar(M.steel,V(0,rn+.45,zn),V(0,belly+.2,zn-1.15),.07);k.box(M.steel,0,rn+.3,zn+.16,.08,.34,.1,0,.5)
 for(const s of [-1,1]){k.cyl(M.alu,s*.2,rn+.75,zn-.12,.1,.1,.1,14,0,Math.PI/2)}
 // hlavní nohy pod křídlem
 for(const s of [-1,1]){const x=s*tr,top=belly+D*.34;for(let i=0;i<pairs;i++){const z=zm+(i-(pairs-1)/2)*rm*2.35;for(const q of [-1,1])tyre(x+q*rm*.72,z,rm,rm*.72);k.cyl(M.steel,x,rm,z,.08,.08,rm*1.6,12,0,0,Math.PI/2)}if(pairs>1)k.box(M.steel,x,rm,zm,.22,.24,rm*2.35*(pairs-1)+.4)
  k.bar(M.white,V(x,rm,zm),V(x-s*.12,top,zm-.1),.24);k.bar(M.alu,V(x,rm+.05,zm),V(x-s*.05,rm+(top-rm)*.5,zm-.05),.17);k.bar(M.steel,V(x,rm+.75,zm),V(x-s*tr*.52,top-.12,zm),.1);k.box(M.steel,x,rm+.35,zm+.2,.1,.5,.12,0,.35);k.box(M.white,x+s*.32,(rm+top)/2+.28,zm-.02,.05,(top-rm)*.72,1.05,0,0,-s*.05)}
 k.build(g);return(GEAR[code]=g).clone()}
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
 if(FT<0){FT=HH*.45;FB=HH*.2}let qz=0,qy=0,qn=0;for(const p of parts){const a=p.geo.attributes.position.array;for(let i=0;i<a.length;i+=3)if(a[i+1]>FT+.5&&a[i+2]>0){qz+=a[i+2];qy+=a[i+1];qn++}}
 return{parts,maxW,L,SP:bx[1]-bx[0],HH,FT,FB,R:R||2,finZ:qn?qz/qn:L*.4,finY:qn?qy/qn:(FT+HH)/2,finR:Math.max(.6,(HH-FT)*.28)}
}
export const template=code=>TPL[code]||(TPL[code]=GL.loadAsync('/m3/'+code+'.glb').then(g=>norm(g.scene)))
function title(txt,col){const c=document.createElement('canvas');c.width=1024;c.height=128;const q=c.getContext('2d');let f=96;const F=()=>q.font=`700 ${f}px Helvetica,Arial,sans-serif`;F();while(q.measureText(txt).width>980&&f>30){f-=4;F()}q.fillStyle=col;q.textAlign='center';q.textBaseline='middle';q.fillText(txt,512,66);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const schemeOf=p=>{if(PL3[p])return PL3[p];const l=LIV[p];return l?{t:[l[0],l[1]],s:[.66],n:l[2],c:l[0]}:{t:['#c9d0d6']}}
function finish(m,tpl,sc,mapped){ // lak, spáry potahu, okénka a případně barvy aerolinky
 const C=c=>new T.Color(c),U={tN:G.noise,night:G.night,uL:{value:tpl.L},uFT:{value:tpl.FT},uFB:{value:tpl.FB},uHH:{value:tpl.HH}}
 if(sc){const t=sc.t.map(C);while(t.length<4)t.push(t[t.length-1]);const s=(sc.s||[]).slice();while(s.length<3)s.push(2);Object.assign(U,{uT:{value:t},uS:{value:V(...s)},uB:{value:C(sc.b||'#ffffff')},uE:{value:C(sc.e||'#ffffff')},uOn:{value:V(sc.b?1:0,sc.e?1:0,sc.n?1:0)},uSP:{value:tpl.SP},uTi:{value:sc.n?title(sc.n,sc.c||'#333'):G.noise.value}})}
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vOP,vNO;').replace('#include <begin_vertex>','#include <begin_vertex>\nvOP=position;vNO=normal;')
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vOP,vNO;uniform sampler2D tN;uniform float night,uL,uFT,uFB,uHH;float lamp=0.;${sc?'uniform float uSP;uniform vec3 uT[4],uS,uB,uE,uOn;uniform sampler2D uTi;':''}`)
  .replace('#include <map_fragment>',`#include <map_fragment>
  {float D=uFT-uFB,zf=(vOP.z+uL*.5)/uL,side=abs(vNO.x);
  ${sc?`if(uOn.x>.5&&vOP.y<uFB+D*.3&&abs(vOP.x)<D*.62&&zf>.06&&zf<.9)diffuseColor.rgb=uB;if(uOn.y>.5&&abs(vOP.x)>D*.75&&abs(vOP.x)<uSP*.4&&vOP.y<uFB+D*.55&&zf<.5)diffuseColor.rgb=uE;
  if(vOP.y>uFT-D*.05&&zf>.58&&abs(vOP.x)<D*.45){float f=clamp((vOP.y-uFT)/max(.1,uHH-uFT),0.,1.);diffuseColor.rgb=f<uS.x?uT[0]:f<uS.y?uT[1]:f<uS.z?uT[2]:uT[3];}
  if(uOn.z>.5&&side>.3&&abs(vOP.x)>D*.22&&abs(vOP.x)<D*.6&&zf>.16&&zf<.46){float v=(vOP.y-(uFB+D*.66))/(D*.26);if(v>0.&&v<1.){float u=(zf-.16)/.30;if(vOP.x>0.)u=1.-u;vec4 t=texture2D(uTi,vec2(u,v));diffuseColor.rgb=mix(diffuseColor.rgb,t.rgb,t.a);}}`:''}
  vec4 n1=texture2D(tN,vOP.zy*.05),n2=texture2D(tN,vOP.zx*.33);diffuseColor.rgb*=1.+(n1.r-.5)*.07+(n2.b-.5)*.05;
  if(vOP.y<uFB+D*.35)diffuseColor.rgb*=.93+.14*texture2D(tN,vec2(vOP.z*.02,vOP.x*.5)).g;
  // příčné spáry potahu
  float f=fwidth(vOP.z),d=abs(fract(vOP.z/2.4)-.5)*2.4;if(abs(vOP.x)<D*.6)diffuseColor.rgb*=1.-.22*clamp((.012-d)/f+.5,0.,1.)*clamp(.024/f,0.,1.);
  // okénka: tam, kde je v livreji nemá, dokreslená; v noci za nimi svítí
  float wy=(vOP.y-(uFB+D*.585))/(D*.040),wz=(fract(vOP.z/.533)-.5)*.533/.12,in1=step(.13,zf)*step(zf,.80)*step(.55,side)*step(abs(vOP.x),D*.62),q=1.-smoothstep(.75,1.15,length(vec2(wz,wy)));float far=clamp(1.5-f/.18,0.,1.);
  ${mapped?`float band=in1*(1.-smoothstep(1.0,1.8,abs(wy)));lamp=band*(1.-smoothstep(.05,.22,dot(diffuseColor.rgb,vec3(.33))))*(1.-smoothstep(.30,.55,1.-min(diffuseColor.r,diffuseColor.b)/max(max(diffuseColor.r,diffuseColor.b),.004)));`:`q=in1*mix(.32*(1.-smoothstep(.7,1.1,abs(wy))),q,far);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.02,.025,.03),q*.92);lamp=q;`}}`)
  .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.,.80,.52)*lamp*night*.9;')
 };const key='letadlo'+(sc?1:0)+(mapped?1:0);m.customProgramCacheKey=()=>key;return m
}
function materials(code,tpl,air){
 const key=code+air;if(MATS.has(key))return MATS.get(key);const tex=SKINS.has(code+'-'+air),sc=tex?null:schemeOf(air),load=u=>{const t=TX.load('/m3/'+u+'.webp');t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.anisotropy=12;return t}
 const l=tpl.parts.map(p=>{const phys=o=>new T.MeshPhysicalMaterial({roughness:.42,metalness:0,clearcoat:.9,clearcoatRoughness:.09,...o});if(p.tw&&tex){const u=p.tw===tpl.maxW?code+'-'+air:SKINS.has(code+'-'+air+'-eng')&&p.tw===1024?code+'-'+air+'-eng':null;if(u)return finish(phys({map:load(u),color:0xd9dadb}),tpl,null,true)}
  const c=new T.Color(p.tw?0xd6d7d6:p.col),h={};c.getHSL(h);if(!p.tw&&h.s>.25&&h.l>.12){c.set(0x8d9396);c.getHSL(h)}if(h.l>.7)return finish(phys({color:c}),tpl,sc,false);if(h.l<.12){c.setHSL(h.h,h.s,.035);return new T.MeshStandardMaterial({color:c,roughness:.6})}return new T.MeshStandardMaterial({color:c,roughness:.3,metalness:.75})})
 MATS.set(key,l);return l
}
const NAV={l:lit(0xff1c14,14,.8),r:lit(0x18ff5a,12,.8),t:lit(0xffffff,12,.8),b:lit(0xff2010,40,2),s:lit(0xffffff,30,8)},BALL=new T.SphereGeometry(.11,10,8)
// přistávací a pojezdové světlo: ostrá záře jen zepředu, z boku a zezadu není vidět
const GLOW=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const q=c.getContext('2d'),g=q.createRadialGradient(64,64,0,64,64,64);for(let i=0;i<=12;i++){const r=i/12,a=Math.exp(-r*r*150)+.20*Math.exp(-r*8)*(1-r);g.addColorStop(r,`rgba(255,255,255,${Math.min(1,a).toFixed(3)})`)};q.fillStyle=g;q.fillRect(0,0,128,128);return new T.CanvasTexture(c)})()
const beam=(body,x,y,z)=>{const s=new T.Sprite(new T.SpriteMaterial({map:GLOW,color:new T.Color(5,4.7,4.1),blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));s.position.set(x,y,z);s.visible=false;s.renderOrder=5;s.raycast=()=>{};body.add(s);return s},bq=new T.Vector3(),bf=new T.Vector3()
export async function makePlane(type,airline){
 const code=codeOf(type);if(!code)return null;const tpl=await template(code),p3=LALIAS[airline]||airline||'',root=new T.Group(),body=new T.Group();body.rotation.order='YXZ';root.add(body);const lift=LEGS[code]?.[0]||0;body.position.y=lift;const feet=LEGS[code]?legs(code,tpl):null;if(feet)root.add(feet)
 const mats=materials(code,tpl,p3);tpl.parts.forEach((p,i)=>{const m=new T.Mesh(p.geo,mats[i]);m.castShadow=m.receiveShadow=true;body.add(m)})
 // konce křídel z geometrie, na ně polohová světla
 let tip=[0,2,0];for(const p of tpl.parts){const a=p.geo.attributes.position.array;for(let i=0;i<a.length;i+=3)if(-a[i]>tip[0])tip=[-a[i],a[i+1],a[i+2]]}
 const ball=(m,x,y,z,s=1)=>{const o=new T.Mesh(BALL,m);o.position.set(x,y,z);o.scale.setScalar(s);body.add(o);return o}
 const lights={l:ball(NAV.l,-tip[0]+.15,tip[1]-.1,tip[2]-.3),r:ball(NAV.r,tip[0]-.15,tip[1]-.1,tip[2]-.3),t:ball(NAV.t,0,tpl.FT*.86,tpl.L/2-.25,.8),b:ball(NAV.b,0,tpl.FT+.12,-tpl.L*.05),b2:ball(NAV.b,0,tpl.FB-.08,-tpl.L*.02),s1:ball(NAV.s,-tip[0]+.15,tip[1]-.05,tip[2]),s2:ball(NAV.s,tip[0]-.15,tip[1]-.05,tip[2])}
 const d=DOOR[code]||[4.8,3.2];root.userData={feet,tpl:{...tpl,HH:tpl.HH+lift},body,lights,code,L:tpl.L,SP:tpl.SP,door:V(-tpl.R*.985,d[1],-tpl.L/2+d[0])}
 root.userData.blink=(t,{nav=true,beacon=false,strobe=false})=>{const n=t%1.2;lights.l.visible=lights.r.visible=lights.t.visible=nav;lights.b.visible=beacon&&n<.12;lights.b2.visible=beacon&&n>.6&&n<.72;lights.s1.visible=lights.s2.visible=strobe&&(n<.06||n>.16&&n<.22)}
 const beams=[beam(body,-tpl.R*1.3,tpl.FB+.5,-tpl.L*.17),beam(body,tpl.R*1.3,tpl.FB+.5,-tpl.L*.17),beam(body,0,tpl.FB*.55,-tpl.L*.36)]
 // k: 0 zhasnuto, 1 pojezdové, 2 přistávací
 root.userData.shine=(k,cam,night,fov=34)=>{if(!k){for(const b of beams)b.visible=false;return}const d=bq.copy(cam).sub(root.position).length();bf.set(0,0,-1).applyQuaternion(root.quaternion);const c=bf.dot(bq.divideScalar(d||1)),a=clamp((c-.35)/.6)**2*(.55+.45*night)*clamp(1.25-d/9000,.12,1);beams.forEach((b,i)=>{b.visible=a>.01&&(k>1||i===2);b.scale.setScalar((i===2?.8:1.15)*(1.6+d*2*Math.tan(fov*Math.PI/360)*(.034+.026*night)));b.material.opacity=a})}
 root.userData.blink(0,{});return root
}
// směr nosu (dx, dz) → otočení kolem svislé osy
export const facing=(dx,dz)=>Math.atan2(-dx,-dz)
