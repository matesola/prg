import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {SCHODY,VOZIK,PLOSINA,delkaSchodu} from './obrat.js'
// Pozemní technika května 1968 podle fotografie F1 (Míla Daniel, CC BY-SA 4.0). Tvar a barvy jsou odečtené z ní, modely jsou vlastní.
// Rozměry jsou ODHAD z poměru k trupu a k lidem na snímku. Co snímek neukazuje (spodky, rub, značky strojů), je zjednodušené nebo chybí.
const C={zluta:'#e6c85f',zlutaS:'#f0dfa4',okr:'#d3ab60',okrS:'#dfbd7c',krem:'#e9e2cf',oliva:'#b5973f',olivaS:'#c4a850',sede:'#c9c7bb',tmava:'#22221f',guma:'#1b1a19',kolo:'#8f2f22',cer:'#b23a2a',bila:'#ece8dc',drevo:'#8d7a52'}
const MAT=new T.MeshStandardMaterial({vertexColors:true,roughness:.72,metalness:.04,envMapIntensity:.8,side:T.DoubleSide}),SKLO=new T.MeshStandardMaterial({color:'#26323a',roughness:.15,metalness:.1})
const c3=new T.Color(),M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler()
const barvi=(g,b)=>{g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');c3.set(b);const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([c3.r,c3.g,c3.b],i*3);g.setAttribute('color',new T.BufferAttribute(a,3));return g}
// kvádr: střed x,y,z, rozměry, barva, natočení. Osa z vede dopředu (u schodů k letadlu), x doleva.
const box=(x,y,z,w,h,d,b,rx=0,ry=0,rz=0)=>barvi(new T.BoxGeometry(w,h,d),b).applyMatrix4(M.compose(new T.Vector3(x,y,z),Q.setFromEuler(E.set(rx,ry,rz)),new T.Vector3(1,1,1)))
const tyc=(a,b,r,ba,n=6)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),l=Math.max(d.length(),1e-4);return barvi(new T.CylinderGeometry(r,r,l,n,1),ba).applyMatrix4(M.compose(A.add(B).multiplyScalar(.5),Q.setFromUnitVectors(new T.Vector3(0,1,0),d.divideScalar(l)),new T.Vector3(1,1,1)))}
const deska=(body,x,t,b)=>{const s=new T.Shape(body.map(([z,y])=>new T.Vector2(z,y))),g=new T.ExtrudeGeometry(s,{depth:t,bevelEnabled:false});return barvi(g,b).applyMatrix4(new T.Matrix4().makeBasis(new T.Vector3(0,0,1),new T.Vector3(0,1,0),new T.Vector3(1,0,0)).setPosition(x-t/2,0,0))}
const sl=(l,mat=MAT)=>{const m=new T.Mesh(mergeGeometries(l,false),mat);m.castShadow=m.receiveShadow=true;return m}
// pneumatika se středem; točí se kolem osy x
const koloG=(r,w,stred)=>{const g=[barvi(new T.CylinderGeometry(r,r,w,20,1),C.guma),barvi(new T.CylinderGeometry(r*.56,r*.56,w+.02,14,1),stred),barvi(new T.CylinderGeometry(r*.2,r*.2,w+.05,8,1),C.tmava)];for(let i=0;i<4;i++)g.push(box(Math.cos(i*Math.PI/2)*r*.38,w/2+.012,Math.sin(i*Math.PI/2)*r*.38,r*.12,.02,r*.12,C.tmava));const m=mergeGeometries(g,false);m.rotateZ(Math.PI/2);return m}
const kolo=(g,r,w,x,z,stred=C.tmava)=>{const m=new T.Mesh(koloG(r,w,stred),MAT);m.castShadow=true;m.position.set(x,r,z);g.add(m);(g.userData.kola||(g.userData.kola=[])).push([m,r]);return m}
// šikmé červenobílé pruhy na nárazníku
function pruhy(l,x,y,z,w,h,d,osa='x'){const n=4;l.push(box(x,y,z,w,h,d,C.bila));for(let i=0;i<n;i++){const o=(i+.5)/n-.5;l.push(osa==='x'?box(x+o*w,y,z,w/n*.5,h*1.01,d*1.06,C.cer,0,0,.0):box(x,y,z+o*d,w*1.06,h*1.01,d/n*.5,C.cer))}}
// cedule ČSA: bílé pole, tmavě červené písmo jako na skříni a na podestách
let CSA;const cedule=(w,h)=>{if(!CSA){const k=document.createElement('canvas');k.width=256;k.height=128;const q=k.getContext('2d');q.fillStyle='#ece8dc';q.fillRect(0,0,256,128);q.strokeStyle='#5d2a22';q.lineWidth=6;q.strokeRect(5,5,246,118);q.fillStyle='#6e2a22';q.font='italic 800 84px Overpass,Arial,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText('ČSA',128,70);const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;CSA=new T.MeshStandardMaterial({map:t,roughness:.7})}return new T.Mesh(new T.PlaneGeometry(w,h),CSA)}
// ---- schody. Počátek je práh dveří promítnutý na zem, letadlo leží ve směru +z, rameno klesá do −z.
export function schody(druh,h){const s=SCHODY[druh],g=new T.Group(),l=[],w=s.sirka,L=delkaSchodu(druh,h),tg=Math.tan(s.sklon),p=s.podesta,nizke=druh==='nizke',bok=druh==='siroke'?C.krem:nizke?C.okrS:C.zlutaS,hb=.62
 // stupně a podesta
 l.push(box(0,h-.04,-p/2,w,.08,p,C.sede));const n=Math.round(h/.19);for(let i=1;i<n;i++){const y=h-h*i/n,z=-p-(h-y)/tg;l.push(box(0,y-.02,z+.02,w-.06,.045,.27,C.tmava))}
 // plné bočnice: venku barva, uvnitř krémová, nahoře oblejší konec
 for(const e of[-1,1]){const x=e*(w/2+.05),T_=nizke?.62:.5,B=[[-p*.1,h-.34],[-p*.1,h+.22],[-p-.05,h+.24],[-L-.02,.34],[-L+.28,.10],[-p-.1-(.02),h-T_-.1]];l.push(deska(B,x+e*.03,.05,bok),deska(B,x-e*.03,.03,C.krem));
  // horní hrana a madlo
  l.push(tyc([x,h+.25,-p-.03],[x,.37,-L],.045,C.krem));const r=.018,ma=.92;l.push(tyc([x,h+ma,-.05],[x,h+ma,-p],r,C.sede),tyc([x,h+ma,-p],[x,.34+ma*.86,-L+.1],r,C.sede));for(let i=0;i<5;i++){const k=i/4,z=-p-(L-p-.12)*k,y=h-(h-.34)*k;l.push(tyc([x,y+.1,z],[x,y+ma-(ma*.14)*k,z],r,C.sede))}for(const z of[-.06,-p*.55])l.push(tyc([x,h,z],[x,h+ma,z],r,C.sede))}
 // svislý štítek na podestě (na snímku nese ČSA)
 {const k=cedule(.62,.30);k.position.set(-w/2-.09,h+.52,-.45);k.rotation.y=-Math.PI/2;g.add(k)}
 // základna: nízká skříň s koly, v patě nárazníky s pruhy
 const z0=-L+.12,z1=Math.min(-.35,z0+s.zakladna),zb=(z0+z1)/2,wb=w+.72;for(const e of[-1,1])l.push(box(e*(w/2+.24),.16+hb/2,zb,.36,hb,z1-z0,nizke?C.okr:C.zluta),box(e*(w/2+.24),.16+hb+.012,zb,.38,.03,z1-z0+.02,C.krem));l.push(box(0,.16+hb/2,z1-.2,wb-.1,hb,.4,nizke?C.okr:C.zluta),box(0,.24,zb,w,.1,z1-z0,C.tmava))
 for(const e of[-1,1])pruhy(l,e*(w/2+.24),.30,z0-.05,.38,.28,.10)
 // podpěra ramene
 for(const e of[-1,1])l.push(tyc([e*(w/2-.02),h-.12,-p*.7],[e*(w/2+.2),.16+hb,z1-.15],.045,C.zluta),tyc([e*(w/2-.02),h*.55,-p-h*.45/tg],[e*(w/2+.2),.16+hb,z1-.15],.035,C.zluta))
 g.add(sl(l));for(const e of[-1,1])for(const z of[z0+.55,z1-.45])kolo(g,.24,.16,e*(w/2+.24),z);g.userData.druh=druh;return g}
// ---- nízký vozík na zavazadla: žlutozelený rám, čela, červené středy kol
export const KUFRY=['#3b2a22','#5a3324','#20262c','#31414a','#4b4f4a','#6b3a2a','#27333c','#7a5b3a','#1f1f22','#5d6a63']
export function vozik(vysoky=true){const g=new T.Group(),l=[],{L,W,lozna:y}=VOZIK;l.push(box(0,y-.06,0,W,.12,L,C.olivaS),box(0,y-.17,0,W*.55,.10,L*.86,C.tmava));for(const e of[-1,1])l.push(box(e*(W/2+.01),y-.06,0,.04,.14,L+.02,C.zluta));for(const e of[-1,1]){const h=vysoky?.78:.5,z=e*(L/2-.03);l.push(box(0,y+h/2,z,W,h*.16,.04,C.olivaS),box(0,y+h*.9,z,W,.07,.05,C.olivaS));for(const q of[-1,0,1])l.push(box(q*(W/2-.03),y+h/2,z,.05,h,.045,C.olivaS))}
 g.add(sl(l));const r=.27;for(const e of[-1,1]){kolo(g,r,.15,e*(W/2-.10),-VOZIK.rozvor/2,C.kolo);kolo(g,r,.15,e*(W/2-.10),VOZIK.rozvor/2,C.kolo)}
 // oj s okem, otáčí se v čepu přední nápravy
 const o=new T.Group();o.position.set(0,.40,VOZIK.rozvor/2);const k=VOZIK.oj;o.add(sl([tyc([-.22,0,.1],[0,0,k*.55],.025,C.tmava),tyc([.22,0,.1],[0,0,k*.55],.025,C.tmava),tyc([0,0,k*.5],[0,-.02,k],.025,C.tmava)]));g.add(o);g.userData.oj=o;return g}
// ---- plošinový vozík se stojícím řidičem: nízká deska, žlutý sloupek vzadu
export function plosina(){const g=new T.Group(),l=[],{L,W,lozna:y}=PLOSINA,zs=-L/2+.62;l.push(box(0,y-.05,.25,W,.11,L-.5,C.zluta),box(0,y-.17,.1,W*.8,.16,L*.72,C.tmava),box(0,y*.55-.04,-L/2+.22,W*.86,.07,.5,C.tmava));l.push(box(0,y+.52,zs,W*.62,1.04,.26,C.zluta),box(0,y+1.05,zs,W*.66,.05,.30,C.krem),box(0,y+.5,zs-.14,W*.40,.5,.03,C.oliva));l.push(tyc([.16,y+1.02,zs-.1],[.16,y+1.18,zs-.24],.02,C.tmava),tyc([-.2,y+1.0,zs-.16],[.2,y+1.0,zs-.16],.02,C.tmava));pruhy(l,0,y-.06,L/2+.02,W,.15,.05);g.add(sl(l));for(const e of[-1,1]){kolo(g,.21,.14,e*(W/2-.09),-PLOSINA.rozvor/2,C.kolo);kolo(g,.21,.14,e*(W/2-.09),PLOSINA.rozvor/2,C.kolo)}return g}
// ---- pojízdná skříň s ČSA (u přídě Tupolevu i před Caravelle). K čemu sloužila, ze snímku jisté není, proto bez hadic a kabelů.
export function skrin(L=4.2){const g=new T.Group(),l=[],W=1.75,y=.98,h=1.18;l.push(box(0,y+h/2,-.05,W,h,L-.25,C.oliva),box(0,y+h+.03,-.05,W+.06,.07,L-.18,C.olivaS),box(0,y-.17,0,W+.04,.34,L,C.sede),box(0,y-.18,-L*.22,W+.06,.30,L*.5,'#a7aa9e'));l.push(box(0,y+h/2,L/2-.16,W-.12,h-.10,.06,C.krem),box(-.45,y+h*.72,L/2-.12,.34,.24,.04,C.tmava));l.push(barvi(new T.SphereGeometry(.13,12,8),'#c98a3a').translate(0,y+h+.14,L*.28));l.push(box(0,.60,0,.5,.14,L*.92,C.tmava));for(const e of[-1,1])pruhy(l,e*W*.36,.62,L/2+.10,W*.34,.30,.07)
 g.add(sl(l));for(const e of[-1,1])for(const z of[-L*.28,L*.30])kolo(g,.33,.2,e*(W/2-.14),z);for(const e of[-1,1]){const k=cedule(.86,.43);k.position.set(e*(W/2+.012),y+h*.66,L*.12);k.rotation.y=e*Math.PI/2;g.add(k)}return g}
// ---- žlutý stroj u podvozku: na snímku je vidět stožár s červenobílými pruhy a dva silné sloupky, tedy vysokozdvižný vozík. Značka neznámá.
export function zdvih(){const g=new T.Group(),l=[];l.push(box(0,.62,-.15,1.0,.5,1.5,C.zluta),box(0,.86,-.78,1.04,.72,.5,C.zluta),box(0,.95,-.2,.6,.14,.5,C.tmava),box(0,1.15,-.48,.6,.4,.1,C.tmava));for(const e of[-1,1]){for(let i=0;i<9;i++)l.push(box(e*.33,.2+i*.25,.78,.11,.25,.13,i%2?C.cer:C.bila));l.push(box(e*.24,.12,1.35,.12,.05,1.1,C.tmava))}for(const y of[.5,1.3,2.35])l.push(box(0,y,.78,.6,.09,.08,C.tmava));l.push(tyc([0,.9,.28],[0,1.28,.12],.02,C.tmava),tyc([-.17,1.28,.12],[.17,1.28,.12],.02,C.tmava));g.add(sl(l));for(const e of[-1,1]){kolo(g,.33,.22,e*.44,.46);kolo(g,.26,.18,e*.40,-.72)}return g}
// ---- světlý vůz pod přídí Tupolevu, na snímku zezadu. Jen obrys, značka ani typ doložené nejsou.
export function kombi(){const g=new T.Group(),l=[],b='#d5d3c0',W=1.62;l.push(box(0,.62,0,W,.52,4.05,b),box(0,.90,1.25,W*.94,.14,1.5,b),box(0,.34,0,W*.9,.14,3.8,C.tmava));const tv=[[-1.98,.86],[-1.80,1.50],[.55,1.50],[1.05,.90]];l.push(deska(tv,0,W*.84,b));l.push(box(0,.44,-2.06,W*.96,.10,.08,'#b9b9b2'),box(0,.44,2.06,W*.96,.10,.08,'#b9b9b2'));for(const e of[-1,1])l.push(box(e*.66,.72,-2.04,.12,.20,.05,'#8a2a20'),box(e*.55,.72,2.04,.20,.20,.05,'#e8e6da'));g.add(sl(l));const s=[box(0,1.22,-1.90,W*.66,.34,.03,'#fff',-.27),box(0,1.20,.83,W*.74,.40,.03,'#fff',-.70)];for(const e of[-1,1])s.push(box(e*(W*.42+.005),1.24,-1.05,.02,.32,1.15,'#fff'),box(e*(W*.42+.005),1.24,.12,.02,.32,.85,'#fff'));const m=new T.Mesh(mergeGeometries(s,false),SKLO);g.add(m);for(const e of[-1,1]){kolo(g,.31,.16,e*(W/2-.10),-1.15);kolo(g,.31,.16,e*(W/2-.10),1.30)}return g}
// ---- kufry na stojato v jedné řadě; číslo se mezi vozíkem, rukama a letadlem nemění
export function kufr(i,barva,sledovany){const r=k=>{const x=Math.sin((i+1)*k)*43758.5;return x-Math.floor(x)},h=.40+.08*r(1.7),w=.50+.12*r(2.9),d=.16+.05*r(4.1),b=sledovany?'#a8482c':barva||KUFRY[Math.floor(r(7.7)*KUFRY.length)],l=[box(0,0,0,w,h,d,b),box(0,h/2+.03,0,.13,.03,.03,C.tmava),box(0,h*.18,0,w+.008,.03,d+.008,'#2a2420')];for(const e of[-1,1])l.push(box(e*w*.34,0,0,.03,h+.008,d+.010,'#3a2c22'));const m=sl(l);m.userData.h=h;return m}
// ---- nízká červená zábrana v popředí F1: trubkový rám s oblouky a svislými příčkami
export function zabrana(L=2.5,h=1.05){const l=[],r=.10,R=.024,b='#a5261f';const ob=[[0,.02],[0,h-r]];for(let i=0;i<=6;i++){const a=Math.PI-i/6*Math.PI/2;ob.push([r+Math.cos(a)*r,h-r+Math.sin(a)*r])}const pul=ob.map(([z,y])=>[z-L/2,y]),dr=ob.map(([z,y])=>[L/2-z,y]).reverse(),v=[...pul,...dr];for(let i=1;i<v.length;i++)if(Math.hypot(v[i][0]-v[i-1][0],v[i][1]-v[i-1][1])>.005)l.push(tyc([0,v[i-1][1],v[i-1][0]],[0,v[i][1],v[i][0]],R,b,8));l.push(tyc([0,.16,-L/2],[0,.16,L/2],R*.8,b));const n=Math.round(L/.17);for(let i=1;i<n;i++){const z=-L/2+L*i/n;l.push(tyc([0,.16,z],[0,h-.01,z],R*.5,b,5))}for(const e of[-1,1])l.push(tyc([-.28,.02,e*(L/2-.25)],[.28,.02,e*(L/2-.25)],R,b));return sl(l)}
// uvolnit po návratu do dneška
export function uklid(g){g.traverse(o=>{if(o.isMesh)o.geometry.dispose()});g.removeFromParent()}
export function uklidVse(){if(CSA){CSA.map.dispose();CSA.dispose();CSA=null}}
