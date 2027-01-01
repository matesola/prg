import * as T from 'three'
import {V,Kit,stinidlo,zblizka,MAT as M,G,skin,glass,room,mix,reseed,rnd} from './kit.js'
import {Plochy,stena,SKLA,OKNA,PANELY,napis} from './plochy.js'
// Domy za Aviatickou ulicí: Airport Business Centre, APC, parkovací dům PA Smart, garáže zaměstnanců, policie, rozvodna PRE a catering.
// Půdorysy z OpenStreetMap a ortofota, výšky z výškových modelů ČÚZK, průčelí podle panoramat Mapy.com. Co na nich vidět není, popisuje docs/nova.md.
const Y=V(0,1,0),X=V(1,0,0),Z=V(0,0,1),mX=V(-1,0,0),mZ=V(0,0,-1),std=(c,r,m=0,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o})
export const DOMY=[23,55,33,32,36,15,14] // čísla půdorysů v okoli.json, které mají vlastní model
const omit=skin(std(0xcdcac0,.82),{dirt:.06,streak:.025}),bilaO=skin(std(0xd8d8d3,.75),{dirt:.05,streak:.02}),beton=skin(std(0xb1ada2,.9),{dirt:.16,streak:.12}),deska=skin(std(0xbdb7a9,.93),{dirt:.20}),krytina=skin(std(0x5f6062,.92),{dirt:.16}),lepenka=skin(std(0xa39e96,.92),{dirt:.16})
const sedy=skin(std(0xb4b9bb,.5,.2),{dirt:.05,streak:.02,ribs:[{axis:'x',pitch:1.2,width:.03,depth:.35,bump:.2},{axis:'z',pitch:1.2,width:.03,depth:.35,bump:.2}]}),zebro=skin(std(0xbab7ae,.88),{dirt:.10,streak:.04,ribs:[{axis:'x',pitch:.32,width:.11,depth:.30,bump:.8},{axis:'z',pitch:.32,width:.11,depth:.30,bump:.8}]}),plech=skin(std(0x8f9698,.5,.4),{dirt:.12,ribs:[{axis:'x',pitch:.33,width:.10,depth:.28,bump:.8}]})
const tma=std(0x15181b,.8),modra=std(0x33558f,.45,.25),svetleM=std(0x6f9fc0,.45,.2),cervena=std(0x9c2f27,.55),listi=skin(std(0x6b6a45,1),{dirt:.45,scale:2.2}),kryt=glass(0x9fb6ba,.34,{cell:[2.6,2.6],shine:1.2}),poly=(m=>{m.side=T.DoubleSide;return m})(room(0xa9b6b9,.45,.10)),znacka=std(0xd4d5d1,.8)
export class Dil{
 constructor(){this.k=new Kit();this.J=new Kit();this.St=new Kit();this.S=new Plochy();this.O=new Plochy();this.P=new Plochy();this.lid=[];this.auta=[];this.c=0}
 na(B){this.B=B;for(const q of [this.k,this.J,this.St])q.zem=B;return this}
 // tabule skla: a = levý spodní roh zvenku
 sklo(a,x,w,h,d,P=this.S,up=Y){P.kus(V(a.x,a.y+this.B,a.z),x,up,w,h,this.c++,d)}
 kvadr(m,u0,u1,w0,w1,y0,y1,stin=true){this.k.box(m,(u0+u1)/2,(y0+y1)/2,(w0+w1)/2,u1-u0,y1-y0,w1-w0);if(stin)this.St.box(m,(u0+u1)/2,(y0+y1)/2,(w0+w1)/2,u1-u0,y1-y0,w1-w0)}
 // hranol nad půdorysem; vrátí ho obrácený tak, aby hrany běžely zvenku zleva doprava
 hranol(m,p,y0,y1,{strop=m,stin=true,steny=true}={}){p=smer(p);const P=[],N=[];for(let i=0;i<p.length&&steny;i++){const a=p[i],b=p[(i+1)%p.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/L,(b[0]-a[0])/L];for(const[q,y]of[[a,y0],[b,y0],[b,y1],[a,y0],[b,y1],[a,y1]]){P.push(q[0],y,q[1]);N.push(n[0],0,n[1])}}
  if(P.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));this.k.add(m,g);if(stin)this.St.add(m,g)}if(strop){const g=plocha(p,y1);this.k.add(strop,g);if(stin)this.St.add(m,g)}return p}
 // střecha s obrazem z ortofota
 foto(p,h){this.lid.push([p,h+this.B])}
 atika(m,p,y0,y1,t=.3,kit=this.k){p=smer(p);p.forEach((a,i)=>{const b=p[(i+1)%p.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/L,(b[0]-a[0])/L];kit.box(m,(a[0]+b[0])/2-n[0]*t/2,(y0+y1)/2,(a[1]+b[1])/2-n[1]*t/2,L,y1-y0,t,Math.atan2(-(b[1]-a[1]),b[0]-a[0]))})}
 // stěna s okny zapuštěnými o hl; okna = [{y0,y1,otvory}] po délce stěny
 stenaO(m,a,x,L,y0,y1,rady,druh,hl=.16){this.k.add(m,stena({a,smer:x,L,y0,y1,rady}));const n=V().crossVectors(x,Y);for(const r of rady)for(const[s,t]of r.otvory){const p=V().copy(a).addScaledVector(x,s-hl).addScaledVector(n,-hl).setY(r.y0-.0);this.sklo(V().copy(a).addScaledVector(x,s).addScaledVector(n,-hl).setY(r.y0),x,t-s,r.y1-r.y0,druh);
   const ry=Math.atan2(-x.z,x.x),kus=(c,y,w,h)=>{const q=V().copy(a).addScaledVector(x,c).addScaledVector(n,-hl/2);this.J.box(tma2,q.x,y,q.z,w,h,hl,ry)};kus((s+t)/2,r.y0+.02,t-s,.04);kus((s+t)/2,r.y1-.02,t-s,.04);kus(s+.02,(r.y0+r.y1)/2,.04,r.y1-r.y0);kus(t-.02,(r.y0+r.y1)/2,.04,r.y1-r.y0)}}
}
const tma2=std(0x6a6d6c,.7),smer=p=>{let a=0;for(let i=0;i<p.length;i++){const q=p[(i+1)%p.length];a+=p[i][0]*q[1]-q[0]*p[i][1]}return a>0?p.slice().reverse():p}
const plocha=(p,y)=>{const g=new T.ShapeGeometry(new T.Shape(p.map(q=>new T.Vector2(q[0],-q[1]))));g.rotateX(-Math.PI/2);g.translate(0,y,0);return g}
export const ctverec=(u0,u1,w0,w1)=>[[u0,w0],[u1,w0],[u1,w1],[u0,w1]]

// ---- Airport Business Centre: podnož se střešním parkovištěm, bílá deska s devíti modrými arkýři na každé straně
function abc(c){c.na(5.1);const D=3.35,W=570.5,E=589.7,P=[[556.2,-216.1],[556.7,-231],[554.5,-230.7],[550.8,-234.3],[550.8,-250.1],[554.3,-253.7],[554.3,-269.6],[550.6,-273.1],[550.6,-288.9],[554.1,-292.6],[553.8,-307],[551,-311.1],[550.1,-326.3],[555.9,-330.3],[556.6,-338.1],[604,-338.2],[604.3,-223.9],[594.9,-223.5],[595,-216.3]]
 const zap=P.map(([u,w])=>[Math.min(u,590),w]).filter((q,i,l)=>!i||q[0]!==l[i-1][0]||q[1]!==l[i-1][1]);c.hranol(omit,zap,-1.2,D-.4,{strop:null});c.hranol(beton,P,D-.45,D,{strop:deska});c.atika(omit,P,D-.02,D+.95,.22)
 // tři zasklené pavilony k Aviatické a mezi nimi zdi se dveřmi
 for(const[w0,w1,u]of[[-250.1,-234.3,550.8],[-288.9,-273.1,550.6],[-326.3,-311.1,550.5]]){c.sklo(V(u-.10,.35,w0+.4),Z,w1-w0-.8,2.45,3,c.O);c.k.box(bilaO,u-.05,3.65,(w0+w1)/2,.3,1.35,w1-w0+.5);c.J.box(M.dark,u-.12,.2,(w0+w1)/2,.12,.3,w1-w0-.6)}
 for(const[w0,w1,u]of[[-269.4,-253.9,554.3],[-306.8,-292.8,554]])for(let i=0;i<4;i++)c.sklo(V(u-.04,.9,w0+1.1+i*3.7),Z,1.9,1.7,0)
 c.k.box(M.dark,549.9,3.1,-281,1.4,.12,6);for(const w of[-283.6,-278.4])c.k.cyl(bilaO,549.4,1.55,w,.09,.09,3.1,10)
 // otevřené parkování pod východní částí: sloupy, bílé zábradlí, rampa u zdi
 for(let i=0;i<15;i++)for(const u of[596.4,603.4])c.k.box(beton,u,1.2,-335+i*7.75,.45,3.4,.45);for(const h of[.45,.95])c.J.box(M.white,604.2,D+h+.35,-281,.06,.06,113)
 {const r=(w0,y0,w1,y1)=>{c.k.bar(beton,V(606.4,y0-.15,w0),V(606.4,y1-.15,w1),3.7,.3);for(const s of[-1,1])c.k.bar(omit,V(606.4+s*1.95,y0+.3,w0),V(606.4+s*1.95,y1+.3,w1),.18,1.1)};r(-329,.1,-303,D);r(-303,D,-262,D);r(-262,D,-232,.1);for(let w=-300;w<-262;w+=7.4)c.k.box(beton,606.4,1.4,w,.5,3.2,.5)}
 // deska: tři vyšší bloky a mezi nimi nižší, přízemí nad palubou ustoupené za sloupky
 const DEL=[[-335.6,-328.2,24.2,0],[-328.2,-305.2,26.7,1],[-305.2,-290,23.7,0],[-290,-267,26.5,1],[-267,-251.5,23.6,0],[-251.5,-228.5,26.4,1],[-228.5,-221,24,0]],PATRO=i=>6.25+3.15*i
 for(const[u,x,n]of[[W,Z,-1],[E,mZ,1]]){c.k.box(tma,u-n*1.5,4.8,-278.3,.2,3,114);for(let i=0;i<32;i++)c.sklo(V(u-n*1.38,D+.15,n<0?-335+i*3.55:-335+(i+1)*3.55-.3),x,3.2,1.75,0);for(let i=0;i<=45;i++)c.J.box(omit,u-n*.12,D+1.05,-335.5+i*2.54,.24,2.1,.34);c.k.box(omit,u-n*.65,5.62,-278.3,1.3,.5,114.6);for(let i=0;i<14;i++)if(i%5!==3)c.J.box(i%3?modraC:M.white,u+n*.03,5.62,-331+i*8,.05,.34,3.4)}
 for(const[w0,w1,h,blok]of DEL){const m=(w0+w1)/2,L=w1-w0;c.kvadr(tma,W+.2,E-.2,w0+.01,w1-.01,5.4,h-.4);c.k.box(blok?krytina:lepenka,(W+E)/2,h-.35,m,E-W-.4,.1,L-.2);c.St.box(omit,(W+E)/2,4.4,m,E-W-2.6,2.2,L)
  for(const[u,x,n]of[[W,Z,-1],[E,mZ,1]]){const od=V(u,0,n<0?w0:w1),rady=[];if(!blok)for(let i=0;i<5;i++)rady.push({y0:PATRO(i),y1:PATRO(i)+1.45,otvory:L>10?[[1.5,6.1],[L-6.1,L-1.5]]:[[1.4,L-1.4]]});c.stenaO(omit,od,x,L,5.4,h,rady,0)}
  for(const w of[w0,w1]){const d=w<-335||w>-222?D:15;c.k.box(omit,(W+E)/2,(h+d)/2,w+(w===w0?.12:-.12),E-W-.02,h-d,.24)}
  if(!blok)continue
  // arkýře: prostřední sahá níž i výš než krajní
  for(let i=0;i<3;i++){const s=m+(i-1)*7.55,y0=i===1?5.95:8.3,y1=i===1?27.75:26.5;for(const[u,x,n]of[[W,Z,-1],[E,mZ,1]]){const a=[[u,s-3.15],[u+n*1.35,s-2.1],[u+n*1.35,s+2.1],[u,s+3.15]];if(n>0)a.reverse();for(let j=0;j<3;j++){const p=a[j],q=a[j+1],d=V(q[0]-p[0],0,q[1]-p[1]),l=d.length();c.sklo(V(p[0],y0,p[1]),d.divideScalar(l),l,y1-y0,1)}c.hranol(tma2,a,y0-.12,y0,{stin:false});c.hranol(tma2,a,y1,y1+.14,{stin:false});c.hranol(tma,a.map(([x,z])=>[x===u?u-n*.3:x-n*.05,z]),y0,y1-.1,{strop:tma2})}}
  // nástavba s výtahy a příhradové nosníky nápisu na západní straně střechy
  c.kvadr(bilaO,576.2,584.8,m-4.3+(m<-300?.4:0),m+4.3+(m<-300?.4:0),h-.4,30);c.k.box(krytina,580.5,30.02,m+(m<-300?.4:0),8.2,.08,8.2)
  for(const u of[571.6,575]){for(const y of[h+.35,h+2])c.J.box(M.galv,u,y,m,.1,.1,L-3);for(let i=0;i<=8;i++){const w=m-(L-3)/2+(L-3)*i/8;c.J.box(M.galv,u,h+1,w,.08,2.1,.08);if(i<8)c.J.bar(M.galv,V(u,h+.35,w),V(u,h+2,w+(L-3)/8),.06)}}for(let i=0;i<=8;i++)c.J.box(M.galv,573.3,h+2,m-(L-3)/2+(L-3)*i/8,3.4,.08,.08)}
 // schodiště na koncích a výtahová hala na palubě
 c.hranol(omit,[[572.4,-335.6],[574.3,-340.7],[581.5,-340.8],[583.2,-335.6]],-1,24.6,{strop:krytina});c.sklo(V(580.2,4,-340.86),mX,4.6,18.5,5);c.hranol(omit,[[574.4,-221],[576,-218.4],[583.4,-218.4],[585,-221]],D-.1,15.6,{strop:lepenka});c.sklo(V(577.2,5,-218.34),X,5,9.4,5)
 c.kvadr(omit,562,570.4,-284.4,-276.5,D,D+3.4);c.k.box(krytina,566.2,D+3.42,-280.45,7.9,.06,7.4);c.sklo(V(561.95,D+.3,-283),Z,5,2.3,0);c.k.cyl(kryt,564.6,D+2,-286.2,.9,.9,3.6,12,0,0,Math.PI/2);for(let i=0;i<6;i++)c.J.cyl(M.hvac,582.6+i*1.22,24.65,-332.6,.5,.5,.4,12);c.k.box(M.hvac,585.6,24.2,-331.8,7.4,1.2,2.6)
 // čáry stání na palubě
 const cara=(u,w,l)=>c.J.box(znacka,u,D+.012,w,l,.015,.12);for(let w=-333;w<-222;w+=2.5){if(w<-286||w>-275.5)cara(566,w,4.6);cara(592.6,w,4.6);if(w<-226)cara(600.6,w,4.8)}
 for(const[u,w,k,r=0]of[[555,-325,4],[555,-322.7,12],[601,-324.6,8],[601,-322.3,3],[601,-319.7,9],[592.4,-304,6],[592.4,-302,10],[592.4,-287.5,1],[592.4,-285,7],[592.4,-272.2,9],[592.4,-269.9,2],[592.4,-267.5,5],[592.4,-265,11],[601,-267,8],[592.4,-250.3,13],[592.4,-247,18],[566,-244.7,17],[566,-237.9,20]])c.auta.push([u,D+c.B,w,Math.PI/2+r,k])
 c.napisy=[[napis([['Airport Business Centre',1024,64]],{w:2048,h:128,barva:'#fff',pismo:'600 104px Arial, Helvetica, sans-serif'}),V(571,28.05+c.B,-288.4),Z,19.8,1.3,0x1d2a3a]]}
const modraC=std(0x22355c,.5)

// ---- APC, sídlo skupiny Letiště Praha: čočka se zrcadlovou stěnou, na koncích prosklené výtahové věže, na východě nízká podnož
function apc(c){c.na(5);const R=74.7,W0=-370,H=30.2,zs=w=>695.9+R-Math.sqrt(R*R-(w-W0)**2),vs=w=>722.1-R+Math.sqrt(R*R-(w-W0)**2),N=28,A=Math.asin(37/R),bod=(i,z,o=0)=>{const f=-A+2*A*i/N;return z?[695.9+R-Math.cos(f)*(R-o),W0+Math.sin(f)*(R-o)]:[722.1-R+Math.cos(f)*(R-o),W0+Math.sin(f)*(R-o)]}
 const Zp=(a,b,o)=>Array.from({length:b-a+1},(_,i)=>bod(a+i,true,o)),Vp=(a,b,o)=>Array.from({length:b-a+1},(_,i)=>bod(b-i,false,o)),telo=(y0,y1,o,m,st)=>c.hranol(m,[...Zp(2,N-2,o),...Vp(2,N-2,o)],y0,y1,{strop:st})
 telo(-1.2,4.3,2.2,tma,null);telo(4.3,H,.5,tma,krytina)
 for(const[s,z]of[[1,true],[-1,false]])for(let i=0;i<N;i++){const p=bod(i,z),q=bod(i+1,z),a=z?p:q,b=z?q:p,x=V(b[0]-a[0],0,b[1]-a[1]),l=x.length(),n=[-(b[1]-a[1])/l,(b[0]-a[0])/l],ry=Math.atan2(-x.z,x.x);x.divideScalar(l);const m=[(a[0]+b[0])/2,(a[1]+b[1])/2],pas=z&&i>3&&i<24,dk=(mat,y0,y1,t,o=0,kit=c.k)=>kit.box(mat,m[0]-n[0]*(o+t/2),(y0+y1)/2,m[1]-n[1]*(o+t/2),l+.04,y1-y0,t,ry),okr=i<2||i>=N-2
  const y0=z?(pas?8.25:4.55):9.4;c.sklo(V(a[0],y0,a[1]),x,l,30.9-y0,2);c.St.box(tma,m[0]-n[0]*.2,(30.9+y0)/2,m[1]-n[1]*.2,l,30.9-y0,.3,ry)
  if(okr)c.sklo(V(b[0]-n[0]*.3,y0,b[1]-n[1]*.3),V().copy(x).negate(),l,30.9-y0,2);dk(M.alu,30.85,31,z?1.5:.7);if(z&&!okr)dk(sedy,H,30.9,.12,1.5)
  if(z){dk(okrova,4.2,4.6,1.1,-.1);if(pas){dk(okrova,4.6,5.5,.3,.25);c.sklo(V(a[0]-n[0]*.42,5.5,a[1]-n[1]*.42),x,l,2.5,0);dk(okrova,8,8.3,.6,.02);if(i%2===0)c.k.box(okrova,a[0]-n[0]*.2,6.75,a[1]-n[1]*.2,.42,2.6,.42,ry)}
   c.sklo(V(a[0]-n[0]*2,.1,a[1]-n[1]*2),x,l,4.1,3,c.O);dk(M.soffit,4.1,4.2,2.2);if(i%2===0)c.k.cyl(beton,a[0]-n[0]*.55,2.1,a[1]-n[1]*.55,.26,.26,4.4,14)}}
 // obloukový přístřešek před vchodem: plné konce, uprostřed sklo na příhradovém roštu
 {const v=(i,o,y)=>{const f=-A+2*A*i/N,r=R+o;return V(695.9+R-Math.cos(f)*r,y,W0+Math.sin(f)*r)},vnej=i=>{const t=(i-14)/12.5;return mix(7,6.2,t*t)},hor=5.35,dol=4.85;for(let i=1;i<N-1;i++){const o0=vnej(i),o1=vnej(i+1),konec=i<6||i>21,a=v(i,.15,dol),b=v(i+1,.15,dol),p=v(i,o0,hor),q=v(i+1,o1,hor),g=new T.BufferGeometry(),l=[a,p,q,a,q,b,a,q,p,a,b,q];g.setAttribute('position',new T.Float32BufferAttribute(l.flatMap(e=>[e.x,e.y,e.z]),3));g.computeVertexNormals();c.k.add(konec?sedy:kryt,g);if(konec)c.St.add(sedy,g)
   c.k.bar(M.white,p,q,.16);const e=(s,y)=>v(i+s,mix(.3,vnej(i+s),.5),y);c.J.bar(M.white,e(0,5.75),e(1,5.75),.10);if(!konec){for(const[s,t]of[[0,1],[1,0]])c.J.bar(M.white,v(i+s,.3,dol+.05),e(t,5.75),.06),c.J.bar(M.white,e(s,5.75),v(i+t,vnej(i+t),hor),.06)}c.J.bar(M.white,a,p,.09);if(i%3===1)c.k.cyl(M.galv,v(i,vnej(i)-1.2,0).x,2.6,v(i,vnej(i)-1.2,0).z,.13,.13,5.2,12)}}
 // prosklené výtahové věže na obou špicích
 for(const[w0,w1,k]of[[-410,-400.6,-1],[-338,-328.8,1]]){c.kvadr(tma,707.6,710.9,w0+.3,w1-.3,-1,28.6);for(const[a,x,l]of[[V(707.3,0,w0),Z,w1-w0],[V(711.2,0,w1),mZ,w1-w0],k<0?[V(711.2,0,w0),mX,3.9]:[V(707.3,0,w1),X,3.9]])c.sklo(a,x,l,29.2,5);for(const u of[707.3,711.2])for(const w of[w0,w1])c.k.box(M.alu,u,14.6,w,.22,29.4,.22);c.k.box(sedy,709.25,29.35,(w0+w1)/2,4.3,.3,w1-w0+.4);const e=k<0?w0:w1;c.k.box(M.white,709.2,2.2,e+k*1.7,8.4,4.6,3.2);c.sklo(k<0?V(713,.2,e-3.32):V(705.4,.2,e+3.32),k<0?mX:X,7.6,3.4,3,c.O)}
 // střecha: zídky vyšších částí, chladiče, potrubí, zábradlí lávky
 for(const[i0,i1,w]of[[2,8,-387],[20,N-2,-351.5]]){const z=Zp(i0,i1,1.2),v=Vp(i0,i1,1.2);for(const l of[z,v])for(let i=0;i<l.length-1;i++)c.k.bar(sedy,V(l[i][0],30.75,l[i][1]),V(l[i+1][0],30.75,l[i+1][1]),.35,1.5);c.k.bar(sedy,V(zs(w)+1.4,30.75,w),V(vs(w)-1.4,30.75,w),.3,1.5)}for(const w of[-400.8,-338.1])c.k.box(sedy,709,30.75,w,9.6,1.5,.35)
 for(const u of[705.1,714]){c.k.box(M.hvac,u,31.35,-379.3,2.5,2,7.6);for(let i=0;i<5;i++)for(const s of[-.6,.6])c.J.cyl(M.black,u+s,32.4,-382.3+i*1.5,.5,.5,.1,14);c.k.bar(cervena,V(u,31.2,-383.4),V(mix(u,709.5,.35),31.2,-384.4),.32);c.k.bar(cervena,V(mix(u,709.5,.35),31.2,-384.4),V(709.5+(u<709?-.4:.4),31.2,-386.8),.32)}
 for(const[u,w,a,b,h]of[[707.5,-373.7,2.2,1.6,1.4],[705.4,-374.4,1.6,1.2,1.2],[712.6,-373.9,1.3,1.8,1.3],[713.4,-367,1.2,2,1],[715.8,-364.4,.9,3.6,.9]])c.k.box(M.hvac,u,H+h/2,w,a,h,b);for(const u of[700,719.2]){for(const s of[-1,1])c.J.box(M.white,u+s,31.4,-369.2,.12,.12,6.6);for(let i=0;i<5;i++)c.J.box(M.white,u,31.4,-372.4+i*1.6,2,.1,.1)}for(const[u,w]of[[708.6,-401],[709.6,-337.6]])c.J.cyl(M.redLamp,u,32.4,w,.12,.12,.3,8),c.J.cyl(M.galv,u,31.4,w,.04,.04,2,6)
 // podnož se zelenou střechou; její průčelí jsme na fotografiích neviděli
 const Q=[[713.4,-411.6],[738,-411.6],[738,-366.2],[730.5,-366.2],[730.5,-354],[734.4,-354],[734.4,-330.6],[713.4,-330.6]],vn=(d,l=Q)=>[[l[0][0]+d,l[0][1]+d],[l[1][0]-d,l[1][1]+d],[l[2][0]-d,l[2][1]-d],[l[3][0]-d,l[3][1]-d],[l[4][0]-d,l[4][1]+d],[l[5][0]-d,l[5][1]+d],[l[6][0]-d,l[6][1]-d],[l[7][0]+d,l[7][1]-d]]
 c.hranol(sedy,Q,-1.4,9.9,{strop:null});c.k.add(listi,plocha(smer(vn(.4)),9.2));c.St.add(listi,plocha(smer(Q),9.2));c.atika(M.alu,Q,9.88,10,.5);c.k.box(deska,725.2,9.24,-371,2.2,.06,79);c.k.box(deska,722,9.24,-340,13,.06,1.8);for(const w of[-399.7,-392.5,-349,-342.2])c.k.box(kryt,719,9.75,w,3.2,.6,3.6)
 for(const[a,x,L]of[[V(738.04,0,-366.2),mZ,45.4],[V(738,0,-411.64),mX,24.6],[V(713.4,0,-330.56),X,21]])for(const y of[1.1,5.3])for(let i=0,n=Math.floor(L/5.6);i<n;i++)c.sklo(V().copy(a).addScaledVector(x,(L-n*5.6)/2+i*5.6+.35).setY(y),x,4.9,1.9,0)
 c.kvadr(beton,734.6,741,-358,-331.4,4.6,5);for(const w of[-357,-348.5,-340,-332.4])c.k.box(beton,740.6,1.7,w,.4,6,.4);c.k.box(plech,737.8,5.1,-344.7,6.8,.12,26.8)}
const okrova=skin(std(0xb9ab93,.8),{dirt:.08,streak:.05})

// ---- PA Smart: parkovací dům s vlnitými průsvitnými pásy, na koncích schodišťové věže, nad rampami klenuté přístřešky
function smart(c){c.na(4.05);const u0=544.3,u1=653.5,w0=-185.9,w1=-154,PO=[0,2.9,5.8,8.7,11.6],PN=[0,2.68,5.35,8.03,10.7],St=-170
 c.kvadr(tma,u0+.7,u1-.7,St,w1-.7,-1,11.3);c.kvadr(tma,u0+.7,u1-.7,w0+.7,St,-1,10.4);c.k.box(deska,(u0+u1)/2,11.55,(St+w1)/2,u1-u0-.3,.1,w1-St-.2);c.k.box(deska,(u0+u1)/2,10.65,(w0+St)/2,u1-u0-.3,.1,St-w0-.2);c.k.box(beton,(u0+u1)/2,11.9,St,u1-u0-1,.9,.3)
 const cara=(u,w,y)=>c.J.box(znacka,u,y+.01,w,.12,.015,4.8);for(let u=546.2;u<652;u+=2.36){cara(u,-181.3,10.7);cara(u,-156.4,11.6);if((u<549||u>560)&&(u<636||u>647)){cara(u,-172.6,10.7);cara(u,-166.6,11.6)}}
 // podélná průčelí: žebrovaný betonový parapet, nad ním průsvitný pás v modrém rámu
 const b=21,m=(u1-u0)/b;for(const[a,x,z,n,L]of[[V(u0,0,w1),X,PO,1,u1-u0],[V(u1,0,w0),mX,PN,-1,u1-u0],[V(u0,0,w0),Z,PN,0,St-w0],[V(u0,0,St),Z,PO,0,w1-St],[V(u1,0,St),mZ,PN,0,St-w0],[V(u1,0,w1),mZ,PO,0,w1-St]]){const k=Math.max(1,Math.round(L/m)),q=L/k,ry=Math.atan2(-x.z,x.x),nn=V().crossVectors(x,Y)
  const pas=(s0,s1,y0,y1,t=.35,o=0,mat=zebro)=>{const p=V().copy(a).addScaledVector(x,(s0+s1)/2).addScaledVector(nn,o-t/2);c.k.box(mat,p.x,(y0+y1)/2,p.z,s1-s0,y1-y0,t,ry);return p}
  for(let j=0;j<=4;j++){const y=z[j];if(j===0){for(let i=0;i<k;i++)if(!(n>0&&(i===2||i===18)))pas(i*q,(i+1)*q,-1,1);else{const p=V().copy(a).addScaledVector(x,(i+.5)*q);c.J.box(M.yellow,p.x,2.36,p.z+.05,q-.3,.2,.08)}}else pas(0,L,y-.32,y+(j<4?1:.95))
   if(j<4)for(let i=0;i<k;i++)if(!(n>0&&j===0&&(i===2||i===18)))c.sklo(V().copy(a).addScaledVector(x,i*q+.05).addScaledVector(nn,-.10).setY(y+1),x,q-.1,z[j+1]-.32-y-1,3)}
  // šikmé modré zábradlí nahoře
  const y=z[4]+.95,h=(s,o,v)=>V().copy(a).addScaledVector(x,s).addScaledVector(nn,o).setY(y+v);for(const[o,v]of[[.12,.35],[.28,.8]])c.J.bar(svetleM,h(0,o,v),h(L,o,v),.06);for(let i=0;i<=k;i++)c.J.bar(svetleM,h(i*q,-.05,-.1),h(i*q,.3,.85),.07)}
 for(const[a,b2]of[[541.3,546.9],[650.1,655.7]]){const o=[[a+1,-171.6],[b2-1,-171.6],[b2,-170.6],[b2,-165.2],[b2-1,-164.2],[a+1,-164.2],[a,-165.2],[a,-170.6]];c.hranol(sedy,o,-1,14.1,{strop:krytina});c.atika(svetleM,o,14.05,14.4,.3);const zp=a<600;c.sklo(zp?V(a-.05,.4,-170.2):V(b2+.05,.4,-165.6),zp?Z:mZ,4.6,13,5)}
 for(const[a,b2]of[[550,559.4],[636.8,646.2]]){const n=9,o=i=>{const f=Math.PI*i/n;return[mix(a,b2,.5)-Math.cos(f)*(b2-a)/2,12.6+Math.sin(f)*2.5]},q=[];for(let i=0;i<n;i++){const[x0,y0]=o(i),[x1,y1]=o(i+1);for(const e of[[x0,y0,-164],[x1,y1,-164],[x1,y1,-175.2],[x0,y0,-164],[x1,y1,-175.2],[x0,y0,-175.2]])q.push(...e);for(let j=0;j<=9;j++)c.J.bar(M.white,V(x0,y0+.03,-175.2+j*1.244),V(x1,y1+.03,-175.2+j*1.244),.07)}
  for(const s of[a,b2])for(const e of[[s,11.4,-164],[s,12.6,-164],[s,12.6,-175.2],[s,11.4,-164],[s,12.6,-175.2],[s,11.4,-175.2]])q.push(...e);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(q,3));g.computeVertexNormals();c.k.add(poly,g);c.St.add(poly,g)}
 return{N:10.7+c.B,S:11.6+c.B}}

// ---- garáže zaměstnanců: k ulici celé za šikmými tyrkysovými skly, nahoře dva plechové přístřešky
function garaze(c){c.na(3.25);const u0=678.4,u1=769,w0=-683.6,w1=-650.2,St=-667.6,P=i=>2.82*i,N=15.6,S=16.9
 c.kvadr(tma,u0+.6,u1-.5,w0+.5,St,-1,N-.3);c.kvadr(tma,u0+.6,u1-.5,St,w1-.9,-1,S-.3);c.k.box(deska,(u0+u1)/2,N-.05,(w0+St)/2,u1-u0-.2,.1,St-w0-.1);c.k.box(deska,(u0+u1)/2,S-.05,(St+w1)/2,u1-u0-.2,.1,w1-St-.1);c.k.box(beton,(u0+u1)/2,S-.6,St,u1-u0-.2,1.4,.25)
 for(let j=0;j<=6;j++){c.k.box(beton,(u0+u1)/2,P(j)-.1,w1-.25,u1-u0,j<6?.5:.7,.4);for(const[u,a]of[[u1,-1]])c.k.box(beton,u-.15,P(j)+.25,(w0+w1)/2,.3,1.15,w1-w0);c.k.box(beton,(u0+u1)/2,Math.min(P(j)+.25,N+.4),w0+.15,u1-u0,1.15,.3)}
 const b=33,m=(u1-u0)/b;for(let i=0;i<b;i++)for(let j=1;j<=6;j++){const v=i>=3&&i<6||i>=24&&i<27;if(v&&j<2)continue;const y=P(j)-1.95,up=V(0,1.95,-.72),l=up.length();c.sklo(V(u0+i*m+.03,y,w1+.95),X,m-.06,l,0,c.P,up.normalize())}
 for(let i=0;i<=b;i++){const x=u0+i*m;c.J.box(M.white,x,P(3)+.7,w1+1.02,.08,P(6)-1.1,.08);for(let j=1;j<=6;j++)c.J.bar(M.white,V(x,P(j)-1.9,w1+.98),V(x,P(j)-.1,w1-.1),.06)}for(const h of[.5,1])c.J.box(M.white,(u0+u1)/2,S+h,w1+.05,u1-u0,.05,.05);for(const h of[.5,1])c.J.box(M.white,(u0+u1)/2,N+h,w0+.05,u1-u0,.05,.05)
 for(const[a,q]of[[-683.4,-671.8],[-661.8,-650.4]]){const n=4,l=(q-a)/n;for(let i=0;i<n;i++)for(let j=1;j<=6;j++){const up=V(.6,2.3,0),L=up.length();c.sklo(V(u0-1,P(j)-2.4,a+i*l+.03),Z,l-.06,L,0,c.P,up.normalize())}}
 c.kvadr(bilaO,674.8,680,-671.6,-661.8,-1,18.2);c.sklo(V(674.74,.4,-669.6),Z,5.6,16.6,5)
 // přístřešky nad horní palubou: nižší severní pole, jižní se sklání k ulici
 for(const[a,q]of[[680.2,703],[732,769.2]]){c.k.box(plech,(a+q)/2,18.4,-675.6,q-a,.22,7.4);c.St.box(plech,(a+q)/2,18.4,-675.6,q-a,.2,7.4);const p0=V((a+q)/2,21.1,-671.9),p1=V((a+q)/2,19,-655.4),d=V().subVectors(p1,p0);c.k.box(plech,p0.x,20.05,-663.65,q-a,.22,d.length(),0,Math.atan2(2.1,16.5));c.St.box(plech,p0.x,20.05,-663.65,q-a,.2,d.length(),0,Math.atan2(2.1,16.5));c.k.box(sedy,(a+q)/2,19.7,-672,q-a,2.6,.15)
  const n=Math.round((q-a)/7.5);for(let i=0;i<=n;i++){const x=a+.4+(q-a-.8)*i/n;for(const[w,y0,y1]of[[-679,N,18.3],[-672,N,21],[-656,S,19]])c.k.box(M.galv,x,(y0+y1)/2,w,.2,y1-y0,.2)}}
 const E=V(0,0,1);for(const[u,w,k]of[[701,-681.4,4],[715.7,-681,17],[730.5,-681,25],[735,-681.3,8],[737.6,-681.6,9],[742.9,-681.2,2],[745,-681.2,3],[752.5,-681.6,1],[757.8,-681.4,18],[762.5,-681.4,6],[710.6,-671,25],[713,-670.4,33],[720.5,-670.4,8],[725.5,-670.4,18]])c.auta.push([u,N+c.B,w,Math.PI*(k%2),k]);for(const[u,w,k]of[[711,-664.6,11],[713.4,-664.6,18],[726,-664.8,3],[681.5,-653.4,18],[694,-653.8,25],[696.6,-653.8,19],[728.3,-653.8,8],[733.2,-653.6,1],[735.7,-653.6,3],[745,-653.6,18],[750.5,-653.6,10],[752.7,-653.6,19],[757.7,-653.6,1],[762.7,-653.6,18],[767.4,-653.6,2]])c.auta.push([u,S+c.B,w,Math.PI*(k%2),k])}

// ---- policie: sedmipatrová deska s modře rámovanými okny a nízké křídlo k parkovišti
function policie(c){c.na(4.75);const u0=570.2,u1=584.2,w0=-565.2,w1=-509.6,H=23.8
 c.kvadr(tma,u0+.3,u1-.3,w0+.1,w1-.1,-1,H-.4);c.foto(ctverec(u0+.3,u1-.3,w0+.3,w1-.3),H-.25);const L=w1-w0,n=16,m=L/n,rady=o=>Array.from({length:7},(_,i)=>({y0:(o?1.1:.9)+3.25*i,y1:(o?1.1:.9)+3.25*i+1.75,otvory:Array.from({length:n},(_,j)=>[j*m+.32,(j+1)*m-.32])}))
 c.stenaO(bilaO,V(u1,0,w1),mZ,L,-1,H+.35,rady(1).slice(2),4,.12);c.stenaO(bilaO,V(u0,0,w0),Z,L,-1,H+.35,rady(0),4,.12);for(let j=0;j<=n;j++)if(j%2===0)c.k.box(bilaO,u0-.18,H/2,w0+j*m,.4,H+.3,.5)
 for(const w of[w0,w1])c.k.box(bilaO,(u0+u1)/2,H/2-.3,w+(w===w0?.15:-.15),u1-u0,H+1.3,.3)
 // zaoblené čelo k jihu a schodišťová věž na severozápadě
 const ob=[[570.8,-509.6]];for(let i=0;i<=8;i++){const f=Math.PI*(1-i/8);ob.push([577.2+Math.cos(f)*6.2,-506.6+Math.sin(f)*1.9])}ob.push([583.6,-509.6]);c.hranol(bilaO,ob,-1,24.8,{strop:lepenka});for(let i=0;i<7;i++)c.sklo(V(574,1.2+3.25*i,-504.72),X,6.4,1.7,4)
 c.hranol(bilaO,ctverec(570,576.6,-568.4,-555.2),-1,26.4,{strop:lepenka});c.sklo(V(569.95,1,-566),Z,3,24,5)
 const K=[[570,-576.9],[591.9,-576.9],[591.9,-508.7],[584.2,-508.7],[584.2,-565.2],[570,-565.2]];c.hranol(bilaO,K,-1,7.6,{strop:null});c.foto(K,7.3);c.atika(M.alu,K,7.55,7.68,.35)
 for(let i=0;i<13;i++)for(const y of[.9,4.3])c.sklo(V(591.95,y,-510.4-i*5.05),mZ,3.5,2.05,4);for(let i=0;i<4;i++)for(const y of[.9,4.3])c.sklo(V(590.6-i*5.2,y,-576.95),mX,3.5,2.05,4);c.k.box(M.dark,588,2.9,-507.6,4.6,.18,2.2);c.sklo(V(586.2,.1,-508.64),X,3.4,2.6,4)}

// ---- rozvodna PRE: tři hmoty různých výšek, u západní strany chlazení transformátorů
function rozvodna(c){c.na(5);const st=[[569.4,587.8,-472,-425.2,9.8],[588.4,598.2,-460.6,-408.6,12.1],[561.8,587.6,-425.2,-409.8,5.9]]
 for(const[a,b,p,q,h]of st){c.hranol(sedy,ctverec(a,b,p,q),-1,h+.1,{strop:null});c.foto(ctverec(a+.3,b-.3,p+.3,q-.3),h-.25);c.atika(M.white,ctverec(a,b,p,q),h-.1,h+.14,.45)}
 c.kvadr(sedy,587.4,588.6,-459,-408.6,-1,8.6);c.hranol(M.white,[[588.2,-409],[591.4,-409],[591.4,-402.4],[590.4,-400.8],[589.2,-400.8],[588.2,-402.4]],-1,6.8);for(const[u,w]of[[574.5,-456],[574.5,-452.3]])c.k.box(modra,u+1.6,10.6,w,5.6,1.1,1.6)
 c.k.box(modra,574.7,.9,-409.72,25.6,1.6,.1);c.k.box(modra,561.72,.9,-417.5,.1,1.6,15.2);for(let i=0;i<4;i++)c.k.box(M.steel,565+i*6.2,2.5,-409.66,4,3.8,.12);for(let i=0;i<8;i++)c.sklo(V(598.26,7.6,-413-i*5.8),mZ,3.6,1.5,0);for(let i=0;i<4;i++)c.k.box(M.steel,598.26,2.2,-415-i*12,.12,3.6,4.4)
 for(const w of[-458,-449.6])for(const v of[0,3.3]){const u=561.2,z=w+v;c.k.cyl(M.white,u,2.9,z,1.55,1.55,.5,20);c.J.cyl(cervena,u,3.18,z,1.62,1.62,.08,20,0,0,0,true);c.k.cyl(M.white,u+3.8,2.9,z,1.55,1.55,.5,20);for(const x of[u,u+3.8])c.k.cyl(M.galv,x,1.3,z,.5,.5,3,10)}for(const w of[-459.7,-452.6,-451.2,-444.5])c.k.bar(M.white,V(558.6,2.2,w),V(569.4,2.2,w),.28)}

// ---- catering: provozní hala s expedicí na severu a nízký sklad pod solárními panely
function catering(c){c.na(2.65);const d=(a,b,p,q,h,m=sedy)=>{const o=ctverec(a,b,p,q);c.hranol(m,o,-1,h+.12,{strop:null});c.foto(ctverec(a+.25,b-.25,p+.25,q-.25),h-.2);c.atika(M.alu,o,h-.1,h+.16,.4)}
 d(714.9,734.8,-610.4,-573.8,9.1);d(734.8,779,-610.4,-592.2,9.6);d(779,797.6,-610.4,-573.8,9.3);d(734.8,779,-592.2,-573.8,6.1);d(715.4,797.4,-573.8,-565.4,5.9);d(741.8,804.8,-565.4,-541.2,5.8)
 d(708.2,716,-610.6,-595.2,8.9);d(715,723,-619,-610.4,4.2);d(736.4,743,-619,-610.4,4.2);d(763.2,768.2,-617.2,-610.4,4.2);d(778.6,788,-617.2,-610.4,4.2);d(797.6,801.6,-607,-586.6,6);d(797.6,804.6,-580,-567.6,5);c.kvadr(bilaO,726.8,734.6,-607,-597.6,8.8,12.1);c.kvadr(krytina,770.4,788.6,-583.6,-574.2,5.8,9.6)
 for(const[a,b]of[[723,736.4],[743,763.2],[768.2,778.6]]){c.k.box(plech,(a+b)/2,3.7,-612.4,b-a,.14,4);for(let u=a+2;u<b-1.5;u+=3.6)c.k.box(M.steel,u,1.3,-610.46,2.7,2.8,.1)}for(let i=0;i<9;i++)c.sklo(V(714.84,5.6,-608+i*3.75),Z,2.6,1.5,0);for(let i=0;i<8;i++)c.k.box(M.steel,804.86,1.6,-563+i*2.9,.1,3,2.4);for(let i=0;i<9;i++)c.sklo(V(745+i*6.6,3,-541.14),X,4.4,1.2,0)
 for(const[u,w]of[[755,-600.6],[753.3,-572],[738,-588],[746,-588],[757,-588],[763,-588],[768,-588],[740,-581],[746,-581],[755,-581]])c.k.box(M.hvac,u,w<-595?10.2:6.6,w,1.6,1.3,2.2);c.k.cyl(M.white,729.4,2.6,-552.6,1.9,1.9,5.6,24);c.k.box(M.white,711,1.5,-545.6,6.6,3,5.6)}

export function buildAviaticka(scene,field){
 const g=new T.Group(),jih=new Dil(),sever=new Dil();abc(jih);apc(jih);const pat=smart(jih);garaze(sever);policie(sever);rozvodna(sever);catering(sever);
 for(const[c,stred]of[[jih,[628,16,-280]],[sever,[670,12,-540]]]){c.k.build(g,{cast:false});stinidlo(c.St,g);zblizka(c.J,g,stred,330);for(const[P,m]of[[c.S,SKLA],[c.O,OKNA],[c.P,PANELY]])if(P.p.length)g.add(P.mesh(m))
  if(c.lid.length){const p=[],n=[],t=[];for(const[l,h]of c.lid){const q=plocha(l,h).toNonIndexed().attributes.position;for(let i=0;i<q.count;i++){p.push(q.getX(i),q.getY(i),q.getZ(i));n.push(0,1,0);t.push(...field.vyUV(q.getX(i),q.getZ(i)))}}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('normal',new T.Float32BufferAttribute(n,3));q.setAttribute('uv',new T.Float32BufferAttribute(t,2));const o=new T.Mesh(q,field.vyM);o.receiveShadow=true;g.add(o)}
  for(const[t,a,x,w,h,barva]of c.napisy||[]){const m=new T.MeshStandardMaterial({map:t,color:barva,transparent:true,roughness:.5,side:T.DoubleSide,emissiveMap:t,emissive:new T.Color(.75,.85,1)});m.onBeforeCompile=s=>{s.uniforms.night=G.night;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float night;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=night*1.1;')};m.customProgramCacheKey=()=>'napisABC';const o=new T.Mesh(new T.PlaneGeometry(w,h),m);o.position.copy(a).addScaledVector(x,w/2);o.lookAt(o.position.clone().add(V().crossVectors(x,Y)));o.renderOrder=2;g.add(o)}}
 g.name='zaAviatickou';scene.add(g);return{auta:[...jih.auta,...sever.auta],pat}
}
