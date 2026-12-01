/* Malá Ruzyně 5.0, hero scéna (Three.js). Samostatná ukázka výtvarného mustru: terminál, tři letadla se skutečnými livrejemi,
   nástupní mosty, pozemní technika, vegetace, světlo, testovací choreografie. Bez UI, popisků a živých dat.
   Modely letadel: Flightradar24/fr24-3d-models (GPLv2, odvozeno z FlightGear), livreje FlightGear (GPLv2), viz /ac/LICENSE.md. */
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

const Q=new URLSearchParams(location.search),WEAK=!Q.has('hq')&&((navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=3);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,sm=t=>t*t*(3-2*t);
let rs=7;const rnd=()=>(rs=(rs*16807)%2147483647)/2147483647;

/* ---------- renderer, scéna, světlo ---------- */
const R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
const PRMAX=Math.min(window.devicePixelRatio||1,WEAK?1.5:2);let PR=PRMAX;R.setPixelRatio(PR);R.setSize(innerWidth,innerHeight);
R.outputColorSpace=THREE.SRGBColorSpace;R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=1.02;
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;document.body.prepend(R.domElement);
const S=new THREE.Scene();const pm=new THREE.PMREMGenerator(R);const ENV=pm.fromScene(new RoomEnvironment(),.04).texture;S.environment=ENV;S.environmentIntensity=.35;
const cam=new THREE.PerspectiveCamera(32,innerWidth/innerHeight,2,3000);
const ctl=new OrbitControls(cam,R.domElement);ctl.enableDamping=true;ctl.dampingFactor=.07;ctl.minDistance=28;ctl.maxDistance=520;ctl.minPolarAngle=.25;ctl.maxPolarAngle=1.43;ctl.rotateSpeed=.55;ctl.zoomSpeed=.9;ctl.panSpeed=.8;ctl.screenSpacePanning=false;
ctl.touches={ONE:THREE.TOUCH.ROTATE,TWO:THREE.TOUCH.DOLLY_PAN};
{const asp=innerWidth/innerHeight,k=asp<1?1.55:1;ctl.target.set(-30,2,-18);cam.position.set(-30+70*k,38*k,-18+92*k)}ctl.update();
const hemi=new THREE.HemisphereLight(0xfff6ea,0x8f8a7a,.5);S.add(hemi);
const sun=new THREE.DirectionalLight(0xffeed6,1.55);sun.position.set(-160,190,130);sun.castShadow=true;
sun.shadow.mapSize.set(WEAK?1024:2048,WEAK?1024:2048);Object.assign(sun.shadow.camera,{left:-235,right:235,top:170,bottom:-170,near:20,far:600});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.0003;sun.shadow.normalBias=.4;sun.shadow.radius=4;S.add(sun);
const flood=new THREE.DirectionalLight(0xffc98a,0);flood.position.set(0,60,-140);S.add(flood);
S.fog=new THREE.Fog(0xe9e1d3,520,1250);

/* ---------- materiály: saténový plast, modelářské povrchy ---------- */
const mats={};const M=(hex,o={})=>{const k=hex+JSON.stringify(o);return mats[k]||(mats[k]=new THREE.MeshStandardMaterial({color:hex,roughness:.58,metalness:0,envMapIntensity:.28,...o}))};
const GLASS=new THREE.MeshStandardMaterial({color:0x6fa9bd,roughness:.12,metalness:.25,envMapIntensity:1.1,emissive:0xffb35c,emissiveIntensity:0});
const LAMP=new THREE.MeshStandardMaterial({color:0xf3efe6,emissive:0xffe2a8,emissiveIntensity:0,roughness:.3});
const RB=(w,h,d,r=.6,seg=3)=>new RoundedBoxGeometry(w,h,d,seg,Math.min(r,w/2-.01,h/2-.01,d/2-.01));
const mesh=(g,m,x=0,y=0,z=0,cast=true,recv=true)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=recv;S.add(o);return o};

/* ---------- podstavec a stůl ---------- */
const PX0=-210,PX1=210,PZ0=-120,PZ1=150,PW=PX1-PX0,PD=PZ1-PZ0;
mesh(RB(PW+6,10,PD+6,3.5,4),M(0xcfae86,{roughness:.5}),0,-5.05,(PZ0+PZ1)/2,false,true);
mesh(RB(PW+2,1.2,PD+2,.6,2),M(0xf2ebdd),0,-.62,(PZ0+PZ1)/2,false,true);
const table=mesh(new THREE.PlaneGeometry(6000,6000).rotateX(-Math.PI/2),M(0xe4dccd,{roughness:.9}),0,-10.1,0,false,true);
{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),gr=g.createRadialGradient(128,128,40,128,128,128);gr.addColorStop(0,'rgba(40,30,20,.45)');gr.addColorStop(1,'rgba(40,30,20,0)');g.fillStyle=gr;g.fillRect(0,0,256,256);
  const t=new THREE.CanvasTexture(c),q=mesh(new THREE.PlaneGeometry(PW*1.5,PD*1.6).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}),25,-10.05,(PZ0+PZ1)/2+25,false,false);q.renderOrder=-1}

/* ---------- země: jedna ostrá ručně „malovaná“ textura ---------- */
const TW=WEAK?2048:4096,K=TW/PW,TH=Math.round(PD*K);
const gc=document.createElement('canvas');gc.width=TW;gc.height=TH;const g=gc.getContext('2d');g.setTransform(K,0,0,K,-PX0*K,-PZ0*K);
const rect=(x0,z0,x1,z1,col)=>{g.fillStyle=col;g.fillRect(x0,z0,x1-x0,z1-z0)};
const RW={z:118,w:45,x0:-210,x1:210},TX={z:65,w:23},TL=36,STANDS=[{x:-90,id:'C4'},{x:0,id:'C5'},{x:90,id:'C6'}],CON={x:185};
function paintGround(night){g.save();g.setTransform(K,0,0,K,-PX0*K,-PZ0*K);
  // tráva: plstěný povrch modelu, skvrny, jemné chlupy
  rect(PX0,PZ0,PX1,PZ1,night?'#2f4a33':'#7db457');rs=11;
  for(let i=0;i<2600;i++){const x=PX0+rnd()*PW,z=PZ0+rnd()*PD,r=2+rnd()*9;g.fillStyle=night?`rgba(${rnd()<.5?'20,40,26':'60,90,60'},.18)`:rnd()<.5?'rgba(120,175,80,.35)':'rgba(170,205,110,.3)';g.beginPath();g.ellipse(x,z,r*1.5,r,rnd()*3,0,7);g.fill()}
  for(let i=0;i<260;i++){const x=PX0+rnd()*PW,z=PZ0+rnd()*PD,r=3+rnd()*8;g.fillStyle=night?'rgba(70,80,50,.15)':'rgba(214,196,140,.38)';g.beginPath();g.ellipse(x,z,r*1.8,r,rnd()*3,0,7);g.fill()}
  for(let i=0;i<60000;i++){g.fillStyle=night?(i%2?'rgba(255,255,255,.03)':'rgba(0,0,0,.06)'):(i%2?'rgba(255,255,230,.16)':'rgba(40,90,20,.16)');g.fillRect(PX0+rnd()*PW,PZ0+rnd()*PD,.18,.18)}
  // landside: silnice a parkoviště
  rect(PX0,-106,PX1,-96,night?'#3a4350':'#8a919a');g.strokeStyle=night?'#8a8a70':'#f4f1e6';g.lineWidth=.25;g.setLineDash([3,3]);g.beginPath();g.moveTo(PX0,-101);g.lineTo(PX1,-101);g.stroke();g.setLineDash([]);
  rect(-150,-120,-40,-108,night?'#3d4652':'#a4abb3');g.strokeStyle=night?'rgba(255,255,255,.25)':'rgba(255,255,255,.85)';g.lineWidth=.18;for(let x=-150;x<=-40;x+=2.7){g.beginPath();g.moveTo(x,-120);g.lineTo(x,-115.5);g.moveTo(x,-112.5);g.lineTo(x,-108);g.stroke()}
  // odbavovací plocha: betonové desky s jemnou variací
  const AP={x0:-205,x1:205,z0:-56,z1:50};rs=21;for(let x=AP.x0;x<AP.x1;x+=7.5)for(let z=AP.z0;z<AP.z1;z+=7.5){const l=night?66+rnd()*5:190+rnd()*9;g.fillStyle=night?`rgb(${l},${l+3},${l+10})`:`rgb(${l+6},${l-10},${l-34})`;g.fillRect(x,z,7.5,7.5)}
  g.strokeStyle=night?'rgba(0,0,0,.35)':'rgba(120,110,95,.35)';g.lineWidth=.12;g.beginPath();for(let x=AP.x0;x<=AP.x1;x+=7.5){g.moveTo(x,AP.z0);g.lineTo(x,AP.z1)}for(let z=AP.z0;z<=AP.z1;z+=7.5){g.moveTo(AP.x0,z);g.lineTo(AP.x1,z)}g.stroke();
  for(let i=0;i<90;i++){g.fillStyle=night?'rgba(0,0,0,.12)':'rgba(90,80,70,.09)';g.beginPath();g.ellipse(AP.x0+rnd()*410,AP.z0+rnd()*100,1+rnd()*3,.8+rnd()*2,0,0,7);g.fill()}
  // pojezdová dráha a spojka na dráhu: asfalt s kamínky, krajnice
  const asph=(x0,z0,x1,z1)=>{rect(x0,z0,x1,z1,night?'#2c333d':'#6b7480');for(let i=0;i<(x1-x0)*(z1-z0)*.6;i++){g.fillStyle=night?'rgba(255,255,255,.04)':(i%2?'rgba(255,255,255,.12)':'rgba(0,0,0,.12)');g.fillRect(x0+rnd()*(x1-x0),z0+rnd()*(z1-z0),.2,.2)}};
  rect(PX0,TX.z-TX.w/2-4,PX1,TX.z+TX.w/2+4,night?'#3b4652':'#c9c3b5');asph(PX0,TX.z-TX.w/2,PX1,TX.z+TX.w/2);
  rect(CON.x-15.5,TX.z,CON.x+15.5,RW.z,night?'#3b4652':'#c9c3b5');asph(CON.x-11.5,TX.z,CON.x+11.5,RW.z);
  rect(RW.x0,RW.z-RW.w/2-6,RW.x1,RW.z+RW.w/2+6,night?'#3b4652':'#c9c3b5');asph(RW.x0,RW.z-RW.w/2,RW.x1,RW.z+RW.w/2);
  const Y=night?'#b99a3a':'#f0bc25',Wt=night?'#b8bcc4':'#fbfbf8';
  g.lineCap='round';g.strokeStyle=Y;g.lineWidth=.45;g.beginPath();g.moveTo(PX0,TX.z);g.lineTo(PX1,TX.z);g.moveTo(PX0,TX.z-TX.w/2+.6);g.lineTo(CON.x-11.5,TX.z-TX.w/2+.6);g.moveTo(PX0,TX.z+TX.w/2-.6);g.lineTo(CON.x-12,TX.z+TX.w/2-.6);g.moveTo(CON.x+12,TX.z+TX.w/2-.6);g.lineTo(PX1,TX.z+TX.w/2-.6);g.stroke();
  g.beginPath();g.moveTo(CON.x-30,TX.z);g.quadraticCurveTo(CON.x,TX.z,CON.x,TX.z+30);g.lineTo(CON.x,RW.z-8);g.quadraticCurveTo(CON.x,RW.z,CON.x-15,RW.z);g.stroke();
  // stop čára před dráhou (2 plné, 2 přerušované) a červená cedule
  g.lineWidth=.3;for(const [dz,dash] of[[-1.4,0],[-.7,0],[0,1],[.7,1]]){g.setLineDash(dash?[1.5,1.2]:[]);g.beginPath();g.moveTo(CON.x-11.5,88+dz);g.lineTo(CON.x+11.5,88+dz);g.stroke()}g.setLineDash([]);
  // taxilane na ploše a vodicí čáry ke stáním
  g.lineWidth=.4;g.beginPath();g.moveTo(AP.x0,TL);g.lineTo(AP.x1,TL);g.stroke();
  for(const s of STANDS){g.beginPath();g.moveTo(s.x-34,TL);g.quadraticCurveTo(s.x,TL,s.x,TL-30);g.lineTo(s.x,-38);g.stroke();g.lineWidth=.8;g.beginPath();g.moveTo(s.x-2.4,-40);g.lineTo(s.x+2.4,-40);g.moveTo(s.x-1.2,-38.6);g.lineTo(s.x+1.2,-38.6);g.stroke();g.lineWidth=.4;
    g.save();g.translate(s.x+5,8);g.fillStyle=Y;g.font="800 5px system-ui,sans-serif";g.textAlign='center';g.fillText(s.id,0,0);g.restore();
    for(const sg of[-1,1]){g.save();g.translate(s.x+sg*21,-34);g.rotate(Math.PI/4);g.fillStyle=night?'#7a3631':'#e2483b';g.fillRect(-2,-2,4,4);g.fillStyle=night?'#8b8f94':'#fff8ef';g.fillRect(-.9,-.9,1.8,1.8);g.restore()}
    g.strokeStyle=night?'#7a3631':'#e2483b';g.lineWidth=.3;g.setLineDash([1.2,.9]);g.strokeRect(s.x-28,-48,56,10);g.setLineDash([]);g.strokeStyle=Y;g.lineWidth=.4}
  // dráha 06/24: prahové pruhy, čísla, osa, dotykové zóny, okraje
  g.fillStyle=Wt;for(let i=0;i<8;i++)for(const sg of[-1,1])g.fillRect(RW.x1-38,RW.z+sg*(3+i*2.4)-.75,30,1.5);
  g.save();g.translate(RW.x1-52,RW.z);g.rotate(-Math.PI/2);g.font="800 16px system-ui,sans-serif";g.textAlign='center';g.textBaseline='middle';g.fillText('24',0,0);g.restore();
  for(let x=RW.x1-80;x>RW.x0;x-=50)g.fillRect(x-30,RW.z-.45,30,.9);g.fillRect(RW.x0,RW.z-RW.w/2+.8,PW,.7);g.fillRect(RW.x0,RW.z+RW.w/2-1.5,PW,.7);
  for(const sg of[-1,1]){g.fillRect(RW.x1-190,RW.z+sg*7-2,45,4);for(const d of[120,230,290])for(const k of[0,1.8,3.6])g.fillRect(RW.x1-d-22,RW.z+sg*(9+k)-.6,22,1.2)}
  for(let i=0;i<500;i++){g.fillStyle=night?'rgba(0,0,0,.2)':'rgba(30,30,30,.12)';g.fillRect(RW.x1-140-rnd()*160,RW.z+(rnd()-.5)*12,2+rnd()*6,.3)}
  // měkký kontaktní stín (AO) kolem budov namalovaný do země
  g.filter=`blur(${Math.round(3.5*K)}px)`;g.fillStyle=night?'rgba(0,0,0,.45)':'rgba(40,35,25,.38)';for(const b of AO)g.fillRect(b[0]-1.5,b[1]-1.5,b[2]+3,b[3]+3);g.filter='none';
  g.restore();GT.needsUpdate=true}
const AO=[];const GT=new THREE.CanvasTexture(gc);GT.colorSpace=THREE.SRGBColorSpace;GT.anisotropy=R.capabilities.getMaxAnisotropy();
const ground=mesh(new THREE.PlaneGeometry(PW,PD).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({map:GT,roughness:.95,envMapIntensity:0}),0,0,(PZ0+PZ1)/2,false,true);

/* ---------- terminál: pir C Terminálu 2 jako modelová stavebnice ---------- */
const TERM=[];const tmat={base:M(0xd9d5cc),roof:M(0xf7f4ed,{roughness:.45}),trim:M(0xbfc6cc),dark:M(0x5c6670)};
function slabStack(cx,cz,w,d,h,rr=1.2){AO.push([cx-w/2,cz-d/2,w,d]);mesh(RB(w,h*.28,d,rr*.6),tmat.base,cx,h*.14,cz);const gl=mesh(RB(w-.6,h*.55,d-.6,rr*.3),GLASS,cx,h*.28+h*.275,cz);TERM.push(gl);mesh(RB(w+1.4,h*.2,d+1.4,rr),tmat.roof,cx,h*.83+h*.1,cz);mesh(RB(w+1.6,.5,d+1.6,.25),tmat.trim,cx,h*.82,cz)}
slabStack(0,-67,300,22,13);for(const s of STANDS)slabStack(s.x,-52,16,9,11,1.5);
// svislé příčky ve skle (instancované)
{const n=Math.floor(300/4.5),im=new THREE.InstancedMesh(new THREE.BoxGeometry(.35,7.2,.4),tmat.trim,n*2),m4=new THREE.Matrix4();let k=0;for(let i=0;i<n;i++){const x=-150+2.25+i*4.5;for(const z of[-55.7,-78.3]){m4.makeTranslation(x,7.2,z);im.setMatrixAt(k++,m4)}}im.castShadow=true;S.add(im)}
// střecha: světlíky, vzduchotechnika s ventilátory, atika
{rs=33;const sky=new THREE.InstancedMesh(RB(9,.7,3.2,.35,2),GLASS,26),box=new THREE.InstancedMesh(RB(1,1,1,.12,2),M(0xe8ebee),30),fan=new THREE.InstancedMesh(new THREE.CylinderGeometry(.9,.9,.3,16),tmat.dark,30),m4=new THREE.Matrix4(),q=new THREE.Quaternion(),p=new THREE.Vector3(),sc=new THREE.Vector3();
  for(let i=0;i<26;i++){m4.makeTranslation(-140+i*11.2,14.6,-67+(i%2?-4.2:4.2));sky.setMatrixAt(i,m4)}
  for(let i=0;i<30;i++){const w=3+rnd()*3,d=2+rnd()*2,x=-145+rnd()*290,z=-67+(rnd()-.5)*12;p.set(x,15.2,z);sc.set(w,1.8,d);m4.compose(p,q,sc);box.setMatrixAt(i,m4);m4.makeTranslation(x-w*.2,16.15,z);fan.setMatrixAt(i,m4)}
  for(const o of[sky,box,fan]){o.castShadow=true;o.receiveShadow=true;S.add(o)}}
// odletová hala T2 s klenbou z obloukových vazníků
{const cx=-178,cz=-88,w=52,d=44;AO.push([cx-w/2,cz-d/2,w,d]);mesh(RB(w,9,d,1),tmat.base,cx,4.5,cz);const gl=mesh(RB(w-.6,5,d+.4,.3),GLASS,cx,5.2,cz);TERM.push(gl);
  const v=new THREE.Mesh(new THREE.CylinderGeometry(d/2,d/2,w,40,1,false,0,Math.PI),M(0xf2f0ea,{roughness:.4,side:THREE.DoubleSide}));v.rotation.z=Math.PI/2;v.rotation.y=Math.PI/2;v.scale.set(1,1,.42);v.position.set(cx,9,cz);v.castShadow=v.receiveShadow=true;S.add(v);
  for(let i=0;i<=8;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(d/2+.15,.28,6,40,Math.PI),tmat.trim);r.rotation.y=Math.PI/2;r.scale.set(1,.42,1);r.position.set(cx-w/2+2+i*(w-4)/8,9,cz);r.castShadow=true;S.add(r)}}
// řídicí věž
{const x=176,z=-94;AO.push([x-4,z-4,8,8]);mesh(new THREE.CylinderGeometry(2.4,3.4,36,20),M(0xe3e1db),x,18,z);mesh(new THREE.CylinderGeometry(4.6,2.6,3,20),M(0xe9e7e1),x,37.2,z);mesh(new THREE.CylinderGeometry(5.6,5.2,1,24),M(0xf6f4ef),x,39.2,z);
  const cab=mesh(new THREE.CylinderGeometry(6.4,5.3,5.2,12),GLASS,x,42.3,z);TERM.push(cab);mesh(new THREE.CylinderGeometry(6.9,6.9,.9,24),M(0x46525e),x,45.3,z);mesh(new THREE.CylinderGeometry(.3,.3,5,8),M(0x8a939c),x,48.2,z);
  const rad=mesh(RB(6,.5,1,.2),M(0xf6f4ef),x,47,z);rad.userData.radar=1;window.__rad=rad}
// landside: nízké modelové budovy a zaparkovaná auta
{rs=55;for(let i=0;i<5;i++){const w=14+rnd()*16,d=10+rnd()*8,h=5+rnd()*9,x=-10+i*36,z=-112;AO.push([x-w/2,z-d/2,w,d]);const c=[0xe7c9a0,0xd7e0d0,0xe8b7a4,0xcfd8e4,0xf0e2bf][i];mesh(RB(w,h,d,1.1),M(c),x,h/2,z);mesh(RB(w+.8,.8,d+.8,.35),M(0xf8f5ee),x,h+.2,z)}
  const cc=[0xd9dcdf,0x3d4a5c,0xb33a3a,0xe5e1d6,0x2f5e8a,0x9aa3ad,0xf2c230],im=new THREE.InstancedMesh(RB(2,1.3,4.4,.45,2),M(0xffffff,{roughness:.35,envMapIntensity:.9}),160),m4=new THREE.Matrix4(),col=new THREE.Color();let k=0;
  for(let x=-148.6;x<-41;x+=2.7)for(const z of[-117.6,-110.4]){if(rnd()<.3||k>=160)continue;m4.makeTranslation(x,.75,z);im.setMatrixAt(k,m4);im.setColorAt(k,col.setHex(cc[Math.floor(rnd()*cc.length)]));k++}im.count=k;im.castShadow=true;S.add(im)}

/* ---------- vegetace: modelářské stromy, keře, trs trávy ---------- */
{rs=77;const N=WEAK?120:190,crown=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,2),M(0xffffff,{roughness:.75,envMapIntensity:.3}),N),trunk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.28,.38,1,6),M(0x8a6040),N),m4=new THREE.Matrix4(),q=new THREE.Quaternion(),p=new THREE.Vector3(),sc=new THREE.Vector3(),col=new THREE.Color(),pal=[0x4f8a3c,0x6fa84a,0x3f7a3a,0x8bbf5a,0x5d9a45,0xa8c95a];
  const spots=[];const zone=(x0,z0,x1,z1,n)=>{for(let i=0;i<n;i++)spots.push([x0+rnd()*(x1-x0),z0+rnd()*(z1-z0)])};
  zone(-205,-95,-150,-60,0);zone(-30,-94,150,-88,26);zone(152,-118,205,-62,30);zone(-205,84,165,93,44);zone(-205,142,205,148,40);zone(196,-50,207,140,26);zone(-208,-50,-198,50,20);
  let k=0;for(const [x,z] of spots){if(k>=N)break;const r=2.2+rnd()*2.4,h=r*1.9;p.set(x,h,z);q.setFromEuler(new THREE.Euler(0,rnd()*6,0));sc.set(r,r*1.15,r);m4.compose(p,q,sc);crown.setMatrixAt(k,m4);crown.setColorAt(k,col.setHex(pal[k%pal.length]));p.set(x,h*.4,z);sc.set(1,h*.8,1);m4.compose(p,q,sc);trunk.setMatrixAt(k,m4);k++}
  crown.count=trunk.count=k;for(const o of[crown,trunk]){o.castShadow=true;o.receiveShadow=true;S.add(o)}
  const NT=WEAK?1500:4000,tuft=new THREE.InstancedMesh(new THREE.ConeGeometry(.35,1,5),M(0xffffff,{roughness:.9}),NT);let t=0;
  while(t<NT){const x=PX0+rnd()*PW,z=PZ0+rnd()*PD;const ok=(z>82&&z<94)||(z>141)||(z<-84&&z>-95&&x>-30)||(x>196&&z<-50)||(z>-95&&z<-88&&x>150);if(!ok)continue;p.set(x,.45,z);sc.setScalar(.6+rnd()*.9);q.identity();m4.compose(p,q,sc);tuft.setMatrixAt(t,m4);tuft.setColorAt(t,col.setHex(rnd()<.5?0x7fb85a:0x9ccf6a));t++}S.add(tuft)}
// živé ploty podél hrany podstavce
{const im=new THREE.InstancedMesh(RB(1,1,1,.45,3),M(0x4e8a3d,{roughness:.8}),60),m4=new THREE.Matrix4(),p=new THREE.Vector3(),q=new THREE.Quaternion(),sc=new THREE.Vector3();let k=0;
  for(let x=-200;x<200&&k<60;x+=14){p.set(x,1.1,-119);sc.set(11,2.2,2.2);m4.compose(p,q,sc);im.setMatrixAt(k++,m4)}im.count=k;im.castShadow=true;im.receiveShadow=true;S.add(im)}

/* ---------- stožáry osvětlení, světla pojezdové dráhy ---------- */
const POOLS=[];{const pc=document.createElement('canvas');pc.width=pc.height=128;const q=pc.getContext('2d'),gr=q.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,200,130,.9)');gr.addColorStop(.5,'rgba(255,180,110,.3)');gr.addColorStop(1,'rgba(255,170,90,0)');q.fillStyle=gr;q.fillRect(0,0,128,128);const pt=new THREE.CanvasTexture(pc);
  for(const x of[-135,-45,45,135]){const z=-6;AO.push([x-1,z-1,2,2]);mesh(new THREE.CylinderGeometry(.35,.5,26,10),M(0x9aa2aa),x,13,z);const h=mesh(RB(5,1,2,.4),LAMP,x,26.3,z);
    const pool=mesh(new THREE.PlaneGeometry(70,70).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:pt,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}),x,.06,z+6,false,false);POOLS.push(pool)}}
const EDGE=[];{const im=new THREE.InstancedMesh(new THREE.SphereGeometry(.32,8,6),new THREE.MeshBasicMaterial({color:0x4fa3ff}),120),im2=new THREE.InstancedMesh(new THREE.SphereGeometry(.34,8,6),new THREE.MeshBasicMaterial({color:0xfff3d6}),80),m4=new THREE.Matrix4();let k=0,k2=0;
  for(let x=-205;x<205&&k<118;x+=7)for(const z of[TX.z-TX.w/2-.5,TX.z+TX.w/2+.5]){if(z>TX.z&&Math.abs(x-CON.x)<13)continue;m4.makeTranslation(x,.3,z);im.setMatrixAt(k++,m4)}
  for(let x=-205;x<205&&k2<80;x+=12)for(const z of[RW.z-RW.w/2-1,RW.z+RW.w/2+1]){m4.makeTranslation(x,.3,z);im2.setMatrixAt(k2++,m4)}im.count=k;im2.count=k2;S.add(im,im2);EDGE.push(im,im2)}

/* ---------- glow sprity pro světla letadel a vozidel ---------- */
const GLOW=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const q=c.getContext('2d'),gr=q.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.2,'rgba(255,255,255,.85)');gr.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=gr;q.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
const glow=(hex,size)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:GLOW,color:hex,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));s.scale.set(size,size,1);s.userData.base=size;return s};
const BLOB=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const q=c.getContext('2d'),gr=q.createRadialGradient(64,64,4,64,64,64);gr.addColorStop(0,'rgba(20,24,30,.75)');gr.addColorStop(.55,'rgba(20,24,30,.35)');gr.addColorStop(1,'rgba(20,24,30,0)');q.fillStyle=gr;q.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})();
const blob=(w,d,op=.5)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:BLOB,transparent:true,opacity:op,depthWrite:false}));m.position.y=.18;m.renderOrder=1;m.material.polygonOffset=true;m.material.polygonOffsetFactor=-2;return m};

/* ---------- pozemní technika: hračky z matného plastu ---------- */
const GC={y:0xffcf1f,w:0xf4f3ee,o:0xff8a1f,g:0x3a4048,b:0x2f6fb5,r:0xd8362c,gl:0x8fc6d8};
function toy(kind){const G_=new THREE.Group(),box=(w,h,d,c,x,y,z,rx=0,r=.35)=>{const m=new THREE.Mesh(RB(w,h,d,r,2),c===GC.gl?GLASS:M(c,{roughness:.5}));m.position.set(x,y,z);m.rotation.x=rx;m.castShadow=true;m.receiveShadow=true;G_.add(m);return m},
  wh=(x,z,r=.42)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.36,14),M(0x262a30,{roughness:.8}));m.rotation.z=Math.PI/2;m.position.set(x,r,z);m.castShadow=true;G_.add(m)};
  if(kind==='tug'){box(2.4,1,4.2,GC.y,0,.95,0);box(1.7,1,1.4,GC.gl,0,1.9,.9,0,.25);box(1.9,.2,1.6,GC.y,0,2.45,.9);for(const x of[-1.15,1.15])for(const z of[-1.4,1.4])wh(x,z,.5);const b=glow(0xffa21a,1.4);b.position.set(0,2.8,.9);G_.add(b);G_.userData.beacon=b}
  else if(kind==='belt'){box(2.2,.9,5.6,GC.w,0,.8,0);const belt=box(1.1,.28,7.2,GC.g,0,2.1,-.8,-.34,.12);box(1.3,1.1,1.3,GC.y,0,1.6,2.2);for(const x of[-1,1])for(const z of[-1.8,1.8])wh(x,z)}
  else if(kind==='cart'){box(1.7,.25,2.5,GC.g,0,.55,0,0,.1);box(1.6,1.1,2.3,[GC.b,0x5a8fc4,GC.o][Math.floor(rnd()*3)],0,1.25,0,0,.3);for(const x of[-.8,.8])for(const z of[-.9,.9])wh(x,z,.3)}
  else if(kind==='cater'){box(2.4,1,7.4,GC.w,0,.85,0);const body=box(2.5,2.8,4.8,GC.w,0,3.1,.9);const st=box(2.6,.3,4.9,GC.r,0,2.4,.9);box(2.2,1.7,1.9,GC.gl,0,2,-2.8,0,.3);for(const x of[-1.1,1.1])for(const z of[-2.6,2.6])wh(x,z);G_.userData.body=[body,st]}
  else if(kind==='fuel'){box(2.4,1,8.2,GC.w,0,.85,0);const t=new THREE.Mesh(new THREE.CapsuleGeometry(1.15,4.6,6,16),M(0xeef0f2,{roughness:.3,metalness:.2}));t.rotation.x=Math.PI/2;t.position.set(0,2.4,.9);t.castShadow=true;G_.add(t);box(2.3,.35,.35,GC.r,0,2.4,-1.8);box(2.2,1.8,1.9,GC.y,0,1.95,-3.1);for(const x of[-1.1,1.1])for(const z of[-2.8,2.8])wh(x,z)}
  else if(kind==='stairs'){box(2.2,.9,5,GC.w,0,.8,0);box(1.6,.35,6.4,0xd5dade,0,2.5,-.5,.45,.12);box(.12,1.1,6.4,GC.y,-.85,3.1,-.5,.45,.05);box(.12,1.1,6.4,GC.y,.85,3.1,-.5,.45,.05);for(const x of[-1,1])for(const z of[-1.7,1.7])wh(x,z)}
  else if(kind==='follow'){box(2,1,4.3,GC.y,0,.9,0,0,.45);box(1.8,.8,2.2,GC.gl,0,1.75,.3,0,.35);const b=glow(0xffa21a,1.6);b.position.set(0,2.4,.3);G_.add(b);G_.userData.beacon=b;for(const x of[-.95,.95])for(const z of[-1.4,1.4])wh(x,z,.38);const sgn=box(1.6,.5,.12,GC.g,0,2.3,-.8,0,.05)}
  const sh=blob(kind==='cart'?3:4,kind==='cart'?4:8,.45);G_.add(sh);S.add(G_);return G_}

/* ---------- nástupní mosty ---------- */
const BR=STANDS.map(s=>{const G_=new THREE.Group(),gx=s.x-14,gz=-49.5,mt=M(0xeef0f2,{roughness:.42}),dk=M(0xa9b2bb),rot=new THREE.Mesh(new THREE.CylinderGeometry(3.3,3.3,6.4,24),mt);rot.position.set(gx,3.6,gz);
  const t1=new THREE.Mesh(RB(1,3.1,3.8,.5),mt),t2=new THREE.Mesh(RB(1,2.8,3.4,.45),mt),gl1=new THREE.Mesh(RB(1,.9,3.86,.3),GLASS),gl2=new THREE.Mesh(RB(1,.8,3.46,.3),GLASS),cab=new THREE.Mesh(RB(3.4,3.6,4.4,.6),dk),bel=new THREE.Mesh(RB(1.2,3.2,3.6,.5),M(0x2e3338)),leg=new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,3.2,8),M(0x6a737c)),axle=new THREE.Mesh(RB(3.2,.8,1.2,.3),M(0x3a4048));
  const wls=[0,1].map(()=>{const w=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,.5,16),M(0x262a30));w.rotation.z=Math.PI/2;return w});
  for(const o of[rot,t1,t2,gl1,gl2,cab,bel,leg,axle,...wls]){o.castShadow=true;o.receiveShadow=true;G_.add(o)}S.add(G_);TERM.push(gl1,gl2);
  const home=[gx+7,gz+10];return{s,g:[gx,gz],t1,t2,gl1,gl2,cab,bel,leg,axle,wls,cur:home.slice(),home,target:home.slice()}});
function placeBridge(b,dt){const k=1-Math.exp(-dt/1400);b.cur[0]+=(b.target[0]-b.cur[0])*k;b.cur[1]+=(b.target[1]-b.cur[1])*k;
  const dx=b.cur[0]-b.g[0],dz=b.cur[1]-b.g[1],L=Math.hypot(dx,dz),a=Math.atan2(-dz,dx),H=4.4,ux=dx/L,uz=dz/L,L1=Math.min(L-3,L*.56),L2=L-L1-1;
  const seg=(m,gm,s0,len)=>{const cx=b.g[0]+ux*(s0+len/2),cz=b.g[1]+uz*(s0+len/2);m.position.set(cx,H,cz);m.rotation.set(0,a,0);m.scale.set(len,1,1);gm.position.set(cx,H+.55,cz);gm.rotation.set(0,a,0);gm.scale.set(len*.98,1,1)};
  seg(b.t1,b.gl1,2.8,L1);seg(b.t2,b.gl2,2.8+L1-.6,L2+.6);b.cab.position.set(b.cur[0],H,b.cur[1]);b.cab.rotation.y=a;b.bel.position.set(b.cur[0]+ux*2.1,H,b.cur[1]+uz*2.1);b.bel.rotation.y=a;
  const lx=b.g[0]+ux*L*.72,lz=b.g[1]+uz*L*.72;b.leg.position.set(lx,1.6+.6,lz);b.axle.position.set(lx,.7,lz);b.axle.rotation.y=a+Math.PI/2;b.wls.forEach((w,i)=>{w.position.set(lx+Math.cos(a)*0-(i?1:-1)*Math.sin(a)*1.3*0+(i?1.2:-1.2)*Math.sin(a+Math.PI/2)*0,.55,lz);w.position.x=lx+(i?1:-1)*1.3*Math.cos(a+Math.PI/2);w.position.z=lz-(i?1:-1)*1.3*Math.sin(a+Math.PI/2);w.rotation.set(0,a+Math.PI/2,Math.PI/2)})}

/* ---------- letadla: skutečné 3D modely se skutečnými livrejemi ---------- */
const draco=new DRACOLoader().setDecoderPath('/vendor/jsm/libs/draco/');const GL=new GLTFLoader().setDRACOLoader(draco),TL_=new THREE.TextureLoader();
async function loadPlane(code,livs){const [gl,...tx]=await Promise.all([GL.loadAsync(`./a/${code}.glb`),...livs.map(u=>TL_.loadAsync('./a/'+u))]);
  for(const t of tx){t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=R.capabilities.getMaxAnisotropy()}
  const raw=gl.scene;raw.updateMatrixWorld(true);let box=new THREE.Box3().setFromObject(raw),sz=box.getSize(new THREE.Vector3()),c=box.getCenter(new THREE.Vector3());
  const V=[],v=new THREE.Vector3();raw.traverse(n=>{if(n.isMesh){const p=n.geometry.attributes.position;for(let i=0;i<p.count;i+=3){v.fromBufferAttribute(p,i).applyMatrix4(n.matrixWorld);V.push([v.x-c.x,v.y-box.min.y,v.z-c.z])}}});
  const dims=[sz.x,sz.y,sz.z],up=dims.indexOf(Math.min(...dims));const piv=new THREE.Group();piv.add(raw);raw.position.set(-c.x,-box.min.y,-c.z);const rot=new THREE.Group();rot.add(piv);
  if(up===2)piv.rotation.x=-Math.PI/2;else if(up===0)piv.rotation.z=Math.PI/2;rot.updateMatrixWorld(true);
  const V2=[];rot.traverse(n=>{if(n.isMesh){const p=n.geometry.attributes.position;for(let i=0;i<p.count;i+=3){v.fromBufferAttribute(p,i).applyMatrix4(n.matrixWorld);V2.push([v.x,v.y,v.z])}}});
  const hm=Math.max(...V2.map(p=>p[1])),fin=V2.filter(p=>p[1]>hm*.78),fx=fin.reduce((s,p)=>s+p[0],0)/fin.length,fz=fin.reduce((s,p)=>s+p[2],0)/fin.length;
  if(Math.abs(fx)>Math.abs(fz))rot.rotation.y=fx>0?Math.PI/2:-Math.PI/2;else rot.rotation.y=fz>0?0:Math.PI;rot.updateMatrixWorld(true);
  const pct=(a,p)=>{const s=a.slice().sort((x,y)=>x-y);return s[Math.min(s.length-1,Math.max(0,Math.floor(s.length*p)))]};const P0=[];rot.traverse(n=>{if(n.isMesh){const p=n.geometry.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(n.matrixWorld);P0.push([v.x,v.y,v.z])}}});
  const bx=[pct(P0.map(p=>p[0]),.001),pct(P0.map(p=>p[0]),.999)],by=[pct(P0.map(p=>p[1]),.001),pct(P0.map(p=>p[1]),.999)],bz=[pct(P0.map(p=>p[2]),.001),pct(P0.map(p=>p[2]),.999)];
  rot.traverse(n=>{if(n.isMesh){const b=new THREE.Box3().setFromObject(n);if(b.min.y>by[1]+1||b.max.y<by[0]-1||b.min.x>bx[1]+1||b.max.x<bx[0]-1||b.min.z>bz[1]+1||b.max.z<bz[0]-1)n.visible=false}});
  rot.position.set(-(bx[0]+bx[1])/2,-by[0],-(bz[0]+bz[1])/2);
  rot.traverse(n=>{if(!n.isMesh)return;n.castShadow=true;n.receiveShadow=true;for(const m of[].concat(n.material)){if(m.map&&m.map.image){const w=m.map.image.width;const t=tx.find(t=>t.image.width===w)||null;if(t){m.map=t;m.needsUpdate=true}}
    if('roughness' in m){m.roughness=.4;m.metalness=.05;m.envMapIntensity=.45}if(m.color&&!m.map){const hsl={};m.color.getHSL(hsl);if(hsl.l<.12)m.color.setHSL(hsl.h,hsl.s,.14)}}});
  const L=bz[1]-bz[0],SP=bx[1]-bx[0],HH=by[1]-by[0];const body=new THREE.Group();body.add(rot);body.rotation.order='YXZ';const root=new THREE.Group();root.add(body);S.add(root);
  const sh=blob(SP*.42,L*.95,.7);root.add(sh);const sh2=blob(SP*.9,L*.3,.35);sh2.position.z=L*.05;root.add(sh2);
  // navigační světla: levé červené, pravé zelené, bílé na ocasu, maják, záblesky
  const wy=Math.max(1.6,HH*.28),nl={l:glow(0xff2a2a,1.3),r:glow(0x2aff6a,1.3),t:glow(0xffffff,1.1),b:glow(0xff3030,1.6),bl:glow(0xff3030,1.4),sl:glow(0xffffff,2.6),sr:glow(0xffffff,2.6)};
  nl.l.position.set(-SP/2+.3,wy,L*.12);nl.r.position.set(SP/2-.3,wy,L*.12);nl.t.position.set(0,HH*.52,L/2-.3);nl.b.position.set(0,HH*.47,-L*.02);nl.bl.position.set(0,.9,-L*.05);nl.sl.position.copy(nl.l.position);nl.sr.position.copy(nl.r.position);for(const k in nl)body.add(nl[k]);nl.sl.visible=nl.sr.visible=false;
  return{root,body,L,SP,HH,nl,pitch:0,hd:0,x:0,z:0,y:0}}

/* ---------- pohyb: dráhy, rychlostní profily, plynulé natáčení ---------- */
class Path{constructor(pts){this.c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0],0,p[1])),false,'centripetal',.5);this.L=this.c.getLength()}at(d){const u=clamp(d/this.L,0,1);return[this.c.getPointAt(u),this.c.getTangentAt(u)]}}
const trap=(u,r=.25)=>{u=clamp(u,0,1);const vm=1/(1-r);return u<r?.5*vm*u*u/r:u<1-r?.5*vm*r+vm*(u-r):1-.5*vm*(1-u)*(1-u)/r};
const hdOf=(fx,fz)=>Math.atan2(-fx,-fz);const angDiff=(a,b)=>((b-a+Math.PI*3)%(Math.PI*2))-Math.PI;
function setPlane(p,x,z,hd,dt,rate=.45,back=false){p.x=x;p.z=z;const d=angDiff(p.hd,hd),mx=rate*dt/1000;p.hd+=clamp(d,-mx,mx);p.root.position.set(x,p.y,z);p.root.rotation.y=p.hd;p.body.rotation.x=p.pitch;p.body.rotation.z=p.bank||0}
const CEN=s=>-44+s/2;
// choreografie (90 s smyčka), jasně označená jako testovací
const LOOP=90;let T0=performance.now(),loopN=-1;
let A,B,C,tugC,belt,carts=[],cater,fuel,stairs,follow,tugA;
const pathB=new Path([[-230,65],[-150,65],[-70,65],[-28,60],[-6,42],[0,20],[0,-5],[0,-24.3]]);
const pushC=new Path([[90,-24.7],[90,2],[86,24],[70,35]]);
const taxiC=new Path([[70,35],[95,36],[140,40],[168,54],[183,72],[185,92],[183,108],[168,117.5],[150,118]]);
const cartPath=new Path([[-64,-10],[-64,-36],[-50,-46],[-30,-46],[-30,-12],[-44,0],[-60,0],[-64,-10]]);
function choreo(t,dt){const lt=t%LOOP;
  // A: Wizz Air na stání C4, most přisunutý, technika pracuje
  setPlane(A,-90,CEN(A.L),0,dt,9);BR[0].target=door(A);
  // B: Ryanair přijíždí za vozem follow-me, zastaví na C5, most se přisune
  {const T=27,u=lt/T,d=pathB.L*trap(u,.18),[p,tg]=pathB.at(d);B.y=0;B.pitch=0;setPlane(B,p.x,p.z,hdOf(tg.x,tg.z),dt,.5);B.vis=true;
    const fd=Math.min(pathB.L,d+34),[fp,ft]=pathB.at(fd);follow.visible=lt<T+6&&fd<pathB.L-12;follow.position.set(fp.x+(fd>=pathB.L-30?14:0),0,fp.z);follow.rotation.y=hdOf(ft.x,ft.z);
    BR[1].target=lt>T+2?door(B):BR[1].home.slice();
    stairs.visible=lt>T+12;if(stairs.visible){const k=sm(clamp((lt-T-12)/6,0,1));stairs.position.set(lerp(40,B.x+5.5,k),0,lerp(10,B.z+8,k));stairs.rotation.y=lerp(Math.PI/2,0,k)}}
  // C: airBaltic, most odjede, pushback s tahačem, pojíždění, vzlet z dráhy 24
  {const tR=4,tP=20,tX=46,BRK=50;BR[2].target=lt<tR-2?door(C):BR[2].home.slice();
    if(lt<tR){C.y=0;C.pitch=0;setPlane(C,90,CEN(C.L),0,dt,9);tugC.position.set(90,0,CEN(C.L)-C.L/2-2.6);tugC.rotation.y=Math.PI}
    else if(lt<tP){const u=(lt-tR)/(tP-tR),d=pushC.L*trap(u,.2),[p,tg]=pushC.at(d),h=hdOf(-tg.x,-tg.z);setPlane(C,p.x,p.z,h,dt,.6);const nx=-Math.sin(C.hd),nz=-Math.cos(C.hd);tugC.position.set(C.x+nx*(C.L/2+2.6),0,C.z+nz*(C.L/2+2.6));tugC.rotation.y=C.hd+Math.PI}
    else if(lt<tX){const td=lt-tP;if(td<4){const k=sm(td/4);tugC.position.set(lerp(tugC.position.x,118,k*.05),0,lerp(tugC.position.z,8,k*.05))}else{tugC.position.x=lerp(tugC.position.x,118,.02);tugC.position.z=lerp(tugC.position.z,8,.02);tugC.rotation.y=lerp(tugC.rotation.y,-Math.PI/2,.02)}
      const u=clamp((lt-tP-3)/(tX-tP-3),0,1),d=taxiC.L*trap(u,.2),[p,tg]=taxiC.at(d);setPlane(C,p.x,p.z,hdOf(tg.x,tg.z),dt,.45)}
    else if(lt<BRK+38){const ta=lt-tX;let x=150;if(ta>2){const tt=ta-2;x=150-(2.5*tt+.5*4.2*tt*tt)}const v=ta>2?2.5+4.2*(ta-2):0;
      const rot=clamp((v-34)/10,0,1),lift=Math.max(0,v-40);C.pitch=lerp(C.pitch,rot*.16,1-Math.exp(-dt/500));C.y=Math.max(0,C.y+(lift>0?Math.sin(C.pitch)*v*dt/1000:0));setPlane(C,x,118,Math.PI/2,dt,.4);C.vis=x>-320}
    C.root.visible=C.vis!==false;const strobe=lt>tX&&(lt*1000%1100)<70;C.nl.sl.visible=C.nl.sr.visible=strobe}
  // technika u A: pás, catering, cisterna, vláček vozíků
  {const a=A;belt.position.set(a.x+5,0,a.z-a.L*.22);belt.rotation.y=-Math.PI/2+.2;const ck=(Math.sin(lt/7)+1)/2;cater.position.set(a.x+5.6,0,a.z+a.L*.33);cater.rotation.y=-Math.PI/2;const [cb,cs]=cater.userData.body;cb.position.y=3.1+ck*2.2;cs.position.y=2.4+ck*2.2;
    fuel.position.set(a.x+9,0,a.z+2);fuel.rotation.y=0;const d0=(lt*4.2)%cartPath.L;carts.forEach((c,i)=>{const d=((d0-i*3.4)%cartPath.L+cartPath.L)%cartPath.L,[p,tg]=cartPath.at(d);c.position.set(p.x,0,p.z);c.rotation.y=hdOf(tg.x,tg.z)});}
  // majáky vozidel a světla letadel
  const bl=(t%900)<120;for(const o of[tugC,follow,tugA])if(o&&o.userData.beacon)o.userData.beacon.visible=bl;
  for(const p of[A,B,C]){const ph=(t+p.L*97)%1200,on=ph<90||(ph>600&&ph<690),moving=p!==A;p.nl.b.visible=p.nl.bl.visible=moving&&on}
  // smyčka: krátké roztmívání
  const f=$('fade');f.style.opacity=lt>LOOP-.8||lt<.5?1:0}
const $=id=>document.getElementById(id);
function door(p){const nx=-Math.sin(p.hd),nz=-Math.cos(p.hd),lx=-Math.cos(p.hd),lz=Math.sin(p.hd),f=p.L*.36,o=2.4;return[p.x+nx*f+lx*o,p.z+nz*f+lz*o]}

/* ---------- den a noc ---------- */
let NIGHT=Q.has('night')?1:Q.has('day')?0:(()=>{const h=new Date().getUTCHours()+1;return h<7||h>=16?1:0})(),nightV=NIGHT;
function applyLight(n){const c=new THREE.Color(),bg=c.set(0xe9e1d3).lerp(new THREE.Color(0x0f1522),n);S.background=bg.clone();S.fog.color.copy(bg);table.material.color.set(0xe4dccd).lerp(new THREE.Color(0x1b2230),n);
  hemi.intensity=lerp(.5,.5,n);hemi.color.set(0xfff6ea).lerp(new THREE.Color(0x9fb4ff),n);hemi.groundColor.set(0x8f8a7a).lerp(new THREE.Color(0x202838),n);sun.intensity=lerp(1.55,.22,n);sun.color.set(0xfff0dc).lerp(new THREE.Color(0xa9bfff),n);
  flood.intensity=lerp(0,.55,n);GLASS.emissiveIntensity=lerp(0,1.15,n);GLASS.color.set(0x6fa9bd).lerp(new THREE.Color(0x3b2a18),n);LAMP.emissiveIntensity=lerp(0,3,n);
  for(const p of POOLS)p.material.opacity=.85*n;for(const e of EDGE)e.visible=n>.3;R.toneMappingExposure=lerp(.92,1.25,n);S.environment=n>.5?null:ENV;
  for(const p of[A,B,C])if(p)for(const k in p.nl)p.nl[k].scale.setScalar(p.nl[k].userData.base*(n>.5?2:1));
  document.body.classList.toggle('night',n>.5);document.querySelector('meta[name=theme-color]').content=n>.5?'#0f1522':'#e9e1d3'}
let lastTap=0;R.domElement.addEventListener('pointerup',e=>{const t=performance.now();if(t-lastTap<300){NIGHT=1-NIGHT;paintGround(NIGHT)}lastTap=t});

/* ---------- výkon: adaptivní rozlišení, měření, pauza na pozadí ---------- */
const PERF={fr:[],ms:0,fps:0};let lastAdj=0,lastT=performance.now();const fpsEl=$('fps');if(Q.has('fps'))fpsEl.style.display='block';window.__hero=PERF;window.__dbg={R,S,sun,cam};
function adapt(t){if(t-lastAdj<1500||PERF.fr.length<30)return;lastAdj=t;const a=PERF.fr.reduce((s,x)=>s+x,0)/PERF.fr.length;PERF.fps=1000/a;
  if(a>21&&PR>1){PR=Math.max(1,PR-.25);R.setPixelRatio(PR)}else if(a<14&&PR<PRMAX){PR=Math.min(PRMAX,PR+.25);R.setPixelRatio(PR)}
  fpsEl.textContent=`${PERF.fps.toFixed(0)} fps · ${a.toFixed(1)} ms · ${PR.toFixed(2)}x`}
addEventListener('resize',()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();R.setSize(innerWidth,innerHeight)});
let running=true;document.addEventListener('visibilitychange',()=>{running=!document.hidden;if(running){lastT=performance.now();requestAnimationFrame(loop)}});

/* ---------- start ---------- */
paintGround(NIGHT);
const [pA,pB,pC]=await Promise.all([loadPlane('a320',['a320-WZZ.webp']),loadPlane('b738',['b738-RYR.webp']),loadPlane('cs300',['cs300-BTI.webp','cs300-BTI-eng.webp'])]);
A=pA;B=pB;C=pC;tugC=toy('tug');follow=toy('follow');belt=toy('belt');cater=toy('cater');fuel=toy('fuel');stairs=toy('stairs');tugA=toy('tug');tugA.position.set(-118,0,-18);tugA.rotation.y=.4;for(let i=0;i<4;i++)carts.push(toy(i?'cart':'tug'));
applyLight(nightV);$('load').style.opacity=0;setTimeout(()=>$('load').remove(),600);
function loop(t){if(!running)return;requestAnimationFrame(loop);const dt=Math.min(100,t-lastT);lastT=t;PERF.fr.push(dt);if(PERF.fr.length>90)PERF.fr.shift();
  if(Math.abs(nightV-NIGHT)>.001){nightV+=clamp(NIGHT-nightV,-dt/1500,dt/1500);applyLight(nightV)}
  choreo((t-T0)/1000,dt);for(const b of BR)placeBridge(b,dt);if(window.__rad)window.__rad.rotation.y=-t/1400;
  ctl.update();const tg=ctl.target;tg.x=clamp(tg.x,-190,190);tg.z=clamp(tg.z,-110,140);tg.y=clamp(tg.y,0,30);
  const t0=performance.now();R.render(S,cam);PERF.ms=performance.now()-t0;adapt(t)}
requestAnimationFrame(loop);
