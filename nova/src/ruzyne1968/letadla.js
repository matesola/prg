// Květen 1968: letadla. Vlastní seznam modelů a vlastní soubory (public/m68), z dnešní Ruzyně se bere jen stroj s kostmi, chování podvozku a klapek a světla.
// Nic dnešního odsud nevede: modul načítá až epocha 1968. Mosty, stání ani dnešní nátěry se nedědí.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js'
import {V,clamp} from '../kit.js'
import {pripravRig,pripravGeo,pocitejOkna,Stroj,lak,detail,sklo,vrtule} from '../stroj.js'
import {chovani} from '../chovani.js'
import {pohyblive} from '../planes.js'
import LISTY from './data/letadla68.json'
// ---- kdo na čem létal. Klíč: typ|společnost. znacka jen u doložených strojů, jinak zůstává prázdná.
// nater: soubor nátěru; doklad: odkud je; kryty: červené kryty vstupů na stání
export const LETADLA68={
 'Tu-104A|ČSA|OK-LDC':{tvar:'r68-tu104',nater:'tu104-CSA',znacka:'OK-LDC',doklad:'F1',kryty:true},
 'SE-210|Air France|F-BHRN':{tvar:'r68-caravelle',nater:'caravelle-AFR',znacka:'F-BHRN',jmeno:'Gascogne',doklad:'F1'},
 'Il-62|ČSA|CCCP-86666':{tvar:'r68-il62',nater:'il62-CSA',znacka:'CCCP-86666',doklad:'H1, H2, P11'}
}
export const vyrobniList=id=>LISTY[id]||null
const GL=new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath('/vendor/jsm/libs/draco/')),TX=new T.TextureLoader(),P=new Map(),mem=(k,f)=>{if(!P.has(k))P.set(k,f().catch(e=>{P.delete(k);throw e}));return P.get(k)},B='/m68/'
const tex=(u,barva=true)=>mem(u,()=>TX.loadAsync(B+u+'.webp').then(t=>{t.flipY=false;if(barva)t.colorSpace=T.SRGBColorSpace;t.anisotropy=barva?12:4;return t}))
const glb=u=>mem(u,()=>GL.loadAsync(B+u+'.glb').then(g=>{const o={};g.scene.traverse(x=>{if(x.isMesh)o[x.name]=x.geometry});return o}))
const geo=(id,l,J)=>mem(id+l+'g',async()=>{const g=await glb(id+'-'+l);return['lak','detail','sklo','vrtule'].filter(k=>g[k]).map(k=>{const q=pripravGeo(g[k].clone());q.boundingSphere.radius=J.L*.6;if(k==='sklo')pocitejOkna(q,.14);return q})})
// povrch se čte z vlastní mapy: zelená drsnost, modrá kovovost (leštěný plech spodku a křídel proti laku)
const kovova=(m,t,coat)=>{m.metalnessMap=m.roughnessMap=t;m.metalness=1;m.roughness=1;m.clearcoat=coat;m.clearcoatRoughness=.12;return m}
async function popis(z0){
 const id=z0.tvar,J=await mem(id+'j',()=>fetch(B+id+'.json').then(r=>{if(!r.ok)throw Error(id);return r.json()})),rig=await mem(id+'r',async()=>pripravRig(J))
 const[g1,at,ak,dt,dk]=await Promise.all([geo(id,1,J),tex('l/'+z0.nater),tex('l/'+z0.nater+'-kov',false),tex(J.detail),tex(J.detail+'-kov',false)])
 const mats=[await mem(z0.nater+'m',async()=>kovova(lak(at,rig,[98,99,0,0],null),ak,.55)),await mem(id+'d',async()=>kovova(detail(dt,{},rig),dk,.12)),await mem(id+'s',async()=>sklo(J.okna[0]-.5,J.trupR+.3))];if(g1[3])mats.push(await mem(id+'v',async()=>vrtule(rig)))
 const s=new Stroj(rig,mats,[null,g1,null],J.L*.6);s.setLod(1);let plny=0;s.detailne=()=>{if(!plny){plny=1;geo(id,0,J).then(g=>{s.geos[0]=g;plny=2},()=>{plny=0})}return plny===2}
 const K=J.kola,z={zM:J.zadni,zN:J.pridove,posz:-J.L/2-J.pred,yM:c=>K.m-.0+(c-J.stoj[0])*J.zdvihm,yN:c=>K.n+(c-J.stoj[1])*J.zdvihn,kola:{m:K.rm,n:K.rn},stoj:J.stoj,m:'r68',x:J.stopa},zem=-K.m,sv=J.svetlo,ko=J.konec,d=J.dvere[0]
 return{s,z,J,L:J.L,SP:J.SP,HH:J.HH,FT:J.hrbet+zem,FB:J.bricho+zem,R:J.trupR,door:V(d.x,d.prah,d.s-J.L/2),chovani:chovani(s,z),svetla:{l:[-sv[0],sv[1],sv[2]],r:sv,t:J.zadsv,b:J.majak[0],b2:J.majak[1],s1:[-ko[0],ko[1],ko[2]],s2:ko},lampy:J.lampy}}
// letadlo jako skupina: stejné rozhraní jako makePlane v planes.js (userData.krok, blink, shine, door, L, SP), navíc zaznam, list, kryty(ano)
export async function letadlo68(klic){const z=typeof klic==='string'?LETADLA68[klic]:klic;if(!z)return null;const h=await popis(z),g=await pohyblive(h.J.typ,z.tvar,'','',h),u=g.userData
 u.zaznam=z;u.list=LISTY[z.tvar]||null;u.epocha='1968';u.mot='r68';/* bleskové stroboskopy tehdy nebyly */for(const k of['s1','s2'])u.lights[k].scale.setScalar(0);let on=null;u.kryty=a=>{if(a===on)return;on=a;h.s.skryj([...(z.pryc||[]),...(a?[]:['krytL','krytR'])])};u.kryty(false)
 // dveře a vlastní schody: 0 zavřeno, 1 otevřeno; ocasní opěra Il-62 se spouští sama
 const poloz=(k,v)=>{if(h.s.st[k]===v)return;h.s.st[k]=v;h.s.pose(true)};u.dvere=(i,v)=>poloz('d'+i,clamp(v));u.schody=v=>poloz('zad',clamp(v))
 const krok=u.krok;u.krok=(dt,o,...a)=>{krok(dt,o,...a);u.kryty(!!z.kryty&&h.chovani.rpm<.02&&(o.stoji||0)>90);if(h.J.opera){const s=h.s.st,c=(o.stoji||0)>70&&h.chovani.rpm<.02?1:0,v=s.op||0;if(v!==c)poloz('op',clamp(v+clamp(c-v,-dt/9,dt/9)))}};return g}
// místa pro pozemní obsluhu, změřená na modelech (tvar, jaký čeká nastavKontakt v kontakty.js): a od osy doprava, b od přídě, metry
export function kontakty68(){const o={};for(const id in LISTY){const l=LISTY[id];if(l.kontakt)o[l.kontakt.typ]=l.kontakt}return o}
