import * as T from 'three'
import {V,Kit,MAT as M,reseed,rnd,clamp,skin,glass,lit,mistnost} from './kit.js'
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
// Fasáda podle fotografií HOCHTIEF CZ (venkovní u konce prstu a z čekárny u východu C8, 2005): tři řady tabulí v poměru stran zhruba 3 : 1,
// spáry plechu nad oknem a pod ním navazují na sloupky. Modul 3,75 m je polovina rozteče sloupů modelu.
const MOD=3.75,OD=-7.5
const PLECH=skin(new T.MeshStandardMaterial({color:0xbcc1c4,roughness:.46,metalness:.30}),{dirt:.06,streak:.07,ribs:[{axis:'x',pitch:MOD,width:.03,depth:.55,bump:.2,at:OD},{axis:'y',pitch:.667,width:.025,depth:.5,bump:.2,at:3.9}]})
const SKLO=glass(0x0c3a42,.50,{cell:[MOD,1.3],posun:OD,vlna:.006,shine:1.35,celne:5,uvnitr:'abs(vON.x)>.5?vON.x>0.:vON.z*(vO.z-5.6)<0.'})
// ---- světlo uvnitř. Úseky mezi východy svítí každý jinak, za číslem 18 (u = 119,6) je zhasnuto, chodba uprostřed svítí vždycky.
const USEKY=[[-8,.80],[26,.34],[50,.92],[66,.62],[86,.95],[101,.55],[114,.16],[132,.80],[156,.40],[174,.95],[195,.60]],uroven=u=>USEKY.filter(q=>q[0]<=u).pop()?.[1]??.8
const svit=`float l=${USEKY[0][1].toFixed(2)};${USEKY.slice(1).map(([u,v])=>`l=mix(l,${v.toFixed(2)},smoothstep(${(u-.5).toFixed(1)},${(u+.5).toFixed(1)},p.x));`).join('')}
 float z=p.z>5.6?11.2-p.z:p.z,ch=smoothstep(-1.4,2.2,z);l=mix(l,1.,ch);
 float s=(fract((p.x-(${OD.toFixed(2)}))/${MOD.toFixed(2)})-.5)*${MOD.toFixed(2)};
 return l*(.42+.40*smoothstep(5.2,9.6,p.y)+.34*exp(-s*s*1.1)*smoothstep(7.2,10.2,p.y));`
const den='float a=max(p.z+12.,0.),b=max(23.2-p.z,0.);return clamp(.95*exp(-a/4.2)+.95*exp(-b/4.2)+.05,0.,1.);'
const P=(c,r,o={})=>mistnost(c,r,{svit,den,klic:'C',...o}),IN={podlaha:P(0x9a9184,.38),strop:P(0xc9cac6,.85,{strop:.62}),stena:P(0xd3cfc4,.8),modra:P(0x3f6d8c,.5),sedak:P(0x1b2024,.42),kov:P(0x70777b,.4),vinova:P(0x6d1f22,.5),tma:P(0x15181a,.7)}
// sedačky a drobné kovy čekárny z dálky za sklem nejsou vidět
IN.sedak.userData.drobne=IN.kov.userData.drobne=IN.tma.userData.drobne=true
const BRANA=lit(0xf59a1e,1.5,.75),REKLAMA=lit(0xb9c6d0,.72,.42),CEDULE=lit(0x2f62b8,.8,.55),DISPLEJ=lit(0x3f6fae,.9,.5),ZHASLA=new T.MeshStandardMaterial({color:0x8d9192,roughness:.6})
// pás oken: prosklení, tyrkysové plné tabule, prostupy u krčků se zaskleným nadsvětlíkem
function ribbon(k,z,s,from,to,holes,turq){
 const {glassLow:a,glassHigh:b}=PIER,pts=[from,to],zvl=[];for(const h of holes)zvl.push([h-2.1,h+2.1,1]);for(const t of turq)zvl.push([...t,2])
 const uvnitr=(u,kde=[1,2])=>zvl.find(q=>kde.includes(q[2])&&u>q[0]+.01&&u<q[1]-.01);for(const q of zvl)pts.push(q[0],q[1]);for(let u=from;u<to;u+=MOD)if(!uvnitr(u)&&zvl.every(q=>Math.abs(u-q[0])>.7&&Math.abs(u-q[1])>.7))pts.push(u)
 const P=[...new Set(pts.filter(u=>u>=from&&u<=to).map(u=>+u.toFixed(2)))].sort((x,y)=>x-y)
 for(let i=0;i<P.length-1;i++){const x=P[i],y=P[i+1],c=(x+y)/2,w=y-x,q=uvnitr(c,[1])||uvnitr(c,[2]);if(w<.05)continue
  if(q?.[2]===1){const o=s<0?8.72:a+2.6;k.box(SKLO,c,(o+b)/2,z,w,b-o,.05);k.box(M.frame,c,o,z+s*.04,w,.09,.13);k.box(M.frame,c,b,z+s*.04,w,.09,.13);if(s>0)k.box(PLECH,c,(a+o)/2,z,w,o-a,.12);continue}
  if(q){k.box(M.turq,c,(a+b)/2,z,w,b-a,.05);k.box(M.dark,c,(a+b)/2,z-s*.12,w,b-a,.05)}else k.box(SKLO,c,(a+b)/2,z,w,b-a,.05)
  for(const y of [a,a+1.3,a+2.6,b])k.box(M.frame,c,y,z+s*.04,w,.075,.12)}
 for(const u of P){const v=holes.some(h=>Math.abs(Math.abs(u-h)-2.1)<.02);k.box(M.frame,u,(a+b)/2,z+s*.05,v?.12:.075,b-a,.16)}
}
export function buildPier(scene){
 const g=new T.Group(),k=new Kit(),{u0,u1,soffit:s0,glassLow:a,glassHigh:b,floor}=PIER;roof(k)
 const ZADA=[];for(let u=OD+9;u<211;u+=12)if(Math.abs(u+1.5-83)>5.5&&Math.abs(u+1.5-137)>7.5&&Math.abs(u+1.5-10.7)>4)ZADA.push([u,u+3]);ZADA.push([79,87],[131,143])
 for(const [z,s,holes,turq] of [[-12,-1,STUBS.map(q=>q.u),[...STUBS.flatMap(q=>[[q.u-3.6,q.u-2.1],[q.u+2.1,q.u+3.6]]),[206,213]]],[23.2,1,[9,12.5,83,135,140],ZADA]]){
  k.box(PLECH,102.5,(b+11.3)/2,z,221,11.3-b,.22);k.box(PLECH,102.5,(s0+a)/2,z,221,a-s0,.22);k.box(M.alu,102.5,s0,z+s*.02,221,.1,.3);ribbon(k,z,s,OD,213,holes,turq)
  // zapuštěné přízemí: sloupy, prosklení, vrata, plech
  const wz=z-s*4.2;for(let u=-4.5;u<213;u+=7.5){k.cyl(M.concrete,u,s0/2,z-s*1.1,.34,.34,s0,18);k.cyl(M.dark,u,.12,z-s*1.1,.42,.42,.24,18)}
  reseed(s>0?31:17);for(let u=9;u<212;u+=7.5){const t=rnd();if(t<.62){k.box(M.glass,u+3.75,1.95,wz,7.3,3.1,.05);k.box(M.panel,u+3.75,.2,wz,7.5,.4,.12);for(let i=0;i<=5;i++)k.box(M.frame,u+i*1.5,1.95,wz+s*.04,.07,3.2,.12);k.box(M.frame,u+3.75,2.6,wz+s*.04,7.5,.07,.1)}
   else if(t<.82){k.box(M.corrX,u+3.75,1.95,wz,7.5,3.9,.12);k.box(M.alu,u+2.2,1.5,wz+s*.09,2.6,3,.05);k.box(M.dark,u+5.9,1.05,wz+s*.09,1,2.1,.05)}
   else{k.box(M.panel,u+3.75,1.95,wz,7.5,3.9,.12);k.box(M.dark,u+3.75,1.6,wz+s*.08,3.4,3.1,.05)}k.box(M.panel,u+3.75,3.7,wz+s*.02,7.5,.42,.14)}
  for(let u=-3;u<212;u+=5)k.box(M.lampLow,u,s0-.03,z-s*2.2,1.2,.05,.16)
 }
 // severozápadní čelo
 k.box(M.panelZ,-7.9,(b+11.3)/2,5.6,.22,11.3-b,35.4);k.box(M.panelZ,-7.9,(s0+a)/2,5.6,.22,a-s0,35.4);k.box(SKLO,-7.9,(a+b)/2,5.6,.05,b-a,35.2)
 for(let z=-12;z<=23.3;z+=35.2/10)k.box(M.frame,-7.95,(a+b)/2,z,.16,b-a,.075);for(const y of [a,a+1.3,a+2.6,b])k.box(M.frame,-7.94,y,5.6,.13,.09,35.2)
 for(let z=-8;z<22;z+=6)k.cyl(M.concrete,-5,s0/2,z,.34,.34,s0,18);k.box(M.concrete,9,s0/2,5.6,.3,s0,26.8)
 k.box(M.panelZ,213,7.9,5.6,.2,8,35)
 k.box(M.soffit,102.5,s0+.12,5.6,221,.16,35);g.name='prst C';k.build(g,{stin:true})
 g.traverse(o=>{if(o.material===SKLO)o.renderOrder=3}) // dřív než sklo mostů, které stojí před ním
 // vnitřek podle fotografií z čekárny a chodby (HOCHTIEF CZ, 2005): chodba s pojízdným pásem uprostřed, po stranách čekárny otevřené až k oknům, obklad stěn
 // a sloupů do výšky dveří modrý. Rozmístění bloků se zázemím, rozsvícené úseky a počty sedadel jsou naše.
 const i=new Kit(),F=floor;i.box(IN.podlaha,102.5,F-.1,5.6,220,.2,34.8);i.box(IN.strop,102.5,10.5,5.6,220,.1,34.8)
 const blok=(a,b,z0,z1,s)=>{const c=(a+b)/2,w=b-a,z=(z0+z1)/2,d=z1-z0;i.box(IN.modra,c,F+1.1,z,w,2.2,d);i.box(IN.stena,c,F+3.75,z,w-.06,3.1,d-.06);const f=s<0?z0:z1,p=f+s*.05;i.box(IN.tma,a+1.7,F+1.05,p,1.1,2.1,.08);i.box(IN.tma,b-2.6,F+1.05,p,2,2.1,.08);if(w>10)i.box(REKLAMA,c-.4,F+1.45,p,2.6,1.5,.08);i.box(CEDULE,b-2.6,F+2.42,p,1.5,.32,.1)}
 const BP=[[2,12],[52,65],[88,100],[116,131],[159,172],[197,211.5]],BZ=[[20,33],[58,71],[98,111],[150,163],[186,199]];for(const [a,b] of BP)blok(a,b,-5.4,1,-1);for(const [a,b] of BZ)blok(a,b,10.2,16.6,1)
 const v=(l,u,m=.4)=>l.some(([a,b])=>u>a-m&&u<b+m)
 for(let u=OD+MOD;u<211;u+=7.5)for(const [z,l] of [[-9.2,[]],[.9,BP],[10.3,BZ],[20.4,[]]]){if(v(l,u))continue;i.cyl(IN.modra,u,F+1.1,z,.31,.31,2.2,14);i.cyl(IN.stena,u,F+3.75,z,.29,.29,3.1,14)}
 // stropní světla: ve zhasnutých úsecích svítí jen každé čtvrté
 {let n=0;for(let u=OD+MOD/2;u<211;u+=MOD){const on=uroven(u);n++;for(const z of [-10.2,-7.2,-3.4]){if(z>-6&&v(BP,u,0))continue;i.box(on>.5||(n+(z<-9?0:2))%4===0?M.lamp:ZHASLA,u,10.42,z,1.2,.05,.3)}for(const z of [14.6,18.2,21.4]){if(z<17&&v(BZ,u,0))continue;i.box(on>.3||n%3===0?M.lamp:ZHASLA,u,10.42,z,1.2,.05,.3)}for(const z of [3.1,5.6,8.1])i.box(M.lamp,u,10.42,z,z===5.6?2.2:1.2,.05,.3)}}
 // pojízdný pás
 for(const [a,b] of [[16,94],[112,190]])for(const z of [4.6,6.6]){i.box(IN.tma,(a+b)/2,F+.98,z,b-a,.1,.12);i.box(IN.kov,(a+b)/2,F+.45,z,b-a,.9,.05)}
 // sedadla v řadách kolmo k oknu, zády k sobě
 const rada=(u,z0,n,s)=>{i.box(IN.kov,u,F+.36,z0+s*(n*.6-.6)/2,.1,.08,n*.6);for(let q=0;q<n;q++)for(const d of [-1,1]){i.box(IN.sedak,u+d*.36,F+.43,z0+s*q*.6,.48,.06,.52);i.box(IN.sedak,u+d*.13,F+.74,z0+s*q*.6,.06,.6,.52,0,0,-d*.16)}for(const q of [0,n-1])i.box(IN.kov,u,F+.17,z0+s*q*.6,.7,.34,.06)}
 reseed(5);for(let u=-4.6;u<210;u+=3.1){if(STUBS.every(q=>Math.abs(q.u-u)>3.4))rada(u,-11,rnd()<.3?4:5,1);if(!v(BP,u,1.2)&&rnd()<.6&&STUBS.every(q=>Math.abs(q.u-u)>5))rada(u,-6.6,4,1);if(rnd()<.82)rada(u+.8,22.2,5,-1)}
 // východy: vínový pult se stěnou, svítící číslo, obrazovky zády k ploše, prosklené přepážky mezi úseky
 for(const q of STUBS){const u=q.u-4.6;i.box(IN.vinova,u,F+.56,-8.4,2.2,1.12,.65);i.box(IN.vinova,u,F+1.15,-6.9,2.6,2.3,.12);i.box(DISPLEJ,u,F+2.75,-6.95,1.5,.55,.08);i.box(IN.tma,q.u,8.98,-9,2.1,.74,.2);i.box(BRANA,q.u,8.98,-9,1.96,.6,.24);for(const x of [-.7,.7])i.box(IN.tma,q.u+x,9.9,-9,.05,1.15,.05)}
 for(let u=6;u<208;u+=15){if(STUBS.some(q=>Math.abs(q.u-u)<3))continue;i.box(IN.tma,u,8.85,-8.6,1.15,.7,.14);i.box(DISPLEJ,u,8.85,-8.51,1.03,.58,.02);i.box(IN.tma,u,9.85,-8.6,.05,1.3,.05);i.box(IN.tma,u+5,8.85,19.8,1.15,.7,.14);i.box(IN.tma,u+5,9.85,19.8,.05,1.3,.05)}
 for(const [u] of USEKY.slice(1)){for(let z=-11.4;z<1;z+=2.05)i.box(IN.tma,u,F+1.5,z,.07,3,.07);for(const y of [F+.08,F+1.1,F+3])i.box(IN.tma,u,y,-5.3,.06,.07,12.3)}
 i.build(g,{cast:false});scene.add(g);return g
}
