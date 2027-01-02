// Vrtulník EC135 (Kryštof 01, Letecká služba Policie ČR). Tvar a nátěr vyrábí nova/tools/letadla/vrtulnik.py z modelu FlightGear (GPL v2).
// Pro zbytek aplikace se chová jako letadlo (stejné userData), jen místo podvozku a klapek má dva rotory.
// Rotor v otáčkách se kreslí jako na filmu: listy se zdánlivě pomalu otáčejí a přes ně leží průsvitný kotouč.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js'
import {V,clamp} from './kit.js'
const GL=new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath('/vendor/jsm/libs/draco/')),PAM=new Map(),jednou=(k,f)=>{if(!PAM.has(k))PAM.set(k,f());return PAM.get(k)}
const tvar=l=>jednou('g'+l,()=>GL.loadAsync(`/m4/vrt-ec135-${l}.glb`).then(g=>{const o={};g.scene.traverse(m=>{if(m.isMesh){m.geometry.computeBoundingSphere();o[m.name]=m.geometry}});return o}))
const popis=()=>jednou('j',()=>fetch('/m4/vrt-ec135.json').then(r=>r.json()))
const nater=()=>jednou('t',()=>new T.TextureLoader().loadAsync('/m4/vrt-ec135.webp').then(t=>{t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}))
const stin=()=>jednou('s',()=>{const c=document.createElement('canvas');c.width=c.height=64;const q=c.getContext('2d'),g=q.createRadialGradient(32,32,1,32,32,32);g.addColorStop(0,'rgba(0,0,0,.85)');g.addColorStop(.45,'rgba(0,0,0,.45)');g.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=g;q.fillRect(0,0,64,64);return new T.CanvasTexture(c)})
const kotouc=()=>jednou('k',()=>{const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d'),g=q.createRadialGradient(128,128,6,128,128,127);for(const[r,a]of[[0,0],[.1,.5],[.5,.3],[.9,.3],[.965,.55],[1,0]])g.addColorStop(r,`rgba(34,36,40,${a})`);q.fillStyle=g;q.fillRect(0,0,256,256);return new T.CanvasTexture(c)})
// imatrikulace na kýlu: červená s bílým obrysem, po obou stranách čtená zleva doprava
function znacka(reg){const c=document.createElement('canvas');c.width=512;c.height=128;const q=c.getContext('2d');q.font='bold 96px Arial, Helvetica, sans-serif';q.textAlign='center';q.textBaseline='middle';q.lineJoin='round';q.lineWidth=12;q.strokeStyle='#f4f5f6';q.strokeText(reg,256,68,490);q.fillStyle='#d3141c';q.fillText(reg,256,68,490);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const k=(a,b,dt,s)=>a+clamp(b-a,-dt/s,dt/s),hlad=(a,b,dt,t)=>a+(b-a)*(1-Math.exp(-dt/t)),NIC=()=>{}
export async function vrtulnik(type,air,reg,{NAV,BALL,beam,zaridSvetla}){
 const[J,g1,mapa]=await Promise.all([popis(),tvar(1),nater()]),root=new T.Group(),body=new T.Group();body.rotation.order='YXZ';root.add(body)
 const lak=jednou('ml',()=>new T.MeshPhysicalMaterial({map:mapa,roughness:.36,clearcoat:.55,clearcoatRoughness:.2})),sklo=jednou('ms',()=>new T.MeshPhysicalMaterial({color:0x0b1016,roughness:.06,metalness:.2,clearcoat:1,clearcoatRoughness:.03})),kov=jednou('mk',()=>new T.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:.35}))
 const listy=new T.MeshStandardMaterial({vertexColors:true,roughness:.6,metalness:.2,transparent:true}),disk=new T.MeshBasicMaterial({map:kotouc(),transparent:true,depthWrite:false,side:T.DoubleSide,opacity:0,fog:true})
 const M={},dil=(n,m,kam,stin)=>{const o=new T.Mesh(g1[n],m);o.castShadow=!!stin;o.receiveShadow=true;o.raycast=NIC;kam.add(o);M[n]=o;return o}
 dil('telo',lak,body,1);dil('sklo',sklo,body);dil('kov',kov,body)
 const rot=new T.Group(),hlava=new T.Group();rot.position.set(J.rotor[0],J.rotor[1],J.rotor[2]);rot.rotation.x=J.rotor[3]*Math.PI/180;rot.add(hlava);body.add(rot);dil('rotor',listy,hlava,1)
 const d1=new T.Mesh(new T.CircleGeometry(J.polomer,56).rotateX(-Math.PI/2),disk);d1.position.y=.02;d1.raycast=NIC;d1.renderOrder=4;rot.add(d1)
 const zad=new T.Group();zad.position.set(...J.zadni);body.add(zad);dil('zadni',listy,zad);const d2=new T.Mesh(new T.CircleGeometry(J.polomerZ,28).rotateY(Math.PI/2),disk);d2.raycast=NIC;d2.renderOrder=4;zad.parent.add(d2);d2.position.copy(zad.position)
 if(reg){const m=new T.MeshBasicMaterial({map:znacka(reg),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});for(const[x,ry]of[[-.102,-Math.PI/2],[.027,Math.PI/2]]){const q=new T.Mesh(new T.PlaneGeometry(.84,.21),m);q.position.set(x,3.75,6.10);q.rotation.y=ry;q.raycast=NIC;body.add(q)}}
 // stín dotyku pod trupem a lyžinami (velká letadla ho mají spočítaný předem v nova/tools/dotyk, tady stačí měkká skvrna)
 const skvrna=new T.Mesh(new T.PlaneGeometry(3.4,8.6).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:stin(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8,opacity:.5}));skvrna.position.set(0,.02,.9);skvrna.raycast=NIC;skvrna.renderOrder=-.4;root.add(skvrna)
 const box=new T.Mesh(new T.BoxGeometry(1.8,3.2,10),new T.MeshBasicMaterial({visible:false}));box.position.set(0,1.8,1.8);root.add(box)
 const ball=(m,p,q=1)=>{const o=new T.Mesh(BALL,m);o.position.set(...p);o.scale.setScalar(q);body.add(o);return o}
 const lights={l:ball(NAV.l,[-1.45,2.29,4.3],.5),r:ball(NAV.r,[1.45,2.29,4.3],.5),t:ball(NAV.t,[-.05,4.25,6.84],.5),b:ball(NAV.b,[-.05,4.33,6.6],.7),b2:ball(NAV.b,[0,.78,-.4],.7),s1:ball(NAV.s,[-1.45,2.29,4.3],.6),s2:ball(NAV.s,[1.45,2.29,4.3],.6)},beams=[beam(body,-.3,1.0,-2.9),beam(body,.3,1.0,-2.9),beam(body,0,1.45,-3.15)]
 const st={rpm:0,a:0,az:0,p:0,r:0,lod:1,plny:0},c={rpm:0,tah:.35,zem:true,pristava:false,dosed:0,stoji:999,S:{},prvni:true},stred=V(0,2.2,0),q=V()
 const ud=root.userData={feet:null,tpl:{L:J.L,SP:J.SP,HH:J.HH,FT:J.FT,FB:J.FB,R:J.R},body,lights,code:'ec135',typ:type,L:J.L,SP:J.SP,door:V(-.8,1.1,-1),vrtulnik:true,chovani:c,motor:{n:'ec135',vrt:1,f:26.3,vel:.75,g:10**(-5/20),pocet:2}}
 ud.krok=(dt,o,cam,fov,H)=>{const vzduch=!o.gnd&&o.y>.12;if(c.prvni){c.prvni=false;st.rpm=vzduch||o.v>.5?1:0}
  // rotor: roztočí se čtvrt minuty před vzletem (obraz běží o půl minuty pozadu, takže se to ví), po dosednutí minutu dobíhá
  const bezi=vzduch||o.v>.5||o.za!=null&&o.za<16||st.rpm>.2&&(o.stoji||0)<50;st.rpm=k(st.rpm,bezi?1:0,dt,bezi?13:36)
  const w=st.rpm<.3?st.rpm*41:12.3-6*clamp((st.rpm-.3)/.5);st.a=(st.a+w*dt)%(2*Math.PI);hlava.rotation.y=st.a;st.az=(st.az+Math.min(st.rpm*120,33)*dt)%(2*Math.PI);zad.rotation.x=st.az
  const f=clamp((st.rpm-.25)/.5);listy.opacity=1-.5*f;disk.opacity=.95*f;d1.visible=d2.visible=f>.01
  // náklon: trup se kýve kolem těžiště, ne kolem lyžin
  st.p=hlad(st.p,vzduch?o.pitch||0:0,dt,.45);st.r=hlad(st.r,vzduch?o.klon||0:0,dt,.45);body.rotation.x=st.p;body.rotation.z=-st.r;q.copy(stred).applyEuler(body.rotation);body.position.copy(stred).sub(q)
  skvrna.visible=!vzduch;
  c.rpm=st.rpm;c.zem=!vzduch;c.stoji=st.rpm<.25?999:o.stoji||0;c.tah=hlad(c.tah,vzduch?.6+.4*clamp(Math.abs(o.vr||0)/900+(o.v||0)/70):.35,dt,1.2)
  const d=q.copy(cam).sub(root.position).length(),px=J.L/(d*2*Math.tan(fov*Math.PI/360))*H;ud.px=px;const chci=px>260?0:1
  if(chci===0&&!st.plny){st.plny=1;tvar(0).then(g=>{st.g0=g;st.plny=2})}const l=chci===0&&st.plny===2?0:1;if(l!==st.lod){st.lod=l;const g=l?g1:st.g0;for(const n in M)M[n].geometry=g[n]}}
 zaridSvetla(root,lights,beams);ud.blink(0,{});ud.krok(0,{gnd:true,y:0,v:0,stoji:999},V(0,50,200),34,800);return root}
