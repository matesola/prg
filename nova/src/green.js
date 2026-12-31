import * as T from 'three'
import {V,Kit,G,MAT as M,reseed,rnd,mix,PRO_STIN} from './kit.js'
import {teren} from './teren.js'
// Stromy na příjezdu: kmen, větve a koruna z trsů listí. Od listopadu do března místo listí větvičky.
function sheet(winter){const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d');reseed(winter?17:23)
 if(winter){q.strokeStyle='#8d7f70';q.lineCap='round';const br=(x,y,a,l,w)=>{if(l<7)return;const X=x+Math.cos(a)*l,Y=y+Math.sin(a)*l;q.lineWidth=w;q.beginPath();q.moveTo(x,y);q.quadraticCurveTo(x+Math.cos(a+.25)*l*.5,y+Math.sin(a+.25)*l*.5,X,Y);q.stroke();for(let i=0;i<3;i++)br(mix(x,X,.45+.27*i),mix(y,Y,.45+.27*i),a+rnd(-.85,.85),l*rnd(.5,.72),w*.66)};for(let i=0;i<5;i++)br(128,250,-Math.PI/2+(i-2)*.36+rnd(-.1,.1),rnd(66,92),4.6)}
 else for(let i=0;i<150;i++){const a=rnd(0,6.283),r=Math.sqrt(rnd())*108,x=128+Math.cos(a)*r,y=128+Math.sin(a)*r,g=rnd(.55,1);q.fillStyle=`rgb(${205*g|0},${225*g|0},${165*g|0})`;q.save();q.translate(x,y);q.rotate(rnd(0,6.28));q.beginPath();q.ellipse(0,0,rnd(9,15),rnd(5,8),0,0,6.3);q.fill();q.restore()}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
// list nemá rub: bez toho by se kartám odvráceným od kamery otočila normála a koruna by byla flekatá
export const bezRubu=m=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);')};m.customProgramCacheKey=()=>'list';return m}
export function buildGreen(scene,list){
 const g=new T.Group(),n=list.length/3,P=[],N=[],U=[],m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler();reseed(6)
 for(let i=0;i<120;i++){const a=rnd(0,6.283),h=rnd(-1,1),r=Math.cbrt(rnd(.25,1)),d=V(Math.cos(a)*Math.sqrt(1-h*h),h,Math.sin(a)*Math.sqrt(1-h*h)),c=V(d.x*r*.36,.62+d.y*r*.36,d.z*r*.36),s=rnd(.13,.20);q.setFromEuler(e.set(rnd(-.7,.7),rnd(0,6.283),rnd(-.6,.6)));const X=V(s,0,0).applyQuaternion(q),Y=V(0,s,0).applyQuaternion(q);for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){P.push(c.x+X.x*x+Y.x*y,c.y+X.y*x+Y.y*y,c.z+X.z*x+Y.z*y);N.push(d.x,d.y*.8+.35,d.z);U.push((x+1)/2,(y+1)/2)}}
 const crown=new T.BufferGeometry();crown.setAttribute('position',new T.Float32BufferAttribute(P,3));crown.setAttribute('normal',new T.Float32BufferAttribute(N,3));crown.setAttribute('uv',new T.Float32BufferAttribute(U,2))
 // řidší koruna do dálky a do stínů: 44 trsů místo 120. Trsy jsou průhledné a leží přes sebe, na telefonu by jinak stály víc než domy.
 const ridka=(()=>{const F=new T.BufferGeometry(),p=[],o=[],u=[];for(let i=0;i<44;i++){const z=Math.floor(i*120/44)*18,s=1.22,cx=[0,1,2].map(j=>{let a=0;for(let v=0;v<6;v++)a+=P[z+v*3+j];return a/6});for(let v=0;v<6;v++)for(let j=0;j<3;j++){p.push(cx[j]+(P[z+v*3+j]-cx[j])*s);o.push(N[z+v*3+j])}for(let v=0;v<12;v++)u.push(U[z/3*2+v])}F.setAttribute('position',new T.Float32BufferAttribute(p,3));F.setAttribute('normal',new T.Float32BufferAttribute(o,3));F.setAttribute('uv',new T.Float32BufferAttribute(u,2));return F})()
 const maps=[sheet(false),sheet(true)],leaf=bezRubu(new T.MeshStandardMaterial({map:maps[1],alphaTest:.42,side:T.DoubleSide,roughness:.95,envMapIntensity:1.15})),bark=new T.MeshStandardMaterial({color:0x4a4036,roughness:1,envMapIntensity:.5})
 const k=new Kit();k.cyl(bark,0,.2,0,.022,.014,.42,8);reseed(8);for(let i=0;i<9;i++){const a=i*.7+rnd(-.2,.2),y=.28+i*.028;k.bar(bark,V(0,y,0),V(Math.cos(a)*rnd(.16,.27),y+rnd(.18,.36),Math.sin(a)*rnd(.16,.27)),.011)}k.bar(bark,V(0,.38,0),V(.01,.86,.01),.012);const tmp=k.build(new T.Group()).children[0]
 // stromy po políčkách 90 m: co není v záběru nebo v dosahu stínu, se nekreslí
 const col=new T.Color(),pole=new Map(),kde=[],pol=[];for(let i=0;i<n;i++){const c=Math.floor(list[i*3]/90)+','+Math.floor(list[i*3+1]/90);if(!pole.has(c))pole.set(c,[]);pole.get(c).push(i)}
 const mat=[];for(let i=0;i<n;i++){const h=list[i*3+2],r=h*rnd(.85,1.15);mat.push(new T.Matrix4().compose(V(list[i*3],teren(list[i*3],list[i*3+1])-.05,list[i*3+1]),q.setFromAxisAngle(V(0,1,0),rnd(0,6.28)),V(r,h,r)))}
 for(const l of pole.values()){const A=new T.InstancedMesh(crown,leaf,l.length),B=new T.InstancedMesh(tmp.geometry,bark,l.length);l.forEach((i,j)=>{A.setMatrixAt(j,mat[i]);B.setMatrixAt(j,mat[i]);kde[i]=[A,j]});const D=new T.InstancedMesh(ridka,leaf,l.length);D.instanceMatrix=A.instanceMatrix;for(const o of [A,D,B]){o.castShadow=o.receiveShadow=true;o.computeBoundingSphere();g.add(o)}D.visible=false;pol.push({A,D,s:A.boundingSphere,dal:false})}g.name='stromy';scene.add(g)
 PRO_STIN.push(z=>{for(const o of pol){o.D.visible=z||o.dal;o.A.visible=!z&&!o.dal}})
 const obarvi=w=>{leaf.map=maps[w>.5?1:0];reseed(9);for(let i=0;i<n;i++){w>.5?col.setRGB(.55+.2*rnd(),.52+.15*rnd(),.48+.1*rnd()):col.setRGB(.15+.10*rnd(),.23+.10*rnd(),.085+.04*rnd());const [A,j]=kde[i];A.setColorAt(j,col);A.instanceColor.needsUpdate=true}for(const o of pol)o.D.instanceColor=o.A.instanceColor}
 // blízko plná koruna, dál řidší; hranice má vůli, ať na ní stromy neblikají
 obarvi.krok=C=>{for(const o of pol){const d=C.distanceTo(o.s.center)-o.s.radius,q=d>(o.dal?48:60);if(q!==o.dal){o.dal=q;o.A.visible=!q;o.D.visible=q}}};return obarvi
}
