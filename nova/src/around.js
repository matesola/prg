import * as T from 'three'
import {V,Kit,MAT as M,G,skin,glass,reseed,rnd,clamp} from './kit.js'
// Terminál 2, spojovací hala, věž a zbytek letiště. Výšky z výškového modelu ČÚZK, půdorysy z ortofota a OpenStreetMap.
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
 const W=new Walls(),near=[],far=[]
 for(const b of data.b){const pts=[];for(let i=0;i<b.p.length;i+=2)pts.push([b.p[i],b.p[i+1]]);W.ring(pts,0,b.h,b.k);const inMid=pts.every(p=>p[0]>-118&&p[0]<558&&p[1]>-418&&p[1]<238);(inMid?near:far).push({pts,h:b.h})}
 // Terminál 2 po blocích podle výškového modelu
 const R=(a,b,c,d,y0,y1,k=0)=>{const pts=[[a,c],[b,c],[b,d],[a,d]];W.ring(pts,y0,y1,k);near.push({pts,h:y1})}
 R(222,304,-100,-28,0,13.2);R(238,300,-28,40,0,15);R(268,284,-31,24,15,21.4);R(284,302,-28,26,15,18.8);R(302,493,0,28,0,19.2);R(302,493,28,46,0,14.2);R(308,492,-100,-70,0,6.6)
 for(const u of [290,341,382,428,476])R(u-4.5,u+4.5,46,62,4.2,8.6)
 const curved=(u0,u1,prof)=>{const P=[];for(let i=1;i<prof.length;i++){const a=prof[i-1],b=prof[i];P.push(u0,a[1],a[0],u0,b[1],b[0],u1,b[1],b[0],u0,a[1],a[0],u1,b[1],b[0],u1,a[1],a[0])}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.computeVertexNormals();return g}
 const k=new Kit()
 // hlavní hala: střecha stoupá od příjezdu k ploše
 const prof=[[-72,18.6],[-66,20.2],[-56,22.8],[-46,24.6],[-36,25.8],[-24,26.3],[-10,26],[0,25.2],[3,24.8]];k.add(M.roof,curved(303,494,prof));k.box(M.alu,398.5,24.6,3,191,.5,.4);k.box(M.alu,398.5,18.5,-72,191,.5,.4);W.ring([[305,-68],[492,-68],[492,1],[305,1]],0,19.2,0);W.ring([[305,-1],[492,-1],[492,1],[305,1]],19.2,24.7,0)
 for(const u of [305,492]){const s=new T.Shape([new T.Vector2(68,19),...prof.slice(1,-1).map(p=>new T.Vector2(-p[0],p[1]-.1)),new T.Vector2(-1,19)]);const g=new T.ShapeGeometry(s);g.rotateY(Math.PI/2);k.add(M.panelZ,g,new T.Matrix4().makeTranslation(u,0,0));const g2=g.clone();g2.index.array.reverse();k.add(M.panelZ,g2,new T.Matrix4().makeTranslation(u,0,0))}
 // spojovací hala: žebrovaná klenba s devíti světlíky
 {const P=[],n=20;const arc=a=>[213+12.5+Math.cos(a)*-13.2,15.4+Math.sin(a)*6];for(let i=0;i<n;i++){const [x0,y0]=arc(i/n*Math.PI),[x1,y1]=arc((i+1)/n*Math.PI);P.push(x0,y0,-23,x0,y0,27,x1,y1,27,x0,y0,-23,x1,y1,27,x1,y1,-23)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.computeVertexNormals();k.add(M.roofEnd,g)
  for(let j=0;j<9;j++){const z=-20+j*5.4;for(let i=4;i<n-4;i++){const [x0,y0]=arc(i/n*Math.PI),[x1,y1]=arc((i+1)/n*Math.PI);k.bar(M.screen,V(x0,y0+.12,z),V(x1,y1+.12,z),1.5,.1);k.bar(M.alu,V(x0,y0+.14,z-.8),V(x1,y1+.14,z-.8),.14,.16);k.bar(M.alu,V(x0,y0+.14,z+.8),V(x1,y1+.14,z+.8),.14,.16)}}
  for(const z of [-22.9,26.9]){const s=new T.Shape();s.moveTo(212.6,15.4);for(let i=0;i<=n;i++){const [x,y]=arc(i/n*Math.PI);s.lineTo(x,y)}const g2=new T.ShapeGeometry(s),back=g2.clone();back.index.array.reverse();k.add(M.turq,g2,new T.Matrix4().makeTranslation(0,0,z));k.add(M.turq,back,new T.Matrix4().makeTranslation(0,0,z));k.box(M.inWall,225.5,16,z*.97,24,4,.1)}
  W.ring([[213,-23],[238.5,-23],[238.5,27],[213,27]],0,15.4,0)}
 // řídicí věž: dřík, dvě rozšířená podlaží, prosklená kabina
 {const x=330,z=-117;W.ring([[x-15,z-9],[x+14,z-9],[x+14,z+9],[x-15,z+9]],0,29,0);near.push({pts:[[x-15,z-9],[x+14,z-9],[x+14,z+9],[x-15,z+9]],h:29});const o=(y,r0,r1,h,m)=>k.cyl(m,x,y+h/2,z,r0,r1,h,8,Math.PI/8)
  o(29,4.6,4.6,8,M.panel);o(37,4.8,6.6,1.6,M.alu);o(38.6,6.6,6.6,.5,M.white);o(39.1,5.4,5.4,2,M.panel);o(41.1,5.6,6.9,.8,M.alu);o(41.9,5.7,6.7,3.2,M.screen);o(41.9,3.2,3.2,3.1,M.inWall);o(45.1,7.1,6.8,.6,M.white);o(45.7,4,3.6,1.2,M.alu);k.cyl(M.white,x,49,z,.12,.05,5,8);k.box(M.redLamp,x,51.6,z,.3,.3,.3)
  for(let a=0;a<8;a++)k.bar(M.white,V(x+Math.sin(a*Math.PI/4+.39)*5.7,41.9,z+Math.cos(a*Math.PI/4+.39)*5.7),V(x+Math.sin(a*Math.PI/4+.39)*6.7,45.1,z+Math.cos(a*Math.PI/4+.39)*6.7),.13);o(44.9,4.8,4.8,.06,M.lampLow)}
 k.build(scene);scene.add(W.mesh(facade()),lid(near,field.midUV,field.midM),lid(far,field.farUV,field.farM))
 // lesy: koruny stromů jako instance
 const t=data.t,N=t.length/3,ge=new T.IcosahedronGeometry(1,1),pp=ge.attributes.position;reseed(4);for(let i=0;i<pp.count;i++){const v=V(pp.getX(i),pp.getY(i),pp.getZ(i)),q=1+.22*Math.sin(v.x*5+v.y*3)*Math.cos(v.z*4);pp.setXYZ(i,v.x*q,v.y*q,v.z*q)}ge.computeVertexNormals()
 const tm=new T.MeshStandardMaterial({color:0xffffff,roughness:1,envMapIntensity:.55});const im=new T.InstancedMesh(ge,tm,N),m=new T.Matrix4(),c=new T.Color();im.userData.paint=w=>{reseed(9);for(let i=0;i<N;i++){const e=rnd();c.setRGB(...(w>.5&&e<.62?[.085+.03*rnd(),.066+.02*rnd(),.045]:[.030+.02*rnd(),.050+.025*rnd(),.020+.01*rnd()]));im.setColorAt(i,c)}im.instanceColor.needsUpdate=true}
 for(let i=0;i<N;i++){const h=t[i*3+2],r=h*rnd(.34,.55);m.compose(V(t[i*3],h*.5,t[i*3+1]),new T.Quaternion().setFromAxisAngle(V(0,1,0),rnd(0,6.3)),V(r,h*.56,r));im.setMatrixAt(i,m)}im.frustumCulled=false;im.userData.paint(1);scene.add(im);return{trees:im}
}
