import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {V} from './kit.js'
// Pes, zajíc a dravec: vlastní malé tvary. Nohy a křídla kývá grafická karta podle fáze kroku, každé zvíře je jedno volání a dál než pár bodů na obraze se nekreslí.
const C=h=>new T.Color(h)
// h: [druh pohybu 0 nic, 1 noha, 2 křídlo; výška kloubu; posun fáze]
const dil=(g,barva,h=[0,0,0])=>{g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');const n=g.attributes.position.count,c=C(barva),a=new Float32Array(n*3),b=new Float32Array(n*3);for(let i=0;i<n;i++){a.set([c.r,c.g,c.b],i*3);b.set(h,i*3)}g.setAttribute('color',new T.BufferAttribute(a,3));g.setAttribute('hnuti',new T.BufferAttribute(b,3));return g}
const koule=(x,y,z,a,b,c,rx=0,n=8)=>new T.SphereGeometry(1,n,Math.max(5,n-2)).scale(a,b,c).rotateX(rx).translate(x,y,z)
const kuzel=(a,b,r0,r1,n=6)=>{const p=V(...a),d=V(...b).sub(p),l=d.length();return new T.CylinderGeometry(r1,r0,l,n).translate(0,l/2,0).applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize())).translate(p.x,p.y,p.z)}
const noha=(x,z,y,r,barva,f,zad,tl='#1b1714')=>[dil(kuzel([x,y+.03,z],[x,y*.5,z+(zad?-.05:.01)*y*2],r*1.25,r*.8),barva,[1,y,f]),dil(kuzel([x,y*.5,z+(zad?-.05:.01)*y*2],[x,.02,z],r*.8,r*.55),barva,[1,y,f]),dil(koule(x,.025,z+r*.6,r*.8,.025,r*1.3,0,6),tl,[1,y,f])]
const TVAR={
 // belgický ovčák: plavé tělo, černý obličej, košík a zelená vesta
 pes(){const P='#6a4c31',S='#1a1613',H=.56,l=[dil(koule(0,.56,.20,.125,.17,.22),P),dil(koule(0,.57,-.04,.112,.135,.30),P),dil(koule(0,.58,-.30,.112,.14,.17),P),dil(koule(0,.60,.05,.135,.155,.20),'#3f7f3a'),dil(kuzel([0,.64,.30],[0,.84,.44],.095,.07),P),dil(koule(0,.88,.49,.075,.075,.105),P),dil(kuzel([0,.865,.55],[0,.84,.70],.05,.035),S),dil(new T.CylinderGeometry(.055,.045,.12,7,1,true).rotateX(Math.PI/2).translate(0,.845,.66),'#2c2f33'),dil(kuzel([0,.60,-.42],[0,.34,-.60],.035,.018),P)]
  for(const s of[-1,1]){l.push(dil(kuzel([s*.045,.93,.45],[s*.065,1.05,.43],.032,.004,4),S));l.push(...noha(s*.075,.24,H,.042,P,s>0?0:Math.PI,false),...noha(s*.078,-.34,H,.048,P,s>0?Math.PI:0,true))}return l},
 zajic(){const P='#66573f',H=.15,l=[dil(koule(0,.17,-.07,.085,.105,.17,.15),P),dil(koule(0,.17,.10,.065,.075,.11),P),dil(koule(0,.26,.22,.045,.05,.075),P),dil(koule(0,.17,-.245,.03,.035,.03),'#e6e0d4'),dil(koule(0,.13,.0,.06,.05,.16),'#9d8f76')]
  for(const s of[-1,1]){l.push(dil(koule(s*.022,.375,.185,.014,.085,.022,-.22,6),P),dil(koule(s*.022,.445,.17,.012,.02,.016,0,5),'#1c1815'));l.push(...noha(s*.04,.14,H,.018,P,0,false,P),...noha(s*.06,-.12,H,.03,P,2.4,true,P))}return l},
 // raroh: hnědý hřbet, světlé břicho; křídla jsou dva pláty se špičkou dozadu
 dravec(){const P='#5b4a3a',l=[dil(koule(0,0,0,.055,.055,.17),P),dil(koule(0,-.018,.02,.045,.045,.13),'#d9ccb4'),dil(koule(0,.02,.17,.04,.04,.05),P),dil(kuzel([0,.01,.21],[0,-.01,.245],.014,.002,5),'#c9a437')]
  const plat=(b)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.flat(),3));g.computeVertexNormals();return g}
  for(const s of[-1,1]){const a=[s*.03,.02,.10],b=[s*.03,.02,-.09],c=[s*.27,.03,.14],d=[s*.27,.03,-.13],e=[s*.56,.02,-.09];l.push(dil(plat([a,b,c,c,b,d,c,d,e]),P,[2,0,0]))}l.push(dil(plat([[-.03,0,-.12],[.03,0,-.12],[-.06,0,-.32],[.03,0,-.12],[.06,0,-.32],[-.06,0,-.32]]),P));return l}}
export class Zvire{
 constructor(scene,druh,delka){const g=mergeGeometries(TVAR[druh](),false),u=this.u={faze:{value:0},amp:{value:0},sloz:{value:0}},m=new T.MeshStandardMaterial({vertexColors:true,roughness:.9,side:T.DoubleSide});
  const uprav=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 hnuti;uniform float faze,amp,sloz;').replace('#include <begin_vertex>',`#include <begin_vertex>
   if(hnuti.x>1.5){float k=abs(position.x);transformed.y+=k*sin(faze-k*1.6)*amp;transformed.x*=1.-.12*amp*abs(sin(faze));/* složená křídla leží podél těla */transformed=mix(transformed,vec3(sign(position.x)*(.045+k*.05),.03-k*.10,position.z*.7-k*.42),sloz);}
   else if(hnuti.x>.5){float a=sin(faze+hnuti.z)*amp,d=position.y-hnuti.y;transformed.z+=-d*sin(a);transformed.y=max(hnuti.y+d*cos(a),.01);}`)};
  m.onBeforeCompile=uprav;m.customProgramCacheKey=()=>'zvire';this.o=new T.Mesh(g,m);this.o.castShadow=this.o.receiveShadow=true;this.o.raycast=()=>{};this.o.visible=false;this.o.name='zvire';this.L=delka;this.on=false;scene.add(this.o)}
 // faze roste s uraženou cestou, amp je rozkmit
 dej(x,y,z,ry,faze=0,amp=0,sk=0,nk=0,sloz=0){this.u.sloz.value=sloz;this.on=true;this.o.position.set(x,y,z);this.o.rotation.set(sk,ry,nk,'YXZ');this.u.faze.value=faze%(Math.PI*200);this.u.amp.value=amp;return this}
 pryc(){this.on=false;this.o.visible=false}
 // k: kolik bodů obrazu má metr ve vzdálenosti jednoho metru
 vidno(C,k){if(this.on)this.o.visible=this.L*k/this.o.position.distanceTo(C)>3.2}
}
