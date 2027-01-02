// Květen 1968: letadla. Vlastní seznam modelů a vlastní soubory (public/m68), z dnešní Ruzyně se bere jen stroj s kostmi, chování podvozku a klapek a světla.
// Nic dnešního odsud nevede: modul načítá až epocha 1968. Mosty, stání ani dnešní nátěry se nedědí.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js'
import LISTY from './data/letadla68.json'
import {nastavKontakt} from './kontakty.js'
import {POHLEDY,bod} from './misto.js'
import * as Pr from './provoz68.js'
// dnešní moduly se nesmí přibalit podruhé, přijdou ze stránky: napoj(D.dnes) se volá jednou před prvním letadlem
let V,G,clamp,pripravRig,pripravGeo,pocitejOkna,Stroj,lak,detail,sklo,chovani,pohyblive
export function napoj(d){({V,G,clamp}=d.kit);({pripravRig,pripravGeo,pocitejOkna,Stroj,lak,detail,sklo}=d.stroj);({chovani}=d.chovani);({pohyblive}=d.planes)}
// ---- kdo na čem létal. Klíč: typ|společnost. znacka jen u doložených strojů, jinak zůstává prázdná.
// nater: soubor nátěru; doklad: odkud je; kryty: červené kryty vstupů na stání
// flotila: stroj prokazatelně patřil společnosti, ale že v Ruzyni na jaře 1968 stál, doložené není. Věta jde na kartu doslova.
const FLOTILA='ČSA tenhle stroj v květnu 1968 opravdu měla ve flotile. Že stál zrovna tady na ploše, doložené není.' // planes.cz, článek 100026, a další seznamy v docs/1968-letadla.md
const RADA='Na letecké mapě z roku 1966 tu stojí na trávě devět malých letadel v řadě. Rozměry a tvar sedí na Brigadýry letky Agrolet, která práškovala pole. Kolik jich tu bylo v květnu 1968 a s jakými značkami, doložené není.'
export const LETADLA68={
 'L-60 Brigadýr|ČSA Agrolet|OK-MIB':{tvar:'r68-l60',nater:'l60-MIB',znacka:'OK-MIB',flotila:'Tenhle Brigadýr stál na ploše staré Ruzyně v roce 1965, je odtud barevný snímek (planes.cz 1067065). Že tu stál i v květnu 1968, doložené není.'},
 'L-200 Morava|ČSA Aerotaxi':{tvar:'r68-l200',nater:'l200-CSA',znacka:'',flotila:'Moravy aerotaxi ČSA na staré Ruzyni dokládá dobový snímek. Na tomhle místě stojí na letecké mapě z roku 1966 dvoumotorové letadlo s jejími rozměry. Jestli tu stála i v květnu 1968 a s jakou značkou, doložené není.'},
 'L-60 Brigadýr|ČSA Agrolet':{tvar:'r68-l60',nater:'l60-CSA',znacka:'',flotila:RADA},
 'Tu-104A|ČSA|OK-LDC':{tvar:'r68-tu104',nater:'tu104-CSA',znacka:'OK-LDC',doklad:'F1',kryty:true},
 'Tu-104A|ČSA|OK-LDA':{tvar:'r68-tu104',nater:'tu104-CSA-LDA',znacka:'OK-LDA',jmeno:'Praha',flotila:FLOTILA},
 'Tu-104A|ČSA|OK-NDF':{tvar:'r68-tu104',nater:'tu104-CSA-NDF',znacka:'OK-NDF',jmeno:'České Budějovice',flotila:FLOTILA,kryty:true},
 'SE-210|Air France|F-BHRN':{tvar:'r68-caravelle',nater:'caravelle-AFR',znacka:'F-BHRN',jmeno:'Gascogne',doklad:'F1'},
 'Il-62|ČSA|CCCP-86666':{tvar:'r68-il62',nater:'il62-CSA',znacka:'CCCP-86666',doklad:'H1, H2, P11'},
 'Il-18|ČSA|OK-WAJ':{tvar:'r68-il18',nater:'il18-WAJ',znacka:'OK-WAJ',flotila:FLOTILA},
 'Il-18|ČSA|OK-PAE':{tvar:'r68-il18',nater:'il18-PAE',znacka:'OK-PAE',jmeno:'Karlovy Vary',flotila:FLOTILA},
 'Il-18|ČSA|OK-OAC':{tvar:'r68-il18',nater:'il18-OAC',znacka:'OK-OAC',jmeno:'Sliač',flotila:FLOTILA},
 'Il-18|ČSA|OK-PAG':{tvar:'r68-il18',nater:'il18-PAG',znacka:'OK-PAG',flotila:FLOTILA},
 'Il-14|ČSA|OK-MCI':{tvar:'r68-il14',nater:'il14-MCI',znacka:'OK-MCI',flotila:FLOTILA+' Nátěr je podle jeho snímku z Ruzyně z roku 1969 (planes.cz 1183732).'},
 'Il-14|ČSA|OK-MCU':{tvar:'r68-il14',nater:'il14-MCU',znacka:'OK-MCU',flotila:FLOTILA},
 'Il-14|ČSA|OK-MCX':{tvar:'r68-il14',nater:'il14-MCX',znacka:'OK-MCX',flotila:FLOTILA},
 'Il-14|ČSA|OK-MCY':{tvar:'r68-il14',nater:'il14-MCY',znacka:'OK-MCY',flotila:FLOTILA},
 'Il-18|LOT':{tvar:'r68-il18',nater:'il18-LOT',znacka:''},
 'Il-18|TAROM':{tvar:'r68-il18',nater:'il18-ROT',znacka:''},
 'Il-18|Bulgarian Air Transport|LZ-BEL':{tvar:'r68-il18',nater:'il18-LZB',znacka:'LZ-BEL',doklad:'planes.cz 1007221'},
 'Il-18|Aeroflot':{tvar:'r68-il18',nater:'il18-AFL',znacka:''},
 'Tu-124|ČSA|OK-TEA':{tvar:'r68-tu124',nater:'tu124-TEA',znacka:'OK-TEA',jmeno:'Mělník',flotila:FLOTILA},
 'Tu-124|ČSA|OK-TEB':{tvar:'r68-tu124',nater:'tu124-TEB',znacka:'OK-TEB',flotila:FLOTILA},
 'Comet 4C|United Arab Airlines':{tvar:'r68-comet',nater:'comet-MSR',znacka:''},
 'SE-210|JAT|YU-AHB':{tvar:'r68-caravelle',nater:'caravelle-JAT',znacka:'YU-AHB',jmeno:'Bled',flotila:'JAT tenhle stroj v květnu 1968 opravdu měl (od února 1963, dnes stojí v muzeu v Bělehradě) a nátěr je podle jeho snímku z roku 1966. Že přiletěl do Prahy právě on, doložené není.'},
 'Tu-104A|Aeroflot':{tvar:'r68-tu104',nater:'tu104-AFL',znacka:''},
 '707|Air-India':{tvar:'r68-b707',nater:'b707-AIC',znacka:''},
 'DC-8|SAS|SE-DBE':{tvar:'r68-dc8',nater:'dc8-SAS',znacka:'SE-DBE',jmeno:'Anund Viking',doklad:'planes.cz 1007149'},
 'DC-9|KLM|PH-DNA':{tvar:'r68-dc9',nater:'dc9-KLM',znacka:'PH-DNA',jmeno:'Amsterdam',doklad:'planes.cz 1002697'},
 'Il-14|Malév':{tvar:'r68-il14',nater:'il14-MAH',znacka:''},
 'Il-18|Malév':{tvar:'r68-il18',nater:'il18-MAH',znacka:''},
 '727|Lufthansa|D-ABIO':{tvar:'r68-b727',nater:'b727-DLH',znacka:'D-ABIO',doklad:'planes.cz 1001937'},
 'Trident 1C|BEA|G-ARPU':{tvar:'r68-trident',nater:'trident-BEA',znacka:'G-ARPU',doklad:'planes.cz 1008447'},
 'Britannia 318|Cubana|CU-T668':{tvar:'r68-britannia',nater:'britannia-CUB',znacka:'CU-T668',doklad:'planes.cz 1008622'},
 'An-24|LOT|SP-LTB':{tvar:'r68-an24',nater:'an24-LOT',znacka:'SP-LTB',doklad:'planes.cz 1007177'},
 'DC-6B|Aéromaritime|F-BGOB':{tvar:'r68-dc6',nater:'dc6-AEM',znacka:'F-BGOB',doklad:'planes.cz 1007248'},
 '707|Pan Am|N759PA':{tvar:'r68-b707pa',nater:'b707-PAA',znacka:'N759PA',doklad:'planes.cz 1007504'},
 'SE-210|Sabena|OO-SRF':{tvar:'r68-caravelle',nater:'caravelle-SAB',znacka:'OO-SRF',flotila:'Sabena tenhle stroj v květnu 1968 opravdu měla (od dubna 1961 do října 1977) a létal v tomhle nátěru. Že přiletěl do Prahy právě on, doložené není.'}
}
export const vyrobniList=id=>LISTY[id]||null
const GL=new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath('/vendor/jsm/libs/draco/')),TX=new T.TextureLoader(),P=new Map(),mem=(k,f)=>{if(!P.has(k))P.set(k,f().catch(e=>{P.delete(k);throw e}));return P.get(k)},B='/m68/'
// na telefonu mají nátěry poloviční hranu, tedy čtvrtinu paměti
const MALY=Math.min(screen.width,screen.height)<700,pul=i=>{const c=document.createElement('canvas');c.width=i.width>>1;c.height=i.height>>1;const k=c.getContext('2d');k.imageSmoothingQuality='high';k.drawImage(i,0,0,c.width,c.height);return c}
const tex=(u,barva=true)=>mem(u,()=>TX.loadAsync(B+u+'.webp').then(t=>{t.flipY=false;if(MALY&&barva)t.image=pul(t.image);if(barva)t.colorSpace=T.SRGBColorSpace;t.anisotropy=barva?12:4;return t}))
const glb=u=>mem(u,()=>GL.loadAsync(B+u+'.glb').then(g=>{const o={};g.scene.traverse(x=>{if(x.isMesh)o[x.name]=x.geometry});return o}))
const geo=(id,l,J)=>mem(id+l+'g',async()=>{const g=await glb(id+'-'+l);return['lak','detail','sklo','vrtule'].filter(k=>g[k]).map(k=>{const q=pripravGeo(g[k].clone());q.boundingSphere.radius=J.L*.6;if(k==='sklo')pocitejOkna(q,.14);return q})})
// povrch se čte z vlastní mapy: zelená drsnost, modrá kovovost (leštěný plech spodku a křídel proti laku)
const kovova=(m,t,coat)=>{m.metalnessMap=m.roughnessMap=t;m.metalness=1;m.roughness=1;m.clearcoat=coat;m.clearcoatRoughness=.12;return m}
// kotouč vrtule pro dvojice motorů v různé vzdálenosti od trupu: [[x,y,r],...] od trupu ven
function vrtule68(l){const m=new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide}),f=v=>v.toFixed(3);m.onBeforeCompile=s=>{s.uniforms.night=G.night;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vOP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvOP=position;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vOP;uniform float night;').replace('#include <map_fragment>',`{vec3 k=abs(vOP.x)<${f((l[0][0]+(l[1]||l[0])[0])/2+(l[1]?0:99))}?vec3(${l[0].map(f)}):vec3(${(l[1]||l[0]).map(f)});vec2 q=vec2(abs(vOP.x)-k.x,vOP.y-k.y)/k.z;float l=length(q),a=atan(q.y,q.x),p=pow(.5+.5*cos(a*4.),6.);diffuseColor=vec4(mix(vec3(.05,.052,.058),vec3(.62,.50,.16),smoothstep(.91,.93,l)*step(l,.985))*(1.-.8*night),(.10+.15*p*(1.-.5*l))*smoothstep(.12,.2,l)*(1.-smoothstep(.985,1.,l)));}`)};m.customProgramCacheKey=()=>'vrtule68'+l.join();return m}
async function popis(z0){
 const id=z0.tvar,J=await mem(id+'j',()=>fetch(B+id+'.json').then(r=>{if(!r.ok)throw Error(id);return r.json()})),rig=await mem(id+'r',async()=>pripravRig(J))
 const[g1,at,ak,dt,dk]=await Promise.all([geo(id,1,J),tex('l/'+z0.nater),tex('l/'+z0.nater+'-kov',false),tex(J.detail),tex(J.detail+'-kov',false)])
 const mats=[await mem(z0.nater+'m',async()=>kovova(lak(at,rig,[98,99,0,0],null),ak,.55)),await mem(id+'d',async()=>kovova(detail(dt,{},rig),dk,.12)),await mem(id+'s',async()=>sklo(J.okna[0]-.5,J.trupR+.3))];if(g1[3])mats.push(await mem(id+'v',async()=>vrtule68(J.vrtule)))
 const s=new Stroj(rig,mats,[null,g1,null],J.L*.6);s.setLod(1);let plny=0;s.detailne=()=>{if(!plny){plny=1;geo(id,0,J).then(g=>{s.geos[0]=g;plny=2},()=>{plny=0})}return plny===2}
 const K=J.kola,z={zM:J.zadni,zN:J.pridove,posz:-J.L/2-J.pred,yM:c=>K.m-.0+(c-J.stoj[0])*J.zdvihm,yN:c=>K.n+(c-J.stoj[1])*J.zdvihn,kola:{m:K.rm,n:K.rn},stoj:J.stoj,m:'r68',x:J.stopa},zem=-K.m,sv=J.svetlo,ko=J.konec,d=J.dvere[0]
 return{s,z,J,L:J.L,SP:J.SP,HH:J.HH,FT:J.hrbet+zem,FB:J.bricho+zem,R:J.trupR,door:V(d.x,d.prah,d.s-J.L/2),chovani:chovani(s,z),svetla:{l:[-sv[0],sv[1],sv[2]],r:sv,t:J.zadsv,b:J.majak[0],b2:J.majak[1],s1:[-ko[0],ko[1],ko[2]],s2:ko},lampy:J.lampy}}
// letadlo jako skupina: stejné rozhraní jako makePlane v planes.js (userData.krok, blink, shine, door, L, SP), navíc zaznam, list, kryty(ano)
export async function letadlo68(klic){const z=typeof klic==='string'?LETADLA68[klic]:klic;if(!z)return null;const h=await popis(z),g=await pohyblive(h.J.typ,z.tvar,'','',h),u=g.userData
 u.zaznam=z;u.list=LISTY[z.tvar]||null;u.epocha='1968';u.mot='r68';/* bleskové stroboskopy tehdy nebyly */for(const k of['s1','s2'])u.lights[k].scale.setScalar(0);let on=null;u.kryty=a=>{if(a===on)return;on=a;h.s.skryj([...(z.pryc||[]),...(a?[]:['krytL','krytR'])])};u.kryty(false)
 // dveře a vlastní schody: 0 zavřeno, 1 otevřeno; ocasní opěra Il-62 se spouští sama
 const poloz=(k,v)=>{if(h.s.st[k]===v)return;h.s.st[k]=v;h.s.pose(true)};u.dvere=(i,v)=>poloz('d'+i,clamp(v));u.schody=v=>poloz('zad',clamp(v))
 const krok=u.krok;u.krok=(dt,o,...a)=>{krok(dt,o,...a);u.kryty(!!z.kryty&&h.chovani.rpm<.02&&(o.stoji||0)>90);if(h.J.opera){const s=h.s.st,c=(o.stoji||0)>70&&h.chovani.rpm<.02?1:0,v=s.op||0;if(v!==c)poloz('op',clamp(v+clamp(c-v,-dt/9,dt/9)))}};return g}
// jak typ nazývá řád a kontakty.js
const JMENO={'SE-210':'Caravelle'}
// místa pro pozemní obsluhu, změřená na modelech (tvar, jaký čeká nastavKontakt v kontakty.js): a od osy doprava, b od přídě, metry
export function kontakty68(){const o={};for(const id in LISTY){const l=LISTY[id];if(l.kontakt)o[JMENO[l.kontakt.typ]||l.kontakt.typ]=l.kontakt}return o}
// ---- motory pro zvuk_letadel.js: proudové motory bez obtokového větráku, hlasité a bez bzukotu lopatek, a turbovrtule AI-20. Hlasitosti jsou odhad podle sluchu a tahu.
const pr=(n,B,ot,vel,db,pocet,to=.35)=>({n,B,f:ot/60,vel,g:10**(db/20),bz:.12,to,pocet}),vrt=(n,ot,lop,db,pocet,vel=.8)=>({n,vrt:1,f:ot*lop/60,vel,g:10**(db/20),pocet})
const MOTOR={'Tu-104A':pr('rd3',30,4650,1.35,9,2),'SE-210':pr('avon',28,8000,1,6,2),'Il-62':pr('nk8',26,5350,1.25,6,4,.5),'Tu-124':pr('d20',24,8550,.95,4,2,.5),'Comet 4C':pr('avon4',28,8000,1,7,4),'DC-8':pr('jt3d',35,6800,1.15,6,4,.9),'707':pr('jt3',35,6800,1.15,6,4,.9),'DC-9':pr('jt8',30,8600,.9,5,2,.8),'Il-18':vrt('ai20',1075,4,3,4),'Il-14':vrt('as82',1130,4,2,2,.7),
 '727':pr('jt8',30,8600,.9,5,3,.8),'Trident 1C':pr('spey',28,8500,.95,6,3,.6),'Britannia 318':vrt('proteus',960,4,1,4),'An-24':vrt('ai24',1245,4,2,2),'L-60 Brigadýr':vrt('m208',2500,2,-8,1,.5),'L-200 Morava':vrt('m337',2500,2,-6,2,.5),'DC-6B':vrt('r2800',1150,3,4,4,.7),'r68-b707pa':pr('jt4',34,6400,1.25,8,4,.45)}
// ---- kdo jezdí po staré Ruzyni: smyčka z provoz68.js, žádný řád a žádné hodiny. Letadla jsou i v D.planes, takže je slyší dnešní zvuk.
const F1=POHLEDY.f1.utc,je=k=>!!LETADLA68[k],delka=k=>LISTY[LETADLA68[k].tvar].delka,PREDEM=70
const STAV={'po přistání':'pojíždí na stání','k odletu':'pojíždí ke startu'},stavSlovy=s=>!s?'':s.co==='stojí'?s.odjezd<60?'čeká na odlet':'stojí':STAV[s.co]||s.co
export class Letadla68{
 constructor(D,group){napoj(D.dnes);/* místa pro obsluhu změřená na modelech místo odhadů */{const k=kontakty68();k['Tu-104']=k['Tu-104A'];for(const t in k)nastavKontakt(t,k[t])}
  this.D=D;this.g=new T.Group();this.g.name='letadla1968';group.add(this.g);this.l=new Map();this.t=Pr.VSTUP;this.cas=null;this.stoji=[]
  Pr.ODSTAVENE.forEach(([k,s,q,smer],i)=>{if(je(k))this.pridej('o'+i,k,g=>{const L=g.userData.L/2,n=smer?[s,q]:bod(s,q),z=bod(s,q+1),f=smer||[n[0]-z[0],n[1]-z[1]];g.position.set(n[0]-f[0]*L,0,n[1]-f[1]*L);g.rotation.y=Math.atan2(-f[0],-f[1]);g.visible=true})})}
 pridej(id,k,po){const o={k,g:null};this.l.set(id,o);letadlo68(k).then(g=>{if(this.l.get(id)!==o)return uvolni(this.l);g.visible=false;g.userData.motor=MOTOR[LETADLA68[k].tvar]||MOTOR[LISTY[LETADLA68[k].tvar].typ];g.userData.klic68=k;this.g.add(g);this.D.planes.set('r'+id,g);o.g=g;po?.(g);this.zmena=1},e=>{console.warn('letadlo 1968',k,e);this.l.delete(id)})}
 uber(id){const o=this.l.get(id);if(!o)return;this.l.delete(id);this.D.planes.delete('r'+id);o.g?.removeFromParent();uvolni(this.l);this.zmena=1}
 // co je právě vidět: [{id, klic, co, stav, misto, g, stoji, odjezd}] pro obsluhu, popisky a kameru. stav je věta pro lidi.
 seznam(){return[...this.l].filter(([id,o])=>o.g?.visible).map(([id,o])=>({id:'r'+id,klic:o.k,zaznam:LETADLA68[o.k],g:o.g,...(typeof id==='number'?{misto:Pr.let68(id,delka(o.k)).m,co:o.s?.co,stav:stavSlovy(o.s),stoji:o.s?.stoji,odjezd:o.s?.odjezd}:{misto:'odstavené',co:'stojí',stav:'odstavené',stoji:999})}))}
 krok(dt,cas){if(cas!==this.cas){this.cas=cas;if(cas===F1)this.t=Pr.VSTUP}this.t+=dt;const t=this.t,C=this.D.C,K=Pr.KROK,noc=G.night.value;let z=this.zmena||0;this.zmena=0
  const j0=Math.floor(t/K)-Pr.PORADI.length-5,j1=Math.floor((t+PREDEM+Pr.NA_PRISTANI)/K);for(const id of[...this.l.keys()])if(typeof id==='number'&&(id<j0||id>j1))this.uber(id)
  for(let j=j0;j<=j1;j++){const k=Pr.kdo(j,je),L=delka(k),f=Pr.let68(j,L);if(t>f.konec){this.uber(j);continue}if(!this.l.has(j))this.pridej(j,k)
   const o=this.l.get(j),g=o?.g;if(!g)continue;const s=o.s=Pr.stav(j,t,L);if(!s){g.visible=false;continue}g.visible=true;const ry=Math.atan2(-s.dx,-s.dz);if(s.v>.05||Math.abs(g.position.x-s.x)+Math.abs(g.position.z-s.z)>.01)z=1;g.position.set(s.x,s.y,s.z);g.rotation.y=ry;this.hyb(g,dt,t,{y:s.y,gnd:s.y<=.02,v:s.v,vr:s.vr||0,hd:ry,drah:!!s.drah,stoji:s.stoji||0,motory:s.co==='stojí'?s.stoji<9||s.odjezd<38?1:0:null,pitch:s.pitch},C,noc,s)}
  // odstavená letadla: kotouč běžící vrtule se nekreslí vůbec a malá letadla vrhají stín jen zblízka (řada na trávě jinak zbytečně zatěžuje telefon)
  for(const[id,o]of this.l)if(typeof id!=='number'&&o.g){const u=o.g.userData,m=u.stroj.m;if(m[3])m[3].visible=false;if(u.L<9){const b=C.position.distanceToSquared(o.g.position)<32400;m[0].castShadow=m[1].castShadow=b}}
  for(const[id,o]of this.l)if(typeof id!=='number'&&o.g)this.hyb(o.g,dt,t,{y:0,gnd:true,v:0,vr:0,hd:o.g.rotation.y,stoji:999,motory:0,pitch:0},C,noc,{co:'stojí',stoji:999})
  return!!z}
 hyb(g,dt,t,o,C,noc,s){const u=g.userData;u.krok(dt,o,C.position,C.fov,innerHeight);u.blink(t+g.id%7,{nav:noc>.3||!o.gnd,beacon:o.v>.5||!o.gnd||s.odjezd<38,strobe:false});u.shine(!o.gnd||o.drah&&o.v>1?2:o.v>1&&noc>.3?1:0,C.position,noc,C.fov);if(u.stroj.st.zad!=null||u.zaznam.tvar==='r68-caravelle'){const c=s.co==='stojí'&&s.stoji>14&&!(s.odjezd<55)?1:0,v=u.stroj.st.zad||0;if(v!==c)u.schody(v+clamp(c-v,-dt/7,dt/7))}}
 pryc(){for(const id of[...this.l.keys()])this.uber(id);this.g.removeFromParent();uklid()}}
// nátěr nebo tvar, který už na ploše nikdo nemá, pustit z paměti (jeden nátěr zabere v grafické paměti desítky MB)
function uvolni(l){const t=new Set(),n=new Set();for(const o of l.values()){const z=LETADLA68[o.k];t.add(z.tvar);n.add(z.nater)}
 for(const z of Object.values(LETADLA68)){const ven=[];if(!n.has(z.nater))ven.push(z.nater+'m','l/'+z.nater,'l/'+z.nater+'-kov');if(!t.has(z.tvar))for(const x of['0g','1g','d','s','v','-0','-1','-det','-det-kov'])ven.push(z.tvar+x)
  for(const k of ven){const f=P.get(k);if(f){P.delete(k);f.then(smaz,()=>0)}}}}
const smaz=x=>{if(x&&typeof x==='object'){if(x.dispose)x.dispose();else if(Array.isArray(x)||Object.getPrototypeOf(x)===Object.prototype)Object.values(x).forEach(smaz)}}
// návrat do dneška: modely a nátěry 1968 z paměti pryč
function uklid(){for(const f of P.values())f.then(smaz,()=>0);P.clear()}
