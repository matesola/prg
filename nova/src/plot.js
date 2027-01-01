import * as T from 'three'
import {V,Kit,MAT as M,G,sama} from './kit.js'
import {teren} from './teren.js'
import {run,AXIS} from './runway.js'
// Oplocení letiště: trasa z OpenStreetMap (ODbL, nova/tools/plot.py), podoba podle fotografií od valů: modré sloupky po třech metrech, pletivo na betonovém soklu,
// nahoře véčko se spirálou žiletkového drátu a bílé cedule. Výšky jsou odhadnuté proti lidem na fotce. Celý plot je jedno kreslení, sloupky jako tvar jen do 170 m.
// dlouhé sklo: plot těsně před fotografem se v teleobjektivu rozpustí, tady se proto ztratí stejně plynule, jak se zužuje záběr
const SKLO={value:1}
const KROK=3,VYS=2.3,DO=170
const sit=()=>{const m=new T.MeshStandardMaterial({roughness:.7,metalness:.1,transparent:true,depthWrite:false,side:T.DoubleSide,envMapIntensity:.7})
 m.onBeforeCompile=s=>{s.uniforms.sklo=SKLO;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 at;varying vec3 vP;varying float vD;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=at;').replace('#include <project_vertex>','#include <project_vertex>\nvD=-mvPosition.z;')
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vP;varying float vD;uniform float sklo;
// pokrytí čáry o poloviční šířce w ve vzdálenosti d, když jeden bod obrazu měří f
float cara(float d,float w,float f){return clamp((w-d)/f+.5,0.,1.)*min(1.,2.*w/f);}`).replace('#include <color_fragment>',`#include <color_fragment>
  {float x=vP.x,y=vP.y,f=max(length(vec2(dFdx(x),dFdy(x))),length(vec2(dFdx(y),dFdy(y))))+1e-4,fx=fwidth(x)+1e-4,fy=fwidth(y)+1e-4,a=0.;vec3 c=vec3(.30,.34,.33);
   float sl=abs(fract(x/${KROK}.+.5)-.5)*${KROK}.;
   if(vP.z>.5){float u=vP.z-1.;/* brána: modrý rám a svislé tyče */float t=cara(abs(fract(x/.13)-.5)*.13,.014,fx),r=max(cara(abs(y-.12),.045,fy),max(cara(abs(y-2.2),.045,fy),cara(abs(y-1.15),.03,fy)));a=y<2.28&&y>.06?max(t,r):0.;c=vec3(.022,.055,.14);}
   else{
    if(y<.2){a=1.;c=vec3(.42,.41,.38)*(.82+.18*step(.02,sl));}
    else if(y<${VYS}){vec2 q=vec2(x+y,x-y)/.062;vec2 d=abs(fract(q)-.5)*.062;float bl=max(cara(d.x,.0016,f),cara(d.y,.0016,f));a=mix(bl,.15,smoothstep(.25,.8,f/.062));a=max(a,max(cara(abs(y-.26),.003,fy),max(cara(abs(y-1.25),.003,fy),cara(abs(y-2.27),.003,fy))));}
    else{float d=9.;for(int i=-1;i<2;i++){float e=(floor(x/.27)+float(i)+.5)*.27;d=min(d,abs(length(vec2(x-e,(y-2.55)*1.02))-.215));}a=mix(cara(d,.0035,f),.15*smoothstep(.30,.05,abs(y-2.55)),smoothstep(.05,.16,f));c=vec3(.46,.48,.49);}
    float p=y<${VYS}?cara(sl,.032,fx):0.;if(y>.2&&p>.01){c=mix(c,vec3(.022,.055,.14),p/max(p+a*(1.-p),.001));a=max(a,p);}
   }
   a*=mix(mix(.10,1.,smoothstep(45.,150.,vD)),1.,sklo);
   if(a<.01)discard;diffuseColor=vec4(c,a);}`)}
 m.customProgramCacheKey=()=>'plot';return m}
function cedule(){const c=document.createElement('canvas');c.width=256;c.height=160;const q=c.getContext('2d');q.fillStyle='#f3f4f1';q.fillRect(0,0,256,160);q.fillStyle='#b3211c';q.fillRect(0,0,256,42);q.fillStyle='#fff';q.textAlign='center';q.textBaseline='middle';q.font='800 26px Overpass,Arial,sans-serif';q.fillText('ZÁKAZ VSTUPU',128,23);q.fillStyle='#1b2a55';q.font='700 21px Overpass,Arial,sans-serif';q.fillText('Neveřejný prostor letiště',128,72);q.font='600 19px Overpass,Arial,sans-serif';q.fillText('Restricted area',128,104);q.fillText('No entry',128,132);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
export class Plot{
 constructor(scene,data){
  const P=[],A=[],N=[],I=[],beton=new Kit(),st=[],ce=[];let posl=-99
  const kus=(a,b,x0,x1,br)=>{const n=P.length/3,dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;for(const[q,x]of[[a,x0],[b,x1]]){const y=teren(q[0],q[1]);for(const h of[-.12,2.84]){P.push(q[0],y+h,q[1]);A.push(x,h,br);N.push(-dz/l,0,dx/l)}}I.push(n,n+2,n+1,n+1,n+2,n+3)}
  for(const[z,p,g]of data){const pts=[];for(let i=0;i<p.length;i+=2)pts.push([p[i]/10,p[i+1]/10]);const br=[];for(let i=0;i<g.length;i+=2)br.push([g[i]/10,g[i+1]/10]);let x=0
   for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.05)continue;const u=(b[0]-a[0])/L,w=(b[1]-a[1])/L,q=t=>[a[0]+u*t,a[1]+w*t]
    if(z===1){const n=Math.ceil(L/12);for(let j=0;j<n;j++){const s=L*j/n,e=L*(j+1)/n,m=q((s+e)/2),y=Math.min(teren(...q(s)),teren(...q(e)));beton.box(M.concrete,m[0],y+1.15,m[1],.16,2.6,e-s+.02,Math.atan2(u,w))}continue}
    // místa bran na tomhle úseku
    const B=br.map(c=>(c[0]-a[0])*u+(c[1]-a[1])*w).filter((t,j)=>t>-1&&t<L+1&&Math.abs((br[j][0]-a[0])*w-(br[j][1]-a[1])*u)<1.3).map(t=>[Math.max(0,t-3),Math.min(L,t+3)]).sort((m,n)=>m[0]-n[0]);let t=0
    const plot_=(s,e)=>{const n=Math.max(1,Math.ceil((e-s)/12));for(let j=0;j<n;j++)kus(q(s+(e-s)*j/n),q(s+(e-s)*(j+1)/n),x+s+(e-s)*j/n,x+s+(e-s)*(j+1)/n,0);for(let k=Math.ceil((x+s)/KROK);k*KROK<=x+e;k++){const r=k*KROK-x,c=q(r);st.push([c[0],c[1],Math.atan2(w,-u)]);if(x+r-posl>57&&e-s>20){posl=x+r;const d=q(r+KROK/2);{let n=[-w,u],bd=1e9,bp=null;for(const o of[0,1]){const l=run(o,0),t=AXIS[o][2],a=Math.max(0,Math.min(3700,(d[0]-l[0])*Math.cos(t)+(d[1]-l[1])*Math.sin(t))),p=run(o,a),r=Math.hypot(p[0]-d[0],p[1]-d[1]);if(r<bd){bd=r;bp=p}}if(n[0]*(d[0]-bp[0])+n[1]*(d[1]-bp[1])<0)n=[w,-u];ce.push([d[0],d[1],Math.atan2(n[0],n[1])])}}}}
    for(const[s,e]of B){if(s>t+.1)plot_(t,s);kus(q(s),q(e),0,e-s,1);t=Math.max(t,e)}if(L>t+.1)plot_(t,L);x+=L}posl=-99}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('at',new T.Float32BufferAttribute(A,3));g.setIndex(I);const o=new T.Mesh(g,sit());o.frustumCulled=false;o.renderOrder=2;o.receiveShadow=true;o.raycast=()=>{};o.name='plot';scene.add(o);const bg=new T.Group();bg.name='stavby';beton.build(bg,{cast:false});scene.add(bg)
  // sloupek s véčkem
  const k=new Kit(),modra=new T.MeshStandardMaterial({color:0x284169,roughness:.45,metalness:.15});k.cyl(modra,0,VYS/2,0,.03,.03,VYS,6,0,0,0,true);for(const e of[-1,1])k.bar(modra,V(0,VYS-.03,0),V(0,VYS+.42,e*.34),.035,.02);const gr=new T.Group();k.build(gr,{cast:false});const sg=gr.children[0].geometry,mat=modra.clone();mat.onBeforeCompile=s=>{s.uniforms.sklo=SKLO;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float sklo;').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.xz*=max(sklo,smoothstep(30.,110.,distance(instanceMatrix[3].xyz,cameraPosition)));')};mat.customProgramCacheKey=()=>'sloupek'
  sg.deleteAttribute('ma');this.sl=new T.InstancedMesh(sama(sg),mat,420);this.cd=new T.InstancedMesh(new T.PlaneGeometry(.92,.575),new T.MeshStandardMaterial({map:cedule(),roughness:.5}),40)
  for(const i of[this.sl,this.cd]){i.count=0;i.visible=false;i.frustumCulled=false;i.receiveShadow=true;i.raycast=()=>{};i.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(i)}
  const mr=l=>{const m=new Map();for(const q of l){const c=Math.floor(q[0]/100)+','+Math.floor(q[1]/100);m.has(c)?m.get(c).push(q):m.set(c,[q])}return m};this.st=mr(st);this.ce=mr(ce);this.kde=V(1e9,0,0);this.pocet=[st.length,ce.length,I.length/3]}
 // kolem kamery se sloupky a cedule doplní jako tvar; přepočítá se, až když se kamera pohne o dvanáct metrů
 step(C){const c=C.position;{const q=Math.min(1,Math.max(0,(C.fov-4.4)/7));SKLO.value=q*q*(3-2*q)}if(Math.hypot(c.x-this.kde.x,c.z-this.kde.z,c.y-this.kde.y)<12)return;this.kde.copy(c);const m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),j=V(1,1,1),i0=Math.floor(c.x/100),k0=Math.floor(c.z/100)
  for(const[o,l,d,y]of[[this.sl,this.st,DO,0],[this.cd,this.ce,DO*1.5,1.55]]){const b=[];if(c.y<d)for(let i=-3;i<4;i++)for(let k=-3;k<4;k++)for(const s of l.get((i0+i)+','+(k0+k))||[]){const r=Math.hypot(s[0]-c.x,s[1]-c.z,c.y);if(r<d)b.push([r,s])}b.sort((a,z)=>a[0]-z[0]);const n=Math.min(b.length,o.instanceMatrix.count);for(let i=0;i<n;i++){const s=b[i][1];m.compose(V(s[0],teren(s[0],s[1])+y,s[1]),q.setFromEuler(e.set(0,s[2],0)),j);if(o===this.cd){const a=s[2],z=.035;m.elements[12]+=Math.sin(a)*z;m.elements[14]+=Math.cos(a)*z}o.setMatrixAt(i,m)}o.count=n;o.visible=n>0;o.instanceMatrix.needsUpdate=true}}
}
