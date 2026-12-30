import * as T from 'three'
import {V,Kit,MAT as M,rnd,reseed} from './kit.js'
// Technika na ploše podle typů, které jsou u prstu C na fotkách: Cobus, tahač, pás, vozíky s kontejnery, agregát, cisterna, catering, osobní vůz.
const wheel=(k,x,z,r=.42,w=.3)=>{k.cyl(M.rubber,x,r,z,r,r,w,22,0,0,Math.PI/2);k.cyl(M.alu,x+Math.sign(x)*w*.5,r,z,r*.52,r*.46,.03,14,0,0,Math.PI/2)}
// tažení přes řezy: [z, půlobrys shora dolů], normály vyhlazené, konce zavřené
const loft=S=>{if(S[0][0]>S[S.length-1][0])S=[...S].reverse();const n=S[0][1].length*2-1,P=[],I=[],full=([z,p])=>[...p.map(([x,y])=>[x,y,z]),...p.slice(0,-1).reverse().map(([x,y])=>[-x,y,z])];for(const s of S)for(const v of full(s))P.push(...v)
 for(let i=0;i<S.length-1;i++)for(let j=0;j<n-1;j++){const a=i*n+j,b=a+1,c=a+n,d=c+1;I.push(a,c,b,b,c,d)}for(const [i,f] of [[0,0],[S.length-1,1]]){const [z,p]=S[i],m=P.length/3,o=full([z,p]);P.push(0,(p[0][1]+p[p.length-1][1])/2,z);for(const v of o)P.push(...v);for(let j=0;j<n-1;j++)f?I.push(m,m+2+j,m+1+j):I.push(m,m+1+j,m+2+j)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));return g}
// z, půlka šířky, výška kapoty a boků; kabina: z, půlka šířky, výška skel, pata
const CARZ=[[-2.15,.70,.80],[-2.10,.80,.90],[-1.95,.86,.945],[-1.55,.90,.955],[-.9,.915,.945],[0,.92,.925],[.75,.915,.905],[1.15,.905,.88],[1.6,.885,.80],[1.92,.83,.715],[2.07,.74,.64],[2.13,.62,.57]]
const CABZ=[[1.12,.74,.03,.90],[.98,.79,.13,.905],[.55,.82,.385,.91],[.28,.83,.495,.915],[-.1,.835,.545,.92],[-.55,.835,.55,.93],[-1.0,.83,.525,.94],[-1.42,.80,.45,.945],[-1.78,.76,.24,.945],[-1.98,.71,.04,.935]]
const B={
 bus(k){k.profile(M.white,[[-6.8,.35],[6.7,.35],[6.9,1.2],[6.75,2.95],[6.5,3.1],[-6.7,3.1],[-6.9,2.9],[-6.95,.8]],3,.09);for(const s of [-1,1]){k.box(M.screen,s*1.5,1.95,0,.03,1.5,13.1);for(let z=-6;z<=6;z+=1.72)k.box(M.white,s*1.515,1.95,z,.03,1.5,.08);for(const z of [-3.4,0,3.4])k.box(M.black,s*1.52,1.6,z,.02,2.2,.05);k.box(M.blue,s*1.515,.82,0,.02,.22,13.2);wheel(k,s*1.28,4.6,.48,.32);wheel(k,s*1.28,-3.6,.48,.32)}
  k.box(M.screen,0,1.95,6.93,2.7,1.6,.04);k.box(M.screen,0,2,-6.95,2.5,1.3,.04);for(const s of [-1,1]){k.box(M.headlamp,s*1.1,.85,6.93,.35,.16,.05);k.box(M.tail,s*1.2,.95,-6.98,.2,.34,.04)}for(let z=-5;z<6;z+=2.4)k.box(M.lamp,0,2.98,z,1.4,.03,.3);k.box(M.hvac,0,3.2,-2,2,.24,3)},
 tug(k){k.profile(M.yellow,[[-1.5,.32],[1.5,.32],[1.55,.85],[.35,.98],[-1.45,1]],1.45,.05);k.profile(M.screen,[[-.95,1],[.32,1],[.05,1.85],[-.9,1.85]],1.25,.03);k.box(M.white,0,1.9,-.42,1.4,.08,1.15);for(const s of [-1,1]){wheel(k,s*.66,1,.32,.24);wheel(k,s*.66,-.95,.36,.26);k.box(M.headlamp,s*.5,.7,1.57,.2,.12,.03)}k.cyl(M.redLamp,0,2,-.4,.08,.08,.12,10)},
 dolly(k,n=0){k.box(M.galv,0,.48,0,1.75,.12,3.1);for(const s of [-1,1]){wheel(k,s*.7,1.05,.2,.14);wheel(k,s*.7,-1.05,.2,.14)}k.bar(M.galv,V(0,.42,1.5),V(0,.36,2.3),.07);if(n===1){k.profile(M.alu,[[-1.02,0],[1.02,0],[1.02,1.6],[-1.02,1.6]],1.6,.03,0,.56,0);k.box(M.blue,0,2.18,0,1.6,.05,2.05);k.box(M.dark,.81,1.3,0,.02,1.1,1.7)}
  if(n===2){for(const s of [-1,1])for(const z of [-1.5,1.5])k.box(M.galv,s*.82,1.25,z,.06,1.5,.06);k.box(M.blue,0,2.03,0,1.75,.07,3.1);reseed(n*77+3);for(let i=0;i<15;i++)k.soft([M.dark,M.black,M.blue,M.red,M.steel][i%5],rnd(-.5,.5),.75+Math.floor(i/6)*.33,rnd(-1.15,1.15),.72,.3,.5,.06,rnd(0,3))}},
 belt(k){k.box(M.yellow,0,.72,-.2,1.9,.55,5.4);k.box(M.screen,-.6,1.45,1.2,.7,.9,1.1);k.box(M.yellow,-.6,1.95,1.2,.8,.06,1.2);for(const s of [-1,1]){wheel(k,s*.85,1.7,.38,.26);wheel(k,s*.85,-1.9,.38,.26)}k.box(M.rubber,.35,1.85,-.6,.95,.1,8,0,.24);for(const s of [-1,1])k.box(M.alu,.35+s*.52,1.88,-.6,.07,.26,8.1,0,.24);k.bar(M.steel,V(.35,.95,-2.6),V(.35,2.2,-2.6),.14)},
 gpu(k){k.soft(M.white,0,1.05,0,1.7,1.3,3,.08);k.box(M.hvac,0,1.1,-1.51,1.4,.9,.02);k.box(M.dark,.86,1.15,.3,.02,.6,.9);k.box(M.blue,0,.55,0,1.74,.12,3.04);for(const s of [-1,1]){wheel(k,s*.75,.9,.3,.2);wheel(k,s*.75,-.9,.3,.2)}k.bar(M.galv,V(0,.45,1.5),V(0,.4,2.4),.07);k.cyl(M.redLamp,.6,1.75,-1.1,.06,.06,.1,10)},
 van(k){k.profile(M.white,[[-2.55,.42],[2.5,.42],[2.62,.62],[2.6,.92],[2.42,1.1],[1.72,1.24],[1.62,1.3],[-2.6,1.3],[-2.62,.6]],1.94,.07);k.profile(M.white,[[-2.6,1.25],[1.2,1.25],[.82,2.02],[.6,2.12],[-2.35,2.12],[-2.56,1.95]],1.80,.09);k.profile(M.screen,[[-.35,1.3],[1.66,1.3],[.84,2.0],[-.35,2.0]],1.83,.02);k.box(M.white,0,1.65,.38,1.86,.72,.07);k.profile(M.screen,[[1.0,1.26],[1.74,1.26],[.92,2.02],[.7,2.02]],1.62,.02)
  for(const s of [-1,1]){k.box(M.orange,s*.975,.96,-.9,.02,.2,3.1);k.box(M.blue,s*.975,1.12,-.9,.02,.05,3.1);k.box(M.dark,s*.96,.47,0,.05,.12,3);wheel(k,s*.86,1.62,.36,.24);wheel(k,s*.86,-1.55,.36,.24);for(const z of [1.62,-1.55])k.cyl(M.black,s*.93,.44,z,.46,.46,.12,24,0,0,Math.PI/2);k.box(M.headlamp,s*.72,.86,2.58,.34,.2,.06);k.box(M.tail,s*.86,1.05,-2.63,.12,.5,.05);k.soft(M.dark,s*1.1,1.4,1.28,.2,.26,.12,.04)}k.box(M.dark,0,.6,2.62,1.7,.18,.06);k.box(M.screen,0,1.68,-2.55,1.4,.5,.04);k.box(M.orange,0,2.19,.35,1.1,.11,.24)},
 // osobní auto bez značky: karoserie i kabina tažené přes řezy, ať má oblé hrany a hladké odlesky
 car(k,c=0){const P=[M.white,M.white,M.dark,M.red,M.blue,M.steel][c],bot=.24
  k.add(P,loft(CARZ.map(([z,w,top])=>[z,[[0,top+.035],[w*.5,top+.025],[w*.8,top],[w*.94,top-.05],[w,top-.17],[w*1.01,.56],[w*.985,.42],[w*.93,bot+.03],[w*.8,bot],[0,bot]]])))
  k.add(M.screen,loft(CABZ.map(([z,w,h,y])=>[z,[[0,y+h],[w*.45,y+h-.008],[w*.68,y+h-.035],[w*.76,y+h-.085],[w*.9,y+h*.45],[w,y-.05]]])))
  k.add(P,loft(CABZ.slice(2,-2).map(([z,w,h,y])=>[z,[[0,y+h+.022],[w*.45,y+h+.014],[w*.69,y+h-.018],[w*.775,y+h-.085],[w*.76,y+h-.11],[0,y+h-.08]]])))
  for(const s of [-1,1]){const at=(i,f)=>{const [z,w,h,y]=CABZ[i];return f?V(s*w*.755,y+h-.07,z):V(s*w*1.0,y-.03,z)}
   k.bar(P,at(1,0).setZ(1.02),at(3,1),.06,.05);k.bar(P,at(4,0).setZ(.02),at(4,1).setZ(-.05),.03,.09);k.bar(P,at(6,0).setZ(-.98),at(6,1).setZ(-.92),.03,.08);k.bar(P,at(8,0).setZ(-1.86),at(7,1),.06,.10)
   for(const z of [1.3,-1.32]){k.cyl(M.black,s*.80,.345,z,.395,.395,.225,26,0,0,Math.PI/2);k.cyl(M.rubber,s*.815,.325,z,.325,.325,.215,26,0,0,Math.PI/2);k.cyl(M.steel,s*.926,.325,z,.225,.205,.012,20,0,0,Math.PI/2);k.cyl(M.black,s*.934,.325,z,.075,.06,.012,10,0,0,Math.PI/2);for(let i=0;i<5;i++)k.box(M.black,s*.934,.325+Math.cos(i*1.2566)*.145,z+Math.sin(i*1.2566)*.145,.006,.105,.045,0,i*1.2566)}
   k.box(M.dark,s*.90,.27,0,.05,.07,1.9);k.box(M.black,s*.922,.74,-.02,.006,.30,.012);k.box(M.black,s*.922,.74,-.96,.006,.30,.012);k.box(M.black,s*.922,.74,.94,.006,.24,.012);for(const z of [-.14,-1.06])k.box(P,s*.925,.80,z,.02,.028,.16)
   k.soft(P,s*.98,.99,.78,.18,.125,.10,.04);k.soft(M.headlamp,s*.60,.635,2.045,.34,.095,.10,.03,-s*.34);k.soft(M.tail,s*.66,.80,-2.085,.32,.11,.08,.03,s*.22)}
  k.soft(M.black,0,.46,2.085,1.05,.17,.10,.03);k.soft(M.black,0,.36,-2.10,1.15,.13,.08,.03);k.box(M.white,0,.47,2.142,.52,.11,.008);k.box(M.white,0,.62,-2.158,.52,.11,.008);if(!c)k.box(M.orange,0,1.53,-.5,.9,.1,.22)},
 // totéž auto na dálku: stejná silueta, zlomek trojúhelníků
 carLite(k){const P=M.white,b=.24;k.add(P,loft([0,1,2,4,6,8,9,10,11].map(i=>CARZ[i]).map(([z,w,t])=>[z,[[0,t+.035],[w*.8,t],[w,t-.17],[w*.985,.42],[w*.8,b]]])));k.add(M.screen,loft([0,2,3,5,7,9].map(i=>CABZ[i]).map(([z,w,h,y])=>[z,[[0,y+h],[w*.72,y+h-.05],[w,y-.05]]])));k.add(P,loft([2,3,5,7].map(i=>CABZ[i]).map(([z,w,h,y])=>[z,[[0,y+h+.022],[w*.69,y+h-.018],[w*.77,y+h-.10]]])))
  for(const s of [-1,1]){for(const z of [1.3,-1.32]){k.cyl(M.black,s*.83,.335,z,.36,.36,.21,10,0,0,Math.PI/2);k.cyl(M.steel,s*.935,.325,z,.215,.205,.01,8,0,0,Math.PI/2)}for(const z of [.1,-.98])k.bar(P,V(s*.83,.89,z),V(s*.64,1.38,z-.05),.03,.08);k.box(M.headlamp,s*.56,.60,2.055,.28,.08,.07,-s*.42);k.box(M.tail,s*.64,.78,-2.075,.28,.10,.07,s*.3)}},
 fuel(k){k.box(M.dark,0,.75,0,2.1,.35,8.6);k.profile(M.white,[[2.7,.5],[4.6,.5],[4.65,1.5],[4.4,2.6],[2.7,2.65]],2.3,.08);k.profile(M.screen,[[3.1,1.62],[4.72,1.62],[4.47,2.42],[3.1,2.42]],2.06,.02);for(const z of [3.05,4.05])k.box(M.white,0,2,z,2.34,1.1,.07);for(const s of [-1,1]){for(const z of [3.6,-1.6,-2.9])wheel(k,s*.95,z,.48,.34);k.box(M.headlamp,s*.85,.95,4.62,.3,.18,.05)}
  const g=new T.CapsuleGeometry(1,3.7,8,28);g.rotateX(Math.PI/2);k.add(M.alu,g,new T.Matrix4().compose(V(0,1.98,-1.15),new T.Quaternion(),V(1.2,1.0,.82)));k.box(M.green,0,2.0,-1.15,2.43,.2,3.6);k.box(M.galv,0,3.02,-1.15,.7,.06,3.6);k.box(M.dark,0,1.4,1.95,2.1,1.2,.9)},
 cater(k){k.box(M.dark,0,.75,0,2.1,.32,8.2);k.profile(M.white,[[2.5,.5],[4.2,.5],[4.25,1.4],[4,2.3],[2.5,2.35]],2.3,.08);k.profile(M.screen,[[2.8,1.45],[4.32,1.45],[4.07,2.12],[2.8,2.12]],2.06,.02);for(const z of [2.75,3.75])k.box(M.white,0,1.78,z,2.34,.9,.07);k.box(M.dark,0,.62,4.24,2,.3,.06);for(const s of [-1,1]){for(const z of [3.3,-2.4])wheel(k,s*.95,z,.48,.34);k.bar(M.steel,V(s*.9,.95,-3.4),V(s*.9,3.1,1.6),.16,.24);k.bar(M.steel,V(s*.9,3.1,-3.4),V(s*.9,.95,1.6),.16,.24);k.box(M.headlamp,s*.85,.95,4.22,.3,.18,.05)}
  k.soft(M.white,0,4.3,-1,2.45,2.3,6.2,.06);k.box(M.blue,0,4.3,-1,2.5,.5,6.22);k.box(M.galv,0,3.15,3,2.3,.1,1.9);for(const s of [-1,1])k.bar(M.galv,V(s*1.1,4.2,2.1),V(s*1.1,4.2,3.9),.05)},
 push(k){k.profile(M.white,[[-3.4,.35],[3.4,.35],[3.45,1],[1.6,1.25],[-3.35,1.2]],2.6,.08);k.profile(M.screen,[[.5,1.2],[1.75,1.2],[1.55,2.05],[.6,2.05]],1.5,.03);k.box(M.white,0,2.1,1.1,1.65,.08,1.3);for(const s of [-1,1]){wheel(k,s*1.12,2.1,.55,.42);wheel(k,s*1.12,-2.1,.55,.42);k.box(M.headlamp,s*.95,.82,3.47,.35,.16,.05);k.box(M.red,s*1.31,.8,0,.02,.18,6.4)}k.cyl(M.redLamp,.6,2.22,1.1,.09,.09,.14,10)},
 cone(k){k.cyl(M.orange,0,.36,0,.17,.03,.66,14);k.cyl(M.white,0,.42,0,.122,.086,.16,14);k.box(M.black,0,.03,0,.42,.06,.42)}
}
const cache={}
export function gear(type,opt){const key=type+(opt??'');if(!cache[key]){const k=new Kit(),g=new T.Group();B[type](k,opt);k.build(g);cache[key]=g}return cache[key].clone()}
// stojící sestava slitá do jednoho kusu na materiál: stejný obraz, zlomek volání
export function bake(g){g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),k=new Kit();g.traverse(o=>{if(o.isMesh)k.add(o.material,o.geometry,new T.Matrix4().multiplyMatrices(inv,o.matrixWorld))});g.clear();return k.build(g)}
export const put=(o,x,z,ry=0)=>{o.position.set(x,0,z);o.rotation.y=ry;return o}
// sestava kolem letadla, které stojí na stání u: agregát u nosu, pás a vozíky u zadního nákladového prostoru, catering a kužely
export function service(u,noseZ,L,SP,seed=1){
 const g=new T.Group(),a=(t,x,z,r,o)=>{const q=put(gear(t,o),u+x,noseZ+z,r);g.add(q);return q},tail=-L
 a('gpu',-3.4,1.6,.15);a('belt',-4.6,tail*.70,Math.PI/2+Math.PI);a('tug',-13.5,tail*.76,-.35)
 for(let i=0;i<3;i++)a('dolly',-10.6-i*.05+(-2.6*0),tail*.62-i*0,Math.PI/2,1)
 g.children.slice(-3).forEach((d,i)=>{d.position.set(u-9.6-i*3.5,0,noseZ+tail*.63+i*.12);d.rotation.y=Math.PI/2;});
 if(seed%2)a('cater',-6.5,tail*.135,Math.PI/2);else a('van',-15.5,tail*.22,2.7)
 for(const [x,z] of [[-SP/2-.6,tail*.56],[SP/2+.6,tail*.56],[0,tail-1.6],[-7.6,tail*.34],[7.6,tail*.34],[0,1.8]])a('cone',x,z,0);return bake(g)
}
