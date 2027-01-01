import * as T from 'three'
import {V,G,reseed,rnd,sama} from './kit.js'
import {teren,pata} from './teren.js'
import {vVY} from './field.js'
import {DOMY} from './aviaticka.js'
import {TECH} from './domky.js'
import {SEVER,bezStromu} from './sever.js'
import {AXIS} from './runway.js'
import {naMoste} from './nadjezd.js'
import {bezRubu} from './green.js'
// Zbytek letiště: hrubší kulisa kolem prstu C a Terminálu 2. Výšky z výškového modelu ČÚZK, půdorysy z ortofota a OpenStreetMap.
// Fasáda kreslená ve shaderu: x = délka stěny, y = výška. Typ 0 terminál (pásy skla), 1 hala (plech), 2 dům (okna).
export function facade(){
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.5,metalness:.1});m.map=null
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{night:G.night,tN:G.noise});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 wall;varying vec4 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=wall;')
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vW;uniform float night;uniform sampler2D tN;float pane=0.,litUp=0.;')
  .replace('#include <color_fragment>',`#include <color_fragment>
  {float k=vW.z,x=vW.x,y=vW.y,H=vW.w,st=k<.5?4.6:k<1.5?6.5:3.3,mu=k<.5?1.5:k<1.5?3.:3.2,f=fwidth(x)+fwidth(y);vec2 c=vec2(floor(x/mu),floor(y/st));float h=fract(sin(dot(c,vec2(12.98,78.23))+H*3.1)*43758.5);
  float fy=fract(y/st),fx=fract(x/mu),lo=k<.5?.24:k<1.5?.62:.30,hi=k<.5?.86:k<1.5?.86:.78,wx=k<.5?.035:k<1.5?.03:.28;
  float e=max(f/st,.004);pane=smoothstep(lo-e,lo+e,fy)*(1.-smoothstep(hi-e,hi+e,fy));float ex=max(f/mu,.004);pane*=mix(1.-2.*wx,smoothstep(wx-ex,wx+ex,fx)*(1.-smoothstep(1.-wx-ex,1.-wx+ex,fx)),clamp(1.4-ex*3.,0.,1.));
  pane*=step(y,H-.9);if(k>.5&&k<1.5)pane*=step(.35,fract(sin(floor(x/30.)*91.7+H)*4375.5))*step(6.5,y);
  vec3 wallC=k<.5?vec3(.47,.50,.52):k<1.5?vec3(.40,.43,.45):mix(vec3(.40,.375,.335),vec3(.46,.46,.45),fract(H*7.3));
  wallC*=1.+(texture2D(tN,vW.xy*vec2(.05,.02)).r-.5)*.3;if(k>.5&&k<1.5)wallC*=1.-.18*smoothstep(.35,.5,abs(fract(x/1.1)-.5))*clamp(1.-f*2.,0.,1.);
  diffuseColor.rgb=mix(wallC,k<.5?vec3(.02,.055,.058):vec3(.025,.03,.035),pane);litUp=pane*(k<.5?.45+.55*step(.25,h):step(k<1.5?.45:.72,h))*(.5+.8*fract(h*17.));}`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.06,pane);').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.,.80,.54)*litUp*night*(vW.z<.5?.55:.4);')}
 m.customProgramCacheKey=()=>'fasada';return m
}
class Walls{constructor(){this.p=[];this.w=[]}
 ring(pts,y0,y1,kind){let len=0;const n=pts.length;let a=0;for(let i=0;i<n;i++){const p=pts[i],q=pts[(i+1)%n];a+=p[0]*q[1]-q[0]*p[1]}if(a<0)pts=pts.slice().reverse()
  for(let i=0;i<n;i++){const p=pts[i],q=pts[(i+1)%n],L=Math.hypot(q[0]-p[0],q[1]-p[1]),H=y1-y0;for(const [r,x,y] of [[p,0,0],[p,0,1],[q,L,1],[p,0,0],[q,L,1],[q,L,0]]){this.p.push(r[0],y0+y*H,r[1]);this.w.push(len+x,y*H,kind,H)}len+=L}}
 mesh(mat){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('wall',new T.Float32BufferAttribute(this.w,4));g.computeVertexNormals();const o=new T.Mesh(g,mat);o.castShadow=o.receiveShadow=true;return o}}
function lid(list,uv,mat){const P=[],U=[];for(const {pts,h,uv:vl} of list){const s=new T.ShapeGeometry(new T.Shape(pts.map(p=>new T.Vector2(p[0],-p[1])))).toNonIndexed(),a=s.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),z=-a.getY(i);P.push(x,h,z);U.push(...(vl||uv)(x,z))}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.computeVertexNormals();const o=new T.Mesh(g,mat);o.castShadow=o.receiveShadow=true;return o}
// Vizuální perimetr: domy a stromy stojí ve 3D jen do této vzdálenosti od drah a od jádra letiště (terminály, plochy, cargo, hangáry). Dál už je jen krajina se snímkem, opar a obzor.
export const PERIMETR=+(new URLSearchParams(location.search).get('perim')||900),JADRO=[-300,1150,-1500,350]
export const odLetiste=(u,w)=>{let d=Math.hypot(Math.max(JADRO[0]-u,0,u-JADRO[1]),Math.max(JADRO[2]-w,0,w-JADRO[3]));AXIS.forEach(([a,b,t],n)=>{const c=Math.cos(t),s=Math.sin(t),x=Math.min(Math.max((u-a)*c+(w-b)*s,0),n?3240:3709);d=Math.min(d,Math.hypot(u-a-x*c,w-b-x*s))});return d}
export function buildAround(scene,data,field){
 const W=new Walls(),near=[],far=[],vych=[],kol=[],stre=[],K=[[421.6,-230.9],[399.9,-365.6]],ma=b=>K.some(q=>Math.hypot(b.p[0]-q[0],b.p[1]-q[1])<1.5) // hotel a parkovací dům C mají vlastní modely, poznají se podle prvního bodu půdorysu
 for(const [n,b] of data.b.entries()){const pts=[];if(!b.h||odLetiste(b.p[0],b.p[1])>PERIMETR||DOMY.includes(n)||TECH.includes(n)||SEVER.includes(n)||ma(b)||b.p[0]>310&&b.p[0]<350&&b.p[1]>-142&&b.p[1]<-100)continue;for(let i=0;i<b.p.length;i+=2)pts.push([b.p[i],b.p[i+1]]);const z0=pata(pts),z1=Math.max(...pts.map(p=>teren(...p))),h=(z1-z0<1.2?z1:(z0+z1)/2)+b.h;W.ring(pts,z0,h,b.k);const inMid=pts.every(p=>p[0]>-118&&p[0]<558&&p[1]>-418&&p[1]<238);if(b.s){const [ax,ay,u0,w0]=b.s,R=data.sR;stre.push({pts,h,uv:(x,z)=>[(ax+(x-u0)/R)/data.sW,1-(ay+(z-w0)/R)/data.sH]});continue}(inMid?near:pts.every(p=>vVY(...p))?vych:pts.every(p=>field.vKO(...p))?kol:far).push({pts,h})}
 scene.add(W.mesh(facade()),lid(near,field.midUV,field.midM),lid(vych,field.vyUV,field.vyM),lid(kol,field.koUV,field.koM),lid(stre,field.koUV,field.strM),lid(far,field.farUV,field.farM))
 // lesy: koruny stromů jako instance
 const t=[];for(let i=0;i<data.t.length;i+=3)if(!(data.t[i]>404&&data.t[i]<560&&data.t[i+1]>-516&&data.t[i+1]<-200)&&!vVY(data.t[i],data.t[i+1])&&!naMoste(data.t[i],data.t[i+1])&&!bezStromu(data.t[i],data.t[i+1])&&odLetiste(data.t[i],data.t[i+1])<=PERIMETR)t.push(data.t[i],data.t[i+1],data.t[i+2]) // u hotelu, parkovacího domu a za Aviatickou jsou stromy podle snímku
 // koruna z patnácti trsů s listovým obrysem místo hladké koule: z dálky má stejnou kresbu jako stromy u silnic. V zimě totéž v barvě větviček.
 const N=t.length/3,ge=(()=>{const P=[],O=[],U=[],B=[],q=new T.Quaternion(),e=new T.Euler();reseed(4);for(let i=0;i<15;i++){const a=i*2.4,h=1-2*(i+.5)/15,o=Math.sqrt(1-h*h),d=V(Math.cos(a)*o,h,Math.sin(a)*o),c=V(d.x*.24,.60+d.y*.25,d.z*.24),s=rnd(.24,.31);q.setFromEuler(e.set(rnd(-.45,.45),a+rnd(-.6,.6),rnd(-.5,.5)));const X=V(s,0,0).applyQuaternion(q),Y=V(0,s,0).applyQuaternion(q);for(const[x,y]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){P.push(c.x+X.x*x+Y.x*y,c.y+X.y*x+Y.y*y,c.z+X.z*x+Y.z*y);O.push(d.x,d.y*.8+.35,d.z);U.push((x+1)/2,(y+1)/2)}}
  for(const r of[0,Math.PI/2]){const x=Math.cos(r)*.022,z=Math.sin(r)*.022;for(const[a,b]of[[-1,0],[1,0],[1,.5],[-1,0],[1,.5],[-1,.5]]){P.push(x*a,b,z*a);O.push(0,.3,1);U.push(.5,.5)}}
  for(let i=0;i<P.length/3;i++)B.push(...(i<90?[1,1,1]:[.8,.36,.73])) // kmen hnědý
  const g=new T.BufferGeometry();g.setAttribute('color',new T.Float32BufferAttribute(B,3));g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(O,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));return g})()
 const list=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const q=c.getContext('2d');reseed(29);for(let i=0;i<120;i++){const a=rnd(0,6.283),r=Math.sqrt(rnd())*52,g=rnd(.5,1)*255|0;q.fillStyle=`rgb(${g},${g},${g})`;q.beginPath();q.ellipse(64+Math.cos(a)*r,64+Math.sin(a)*r,rnd(6,11),rnd(4,7),rnd(0,3),0,6.3);q.fill()}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t})()
 const tm=bezRubu(new T.MeshStandardMaterial({map:list,vertexColors:true,alphaTest:.34,side:T.DoubleSide,roughness:1,envMapIntensity:.9}));const m=new T.Matrix4(),c=new T.Color(),pole=new Map(),kde=[],trees={userData:{}}
 for(let i=0;i<N;i++){const h=t[i*3+2],r=h*rnd(.95,1.35),k=Math.floor(t[i*3]/1500)+','+Math.floor(t[i*3+1]/1500);m.compose(V(t[i*3],teren(t[i*3],t[i*3+1])-.05,t[i*3+1]),new T.Quaternion().setFromAxisAngle(V(0,1,0),rnd(0,6.3)),V(r,h,r));if(!pole.has(k))pole.set(k,[]);pole.get(k).push([i,m.clone()])}
 // po čtvercích 1,5 km, ať se nekreslí lesy za zády
 for(const l of pole.values()){const im=new T.InstancedMesh(sama(ge),tm,l.length);l.forEach(([i,q],j)=>{im.setMatrixAt(j,q);kde[i]=[im,j]});im.computeBoundingSphere();scene.add(im)}
 // koruny podle období: 'z' zima (listnáče holé), 'j' jaro (světlá zeleň, část stromů kvete), 'p' podzim (žlutá, oranžová a rezavá), 'l' léto. Podíly jsou odhad, ne sčítání stromů.
 trees.userData.paint=w=>{reseed(9);for(let i=0;i<N;i++){const e=rnd(),r=rnd(),q=rnd();c.setRGB(...(w==='z'&&e<.62?[.21+.07*r,.17+.05*q,.13+.03*r]:w==='j'&&e<.62?(e<.09?[.58+.1*r,.48+.1*q,.50+.1*r]:[.13+.06*r,.23+.07*q,.055+.03*r]):w==='p'&&e<.62?(e<.24?[.36+.08*r,.27+.06*q,.05+.02*r]:e<.46?[.34+.08*r,.16+.04*q,.04+.02*r]:[.22+.05*r,.10+.03*q,.05+.01*r]):[.075+.05*r,.125+.06*q,.048+.022*r]));const [im,j]=kde[i];im.setColorAt(j,c);im.instanceColor.needsUpdate=true}};trees.userData.paint('l');return{trees}
}
