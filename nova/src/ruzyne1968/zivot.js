// Život na ploše v květnu 1968: kreslí to, co spočítá plocha.js (stroje, kufry, lidi) k letadlům, která zrovna stojí (letadla.js, provoz68.js), a návštěvníky za zábranou.
//   const z=await zivot68(D,group,letadla,misto); z.krok(dt); z.pred(kamera,výška); z.pryc()
import {Matrix4,Vector3,Group,Color} from 'three'
import {plocha,predem} from './plocha.js'
import {Park,dvirka} from './technika68.js'
import {Mesto68} from './auta68.js'
import POHYBY from './data/pohyb68.json'
// co je z pramene a co je režie: pro rozhraní, ať to člověk pozná
export const PUVOD={dolozene:'Linka 119 tu měla konečnou, Karosa ŠM 11 č. 5035 i tabule Stanice autobusů jsou podle snímku z Archivu DP (kolem roku 1966), auta u vchodu podle snímku ze 60. let. Schody, skříně s nápisem ČSA, plošinové vozíky s kufry, vysokozdvižný vozík a světlý vůz stojí u letadel na fotografii F1 (Míla Daniel, květen 1968, CC BY-SA 4.0), barvy oblečení obsluhy také.',rezie:'Trasy, pořadí, časy, interval autobusu, počty lidí a aut, střih oblečení, nošení kufrů do Il-14 a návštěvníci za zábranou jsou inscenované. Rozměry techniky jsou odhad z fotografie.'}
const pohyby=(J,P)=>{const b=Uint8Array.from(atob(POHYBY.radky),c=>c.charCodeAt(0)),q=new Int16Array(b.buffer),o=P.length/91,V=new Int16Array(P.length+q.length);V.set(P);V.set(q,P.length);for(const k of POHYBY.klipy)J.klipy.push({...k,od:k.od+o});return V}
const KROK={chuze:1.45,chuze2:1.35}
// oblečení obsluhy podle F1: muži u vozíků v šedém, u schodů v bílém, dva u podvozku Caravelly v šedohnědém, všichni v jednom tónu a tmavých botách. Vlastní postavy r68/obsluha (tools/ruzyne1968/obsluha).
// Cestující jen z dobově použitelných střihů dnešní sady.
const SEDA=['#85888a','#95989a','#75797b','#a1a5a7'],BILA=['#dedcd2','#d2d1c8'],KHAKI=['#77705f','#6b6658'],KAB=['#4a4238','#2b3040','#6b6f76','#8c7b62','#3a3d44','#5b4a3a','#223a5e'],STRIH=['pan2','pani2','pan2','pani3','pani4']
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return()=>{h^=h<<13;h^=h>>>17;h^=h<<5;return(h>>>0)/4294967296}}
export async function zivot68(D,group,letadla,misto){const{PRO_STIN,G}=D.dnes.kit,n0=PRO_STIN.length,lide=await D.dnes.lide.nacti(group,200,pohyby),obsluha=await D.dnes.lide.sada(lide,group,90,'/nova/r68/obsluha');for(const f of predem()){f();await new Promise(r=>setTimeout(r,16))}return new Zivot68(D,group,letadla,misto,lide,PRO_STIN.slice(n0),G,obsluha)}
const RM=new Matrix4(),RP=new Vector3()
class Zivot68{
 constructor(D,group,letadla,misto,lide,stiny,G,obsluha){Object.assign(this,{D,letadla,misto,lide,stiny,G,obsluha});this.g=new Group();group.add(this.g);this.park=new Park(this.g);this.dv=null;this.mesto=new Mesto68(this.g,misto);this.li=new Map();this.n=0;this.puvod=PUVOD;this.nav=this.rozestav();this.stav=null}
 svet(s,q){return this.misto.bod(s,q)}
 uhel(ds,dq){const{T,N}=this.misto;return Math.atan2(ds*T[0]+dq*N[0],ds*T[1]+dq*N[1])}
 // ---- lidé
 clovek(l,dt){let c=this.li.get(l.id);const ry=this.uhel(l.ds,l.dq);if(!c){const r=hash(l.id+(l.role==='cestující'?Math.floor(this.letadla.t/300):'')),v=a=>new Color(a[Math.floor(r()*a.length)]);r();const prac=!['cestující','návštěvník','u vchodu'].includes(l.role);const L=prac?this.obsluha:this.lide;c=L.novy(prac?(r()<.5?'mont1':'mont2'):STRIH[Math.floor(r()*STRIH.length)],{r,barva:v(prac?(l.bila?BILA:l.role==='mechanik'?KHAKI:SEDA):KAB)});if(prac){const a=L.tOs.image.data,i=c.i*16;for(let j=0;j<3;j++)a[i+8+j]=a[i+4+j]*.94;c.vys=.98+.05*r()}else if(l.k==='foti')c.dej('fotak');else if(r()<.4)c.dej('taska',new Color('#3b2a22')).l=r()<.5?1:0;c.ry=ry;this.li.set(l.id,c)}
  let k=l.k,f=l.f;if(k==='kufrnahoru')k='kufr'+[150,170,190].reduce((a,b)=>Math.abs(b/100-l.v)<Math.abs(a/100-l.v)?b:a);if(KROK[k])f/=KROK[k];if(!c.D.kl[k])k='stoj'
  // otočit se nejde naráz
  let d=ry-c.ry;d-=Math.round(d/6.28319)*6.28319;const m=c.on&&l.role!=='řidič'?5*dt:9,o=c.ry+Math.max(-m,Math.min(m,d)),[x,z]=this.svet(l.s,l.q);c.poloz(x,z,o,l.y||0).ukaz(true).hraj(k,f);c.uz=this.n}
 // ---- návštěvníci: kolik jich chodilo, nevíme. Stojí po dvou, dívají se na plochu a za letadlem, které zrovna jede. V záběru F1 nikdo není.
 rozestav(){const o=[],Z=this.misto.ZABRANA;let i=0;for(const[a,b]of[[-56,-19.5],[13.5,28]])for(let s=a;s<b;i++){const r=hash('navst'+i);r();const dva=r()<.55;for(let j=0;j<(dva?2:1);j++)o.push({id:'navst'+i+j,role:'návštěvník',s:s+j*.68,q:Z.q-.5-r()*.25,k:['rozhled','stoj','ceka','rozhled','foti'][Math.floor(r()*5)],f0:r()*40,o:(r()-.5)*.3});s+=(dva?.7:0)+2+r()*4.4}return o}
 navstevnici(t){if(this.G.night.value>.6)return;let b=null,e=260;for(const l of this.letadla.seznam()){if(l.co==='stojí')continue;const[s,q]=this.misto.sq(l.g.position.x,l.g.position.z),d=Math.hypot(s+15,q-28);if(d<e&&q>36){e=d;b=[s,q]}}for(const l of this.nav){if(this.uC(l.s,l.q,2.3))continue;let a=l.o;if(b)a+=Math.max(-1,Math.min(1,Math.atan2(b[0]-l.s,b[1]-l.q)));this.clovek({...l,ds:Math.sin(a),dq:Math.cos(a),f:t+l.f0},this.dt*.18)}}
 krok(dt){this.n++;this.dt=dt;const t=this.letadla.t,o=this.stav=plocha(t),K=this.park;K.zacni()
  /* kdo by prošel objektivem (divák stojí na ploše nebo sleduje letadlo), na tu chvíli se nekreslí */const c=this.D.C.position,[cs,cq]=this.misto.sq(c.x,c.z),uC=(s,q,r)=>(s-cs)**2+(q-cq)**2<r*r;
  for(const v of o.vozy){const[x,z]=this.svet(v.s0??v.s,v.q0??v.q);v.x=x;v.z=z;v.ry=this.uhel(v.ds,v.dq);if(c.y<(v.h||2.4)+1.4&&uC(v.s,v.q,v.h?3.9:2.9))continue;K.vuz(v,x,z,v.ry)}
  for(const k of o.kufry){if(k.ruka)continue;const[x,z]=this.svet(k.s,k.q);K.kufr(x,k.y,z,this.uhel(k.ds,k.dq),k.kl,k.b,k.sled)}
  {const d=o.dvirka[0];if(d&&!this.dv)this.g.add(this.dv=dvirka(d.prah));if(this.dv){this.dv.visible=!!d;if(d){const[x,z]=this.svet(d.s,d.q);this.dv.position.set(x,d.prah*(1-d.k),z);this.dv.scale.y=Math.max(.01,d.k);this.dv.rotation.y=this.uhel(0,-1)}}}
  const me=this.stavM=this.mesto.krok(t);for(const l of me.lide)o.lide.push(l);
  for(const l of o.lide)if(!(c.y<l.y+2.6&&uC(l.s,l.q,1.5)))this.clovek(l,dt);/* kufr nesený v ruce visí z opravdové dlaně, ať se houpe s chůzí */for(const k of o.kufry)if(k.ruka){const l=this.li.get(k.ruka);if(!l?.on)continue;l.ruka(3,RM);RP.setFromMatrixPosition(RM).multiplyScalar(l.vys);const s=Math.sin(l.ry),c_=Math.cos(l.ry);K.kufr(l.x+RP.x*c_+RP.z*s,l.y+RP.y-.34,l.z-RP.x*s+RP.z*c_,this.uhel(k.ds,k.dq),0,k.b,k.sled)}K.hotovo();this.uC=c.y<3?uC:()=>false;this.navstevnici(t)
  for(const[k,c]of this.li)if(c.uz!==this.n){if(this.n-c.uz>240){c.D.zrus(c);this.li.delete(k)}else c.ukaz(false)}
  for(const d of o.dvere){const g=this.letadla.l.get(d.j)?.g;if(g?.visible&&g.userData.dvere)for(const i of d.i)g.userData.dvere(i,d.k)}
  const C=this.D.C;for(const L of[this.lide,this.obsluha])L.step(dt,C.position,C.fov,innerHeight)}
 pred(C,h){this.lide.davka.step(C,h);this.obsluha.davka.step(C,h)}
 // zdroje zvuku pro ../zvuk.js: každý stroj s motorem, který jede
 zdroje(){return[...(this.stav?.vozy||[]),...(this.stavM?.vozy||[])].filter(v=>v.druh!=='vozik').map(v=>{const o=this.zv||(this.zv=new Map());let z=o.get(v.id);if(!z)o.set(v.id,z={typ:v.druh==='plosina'?'plosina68':v.druh,on:true,y:0});z.x=v.x;z.z=v.z;z.ry=v.ry;return z})}
 pryc(){for(const c of this.li.values())c.D.zrus(c);this.li.clear();const S=this.D.dnes.kit.PRO_STIN;for(const f of this.stiny){const i=S.indexOf(f);if(i>=0)S.splice(i,1)}for(const L of[this.lide,this.obsluha]){L.davka.g.removeFromParent();for(const q of L.davka.sady)for(const o of q.values())o.geometry.dispose();L.davka.mat.dispose();L.davka.stin.dispose();L.b.removeFromParent();L.b.material.map?.dispose();L.b.material.dispose();L.b.dispose?.();L.U.tPoh.value?.dispose();L.tOs.dispose()}this.dv?.geometry.dispose();this.dv?.material.dispose();this.mesto.pryc();this.park.pryc();this.g.removeFromParent()}
}
