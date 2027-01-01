// Zkušební plac pro letadla 1968: jeden stroj, nebo záběr F1. Na web nejde. ?a=klíč&cam=x,y,z&at=x,y,z&fov=34&stav={"g":0}
import * as T from 'three'
import {surroundings} from '../../src/film.js'
import {mood} from '../../src/light.js'
import {G} from '../../src/kit.js'
import {letadlo68,LETADLA68,napoj} from '../../src/ruzyne1968/letadla.js'
import * as kit from '../../src/kit.js'
import * as stroj from '../../src/stroj.js'
import * as chovani from '../../src/chovani.js'
import * as planes from '../../src/planes.js'
napoj({kit,stroj,chovani,planes})
const q=new URLSearchParams(location.search),R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(innerWidth,innerHeight);R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;document.body.append(R.domElement)
const S=new T.Scene(),C=new T.PerspectiveCamera(34,innerWidth/innerHeight,.5,3000);{const c=document.createElement('canvas');c.width=c.height=256;const k=c.getContext('2d'),i=k.createImageData(256,256);for(let p=0;p<i.data.length;p++)i.data[p]=Math.random()*255;k.putImageData(i,0,0);const o=document.createElement('canvas');o.width=o.height=256;const w=o.getContext('2d');w.filter='blur(2px)';w.drawImage(c,0,0);const t=new T.CanvasTexture(o);t.wrapS=t.wrapT=T.RepeatWrapping;G.noise.value=t}
window.N={async go(z){while(S.children.length)S.remove(S.children[0]);const noc=+(z.noc||0);G.night.value=noc;const sun=new T.DirectionalLight(noc?0x8fa4c8:0xfff1dc,noc?.25:z.slunce??2.6);const sd=new T.Vector3(...(z.sun||[-.55,.75,.45])).normalize();sun.position.copy(sd).multiplyScalar(120);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);Object.assign(sun.shadow.camera,{left:-70,right:70,top:70,bottom:-70,near:1,far:400});sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;S.add(sun,sun.target)
 const m=mood(noc?-12:z.vyska||46,{cover:z.mraky??1}),v=a=>new T.Vector3(...a);S.environment=surroundings(R,sd,{low:v(m.low),high:v(m.high),flare:v(m.flare),ground:v(m.low.map(q=>q*.42)),band:new T.Color(m.low[0]*.3,m.low[1]*.31,m.low[2]*.31),height:.05,ragged:.35,sunPower:5});S.environmentIntensity=noc?.12:.9;S.background=new T.Color(z.pozadi||(noc?0x0b0f18:0xa9bccb));const gr=new T.Mesh(new T.PlaneGeometry(1200,1200),new T.MeshStandardMaterial({color:z.zem||0x70716e,roughness:.95}));gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;if(!z.bezzeme)S.add(gr)
 const l=[];for(const a of z.letadla){const g=await letadlo68(a.k);g.position.set(a.x||0,a.y||0,a.z||0);g.rotation.y=a.hd||0;S.add(g);const u=g.userData,s=u.stroj;Object.assign(s.st,a.stav||{});if(a.kryty)u.kryty(true);if(a.detail!==false){while(!s.detailne())await new Promise(r=>setTimeout(r,60));s.setLod(0)}s.pose(true);l.push({tri:s.m.map(m=>m.geometry.index.count/3),d:u.door.toArray()})}
 C.fov=z.fov||34;if(z.orto){const w=z.orto,h=w*innerHeight/innerWidth,O=new T.OrthographicCamera(-w/2,w/2,h/2,-h/2,.1,500);O.position.set(...z.cam);O.up.set(...(z.up||[0,1,0]));O.lookAt(...z.at);R.render(S,O);R.render(S,O)}else{C.position.set(...z.cam);C.lookAt(...z.at);if(z.roll)C.rotateZ(z.roll);if(z.view)C.setViewOffset(...z.view);else C.clearViewOffset();C.updateProjectionMatrix();C.updateMatrixWorld();R.render(S,C);R.render(S,C)}return l},klice:Object.keys(LETADLA68)};document.title='plno'
