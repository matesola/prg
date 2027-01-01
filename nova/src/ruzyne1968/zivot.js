// Život na ploše v květnu 1968: spojuje řád (rad.js), obrat (obrat.js), techniku (technika68.js) a lidi (../lide.js).
// Všechno, co hýbe lidmi a stroji, je inscenované. Polohy stání, koridoru a zábrany dodávají KULISY, letadla LETADLA.
//   const z=new Zivot68({scene,D,data,udalost,stani:[{id,N:[x,z],f:[fx,fz],rozpeti}],zabrana:[[x,z],...]})
//   z.den('1968-05-07','A'); z.krok(t,dt,kamera,fov,vyskaObrazu) (t: vteřiny pražského dne); z.pryc() při návratu do dneška
import {Group,Vector3} from 'three'
import * as R from './rad.js'
import * as O from './obrat.js'
import {kontakt} from './kontakty.js'
import * as X from './technika68.js'
export const svet=(s,a,b)=>[s.N[0]-s.f[0]*b-s.f[1]*a,s.N[1]-s.f[1]*b+s.f[0]*a]
export const smer=(s,da,db)=>Math.atan2(-s.f[0]*db-s.f[1]*da,-s.f[1]*db+s.f[0]*da)
// pohyby navíc pro ../lide.js: nacti(scene,max,pohyby(json))
export const pohyby=j=>(J,P)=>{const b=Uint8Array.from(atob(j.radky),c=>c.charCodeAt(0)),q=new Int16Array(b.buffer),o=P.length/91,V=new Int16Array(P.length+q.length);V.set(P);V.set(q,P.length);for(const k of j.klipy)J.klipy.push({...k,od:k.od+o});return V}
const KROK={chuze:1.45,chuze2:1.35}
// oblečení: montéři v šedých a bílých kombinézách jako na F1, žádné reflexní vesty. Cestující jen z dobově použitelných střihů.
const SEDA=['#8d9296','#a5a8a6','#c9cac4','#7f878c'],KAB=['#4a4238','#2b3040','#6b6f76','#8c7b62','#3a3d44','#5b4a3a','#223a5e'],STRIH=['pan2','pani2','pan2','pani3','pani4']
export class Zivot68{
 constructor({scene,D,data,udalost,stani,zabrana=null,Color}){this.s=new Group();this.s.name='zivot1968';scene.add(this.s);this.D=D;this.data=data;this.U=udalost;this.S=stani;this.zab=zabrana;this.Color=Color;this.ob=new Map();this.li=new Map();this.P=[];this.krokC=0}
 den(day,vrstvy='A'){this.vse(false);this.day=day;this.vrstvy=vrstvy;this.P=R.pobyty(this.data,this.U,day,vrstvy);const q=R.stani(this.P,this.S,t=>kontakt(t)?.S||0);this.kde=q.m;this.kolize=q.kolize;this.party=R.party(this.P);return q.kolize}
 stanice(p){const id=this.kde.get(p.id);return this.S.find(s=>s.id===id)}
 vec(k,udelej){let o=this.ob.get(k);if(!o){o=udelej();this.s.add(o);this.ob.set(k,o)}o.visible=true;o.uz=this.krokC;return o}
 clovek(k,druh,sem){let c=this.li.get(k);if(!c){const r=i=>R.los(k,i),C=h=>new this.Color(h);c=this.D.novy(druh==='dělník'?'pan3':STRIH[Math.floor(r(1)*STRIH.length)],{r:()=>r(2),barva:C(druh==='dělník'?SEDA[Math.floor(r(3)*SEDA.length)]:KAB[Math.floor(r(3)*KAB.length)])});if(druh==='dělník'){const a=this.D.tOs.image.data,i=c.i*16;for(let j=0;j<3;j++)a[i+8+j]=a[i+4+j];c.vys=1}else if(sem.k==='foti')c.dej('fotak');else if(r(5)<.35)c.dej('taska',C('#3b2a22')).l=r(6)<.5?1:0;this.li.set(k,c)}c.uz=this.krokC;const K=this.D.kl[sem.k]?sem.k:'stoj';c.poloz(sem.x,sem.z,sem.ry,sem.y||0).ukaz(true).hraj(K,sem.f);return c}
 krok(t,dt,C,fov,H){this.krokC++;this.t=t
  for(const p of this.P){const s=this.stanice(p);if(!s||t<p.zac-240||t>p.kon+120)continue;const q=O.stav(p,t);if(!q)continue;const k=p.id+'|',pl=O.plan(p)
   for(const c of q.schody){const g=this.vec(k+'schody'+c.b,()=>X.schody(c.druh,c.h)),[x,z]=svet(s,c.a,c.b);g.position.set(x,0,z);g.rotation.y=smer(s,1,0);for(const[m,r]of g.userData.kola)m.rotation.x=c.jede/r}
   q.vozy.forEach((v,i)=>{const g=this.vec(k+'vuz'+i,()=>v.druh==='vozik'?X.vozik():X.plosina()),[x,z]=svet(s,v.a,v.b);g.position.set(x,0,z);g.rotation.y=smer(s,v.da,v.db);if(g.userData.oj)g.userData.oj.rotation.y=-v.oj;for(const[m,r]of g.userData.kola)m.rotation.x=v.s/r})
   for(const f of q.kufry){if(!f.vid){const o=this.ob.get(k+'kufr'+f.i);if(o)o.visible=false;continue}const g=this.vec(k+'kufr'+f.i,()=>X.kufr(f.i+Math.floor(pl.barva*97),null,f.sledovany)),[x,z]=svet(s,f.a,f.b);g.position.set(x,f.y,z);const r0=f.kde==='vozík'&&f.smer?smer(s,...f.smer):smer(s,0,-1);g.rotation.y=r0}
   for(const l of q.lide){if(l.uvnitr)continue;const[x,z]=svet(s,l.a,l.b),c=l.role==='cestující';let K=l.k,f=l.f;if(K==='kufrnahoru'){const v=pl.K.naklad.prah+.14;K='kufr'+[150,170,190].reduce((a,b)=>Math.abs(b/100-v)<Math.abs(a/100-v)?b:a)}if(KROK[K]){f=(l.s||0)/KROK[K]}this.clovek(k+l.role+(l.kdo||''),c?'cestující':'dělník',{x,z,y:l.y||0,ry:smer(s,...l.d),k:K,f})}}
  if(this.zab)this.navstevnici(t)
  for(const[k,o]of this.ob)if(o.uz!==this.krokC){if(this.krokC-o.uz>600){X.uklid(o);this.ob.delete(k)}else o.visible=false}
  for(const[k,c]of this.li)if(c.uz!==this.krokC){if(this.krokC-c.uz>300){this.D.zrus(c);this.li.delete(k)}else c.ukaz(false)}
  if(C)this.D.step(dt,C.position,fov,H)}/* před kreslením ještě D.davka.step(C,H) */
 // návštěvníci za červenou zábranou: kolik jich chodilo, nevíme. Koukají na plochu, za pohybem se natočí.
 navstevnici(t){const Z=this.zab,n=14;let L=0;const S=[0];for(let i=1;i<Z.length;i++)S.push(L+=Math.hypot(Z[i][0]-Z[i-1][0],Z[i][1]-Z[i-1][1]));for(let i=0;i<n;i++){const r=j=>R.los(this.day,'navst',i,j),od=(7+r(1)*9)*3600,do_=od+(1.2+r(2)*5)*3600;if(t<od||t>do_)continue;const s=(i+.2+r(3)*.6)/n*L;let j=1;while(j<Z.length-1&&S[j]<s)j++;const k=(s-S[j-1])/(S[j]-S[j-1]),dx=(Z[j][0]-Z[j-1][0])/(S[j]-S[j-1]),dz=(Z[j][1]-Z[j-1][1])/(S[j]-S[j-1]),x=Z[j-1][0]+dx*(S[j]-S[j-1])*k-dz*-(.5+r(4)*.5),z=Z[j-1][1]+dz*(S[j]-S[j-1])*k+dx*-(.5+r(4)*.5);const ry=Math.atan2(dz*-1,dx)+(r(5)-.5)*.7;this.clovek('navst'+i,'návštěvník',{x,z,ry,k:['rozhled','ceka','ceka2','rozhled','foti'][Math.floor(r(6)*5)],f:t+i*7})}}
 vse(v){for(const o of this.ob.values())o.visible=v;for(const c of this.li.values())c.ukaz(v)}
 pryc(){for(const o of this.ob.values())X.uklid(o);this.ob.clear();for(const c of this.li.values())this.D.zrus(c);this.li.clear();X.uklidVse();this.s.removeFromParent()}
}
