import * as T from 'three'
import {LAND} from './field.js'
import {teren,PRED2} from './teren.js'
import {V,Kit,MAT as M,reseed,rnd,clamp,mix,skin,glass,room} from './kit.js'
// Terminál 2, spojovací hala, prst D, estakáda a řídicí věž.
// Výšky a hrany: DMP ČÚZK. Střechy, světlíky, estakáda: ortofoto. Fasády, konzoly, žaluzie a věž: fotografie z Wikimedia Commons (seznam v docs/nova.md).
export const D={u0:238.2,u1:476,w0:23.6,w1:47,h:14.4},DSTANDS={26:284.3,27:330.1,28:375.8,29:421.4,30:467.1,31:512.6},DROOT=[240.7,288,335.7,380.7,425.7,470.7],DNOSE=76.6,DECK=6.2,VEZ=3.3 // DECK: estakáda nad příjezdem, VEZ: pata řídicí věže nad letištní plochou
const std=(c,r,m=0,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o})
export const TM={
 roof:skin(std(0xb4babd,.44,.5),{dirt:.12,streak:0,ribs:[{axis:'x',pitch:.46,width:.06,depth:.26,bump:.4}]}),flat:skin(std(0xc6c5c0,.86),{dirt:.24}),under:skin(std(0x596065,.7,.2),{dirt:.06,ribs:[{axis:'x',pitch:.3,width:.1,depth:.35,bump:.6}]}),
 truss:std(0x2b3238,.5,.4),pale:std(0xc3c8ca,.4,.35),navy:std(0x1c3158,.42,.2),deck:skin(std(0x9d9d98,.9),{dirt:.22,streak:.2,ribs:[{axis:'x',pitch:7.5,width:.05,depth:.5,bump:.2}]}),deckZ:skin(std(0x9d9d98,.9),{dirt:.22,streak:.2,ribs:[{axis:'z',pitch:7.5,width:.05,depth:.5,bump:.2}]}),column:skin(std(0xb9b9b4,.85),{dirt:.12,streak:.1}),
 hall:glass(0x0b434c,.66,{cell:[1.87,1.6]}),clear:glass(0x0c4650,.62,{cell:[2,2]}),sky:(m=>{m.roughness=.12;m.metalness=.1;return m})(room(0x1a2224,.12,.55)),blueGlass:null,bluePanel:std(0x35597c,.5,.2),greyPanel:std(0x7c7f80,.7),louvre:std(0x272f3b,.5,.35),canopy:glass(0x2a7f80,.55,{cell:[2.4,3]})
}
// prosklená stěna: tabule a rošt. ax = osa, podél které stěna běží; s = strana, kam se dívá
export function curtain(k,ax,at,s,a,b,y0,y1,dx,rows,mat=M.glass,o={}){
 const X=ax==='x',box=(m,p,y,l,h,d,off=0)=>X?k.box(m,p,y,at+s*off,l,h,d):k.box(m,at+s*off,y,p,d,h,l),L=b-a,n=Math.max(1,Math.round(L/dx)),fm=o.frame||M.frame
 box(mat,(a+b)/2,(y0+y1)/2,L,y1-y0,.05);for(let i=0;i<=n;i++)box(fm,a+L*i/n,(y0+y1)/2,.07,y1-y0,.16,.05);for(let j=0;j<=rows;j++)box(fm,(a+b)/2,mix(y0,y1,j/rows),L,.08,.13,.04)
}
export const wall=(k,ax,at,s,a,b,y0,y1,d=.22,m)=>ax==='x'?k.box(m||M.panel,(a+b)/2,(y0+y1)/2,at-s*d/2,b-a,y1-y0,d):k.box(m||M.panelZ,at-s*d/2,(y0+y1)/2,(a+b)/2,d,y1-y0,b-a)
// pás oken v plášti: plech, sklo, plech
export function band(k,ax,at,s,a,b,y0,y1,g){let y=y0;for(const [lo,hi,rows=2,dx=3] of g){if(lo>y)wall(k,ax,at,s,a,b,y,lo);curtain(k,ax,at-s*.06,s,a,b,lo,hi,dx,rows);y=hi}if(y<y1)wall(k,ax,at,s,a,b,y,y1)}
export const flat=(k,a,b,c,d,h,edge=.5)=>{k.box(TM.flat,(a+b)/2,h-.1,(c+d)/2,b-a,.2,d-c);if(edge)for(const [x,z,l,w] of [[(a+b)/2,c+.12,b-a,.24],[(a+b)/2,d-.12,b-a,.24],[a+.12,(c+d)/2,.24,d-c],[b-.12,(c+d)/2,.24,d-c]])k.box(M.alu,x,h+edge/2-.05,z,l,edge,w)}
export function rooms(i,a,b,c,d,y,h,{lamps=6,rows=[.25,.75],back=null}={}){i.box(M.inFloor,(a+b)/2,y,(c+d)/2,b-a,.12,d-c);i.box(M.inCeil,(a+b)/2,y+h,(c+d)/2,b-a,.1,d-c);if(back!=null)i.box(M.inWall,(a+b)/2,y+h/2,back,b-a,h,.2);for(let u=a+lamps/2;u<b;u+=lamps)for(const r of rows)i.box(M.lamp,u,y+h-.12,mix(c,d,r),lamps*.42,.05,.18)}
// hala: naměřený řez střechou
const PROF=[[-73,17.7],[-70,18.77],[-66,20],[-62,21.07],[-58,22.02],[-54,22.86],[-50,23.59],[-46,24.22],[-42,24.69],[-38,25.06],[-34,25.31],[-30,25.5],[-25,25.54],[-20,25.35],[-15,25],[-10,24.5],[-5,23.85],[0,23.1],[2,22.75]]
const roofAt=w=>{for(let i=1;i<PROF.length;i++)if(w<=PROF[i][0]){const a=PROF[i-1],b=PROF[i];return mix(a[1],b[1],(w-a[0])/(b[0]-a[0]))}return PROF[PROF.length-1][1]}
const HU=[308.7,475.7],FRONT=-60.2,BACK=1.8
function strip(u0,u1,off,w0=-73,w1=2,n=36,flip){const P=[],I=[];for(let i=0;i<=n;i++){const w=mix(w0,w1,i/n),y=roofAt(w)+off;P.push(u0,y,w,u1,y,w)}for(let i=0;i<n;i++){const a=i*2;flip?I.push(a,a+1,a+2,a+1,a+3,a+2):I.push(a,a+2,a+1,a+1,a+2,a+3)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g}
function fascia(u,s,top,bot,w0=-73,w1=2,n=36){const P=[],I=[];for(let i=0;i<=n;i++){const w=mix(w0,w1,i/n),y=roofAt(w);P.push(u,y+top,w,u,y+bot,w)}for(let i=0;i<n;i++){const a=i*2;s>0?I.push(a,a+2,a+1,a+1,a+2,a+3):I.push(a,a+1,a+2,a+1,a+3,a+2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g}
function hall(k,i){
 const N=22,P0=314.0,DP=7.462,cuts=[];for(let j=0;j<N;j++)cuts.push(P0+j*DP);let a=HU[0]-.5;const E=HU[1]+.5
 for(const c of [...cuts,E+.55]){const b=c-.55;k.add(TM.roof,strip(a,b,0));k.add(TM.under,strip(a,b,-.35,-73,2,36,true));k.add(M.alu,fascia(a,-1,0,-.35));k.add(M.alu,fascia(b,1,0,-.35));k.box(M.alu,(a+b)/2,roofAt(-73)-.17,-73.02,b-a,.36,.1);k.box(M.alu,(a+b)/2,roofAt(2)-.17,2.02,b-a,.36,.1);a=c+.55}
 for(const c of cuts){k.add(TM.sky,strip(c-.56,c+.56,-.24,-59.5,2));k.add(TM.under,strip(c-.56,c+.56,-.24,-73,-59.5));k.add(TM.under,strip(c-.56,c+.56,-.3,-73,-59.5,8,true))}
 k.box(M.alu,(HU[0]+HU[1])/2,roofAt(-59.4)+.06,-59.4,HU[1]-HU[0]+1,.14,.5)
 for(let j=0;j<11;j++)for(const w of [-44.5,-26.5,-13.5]){const u=318+j*14.92;if(u<HU[1]-2){k.box(M.alu,u,roofAt(w)+.3,w,1.9,.6,2.6);k.box(M.screen,u,roofAt(w)+.63,w,1.6,.06,2.2)}}
 // čelní sklo pod konzolou, nad ním plech, nahoře příhradové konzoly
 curtain(k,'x',FRONT,-1,HU[0]+.4,HU[1]-1.1,DECK+.1,15.6,3.73,6,TM.hall);wall(k,'x',FRONT,-1,HU[0]+.4,HU[1]-1.1,15.6,roofAt(FRONT)-.3,.3);k.box(M.panel,HU[1]-.55,(DECK+roofAt(FRONT))/2,FRONT,1.1,roofAt(FRONT)-DECK-.4,1.1)
 for(let u=HU[0]+4;u<HU[1];u+=14.92/2*2){const b0=V(u,16.4,FRONT),b1=V(u,17.1,-71.8);k.bar(TM.pale,b0,b1,.34);const top=q=>V(u+q,roofAt(-73+.2)-.6,-72.4),tb=q=>V(u+q,roofAt(FRONT)-.7,FRONT);for(const q of [-1.1,1.1]){k.bar(TM.truss,tb(q),top(q),.16);const n=5;for(let j=0;j<n;j++){const t0=j/n,t1=(j+.5)/n,t2=(j+1)/n,A=V().lerpVectors(tb(q),top(q),t0),B=V().lerpVectors(b0,b1,t1),C=V().lerpVectors(tb(q),top(q),t2);k.bar(TM.truss,A,B,.1);k.bar(TM.truss,B,C,.1)}}for(let j=0;j<=5;j++)k.bar(TM.truss,V().lerpVectors(tb(-1.1),top(-1.1),j/5),V().lerpVectors(tb(1.1),top(1.1),j/5),.09)}
 // přízemí pod estakádou
 curtain(k,'x',FRONT,-1,HU[0]+.4,HU[1],.35,4.2,3.73,2);wall(k,'x',FRONT,-1,HU[0]+.4,HU[1],4.2,DECK+.1);wall(k,'x',FRONT,-1,HU[0]+.4,HU[1],0,.35)
 // štíty
 for(const [u,s] of [[HU[1],1],[HU[0],-1]]){const y0=s>0?DECK+.6:12.2,sh=new T.Shape();sh.moveTo(-FRONT,y0);const S=30;for(let j=0;j<=S;j++){const w=mix(FRONT,BACK,j/S);sh.lineTo(-w,roofAt(w)-.95)}sh.lineTo(-BACK,y0);const g=new T.ShapeGeometry(sh);g.rotateY(Math.PI/2);if(s<0)g.index.array.reverse();k.add(TM.hall,g,new T.Matrix4().makeTranslation(u,0,0));if(s<0){const n=g.attributes.normal;void n}
  k.add(TM.pale,fascia(u+s*.28,s,-.3,-1.25,FRONT,2));k.box(TM.pale,u,12,BACK+.05,.7,24,.5)
  for(let w=FRONT;w<=BACK+.1;w+=1.94){const h=roofAt(w)-1-y0;k.box(M.frame,u+s*.05,y0+h/2,w,.16,h,.07)}
  for(let y=y0;y<25.3;y+=1.62){let a=null;for(let w=FRONT;w<=BACK+.6;w+=.5){const ok=roofAt(Math.min(w,BACK))-1>y&&w<=BACK;if(ok&&a==null)a=w;if(!ok&&a!=null){k.box(M.frame,u+s*.04,y,(a+w)/2,.13,.08,w-a);a=null}}}
  if(s>0){ // žaluziový štít před sklem na jihovýchodě
   for(let j=0;j<15;j++)k.box(TM.louvre,u+1.5,8.6+j*.62,-28,.42,.06,43,0,0,.5);for(let w=-49;w<=-7;w+=3.88){k.bar(TM.louvre,V(u+1.25,8.2,w),V(u+1.25,Math.min(roofAt(w)-1.3,20),w),.16);k.bar(TM.louvre,V(u+1.25,18,w),V(u+.1,19.6,w-.9),.08);k.bar(TM.louvre,V(u+1.25,18,w),V(u+.1,19.6,w+.9),.08);k.bar(TM.louvre,V(u+1.25,9,w),V(u+.1,9,w),.08)}
   wall(k,'z',u,1,FRONT,BACK,4.4,y0);curtain(k,'z',u,1,FRONT,BACK,.4,4.4,1.94,2);wall(k,'z',u,1,FRONT,BACK,-PRED2,.4)}}
 curtain(k,'x',BACK,1,HU[0]+.4,HU[1]-.4,17.9,21.6,3.73,2,TM.hall);wall(k,'x',BACK,1,HU[0],HU[1],17,17.9);wall(k,'x',BACK,1,HU[0],HU[1],21.6,22.5)
 // vnitřek: odbavovací pulty, stromové sloupy, příhradové vazníky, světla
 const uc=(HU[0]+HU[1])/2,l=HU[1]-HU[0]-.6;i.box(M.inFloor,uc,DECK+.02,(FRONT+BACK)/2,l,.14,BACK-FRONT-.4);i.box(M.inWall,uc,14.6,BACK-.6,l,9.8,.2)
 i.box(M.inWall,uc,DECK+2.3,-6,l-8,4.6,10);for(let u=HU[0]+10;u<HU[1]-8;u+=9){i.box([M.wood,M.sign,M.monitor,M.wood][Math.round(u/9)%4],u,DECK+3.5,-11.1,6.5,.9,.12);i.box(M.lampLow,u,DECK+1.5,-11.06,6.2,2.2,.05)}
 for(let j=0;j<12;j++){const u=HU[0]+4+j*14.92;if(u>HU[1]-2)break;for(const w of [-49,-24]){k.cyl(TM.pale,u,DECK+4,w,.26,.26,8,14);for(const [a,b] of [[-3.4,-4.6],[3.4,-4.6],[-3.4,4.6],[3.4,4.6]])k.bar(TM.pale,V(u,DECK+7.9,w),V(clamp(u+a,HU[0]+.6,HU[1]-.6),roofAt(w+b)-1.5,w+b),.13)}
  let p=null;for(let w=FRONT+.3;w<=1.4;w+=3.05){const t=V(u,roofAt(w)-.75,w),b=V(u,roofAt(w)-2.1,w+1.5);if(p){k.bar(TM.truss,p[0],t,.13);k.bar(TM.truss,p[1],b,.13);k.bar(TM.truss,p[1],t,.07)}k.bar(TM.truss,t,b,.07);p=[t,b]}}
 for(let j=0;j<9;j++){const u=322+j*17.6;i.box(M.inWall,u,DECK+.55,-36,2.2,1.05,21);i.box(M.seat,u,DECK+1.1,-36,2.4,.06,21.2);for(const s of [-1,1])i.box(M.steel,u+s*2.1,DECK+.35,-36,1.1,.5,21);i.box(M.inWall,u,DECK+3.1,-36,1,.5,21);for(let w=-45.5;w<-26;w+=2.2)for(const s of [-1,1])i.box(M.monitor,u+s*.56,DECK+3.1,w,.06,.42,1.5)}
 for(const c of [HU[0]+3,...cuts.map(c=>c+DP/2)])if(c<HU[1]-1)for(let w=-55;w<0;w+=9)i.box(M.lamp,c,roofAt(w)-.95,w,1.1,.06,1.1)
}
const STR=20.3 // střecha mezi halou a prstem D
function prstD(k,i){
 const {u0,u1,w0,w1,h}=D,s0=4.2,B=[[5.5,8.6,2],[10,12.9,2]];band(k,'x',w1,1,u0,u1,s0,h,B);band(k,'z',u0,-1,w0,w1,s0,h,B);band(k,'z',u1,1,w0,w1,0,h,[[.5,3.4,2],...B]);flat(k,u0,u1,w0,w1,h,.45)
 k.box(M.soffit,(u0+u1)/2,s0+.05,(w0+w1)/2,u1-u0-.4,.14,w1-w0-.4);k.box(M.alu,(u0+u1)/2,s0,w1,u1-u0,.1,.3)
 for(let u=u0+3;u<u1;u+=7.5){k.cyl(M.concrete,u,s0/2,w1-1.1,.34,.34,s0,18);k.cyl(M.dark,u,.12,w1-1.1,.42,.42,.24,18)}for(let w=w0+3;w<w1-2;w+=6)k.cyl(M.concrete,u0+1.1,s0/2,w,.34,.34,s0,18)
 reseed(43);const z=w1-4.6;for(let u=u0+3;u<u1-7;u+=7.5){const t=rnd();if(t<.42){k.box(M.glass,u+3.75,1.95,z,7.3,3.1,.05);for(let j=0;j<=5;j++)k.box(M.frame,u+j*1.5,1.95,z+.04,.07,3.2,.12);k.box(M.panel,u+3.75,.2,z,7.5,.4,.12)}else if(t<.8){k.box(M.corrX,u+3.75,2.1,z,7.5,4.2,.12);k.box(M.dark,u+3.75,1.85,z+.08,5.4,3.6,.05);for(let j=1;j<8;j++)k.box(M.steel,u+3.75,j*.45,z+.12,5.4,.03,.02)}else{k.box(M.panel,u+3.75,2.1,z,7.5,4.2,.12);k.box(M.dark,u+2,1.05,z+.08,1,2.1,.05)}k.box(M.panel,u+3.75,3.9,z+.02,7.5,.5,.14)}
 for(let u=u0+4;u<u1;u+=5)k.box(M.lampLow,u,s0-.05,w1-2.4,1.2,.05,.16);k.box(M.concrete,(u0+u1)/2,2,w0+8,u1-u0-2,4,.4)
 rooms(i,u0+.4,u1-.4,w0+8,w1-.3,4.9,4.1,{lamps:4,rows:[.3,.6,.88],back:w0+8});rooms(i,u0+.4,u1-.4,w0+10,w1-.3,9.45,4,{lamps:5,rows:[.35,.8],back:w0+10})
 for(let u=u0+8;u<u1-5;u+=15){i.box(M.sign,u,8.2,w0+8.4,2,.5,.12);i.box(M.wood,u+6,6.4,w0+8.6,5,2.8,.5);i.box(M.monitor,u+11,7.8,w0+8.3,1.6,.9,.1)}for(let u=u0+4;u<u1;u+=5.2)for(const w of [w1-3,w1-5.4]){i.box(M.seat,u,5.45,w,3.1,.08,.5);i.box(M.seat,u,5.76,w-.27,3.1,.5,.06)}
 // střešní drobnosti podle ortofota
 for(const u of [361,379,391,440,463])k.box(M.hvac,u,h+.6,w0+8.5,1.8,1.2,1.8);for(const u of [421,433.5,453])k.box(M.hvac,u,h+.6,w0+4.4,1.8,1.2,1.8);for(const u of [306,345,401])k.box(M.alu,u,h+.12,(w0+w1)/2,.6,.24,w1-w0-1)
 // příčka mezi prstem D a halou, na ní řada vzduchotechnik
 const m=[262,u1,BACK,w0,STR];flat(k,309,u1,BACK,w0,STR,.4);band(k,'x',w0,1,262,u1,h,STR,[[15.7,17.4,1,3]]);band(k,'z',u1,1,BACK,w0,0,STR,[[.5,3.4,2],[5.5,8.6,2],[10,12.9,2],[15.7,17.4,1]]);rooms(i,263,u1-.4,w0-8,w0-.3,14.7,4,{lamps:6,rows:[.6],back:w0-8});void m
 for(const [a,b] of [[317,329],[333,345.5],[354.3,362],[373,381],[395.3,408],[410,423],[425.4,433],[435.2,447],[454.3,462]]){k.box(M.hvac,(a+b)/2,STR+1.5,16.5,b-a-.4,3,11);for(let j=a+1.4;j<b-.6;j+=2.6)k.box(M.dark,j,STR+1.7,22.03,1.9,2,.06);k.box(M.galv,a+2.2,STR+1.4,8,1.5,1.4,6.4);k.box(M.galv,b-2.2,STR+1.4,7.2,1.5,1.4,7.6);k.box(M.galv,(a+b)/2,STR+2.2,5,b-a-1,1.2,1.4)}
}
// spojovací hala u prstu C: polovina oblouku, velké prosklené čelo k ploše
const AU=[213.6,239.8],AW=[-25.7,25],ARC=[[213.6,14.6],[214.6,16.7],[216,17.7],[218,18.4],[220,18.95],[222.5,19.5],[225,19.95],[227.5,20.3],[230,20.6],[233,20.85],[236,21],[239.8,21]]
const arcAt=u=>{for(let i=1;i<ARC.length;i++)if(u<=ARC[i][0]){const a=ARC[i-1],b=ARC[i];return mix(a[1],b[1],(u-a[0])/(b[0]-a[0]))}return 21}
function joint(k,i){
 const sheet=(w0,w1,o,m)=>{const P=[],I=[];ARC.forEach(([u,y])=>P.push(u,y+o,w0,u,y+o,w1));for(let j=0;j<ARC.length-1;j++){const a=j*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();k.add(m,g)}
 let a=AW[0];for(let j=0;j<=9;j++){const c=j<9?-24.4+j*5.95:AW[1]+.55;sheet(a,c-.55,0,M.roofEnd);if(j<9){sheet(c-.55,c+.55,-.12,TM.sky);for(const q of [-.6,.6])for(let n=1;n<ARC.length-1;n++)k.bar(M.alu,V(ARC[n][0],ARC[n][1]+.08,c+q),V(ARC[n+1][0],ARC[n+1][1]+.08,c+q),.12,.16)}a=c+.55}
 wall(k,'z',AU[0],-1,AW[0],AW[1],11.4,14.9);wall(k,'z',AU[1],1,AW[0],AW[1],14.8,20.95);wall(k,'z',AU[0],-1,AW[0],-13,0,11.4)
 // čelo: hliníkový rám, uvnitř rošt 6 × 11 tabulí
 for(const [w,s] of [[AW[1],1],[AW[0],-1]]){const y0=s>0?4.3:15.9,sh=new T.Shape();sh.moveTo(AU[0]+1.3,y0);for(const [u,y] of ARC)if(u>=215)sh.lineTo(clamp(u,AU[0]+1.3,AU[1]-1.6),y-1);sh.lineTo(AU[1]-1.6,y0);const g=new T.ShapeGeometry(sh);if(s<0)g.index.array.reverse();k.add(TM.clear,g,new T.Matrix4().makeTranslation(0,0,w-s*.12))
  const fr=new T.Shape();fr.moveTo(AU[0],y0-.6);for(const [u,y] of ARC)fr.lineTo(u,y+.05);fr.lineTo(AU[1],y0-.6);const h=new T.Path();h.moveTo(AU[0]+1.3,y0);for(const [u,y] of ARC)if(u>=215)h.lineTo(clamp(u,AU[0]+1.3,AU[1]-1.6),y-1);h.lineTo(AU[1]-1.6,y0);fr.holes.push(h);const e=new T.ExtrudeGeometry(fr,{depth:.45,bevelEnabled:false});k.add(M.alu,e,new T.Matrix4().makeTranslation(0,0,s>0?w-.35:w-.1))
  const n=6;for(let j=0;j<=n;j++){const u=mix(AU[0]+1.3,AU[1]-1.6,j/n),t=arcAt(u)-1;k.box(M.frame,u,(y0+t)/2,w,.1,t-y0,.2)}for(let y=y0;y<20;y+=1.42){let a0=AU[0]+1.3;while(arcAt(a0)-1<y&&a0<AU[1]-1.6)a0+=.4;if(a0<AU[1]-2)k.box(M.frame,(a0+AU[1]-1.6)/2,y,w,AU[1]-1.6-a0,.09,.18)}
  if(s>0){wall(k,'x',w,1,AU[0],AU[1],3.5,3.75);curtain(k,'x',w-1.2,1,AU[0]+1,AU[1]-1,.3,3.6,2.4,2);for(let u=AU[0]+3;u<AU[1];u+=6.6)k.cyl(M.concrete,u,1.8,w-.5,.34,.34,3.6,18);
   for(let j=1;j<6;j++){const u=mix(AU[0]+1.3,AU[1]-1.6,j/6),t=arcAt(u)-1.4;for(const q of [-1.1,-2.1])k.bar(TM.navy,V(u,5,w+q),V(u,t,w+q),.15);for(let y=5.4;y<t-1;y+=1.42)k.bar(TM.navy,V(u,y,w-1.1),V(u,y+1.2,w-2.1),.07)}}}
 i.box(M.inFloor,226.7,4.9,0,25.6,.14,50);i.box(M.inWall,239.3,10.2,-1,.2,10.6,49);i.box(M.inWall,214,8.2,-1,.2,6.4,26);for(let w=-22;w<24;w+=5.95)for(const u of [219,226,233])i.box(M.lamp,u,arcAt(u)-1.6,w+3,.8,.1,.8);i.box(M.wood,232,6.6,10,7,3.2,8);i.box(M.sign,228.4,7.6,10,.1,.7,6);i.box(M.wood,221,6.2,-6,5,2.6,10);i.box(M.monitor,226.7,9.2,5,3.4,1.1,.2)
 // nízký přístavek u nájezdu k prstu D
 curtain(k,'x',34.6,1,227.5,238,.4,3.2,2.1,1);curtain(k,'z',227.5,-1,25,34.6,.4,3.2,2.1,1);wall(k,'x',34.6,1,227.5,238,3.2,3.9);wall(k,'z',227.5,-1,25,34.6,3.2,3.9);flat(k,227.5,238.2,25,34.6,3.9,.2)
}
// ploché střechy mezi prstem C, halou a Terminálem 1
function middle(k,i){
 const slope=(a,b,c,d,ha,hb,m=TM.flat)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([a,ha,c,a,ha,d,b,hb,c,b,hb,c,a,ha,d,b,hb,d],3));g.computeVertexNormals();k.add(m,g)}
 slope(214.5,308.8,-59,-25.6,15.8,15.8);band(k,'z',214.5,-1,-59,-25.7,0,16,[[.5,3.4,2],[5.5,8.6,2],[10.4,13,2]]);k.box(M.alu,214.6,16.05,-42.3,.3,.4,33.4);rooms(i,215,226,-58.6,-26,4.9,4.1,{rows:[.2,.4,.6,.8],lamps:5});rooms(i,215,226,-58.6,-26,9.7,4.2,{rows:[.2,.4,.6,.8],lamps:5});i.box(M.inWall,226,9,-42,.2,9,32)
 flat(k,239.8,262,-25.7,23.6,15.7,.2);wall(k,'z',262,-1,-25.7,23.6,15.7,STR);flat(k,262,309,-25.7,23.6,STR,.4);wall(k,'x',-25.7,-1,262,309,15.6,STR)
 const pent=(a,b,c,d,y,h,m)=>{for(const [ax,at,s,p,q] of [['x',c,-1,a,b],['x',d,1,a,b],['z',a,-1,c,d],['z',b,1,c,d]])wall(k,ax,at,s,p,q,y,h,.2);flat(k,a,b,c,d,h,.3);void m}
 pent(250,269,-54,-36.5,15.5,19.8);pent(274,284.4,-16.5,-.7,STR-.2,STR+4.5);pent(249.5,262.5,-119,-100,15,17.4);k.box(M.hvac,238.5,17,-46,14,2.6,9);k.box(M.hvac,271.5,STR+1.6,9,11,3.4,13);k.box(M.hvac,250.5,17.2,.4,12.6,3.2,12);k.box(M.galv,269,STR+.6,-.8,7,1.4,6);k.box(M.hvac,273,17.2,-102,9,3,8);k.box(M.hvac,236,15.9,-110,5,1.6,6);k.box(M.hvac,285,16.7,-29.5,13,2,3.2)
 // klenutá střecha se světlíky
 {const KL=15.3,n=12,C=[-73,-59],P=(t)=>[mix(C[0],C[1],t),Math.sin(t*Math.PI)*1.5],seg=(a,b,o,m)=>{const Q=[],I=[];for(let j=0;j<=n;j++){const [w,y]=P(j/n);for(const u of [a,b])Q.push(u,KL+y+o,w)}for(let j=0;j<n;j++){const p=j*2;I.push(p,p+2,p+1,p+1,p+2,p+3)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(Q,3));g.setIndex(I);g.computeVertexNormals();k.add(m,g)};let a=226;for(let j=0;j<=6;j++){const c=j<6?233+j*12:301.2;seg(a,c-1.2,0,M.roofEnd);if(j<6)seg(c-1.2,c+1.2,-.1,TM.sky);a=c+1.2}for(const [u,s] of [[226,-1],[300,1]]){const sh=new T.Shape();sh.moveTo(73,9);sh.lineTo(73,KL);for(let j=0;j<=n;j++){const [w,y]=P(j/n);sh.lineTo(-w,KL+y)}sh.lineTo(59,9);const g=new T.ShapeGeometry(sh);g.rotateY(Math.PI/2);if(s<0)g.index.array.reverse();k.add(M.panelZ,g,new T.Matrix4().makeTranslation(u,0,0))}}
 slope(226,300,-96,-73,14.7,14.7);wall(k,'x',-73,-1,226,300,14.6,15.34);wall(k,'x',-59,-1,226,300,15.2,15.84);band(k,'z',226,-1,-96,-59,9.6,14.8,[[10.8,13.4,1]]);band(k,'z',300,1,-96,-59,0,14.8,[[PRED2+.5,PRED2+3.6,2],[PRED2+5.6,PRED2+8.8,2]]);band(k,'x',-59,-1,300,308.8,0,15.8,[[PRED2+.5,PRED2+3.6,2],[PRED2+5.6,PRED2+8.8,2]]);rooms(i,288,299.6,-96,-59.4,4.9+PRED2,4.2,{rows:[.15,.4,.65,.9],lamps:5});flat(k,214.5,226,-109,-59,9.6,.5);band(k,'z',214.5,-1,-109,-59,0,9.6,[[.5,3.4,2],[5.5,8.4,2]]);rooms(i,215,225.6,-108.6,-59.4,4.7,4,{rows:[.1,.3,.5,.7,.9],lamps:5});for(let w=-106;w<-62;w+=3.2){k.box(TM.truss,217.3,11.6,w,5.4,.1,.1);k.box(TM.truss,214.8,10.6,w,.1,2,.1)}
}
// mosty prstu D: dvojitá chodba v ocelové příhradě, do pravého úhlu, na konci schodišťová věž
function trestles(k){
 const tube=(a,b,y0,y1,w,h,out)=>{const d=V().subVectors(b,a),L=d.length(),yaw=Math.atan2(d.x,d.z),c=V().addVectors(a,b).multiplyScalar(.5),rx=-Math.atan2(y1-y0,L),ym=(y0+y1)/2,put=(m,x,y,sx,sy,l=L)=>k.box(m,c.x+Math.cos(yaw)*x,ym+y,c.z-Math.sin(yaw)*x,sx,sy,l,yaw,rx)
  put(M.steel,0,-.12,w,.3);put(M.inFloor,0,.06,w-.2,.05);put(M.alu,0,h,w+.1,.16);put(TM.flat,0,h+.12,w-.1,.08);put(M.lamp,0,h-.14,.14,.05,L*.92);for(const s of [-1,1]){put(M.bridgeGlass,s*w/2,h/2,.04,h-.7);put(M.panelZ,s*w/2,.32,.1,.6);put(M.alu,s*w/2,h-.2,.1,.3)}
  if(out){const n=Math.round(L/2.9),dir=d.clone().normalize(),side=V(dir.z,0,-dir.x);for(const s of [-1,1]){const p=(t,y)=>V().lerpVectors(a,b,t).addScaledVector(side,s*(w/2+.35)).setY(mix(y0,y1,t)+y);for(const y of [-.35,h+.45])k.bar(TM.truss,p(0,y),p(1,y),.2);for(let j=0;j<=n;j++){k.bar(TM.truss,p(j/n,-.35),p(j/n,h+.45),.13);if(j<n)k.bar(TM.truss,p(j/n,j%2?-.35:h+.45),p((j+1)/n,j%2?h+.45:-.35),.1)}}
   for(let j=0;j<=n;j++){const q=V().lerpVectors(a,b,j/n);k.bar(TM.truss,q.clone().addScaledVector(side,w/2+.35).setY(mix(y0,y1,j/n)+h+.45),q.clone().addScaledVector(side,-w/2-.35).setY(mix(y0,y1,j/n)+h+.45),.1)}}}
 for(const r of DROOT){tube(V(r+1.6,0,47),V(r+1.6,0,69.6),5,4.7,3,3.2,true);tube(V(r+5.6,0,47),V(r+5.6,0,62.6),9.2,6.6,2.2,2.9,false);tube(V(r+.2,0,68),V(r+22,0,68),4.7,4.6,3,3.2,true);tube(V(r+4.6,0,63.6),V(r+22,0,63.6),6.5,4.6,2.2,2.9,false)
  for(const [u,w] of [[r+1.6,56],[r+1.6,67.8],[r+12,68],[r+20.5,68],[r+5.6,60]]){k.cyl(M.galv,u,2.1,w,.3,.3,4.2,16);k.box(M.concrete,u,.25,w,1.1,.5,1.1)}
  k.box(M.panel,r+22.8,6.3,65.8,3,3.8,7.2);k.box(M.alu,r+22.8,8.3,65.8,3.2,.2,7.4);k.box(M.screen,r+24.33,6.6,65.6,.05,1.6,4);k.box(M.concrete,r+27.6,2.4,64.6,5.6,4.8,.25);k.box(M.concrete,r+27.6,2.4,67,5.6,4.8,.25);k.box(M.corrX,r+27.8,5.6,65.8,6.4,.16,3.1,0,0,-.28);k.box(M.red,r+30.5,1.3,65.8,.2,2.6,2.2);for(const s of [-1,1])for(const w of [57.6,62])k.cyl(M.yellow,r+1.6+s*2.2,.55,w,.09,.09,1.1,12)}
}
function viaduct(scene,k,ground,tex){
 const N=u=>u<480?-101.3:u<520?mix(-101.3,-98.3,(u-480)/40):-98.3,Sx=[[312,-60.3],[476,-60.3],[478,-72],[488,-73.5],[497,-78.5],[505,-82.6],[516,-85.6],[530,-87.1],[604,-87]],S=u=>{for(let i=1;i<Sx.length;i++)if(u<=Sx[i][0]){const a=Sx[i-1],b=Sx[i];return mix(a[1],b[1],(u-a[0])/(b[0]-a[0]))}return -87},H=u=>{const t=clamp((u-518)/80);return DECK*(1-t*t*(3-2*t)*.35-t*.65)+.03}
 const us=[];for(let u=312;u<=600;u+=u>470?2:8)us.push(u);us.push(476,478);us.sort((a,b)=>a-b);const P=[],U=[],I=[];us.forEach(u=>{for(const w of [N(u),S(u)]){P.push(u,H(u)+teren(u,w),w);U.push((u-312)/292,1-(w+101.6)/41.6)}});for(let i=0;i<us.length-1;i++){const a=i*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();const o=new T.Mesh(g,ground(tex,{near:true,raised:true}));o.receiveShadow=o.castShadow=true;scene.add(o)
 for(let i=0;i<us.length-1;i++){const a=us[i],b=us[i+1];if(b-a<.1)continue;const y=(H(a)+H(b))/2;if(y>1.2){const c=(N(a)+S(a))/2,w=S(a)-N(a);k.box(TM.deck,(a+b)/2,y-.7,c,b-a+.02,1.1,w-3);k.box(TM.deck,(a+b)/2,y-.35,c,b-a+.02,.5,w-.2)}for(const [f,s] of [[N,-1],[S,1]]){if(s>0&&b<=478)continue;/* mezera, kudy se na estakádu najíždí od severu */const a0=s<0&&a===376?382.3:a,p=V(a0,H(a0)+.25,f(a0)),q=V(b,H(b)+.25,f(b));k.bar(TM.deck,p,q,.3,1.5);k.bar(TM.navy,p.clone().setY(H(a0)+1.25),q.clone().setY(H(b)+1.25),.09)}}
 for(let u=320;u<552;u+=15)for(const w of [N(u)+5,-82.5,...(u<476?[-66]:[])]){const h=H(u)-1.2;if(h<1||w>S(u)-2)continue;k.cyl(TM.column,u,h/2,w,.62,.62,h,24)}
 for(let u=318;u<476;u+=7.5)for(const w of [-93,-76])k.box(M.lampLow,u,H(u)-1.3,w,1.3,.05,.2)
 // spojka k prstu B a krytá lávka
 /* dlouhé kusy po deseti metrech, ať sledují příjezd, který k Terminálu 2 mírně klesá */const pas=(m,x,y,w0,w1,sx,sy,rz=0)=>{for(let a=w0;a<w1-.01;){const b=a<-222?Math.min(-222,w1):Math.min(a+10,w1);k.box(m,x,y,(a+b)/2,sx,sy,b-a,0,0,rz);a=b}}
 pas(TM.deckZ,381,DECK-.55,-421,-101,10.4,1.1);for(const u of [375.8,382.2])pas(TM.deckZ,u,DECK+.4,-421,-101,.3,1);pas(TM.flat,384.2,DECK+.05,-421,-101,3.8,.08);for(let w=-416;w<-104;w+=18)k.cyl(TM.column,380.5,2.5,w,.7,.7,5,20)
 pas(TM.canopy,384.2,DECK+3,-369.4,-106,4.4,.05,.05);for(let w=-368.6;w<-107;w+=4.8){k.bar(TM.navy,V(386.3,DECK,w),V(386.1,DECK+2.9,w),.16,.3);k.bar(TM.navy,V(386.1,DECK+2.95,w),V(382,DECK+3.15,w),.14,.26)}for(const u of [382,386.4])pas(TM.navy,u,DECK+(u<384?3.1:2.9),-369.4,-106,.1,.14);pas(TM.navy,386.4,DECK+1.1,-420,-106,.06,.06)
 // dvouramenné lampy na estakádě a tříramenné na příjezdu
 const lamp=(x,y,z,h,arms)=>{k.cyl(M.galv,x,y+h/2,z,.11,.07,h,10);for(const a of arms){const dx=Math.sin(a),dz=Math.cos(a);k.bar(M.galv,V(x,y+h-.5,z),V(x+dx*1.1,y+h+.35,z+dz*1.1),.06);k.soft(M.dark,x+dx*1.45,y+h+.38,z+dz*1.45,.3,.14,.75,.05,a);k.box(M.lampLow,x+dx*1.45,y+h+.29,z+dz*1.45,.22,.03,.55,a)}}
 for(let u=330;u<520;u+=22)lamp(u,H(u),u<390?-86:-85.3,8,[0,Math.PI]);for(const [x,z] of LAND)lamp(x,0,z,10.5,[0,2.1,4.2])
}
// řídicí věž na modré prosklené krychli
function tower(k,i){
 const c=[330.8,-123.8],[u0,u1,w0,w1]=[315.4,346.6,-135.9,-111.8],h=29.2,x=330.6,z=-124.4
 for(const [ax,at,s,a,b] of [['x',w0,-1,u0,u1],['x',w1,1,u0,u1],['z',u0,-1,w0,w1],['z',u1,1,w0,w1]]){const X=ax==='x',B=(m,p,y,l,H,d,o=0)=>X?k.box(m,p,y,at+s*o,l,H,d):k.box(m,at+s*o,y,p,d,H,l),L=b-a,n=Math.round(L/1.42);for(let j=0;j<9;j++){const y=.2+j*3.22;B(TM.tw,(a+b)/2,y+1.0,L,1.62,.06);B(TM.tp,(a+b)/2,y+2.42,L,1.42,.06);if(j<8||1)i.box(M.lamp,X?(a+b)/2:at-s*2.2,y+2.5,X?at-s*2.2:(a+b)/2,X?L*.86:.16,.05,X?.16:L*.86);reseed(j*31+Math.round(at));for(let q=0;q<n;q++)if(rnd()<.16)B(TM.blind,a+L*(q+.5)/n,y+1.05,L/n*.92,1.5,.02,-.12)}
  for(let q=0;q<=n;q++)B(TM.navyLight,a+L*q/n,h/2,.07,h,.14,.04);for(let j=0;j<=18;j++)B(TM.navyLight,(a+b)/2,Math.min(h,.2+j*1.61),L,.06,.11,.03);B(TM.navyLight,(a+b)/2,h+.1,L+.2,.4,.3)}
 for(let j=0;j<9;j++){k.box(M.inFloor,c[0],.15+j*3.22,c[1],30.6,.12,23.4)}i.box(M.inWall,c[0],h/2,c[1],20,h-1,12);k.box(TM.flat,c[0],h,c[1],31,.2,23.8)
 // vstupní schodišťová věž a modré únikové schodiště
 k.box(M.panel,330.6,14.5,-109.4,5.6,29,4.6);k.box(M.alu,330.6,29.2,-109.4,5.9,.4,4.9);for(let j=0;j<8;j++)k.box(M.screen,330.6,2+j*3.4,-107.06,3.6,2.2,.05)
 for(let j=0;j<9;j++){const y=j*3.22,q=j%2;k.box(TM.navy,340.5,y+3.2,-110.6,7,.1,1.8);k.bar(TM.navy,V(q?343:338,y+.1,-110.6),V(q?338:343,y+3.2,-110.6),.9,.16);for(const s of [-1,1])k.box(TM.navy,340.5,y+4.2,-110.6+s*.9,7,.05,.05)}for(const u of [337,344])for(const s of [-1,1])k.box(TM.navy,u,15,-110.6+s*.9,.14,30,.14)
 // patro s modrými panely, šikmo prosklené patro, bílé ochozy
 const sq=(y,H,a,b,m)=>k.box(m,x,y+H/2,z,a,H,b);sq(h,4.3,17.2,9.6,TM.bluePanel);for(const [q,l] of [[-3,3.2],[4.6,5]])for(const s of [-1,1])k.box(TM.greyPanel,x+q,h+2.2,z+s*4.83,l,3.8,.06);for(const s of [-1,1])k.box(TM.greyPanel,x+s*8.63,h+2.2,z+1,.06,3.8,3)
 sq(33.5,.9,20,12,M.white);const fl=(y,H,a,b,d,m)=>{const g=new T.BufferGeometry(),A=[[-a/2,-b/2],[a/2,-b/2],[a/2,b/2],[-a/2,b/2]],P=[];for(let j=0;j<4;j++){const p=A[j],q=A[(j+1)%4],f=(t,o,yy)=>[x+t[0]*(1+o/(a/2)),yy,z+t[1]*(1+o/(b/2))];P.push(...f(p,0,y),...f(p,d,y+H),...f(q,d,y+H),...f(p,0,y),...f(q,d,y+H),...f(q,0,y))}g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.computeVertexNormals();k.add(m,g)}
 fl(34.6,2.9,17.4,9.8,1.1,M.screen);i.box(M.inWall,x,36,z,9,2.6,4);i.box(M.lampLow,x,37.3,z,13,.05,6);for(let j=0;j<=10;j++)for(const s of [-1,1]){const t=-8.7+j*1.74;k.bar(M.frame,V(x+t,34.6,z+s*4.9),V(x+t*1.126,37.5,z+s*6),.08)}for(let j=0;j<=5;j++)for(const s of [-1,1]){const t=-4.9+j*1.96;k.bar(M.frame,V(x+s*8.7,34.6,z+t),V(x+s*9.8,37.5,z+t*1.22),.08)}
 for(const s of [-1,1]){k.box(M.alu,x,35.2,z+s*6,20,.05,.05);k.box(M.alu,x+s*10,35.2,z,.05,.05,12)}sq(37.5,1.1,20.4,12.6,M.white);sq(38.5,.1,20,12.2,TM.flat)
 // kabina
 const cy=(y,H,a,b,m,n=16)=>k.cyl(m,x,y+H/2,z,a,b,H,n,.196);cy(38.6,2.6,4.6,4.8,M.steel);for(let j=0;j<6;j++){const a=j*Math.PI/3+.3;k.bar(M.red,V(x+Math.sin(a)*4.9,38.7,z+Math.cos(a)*4.9),V(x+Math.sin(a)*5.3,41.2,z+Math.cos(a)*5.3),.16)}cy(41.2,.6,5.5,5.5,M.white);cy(41.8,1.1,5.5,5.6,TM.bluePanel);cy(42.9,2.7,5.6,6.4,M.screen);cy(45.5,.12,6.2,6.2,M.inCeil);i.cyl(M.lampLow,x,45.4,z,4.2,4.2,.05,16,.196);i.box(M.wood,x,43.3,z,6,.7,6)
 for(let j=0;j<16;j++){const a=j*Math.PI/8;k.bar(M.frame,V(x+Math.sin(a)*5.62,42.9,z+Math.cos(a)*5.62),V(x+Math.sin(a)*6.42,45.6,z+Math.cos(a)*6.42),.09)}cy(45.6,1,6.75,6.75,M.white);cy(46.6,.9,5.9,1.6,M.membrane,32);k.cyl(M.red,x,48.2,z,.6,.4,1.4,14);k.box(M.red,x,49.1,z,5.6,.16,.3,.5);for(const s of [-1,1])k.cyl(M.red,x+s*1.6,47.7,z,.35,.35,.7,12)
 k.box(M.redLamp,x,49.5,z,.25,.3,.25);for(const [a,b,r] of [[8.4,5,1.1],[5.6,4.4,.8]])k.cyl(M.white,x+a,39.9,z+b,r,r,.35,24,0,Math.PI/2);for(const [a,b,H] of [[-9.6,-5.9,3],[9.6,-5.9,3],[-9.6,5.9,2.4],[14,9,4],[-14,9,3],[-13,-10,3.4]])k.cyl(M.galv,x+a,(Math.abs(a)>12?29.2:38.6)+H/2,z+b,.05,.03,H,6)
}
function letters(scene,lit){
 const make=(t,w,h,px,col)=>{const c=document.createElement('canvas');c.width=2048;c.height=Math.round(2048*h/w);const q=c.getContext('2d');q.fillStyle=col;q.font=`700 ${px}px "Helvetica Neue",Helvetica,Arial,sans-serif`;q.textAlign='center';q.textBaseline='middle';const s=Math.min(1,2000/q.measureText(t).width);q.setTransform(s,0,0,s,1024,c.height/2);q.fillText(t,0,4);const x=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;x.anisotropy=8;const m=lit(0xffffff,1.5,.95);m.map=x;m.transparent=true;m.depthWrite=false;const o=new T.Mesh(new T.PlaneGeometry(w,h),m);o.renderOrder=6;return o}
 const a=make('VÁCLAV HAVEL AIRPORT PRAGUE',38,1.7,86,'#fff');a.rotation.y=Math.PI;a.position.set(400,9.6+PRED2,-60.75);scene.add(a)
}
export function buildTerminal(scene,{ground,tex,lit}){
 TM.tw=glass(0x5f7785,.66,{cell:[1.42,1.61],shine:1.7});TM.tp=skin(std(0x74868f,.2,.3),{dirt:.05});TM.blind=std(0xaab4b5,.8);TM.navyLight=std(0x3d5d80,.45,.2)
 const g=new T.Group(),k=new Kit(),i=new Kit(),na=(z,f)=>{k.zem=i.zem=z;f();k.zem=i.zem=0}
 na(PRED2,()=>hall(k,i));prstD(k,i);joint(k,i);middle(k,i);trestles(k);na(teren,()=>viaduct(scene,k,ground,tex));na(VEZ,()=>{tower(k,i);k.box(M.concrete,331,-.4,-122.4,31.6,1.6,27.6)});k.build(g,{stin:true});i.build(g,{cast:false});scene.add(g);letters(scene,lit);return g
}
