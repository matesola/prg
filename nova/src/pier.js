import * as T from 'three'
import {V,Kit,MAT as M,reseed,rnd,clamp} from './kit.js'
// Prst C. Výšky střechy jsou naměřené z výškového modelu ČÚZK (DMP), půdorys z ortofota, členění fasády z fotografií.
export const PIER={u0:-8,u1:213,w0:-13,w1:24.2,eave:11.4,soffit:3.9,glassLow:5.9,glassHigh:9.8,floor:5.2,face0:-12,face1:23.2}
const C1=[[-13,11.4],[-12,12],[-10,12.75],[-8,13.45],[-6,14.15],[-4,14.72],[-2,15.17],[0,15.46],[1.5,15.55]],C2=[[12.8,15.35],[14,15.2],[16,14.8],[18,14.2],[20,13.45],[22,12.55],[23.2,11.95],[24.2,11.4]]
const curve=p=>{const c=new T.CatmullRomCurve3(p.map(q=>V(q[0],q[1],0)),false,'centripetal');return c.getPoints(p.length*4)}
const S1=curve(C1),S2=curve(C2),height=(s,w)=>{for(let i=1;i<s.length;i++)if(w<=s[i].x){const a=s[i-1],b=s[i];return a.y+(b.y-a.y)*clamp((w-a.x)/(b.x-a.x))}return s[s.length-1].y}
const hip=u=>height(S1,-13+(u+8)/11*14)
export const STUBS=[{u:41,s:20,stairs:1},{u:75.6,closed:1},{u:110,s:19,stairs:1},{u:146,s:18},{u:183.3,s:17,stairs:1}]
export const STANDS={20:28.5,19:74,18:119.6,17:165.1}
function roof(k){
 for(const s of [S1,S2]){
  const us=[];for(let u=-8;u<3;u+=.55)us.push(u);for(let u=3;u<=213;u+=7)us.push(u);const pos=[],idx=[],n=s.length
  for(const u of us)for(const p of s)pos.push(u,Math.min(p.y,hip(u)),p.x)
  for(let i=0;i<us.length-1;i++)for(let j=0;j<n-1;j++){const a=i*n+j,b=a+n;idx.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();k.add(M.roof,g)
 }
 // čelo mezi oběma křídly a technický žlab
 {const pos=[],idx=[];let n=0;for(let u=-8;u<=3.01;u+=.55){pos.push(u,hip(u),1.5,u,hip(u),12.8);if(n)idx.push(n-2,n-1,n,n,n-1,n+1);n+=2}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();k.add(M.roof,g)}
 k.box(M.membrane,100.5,13.2,7.15,195,.2,11.3);k.box(M.roof,205.5,15.4,7.15,15,.2,11.4)
 for(const [z,s] of [[1.5,1],[12.8,-1]])k.box(M.panel,100.5,14.35,z+s*.06,195,2.4,.12)
 k.box(M.panelZ,3,14.35,7.15,.12,2.4,11.3);k.box(M.panelZ,198,14.35,7.15,.12,2.4,11.3)
 // žaluziová atika
 for(const z of [.9,13.3]){for(let i=0;i<6;i++)k.box(M.alu,100.5,15.72+i*.19,z,196,.13,.05,0,z<5?.6:-.6);for(let u=2.5;u<199;u+=2.8)k.box(M.frame,u,16.05,z+(z<5?.09:-.09),.07,1.5,.07)}
 for(let i=0;i<6;i++)k.box(M.alu,2.5,15.72+i*.19,7.1,.05,.13,12.4,0,0,.6)
 // vzduchotechnika ve žlabu
 reseed(11);for(let u=9;u<192;u+=rnd(7,13)){const l=rnd(3,6.5),h=rnd(1.3,2.3),z=rnd(4.2,10);k.box(M.hvac,u,13.3+h/2,z,l,h,rnd(1.8,2.8));if(rnd()>.45)k.cyl(M.dark,u,13.34+h,z,.62,.62,.12,16);if(rnd()>.4)k.box(M.galv,u+l*.5+2,13.9,z,4,.6,.8)}
 for(const [u,w,r,h] of [[57,.2,2.3,17.1],[127,-4,1.6,16.2],[171,-4,1.6,16.2],[56,18,1.6,15.9],[165,18,1.6,15.9]]){k.cyl(M.corrX,u,h-1.6,w,r,r,3.2,40);k.cyl(M.membrane,u,h+.01,w,r-.08,r-.08,.06,40);k.cyl(M.alu,u,h,w,r+.04,r+.04,.14,40,0,0,0,true)}
 for(const [w,s] of [[-13.05,-1],[24.25,1]]){k.box(M.alu,102.5,11.36,w,221,.24,.26);k.box(M.panel,102.5,11.24,w-s*.6,221,.05,1.2)}
 k.box(M.alu,-8.05,11.36,5.6,.26,.24,37.4)
}
// pás oken: sloupky po 1,5 m, tři řady tabulí
function ribbon(k,z,s,from,to,holes,turq){
 const {glassLow:a,glassHigh:b}=PIER,free=u=>!holes.some(h=>Math.abs(u-h)<2.1)
 let run=null;const flush=e=>{if(run==null)return;k.box(M.glass,(run+e)/2,(a+b)/2,z,e-run,b-a,.05);run=null}
 for(let u=from;u<to-.01;u+=1.5){const c=u+.75;if(!free(c)){flush(u);continue}if(turq(c)){flush(u);k.box(M.turq,c,(a+b)/2,z,1.5,b-a,.05);k.box(M.inWall,c,(a+b)/2,z-s*.25,1.5,b-a,.05)}else if(run==null)run=u}flush(to)
 for(let u=from;u<=to+.01;u+=1.5)if(free(u))k.box(M.frame,u,(a+b)/2,z+s*.05,.07,b-a,.16)
 for(const y of [a,a+1.3,a+2.6,b])k.box(M.frame,(from+to)/2,y,z+s*.04,to-from,.09,.13)
}
export function buildPier(scene){
 const g=new T.Group(),k=new Kit(),{u0,u1,soffit:s0,glassLow:a,glassHigh:b,floor}=PIER;roof(k)
 for(const [z,s,holes,turq] of [[-12,-1,STUBS.map(q=>q.u),u=>STUBS.some(q=>Math.abs(Math.abs(u-q.u)-2.7)<.8)||u>206],[23.2,1,[9,12.5,83,135,140],u=>(u+7.5)%12>9||Math.abs(u-83)<4||Math.abs(u-137)<6]]){
  k.box(M.panel,102.5,(b+11.3)/2,z,221,11.3-b,.22);k.box(M.panel,102.5,(s0+a)/2,z,221,a-s0,.22);k.box(M.alu,102.5,s0,z+s*.02,221,.1,.3);ribbon(k,z,s,-7.5,213,holes,turq)
  // zapuštěné přízemí: sloupy, prosklení, vrata, plech
  const wz=z-s*4.2;for(let u=-4.5;u<213;u+=7.5){k.cyl(M.concrete,u,s0/2,z-s*1.1,.34,.34,s0,18);k.cyl(M.dark,u,.12,z-s*1.1,.42,.42,.24,18)}
  reseed(s>0?31:17);for(let u=9;u<212;u+=7.5){const t=rnd();if(t<.62){k.box(M.glass,u+3.75,1.95,wz,7.3,3.1,.05);k.box(M.panel,u+3.75,.2,wz,7.5,.4,.12);for(let i=0;i<=5;i++)k.box(M.frame,u+i*1.5,1.95,wz+s*.04,.07,3.2,.12);k.box(M.frame,u+3.75,2.6,wz+s*.04,7.5,.07,.1)}
   else if(t<.82){k.box(M.corrX,u+3.75,1.95,wz,7.5,3.9,.12);k.box(M.alu,u+2.2,1.5,wz+s*.09,2.6,3,.05);k.box(M.dark,u+5.9,1.05,wz+s*.09,1,2.1,.05)}
   else{k.box(M.panel,u+3.75,1.95,wz,7.5,3.9,.12);k.box(M.dark,u+3.75,1.6,wz+s*.08,3.4,3.1,.05)}k.box(M.panel,u+3.75,3.7,wz+s*.02,7.5,.42,.14)}
  for(let u=-3;u<212;u+=5)k.box(M.lampLow,u,s0-.03,z-s*2.2,1.2,.05,.16)
 }
 // severozápadní čelo
 k.box(M.panelZ,-7.9,(b+11.3)/2,5.6,.22,11.3-b,35.4);k.box(M.panelZ,-7.9,(s0+a)/2,5.6,.22,a-s0,35.4);k.box(M.glass,-7.9,(a+b)/2,5.6,.05,b-a,35.2)
 for(let z=-12;z<=23.3;z+=1.5)k.box(M.frame,-7.95,(a+b)/2,z,.16,b-a,.07);for(const y of [a,a+1.3,a+2.6,b])k.box(M.frame,-7.94,y,5.6,.13,.09,35.2)
 for(let z=-8;z<22;z+=6)k.cyl(M.concrete,-5,s0/2,z,.34,.34,s0,18);k.box(M.concrete,9,s0/2,5.6,.3,s0,26.8)
 k.box(M.panelZ,213,7.9,5.6,.2,8,35)
 k.box(M.soffit,102.5,s0+.12,5.6,221,.16,35);g.name='prst C';k.build(g,{stin:true})
 // vnitřek: čekárny po obou stranách technického jádra
 const i=new Kit();i.box(M.inFloor,102.5,floor-.1,5.6,220,.2,34.8);i.box(M.inCeil,102.5,10.5,5.6,220,.1,34.8);for(const z of [2.4,12.6])i.box(M.inWall,104,7.85,z,212,5.3,.2)
 for(let u=6;u<208;u+=15)for(const z of [2.2,12.8]){i.box(M.wood,u+3,6.6,z,3.4,2.8,.12);i.box(M.sign,u,8.75,z<5?1.6:13.4,1.7,.5,.12);i.box(M.monitor,u+8,8.1,z,1.3,.75,.1);i.box(M.monitor,u+9.6,8.1,z,1.3,.75,.1)}
 for(let u=-6;u<212;u+=7.5)for(const z of [-9.4,20.6])i.cyl(M.inWall,u+3,7.85,z,.3,.3,5.3,14)
 for(let u=-5;u<211;u+=3)for(const z of [-9.6,-6.4,-3.2,.2,14.8,17.6,20.4])i.box(M.lamp,u,10.42,z,1.5,.05,.14)
 reseed(5);for(let u=-3;u<206;u+=4.4)for(const z of [-9.9,-7.7,-5.5,17,19.2]){if(rnd()<.22||STUBS.some(q=>Math.abs(q.u-u-1.5)<4&&z<0))continue;i.box(M.steel,u+1.5,floor+.32,z,3,.06,.1);i.box(M.steel,u+.3,floor+.16,z,.06,.32,.5);i.box(M.steel,u+2.7,floor+.16,z,.06,.32,.5);for(let q=0;q<5;q++){i.box(M.seat,u+.3+q*.6,floor+.42,z,.52,.07,.5);i.box(M.seat,u+.3+q*.6,floor+.72,z-.26,.52,.5,.06,0,-.15)}}
 i.build(g,{cast:false});scene.add(g);return g
}
