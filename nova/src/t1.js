import * as T from 'three'
import {V,Kit,MAT as M,reseed,rnd,clamp,mix,skin,glass,room} from './kit.js'
import {TM,curtain,wall,band,flat,rooms} from './terminal.js'
import {MESTO,PRED2} from './teren.js'
// Terminál 1: prsty A a B, odletová hala, stará odbavovací hala z roku 1968 s budovou Panorama a spojka k Terminálu 2.
// Půdorysy, krčky mostů a drobnosti na střechách: ortofoto ČÚZK. Výšky: DMP ČÚZK, výška stěn nad střechami prstů ze stínů. Fasády: fotografie (seznam v docs/nova.md), Panorama po rekonstrukci dokončené v říjnu 2025.
const std=(c,r,m=0,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o})
const N={felt:skin(std(0x85867f,.95),{dirt:.2,ribs:[{axis:'z',pitch:1,width:.05,depth:.22,bump:.1}]}),teal:glass(0x0e4f58,.72,{cell:[1.87,1.4]}),bronze:glass(0x231d1a,.70,{cell:[1.9,2.6],shine:1.8}),sky:glass(0x3a7098,.80,{cell:[1.5,3.7],shine:2.3}),ink:std(0x2c3645,.42,.35),cassette:skin(std(0xc4c8c9,.42,.3),{dirt:.05,ribs:[{axis:'z',pitch:2.4,width:.03,depth:.5,bump:.2},{axis:'x',pitch:2.4,width:.03,depth:.5,bump:.2},{axis:'y',pitch:.8,width:.03,depth:.5,bump:.2}]}),back:(m=>{m.metalness=.1;return m})(room(0x22383c,.3,.5)),letter:std(0xeceeee,.35),blue:std(0x17377c,.4),vault:skin(std(0xc2c8c7,.5,0,{transparent:true,opacity:.8,side:T.DoubleSide}),{ribs:[{axis:'z',pitch:1.01,width:.045,depth:.35,bump:.1}]}),mesh:skin(std(0x262c33,.6,.3),{dirt:.1,ribs:[{axis:'y',pitch:.3,width:.1,depth:.4,bump:.6}]})}
// ---- dvě soustavy: prst B leží podél osy u, prst A s odletovou halou je proti ní pootočený o 29,2°
export const FB={x:-8.9,z:-298.2,r:0},FA={x:97.1,z:-608.75,r:-29.2*Math.PI/180}
const frame=f=>{const g=new T.Group();g.position.set(f.x,0,f.z);g.rotation.y=f.r;g.updateMatrixWorld(true);return g}
export const toWorld=(f,a,b)=>{const c=Math.cos(f.r),s=Math.sin(f.r);return[f.x+a*c+b*s,f.z-a*s+b*c]}
// stání: číslo → soustava, a po délce prstu, b přídě, směr přídě v ose b
const ST={9:[FB,173.4,-45.3,1],10:[FB,127.4,-45.3,1],11:[FB,82.9,-45.3,1],12:[FB,30.4,-45.3,1],14:[FB,41.4,41.2,-1],15:[FB,107.4,41.2,-1],16:[FB,166.4,44.4,-1],4:[FA,17.3,43,-1],5:[FA,63.5,42.5,-1],6:[FA,108.7,43.5,-1],7:[FA,155,42.5,-1],3:[FA,36,-36,1],'1B':[FA,118.5,-34,1]}
export const T1STANDS=Object.fromEntries(Object.entries(ST).map(([k,[f,a,b,d]])=>{const [x,z]=toWorld(f,a,b),s=Math.sin(f.r),c=Math.cos(f.r);return[k,{x,z,dx:s*d,dz:c*d}]}))
// mosty: osa rotundy, klidová poloha kabiny, stání; bez stání je most jen odstavený
export const T1BRIDGES=[[FB,53.1,-33.3,45.4,-47.8,12],[FB,107.6,-39.3,94.4,-50.8,11],[FB,155.4,-34.3,139.9,-44.3,10],[FB,194.4,-34.3,183.9,-48.8,9],[FB,21.9,32.7,27.4,49.7,14],[FB,90.1,30.2,93.4,50.7,15],[FB,146.9,31.7,153.9,47.7,16],[FB,8.9,46.7,8.9,66.7,0],[FB,18.4,33.7,18.4,53.2,0],[FB,142.9,39.7,155.9,60.2,0],
 [FA,4,30.5,7,46.5,4],[FA,79,30.5,94,41,6],[FA,62.7,-33.5,51.5,-41,3],[FA,67.5,-37.5,63,-54,0],[FA,155,-27,137,-32.5,'1B'],[FA,173.5,-36.5,173,-55,0]]
// ---- pomůcky
const geo=(P,I)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g}
const loftX=(k,m,prof,x0,x1,step=7)=>{const P=[],I=[],n=prof.length,q=Math.max(1,Math.ceil((x1-x0)/step));for(let i=0;i<=q;i++)for(const [z,y] of prof)P.push(mix(x0,x1,i/q),y,z);for(let i=0;i<q;i++)for(let j=0;j<n-1;j++){const a=i*n+j,b=a+n;I.push(a,a+1,b,b,a+1,b+1)}k.add(m,geo(P,I))}
const loftZ=(k,m,prof,z0,z1,off=0,under=false)=>{const P=[],I=[];for(const [x,y] of prof)P.push(x,y+off,z0,x,y+off,z1);for(let j=0;j<prof.length-1;j++){const a=j*2;under?I.push(a,a+2,a+1,a+1,a+2,a+3):I.push(a,a+1,a+2,a+1,a+3,a+2)}k.add(m,geo(P,I))}
const quad=(k,m,a,b,c,d)=>k.add(m,geo([...a,...b,...c,...d],[0,1,2,0,2,3]))
const plate=(k,m,pts,z,d)=>{const s=new T.Shape(pts.map(p=>new T.Vector2(p[0],p[1]))),g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,0,z);k.add(m,g)}   // svislá deska v rovině x, y
const at=(prof,x)=>{for(let i=1;i<prof.length;i++)if(x<=prof[i][0]){const a=prof[i-1],b=prof[i];return mix(a[1],b[1],clamp((x-a[0])/(b[0]-a[0])))}return prof.at(-1)[1]}
// hmota s obecným půdorysem: stěny s pásy oken, sklonitá střecha, oplechovaná hrana
function mass(k,i,pts,h,{g=[],roof=N.felt,edge=.3,y0=0,skip=[]}={}){
 let A=0;pts.forEach((p,j)=>{const q=pts[(j+1)%pts.length];A+=p[0]*q[1]-q[0]*p[1]});if(A<0){const n=pts.length;pts=pts.slice().reverse();skip=skip.map(s=>(2*n-2-s)%n)}
 const H=typeof h==='function'?h:()=>h;pts.forEach((p,j)=>{if(skip.includes(j))return;const q=pts[(j+1)%pts.length],dx=q[0]-p[0],dz=q[1]-p[1],L=Math.hypot(dx,dz),nx=dz/L,nz=-dx/L,ry=Math.atan2(-dz,dx),hp=H(...p),hq=H(...q),m=Math.abs(dx)>Math.abs(dz)?M.panel:M.panelZ
  quad(k,m,[p[0],y0,p[1]],[p[0],hp,p[1]],[q[0],hq,q[1]],[q[0],y0,q[1]]);k.bar(M.alu,V(p[0],hp+edge/2,p[1]),V(q[0],hq+edge/2,q[1]),.34,edge+.12)
  if(L>3)for(const [lo,hi,rows=2,step=1.87] of g){if(hi>Math.min(hp,hq)-.4)continue;const b=(mm,y,l,sy,d,o,t=0)=>k.box(mm,p[0]+dx*.5+dx/L*t+nx*o,y,p[1]+dz*.5+dz/L*t+nz*o,l,sy,d,ry);b(N.back,(lo+hi)/2,L-.8,hi-lo,.05,.03);b(N.teal,(lo+hi)/2,L-.8,hi-lo,.03,.12);const c=Math.max(1,Math.round((L-.8)/step));for(let v=0;v<=c;v++)b(M.frame,(lo+hi)/2,.07,hi-lo,.12,.14,(v/c-.5)*(L-.8));for(let v=0;v<=rows;v++)b(M.frame,mix(lo,hi,v/rows),L-.8,.07,.12,.14)}})
 const s=new T.ShapeGeometry(new T.Shape(pts.map(p=>new T.Vector2(p[0],-p[1])))),a=s.attributes.position;for(let j=0;j<a.count;j++){const x=a.getX(j),z=-a.getY(j);a.setXYZ(j,x,H(x,z),z)}s.computeVertexNormals();k.add(roof,s)
}
const hv=(k,l,y)=>{for(const [a,b,c,d,h,m=M.hvac] of l){k.box(m,(a+b)/2,y+h/2,(c+d)/2,b-a,h,d-c);if(h>2.1&&b-a>3)for(let u=a+1.4;u<b-.8;u+=2.2)k.cyl(M.dark,u,y+h+.05,(c+d)/2,.7,.7,.14,14)}}
// ---- prst: dvě zaoblené střechy, mezi nimi technický žlab za zvýšenými stěnami, na konci zvednuté čelo
const EAVE=[[0,-1.8],[.35,-1.45],[1,-1.15],[2,-.85],[3.5,-.5],[5,-.28],[7,-.1]]
function pier(k,i,{L,n0,n1,s0,s1,peak,top,cap},units){
 const PN=[...EAVE.map(([d,y])=>[n0+d,peak+y]),[n1,peak]],PS=[[s0,peak],...EAVE.slice().reverse().map(([d,y])=>[s1-d,peak+y])],ev=peak-1.5,lo=12.6
 loftX(k,M.roof,PN,0,L);loftX(k,M.roof,PS,0,L);k.box(M.membrane,(L+cap)/2,peak-.12,(n1+s0)/2,L-cap,.2,s0-n1)
 for(const [z,s] of [[n1,1],[s0,-1]]){plate(k,M.panel,[[0,peak-.6],[0,lo],[cap,top],[L,top],[L,peak-.6]],z-.11,.22);k.box(M.alu,(cap+L)/2,top+.05,z,L-cap,.14,.36);for(let a=cap+3;a<L;a+=6)k.box(M.frame,a,(peak+top)/2,z+s*.42,.16,top-peak,.55)}
 quad(k,M.roof,[0,lo,n1],[0,lo,s0],[cap,top,s0],[cap,top,n1]);k.box(M.panelZ,cap,(peak+top)/2-.1,(n1+s0)/2,.2,top-peak,s0-n1)
 // čelo
 {const pts=[[-(n0+.4),7.9],...PN.slice(1).map(([z,y])=>[-z,y-.05]),[-n1,lo],[-s0,lo],...PS.slice(0,-1).map(([z,y])=>[-z,y-.05]),[-(s1-.4),7.9]],g=new T.ShapeGeometry(new T.Shape(pts.map(p=>new T.Vector2(...p))));g.rotateY(-Math.PI/2);const p=g.attributes.position;for(let j=0;j<p.count;j++)p.setZ(j,-p.getZ(j));if(g.index){const x=g.index.array;for(let j=0;j<x.length;j+=3){const t=x[j];x[j]=x[j+1];x[j+1]=t}}g.computeVertexNormals();k.add(M.panelZ,g,new T.Matrix4().makeTranslation(.42,0,0))}
 band(k,'z',.45,-1,n0+.5,s1-.5,3.5,7.95,[[5.1,7.9,2,1.87]]);k.box(M.alu,-.02,ev-.1,0,.3,.24,0.01);k.box(M.panelZ,L-.1,(3.5+peak)/2,(n0+s1)/2,.2,peak-3.5,s1-n0-1)
 for(const [z,s] of [[n0+.5,-1],[s1-.5,1]]){band(k,'x',z,s,.4,L,3.5,ev,[[5.1,7.9,2,1.87]]);k.box(M.alu,L/2,3.5,z+s*.02,L,.1,.3);k.box(M.alu,L/2,ev-.1,z+s*.42,L,.2,.24)
  const wz=z-s*4.2;for(let a=4;a<L;a+=7.5){k.cyl(M.concrete,a,1.75,z-s*1.1,.32,.32,3.5,16);k.cyl(M.dark,a,.12,z-s*1.1,.4,.4,.24,16)}
  reseed(s>0?71:53);for(let a=4;a<L-4;a+=7.5){const t=rnd();if(t<.45){k.box(M.glass,a+3.75,1.8,wz,7.3,2.8,.05);for(let q=0;q<=5;q++)k.box(M.frame,a+q*1.5,1.8,wz+s*.04,.07,2.9,.12);k.box(M.panel,a+3.75,.2,wz,7.5,.4,.12);k.box(M.panel,a+3.75,3.35,wz,7.5,.4,.12)}else if(t<.8){k.box(M.corrX,a+3.75,1.75,wz,7.5,3.5,.12);k.box(M.dark,a+3.75,1.6,wz+s*.08,4.6,3.1,.05)}else{k.box(M.panel,a+3.75,1.75,wz,7.5,3.5,.12);k.box(M.dark,a+2.4,1.05,wz+s*.08,1,2.1,.05)}}
  for(let a=3;a<L;a+=5)k.box(M.lampLow,a,3.44,z-s*2.3,1.2,.05,.16)}
 k.box(M.soffit,L/2,3.62,(n0+s1)/2,L-.8,.16,s1-n0-1);k.box(M.concrete,L*.5,1.75,(n0+s1)/2,L-14,3.5,s1-n0-14)
 // čekárny
 for(const [a,b,w] of [[n0+.9,n0+8.2,n0+8.2],[s1-8.2,s1-.9,s1-8.2]])rooms(i,.8,L-.6,a,b,4.6,3.9,{lamps:4,rows:[.3,.72],back:w})
 for(let a=8;a<L-6;a+=16)for(const [z,s] of [[n0+8,-1],[s1-8,1]]){i.box(M.sign,a,7.7,z+s*.3,1.8,.5,.12);i.box(M.wood,a+4,6,z+s*.2,3.6,2.6,.12);i.box(M.monitor,a+9,7.3,z+s*.2,1.5,.8,.1)}
 for(let a=4;a<L-3;a+=4.6)for(const z of [n0+2.6,n0+4.9,s1-2.6,s1-4.9]){i.box(M.seat,a,5.15,z,3.1,.08,.5);i.box(M.seat,a,5.45,z-.26,3.1,.5,.06)}
 for(const [a,b,c,d,h,m] of units)hv(k,[[a,b,c,d,h,m]],peak)
}
// krček k rotundě: chodba se zaoblenou stříbrnou střechou, vedle ní schodiště
function stub(k,a,z0,z1,w=3.5,side=0){
 const s=Math.sign(z1-z0),L=Math.abs(z1-z0),c=(z0+z1)/2,P=[],I=[],n=10;k.box(M.steel,a,4.2,c,w,.3,L);k.box(M.inFloor,a,4.38,c,w-.2,.05,L);k.box(M.lamp,a,7.2,c,.14,.05,L*.9)
 for(const e of [-1,1]){const x=a+e*(w/2-.06);k.box(M.panelZ,x,4.85,c,.12,.95,L);k.box(M.bridgeGlass,x,6.1,c,.04,1.6,L);k.box(M.panelZ,x,7.15,c,.12,.5,L);const m=Math.max(2,Math.round(L/2.2));for(let j=0;j<=m;j++)k.box(M.frame,x+e*.05,6.1,mix(z0,z1,j/m),.1,1.6,.08)}
 for(let j=0;j<=n;j++){const t=j/n*Math.PI,x=a-Math.cos(t)*(w/2+.12),y=7.4+Math.sin(t)*.72;P.push(x,y,Math.min(z0,z1),x,y,Math.max(z0,z1))}for(let j=0;j<n;j++){const q=j*2;I.push(q,q+1,q+2,q+1,q+3,q+2)}k.add(M.roofEnd,geo(P,I));k.box(M.panel,a,7.55,z1-s*.05,w,.7,.12)
 k.cyl(M.galv,a,2.05,z1-s*1.6,.36,.36,4.1,18);k.box(M.concrete,a,.25,z1-s*1.6,1.3,.5,1.3)
 if(side){const x=a+side*(w/2+2.9);k.box(M.corrX,x,2.25,z1-s*2,5.6,4.5,3.6);k.box(M.alu,x,4.55,z1-s*2,5.8,.16,3.8);k.box(M.dark,x+side*1.2,1.05,z1-s*.17,1,2.1,.05)}
}
// ---- odletová hala z roku 1997: střecha jako vlna, prosklené štíty, nízký okraj nad příjezdem
const HP=[[245.5,19.3],[246.5,19.7],[249,20.2],[252,20.45],[254,20.46],[256,20.36],[258,20.08],[260,19.56],[262,18.98],[264,18.35],[268,17.1],[272,15.85],[276,14.65],[278,14.05],[280,13.55],[282,13.25],[284,13.1],[288,13.12],[295,13.65]],HB=[-5.5,98.5]
function hall(k,i){
 const [b0,b1]=HB,c=(b0+b1)/2,L=b1-b0;loftZ(k,TM.roofA,HP,b0,b1);loftZ(k,TM.under,HP,b0,b1,-.42,true);for(const [x,s] of [[245.5,-1],[295,1]])k.box(M.alu,x+s*.02,at(HP,x)-.2,c,.14,.5,L);k.box(M.alu,284.5,at(HP,284.5)+.05,c,.22,.14,L)
 for(const b of [b0,b1]){const P=[],I=[];HP.forEach(([x,y])=>P.push(x,y+.02,b,x,y-.44,b));for(let j=0;j<HP.length-1;j++){const q=j*2;b>0?I.push(q,q+1,q+2,q+1,q+3,q+2):I.push(q,q+2,q+1,q+1,q+2,q+3)}k.add(M.alu,geo(P,I))}
 for(const z of [9.3,21.8,34.4,47,59.6,72.2,84.9]){const pr=[250,254,258,262,266,270,274,276].map(x=>[x,at(HP,x)]);loftZ(k,TM.sky,pr,z-.5,z+.5,.1);for(let x=250;x<276;x+=1.3)k.box(M.dark,x,at(HP,x)+.12,z,.1,.12,1.1);for(const e of [-.62,.62])for(let j=1;j<pr.length;j++)k.bar(M.alu,V(pr[j-1][0],pr[j-1][1]+.1,z+e),V(pr[j][0],pr[j][1]+.1,z+e),.16,.22)}
 // štíty
 for(const [b,s] of [[b0+.8,-1],[b1-.8,1]]){const sh=new T.Shape(),X=[];for(let x=246;x<=285;x+=1)X.push(x);sh.moveTo(246,.6);for(const x of X)sh.lineTo(x,at(HP,x)-.75);sh.lineTo(285,.6);const g=new T.ShapeGeometry(sh);if(s<0){const q=g.index.array;for(let j=0;j<q.length;j+=3){const t=q[j];q[j]=q[j+1];q[j+1]=t}g.computeVertexNormals()}k.add(N.teal,g,new T.Matrix4().makeTranslation(0,0,b))
  k.box(M.panel,265.5,.3,b,39,.6,.24);for(let x=246;x<=285.1;x+=1.95){const h=at(HP,x)-.7;k.box(M.frame,x,h/2,b+s*.05,.08,h,.18)}for(let y=.6;y<19.7;y+=1.6){let e=285;while(e>247&&at(HP,e)-.75<y)e-=.5;k.box(M.frame,(246+e)/2,y,b+s*.05,e-246,.08,.14)}for(let j=1;j<HP.length&&HP[j][0]<286;j++)k.bar(TM.pale,V(HP[j-1][0],HP[j-1][1]-.8,b+s*.1),V(HP[j][0],HP[j][1]-.8,b+s*.1),.3,.5)}
 band(k,'z',245.6,-1,b0,b1,10.6,19.1,[[14.6,18.4,4,1.5]])
 // příjezd je o MESTO výš než plocha: všechno, co z haly míří k městu, i její podlaha
 k.zem=i.zem=MESTO;curtain(k,'z',285,1,b0+.8,b1-.8,.3,7.3,2.6,4,N.teal);wall(k,'z',285,1,b0+.8,b1-.8,7.3,7.8);wall(k,'z',285,1,b0+.8,b1-.8,-MESTO,.3);for(let z=b0+4;z<b1;z+=8.1){k.cyl(TM.navy,292,3.95,z,.2,.2,7.9,14);k.bar(TM.navy,V(292,6.2,z),V(286,7.6,z),.14);k.box(M.lampLow,289,7.42,z+4,1,.05,.4)}
 for(const z of [14,47,80]){k.box(M.screen,285.6,1.5,z,1.4,3,5.4);k.box(M.alu,285.7,3.15,z,1.8,.3,5.8);k.box(M.sign,286.65,3.15,z,.05,.24,3)}
 // vnitřek
 i.box(M.inFloor,265.3,.12,c,39,.1,L-1.6);i.box(M.inWall,246.3,6.6,c,.3,13,L-1.8);reseed(12);for(let z=b0+4;z<b1-4;z+=9){i.box([M.wood,M.sign,M.monitor][(z/9|0)%3]||M.wood,246.6,4.2,z,.15,1.1,6);i.box(M.lampLow,246.6,1.7,z,.1,2.6,6.4);i.box(M.lamp,247.2,12.3,z,.2,.1,5)}
 for(const z of [8,24,40,56,72,88]){i.box(M.inWall,266,.7,z,20,1.1,2.2);i.box(M.seat,266,1.28,z,20.2,.06,2.4);i.box(M.inWall,266,3.2,z,20,.5,1);for(let x=257.5;x<276;x+=2.4)for(const e of [-1,1])i.box(M.monitor,x,3.2,z+e*.55,1.6,.42,.06);for(const x of [253,279]){const h=at(HP,x)-1-MESTO;k.cyl(TM.pale,x,h/2,z,.26,.26,h,14)}}k.zem=i.zem=0
 for(let z=b0+6.5;z<b1-2;z+=12.6){let p=null;for(let x=247.5;x<=284;x+=3){const t=V(x,at(HP,x)-.65,z),b=V(x+1.5,at(HP,x+1.5)-1.9,z);if(p){k.bar(TM.truss,p[0],t,.12);k.bar(TM.truss,p[1],b,.12);k.bar(TM.truss,p[1],t,.07)}k.bar(TM.truss,t,b,.07);p=[t,b]}for(const x of [252,259,266,273,280])i.box(M.lamp,x,at(HP,x)-1,z+6.3,1.1,.06,1.1)}
 // západní křídlo k ploše, technická střecha a příčná chodba k prstu A
 const W=[[203,9.7],[204,10.25],[206,11],[208,11.8],[210,12.4],[212,12.9],[214,13.3],[216.5,13.6]];loftZ(k,TM.roofA,W,9.5,b1);band(k,'z',203.5,-1,9.5,b1,3.3,9.8,[[5,7.6,2,1.87]]);k.box(M.alu,203,9.66,(9.5+b1)/2,.24,.24,b1-9.5);wall(k,'z',216.5,1,9.5,b1,10.9,14.5);k.box(M.alu,216.5,14.55,(9.5+b1)/2,.36,.14,b1-9.5);k.box(M.soffit,210,3.36,54,13,.14,89)
 {const P=[[203.4,3.3],...W.map(([x,y])=>[x,y-.05]),[216.5,3.3]];plate(k,M.panel,P,9.5,.15);plate(k,M.panel,P,b1-.15,.15)}
 for(let z=13;z<b1;z+=7.5){k.cyl(M.concrete,204.6,1.65,z,.32,.32,3.3,16);k.box(M.lampLow,206,3.24,z+3.5,.16,.05,1.2)}k.box(M.corr,208.4,1.65,54,.2,3.3,88);for(let z=14;z<94;z+=9)k.box(M.dark,208.24,1.55,z+2,.06,3,4.4)
 rooms(i,204,216,9.9,b1-.4,4.5,4.2,{lamps:4,rows:[.1,.3,.5,.7,.9]});i.box(M.inWall,211,6.6,54,.2,4,87)
 flat(k,216.5,245.5,b0,b1,11,0);flat(k,196.5,245.5,b0,9.5,11.6,.35);band(k,'x',b0,-1,196.5,245.5,0,11.6,[[.5,3.3,2,1.87],[5.1,7.9,2,1.87]]);band(k,'x',9.5,1,196.5,203.4,0,11.6,[[5.1,7.9,2,1.87]]);rooms(i,197,245,b0+.4,b0+7,4.6,3.9,{lamps:5,rows:[.4],back:b0+7})
 hv(k,[[227,237,9.8,22.5,3,M.white],[231,236,28,38,2.4],[230.8,233.8,53,60,2],[230,235,72,81,2.5],[219,222.6,10.5,19,1.6],[219,222,60,68,1.6],[219.5,223.6,85,98,1.8],[236,239,80,90,1.7]],11);hv(k,[[221,227,7,8.6,1.4],[225.2,226.8,8.6,27,1.3],[219,226.8,37,38.6,1.2],[225.2,226.8,38.6,72,1.3],[219,226.8,70,71.6,1.3]].map(q=>[...q,M.galv]),11.1)
 for(let z=3;z<95;z+=11.8)k.box(M.alu,243.9,11.4,z,1.6,.9,4.4)
}
// ---- stará odbavovací hala: velká sklonitá deska na modrých sloupech
const OX=[222,309.5],OZ=[-343.5,-229.5],oy=()=>15.85
const GL={P:[[[0,0],[0,1],[.78,1],[1,.84],[1,.5],[.78,.34],[.24,.34],[.24,0]],[[.24,.53],[.7,.53],[.77,.58],[.77,.76],[.7,.81],[.24,.81]]],R:[[[0,0],[0,1],[.78,1],[1,.84],[1,.52],[.82,.38],[1.02,0],[.76,0],[.58,.36],[.24,.36],[.24,0]],[[.24,.55],[.7,.55],[.77,.6],[.77,.76],[.7,.81],[.24,.81]]],A:[[[0,0],[.4,1],[.66,1],[1.06,0],[.81,0],[.73,.2],[.33,.2],[.25,0]],[[.4,.38],[.66,.38],[.53,.74]]],H:[[[0,0],[0,1],[.24,1],[.24,.6],[.78,.6],[.78,1],[1.02,1],[1.02,0],[.78,0],[.78,.4],[.24,.4],[.24,0]]]}
function praha(k,face,side,{x,y,z,dir,h=2,gap=.75,frame=false}){ // dir +1: čte se od východu, −1: od letištní plochy
 const w=h*1.12,st=w+h*gap,L=st*5-h*gap;[...'PRAHA'].forEach((c,j)=>{const [o,q]=GL[c],mk=(d,off)=>{const s=new T.Shape(o.map(p=>new T.Vector2(p[0]*w,p[1]*h)));if(q)s.holes.push(new T.Path(q.map(p=>new T.Vector2(p[0]*w,p[1]*h))));const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});return[g,off]},t=-L/2+j*st
  for(const [m,d,o2] of [[side,.34,0],[face,.05,.34]]){const [g]=mk(d);k.add(m,g,new T.Matrix4().makeRotationY(dir*Math.PI/2).setPosition(x+dir*o2,y,z-dir*t))}
  if(frame)for(const e of [.15,.85]){const zz=z-dir*(t+w*e);k.box(M.alu,x-dir*.12,y+h/2-.3,zz,.1,h+.6,.1);k.bar(M.alu,V(x-dir*.12,y+h*.7,zz),V(x-dir*2.1,y-.5,zz),.08);k.box(M.alu,x-dir*1.1,y-.5,zz,2.1,.1,.1)}});if(frame)for(const e of [-.12,-2.1])k.box(M.alu,x+dir*e,y-.55,z,.14,.2,L+1)
}
function old(k,i){
 const [a,b]=OX,[c,d]=OZ,m=(c+d)/2,L=d-c;quad(k,N.felt,[a,oy(a),c],[a,oy(a),d],[b,oy(b),d],[b,oy(b),c]);quad(k,TM.under,[a+.2,oy(a)-2.35,c+.2],[b-.2,oy(b)-2.35,c+.2],[b-.2,oy(b)-2.35,d-.2],[a+.2,oy(a)-2.35,d-.2])
 k.box(N.cassette,a+.12,oy(a)-1.15,m,.24,2.5,L);k.box(N.cassette,b-.12,oy(b)-1.15,m,.24,2.5,L);for(const z of [c+.12,d-.12])k.bar(N.cassette,V(a,oy(a)-1.15,z),V(b,oy(b)-1.15,z),.24,2.5);for(const x of [a+.12,b-.12])k.box(M.alu,x,oy(x)+.14,m,.34,.1,L)
 // světlejší oplechované okraje a světlíky podél nich podle ortofota
 for(const [x0,x1] of [[a+.4,233.5],[295,b-.4]])quad(k,M.membrane,[x0,oy(x0)+.06,c+.4],[x0,oy(x0)+.06,d-.4],[x1,oy(x1)+.06,d-.4],[x1,oy(x1)+.06,c+.4])
 for(const x of [253,275.5])for(let z=c+6;z<d-4;z+=4.6)if(z<-292||z>-256)k.box(M.alu,x,oy(x)+.35,z,1.5,.7,1.4)
 // východ: tmavé sklo pod konzolou, modré sloupy
 const gx=299.5,sy=oy(gx)-2.4-MESTO;k.zem=i.zem=MESTO;curtain(k,'z',gx,1,c+1.2,d-1.2,.25,sy,1.9,3,N.bronze,{frame:TM.pale});i.box(M.inFloor,(gx+262)/2,.1,m,gx-262,.1,L-3);i.box(M.inWall,281,3.8,m,.3,7.4,L-4);for(let z=c+5;z<d-3;z+=4.4){i.box(M.lamp,293,sy-.35,z,8,.06,.18);if(z%3>1)i.box(M.monitor,281.3,4.6,z,.1,1,2.6)}
 for(let z=c+4;z<d;z+=11.8){k.cyl(TM.navy,301.6,sy/2,z,.27,.27,sy,18);k.box(M.lampLow,305,sy-.02,z+5.9,1.6,.06,.5)}
 for(const z of [-322,-284,-250]){k.box(M.screen,301.2,1.6,z,3.2,3.2,7);k.box(TM.truss,301.3,3.35,z,3.8,.5,7.6);k.box(M.sign,303.25,3.35,z,.05,.3,5.4)}
 for(let z=c+4;z<d-3;z+=2.1)k.soft(M.concrete,308.6,.38,z,.72,.76,.72,.14)
 k.zem=i.zem=0
 // západ: zapuštěný pás nad nízkou budovou u plochy, štíty
 curtain(k,'z',230,-1,c+1.2,d-1.2,10.1,oy(230)-2.4,1.9,1,N.bronze);k.box(N.back,230.6,11.75,m,.1,3.2,L-3);for(let z=c+6;z<d;z+=9.5)k.box(TM.pale,224.2,11.7,z,.3,3.5,.3)
 for(const [z,s] of [[c+1.1,-1],[d-1.1,1]]){s<0?quad(k,M.panel,[230,0,z],[230,oy(230)-2.4,z],[gx,oy(gx)-2.4,z],[gx,0,z]):quad(k,M.panel,[gx,0,z],[gx,oy(gx)-2.4,z],[230,oy(230)-2.4,z],[230,0,z])}
 praha(k,N.letter,N.blue,{x:b-.5,y:oy(b)+.45,z:-285,dir:1,h:2,frame:true});k.box(TM.navy,b-.3,oy(b)+.36,-285,.2,.18,17)
 k.zem=i.zem=3.6;panorama(k,i);k.zem=i.zem=0 // vršek 30,2 m nad plochou
}
// Panorama po rekonstrukci: zkosené rohy, tmavé hliníkové rámy, úzké a široké tabule, nahoře patro s žaluziemi
function panorama(k,i){
 const [a,b,c,d]=[252.5,275.5,-289.5,-259.5],y0=11.2,FL=[11.6,15.35,19.1,22.85],top=26.6,ch=1.7,E=[[[a,c+ch],[a,d-ch]],[[a,d-ch],[a+ch,d]],[[a+ch,d],[b-ch,d]],[[b-ch,d],[b,d-ch]],[[b,d-ch],[b,c+ch]],[[b,c+ch],[b-ch,c]],[[b-ch,c],[a+ch,c]],[[a+ch,c],[a,c+ch]]]
 for(const [p,q] of E){const dx=q[0]-p[0],dz=q[1]-p[1],L=Math.hypot(dx,dz),nx=-dz/L,nz=dx/L,ry=Math.atan2(-dz,dx),B=(m,t,y,l,h,e,o)=>k.box(m,p[0]+dx/L*t+nx*o,y,p[1]+dz/L*t+nz*o,l,h,e,ry),n=Math.max(1,Math.round(L/4.6)),W=L/n
  B(N.ink,L/2,y0+.2,L,.8,.24,0);FL.forEach((y,f)=>{const last=f===3,h=(last?top:FL[f+1])-y;B(N.sky,L/2,y+h/2,L,h,.05,0);B(N.ink,L/2,y,L,.12,.2,.05);if(!last){B(N.ink,L/2,y+h-.58,L,.09,.16,.05)}
   for(let j=0;j<n;j++){const s=j*W;if(L<4){B(N.ink,L/2,y+h/2,.1,h,.18,.05);continue}B(N.ink,s+W*.07,y+h/2,W*.14,h,.12,.05);for(const t of [.33,.65])B(N.ink,s+W*t,y+h/2,.09,h,.18,.05);if(last){B(N.mesh,s+W*.57,y+1.05,W*.84,1.9,.1,.04);for(let v=0;v<9;v++)B(M.dark,s+W*.57,y+.2+v*.21,W*.84,.05,.14,.08);B(N.ink,s+W*.57,y+2.05,W*.86,.1,.18,.05)}}})
  for(const t of [0,L])B(N.ink,t,(y0+top)/2,.16,top-y0,.16,.02);B(N.ink,L/2,top+.12,L+.2,.3,.4,0)}
 for(const y of FL.slice(0,3)){i.box(M.inFloor,(a+b)/2,y+.02,(c+d)/2,b-a-.8,.12,d-c-.8);i.box(M.inCeil,(a+b)/2,y+3.2,(c+d)/2,b-a-1,.08,d-c-1);i.box(M.wood,(a+b)/2,y+1.6,(c+d)/2,8,3.1,14);for(let z=c+2.5;z<d-1;z+=3.1)for(const u of [a+3.4,b-3.4])i.box(M.lamp,u,y+3.05,z,3.8,.05,.14)}k.box(N.back,(a+b)/2,24.6,(c+d)/2,b-a-1.2,3.4,d-c-1.2)
 k.box(N.felt,(a+b)/2,top-.05,(c+d)/2,b-a-.6,.2,d-c-.6);k.box(N.mesh,265.5,top+1.25,-271,11,2.5,13);k.box(M.alu,265.5,top+2.55,-271,11.3,.14,13.3);k.box(M.hvac,262,top+.8,-281.5,6,1.5,3);k.box(M.hvac,270.5,top+.7,-282,3,1.3,4)
 praha(k,N.blue,M.alu,{x:a+1.3,y:top+1.1,z:-274.5,dir:-1,h:2.1,frame:true})
 for(const [u,z,h] of [[a+1,c+1.5,3.2],[b-1,d-2,3.4],[260,-263,4.6],[268,-277,5],[b-1.4,c+2,2.8]])k.cyl(M.galv,u,top+h/2,z,.05,.03,h,6);for(const [u,z] of [[b-1,c+1],[a+1,d-1]]){k.box(M.white,u,top+1.7,z,.3,1.8,.35);k.cyl(M.galv,u+.4,top+1,z,.05,.05,2,6)}for(const z of [-277,-265])k.box(M.redLamp,265.5,top+2.9,z,.22,.32,.22)
}
// ---- nízké hmoty kolem staré haly a spojka k Terminálu 2
function links(k,i){
 const two=[[.6,3.2,2],[5.1,7.8,2]],three=[...two,[10.3,12.7,2]],mes=(z,g)=>g.map(([a,b,...r])=>[a+z,b+z,...r])
 mass(k,i,[[224.5,-424.7],[248,-411.5],[243,-388],[216,-388],[216,-400],[218.5,-412]],16.6,{g:[[5.1,7.8,2],[11.4,13.6,2]]});mass(k,i,[[230,-388],[243,-388],[243,-377],[248,-377],[248,-364],[234,-364],[234,-343.5],[230,-343.5]],16.1);mass(k,i,[[217.5,-388],[230,-388],[230,-343.5],[218.5,-343.5],[218.5,-328],[200.8,-328],[200.8,-341],[202,-349],[205,-354.5],[212,-361],[216,-368.5],[217.5,-377]],10.7,{g:two})
 mass(k,i,[[248,-411],[262,-402.5],[298,-381.5],[298,-343.5],[234,-343.5],[234,-364],[248,-364],[248,-377],[243,-377],[243,-388]],11.5);mass(k,i,[[298,-381.5],[303.6,-379],[303.6,-343.5],[298,-343.5]],MESTO+4.6,{g:mes(MESTO,[[.5,3.6,2]]),roof:M.roofEnd})
 for(const [a,b,c,d,h] of [[252,259,-364,-352,3],[261,270,-363,-353,2.2],[272,282,-363,-353,2.2],[262,268,-383,-368,2.6],[270,280,-349,-345.5,1.6],[262,276,-384,-381,1.5],[236,241,-362,-353,2.4]])hv(k,[[a,b,c,d,h]],11.5)
 mass(k,i,[[200.8,-328],[222,-328],[222,-291],[200.8,-291]],10,{g:two});mass(k,i,[[200.9,-291],[222,-291],[222,-230],[211,-230.3],[204,-240.5],[201.4,-246.5]],9.9,{g:two,roof:TM.flat});hv(k,[[203,215,-298,-293,2.4],[206,217,-314,-309,1.8]],10)
 mass(k,i,[[190.8,-306.2],[201.5,-306.2],[201.5,-291.4],[190.8,-291.4]],10.6,{g:two,skip:[]})
 // spojka: bílé ploché střechy po patrech
 const W={roof:TM.flat};mass(k,i,[[214.6,-229.5],[226,-229.5],[226,-156],[214.6,-156]],10.3,{g:two,...W});mass(k,i,[[226,-204],[245,-204],[245,-210],[262.5,-210],[262.5,-156],[226,-156]],15.3,{g:[[11.6,13.6,1]],...W});mass(k,i,[[211.4,-156],[242,-156],[242,-107],[211.4,-107]],15.2,{g:three,...W});mass(k,i,[[242,-156],[262.5,-156],[262.5,-96],[226,-96],[226,-107],[242,-107]],15.6,W)
 mass(k,i,[[224,-229.5],[276.5,-229.5],[276.5,-204],[224,-204]],13.4,W);mass(k,i,[[262.5,-204],[276.5,-204],[276.5,-229.5],[299.5,-229.5],[299.5,-168.5],[262.5,-168.5]],11,{g:mes(4.3,[[.9,4.1,2]]),...W});mass(k,i,[[262.5,-168.5],[301,-168.5],[301,-96],[262.5,-96]],15.9,{g:mes(PRED2,[[2,4.7,2],[7.6,11,3]]),...W});mass(k,i,[[250,-172],[263,-172],[263,-149],[250,-149]],17.8,{y0:15,...W});mass(k,i,[[263,-139],[283,-139],[283,-108],[263,-108]],17,{y0:15.5,...W})
 for(let u=227;u<263;u+=5.15){hv(k,[[u,u+4.2,-218.5,-214.6,2]],13.4);if(u<244)hv(k,[[u,u+4.2,-212.6,-208.8,2]],13.4)}hv(k,[[250,259.5,-146,-138.5,2.6],[250,259.5,-130,-122.5,2.6],[270,279,-147.5,-140.5,2.6]],15.8);hv(k,[[245,249,-151,-141,1.4],[279,286,-147,-143,1.5]].map(q=>[...q,M.galv]),15.8);hv(k,[[279.5,286,-203,-194,1.8]],11)
}
// zasklený chodník mezi zastávkami a halou
function shelter(k){const [a,b,c,d]=[323.9,327.8,-372,-226.5],P=[],I=[],n=10;for(let j=0;j<=n;j++){const t=j/n*Math.PI,x=mix(a,b,.5)-Math.cos(t)*(b-a)/2,y=2.75+Math.sin(t)*1.25;P.push(x,y,c,x,y,d)}for(let j=0;j<n;j++){const q=j*2;I.push(q,q+1,q+2,q+1,q+3,q+2)}k.add(N.vault,geo(P,I));for(let z=c;z<=d+.1;z+=6.0625){for(let j=0;j<n;j++){const f=s=>{const t=s/n*Math.PI;return V(mix(a,b,.5)-Math.cos(t)*(b-a)/2,2.77+Math.sin(t)*1.25,z)};k.bar(M.alu,f(j),f(j+1),.08)}for(const x of [a,b])k.cyl(M.galv,x,1.4,z,.07,.07,2.8,8)}for(let z=c+6;z<d;z+=22){const x=a-.8;k.cyl(M.galv,x,5,z,.12,.07,10,10);for(const e of [-1,1]){k.bar(M.galv,V(x,9.6,z),V(x+e*2.2,10.3,z),.07);k.soft(M.dark,x+e*2.5,10.34,z,.85,.14,.32,.05);k.box(M.lampLow,x+e*2.5,10.25,z,.6,.03,.24)}}for(const x of [a,b]){k.box(M.alu,x,2.75,(c+d)/2,.16,.18,d-c);k.box(M.alu,x,1.1,(c+d)/2,.05,.05,d-c)}for(const y of [.25,2.32])k.box(M.alu,a,y,(c+d)/2,.05,.05,d-c);for(let z=c+2.4;z<d;z+=9.8){k.box(M.lampLow,325.85,3.7,z,.16,.05,1.6);k.box(M.blue,324.7,.5,z,.5,.08,1.8)}}
// skleněná stěna s bílým potiskem teček na straně k terminálu (za lavičkami), podle panoramat Mapy.com ze 4. 6. 2023; průchod u přechodu je jeden, jeho přesná šířka je odhad
function stena(){const [a,c,d]=[323.9,-372,-226.5],cv=document.createElement('canvas');cv.width=cv.height=32;const q=cv.getContext('2d');q.fillStyle='rgba(206,224,228,.14)';q.fillRect(0,0,32,32);q.fillStyle='rgba(255,255,255,.92)';q.beginPath();q.arc(16,16,6.5,0,7);q.fill();const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8
 const P=[],U=[],I=[];for(const [z0,z1] of [[c,-258],[-252,d]]){const o=P.length/3;P.push(a,.28,z0,a,.28,z1,a,2.3,z1,a,2.3,z0);U.push(z0/.09,0,z1/.09,0,z1/.09,2.02/.09,z0/.09,2.02/.09);I.push(o,o+1,o+2,o,o+2,o+3)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({map:t,transparent:true,roughness:.25,side:T.DoubleSide,depthWrite:false}));m.position.y=MESTO;m.renderOrder=4;return m}
function sign(scene,lit,text,w,h,x,y,z,col='#fff'){const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w);const q=c.getContext('2d');q.fillStyle=col;q.font=`700 ${c.height*.86}px "Helvetica Neue",Helvetica,Arial,sans-serif`;q.textAlign='center';q.textBaseline='middle';const s=Math.min(1,1000/q.measureText(text).width);q.setTransform(s,0,0,s,512,c.height/2);q.fillText(text,0,c.height*.04);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=lit(0xffffff,1.4,.9);m.map=t;m.transparent=true;m.depthWrite=false;const o=new T.Mesh(new T.PlaneGeometry(w,h).rotateY(Math.PI/2),m);o.position.set(x,y,z);o.renderOrder=6;scene.add(o)}
export function buildT1(scene,{lit}){
 TM.roofA=skin(std(0xc2c7ca,.38,.5),{dirt:.08,ribs:[{axis:'z',pitch:.5,width:.06,depth:.26,bump:.4}]})
 const gB=frame(FB),gA=frame(FA),g=new T.Group(),G=M.galv,go=(p,f,cast=true)=>{const k=new Kit(),i=new Kit();f(k,i);k.build(p,{cast,stin:cast});i.build(p,{cast:false})}
 go(gB,(k,i)=>{pier(k,i,{L:200.2,n0:-15.7,n1:-7,s0:8.2,s1:15.7,peak:11.55,top:16.2,cap:13.4},[[27,35,-.5,3,2.2],[21,27,0,1.8,1.5,G],[47,53,.6,2.2,1.6],[41,47,1,2.6,1.6,G],[53,57,.8,2.4,1.4,G],[70,78,-.4,2.8,2.2],[63,70,.4,2,1.5,G],[96,103,.4,2.6,2.2],[103,111,-.3,1.4,1.4,G],[127,136,-.4,2.6,2.2],[116,127,0,1.6,1.4,G],[138,148,0,3.6,2],[148,156,0,1.6,1.4,G],[163,170,-.6,3.6,2.3],[172,180,-.6,1.4,1.4,G],[180,190,0,3.4,2.1],[65,69.5,4.6,7.2,1.6]])
  for(const [a,b,s] of [[53.1,-31.5,-1],[107.6,-37.3,-1],[155.4,-32.3,-1],[194.4,-32.3,-1]])stub(k,a,-15,b,3.6,s);stub(k,8.9,15,44.6,3.9);stub(k,18.4,15,31.6);stub(k,21.9,15,30.6,3.4,1);stub(k,90.1,15,28,3.5,-1);stub(k,142.9,15,37.6);stub(k,146.9,15,29.6,3.4,1)})
 go(gA,(k,i)=>{pier(k,i,{L:197,n0:-15.5,n1:-6.6,s0:8.5,s1:16.5,peak:11.2,top:15.6,cap:14.5},[[28.6,37,-4.2,.4,2.2],[37,40,-4,.6,1.6,G],[66,75,-4.2,.4,2.2],[75,78,-4,.6,1.6,G],[136,145,-4.2,.4,2.2],[145,148,-4,.6,1.6,G],[162,171,-4.2,.4,2.2],[171,174,-4,.6,1.6,G],[17,19,-6,-1,1.1],[44,45.4,-1,.6,.9],[109,110.4,-1,.6,.9],[130.5,132,-1,.6,.9],[185,186.4,-1,.6,.9]])
  stub(k,64.2,-15,-31.6,3.4);stub(k,67.5,-15,-35.4,3.4,1);stub(k,173.5,-15,-34.4,6,1);k.box(M.panel,163,6,-26.6,15,3.2,3.4);k.box(M.roof,163,7.7,-26.6,15.2,.3,3.6);k.box(M.bridgeGlass,163,6.2,-28.33,14.6,1.5,.04);k.cyl(M.galv,157,2.1,-26.6,.34,.34,4.2,16);stub(k,4,16,28.4,3.2,1);stub(k,34,16,29,3.2,1);stub(k,79,16,28.4,3.2,1);stub(k,129.8,16,30,3.4,1);for(const a of [34,129.8])k.box(M.panel,a,5.9,a<50?29.1:30.1,3.3,3.6,.14);hall(k,i)})
 go(g,(k,i)=>{old(k,i);links(k,i);k.zem=MESTO;shelter(k)});scene.add(gB,gA,g);scene.add(stena());sign(scene,lit,'TERMINAL 1',4.8,.95,309.2,12.95,-307.2);sign(scene,lit,'VÁCLAV HAVEL AIRPORT PRAGUE',15,.95,309.2,12.95,-286);sign(scene,lit,'TERMINAL 1',4.3,.84,299.62,MESTO+6.0,-307.8,'#e3e6e6');sign(scene,lit,'VÁCLAV HAVEL AIRPORT PRAGUE',13.4,.84,299.62,MESTO+6.0,-286,'#e3e6e6');return{gA,gB}
}
