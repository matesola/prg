import {Matrix4,Vector4} from 'three'
import {clamp,mix,PRO_STIN} from './kit.js'
import {Zaparkovana} from './zaparkovana.js'
import {cesta,naCestu,souprava} from './cesty.js'
import {Obsluha,Pujcovna,Akce,STANI,POSUN,svet,miry,SEVER,JIH} from './obsluha.js'
import {SV,Vec} from './technika.js'
import {najezd} from './front.js'
import {DECK} from './terminal.js'
import {teren} from './teren.js'
import {DEN} from './rytmus.js'
import {Sprej} from './sprej.js'
import {Odmraz} from './odmraz.js'
// Všechno, co jezdí po zemi: obsluha u letadel, vytlačování, autobusy a vozy po ploše, auta a trolejbus na veřejných silnicích, parkoviště a odstavená technika.
// Skutečné polohy těchhle vozů nikdo nevysílá. Je to naše režie podle běžných postupů, stejná v živém provozu i v ukázce.
const BARVY=[[.62,.63,.63],[.62,.63,.63],[.035,.038,.042],[.03,.032,.036],[.22,.23,.24],[.33,.34,.35],[.30,.02,.02],[.02,.06,.22],[.05,.09,.13],[.12,.13,.13]]
const vyskaD=u=>{const t=clamp((u-518)/80);return DECK*(1-t*t*(3-2*t)*.35-t*.65)+.05},yR=z=>najezd(z)[1]+.07
// ---- trasy. Pravidlo pravé ruky; pruhy a šipky jsou podle značení na leteckém snímku
const M=new Matrix4(),D=9,TR={
 // plocha: od prstu D pod Terminál 2, kolem prstu C a po hlavní cestě k Terminálu 1, a zpátky
 A:[[604,50],[238,50],[221,47,16],[205.5,36,14],[202,25.8,8],[-26,25.8,8],[-26,-13.6,8],[208,-13.6,8],...SEVER,[-75,-280]],
 B:[[-75,-276.3],...JIH,[201.4,-17.3,8],[-31,-17.3,8],[-31,31,9],[198,31,10],[206,43,14],[219,53.9,18],[604,53.9]],
 // severní konec tří tras jede po osách Aviatické z OpenStreetMap, přes ulici K Letišti po nadjezdu (nadjezd.js)
 // příjezd po estakádě k odletům Terminálu 2 a dolů na východ
 C:[[588,-775.5],[559.6,-740.6,60],[526.5,-701.1,60],[462.4,-626.7,80],[441.4,-598.2,60],[430.5,-583,60],[405.5,-545,60],[394.6,-511,60,yR(-511)],...[-500,-490,-480,-470,-460,-450,-440,-430,-420,-409].map(z=>[najezd(z)[0]-1.5,z,60,yR(z)]),[377.5,-150,30,DECK+.07],[380.2,-118,30,DECK+.07],[380.6,-90.2,9,DECK+.05],[500,-90.6,30,DECK+.05],[518,-91,30,vyskaD(518)],[540,-91,30,vyskaD(540)],[560,-91,30,vyskaD(560)],[580,-91,30,vyskaD(580)],[598,-91,30,vyskaD(598)]],
 // k Terminálu 1 spodem: kolem hotelu a na východ
 E:[[590.5,-773.4],[562.2,-738.5,60],[529,-699,60],[465,-624.6,80],[444.2,-596.4,60],[434.8,-581.6,40],[426.4,-564.2,40],[420.9,-551.8,40],[409.9,-524.8,50],[400,-488,40],[393,-455,40],[390.5,-425,30],[390.5,-222,22],[396,-203,14],[410,-199.5,14],[500,-200.5,16],[512.5,-206.5,18],[521,-218,18],[525.6,-234,24],[526,-262,30],[526,-345,40],[526.4,-372,40],[526.4,-428,40],[528.9,-470,60],[528.9,-520,60],[526.4,-560,60],[525.7,-628,60],[530.5,-674,60],[541,-699,60],[564,-730,80],[586.5,-755.5,80],[604,-775]],
 // linka 59: kolem Terminálu 1, zastávka u příletů, výjezd vedle závor
 T:[[585.4,-777.5],[557,-742.6,60],[524,-703.2,60],[459.8,-628.8,80],[438.7,-600,60],[427.6,-584.8,60],[402,-545,60],[389,-508,50],[379,-470,50],[370,-440,40],[355,-416,34],[345.6,-394,26],[343.4,-372,26],[343.4,-346,40],[340.6,-318,40],[340.6,-262,30],[343.8,-238,30],[343.9,-216,20],[349,-203,14],[364,-196.4,16],[500,-195.6,22],[517,-203.5,20],[526.5,-216,20],[530.2,-234,24],[530.4,-262,30],[530.4,-345,40],[530.2,-372,40],[530.2,-415,40],[532.4,-462,60],[532.4,-520,60],[529.8,-562,60],[529.3,-628,60],[534,-673,60],[544.3,-697.2,60],[566.8,-727.6,80],[589.3,-753.2,80],[607,-773]]}
export const PLOCHA=[['A','cobus',76],['B','cobus',418],['A','kombi',84],['B','transporter',118.5],['A','cobus',168],['B','vlak',206],['A','vlak',246.5],['B','cobus',291],['A','transporter',338.5],['B','kombi',406]]
// od jakého ruchu vůz na ploše vyjíždí: v noci jede jen pár z nich; ve sněhu dva vozy s lidmi vystřídá sypač s pluhem
const PRAH=[.85,.15,.45,.65,.25,.95,.05,.55,.75,.35],PLUH=[2,9]
const o3=[0,0,0]
class Linka{ // vůz jedoucí po trase; brzdí před tím, co má před sebou
 constructor(P,tr,voz,o){this.voz=voz;this.c=tr;this.v=0;this.s=0;this.ceka=o.po||0;Object.assign(this,{vmax:o.v,pauza:o.pauza||[20,60],zast:o.zast,a:o.a||1,slot:o.slot,W:voz[0].D.W/2,delka:o.delka||voz[0].D.L,zuby:o.zuby});this.n=0;this.r=o.seed||1;for(const v of voz)v.ukaz(false);this.start=voz[0].D.zz-voz[0].D.L*.5}
 nah(a,b){this.r=this.r*16807%2147483647;return mix(a,b,this.r/2147483647)}
 volno(ost,duchy,dal){const v0=this.voz[0],pr=this.s-v0.D.zz+v0.D.L/2;let kde=dal;for(let d=1.2;d<dal;d+=1.9){this.c.at(pr+d,o3);const x=o3[0],z=o3[1];this.c.at(pr+d+.5,o3);const l=Math.hypot(o3[0]-x,o3[1]-z)||1,nx=-(o3[1]-z)/l,nz=(o3[0]-x)/l;
   for(const q of ost){if(Math.abs(q.y-v0.y)>2.4)continue;const a=x-q.x,b=z-q.z;if(a*a+b*b>90)continue;const s=Math.sin(q.ry),c=Math.cos(q.ry),hl=q.D.L/2+(q.typ==='tbl'?8:.5),hw=q.D.W/2+.25;for(const e of [0,1,-1]){const X=a+nx*e*this.W,Z=b+nz*e*this.W;if(Math.abs(X*c-Z*s)<hw&&Math.abs(X*s+Z*c)<hl)return d}}
   if(d<32)for(const q of duchy){const vv=Math.max(this.v,3.5);if(q[5]<9&&q[5]>(d-3)/vv-1.2&&q[5]<(d+3.4+this.delka)/vv+1.2&&Math.hypot(q[0]-x,q[1]-z)<3.4&&!(q[3]*(nz)+q[4]*(-nx)>.7))return Math.min(kde,d)}}return kde}
 // slot: vteřina společných hodin, kdy vůz vyjíždí; bez slotu čeká náhodnou dobu
 krok(dt,ost,duchy,hod,pevne){const v=this.voz[0];if(this.slot!=null&&!v.on){if(this.faze(hod)>1.5||this.smi&&!this.smi())return false;this.ceka=.01}
  if(this.ceka>0){this.ceka-=dt;if(this.ceka<=0){if(this.slot==null&&this.smi&&!this.smi()){this.ceka=this.nah(4,9);return false}this.c.at(0,o3);const x=o3[0],z=o3[1];if(!pevne&&ost.some(q=>Math.abs(q.x-x)<26&&Math.abs(q.z-z)<26&&!this.voz.includes(q))||!pevne&&duchy.some(q=>Math.hypot(q[0]-x,q[1]-z)<22)){this.ceka=1.5;return false}this.s=this.start;this.v=this.vmax*.8;this.zs=0;for(const q of this.voz){q.ukaz(true);q.s=null}this.umisti();ost.push(...this.voz)}return false}
  const dal=clamp(this.v*this.v/2.2+7,7,46),d=pevne?dal:this.volno(ost.filter(q=>!this.voz.includes(q)&&(q.x-v.x)**2+(q.z-v.z)**2<3600),duchy.filter(q=>(q[0]-v.x)**2+(q[1]-v.z)**2<4500),dal);let cil=this.vmax*(this.tempo?.()||1);for(let k=0;k<dal;k+=3){const r=this.c.polomer(this.s+k);if(r<200)cil=Math.min(cil,Math.sqrt(1.5*r+2*1.1*Math.max(0,k-3)))}
  if(d<dal)cil=Math.min(cil,Math.sqrt(Math.max(0,2*1.5*(d-2.6))));if(this.zast&&!this.zs){const z=this.zast[0]-this.s;if(z<.4){this.zs=this.zast[1]}else cil=Math.min(cil,Math.sqrt(2*.9*Math.max(.02,z)))}
  if(this.zs>0){this.zs-=dt;cil=0;if(this.zs<=0)this.zs=-1}const was=this.v;this.v=Math.max(0,this.v+clamp(cil-this.v,-3.4*dt,this.a*dt));this.s+=this.v*dt;v.sviti(this.bity|(this.v<was-.25*dt||this.v<.05?SV.brzda:0)|(this.zs>0?SV.pravy:0));this.umisti();
  if(this.s>this.c.L+this.delka+4){for(const q of this.voz)q.ukaz(false);this.v=0;this.ceka=this.slot!=null?0:this.nah(...this.pauza)}return this.v>0}
 faze(hod){return((hod-this.slot)%420+420)%420}
 // vůz se slotem drží krok s hodinami, i když telefon nestíhá; po načtení stránky se dopočítá, kde na trase právě je
 podleHodin(dt,ost,duchy,hod,pevne){const v=this.voz[0],h=this.faze(hod);if(!v.on){if(this.smi&&!this.smi()){this.hotovo=true;return false}if(h>1.5&&(this.hotovo||h>this.doba()))return false;this.hotovo=true;this.ceka=.01;this.krok(.02,ost,duchy,hod-h,true);this.t=0;if(!v.on)return false}
  if(!pevne){this.t+=dt;return this.krok(dt,ost,duchy,hod,false)}let d=h-this.t;if(d<-1){for(const q of this.voz)q.ukaz(false);this.ceka=0;this.hotovo=false;return false}if(d<0)return false;for(let k=0;d>1e-4&&k<2500&&v.on;k++){const q=Math.min(d,.1);this.krok(q,ost,duchy,hod,true);this.t+=q;d-=q}return true}
 doba(){return this.c.L/this.vmax+14}
 umisti(){souprava(this.voz,this.c,this.s)}
}
// kloubový trolejbus: první díl vede, další dva visí v kloubech a jejich nápravy jdou po stejné stopě
class Trolejbus extends Linka{umisti(){const[a,b,c]=this.voz,L=this.c;naCestu(a,L,this.s);const zaves=(p,q)=>{const D=q.D,r=D.cepP-D.zz,hx=p.x+Math.sin(p.ry)*p.D.cepZ,hz=p.z+Math.cos(p.ry)*p.D.cepZ;L.at(q.sa=(p===a?this.s-(-p.D.cepZ+p.D.zz):p.sa-(-p.D.cepZ+p.D.zz))-r,o3);const h=Math.atan2(hx-o3[0],hz-o3[1]);q.ujel=this.s;/* do kopce: díl visí v kloubu ve výšce předního dílu a vzadu stojí na silnici */const hy=p.y-Math.tan(p.sk||0)*p.D.cepZ,k=(hy-o3[2])/r;q.poloz(hx-Math.sin(h)*D.cepP,hz-Math.cos(h)*D.cepP,h,hy-k*D.cepP,-Math.atan(k));let u=h-p.ry;u=(u+Math.PI*3)%(Math.PI*2)-Math.PI;p.nakl[0].l[3]=u/2;p.dirty=true};zaves(a,b);zaves(b,c);for(const q of [b,c])q.sviti(a.stav)}}
const bezi=(c,x,z)=>{let b=0,bd=1e9;for(let s=0;s<c.L;s+=2){c.at(s,o3);const d=Math.hypot(o3[0]-x,o3[1]-z);if(d<bd){bd=d;b=s}}return b}
export class Provoz{
 constructor(P,auta){this.P=P;this.Obsluha=Obsluha;this.STANI=STANI;this.POSUN=POSUN;this.PLOCHA=PLOCHA;this.miry=miry;this.puj=new Pujcovna(P);this.st=new Map();this.linky=[];this.duchy=[];this.ryt=DEN;this.sprej=new Sprej(P.b.parent);this.odmraz=new Odmraz(P,this.sprej)
  const T=this.trasy=Object.fromEntries(Object.entries(TR).map(([k,p])=>[k,cesta(p,D)])),sou=(...t)=>t.map(q=>Array.isArray(q)?P.novy(q[0],q[1]):P.novy(q)),bila=[.70,.71,.71],pl=SV.svetla|SV.majak
  const L=(t,voz,o,K=Linka)=>{const l=new K(P,T[t],voz,o);l.bity=o.bity??pl;this.linky.push(l);return l}
  const kont=(v,on=true)=>{(v.kont=v.nalozi('kontejner',[0,.62,0,Math.PI/2])).on=on;return v}
  // společné hodiny po 420 s: sloty jsou vybrané tak, aby se nikdo nepotkal s obsluhou letadel (nova/tools/technika/faze.py)
  PLOCHA.forEach(([t,typ,slot],i)=>{const v=typ==='vlak'?sou('tahac','plosinak','plosinak','plosinak'):sou(typ==='kombi'?['kombi',{barva:bila}]:typ);if(typ==='vlak')v.slice(1).forEach((q,k)=>kont(q,i%2||k<2));const l=L(t,v,{v:8.3,slot,delka:typ==='vlak'?16:0}),k=PLUH.indexOf(i);l.plocha=true;l.smi=()=>PRAH[i]<(this.ryt.bourka?.3:this.ryt.p)&&!(this.ryt.snih&&k>=0);if(k<0)return;const s=L(t,sou('pluh'),{v:8.3,slot});s.plocha=true;s.smi=()=>this.ryt.snih;s.pluh=2+k})
  // veřejné silnice
  const auto=(t,i,o)=>{const k=(i*7+3)%BARVY.length,typ=i%4===3?'dodavka':i%3===1?'kombi':'auto',l=L(t,sou([typ,{barva:BARVY[k],taxi:i%5===2&&typ!=='dodavka'}]),{bity:SV.svetla,v:12.5,pauza:[6,30],seed:i*13+5,...o});l.smi=()=>(i%7+.4)/7<this.ryt.p;l.tempo=()=>this.ryt.snih?.68:this.ryt.dest?.88:1;return l},zT2=bezi(T.C,425,-90.2)
  for(let i=0;i<7;i++)auto('C',i,{po:1+i*10.5});for(let i=7;i<14;i++)auto('E',i,{po:5+(i-7)*13.5})
  {const v=sou('trola','trolb','trolc');v[0].nalozi('mech',[0,0,-5,0]);v[1].nalozi('mech',[0,0,-4,0]);this.trol=L('T',v,{bity:SV.svetla,v:11,a:.8,po:8,pauza:[40,80],seed:41,delka:26,zast:[bezi(T.T,340.6,-284),22]},Trolejbus);this.trol.smi=()=>this.ryt.trol;this.trol.tempo=()=>this.ryt.snih?.72:1}
  // odstavená technika: naše rozmístění, volná plocha západně od stání 20 a místa mezi stáními
  const st=this.stoji=[],put=(t,x,z,r,o)=>{const v=P.novy(t,o);v.poloz(x,z,r);v.ukaz(true);st.push(v);return v},E=Math.PI/2
  put('panther',-10,-86,E);put('pluh',-10.5,-80.6,E);put('pluh',-10.5,-75.6,E);put('led',-11,-70.4,E);this.safe=put('safeaero',-11,-65.6,E);put('nakladac',-11,-60.2,E).nastav({h:0,hm:0});put('schody',-12.4,-55,E);put('schody',-12.4,-51.4,E);put('schopf',-12,-47.4,E);put('tbl',-11.6,-43,E);put('transporter',-13,-38.8,E)
  // agregát má u přídě každé stání s mostem
  for(const n in STANI){const S=STANI[n],[x,z]=svet(S,4.6,-1.4);put('agregat',x,z,Math.atan2(S.f[0],S.f[1])+2.75)}
  this.sluz=st.length
  // parkoviště: zblízka celý vůz s koly, dál jeden díl
  this.auta=auta;const n=auta.length/4,b=P.b;this.park=[];for(let i=0;i<n;i++){const k=auta[i*4+3],typ=k%13===4?'dodavka':k%3===1?'kombi':'auto',v={x:auta[i*4],z:auta[i*4+1],ry:auta[i*4+2],typ,barva:BARVY[k%BARVY.length],y:teren(auta[i*4],auta[i*4+1])};this.park.push(v)}
  for(const[x,y,z,r,k,nx,nz]of auta.patra||[])this.park.push({x,y,z,ry:r,typ:k%3===1?'kombi':'auto',barva:BARVY[k%BARVY.length],nx,nz,patro:true,vid:true})
  for(const[x,z,r,c]of[[413,-95.6,2.64,0],[445.5,-95.6,2.64,2],[448.6,-95.6,2.64,7],[451.8,-95.6,2.64,6],[463,-95.6,2.64,1],[470,-95.6,2.64,5],[335,-75.8,.5,1],[365,-75.8,.5,2],[408,-75.8,.5,5],[428.6,-75.8,.5,1],[444,-75.8,.5,7],[456,-75.8,.5,2],[468,-75.8,.5,6]])this.park.push({x,z,ry:r,typ:c===5?'kombi':'auto',barva:BARVY[c],y:6.24+teren(x,z),taxi:c===1})
  for(const v of this.park){v.tx=null;if(v.taxi)(v.tx=new Vec(P,'taxi')).poloz(v.x,v.z,v.ry,v.y).ukaz(true)}
  this.stojici=new Zaparkovana(P.b.parent,P,this.park)
  this.blizko={};this.byl=[1e9,0,0]
  // podrobná auta zblízka stín nevrhají, dělá to za ně hrubý tvar ze zaparkovana.js
  PRO_STIN.push(z=>{for(const v of this.park)if(v.blizky)v.blizky.stin(!z)})
 }
 parkoviste(C,k){if(Math.hypot(C.x-this.byl[0],C.y-this.byl[1],C.z-this.byl[2])<4)return;this.byl=[C.x,C.y,C.z];const l=[];for(const v of this.park){const d=Math.hypot(v.x-C.x,v.y-C.y,v.z-C.z);
  // auta v patrech garáží se kreslí jen z té strany, kterou je do patra vidět, a jen dokud mají na obrazovce pár bodů
  if(v.patro){const o=k*4.4/d>12&&(v.nx===undefined?C.y>v.y+1:(C.x-v.x)*v.nx+(C.z-v.z)*v.nz>1);if(o!==v.vid){v.vid=o;this.stojici.zmena=(this.stojici.zmena||0)+1}if(!o)continue}
  if(k*4.4/d>(v.blizky?84:96))l.push([d,v])}l.sort((a,b)=>a[0]-b[0]);const chci=new Set(l.slice(0,44).map(q=>q[1]))
  for(const v of this.park)if(v.blizky&&!chci.has(v)){v.blizky.ukaz(false);this.blizko[v.typ].push(v.blizky);v.blizky=null;this.stojici.zmena=(this.stojici.zmena||0)+1}
  for(const v of chci)if(!v.blizky){const z=this.blizko[v.typ]||(this.blizko[v.typ]=[]),q=z.pop()||this.P.novy(v.typ);q.parkuje=true;q.barva=v.barva;q._s=null;q.barvi();q.poloz(v.x,v.z,v.ry,v.y);q.dirty=true;q.ukaz(true);v.blizky=q;this.stojici.zmena=(this.stojici.zmena||0)+1}}
 // stani: {číslo: {typ,L,SP,tau,cyklus,kuzely}}; tlaky: [{klic,x,z,ry,velky}] místo a směr příďového podvozku
 step(dt,stani,tlaky,C,fov,H,night,stin,hod,ukazka){let ch=false
  for(const [n,o] of this.st)if(!stani[n]||stani[n].klic!==o.klic){o.pryc();this.st.delete(n);ch=true}
  for(const n in stani){const s=stani[n];if(!STANI[n])continue;let o=this.st.get(n);if(!o){o=new Obsluha(this.P,this.puj,n,s);o.klic=s.klic;this.st.set(n,o)}o.tau=s.tau;ch=o.krok(s.tau,s.kuzely,this.ryt)||ch;if(s.tlak)ch=this.tahac(n,o,s)||ch;else if(o.tl){o.tl.ukaz(false)}}
  // ruční předpověď poloh pro průjezdní provoz
  /* v Ukázce jezdí vozy podle hodin a neuhýbají, naživo stačí předpověď obnovit každý třetí snímek */const du=this.duchy;if(ukazka)du.length=0;else if((this.duch=(this.duch||0)+1)%3===1||!du.length){du.length=0;for(const[,o]of this.st)for(const a of o.ta?[...o.akce,o.ta.A,o.ta.B]:o.akce){if(o.klid&&!a.last&&o.akce.includes(a))continue;let t=o.tau;if(o.ta&&(a===o.ta.A||a===o.ta.B))t=stani[o.n].tlak?.t??1e9;else t=o.cas(a,t);for(const k of [.7,1.5,2.5,3.5,4.7,6,7.5,10,13]){const p=a.poloha(t+k,[0,0,0]);if(!p)continue;const q=a.poloha(t+k+.3,[0,0,0])||p,l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(l<.05)continue;du.push([p[0],p[1],0,(q[0]-p[0])/l,(q[1]-p[1])/l,k])}}}
  // mráz: Safeaera čekají u pojezdovky J; jinak stojí jedno odstavené u prstu C
  ch=this.odmraz.krok(this.ryt.mraz,this.odm)||ch;this.safe.ukaz(!this.ryt.mraz)
  // vytlačování naživo
  const T=this.tlaci||(this.tlaci=new Map());for(const [k,v] of T)if(!tlaky.some(t=>t.klic===k)){this.puj.vrat(v);T.delete(k);ch=true}
  for(const t of tlaky){let v=T.get(t.klic);if(!v){v=this.puj.vezmi(t.velky?'schopf':'tbl');T.set(t.klic,v)}postav(v,t);v.ukaz(true);v.sviti(SV.svetla|SV.majak);ch=true}
  const ost=this.P.vozy.filter(v=>v.on&&!v.parkuje);if(dt>0)for(const l of this.linky)if(l.plocha)l.podleHodin(Math.min(dt,.5),ost,du,hod,ukazka);else for(let z=Math.min(dt,1);z>1e-4;z-=.1)l.krok(Math.min(z,.1),ost,NIC)
  // sníh od radlice
  for(const l of this.linky)if(l.pluh){const v=l.voz[0],s=Math.sin(v.ry),c=Math.cos(v.ry),r=v.D.L/2-.5;/* pod střechou terminálu a prstu žádný sníh neleží */const venku=v.z<-46||v.z>23&&v.z<35&&v.x<192;this.sprej.dej(l.pluh,v.on&&l.v>2&&venku?{o:[v.x+s*r-c*.8,.25,v.z+c*r+s*.8],d:[s*l.v*.55-c*3.4,1.5,c*l.v*.55+s*3.4],pad:2.4,zivot:.9,rozptyl:1.5,velikost:.8,sila:.5}:null)}
  this.sprej.krok(H,fov)
  this.parkoviste(C,H/(2*Math.tan(fov*Math.PI/360)));
  // stíny se překreslí, jen když se něco hnulo tam, kde jsou vidět
  let pohyb=false;if(stin?.c&&stin.half<230)for(const v of this.P.vozy)if(v.on&&v.dirty&&Math.abs(v.x-stin.c.x)<stin.half&&Math.abs(v.z-stin.c.z)<stin.half){pohyb=true;break}
  this.P.step(C,fov,H,night);return pohyb}
 // Ukázka: celý příjezd tahače, nacouvání pod příď a odjezd; s.tlak={t: vteřiny do začátku vytlačování (záporné) , poloha: čas -> [x,z,ry] , T: doba tlačení, konec: [..]}
 tahac(n,o,s){let a=o.ta;const q=s.tlak,v=o.tl||(o.tl=o.v('tbl')),S=STANI[n],D=this.P.V.tbl,pn=o.m.pn,W=o.W,w=D.zp-D.zz
  if(!a){const gg=S.brany.filter(a=>a<5).sort((x,y)=>y-x),g=gg.find(a=>a!==o.brana()&&a>-30)??gg[0]??S.brany[0],b0=pn-1.55-D.cep*0,cou=[[0,b0+4],[0,-8,24],[1.2,-17,24],[1.2,S.R1,8.5]],i1=cesta(W([g,S.hl-14],[g,S.R1,5.5],[34,S.R1])),i2=cesta(W(...cou,[34,S.R1]));const A=new Akce([v],0),x1=11,s1=cesta(W([g,S.hl-14],[g,S.R1,5.5],[x1,S.R1])).L,s2=cesta(W(...cou,[x1,S.R1])).L,kon=4+D.zz;A.jed(i1,D.zz-2,s1,{v:5}).stuj(1.5).jed(i2,s2,kon+0,{v:1.9,a:.5});const T=A.t;A.t0=A.t=0;const ck=n==19?18:9/* na stání 19 přijede dřív, aby nepotkal pás od A320 */;for(const k of A.k){k.a-=T+ck;k.b-=T+ck}A.t0=-T-ck;A.k.push({a:-ck,b:0,T:ck});A.t=0
   const [ex,ez,er]=q.konec,dx=Math.sin(er),dz=Math.cos(er),zp=(l,k)=>[ex+dx*l+dz*k,ez+dz*l-dx*k],p0=zp(1.55+D.zz-.0,0),p1=zp(13,0),K=W([S.kor2,o.r.L+14,12],...o.zpet(o.brana())),c=cesta([p0,[p1[0],p1[1],12],...K]),B=new Akce([v],q.T+3.5);B.jed(c,0,c.L+4,{v:6,a:1.1});o.ta=a={A,B}}
  const t=q.t;if(t<0)return a.A.krok(t);if(t<q.T+3.5){const[x,z,ry]=q.poloha(Math.min(t,q.T));const ch=postav(v,{x,z,ry});v.ukaz(true);v.sviti(SV.svetla|SV.majak);a.A.last=a.B.last=null;return ch}return a.B.krok(t)}
}
const NIC=[] // na veřejných silnicích technika z plochy nepřekáží
const postav=(v,t)=>{const z=v.D.cep??-4.9;if(v.typ==='schopf'&&!v.tycka)v.tycka=v.nalozi('tyc',[0,0,-5.2,Math.PI]);const x=t.x-Math.sin(t.ry)*z,zz=t.z-Math.cos(t.ry)*z;if(v.on)v.ujel+=Math.hypot(x-v.x,zz-v.z)*-1;return v.poloz(x,zz,t.ry)}
