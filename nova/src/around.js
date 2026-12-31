import * as T from 'three'
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
import {V,G,reseed,rnd} from './kit.js'
import {teren,pata} from './teren.js'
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
function lid(list,uv,mat){const P=[],U=[];for(const {pts,h} of list){const s=new T.ShapeGeometry(new T.Shape(pts.map(p=>new T.Vector2(p[0],-p[1])))).toNonIndexed(),a=s.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),z=-a.getY(i);P.push(x,h,z);U.push(...uv(x,z))}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.computeVertexNormals();const o=new T.Mesh(g,mat);o.castShadow=o.receiveShadow=true;return o}
export function buildAround(scene,data,field){
 const W=new Walls(),near=[],far=[],K=[[421.6,-230.9],[399.9,-365.6]],ma=b=>K.some(q=>Math.hypot(b.p[0]-q[0],b.p[1]-q[1])<1.5) // hotel a parkovací dům C mají vlastní modely, poznají se podle prvního bodu půdorysu
 for(const b of data.b){const pts=[];if(ma(b)||b.p[0]>310&&b.p[0]<350&&b.p[1]>-142&&b.p[1]<-100)continue;for(let i=0;i<b.p.length;i+=2)pts.push([b.p[i],b.p[i+1]]);const z0=pata(pts),z1=Math.max(...pts.map(p=>teren(...p))),h=(z1-z0<1.2?z1:(z0+z1)/2)+b.h;W.ring(pts,z0,h,b.k);const inMid=pts.every(p=>p[0]>-118&&p[0]<558&&p[1]>-418&&p[1]<238);(inMid?near:far).push({pts,h})}
 scene.add(W.mesh(facade()),lid(near,field.midUV,field.midM),lid(far,field.farUV,field.farM))
 // lesy: koruny stromů jako instance
 const t=[];for(let i=0;i<data.t.length;i+=3)if(!(data.t[i]>404&&data.t[i]<560&&data.t[i+1]>-516&&data.t[i+1]<-200))t.push(data.t[i],data.t[i+1],data.t[i+2]) // u hotelu a parkovacího domu jsou stromy podle snímku
 const N=t.length/3,ge=mergeVertices(new T.IcosahedronGeometry(1,1).deleteAttribute('uv').deleteAttribute('normal')),pp=ge.attributes.position;reseed(4);for(let i=0;i<pp.count;i++){const v=V(pp.getX(i),pp.getY(i),pp.getZ(i)),q=1+.22*Math.sin(v.x*5+v.y*3)*Math.cos(v.z*4);pp.setXYZ(i,v.x*q,v.y*q,v.z*q)}ge.computeVertexNormals()
 const tm=new T.MeshStandardMaterial({color:0xffffff,roughness:1,envMapIntensity:.55});const m=new T.Matrix4(),c=new T.Color(),pole=new Map(),kde=[],trees={userData:{}}
 for(let i=0;i<N;i++){const h=t[i*3+2],r=h*rnd(.34,.55),k=Math.floor(t[i*3]/1500)+','+Math.floor(t[i*3+1]/1500);m.compose(V(t[i*3],h*.5+teren(t[i*3],t[i*3+1]),t[i*3+1]),new T.Quaternion().setFromAxisAngle(V(0,1,0),rnd(0,6.3)),V(r,h*.56,r));if(!pole.has(k))pole.set(k,[]);pole.get(k).push([i,m.clone()])}
 // po čtvercích 1,5 km, ať se nekreslí lesy za zády
 for(const l of pole.values()){const im=new T.InstancedMesh(ge,tm,l.length);l.forEach(([i,q],j)=>{im.setMatrixAt(j,q);kde[i]=[im,j]});im.computeBoundingSphere();scene.add(im)}
 trees.userData.paint=w=>{reseed(9);for(let i=0;i<N;i++){const e=rnd();c.setRGB(...(w>.5&&e<.62?[.085+.03*rnd(),.066+.02*rnd(),.045]:[.030+.02*rnd(),.050+.025*rnd(),.020+.01*rnd()]));const [im,j]=kde[i];im.setColorAt(j,c);im.instanceColor.needsUpdate=true}};trees.userData.paint(1);return{trees}
}
