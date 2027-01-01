import * as T from 'three'
import {G} from './kit.js'
// Mlha z trysek odmrazovače a sníh od radlice: jedno volání, částice počítá grafická karta. Když nic nestříká, nekreslí se nic.
const E=6,N=230
export class Sprej{
 constructor(scene){const n=E*N,a=new Float32Array(n*3),k=new Float32Array(n);for(let i=0;i<n;i++){a.set([Math.random(),Math.random(),Math.random()],i*3);k[i]=i%E}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(a,3));g.setAttribute('k',new T.BufferAttribute(k,1));const v=()=>Array.from({length:E},()=>new T.Vector4())
  // o: ústí a síla, d: rychlost a pád, b: rozptyl, doba života, velikost a teplá barva
  const u=this.u={time:G.time,night:G.night,px:{value:900},o:{value:v()},d:{value:v()},b:{value:v()}}
  const m=this.m=new T.Points(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,
   vertexShader:`attribute float k;uniform float time,px;uniform vec4 o[${E}],d[${E}],b[${E}];varying float vA,vT;void main(){int i=int(k+.5);vec4 O=o[i],D=d[i],B=b[i];float t=fract(time/B.y+position.x),s=t*B.y;
    vec3 r=vec3(fract(position.x*7.31)-.5,position.y-.5,position.z-.5);vec3 p=O.xyz+D.xyz*s*(1.-.22*t)+r*B.x*(.10+t)*2.;p.y-=D.w*s*s;p.y=max(p.y,.08);vT=B.w;
    vA=O.w*smoothstep(0.,.06,t)*(1.-t*t*t);vec4 q=viewMatrix*vec4(p,1.);gl_Position=vA<.002?vec4(2.,2.,2.,1.):projectionMatrix*q;gl_PointSize=clamp(B.z*(.45+1.9*t)*px/max(-q.z,1.),1.,120.);}`,
   fragmentShader:`uniform float night;varying float vA,vT;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;vec3 c=mix(vec3(.93,.95,.97),vec3(1.,.82,.62),vT)*mix(.95,.34,night);gl_FragColor=vec4(c,vA*exp(-3.2*r*r)*(1.-r)*.55);\n#include <colorspace_fragment>\n}`}))
  m.frustumCulled=false;m.raycast=()=>{};m.renderOrder=7;m.visible=false;m.name='sprej';scene.add(m)}
 // i: číslo trysky; bez údajů ji zavře
 dej(i,q){const o=this.u.o.value[i];if(!q){o.w=0;return}o.set(...q.o,q.sila??1);this.u.d.value[i].set(...q.d,q.pad??1.5);this.u.b.value[i].set(q.rozptyl??1,q.zivot??1,q.velikost??.5,q.barva??0)}
 krok(H,fov){this.u.px.value=H/(2*Math.tan(fov*Math.PI/360));this.m.visible=this.u.o.value.some(o=>o.w>0)}
}
