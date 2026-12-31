import * as T from 'three'
import {V,Kit,G,MAT as M,reseed,rnd,mix} from './kit.js'
// Stromy na příjezdu: kmen, větve a koruna z trsů listí. Od listopadu do března místo listí větvičky.
function sheet(winter){const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d');reseed(winter?17:23)
 if(winter){q.strokeStyle='#8d7f70';q.lineCap='round';const br=(x,y,a,l,w)=>{if(l<7)return;const X=x+Math.cos(a)*l,Y=y+Math.sin(a)*l;q.lineWidth=w;q.beginPath();q.moveTo(x,y);q.quadraticCurveTo(x+Math.cos(a+.25)*l*.5,y+Math.sin(a+.25)*l*.5,X,Y);q.stroke();for(let i=0;i<3;i++)br(mix(x,X,.45+.27*i),mix(y,Y,.45+.27*i),a+rnd(-.85,.85),l*rnd(.5,.72),w*.66)};for(let i=0;i<5;i++)br(128,250,-Math.PI/2+(i-2)*.36+rnd(-.1,.1),rnd(66,92),4.6)}
 else for(let i=0;i<150;i++){const a=rnd(0,6.283),r=Math.sqrt(rnd())*108,x=128+Math.cos(a)*r,y=128+Math.sin(a)*r,g=rnd(.55,1);q.fillStyle=`rgb(${205*g|0},${225*g|0},${165*g|0})`;q.save();q.translate(x,y);q.rotate(rnd(0,6.28));q.beginPath();q.ellipse(0,0,rnd(9,15),rnd(5,8),0,0,6.3);q.fill();q.restore()}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
export function buildGreen(scene,list){
 const g=new T.Group(),n=list.length/3,P=[],N=[],U=[],m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler();reseed(6)
 for(let i=0;i<120;i++){const a=rnd(0,6.283),h=rnd(-1,1),r=Math.cbrt(rnd(.25,1)),d=V(Math.cos(a)*Math.sqrt(1-h*h),h,Math.sin(a)*Math.sqrt(1-h*h)),c=V(d.x*r*.36,.62+d.y*r*.36,d.z*r*.36),s=rnd(.13,.20);q.setFromEuler(e.set(rnd(-.7,.7),rnd(0,6.283),rnd(-.6,.6)));const X=V(s,0,0).applyQuaternion(q),Y=V(0,s,0).applyQuaternion(q);for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){P.push(c.x+X.x*x+Y.x*y,c.y+X.y*x+Y.y*y,c.z+X.z*x+Y.z*y);N.push(d.x,d.y*.8+.35,d.z);U.push((x+1)/2,(y+1)/2)}}
 const crown=new T.BufferGeometry();crown.setAttribute('position',new T.Float32BufferAttribute(P,3));crown.setAttribute('normal',new T.Float32BufferAttribute(N,3));crown.setAttribute('uv',new T.Float32BufferAttribute(U,2))
 const maps=[sheet(false),sheet(true)],leaf=new T.MeshStandardMaterial({map:maps[1],alphaTest:.42,side:T.DoubleSide,roughness:.95,envMapIntensity:1.15}),bark=new T.MeshStandardMaterial({color:0x4a4036,roughness:1,envMapIntensity:.5})
 const k=new Kit();k.cyl(bark,0,.2,0,.022,.014,.42,8);reseed(8);for(let i=0;i<9;i++){const a=i*.7+rnd(-.2,.2),y=.28+i*.028;k.bar(bark,V(0,y,0),V(Math.cos(a)*rnd(.16,.27),y+rnd(.18,.36),Math.sin(a)*rnd(.16,.27)),.011)}k.bar(bark,V(0,.38,0),V(.01,.86,.01),.012);const tmp=k.build(new T.Group()).children[0]
 const A=new T.InstancedMesh(crown,leaf,n),B=new T.InstancedMesh(tmp.geometry,bark,n),col=new T.Color();for(let i=0;i<n;i++){const h=list[i*3+2],r=h*rnd(.85,1.15);m.compose(V(list[i*3],0,list[i*3+1]),q.setFromAxisAngle(V(0,1,0),rnd(0,6.28)),V(r,h,r));A.setMatrixAt(i,m);B.setMatrixAt(i,m)}
 for(const o of [A,B]){o.castShadow=o.receiveShadow=true;o.frustumCulled=false;g.add(o)}scene.add(g)
 return w=>{leaf.map=maps[w>.5?1:0];reseed(9);for(let i=0;i<n;i++){w>.5?col.setRGB(.55+.2*rnd(),.52+.15*rnd(),.48+.1*rnd()):col.setRGB(.15+.10*rnd(),.23+.10*rnd(),.085+.04*rnd());A.setColorAt(i,col)}A.instanceColor.needsUpdate=true}
}
