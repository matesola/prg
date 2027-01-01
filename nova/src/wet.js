import * as T from 'three'
import {G} from './kit.js'
// Mokrá plocha: scéna zrcadlená podle země do poloviční textury, kterou si zem rozmaže svisle jako asfalt za deště. Za sucha se nic z toho nekreslí.
export const WET={tM:{value:null},mirror:{value:new T.Matrix4()},on:{value:0}}
// Při kreslení odrazu nesmí nic číst texturu, do které se právě kreslí. Vypnout příspěvek nestačí, sampler zůstává navázaný,
// proto se na tu chvíli podstrčí prázdná. Z odrazu se vynechává jen to, co leží v rovině země.
const NIC=new T.DataTexture(new Uint8Array(4),1,1);NIC.needsUpdate=true
export class Mirror{
 constructor(R,S,plane){this.R=R;this.S=S;this.plane=plane;this.t=new T.WebGLRenderTarget(8,8,{type:T.HalfFloatType,samples:0});WET.tM.value=NIC;this.c=new T.PerspectiveCamera();this.c.matrixAutoUpdate=false;this.b=new T.Color()}
 // k: síla odrazu; z velké výšky je na zemi vidět jen obloha, odraz se plynule ztratí a nekreslí se
 render(C,w,h,k=1){if(k<=.01){WET.on.value=0;WET.tM.value=NIC;return}const {R,S,c}=this;const W=Math.max(8,w>>1),H=Math.max(8,h>>1);if(this.t.width!==W||this.t.height!==H)this.t.setSize(W,H)
  C.updateMatrixWorld();const m=C.matrixWorld.clone().premultiply(new T.Matrix4().makeScale(1,-1,1)).multiply(new T.Matrix4().makeScale(1,-1,1));c.matrixWorld.copy(m);c.matrixWorldInverse.copy(m).invert();c.matrix.copy(m);c.matrixWorldAutoUpdate=false;c.projectionMatrix.copy(C.projectionMatrix);c.projectionMatrixInverse.copy(C.projectionMatrixInverse)
  WET.mirror.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)
  const cil=R.getRenderTarget(),a=R.getClearAlpha(),bg=R.getClearColor(this.b).clone(),vid=this.plane.map(g=>g.visible);let ok=false
  WET.on.value=0;WET.tM.value=NIC;for(const g of this.plane)g.visible=false
  try{R.setClearColor(0,0);R.setRenderTarget(this.t);R.clear();R.render(S,c);ok=true}
  finally{R.setRenderTarget(cil);R.setClearColor(bg,a);this.plane.forEach((g,i)=>g.visible=vid[i]);if(ok){WET.tM.value=this.t.texture;WET.on.value=k}}}
}
// Kapky a vločky v krabici kolem kamery
export function precipitation(S){
 const N=2600,P=new Float32Array(N*6),K=new Float32Array(N*2);for(let i=0;i<N;i++){const x=Math.random(),y=Math.random(),z=Math.random();P.set([x,y,z,x,y,z],i*6);K.set([0,1],i*2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('k',new T.BufferAttribute(K,1))
 const u={time:G.time,night:G.night,col:{value:new T.Color()},snow:{value:0},wind:{value:1.2}}
 const vs=pt=>`${pt?'':'attribute float k;'}uniform float time,snow,wind;varying float f;const vec3 B=vec3(46.,20.,46.);void main(){vec3 v=${pt?'vec3(wind*.6+sin(position.x*40.+time)*.4,-1.3,cos(position.z*40.+time)*.4)':'vec3(wind*1.6,-9.5,.6)'};vec3 p=position*B+v*time;vec3 o=cameraPosition-B*.5;p=mod(p-o,B)+o;${pt?'':'p+=v*.045*k;'}vec4 q=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;float d=-q.z;f=smoothstep(.6,3.,d)*(1.-smoothstep(14.,23.,d));${pt?'gl_PointSize=clamp(26./d,1.,7.);':''}}`
 const mk=(pt)=>new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,vertexShader:vs(pt),fragmentShader:`varying float f;uniform vec3 col;void main(){${pt?'float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;gl_FragColor=vec4(col*1.6,f*.75*(1.-d*d));':'gl_FragColor=vec4(col,f*.30);'}}`})
 const rain=new T.LineSegments(g,mk(false)),snow=new T.Points(g,mk(true));for(const o of [rain,snow]){o.frustumCulled=false;o.visible=false;o.renderOrder=8;o.layers.set(0);o.userData.stale=1;S.add(o)}
 return{set(wx,low,n){rain.visible=!!wx.rain;snow.visible=!!wx.snow;u.col.value.setRGB(...low.map((v,i)=>v*.9+n*[.55,.47,.36][i]));u.wind.value=Math.min(6,(wx.wind||2)*.3)},hide(h){this.h=h;if(h){this.s=[rain.visible,snow.visible];rain.visible=snow.visible=false}else[rain.visible,snow.visible]=this.s}}
}
