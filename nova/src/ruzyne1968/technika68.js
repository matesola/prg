import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {SCHODY,VOZIK,PLOSINA} from './obrat.js'
// Pozemní technika května 1968 podle fotografie F1 (Míla Daniel, CC BY-SA 4.0). Tvar a barvy jsou odečtené z ní, modely jsou vlastní.
// Rozměry jsou ODHAD z poměru k trupu a k lidem na snímku. Co snímek neukazuje (spodky, rub, značky strojů), je zjednodušené nebo chybí.
const C={zluta:'#e6c85f',zlutaS:'#f0dfa4',okr:'#d3ab60',okrS:'#dfbd7c',krem:'#e9e2cf',oliva:'#b5973f',olivaS:'#c4a850',sede:'#c9c7bb',tmava:'#22221f',guma:'#1b1a19',kolo:'#8f2f22',cer:'#b23a2a',bila:'#ece8dc',drevo:'#8d7a52'}
export const MAT=new T.MeshStandardMaterial({vertexColors:true,roughness:.72,metalness:.04,envMapIntensity:.8,side:T.DoubleSide,shadowSide:T.BackSide}),SKLO=new T.MeshStandardMaterial({color:'#26323a',roughness:.15,metalness:.1})
const c3=new T.Color(),M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler()
export const barvi=(g,b)=>{g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');c3.set(b);const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([c3.r,c3.g,c3.b],i*3);g.setAttribute('color',new T.BufferAttribute(a,3));return g}
// kvádr: střed x,y,z, rozměry, barva, natočení. Osa z vede dopředu (u schodů k letadlu), x doleva.
export const box=(x,y,z,w,h,d,b,rx=0,ry=0,rz=0)=>barvi(new T.BoxGeometry(w,h,d),b).applyMatrix4(M.compose(new T.Vector3(x,y,z),Q.setFromEuler(E.set(rx,ry,rz)),new T.Vector3(1,1,1)))
export const tyc=(a,b,r,ba,n=6)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),l=Math.max(d.length(),1e-4);return barvi(new T.CylinderGeometry(r,r,l,n,1),ba).applyMatrix4(M.compose(A.add(B).multiplyScalar(.5),Q.setFromUnitVectors(new T.Vector3(0,1,0),d.divideScalar(l)),new T.Vector3(1,1,1)))}
const deska=(body,x,t,b)=>{const s=new T.Shape(body.map(([z,y])=>new T.Vector2(z,y))),g=new T.ExtrudeGeometry(s,{depth:t,bevelEnabled:false});return barvi(g,b).applyMatrix4(new T.Matrix4().makeBasis(new T.Vector3(0,0,1),new T.Vector3(0,1,0),new T.Vector3(1,0,0)).setPosition(x-t/2,0,0))}
// kvádr se zaoblenými hranami (r), jako plechová skříň
export const obl=(x,y,z,w,h,d,r,b)=>{const a=w/2-r,c=h/2-r,t=new T.Shape();t.moveTo(-a,-c);t.lineTo(a,-c);t.lineTo(a,c);t.lineTo(-a,c);t.closePath();const g=new T.ExtrudeGeometry(t,{depth:d-2*r,bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:3});return barvi(g.translate(0,0,-d/2+r),b).applyMatrix4(new T.Matrix4().makeTranslation(x,y,z))}
// bok vozu jako obrys [z,y] vytažený do šířky, s oblými hranami
const bokorys=(body,w,r,b)=>{const t=new T.Shape(body.map(([z,y])=>new T.Vector2(z,y))),g=new T.ExtrudeGeometry(t,{depth:w-2*r,bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:3});return barvi(g.translate(0,0,-w/2+r),b).applyMatrix4(new T.Matrix4().makeBasis(new T.Vector3(0,0,1),new T.Vector3(0,1,0),new T.Vector3(-1,0,0)))}
const sl=(l,mat=MAT)=>{const m=new T.Mesh(mergeGeometries(l,false),mat);m.castShadow=m.receiveShadow=true;return m}
// pneumatika se středem; točí se kolem osy x
const koloG=(r,w,stred)=>{const g=[barvi(new T.CylinderGeometry(r,r,w,20,1),C.guma),barvi(new T.CylinderGeometry(r*.56,r*.56,w+.02,14,1),stred),barvi(new T.CylinderGeometry(r*.2,r*.2,w+.05,8,1),C.tmava)];for(let i=0;i<4;i++)g.push(box(Math.cos(i*Math.PI/2)*r*.38,w/2+.012,Math.sin(i*Math.PI/2)*r*.38,r*.12,.02,r*.12,C.tmava));const m=mergeGeometries(g,false);m.rotateZ(Math.PI/2);return m}
const kolo=(g,r,w,x,z,stred=C.tmava)=>{const m=new T.Mesh(koloG(r,w,stred),MAT);m.castShadow=true;m.position.set(x,r,z);m.userData.w=w;m.userData.c=stred;g.add(m);(g.userData.kola||(g.userData.kola=[])).push([m,r]);return m}
// šikmé červenobílé pruhy na nárazníku
function pruhy(l,x,y,z,w,h,d,osa='x'){const n=4;l.push(box(x,y,z,w,h,d,C.bila));for(let i=0;i<n;i++){const o=(i+.5)/n-.5;l.push(osa==='x'?box(x+o*w,y,z,w/n*.5,h*1.01,d*1.06,C.cer,0,0,.0):box(x,y,z+o*d,w*1.06,h*1.01,d/n*.5,C.cer))}}
// cedule ČSA: bílé pole, tmavě červené písmo jako na skříni a na podestách
let CSA;const cedule=(w,h)=>{if(!CSA){const k=document.createElement('canvas');k.width=256;k.height=128;const q=k.getContext('2d');q.fillStyle='#ece8dc';q.fillRect(0,0,256,128);q.strokeStyle='#5d2a22';q.lineWidth=6;q.strokeRect(5,5,246,118);q.fillStyle='#6e2a22';q.font='italic 800 84px Overpass,Arial,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText('ČSA',128,70);const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;CSA=new T.MeshStandardMaterial({map:t,roughness:.7})}return new T.Mesh(new T.PlaneGeometry(w,h),CSA)}
// ---- schody. Počátek je práh dveří promítnutý na zem, letadlo leží ve směru +z, rameno klesá do −z.
export function schody(druh){const s=SCHODY[druh],h=s.hn,g=new T.Group(),l=[],z_=[],w=s.sirka,L=s.L,p=s.podesta,tg=h/(L-p),nizke=druh==='nizke',bok=druh==='siroke'?C.krem:nizke?C.okrS:C.zlutaS,hb=.62
 // stupně a podesta
 l.push(box(0,h-.04,-p/2,w,.08,p,C.sede));const n=Math.round(h/.19);for(let i=1;i<n;i++){const y=h-h*i/n,z=-p-(h-y)/tg;l.push(box(0,y-.02,z+.02,w-.06,.045,.27,C.tmava))}
 // plné bočnice: venku barva, uvnitř krémová, nahoře oblejší konec
 for(const e of[-1,1]){const x=e*(w/2+.05),T_=nizke?.62:.5,B=[[-p*.1,h-.34],[-p*.1,h+.22],[-p-.05,h+.24],[-L-.02,.34],[-L+.28,.10],[-p-.1-(.02),h-T_-.1]];l.push(deska(B,x+e*.03,.05,bok),deska(B,x-e*.03,.03,C.krem));
  // horní hrana a madlo
  l.push(tyc([x,h+.25,-p-.03],[x,.37,-L],.045,C.krem));const r=.018,ma=.92;l.push(tyc([x,h+ma,-.05],[x,h+ma,-p],r,C.sede),tyc([x,h+ma,-p],[x,.34+ma*.86,-L+.1],r,C.sede));for(let i=0;i<5;i++){const k=i/4,z=-p-(L-p-.12)*k,y=h-(h-.34)*k;l.push(tyc([x,y+.1,z],[x,y+ma-(ma*.14)*k,z],r,C.sede))}for(const z of[-.06,-p*.55])l.push(tyc([x,h,z],[x,h+ma,z],r,C.sede))}
 // svislý štítek na podestě (na snímku nese ČSA)
 {const k=cedule(.62,.30);k.position.set(-w/2-.09,h+.52,-.45);k.rotation.y=-Math.PI/2;g.add(k)}
 // základna: nízká skříň s koly, v patě nárazníky s pruhy
 const z0=-L+.12,z1=Math.min(-.35,z0+s.zakladna),zb=(z0+z1)/2,wb=w+.72;for(const e of[-1,1])z_.push(box(e*(w/2+.24),.16+hb/2,zb,.36,hb,z1-z0,nizke?C.okr:C.zluta),box(e*(w/2+.24),.16+hb+.012,zb,.38,.03,z1-z0+.02,C.krem));z_.push(box(0,.16+hb/2,z1-.2,wb-.1,hb,.4,nizke?C.okr:C.zluta),box(0,.24,zb,w,.1,z1-z0,C.tmava))
 for(const e of[-1,1])pruhy(z_,e*(w/2+.24),.30,z0-.05,.38,.28,.10)
 // podpěra ramene
 for(const e of[-1,1])l.push(tyc([e*(w/2-.02),h-.12,-p*.7],[e*(w/2+.2),.16+hb,z1-.15],.045,C.zluta),tyc([e*(w/2-.02),h*.55,-p-h*.45/tg],[e*(w/2+.2),.16+hb,z1-.15],.035,C.zluta))
 const rm=sl(l);rm.name='rameno';g.add(rm,sl(z_));for(const e of[-1,1])for(const z of[z0+.55,z1-.45])kolo(g,.24,.16,e*(w/2+.24),z);g.userData.druh=druh;return g}
// ---- nízký vozík na zavazadla: žlutozelený rám, čela, červené středy kol
export const KUFRY=['#3b2a22','#5a3324','#20262c','#31414a','#4b4f4a','#6b3a2a','#27333c','#7a5b3a','#1f1f22','#5d6a63']
export function vozik(vysoky=true){const g=new T.Group(),l=[],{L,W,lozna:y}=VOZIK;l.push(box(0,y-.06,0,W,.12,L,C.olivaS),box(0,y-.17,0,W*.55,.10,L*.86,C.tmava));for(const e of[-1,1])l.push(box(e*(W/2+.01),y-.06,0,.04,.14,L+.02,C.zluta));for(const e of[-1,1]){const h=vysoky?.78:.5,z=e*(L/2-.03);l.push(box(0,y+h/2,z,W,h*.16,.04,C.olivaS),box(0,y+h*.9,z,W,.07,.05,C.olivaS));for(const q of[-1,0,1])l.push(box(q*(W/2-.03),y+h/2,z,.05,h,.045,C.olivaS))}
 g.add(sl(l));const r=.27;for(const e of[-1,1]){kolo(g,r,.15,e*(W/2-.10),-VOZIK.rozvor/2,C.kolo);kolo(g,r,.15,e*(W/2-.10),VOZIK.rozvor/2,C.kolo)}
 // oj s okem, otáčí se v čepu přední nápravy
 const o=new T.Group();o.position.set(0,.40,VOZIK.rozvor/2);const k=VOZIK.oj;o.add(sl([tyc([-.22,0,.1],[0,0,k*.55],.025,C.tmava),tyc([.22,0,.1],[0,0,k*.55],.025,C.tmava),tyc([0,0,k*.5],[0,-.02,k],.025,C.tmava)]));g.add(o);g.userData.oj=o;return g}
// ---- plošinový vozík se stojícím řidičem: nízká deska, žlutý sloupek vzadu
export function plosina(){const g=new T.Group(),l=[],{L,W,lozna:y}=PLOSINA,zs=-L/2+.62;l.push(box(0,y-.05,.25,W,.11,L-.5,C.zluta),box(0,y-.17,.1,W*.8,.16,L*.72,C.tmava),box(0,y*.55-.04,-L/2+.22,W*.86,.07,.5,C.tmava));l.push(box(0,y+.52,zs,W*.62,1.04,.26,C.zluta),box(0,y+1.05,zs,W*.66,.05,.30,C.krem),box(0,y+.5,zs-.14,W*.40,.5,.03,C.oliva));l.push(tyc([.16,y+1.02,zs-.1],[.16,y+1.18,zs-.24],.02,C.tmava),tyc([-.2,y+1.0,zs-.16],[.2,y+1.0,zs-.16],.02,C.tmava));pruhy(l,0,y-.06,L/2+.02,W,.15,.05);g.add(sl(l));for(const e of[-1,1]){kolo(g,.21,.14,e*(W/2-.09),-PLOSINA.rozvor/2,C.kolo);kolo(g,.21,.14,e*(W/2-.09),PLOSINA.rozvor/2,C.kolo)}return g}
// ---- pojízdná skříň s ČSA (u přídě Tupolevu i před Caravelle). K čemu sloužila, ze snímku jisté není, proto bez hadic a kabelů.
export function skrin(L=4.2){const g=new T.Group(),l=[],W=1.75,y=.98,h=1.18;l.push(obl(0,y+h/2+.02,-.05,W,h+.06,L-.25,.09,C.oliva),box(0,y-.17,0,W+.04,.34,L,C.sede),box(0,y-.18,-L*.22,W+.06,.30,L*.5,'#a7aa9e'));l.push(box(0,y+h/2,L/2-.16,W-.12,h-.10,.06,C.krem),box(-.45,y+h*.72,L/2-.12,.34,.24,.04,C.tmava));l.push(barvi(new T.SphereGeometry(.13,12,8),'#c98a3a').translate(0,y+h+.14,L*.28));l.push(box(0,.60,0,.5,.14,L*.92,C.tmava));for(const e of[-1,1])pruhy(l,e*W*.36,.62,L/2+.10,W*.34,.30,.07)
 g.add(sl(l));for(const e of[-1,1])for(const z of[-L*.28,L*.30])kolo(g,.33,.2,e*(W/2-.14),z);for(const e of[-1,1]){const k=cedule(.86,.43);k.position.set(e*(W/2+.012),y+h*.66,L*.12);k.rotation.y=e*Math.PI/2;g.add(k)}return g}
// ---- žlutý stroj u podvozku: na snímku je vidět stožár s červenobílými pruhy a dva silné sloupky, tedy vysokozdvižný vozík. Značka neznámá.
export function zdvih(){const g=new T.Group(),l=[];l.push(box(0,.62,-.15,1.0,.5,1.5,C.zluta),box(0,.86,-.78,1.04,.72,.5,C.zluta),box(0,.95,-.2,.6,.14,.5,C.tmava),box(0,1.15,-.48,.6,.4,.1,C.tmava));for(const e of[-1,1]){for(let i=0;i<9;i++)l.push(box(e*.33,.2+i*.25,.78,.11,.25,.13,i%2?C.cer:C.bila));l.push(box(e*.24,.12,1.35,.12,.05,1.1,C.tmava))}for(const y of[.5,1.3,2.35])l.push(box(0,y,.78,.6,.09,.08,C.tmava));l.push(tyc([0,.9,.28],[0,1.28,.12],.02,C.tmava),tyc([-.17,1.28,.12],[.17,1.28,.12],.02,C.tmava));g.add(sl(l));for(const e of[-1,1]){kolo(g,.33,.22,e*.44,.46);kolo(g,.26,.18,e*.40,-.72)}return g}
// ---- světlý vůz pod přídí Tupolevu, na snímku zezadu. Jen obrys, značka ani typ doložené nejsou.
export function kombi(){const g=new T.Group(),l=[],b='#d9d8c8',W=1.62;
 // spodek karoserie a užší kabina s oblou střechou, okna jsou tmavé plochy v kabině
 l.push(bokorys([[-1.96,.40],[1.98,.40],[2.0,.72],[1.9,.90],[.98,.97],[-1.94,.97],[-1.99,.7]],W,.06,b),bokorys([[-1.86,.95],[.98,.95],[.50,1.52],[.2,1.58],[-1.5,1.58],[-1.72,1.50]],W*.86,.07,b),box(0,.33,0,W*.86,.16,3.7,C.tmava));
 l.push(obl(0,.45,-2.05,W*.96,.11,.10,.04,'#c9c9c2'),obl(0,.45,2.07,W*.96,.11,.10,.04,'#c9c9c2'));for(const e of[-1,1])l.push(box(e*.70,.74,-2.03,.10,.24,.05,'#8a2a20'),box(e*.56,.72,2.05,.19,.19,.05,'#eceadf'));l.push(box(0,.62,-2.055,.46,.11,.02,'#22221f'));g.add(sl(l));
 const s=[box(0,1.25,-1.845,W*.66,.34,.03,'#fff',-.27),box(0,1.24,.80,W*.72,.44,.03,'#fff',-.70)];for(const e of[-1,1]){const x=e*(W*.43+.004);s.push(box(x,1.26,-1.18,.02,.32,.86,'#fff'),box(x,1.26,-.30,.02,.32,.74,'#fff'),box(x,1.24,.36,.02,.28,.40,'#fff'))}const m=new T.Mesh(mergeGeometries(s,false),SKLO);g.add(m);for(const e of[-1,1]){kolo(g,.31,.16,e*(W/2-.09),-1.15);kolo(g,.31,.16,e*(W/2-.09),1.30)}return g}
// ---- kufr na stojato: bílé tělo obarví instance, popruhy a madlo jsou tmavé. Základ 0,55 × 0,44 × 0,23 m.
function kufr(){const w=.55,h=.44,d=.23,b='#ffffff',l=[box(0,0,0,w,h,d,b),box(0,h/2+.03,0,.13,.03,.03,C.tmava),box(0,h*.18,0,w+.008,.03,d+.008,'#2a2420')];for(const e of[-1,1])l.push(box(e*w*.34,0,0,.03,h+.008,d+.010,'#3a2c22'));return sl(l)}
// ---- otevřená nákladová dvířka Il-14 (vlevo za křídlem): tmavý otvor přiložený na oblý trup, počátek v ose letadla na zemi, +z k levému boku
export function dvirka(prah,w=1.0,h=1.18){const P=[],n=6,x=y=>1.43*Math.sqrt(Math.max(0,1-((y-3.45)/1.53)**2));for(let i=0;i<n;i++){const a=prah+h*i/n,b=prah+h*(i+1)/n,q=[[-w/2,a,x(a)],[w/2,a,x(a)],[w/2,b,x(b)],[-w/2,b,x(b)]];for(const k of[0,1,2,0,2,3])P.push(...q[k])}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({color:'#14171a',roughness:.95}));m.raycast=()=>{};m.visible=false;return m}
// ---- vozový park: všechny kusy stejného druhu jedním voláním. Každý snímek: zacni(), pak dej(...) a hotovo().
const SKLOB='#26323a',ident=new T.Matrix4()
const nova=()=>({dily:[],kola:[],ced:[],oj:null})
function rozeber(g){const o=nova(),telo=[],ram=[];g.updateMatrixWorld(true);const kola=new Set((g.userData.kola||[]).map(k=>k[0]));const jdi=(x,kam)=>{if(x===g.userData.oj){const l=[];x.traverse(y=>{if(y.isMesh)l.push(y.geometry.clone().applyMatrix4(y.matrix))});o.oj={geo:mergeGeometries(l,false),p:x.position.clone()};return}
  if(kola.has(x))o.kola.push({r:g.userData.kola.find(k=>k[0]===x)[1],p:x.position.clone(),w:x.userData.w,c:x.userData.c});else if(x.isMesh){if(x.material===CSA)o.ced.push({m:x.matrixWorld.clone(),w:x.geometry.parameters.width,h:x.geometry.parameters.height});else{let q=x.geometry.clone().applyMatrix4(x.matrixWorld);if(x.material===SKLO){c3.set(SKLOB);const a=q.attributes.color;for(let i=0;i<a.count;i++)a.setXYZ(i,c3.r,c3.g,c3.b)}(x.name==='rameno'?ram:telo).push(q)}}for(const y of x.children)jdi(y,kam)};jdi(g);o.telo=mergeGeometries(telo,false);o.ram=ram.length?mergeGeometries(ram,false):null;g.traverse(x=>{if(x.isMesh)x.geometry.dispose()});return o}
const P=new T.Vector3(),S1=new T.Vector3(1,1,1),W=new T.Matrix4(),X=new T.Matrix4(),X2=new T.Matrix4(),YY=new T.Vector3(0,1,0)
export class Park{
 constructor(scene){this.g=new T.Group();this.g.name='technika1968';scene.add(this.g);this.s=new Map()
  const d=this.d={plosina:rozeber(plosina()),vozik:rozeber(vozik()),skrin:rozeber(skrin()),zdvih:rozeber(zdvih()),kombi:rozeber(kombi()),vysoke:rozeber(schody('vysoke')),nizke:rozeber(schody('nizke')),siroke:rozeber(schody('siroke'))}
  const poc={plosina:8,vozik:8,skrin:4,zdvih:1,kombi:1,vysoke:2,nizke:8,siroke:2};for(const k in d){this.sada(k,d[k].telo,MAT,poc[k]);if(d[k].ram)this.sada(k+'R',d[k].ram,MAT,poc[k]);if(d[k].oj)this.sada('oj',d[k].oj.geo,MAT,poc[k])}
  this.sada('kolo0',koloG(1,1,C.tmava),MAT,80);this.sada('kolo1',koloG(1,1,C.kolo),MAT,64);this.sada('cedule',new T.PlaneGeometry(1,1),CSA,24,false);const k=kufr();this.sada('kufr',k.geometry,MAT,128);this.barvy=KUFRY.map(b=>new T.Color(b));this.sl=new T.Color('#a8482c')}
 sada(k,geo,mat,n,stin=true){const m=new T.InstancedMesh(geo,mat,n);m.frustumCulled=false;m.castShadow=stin;m.receiveShadow=true;m.count=0;m.raycast=()=>{};m.instanceMatrix.setUsage(T.DynamicDrawUsage);this.g.add(m);this.s.set(k,m);return m}
 zacni(){for(const m of this.s.values())m.count=0}
 dej(k,M_){const m=this.s.get(k);if(m.count<m.instanceMatrix.count)m.setMatrixAt(m.count++,M_);else if(!this.plno){this.plno=1;console.warn('technika 1968: málo místa pro',k)}return m}
 // v: {druh, h?, jede, oj?}, x,z,ry: kde stojí počátek modelu a kam míří předek
 vuz(v,x,z,ry){const D=this.d[v.druh],s=SCHODY[v.druh];W.compose(P.set(x,0,z),Q.setFromAxisAngle(YY,ry),S1);this.dej(v.druh,W);if(D.ram){X.makeScale(1,v.h/s.hn,1).premultiply(W);this.dej(v.druh+'R',X)}
  if(D.oj){X.makeRotationY(-v.oj||0).setPosition(D.oj.p).premultiply(W);this.dej('oj',X)}
  for(const k of D.kola){X.makeRotationX((v.jede||0)/k.r).setPosition(k.p).scale(P.set(k.w,k.r,k.r)).premultiply(W);this.dej(k.c===C.kolo?'kolo1':'kolo0',X)}
  for(const c of D.ced){X.copy(c.m).scale(P.set(c.w,c.h,1));if(s)X.premultiply(X2.makeScale(1,1,1).setPosition(0,v.h-s.hn,0));this.dej('cedule',X.premultiply(W))}}
 kufr(x,y,z,ry,kl,b,sled){const r=k=>{const q=Math.sin((b*97+1)*k)*43758.5;return q-Math.floor(q)};X.compose(P.set(x,y,z),Q.setFromEuler(E.set(0,ry,kl,'YXZ')),new T.Vector3(.9+.2*r(2.9),.9+.17*r(1.7),.88+.26*r(4.1)));const m=this.dej('kufr',X);m.setColorAt(m.count-1,sled?this.sl:this.barvy[Math.floor(b*this.barvy.length)])}
 hotovo(){for(const m of this.s.values()){m.visible=m.count>0;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}}
 pryc(){for(const m of this.s.values()){m.geometry.dispose();m.dispose()}this.g.removeFromParent();MAT.dispose();if(CSA){CSA.map.dispose();CSA.dispose();CSA=null}}
}
