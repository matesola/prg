import * as T from 'three'
import {V,G,clamp} from './kit.js'
// Fotka letadla na holo kartu: skutečný model ve svém nátěru a v aktuálním světle, vyfocený z jedenadvaceti úhlů.
// Při naklonění karty se úhly střídají jako u lentikulárního obrázku. Fotí se po jednom úhlu za snímek, ať se obraz nezadrhne.
export const UHLU=21,FW=640,FH=430,ROZSAH=.62
let A,B,N,quad,flat,cam
const tisk=()=>new T.ShaderMaterial({depthTest:false,depthWrite:false,blending:T.NoBlending,uniforms:{t:{value:null},e:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 u;uniform sampler2D t;uniform float e;void main(){vec4 c=texture2D(t,u);float a=clamp(c.a,0.,1.);vec3 x=a>.003?c.rgb/a:vec3(0.);x*=e;
 x=mat3(.88,.045,.028,.095,.91,.09,.025,.045,.882)*x;x=clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);float l=dot(x,vec3(.299,.587,.114));x=mix(vec3(l),x,1.2);x=pow(clamp(x,0.,1.),vec3(1./2.2));x=mix(x,x*x*(3.-2.*x),.25);gl_FragColor=vec4(x,a);}`})
function priprav(){A=new T.WebGLRenderTarget(FW,FH,{type:T.HalfFloatType,samples:4});B=new T.WebGLRenderTarget(FW,FH,{type:T.UnsignedByteType,depthBuffer:false});N=new T.WebGLRenderTarget(64,43,{type:T.UnsignedByteType,depthBuffer:false});quad=new T.Mesh(new T.PlaneGeometry(2,2),tisk());quad.frustumCulled=false;flat=new T.Scene();flat.add(quad);cam=new T.PerspectiveCamera(17,FW/FH,1,900);cam.layers.set(1)}
export class Fotograf{
 constructor(R,S,L,lab){Object.assign(this,{R,S,L,lab});this.fronta=null}
 // vyfotí jeden úhel do cíle A; nic jiného než letadlo a světla není ve vrstvě 1
 uhel(p,i){const{R,S}=this,u=p.userData,L=u.L,SP=u.SP||L,H=u.tpl.HH||12,a=(i/(UHLU-1)-.5)*ROZSAH-.62,el=.13;
  p.updateMatrixWorld(true);const st=V(0,H*.40,-L*.02).applyMatrix4(p.matrixWorld);if(!this.d){/* odstup, ze kterého se letadlo vejde do záběru ze všech úhlů */const b=[[0,H*.4,-L/2],[0,H,L/2-1],[0,H*.3,L/2],[-SP/2,H*.35,L*.08],[SP/2,H*.35,L*.08],[0,0,-L*.35]];let d=0;const ty=Math.tan(cam.fov*Math.PI/360),tx=ty*cam.aspect;for(const w of[-.62-ROZSAH/2,-.62,-.62+ROZSAH/2]){const f=V(Math.sin(w)*Math.cos(el),Math.sin(el),-Math.cos(w)*Math.cos(el)),r=V(0,1,0).cross(f).normalize(),n=f.clone().cross(r);for(const q of b){const v=V(q[0],q[1]-H*.4,q[2]+L*.02);d=Math.max(d,v.dot(f)+Math.max(Math.abs(v.dot(r))/tx,Math.abs(v.dot(n))/ty))}}this.d=d*.95}
  const o=V(Math.sin(a)*Math.cos(el),Math.sin(el),-Math.cos(a)*Math.cos(el)).applyQuaternion(p.quaternion).multiplyScalar(this.d);cam.position.copy(st).add(o);cam.lookAt(st);cam.updateMatrixWorld();cam.updateProjectionMatrix();const sj=u.stroj,ld=sj?.lod;if(sj&&ld!==0&&sj.detailne?.())sj.setLod(0)
  S.traverse(q=>{if(q.isLight)q.layers.enable(1)});p.traverse(q=>q.layers.enable(1));
  // v noci by letadlo mimo reflektory bylo černá skvrna, fotograf si proto přisvítí
  const h=S.children.find(q=>q.isHemisphereLight),n=G.night.value,z=h&&[h.intensity,h.color.clone(),h.groundColor.clone()];if(h&&n>.2){h.intensity=Math.max(h.intensity,.75);h.color.setRGB(.80,.88,1);h.groundColor.setRGB(.55,.5,.45)}
  const sh=R.shadowMap.needsUpdate,ma=S.matrixWorldAutoUpdate,fd=S.fog?.density,cc=R.getClearAlpha(),bl=[];R.shadowMap.needsUpdate=false;S.matrixWorldAutoUpdate=false;if(S.fog)S.fog.density=0;p.traverse(q=>{if(q.isSprite&&q.visible){q.visible=false;bl.push(q)}});R.setClearColor(0,0);R.setRenderTarget(A);R.clear();R.render(S,cam);S.matrixWorldAutoUpdate=ma;R.shadowMap.needsUpdate=sh;if(S.fog)S.fog.density=fd;for(const q of bl)q.visible=true;if(h){h.intensity=z[0];h.color.copy(z[1]);h.groundColor.copy(z[2])}R.setClearColor(0,cc);/* hned z vrstvy ven, jinak by letadlo zůstalo v záběru i sousedům, kteří se fotí po něm */p.traverse(q=>q.layers.disable(1));if(sj&&ld!==0&&sj.lod===0)sj.setLod(ld)}
 vyvolej(cil,e){quad.material.uniforms.t.value=A.texture;quad.material.uniforms.e.value=e;this.R.setRenderTarget(cil);this.R.render(flat,cam0);}
 // done(i, ImageData) přijde pro každý úhel zvlášť, první je prostřední
 fot(p,done){if(!A)priprav();this.d=0;this.fronta={p,done,i:0,e:0,id:(this.id=(this.id||0)+1)}}
 zrus(){this.fronta=null;this.id=(this.id||0)+1}
 krok(){const f=this.fronta;if(!f||f.cte||!f.p.visible)return;/* kdo zrovna není ve scéně, na toho se počká */const s=(UHLU-1)/2,k=f.i===0?s:f.i%2?s-(f.i+1)/2:s+f.i/2,{R}=this;const u=f.p.userData;if(f.i===0&&u.stroj?.detailne&&!u.stroj.detailne()&&(f.cekal=(f.cekal||0)+1)<70)return;/* podrobný model se teprve stahuje */this.uhel(f.p,k)
  if(!f.e){f.e=.62;this.vyvolej(N,f.e);const b=new Uint8Array(64*43*4);R.readRenderTargetPixels(N,0,0,64,43,b);let l=0,n=0;for(let i=0;i<b.length;i+=4)if(b[i+3]>200){l+=(b[i]*.3+b[i+1]*.59+b[i+2]*.11)/255;n++}/* prázdný záběr (letadlo ještě není ve scéně) se neměří, expozice by vyletěla na maximum a celá karta by byla bílá */if(n<20&&(f.prazdno=(f.prazdno||0)+1)<150){f.e=0;R.setRenderTarget(null);return}l/=n||1;f.e=clamp(.62*Math.pow(.60/Math.max(l,.02),1.7),.3,14)}
  this.vyvolej(B,f.e);const b=new Uint8Array(FW*FH*4),id=f.id;f.cte=true;const hot=()=>{f.cte=false;if(this.id!==id)return;const d=new Uint8ClampedArray(FW*FH*4);for(let y=0;y<FH;y++)d.set(b.subarray((FH-1-y)*FW*4,(FH-y)*FW*4),y*FW*4);f.done(k,new ImageData(d,FW,FH));if(++f.i>=UHLU)this.fronta=null};R.readRenderTargetPixelsAsync(B,0,0,FW,FH,b).then(hot,()=>{this.fronta=null});R.setRenderTarget(null)}
}
const cam0=new T.OrthographicCamera(-1,1,1,-1,0,1)
