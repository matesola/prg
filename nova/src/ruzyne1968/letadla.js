// Květen 1968: letadla. Vlastní seznam modelů a vlastní soubory (public/m68), z dnešní Ruzyně se bere jen stroj s kostmi, chování podvozku a klapek a světla.
// Nic dnešního odsud nevede: modul načítá až epocha 1968. Mosty, stání ani dnešní nátěry se nedědí.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js'
import LISTY from './data/letadla68.json'
import RAD from './data/pohyby.json'
import UDALOST from './data/udalost.json'
import * as Rad from './rad.js'
import {nastavKontakt} from './kontakty.js'
import {STANI,POHLEDY} from './misto.js'
// dnešní moduly se nesmí přibalit podruhé, přijdou ze stránky: napoj(D.dnes) se volá jednou před prvním letadlem
let V,G,clamp,pripravRig,pripravGeo,pocitejOkna,Stroj,lak,detail,sklo,chovani,pohyblive
export function napoj(d){({V,G,clamp}=d.kit);({pripravRig,pripravGeo,pocitejOkna,Stroj,lak,detail,sklo}=d.stroj);({chovani}=d.chovani);({pohyblive}=d.planes)}
// ---- kdo na čem létal. Klíč: typ|společnost. znacka jen u doložených strojů, jinak zůstává prázdná.
// nater: soubor nátěru; doklad: odkud je; kryty: červené kryty vstupů na stání
export const LETADLA68={
 'Tu-104A|ČSA|OK-LDC':{tvar:'r68-tu104',nater:'tu104-CSA',znacka:'OK-LDC',doklad:'F1',kryty:true},
 'Tu-104A|ČSA':{tvar:'r68-tu104',nater:'tu104-CSA0',znacka:''},
 'SE-210|Air France|F-BHRN':{tvar:'r68-caravelle',nater:'caravelle-AFR',znacka:'F-BHRN',jmeno:'Gascogne',doklad:'F1'},
 'Il-62|ČSA|CCCP-86666':{tvar:'r68-il62',nater:'il62-CSA',znacka:'CCCP-86666',doklad:'H1, H2, P11'},
 'Il-18|ČSA':{tvar:'r68-il18',nater:'il18-CSA',znacka:''},
 'Il-18|LOT':{tvar:'r68-il18',nater:'il18-LOT',znacka:''},
 'Il-18|TAROM':{tvar:'r68-il18',nater:'il18-ROT',znacka:''},
 'Il-18|Balkan':{tvar:'r68-il18',nater:'il18-LZB',znacka:''},
 'Il-18|Aeroflot':{tvar:'r68-il18',nater:'il18-AFL',znacka:''},
 'Tu-124|ČSA':{tvar:'r68-tu124',nater:'tu124-CSA',znacka:''},
 'Comet 4C|United Arab Airlines':{tvar:'r68-comet',nater:'comet-MSR',znacka:''},
 'SE-210|JAT':{tvar:'r68-caravelle',nater:'caravelle-JAT',znacka:'',odhad:'nátěr podle snímků ze začátku 70. let'},
 'Tu-104A|Aeroflot':{tvar:'r68-tu104',nater:'tu104-AFL',znacka:''}
}
export const vyrobniList=id=>LISTY[id]||null
const GL=new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath('/vendor/jsm/libs/draco/')),TX=new T.TextureLoader(),P=new Map(),mem=(k,f)=>{if(!P.has(k))P.set(k,f().catch(e=>{P.delete(k);throw e}));return P.get(k)},B='/m68/'
const tex=(u,barva=true)=>mem(u,()=>TX.loadAsync(B+u+'.webp').then(t=>{t.flipY=false;if(barva)t.colorSpace=T.SRGBColorSpace;t.anisotropy=barva?12:4;return t}))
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
// ---- řád → model. Chybějící typ nebo společnost vrátí null: stroj zůstane jen na tabuli, jiným typem se nenahrazuje.
const TYP={Caravelle:'SE-210','Tu-104':'Tu-104A'}
export function klicPro(typ,spolecnost,znacka){const t=(TYP[typ]||typ)+'|'+spolecnost;return znacka&&LETADLA68[t+'|'+znacka]?t+'|'+znacka:LETADLA68[t]?t:null}
// ---- kdo stojí na ploše v okamžiku epochy. Záběr F1 má svoji doloženou dvojici, jinak rozhoduje řád (rad.js) a volná stání (misto.js).
// Zatím jen stání: přistání, pojíždění a vzlety přijdou, až v epoše poběží čas.
const F1=[['SE-210|Air France|F-BHRN','A1'],['Tu-104A|ČSA|OK-LDC','B1']],SPAN=t=>{const k=kontakty68();return(k[t]||k[t+'A'])?.S||0}
export class Letadla68{
 constructor(D,group){napoj(D.dnes);/* místa pro obsluhu změřená na modelech místo odhadů */{const k=kontakty68();k['Tu-104']=k['Tu-104A'];for(const t in k)nastavKontakt(t,k[t])}this.D=D;this.g=new T.Group();this.g.name='letadla1968';group.add(this.g);this.l=new Map();this.chce=new Map();this.cas=null;this.dny=new Map()}
 // den z řádu: {P: pobyty, kde: Map(id → stání), kolize}
 den(day,vrstvy='A'){const k=day+vrstvy;if(!this.dny.has(k)){const P=Rad.pobyty(RAD,UDALOST,day,vrstvy),q=Rad.stani(P,STANI,SPAN);this.dny.set(k,{P,kde:q.m,kolize:q.kolize})}return this.dny.get(k)}
 plan(cas){if(cas===POHLEDY.f1.utc)return F1;const d=new Date(cas+36e5).toISOString(),{P,kde}=this.den(d.slice(0,10));return Rad.naPlose(P,Rad.vterin(cas)).map(p=>[klicPro(p.typ,p.spolecnost,p.imatrikulace),kde.get(p.id)]).filter(q=>q[0]&&q[1])}
 nastav(seznam){const c=new Map(seznam.map(([k,s])=>[k+'@'+s,[k,s]]));this.chce=c;for(const[k,g]of this.l)if(!c.has(k)){g?.removeFromParent();this.l.delete(k)}
  for(const[id,[k,s]]of c)if(!this.l.has(id)){this.l.set(id,null);letadlo68(k).then(g=>{if(!this.chce.has(id)||this.pryc_){this.l.delete(id);return}const q=STANI.find(z=>z.id===s),L=g.userData.L/2;g.position.set(q.N[0]-q.f[0]*L,0,q.N[1]-q.f[1]*L);g.rotation.y=Math.atan2(-q.f[0],-q.f[1]);g.userData.stani=s;this.g.add(g);this.l.set(id,g);this.zmena=1},e=>{this.l.delete(id);this.chce.delete(id);console.warn('letadlo 1968',k,e)})}}
 krok(dt,cas){if(cas!==this.cas){this.cas=cas;this.nastav(this.plan(cas))}const C=this.D.C;let z=this.zmena||0;this.zmena=0;for(const g of this.l.values())if(g){const u=g.userData,l=u.stroj.lod;u.krok(dt,{y:0,gnd:true,v:0,vr:0,hd:g.rotation.y,stoji:999,motory:0,pitch:0},C.position,C.fov,innerHeight);if(u.stroj.lod!==l)z=1}return!!z}
 pryc(){this.pryc_=1;this.g.removeFromParent();uklid()}}
// návrat do dneška: modely a nátěry 1968 z paměti pryč
function uklid(){for(const f of P.values())f.then(v=>{const z=x=>{if(x&&typeof x==='object'){if(x.dispose)x.dispose();else if(Array.isArray(x)||Object.getPrototypeOf(x)===Object.prototype)Object.values(x).forEach(z)}};z(v)},()=>0);P.clear()}
