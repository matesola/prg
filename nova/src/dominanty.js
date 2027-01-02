// Co z letiště opravdu vyčnívá nad obzor: věže, komíny, chladicí věže, vodojemy, stožáry a vysoké domy na skutečných místech a ve skutečné výšce.
// Data: nova/src/data/dominanty.json z nova/tools/obzor/dominanty.py (ZABAGED, DMP 1G, RÚIAN). Změřené: poloha, výška, od jaké výšky je objekt z letiště vidět.
// Odhad: tvar (průměr komínů, stožár jako tenký hranol, vodojem, kostelní věž), barvy, horní část Žižkovského vysílače a členění Cukráku.
// Jeden díl, jedno kreslení, bez stínů. Opar podle vzdálenosti, svislý posun spolu s obzorem oblohy (dip), dálka nad 12 km stažená pod zadní rovinu kamery.
import * as T from 'three'
import DATA from './data/dominanty.json'
import {odLetiste,PERIMETR} from './around.js'
import OBZOR from './data/obzor.json'

const BARVA={komin:[.62,.60,.57],stozar:[.30,.31,.33],vez:[.50,.51,.52],kostel:[.72,.69,.62],vodojem:[.74,.75,.76],chladici:[.70,.69,.67],dum:[.72,.71,.68],ocel:[.56,.58,.60],beton:[.66,.65,.62],cervena:[.72,.16,.12],bila:[.86,.86,.84]}

export function buildDominanty(scene,air){
 const P=[],N=[],C=[],D=[]
 const troj=(a,b,c,col,d)=>{const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;for(const p of[a,b,c]){P.push(p[0],p[1],p[2]);N.push(nx,ny,nz);C.push(col[0],col[1],col[2]);D.push(d)}}
 // rotační těleso z prstenců [výška, poloměr], n stěn; nahoře zavřené
 const rot=(u,w,pr,n,col,d,a0=0)=>{for(let i=0;i+1<pr.length;i++){const[y0,r0]=pr[i],[y1,r1]=pr[i+1];for(let s=0;s<n;s++){const a=a0+s/n*6.2832,b=a0+(s+1)/n*6.2832,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b),A=[u+ca*r0,y0,w+sa*r0],B=[u+cb*r0,y0,w+sb*r0],E=[u+cb*r1,y1,w+sb*r1],F=[u+ca*r1,y1,w+sa*r1];troj(A,E,B,col,d);if(r1>.05)troj(A,F,E,col,d)}}
  const[y,r]=pr[pr.length-1];if(r>.3)for(let s=1;s+1<n;s++){const a=a0,b=a0+s/n*6.2832,c=a0+(s+1)/n*6.2832;troj([u+Math.cos(a)*r,y,w+Math.sin(a)*r],[u+Math.cos(c)*r,y,w+Math.sin(c)*r],[u+Math.cos(b)*r,y,w+Math.sin(b)*r],col,d)}}
 // kvádr a × b natočený o r, od y0 do y1
 const kvadr=(u,w,a,b,r,y0,y1,col,d)=>{const c=Math.cos(r),s=Math.sin(r),q=[[-a/2,-b/2],[a/2,-b/2],[a/2,b/2],[-a/2,b/2]].map(([x,z])=>[u+x*c-z*s,w+x*s+z*c]);for(let i=0;i<4;i++){const[x0,z0]=q[i],[x1,z1]=q[(i+1)%4];troj([x0,y0,z0],[x1,y1,z1],[x1,y0,z1],col,d);troj([x0,y0,z0],[x0,y1,z0],[x1,y1,z1],col,d)}troj([q[0][0],y1,q[0][1]],[q[2][0],y1,q[2][1]],[q[1][0],y1,q[1][1]],col,d);troj([q[0][0],y1,q[0][1]],[q[3][0],y1,q[3][1]],[q[2][0],y1,q[2][1]],col,d)}
 // profil od paty: seznam [výška nad patou, poloměr]; vrátí prstence nad výškou řezu (co je níž, kryje terén a zástavba)
 const nad=(prof,pata,rez)=>{const o=[];for(let i=0;i<prof.length;i++){const[h,r]=prof[i],y=pata+h;if(y>=rez){if(!o.length&&i>0){const[h0,r0]=prof[i-1],t=(rez-pata-h0)/(h-h0);o.push([rez,r0+(r-r0)*t])}o.push([y,r])}}return o}
 let pocet=0
 for(const o of DATA.objekty){if(odLetiste(o.u,o.w)<PERIMETR+60)continue;/* uvnitř modelu stojí stavby ve 3D samy */
  const z1=o.z[1],h=o.h,pata=z1-h,d=Math.hypot(o.u-1000,o.w+300),B=BARVA,u=o.u,w=o.w;pocet++
  // Obzor oblohy je nekonečně daleko a s pohybem kamery se neposouvá, objekt ano. Aby nikdy nevisel ve vzduchu, sahá dolů až k nejnižšímu místu obzoru v okolí ±6°.
  let nej=1e9;{const P=OBZOR.pasma,n=P[0].length,m=Math.round(Math.atan2(o.w+300,o.u-1000)/6.2832*n);for(let k=-12;k<=12;k++){const i=((m+k)%n+n)%n;nej=Math.min(nej,Math.max(P[0][i],P[1][i],P[2][i],P[3][i]))}}
  const zc=Math.max(pata,Math.min(o.z[0],nej*1e-4*d+1))
  if(o.t==='dum')kvadr(u,w,o.a,o.b,o.r,zc,z1,B.dum,d)
  else if(o.t==='komin'){const r0=Math.max(1.7,h*.045),r1=Math.max(1.1,h*.024);rot(u,w,nad([[0,r0],[h,r1]],pata,zc),8,B.komin,d);/* hlava komína tmavší */rot(u,w,nad([[h-Math.min(4,h*.06),r1+.3],[h,r1+.3]],pata,zc),8,[.40,.38,.36],d)}
  else if(o.t==='stozar')rot(u,w,nad([[0,1.1],[h,.5]],pata,zc),4,B.stozar,d,.785)
  else if(o.t==='vez')rot(u,w,nad([[0,Math.max(2.5,h*.03)],[h*.8,Math.max(1.2,h*.012)],[h,.5]],pata,zc),8,B.vez,d)
  else if(o.t==='kostel')rot(u,w,nad([[0,4.2],[h*.68,4.2],[h*.7,4.6],[h,.1]],pata,zc),4,B.kostel,d,.785)
  else if(o.t==='vodojem')rot(u,w,nad([[0,2.2],[h*.66,2.2],[h*.74,6.5],[h*.93,6.5],[h,2.]],pata,zc),12,B.vodojem,d)
  else if(o.t==='chladici'){const R=(o.p||h*.75)/2;rot(u,w,nad([[0,R],[h*.25,R*.82],[h*.5,R*.68],[h*.75,R*.6],[h*.88,R*.605],[h,R*.64]],pata,zc),20,B.chladici,d)}
  else if(o.t==='zizkov'){
   // Doložené: tři tubusy, hlavní o průměru 6,4 m přechází v anténní nástavec do 216 m, dva vedlejší o průměru 4,8 m do 134 m; kabiny v 66 a 93 m a nejvýš technika.
   // Odhad: rozteč tubusů, výška a rozměr horních kabin, odstupňování nástavce.
   const s=6.4,k=[[0,-s],[-s*.866,s*.5],[s*.866,s*.5]]
   rot(u+k[0][0],w+k[0][1],nad([[0,3.2],[134,3.2],[136,2.1],[168,2.1],[170,1.3],[196,1.3],[198,.6],[216,.5]],pata,zc),10,B.ocel,d)
   for(const q of k.slice(1))rot(u+q[0],w+q[1],nad([[0,2.4],[134,2.4]],pata,zc),10,B.ocel,d)
   for(const[y0,y1] of[[62,70],[90,97],[115,124]])if(pata+y1>zc)for(let i=0;i<3;i++){const a=i*2.0944+.5236;kvadr(u+Math.cos(a)*9,w+Math.sin(a)*9,15,7.5,a,Math.max(pata+y0,zc),pata+y1,B.bila,d)}
  }else if(o.t==='cukrak'){
   // Doložené: poloha a výška 193,5 m. Odhad: členění na betonový dřík s ochozem a ocelový nástavec.
   rot(u,w,nad([[0,6.5],[96,3.4],[97,6.2],[108,6.2],[109,2.6],[118,2.2],[119,1.2],[160,1.1],[161,.6],[193.5,.5]],pata,zc),10,B.beton,d)
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('dal',new T.Float32BufferAttribute(D,1))
 const U={dipD:air.dip,hazeK:{value:9000}},m=new T.MeshLambertMaterial({vertexColors:true})
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U)
  s.vertexShader='attribute float dal;uniform float dipD,hazeK;\n'+s.vertexShader
   // poloha vůči kameře: svisle klesá s obzorem oblohy, dálka nad 12 km se stáhne (směr i úhlová velikost zůstávají)
   .replace('#include <project_vertex>','vec3 rW=(modelMatrix*vec4(transformed,1.)).xyz-cameraPosition;float dW=length(rW.xz);rW.y-=dipD*dW;float kW=dW>12000.?(12000.+3500.*(1.-exp(-(dW-12000.)/20000.)))/dW:1.;vec4 mvPosition=viewMatrix*vec4(cameraPosition+rW*kW,1.);gl_Position=projectionMatrix*mvPosition;')
   // opar: 1 − exp(−d/L) místo zákona pro blízké stavby; hloubka se přepočítá tak, aby společný výpočet mlhy dal tuhle hodnotu
   .replace('#include <fog_vertex>','#include <fog_vertex>\n#ifdef USE_FOG\nvFogDepth=sqrt(hazeK*max(dW,dal*.5));\n#endif')}
 const o=new T.Mesh(g,m);o.name='dominanty';o.frustumCulled=false;o.matrixAutoUpdate=false;o.raycast=()=>{}
 // L = 8 km za jasna (měřená dohlednost 10 km a víc), jinak třetina dohlednosti; hustota mlhy scény je z light.js
 o.onBeforeRender=()=>{const D=Math.abs(scene.fog?.density||.00012);U.hazeK.value=(D<=.00016?1.14:2)/D}
 scene.add(o);o.userData.pocet=pocet;o.userData.trojuhelniku=P.length/9
 return o
}
