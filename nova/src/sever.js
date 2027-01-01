import * as T from 'three'
import {V,stinidlo,zblizka,MAT as M,G,skin,room} from './kit.js'
import {SKLA,napis} from './plochy.js'
import {Dil,ctverec} from './aviaticka.js'
import {teren} from './teren.js'
// Haly na severu, které jsou vidět za každým přistáním: nákladní terminály Menzies Aviation a Skyport, Hangár F a lakovna Czech Airlines Technics (dřív Hangár S).
// Půdorysy z OpenStreetMap a ortofota, výšky z výškových modelů ČÚZK, průčelí podle panoramat Mapy.com (2023), jejich 3D pohledu a snímku CSAT. Co je odhad, říká docs/nova.md.
export const SEVER=[3,10,63,65,390,391,392,62,64,208,395,421] // 421 je přístavek Menzies, který už stavíme s halou // čísla půdorysů v okoli.json, které tu mají vlastní model
const Y=V(0,1,0),X=V(1,0,0),Z=V(0,0,1),mX=V(-1,0,0),mZ=V(0,0,-1),std=(c,r,m=0,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o}),UHEL=59.6*Math.PI/180
const bila=skin(std(0xd6d8d5,.72),{dirt:.07,streak:.05,ribs:[{axis:'y',pitch:1,width:.03,depth:.4,bump:.2}]}),folie=skin(std(0xc3c5c1,.9),{dirt:.26}),sterk=skin(std(0xa9a294,.95),{dirt:.22}),vlna=skin(std(0xa7adb1,.55,.3),{dirt:.10,streak:.10,ribs:[{axis:'x',pitch:.9,width:.06,depth:.3,bump:.3},{axis:'z',pitch:.9,width:.06,depth:.3,bump:.3}]})
const namor=std(0x17295c,.5),modra=std(0x2458a8,.45,.1),tma=std(0x15181b,.8),svetlik=room(0x9aa6a8,.34,.20),mlecny=room(0xcfd3d0,.5,.16),fv=skin(std(0x10172b,.28,.45),{dirt:.03,ribs:[{axis:'x',pitch:1.14,width:.04,depth:.5,bump:.1}]})
const krytinaF=skin(std(0x575c60,.82),{dirt:.16,ribs:[{axis:'z',pitch:1.05,width:.05,depth:.3,bump:.3}]}),stenaF=skin(std(0x8a939c,.6,.2),{dirt:.08,streak:.06,ribs:[{axis:'z',pitch:1.1,width:.04,depth:.4,bump:.3},{axis:'x',pitch:1.1,width:.04,depth:.4,bump:.3}]}),vrataF=skin(std(0x46546a,.55,.25),{dirt:.08,streak:.08,ribs:[{axis:'z',pitch:2.2,width:.05,depth:.5,bump:.3}]}),pila=skin(std(0xb3b8ba,.5,.4),{dirt:.12,ribs:[{axis:'z',pitch:.6,width:.07,depth:.3,bump:.5}]})
const svetla=skin(std(0xb9b7ae,.75),{dirt:.07,streak:.05,ribs:[{axis:'y',pitch:.6,width:.03,depth:.35,bump:.2}]}),antracit=std(0x2e3236,.6,.2),modrosed=skin(std(0x97a3b0,.6,.15),{dirt:.06,ribs:[{axis:'y',pitch:.9,width:.03,depth:.4,bump:.2}]}),tmavaS=skin(std(0x63676b,.9),{dirt:.18})
const vrataS=skin(std(0xc2c6c8,.8),{dirt:.06,ribs:[{axis:'y',pitch:.9,width:.05,depth:.35,bump:.4}]})
// tvar s průřezem pts = [napříč, výška], vytažený podél osy od b0 do b1
const prof=(c,m,pts,b0,b1,osa,stin=true)=>{const g=new T.ExtrudeGeometry(new T.Shape(pts.map(([a,y])=>new T.Vector2(osa==='x'?-a:a,y))),{depth:b1-b0,bevelEnabled:false});if(osa==='x'){g.rotateY(Math.PI/2);g.translate(b0,0,0)}else g.translate(0,0,b0);c.k.add(m,g);if(stin)c.St.add(m,g)}
const dum=(c,m,o,h,strop=folie,at=.3)=>{c.hranol(m,o,-1.2,h,{strop});if(at)c.atika(M.alu,o,h-.04,h+at,.28)}
const text=(c,t,a,x,w,h,barva=0xffffff,sviti=.6,o={})=>(c.napisy||(c.napisy=[])).push([napis([[t,(o.w||1024)/2,64]],{w:1024,h:128,pismo:'700 84px Arial, Helvetica, sans-serif',...o}),V(a.x,a.y+c.B,a.z),x,w,h,barva,sviti,h<1.1])

// ---- Menzies Aviation (v mapách Cargo Terminal 1). Místní osy: x podél haly, +z k ulici Laglerové, −z k letištní ploše.
function menzies(c){const H=13.9,hala=ctverec(25.2,170,.2,60.4),sv=i=>37.25+24.12*i
 dum(c,bila,hala,H);for(let i=0;i<6;i++){c.k.cyl(svetlik,sv(i),H-1.5,30,2.6,2.6,51,14,0,Math.PI/2);for(let j=0;j<=12;j++)c.J.box(M.alu,sv(i),H+.62,5+j*4.17,4.5,.1,.12);for(const z of[2.9,57.4])c.k.cyl(M.hvac,sv(i),H+1.15,z,1.75,1.75,2.6,6,0,Math.PI/2)}
 // přístřešek k ploše s prosvětlovacími pásy a pod ním vrata (jejich počet a poloha jsou odhad)
 c.kvadr(bila,26,170,-15,0,5.85,6.2);for(let i=0;i<6;i++)c.k.box(mlecny,sv(i),6.22,-7.5,4.5,.06,13.4);for(let i=0;i<=6;i++)c.k.cyl(M.galv,26.4+23.9*i,2.9,-14.5,.2,.2,6,10);for(let i=0;i<12;i++)c.J.box(M.steel,33+12.06*i,2.05,.12,4.4,4.1,.1)
 text(c,'MENZIES AVIATION',V(150,10.6,.1),mX,26,2.3,0x8d949c,0);text(c,'MENZIES AVIATION',V(86,12.45,60.5),X,22,1.9,0x8d949c,0)
 // nižší pás k ulici: nahoře fotovoltaika skloněná k ulici, dole expedice, nad ní okna a tabule nájemců
 dum(c,bila,ctverec(25.2,172.6,60.4,73.5),8.5);for(let i=0;i<=6;i++){const a=i?sv(i-1)+2.1:26,b=i<6?sv(i)-2.1:171.6;prof(c,fv,[[61.3,11.7],[73.2,8.95],[73.2,8.8],[61.3,11.55]],a,b,'x');for(let x=a+1;x<b;x+=5)c.J.box(M.galv,x,10,61.8,.08,2.9,.08)}
 for(let i=0;i<14;i++)c.sklo(V(42+i*9.2,5.3,73.56),X,7.2,1.5,4);const TAB=['MENZIES','EC-LOGISTICS','MENZIES','GEODIS','MENZIES','DB SCHENKER','MENZIES','','MENZIES','','MENZIES','','MENZIES'];TAB.forEach((t,i)=>{const x=46.5+i*9.2;c.J.box(namor,x,7.6,73.62,6,1,.1);if(t)text(c,t,V(x-2.6,7.6,73.7),X,5.2,.62,0xffffff,.5)})
 c.kvadr(modra,58,158,73.5,76.6,4.45,4.7,false);for(let i=0;i<19;i++){c.J.box(M.steel,47+i*6.1,1.75,73.6,3,3.5,.12);c.J.box(tma,47+i*6.1,.25,73.75,3.4,.5,.3)}
 for(const[x,w]of[[30.8,10.6],[164.6,8.4]]){c.k.box(modra,x,10.1,73.62,w,3,.16);text(c,'MENZIES',V(x-w*.42,10.35,73.74),X,w*.84,1.5,0xffffff,.8);text(c,'AVIATION',V(x-w*.2,9.2,73.74),X,w*.4,.5,0xffffff,.8)}
 // východní přístavek s tabulí na střeše
 dum(c,bila,ctverec(161,172.6,73.5,88),8.9);c.J.box(M.steel,166.8,2,88.06,4,4,.1);c.k.box(namor,166.8,10.4,87.4,7.4,2.2,.16);text(c,'MENZIES',V(163.6,10.4,87.52),X,6.4,1.3,0xffffff,.8)
 // kanceláře na západě: modrá skleněná stěna, na jihu vyšší věž s tabulí
 c.hranol(tma,ctverec(.2,13,.2,54.6),-1.2,15.4,{strop:sterk});c.atika(M.alu,ctverec(0,13.2,0,54.8),15.36,15.7,.3);c.sklo(V(-.06,.9,.6),Z,53.6,14.2,2);c.sklo(V(12.8,.9,-.06),mX,12.4,14.2,2);c.sklo(V(13.26,5.2,54.2),mZ,53.4,9.9,2)
 dum(c,bila,ctverec(-1.3,13,54.8,74.8),19.2,sterk);for(let i=0;i<5;i++){c.sklo(V(-1.36,1.9+3.35*i,56.2),Z,17.2,1.9,0);c.sklo(V(.2,1.9+3.35*i,74.86),X,11.4,1.9,0)}c.k.box(namor,5.8,20.7,74,9,2.4,.2);text(c,'MENZIES',V(2.2,20.7,74.14),X,7.2,1.4,0xffffff,.8)
 dum(c,bila,ctverec(13,25.2,1,53),4.7,sterk);for(let i=0;i<13;i++)for(const x of[16.6,21.6])c.J.box(mlecny,x,4.95,4.5+i*3.75,1.5,.4,1.5);dum(c,bila,ctverec(13,25.2,54.8,72),8.3,sterk);c.kvadr(bila,6.5,12.7,74.8,84.1,2.9,3.3);for(const x of[6.8,12.4])c.k.cyl(M.galv,x,1.45,83.8,.1,.1,2.9,8)
 for(const[x,z,h]of[[60,20,1.6],[84,44,1.2],[120,16,1.4],[150,40,1.6]])c.k.box(M.hvac,x,H+h/2,z,2.6,h,2)}

// ---- menší sousedé: tvar a střechy z ortofota a výškového modelu, stěny neznáme (světlý plášť je odhad)
function sousedMenzies(c){const P=[[-122.7,44.7],[-93.9,44.7],[-93.8,30.4],[-50.9,30.4],[-49.8,80.9],[-122.7,80.9]],J=ctverec(-75,-50.6,44,64);dum(c,bila,P,10);c.hranol(bila,J,9.9,13,{strop:folie});c.atika(M.alu,J,12.96,13.3,.28)
 for(const[a,b,p,q,h=10]of[[-120,-116,52,72],[-114,-109,47,77],[-108,-103,47,77],[-100,-95,48,68],[-91,-85,39,52],[-83,-76,39,48],[-84,-73,31.5,35],[-70,-59,31.5,35],[-68,-61,46,56,13],[-59,-52.5,46,56,13],[-68,-61,57,63,13],[-59,-53,57,63,13],[-90,-70,76,80],[-68,-55,76,80],[-70,-58,67,73],[-81,-76,67,72]])c.k.box(fv,(a+b)/2,h+.28,(p+q)/2,b-a,.12,q-p)
 for(const[x,z]of[[-58,38],[-56,41],[-88,58],[-88,64]])c.k.box(M.hvac,x,10.7,z,3.4,1.2,1.6)}
function sousedeSkyportu(c,B){c.na(B(-62,65));const A=ctverec(-87,-38.5,50,80.3),J=ctverec(-80.5,-62,56.5,75);dum(c,bila,A,4.3,folie,0);c.hranol(modra,ctverec(-87.06,-38.44,49.94,80.36),3.7,4.5,{strop:null,stin:false});c.hranol(bila,J,4.2,8,{strop:folie});c.hranol(modra,ctverec(-80.56,-61.94,56.44,75.06),7.4,8.2,{strop:null,stin:false})
 for(const[x,z]of[[-76,59],[-66,59],[-76,70],[-66,70]])c.k.box(M.hvac,x,8.45,z,3.2,.9,1)
 c.na(B(-17,56));dum(c,svetla,ctverec(-27.5,-7,50,62.5),4.3,tmavaS);c.k.box(M.white,-24,4.9,54.5,4.4,1.2,4.6)
 c.na(B(-16.5,11));prof(c,vlna,[[5,-1],[5,3],[11,3.5],[17.1,3],[17.1,-1]],-20.3,-12.7,'x')}

// ---- Skyport: západní blok, vysoký regálový sklad u plochy, hlavní hala s devíti světlíky a kanceláře se třemi schodišťovými věžemi k ulici
function skyport(c){const za=ctverec(.2,31.5,-.2,60.7);dum(c,bila,za,8.4);for(const x of[9.6,22.1])for(const z of[8,13.8,32,37.8])c.k.cyl(mlecny,x,7.45,z,2.1,2.1,7.2,12,0,0,Math.PI/2)
 c.kvadr(bila,0,151.4,-5.5,0,6.5,6.8);for(let i=0;i<=10;i++)c.k.cyl(M.galv,.6+15.02*i,3.2,-5.1,.18,.18,6.6,10);for(let i=0;i<14;i++)c.J.box(M.steel,8+10.4*i,2.1,.1,4.2,4.2,.1)
 // regálový sklad: k ploše tmavomodrý pás s uvítáním, k hale šedý vlnitý plech
 const sklad=ctverec(31.5,133.5,0,21);c.hranol(vlna,sklad,-1.2,17.9,{strop:folie});c.atika(M.alu,sklad,17.86,18.2,.3);for(let i=0;i<8;i++)c.k.cyl(mlecny,40+12*i,16.5,11,2.6,2.6,8,12,0,Math.PI/2)
 c.k.box(namor,82.5,14.4,-.06,99,4.8,.14);text(c,'Welcome to the Czech Republic',V(114,14.4,-.16),mX,63,2.6,0xffffff,.8,{w:2048,pismo:'600 100px Arial, Helvetica, sans-serif'})
 for(const y of[18.3,20.2])c.J.box(M.galv,45.5,y,.6,19,.1,.1);for(let i=0;i<=8;i++){c.J.box(M.galv,36+i*2.375,19.25,.6,.08,2,.08);if(i<8)c.J.bar(M.galv,V(36+i*2.375,18.3,.6),V(38.375+i*2.375,20.2,.6),.06)}
 dum(c,bila,ctverec(133.5,151.4,0,21),8.4);for(const x of[136.8,143.2])c.k.cyl(mlecny,x,7.2,11.5,2.3,2.3,7,12,0,Math.PI/2)
 // hlavní hala s mírným sedlem a klenutými světlíky
 prof(c,bila,[[21,-1.2],[21,9.4],[45,10.3],[67.2,9.4],[67.2,-1.2]],31.5,194,'x');prof(c,folie,[[20.8,9.42],[45,10.34],[67.4,9.42],[67.4,9.3],[45,10.22],[20.8,9.3]],31.3,194.2,'x',false)
 for(const x of[40,58,76,94,112.5,130.5,148.5,167,185]){c.k.cyl(svetlik,x,8.35,43,2.5,2.5,31,12,0,Math.PI/2);for(let j=0;j<=10;j++)c.J.box(M.alu,x,10.42,28+j*3,3.9,.08,.1)}
 dum(c,bila,ctverec(151.4,194,14,21.6),7.3)
 // kanceláře k ulici (rozvržení oken je odhad), tři modře zasklená schodiště, přístřešek expedice
 for(const[a,b,h]of[[31.5,60,16.2],[60,98,12.7],[98,128,16.2],[128,194.2,12.7]]){dum(c,bila,ctverec(a,b,67.2,80.4),h);for(let j=0;j<(h>14?3:2);j++)for(let x=a+1.2;x<b-5;x+=6.4)if(![55.4,109.3,163.6].some(t=>x>t-6.4&&x<t+6.8))c.sklo(V(x,6.4+3.4*j,80.46),X,5.2,1.7,0)}
 for(const t of[55.4,109.3,163.6]){c.hranol(modra,ctverec(t,t+6.7,80.4,84.5),-1.2,16.5,{strop:folie});c.sklo(V(t+.3,.6,84.56),X,6.1,15.4,5);c.sklo(V(t-.06,5.8,80.8),Z,3.4,10.2,5);c.sklo(V(t+6.76,5.8,84.2),mZ,3.4,10.2,5)}
 for(const[a,b]of[[31.5,55.4],[62.1,109.3],[116,163.6],[170.4,194.2]]){c.kvadr(bila,a,b,80.4,86,5.2,5.45);for(let x=a+3;x<b-2;x+=5.4)c.J.box(M.steel,x,1.8,80.5,3,3.4,.12)}
 for(const[x,z]of[[134,72],[139,72]])c.k.box(M.hvac,x,13.4,z,4,1.3,2.6)}

// ---- tři domy za prahem dráhy 24, v záběru z valu u Kněževsi při dosednutí. V osách Skyportu. K čemu slouží, nevíme.
function zaPrahem(c){const ven=(o,d)=>ctverec(o[0][0]-d,o[1][0]+d,o[0][1]-d,o[2][1]+d)
 // hala z roku 2018: světlé stěny, antracitová atika a sokl, tmavá vrata (panorama Mapy.com z 30. 4. 2023, viděné dvě stěny; zbylé dvě jsou odhad)
 const A=ctverec(290,326,-56,-16);c.hranol(svetla,A,-1.2,8.2,{strop:folie});c.hranol(antracit,ven(A,.07),6.75,8.45,{strop:null,stin:false});c.hranol(antracit,ven(A,.05),-1.2,.55,{strop:null,stin:false})
 for(const x of[296.5,307.5,318.5])for(const z of[-38.6,-34.2])c.k.box(mlecny,x,8.4,z,6.4,.4,1.3);c.k.box(antracit,326.1,2.7,-30,.1,5.4,9);c.k.box(antracit,326.1,2.3,-47.5,.1,4.6,5);c.k.box(antracit,320,2.2,-15.9,4.2,4.4,.1);c.k.box(antracit,309,1.05,-15.9,1.1,2.1,.1)
 // třípatrový dům s vyšším jádrem: modrošedý plášť podle téhož panoramatu, okna jsou odhad
 const B=ctverec(191,236,-31.5,-18);c.hranol(modrosed,B,-1.2,9,{strop:tmavaS});c.atika(M.white,B,8.96,9.3,.5);c.hranol(modrosed,ctverec(206,222,-31,-26.5),8.9,13,{strop:tmavaS});c.hranol(modrosed,ctverec(211,217,-26.5,-19.5),8.9,13,{strop:tmavaS})
 for(let j=0;j<3;j++){for(let i=0;i<6;i++){c.sklo(V(193+i*7.1,1.2+2.8*j,-17.94),X,5.2,1.5,0);c.sklo(V(234-i*7.1,1.2+2.8*j,-31.56),mX,5.2,1.5,0)}}
 // nízká sedlová hala na okraji plochy: tvar ze snímku a výškového modelu, stěny neznáme
 prof(c,svetla,[[-106,-1.2],[-106,7.4],[-94,8.3],[-82,7.4],[-82,-1.2]],328,362,'x');prof(c,folie,[[-106.3,7.42],[-94,8.38],[-81.7,7.42],[-81.7,7.3],[-94,8.26],[-106.3,7.3]],327.7,362.3,'x',false)}

// ---- Hangár F (Czech Airlines Technics): hala s pultovou střechou stoupající k vratům na východě, na západě pilové světlíky, kanceláře a věž. V osách scény.
function hangarF(c){const w0=-681,w1=-468.6,R=u=>u<930?10.4+(u-917)*4.2/13:u<950?14.6+(u-930)*3.1/20:17.7+(u-950)*1.3/25
 prof(c,stenaF,[[917,-1.2],[917,10.4],[930,14.6],[950,17.7],[975,19],[975,-1.2]],w0,w1,'z');prof(c,krytinaF,[[916.6,10.58],[930,14.78],[950,17.88],[975.4,19.18],[975.4,19],[950,17.7],[930,14.6],[916.6,10.4]],w0-.3,w1+.3,'z',false)
 // vrata: šest polí s průsvitným pásem; barvu a dělení známe jen z 3D pohledu
 c.k.box(vrataF,975.1,7.6,(w0+w1)/2,.3,15.2,w1-w0-2);for(let i=0;i<6;i++){const w=w1-1.6-i*35.1;c.sklo(V(975.28,6.2,w),mZ,33.8,3.6,3);c.J.box(tma,975.3,7.6,w-34.45,.12,15.2,.5)}c.k.box(namor,975.2,16.9,(w0+w1)/2,.34,3.6,w1-w0)
 for(let i=0;i<18;i++){const w=-672+12*i;for(const[u,l]of[[942,8],[953.4,8]])c.k.box(svetlik,u,R(u)+.32,w,l,.5,3.3,0,0,Math.atan(u<950?.155:.052));
  // stožáry se závěsy nad úžlabím: výška je odhad podle stínů na snímku
  const s=w-6.6;if(s>w0){c.k.cyl(M.white,917.6,15.6,s,.22,.22,10.8,8);c.k.bar(M.white,V(917.6,20.9,s),V(946,R(946)+.1,s),.12);c.k.bar(M.white,V(917.6,20.9,s),V(931,R(931)+.1,s),.1);c.k.bar(M.white,V(917.6,20.9,s),V(899.5,13.6,s),.12)}}
 // pilové světlíky: strmá prosklená strana k západu
 c.kvadr(stenaF,880,917,-660,-470,-1.2,10.5);for(let i=0;i<4;i++){const u=881+9*i+(i>2?.4:0);prof(c,pila,[[u,10.4],[u,13.7],[u+8.8,11.3],[u+8.8,10.4]],-660,-470,'z');c.k.box(svetlik,u-.04,12.5,-565,.1,1.9,188)}
 dum(c,stenaF,ctverec(866,917,-682,-660),10,krytinaF);c.k.box(modra,879.9,10.1,-565,.3,.9,190);c.k.box(modra,916.6,10.5,-565,.3,.6,190)
 // kanceláře podél západní strany a věž
 dum(c,bila,ctverec(868,880,-660,-468.6),9.5,sterk);for(let j=0;j<3;j++)for(let i=0;i<23;i++)if(i<1||i>2)c.sklo(V(867.94,1.3+2.95*j,-659+i*8.2),Z,7,1.6,0);c.k.box(modra,867.9,9.3,-564,.12,.5,191)
 for(const[w,h]of[[-578,2.8],[-506,2.8]])c.k.box(M.hvac,874,9.5+h/2,w,5,h,6);dum(c,bila,ctverec(861,875,-657,-635),25.8,sterk);c.sklo(V(860.94,1.2,-654),Z,6,23.6,5);for(let j=0;j<7;j++){c.sklo(V(860.94,2+3.3*j,-646),Z,9.6,1.8,0);c.sklo(V(875.06,11+3.3*Math.min(j,4),-636.4),mZ,9,1.8,0)}c.k.box(modra,868,25.3,-646,14.3,1,22.3)
 c.kvadr(bila,934.5,971,-469.8,-462.6,-1,5.4)}

// ---- lakovna CSAT (postavená 2018 jako Hangár S): bílé panely s modrými lištami, vrata s výřezem pro ocasní plochy na západním štítu
function lakovna(c){const u0=1043.5,u1=1094.5,w0=-559,w1=-516.5,hr=-537.75,E=13.6,Hh=19.2
 prof(c,bila,[[w0,-1.2],[w0,E],[hr,Hh],[w1,E],[w1,-1.2]],u0,u1,'x');prof(c,folie,[[w0-.3,E+.05],[hr,Hh+.18],[w1+.3,E+.05],[w1+.3,E-.1],[hr,Hh+.03],[w0-.3,E-.1]],u0-.3,u1+.3,'x',false)
 for(const u of[u0-.06,u1+.06]){for(const[a,b]of[[w0,E],[w1,E]]){c.k.bar(modra,V(u,b,a),V(u,Hh+.1,hr),.22,.3);c.k.box(modra,u,E/2,a,.24,E,.3)}if(u<u0)for(const w of[-551.6,-544.4,-531.1,-523.9]){const t=Hh-(Hh-E)*Math.abs(w-hr)/(hr-w0);c.J.box(modra,u,(8.4+t)/2,w,.1,t-8.4,.16)}}
 // vrata 39 × 8,3 m, uprostřed výřez do 14,2 m
 c.k.box(vrataS,u0-.05,4.15,hr,.12,8.3,39);c.k.box(vrataS,u0-.05,11.25,hr,.12,5.9,7.2);for(const[w,y0,y1]of[[hr-19.5,0,8.3],[hr+19.5,0,8.3],[hr-3.6,8.3,14.2],[hr+3.6,8.3,14.2]])c.J.box(modra,u0-.1,(y0+y1)/2,w,.12,y1-y0,.22);for(const[a,b]of[[hr-19.5,hr-3.6],[hr+3.6,hr+19.5]])c.J.box(modra,u0-.1,8.3,(a+b)/2,.12,.22,b-a);c.J.box(modra,u0-.1,14.2,hr,.12,.22,7.4)
 for(const w of[-548.6,-526.9])c.k.box(tma,u0-.08,11.6,w,.1,1,1);c.k.box(M.hvac,1099,1.8,-540,8,3.6,9.6)}

// výškový model bere za stromy i návěsy na dvoře Skyportu a vozíky pod přístřeškem Menzies
export const bezStromu=(u,w)=>[[379.5,-909.1,0,175,-20,0],[514.5,-1152.7,30,200,85,118]].some(([u0,w0,a,b,c,d])=>{const x=(u-u0)*Math.cos(UHEL)-(w-w0)*Math.sin(UHEL),z=(u-u0)*Math.sin(UHEL)+(w-w0)*Math.cos(UHEL);return x>a&&x<b&&z>c&&z<d})
function sestav(scene,c,[u,w],rot,stred,jm){const g=new T.Group();g.position.set(u,0,w);g.rotation.y=rot;c.k.build(g,{cast:false});stinidlo(c.St,g);zblizka(c.J,g,stred,420);if(c.S.p.length)g.add(c.S.mesh(SKLA))
 const lod=new T.LOD(),male=new T.Group();lod.position.set(...stred);male.position.set(-stred[0],-stred[1],-stred[2]);lod.addLevel(male,0);lod.addLevel(new T.Object3D(),420);g.add(lod) // tabulky nájemců se kreslí jen zblízka
 for(const[t,a,x,w2,h,barva,sviti,mala]of c.napisy||[]){const m=new T.MeshStandardMaterial({map:t,color:barva,transparent:true,roughness:.6,emissiveMap:t,emissive:new T.Color(.8,.88,1),polygonOffset:true,polygonOffsetFactor:-2});m.onBeforeCompile=s=>{s.uniforms.night=G.night;s.uniforms.sv={value:sviti};s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float night,sv;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=night*sv;')};m.customProgramCacheKey=()=>'napisSever'
  const o=new T.Mesh(new T.PlaneGeometry(w2,h),m),n=V().crossVectors(x,Y);o.position.copy(a).addScaledVector(x,w2/2);o.rotation.y=Math.atan2(n.x,n.z);o.renderOrder=2;(mala?male:g).add(o)}
 g.name=jm;scene.add(g)}
export function buildSever(scene){
 const mista=(u0,w0,x,z)=>[u0+x*Math.cos(UHEL)+z*Math.sin(UHEL),w0-x*Math.sin(UHEL)+z*Math.cos(UHEL)]
 const m=new Dil().na(teren(...mista(379.5,-909.1,98,30)));menzies(m);m.na(teren(...mista(379.5,-909.1,-85,58)));sousedMenzies(m);sestav(scene,m,[379.5,-909.1],UHEL,[90,8,35],'menzies')
 const s=new Dil().na(teren(...mista(514.5,-1152.7,100,40)));skyport(s);s.na(teren(...mista(514.5,-1152.7,300,-45)));zaPrahem(s);sousedeSkyportu(s,(x,z)=>teren(...mista(514.5,-1152.7,x,z)));sestav(scene,s,[514.5,-1152.7],UHEL,[100,8,40],'skyport')
 const h=new Dil().na(teren(925,-575));hangarF(h);h.na(teren(1069,-538));lakovna(h);sestav(scene,h,[0,0],0,[960,10,-560],'hangary')
}
