import {Color,Group} from 'three'
import {Kit,MAT as M,clamp} from './kit.js'
import {DECK,D as PRSTD,DROOT} from './terminal.js'
import {teren,MESTO,PRED2} from './teren.js'
import {PIER} from './pier.js'
import {FA,FB,toWorld} from './t1.js'
import {DEN,los2} from './rytmus.js'
// Život uvnitř terminálů: fronty u přepážek, lidé na sedačkách, řada u východu. Kreslí a počítá se jen to, co je blízko kamery, zdálky vůbec nic.
// Každý člověk je funkce času, nic se neukládá, takže se dá scéna přetočit kamkoli. Podlahy, pulty a sedačky stojí v terminal.js, pier.js a t1.js, tady jsou jen jejich souřadnice.
// Doložené: u Terminálu 2 je kontrola společná v odletové hale, u Terminálu 1 až u jednotlivých východů (prg.aero). Kudy přesně lidé chodí a které přepážky jsou otevřené, je naše režie.
export const KROK={chuze:1.47,chuze2:.99,svizne:2.09,skufrem:.82}
const STEJNOKROJ=new Color('#1c2a4a')
const ease=x=>x*x*(3-2*x),PI=Math.PI
// ---- lomená čára s délkou: místo a směr v dané vzdálenosti, rohy se obcházejí obloukem
export class Cara{
 constructor(b){this.b=b;this.l=[0];for(let i=1;i<b.length;i++)this.l.push(this.l[i-1]+Math.hypot(b[i][0]-b[i-1][0],b[i][1]-b[i-1][1]));this.L=this.l.at(-1)}
 bod(s,o){const{b,l}=this;let i=1;while(i<b.length-1&&s>l[i])i++;const d=l[i]-l[i-1]||1,k=(s-l[i-1])/d,p=b[i-1],q=b[i];o[0]=p[0]+(q[0]-p[0])*k;o[1]=p[1]+(q[1]-p[1])*k;return o}
 // [x, z, natočení]
 na(s,o){const r=.45,a=this.bod(clamp(s-r,0,this.L),A),x=a[0],z=a[1],b=this.bod(clamp(s+r,0,this.L),B),m=this.bod(s,o);o[2]=Math.atan2(b[0]-x,b[1]-z);const w=o.b?o.b*Math.min(1,s/2.5,(this.L-s)/2.5):0;if(w>0||w<0){const q=o[2];m[0]+=Math.cos(q)*w;m[1]-=Math.sin(q)*w}if(s>r&&s<this.L-r&&!w){m[0]=(x+b[0])/2*.6+m[0]*.4;m[1]=(z+b[1])/2*.6+m[1]*.4}return o}
}
const A=[0,0],B=[0,0],O=[0,0,0],sir=(O,k)=>{let h=7;for(let i=0;i<k.length;i++)h=h*31+k.charCodeAt(i)|0;O.b=((h>>>0)%997/997-.5)*.95;return O}
// ---- společná zásoba cestujících pro mosty i vnitřky: kdo není vidět, půjčí postavu jinému; dokud je člověk vidět, podobu nemění
export class Zasoba{
 constructor(D,max,mk){this.D=D;this.max=max;this.mk=mk;this.m=new Map();this.volni=[];this.n=0;this.t=0}
 vem(k){let c=this.m.get(k);if(!c){c=this.volni.shift()||(this.n<this.max&&!this.D.plno(12)?this.mk(this.n++):null);if(!c)return null;this.m.set(k,c);c.vrat=c.vys}c.uz=this.t;return c}
 // po každém snímku: koho nikdo nechtěl, ten se skryje a uvolní
 uklid(){for(const[k,c]of this.m)if(c.uz!==this.t){c.ukaz(false);c.vys=c.vrat;c.sv=0;this.m.delete(k);this.volni.push(c)}this.t++}
}
// zavazadlo podle toho, co člověk dělá: 0 jde, 1 stojí, 2 sedí
export const veci=(c,st)=>{for(const v of c.veci){if(v.g==='kufrik')v.stoji=st;else if(v.g==='batoh'||v.g==='taska')v.on=st<2}}
// ---- průběh obsluhy v mostě: nejdřív všichni ven, a teprve když je most prázdný, začne nástup
export function poradi(T,{cyklus,perioda=420,odlet,dok=0}){
 if(cyklus){const v=1.12,a=Math.max(24,dok+2),b=a+88;return{v,roz:2.5,jit:.42,ven:[a,b],nas:[Math.max(176,b+T/v+8),perioda-T/v-4]}}
 // krátké odbavení v ukázce: most je přistavený jen asi sto vteřin, tak vystoupí a nastoupí jen hrstka lidí, ale po sobě
 const v=1.35,a=22,z=(odlet??150)-23,p=Math.max(2,(z-a-2*T/v-5)/2);return{v,roz:1.5,jit:.15,ven:[a,a+p],nas:[a+p+T/v+5,z-T/v]}}
export const kdy=(a,i,h,q)=>a+(i+h*q.jit)*q.roz
// ---- východy: přímka od dveří dozadu (fronta), cesta ven do terminálu a sedačky okolo
const svetle=[[-8,.8],[26,.34],[50,.92],[66,.62],[86,.95],[101,.55],[114,.16],[132,.8],[156,.4],[174,.95],[195,.6],[213,0]]
function sedackyC(){let seed=5;const r=()=>(seed=(seed*16807)%2147483647)/2147483647,l=[],ST=[41,75.6,110,146,183.3],BP=[[2,12],[52,65],[88,100],[116,131],[159,172],[197,211.5]],v=(l,u,m)=>l.some(([a,b])=>u>a-m&&u<b+m)
 // stejný los jako v pier.js, aby lidé seděli na skutečně postavených sedačkách
 const rada=(u,z0,n,s)=>{for(let q=0;q<n;q++)for(const d of[-1,1]){const x=u+d*.38,z=z0+s*q*.6,sl=Math.round((x+d*.35+3.75)/7.5)*7.5-3.75;if(Math.abs(sl-x-d*.35)<.95&&Math.min(Math.abs(z+9.2),Math.abs(z-20.4))<.5)continue;/* před touhle stojí sloup */l.push({x,z,ry:d*PI/2,rada:u})}}
 for(let u=-4.6;u<210;u+=3.1){if(ST.every(q=>Math.abs(q-u)>3.4))rada(u,-11,r()<.3?4:5,1);if(!v(BP,u,1.2)&&r()<.6&&ST.every(q=>Math.abs(q-u)>5))rada(u,-6.6,4,1);if(r()<.82)rada(u+.8,22.2,5,-1)}return l}
// ulička vedle sedačky nesmí vést přes pult ani sloup
const volno=(x,u)=>!(x>u-6.2&&x<u-2.9)&&Math.abs(((x+3.75)%7.5+7.5)%7.5-3.75)<2.72
const lavice=(od,po,kon,zs)=>{const l=[];for(let u=od;u<kon;u+=po)for(const z of zs)for(let q=-2;q<=2;q++)l.push({x:u+q*.62,z:z+.06,ry:0,rada:u});return l}
export class Haly{
 constructor(D,scene,zasoba){this.D=D;this.Z=zasoba;this.prah=30;this.brany=new Map();this.zony=[];this.p=-1;this.zasob=0
  const sv=(f)=>(a,b)=>f?toWorld(f,a,b):[a,b],zona=o=>{o.w=sv(o.f);o.r=o.f?.r||0;const[a,b,c,d]=o.box,P=[[a,c],[b,c],[a,d],[b,d]].map(p=>o.w(...p));o.x=P.reduce((s,p)=>s+p[0],0)/4;o.z=P.reduce((s,p)=>s+p[1],0)/4;this.zony.push(o);return o}
  this.C=zona({id:'C',skrz:(x,z)=>z<-12||z>23||x<-8,box:[-7,212,-12,23],y:PIER.floor,sedadla:sedackyC(),strop:9.8,pruchod:[[212.84,2.9,.12,3.4]]});this.Dz=zona({id:'D',skrz:(x,z)=>z>44||x<238&&z>25||x>476,box:[238.6,475.6,31.8,46.7],y:4.97,sedadla:lavice(PRSTD.u0+4,5.2,PRSTD.u1,[PRSTD.w1-3,PRSTD.w1-5.4]),strop:8.6,pruchod:[[238.75,34.2,.12,2.6]]})
  for(const[f,id,L,n0,s1]of[[FB,'B',200.2,-15.7,15.7],[FA,'A',197,-15.5,16.5]])this[id]=zona({id,f,skrz:()=>true,box:[1,L-.6,n0+.5,s1-.5],L,n0,s1,y:4.67,sedadla:lavice(4,4.6,L-3,[n0+2.6,n0+4.9,s1-2.6,s1-4.9]),strop:7.9,pruchod:[[L-.75,n0+6.75,.12,2.2],[L-.75,s1-6.75,.12,2.2]]})
  this.T2=zona({id:'T2',skrz:(x,z)=>z<-58||x>474,box:[309,475,-60,-11],y:DECK+.09+PRED2,strop:15.6+PRED2});this.T1=zona({id:'T1',skrz:(x,z)=>x>283||z<-4||z>97,f:FA,box:[247,285,-5,98],y:MESTO+.17,strop:7.3+MESTO});this.ST=zona({id:'ST',skrz:x=>x>298,box:[281.3,299.4,-341,-232],y:MESTO+.15,strop:13,pruchod:[[281.22,-303,.12,3.2],[281.22,-267,.12,3.2]]});this.SP=zona({id:'SP',skrz:(x,z)=>z>22,box:[215,239,13,24.8],y:4.97,strop:20})
  // tmavé průchody tam, kudy lidé odcházejí dál do budovy
  this.g=new Group();for(const z of this.zony){if(!z.pruchod)continue;const k=new Kit(),o=new Group();for(const[a,b,w,d]of z.pruchod){const[x,y]=z.w(a,b);k.box(M.dark,x,z.y+1.25,y,w,2.5,d,z.r);k.box(M.alu,x,z.y+2.56,y,w+.06,.12,d+.2,z.r)}k.build(o,{cast:false});o.visible=false;z.o=o;this.g.add(o)}scene.add(this.g)
  this.personal=[];this.odbaveni()}
 // ---- přepážky: každá otevřená má svou frontu. [x, z, směr fronty]
 odbaveni(){const T2=this.rady2=[],T1=this.rady1=[],U=[330.8,348.4,366,383.6,400.2,418.8,436.4,454],DV=[351,387,417,447],AU=[335,365,408,428.6,444,456,468],bl=(l,x)=>l.reduce((a,b)=>Math.abs(b-x)<Math.abs(a-x)?b:a),y2=this.T2.y
  for(let j=0;j<9;j++)for(const s of[-1,1]){const u=322+j*17.6,ul=bl(U,u+s*8.8),m=[...Array(9).keys()].sort((a,b)=>los2(j*20+s,a)-los2(j*20+s,b)).filter((v,i,l)=>!l.slice(0,i).some(w=>Math.abs(w-v)<2)).slice(0,2);if(Math.abs(ul-u-s*8.8)>2)continue;
   m.forEach((m,i)=>{const z=-45.5+m*2.2,id=j*40+(s+1)*10+i,dv=bl(DV,ul)+(los2(id,1)-.5)*2.4,px=318.7+9*Math.round((ul-318.7)/9)+(los2(id,2)-.5)*3.4,slot=q=>u+s*(3.1+.95*q);
    T2.push({id,mez:(i+.5)/2*.8+los2(id,3)*.2,u:[u+s*.62,z,s*PI/2],slot:q=>[slot(q),z+Math.sin(q*2.1+id)*.1],ry:-s*PI/2,n:2+los2(id,4)*3|0,S:26+los2(id,5)*22,f:los2(id,6)*500,prich:[[bl(AU,dv)+los2(id,7)*3,-72.8],[dv,-62.6],[dv,-53.4],[ul+s*.5,-51.2],[ul+s*.5,z-.2]],odch:[[slot(.5),z+1.05],[ul-s*.8,z+1.1],[ul-s*.8,-19],[px,-14],[px,-9.6]],pryc:-10.7,y:(x,z)=>z<-60.4?DECK+.09+teren(x,z):y2})})}
  const Y=this.T1.y;for(const zi of[8,24,40,56,72,88])for(const e of[-1,1]){const al=zi+e*8;if(al<-2||al>95)continue;const m=[...Array(7).keys()].sort((a,b)=>los2(zi+e,a)-los2(zi+e,b)).filter((v,i,l)=>!l.slice(0,i).some(w=>Math.abs(w-v)<2)).slice(0,2);
   m.forEach((m,i)=>{const x=258.7+m*2.4,id=zi*40+(e+1)*10+i,dv=bl([14,47,80],al)+(los2(id,1)-.5)*3,pz=-1.5+9*Math.round((al+1.5)/9)+(los2(id,2)-.5)*3,slot=q=>zi+e*(1.85+.95*q);
    T1.push({id,mez:(i+.5)/2*.8+los2(id,3)*.2,u:[x,zi+e*.5,e>0?0:PI],slot:q=>[x+Math.sin(q*2.1+id)*.1,slot(q)],ry:e>0?PI:0,n:2+los2(id,4)*3|0,S:28+los2(id,5)*24,f:los2(id,6)*500,prich:[[285.9,dv],[282,dv],[282,al+e*.5],[x+.2,al+e*.5]],odch:[[x-1.1,slot(.5)],[x-1.15,al-e*.8],[255,al-e*.8],[250.5,pz],[245.6,pz]],prycA:246.3,y:()=>Y})})}}
 // dokreslí jednoho člověka, když je dost blízko; h je jeho stálé číslo, aby neskočili všichni naráz
 clovek(k,x,z,ry,y,klip,f,st,h=0,sv=1){if(!this.vid(x,y,z,h))return null;const c=this.Z.vem(k);if(!c)return null;this.kus++;veci(c,st);c.sv=sv;c.poloz(x,z,ry,y).ukaz(true).hraj(klip==null?c.kl:klip,klip==null?f/KROK[c.kl]:f+c.fz*9);return c}
 vid(x,y,z,h){const e=this.e;return 1.8*e.k/Math.max(1,Math.hypot(x-e.C.x,y+1-e.C.y,z-e.C.z))>this.prah*(1+h*.3)}
 // ---- fronta u přepážky: v pravidelném rytmu jde první dál, ostatní popojdou, poslední přijde od dveří
 rada(q,t,id,p,z){if(q.mez>p*1.05)return;const n=Math.max(1,Math.round(q.n*(.45+.55*p))),T=(t+q.f)/q.S,F=Math.floor(T),ta=(T-F)*q.S,w=z.w,C=q.c?.n===n?q.c:q.c={n,a:new Cara([...q.prich,q.slot(n)].map(b=>w(...b))),b:new Cara([q.slot(0),...q.odch].map(b=>w(...b))),s:[...Array(n+1).keys()].map(j=>w(...q.slot(j)))},ry=q.ry+z.r
  {const u=w(q.u[0],q.u[1]);this.obsluha(id+q.id,u[0],u[1],q.u[2]+z.r,z.y,t+q.f)}
  for(let i=0;i<n;i++){const o=i*.5,k=clamp((ta-o)/1.15),a=C.s[i+1],b=C.s[i],h=los2(F+i,q.id),e=ease(k),x=a[0]+(b[0]-a[0])*e,y=a[1]+(b[1]-a[1])*e;const jde=k>0&&k<1;this.clovek(id+q.id+':'+(F+i),x,y,ry+(jde?0:(h-.5)*.7),z.y,jde?'chuze2':['ceka','ceka2','stoj','telefon'][(F+i)*7%4],jde?e*.95:t,jde?0:1,h)}
  for(let m=1;m<9;m++){const s=(ta+(m-1)*q.S)*1.12;if(s>C.b.L)break;const i=F-m;C.b.na(s,sir(O,id+q.id+':'+i));this.clovek(id+q.id+':'+i,O[0],O[1],O[2],z.y,null,s,0,los2(i,q.id))}
  for(let m=0;m<9;m++){const s=C.a.L-(q.S-ta+m*q.S-.6-n*.5)*1.12;if(s<0)break;const i=F+n+m;if(s>=C.a.L){const a=C.s[n];this.clovek(id+q.id+':'+i,a[0],a[1],ry,z.y,'stoj',t,1,los2(i,q.id))}else{C.a.na(s,sir(O,id+q.id+':'+i));this.clovek(id+q.id+':'+i,O[0],O[1],O[2],q.y(O[0],O[1]),null,s,0,los2(i,q.id))}}}
 obsluha(k,x,z,ry,y,t,kl='pult'){if(!this.vid(x,y,z,.1))return;let c=this.personal.find(c=>c.kdo===k)||this.personal.find(c=>c.uz!==this.Z.t&&c.uz!==this.Z.t-1);if(!c){if(this.personal.length>15||this.D.plno(12))return;c=this.D.novy(['pani1','pan1','pani3'][this.personal.length%3],{barva:STEJNOKROJ,r:()=>los2(this.personal.length,this.r_=(this.r_||0)+1)});this.personal.push(c)}c.kdo=k;c.uz=this.Z.t;c.sv=1;c.poloz(x,z,ry,y).ukaz(true).hraj(kl,t)}
 // ---- východ: fronta, sedačky okolo a cesta do budovy. b je most
 brana(b){let g=this.brany.get(b);if(g!==undefined)return g;g=null;const s=String(b.s);let z,d,fr,ven,rS,sek,odb;
  if(b.f>0&&!b.frame){z=this.C;const u=b.u,i=svetle.findIndex(q=>q[0]>u);sek=[svetle[i-1][0]+.9,svetle[i][0]-.9];fr=[[u,-12.4],[u-.1,-11.3],[u-1.9,-9.9],[u-1.9,3]];rS=4.75;ven=[[u,-12.4],[u+.1,-11.4],[u+1.5,-9.8],[u+1.5,1.4],[u+3,2.5],[213.2,2.5]];odb=[u-3.05,-8.7,PI/2];d={zadni:-3.6,prich:[[213.2,3.7],[u+2,3.7],[u-1.9,3]]}}
  else if(!b.frame){z=this.Dz;const r=DROOT.reduce((a,c)=>Math.abs(c+22.8-b.u)<Math.abs(a+22.8-b.u)?c:a),u=r+1.6,L1=45.85,L2=38.9,m=q=>PRSTD.u0+4+5.2*q+2.6,i=Math.round((u-m(0))/5.2),g1=m(i)>u-.4?m(i):m(i+1),g2=g1-5.2;const G1=Math.min(g1,473.6);sek=[u-15,u+15];fr=[[u,47],[u,L1],[G1,L1],[G1,L2],[G1-(G1>466?9:-9),L2]];ven=[[u,47],[u,L1],[g2,L1],[g2,35.4],[g2-1.5,34.2],[238.3,34.2]];if(G1>466){ven=[[u,47],[u,L1],[g2,L1],[g2,35.4],[g2-1.5,34.2],[238.3,34.2]]}rS=1.3;odb=[u+1.05,46.2,-PI/2-.5];d={mezery:m,zadni:L2,prich:[[238.3,36],[G1-(G1>466?9:-9),36.2],[G1-(G1>466?9:-9),L2]]};b.krcek=[[u,5.03,47],[u,4.73,68],[r+20.9,4.63,68]]}
  else{z=b.f>0?0:0;const f=Math.abs(b.frame.rotation.y)>.1?this.A:this.B;z=f;const e=b.z<0?-1:1,hr=e<0?f.n0+.5:f.s1-.5;if(Math.abs(hr)>Math.abs(b.z)||s==='0')g=null;let u=b.u;if(f===this.A&&Math.abs(u-62.7)<.1)u=64.2;const L1=hr-e*(e<0?.95:.75),L2=hr-e*6.3,L3=hr-e*6.9,m=q=>4+4.6*q+2.3,i=Math.round((u-m(0))/4.6),g1=m(i)<u+.3?m(i):m(i-1),g2=g1+4.6;if(g1<5)g=null;sek=[u-15,u+15];const G1=Math.max(6.3,g1),G2=G1+4.6;fr=[[u,hr],[u,L1],[G1,L1],[G1,L2],G1>16?[G1-9,L2]:[G1-Math.min(4.6,G1-1.6),L2]];ven=[[u,hr],[u,L1],[G2,L1],[G2,hr-e*5.9],[G2+1,L3],[f.L+.1,L3]];rS=1.1;odb=[u+(e<0?1.1:-1.1)*1,hr-e*.75,e<0?-PI/2:PI/2];d={mezery:m,zadni:L2,prich:[[f.L+.1,L2+e*.2],[G2+1.2,L2+e*.2],[G1,L2]]}
   if(f===this.A&&Math.abs(b.u-155)<.1){u=173.5;b.krcek=null}else b.krcek=[[u,4.5,hr],[u,4.46,b.z-e*1.4]]}
  const w=z.w,F=new Cara(fr.map(p=>w(...p))),max=Math.max(3,Math.min(11,Math.floor((F.L-rS)/.85)));let dz=0;{const l=new Cara(fr);for(let i=1;i<fr.length;i++)if(Math.abs(fr[i][1]-d.zadni)<.05)dz=l.l[i];if(!dz)dz=l.L-Math.abs(fr.at(-1)[1]-d.zadni)}
  // místa k sezení: ta nejblíž dveřím patří lidem na tenhle let
  const mist=z.sedadla.map((q,i)=>({...q,i})).filter(q=>q.x>sek[0]&&q.x<sek[1]&&(z!==this.C||q.z<-3)&&(!z.f&&1||Math.sign(q.z)===Math.sign(b.z))&&!this.stali(z,q.i,1)&&(z!==this.C||volno(q.x+Math.sign(q.ry)*1.15,b.u))).sort((a,c)=>Math.hypot(a.x-fr[0][0],a.z-fr[0][1])+los2(a.i,5)*6-Math.hypot(c.x-fr[0][0],c.z-fr[0][1])-los2(c.i,5)*6).slice(0,20)
  g={z,F,rS,max,pri:[],dpr:d.prich,ven:new Cara(ven.map(p=>w(...p))),odb:[...w(odb[0],odb[1]),odb[2]+z.r],prich:new Cara([...d.prich,...this.zpet(fr,F,dz,rS+max*.85)].map(p=>p.w?p:w(...p))),mist:mist.map(q=>{const pr=z===this.C?[[q.x+Math.sin(q.ry)*1.15,q.z],[q.x+Math.sin(q.ry)*1.15,d.zadni]]:(()=>{const kr=d.mezery(1)-d.mezery(0);let g=d.mezery(Math.round((q.x-d.mezery(0))/kr));if(Math.abs(g-fr[2][0])<.2)g+=q.x<g?-kr:kr;return[[q.x,q.z+.72],[g,q.z+.72],[g,d.zadni+(z.f&&b.z<0?.25:-.2)]]})();return{i:q.i,p:w(q.x,q.z),ry:q.ry+z.r,ul:pr.at(-1)[0],pr:pr.map(p=>w(...p))}}),fr,dz,w,pz:d.prich[0][1]}
  for(const q of g.mist)z.drzi=(z.drzi||new Set).add(q.i);this.brany.set(b,g);return g}
 // body fronty od ohybu dz k místu s (obojí vzdálenost ode dveří)
 zpet(fr,F,dz,s){const o=[],l=F.l;if(s>=dz)return[Object.assign(F.bod(s,[0,0]),{w:1})];o.push(Object.assign(F.bod(dz,[0,0]),{w:1}));for(let i=l.length-1;i>=0;i--)if(l[i]<dz-.01&&l[i]>s+.01)o.push(Object.assign(F.bod(l[i],[0,0]),{w:1}));o.push(Object.assign(F.bod(s,[0,0]),{w:1}));return o}
 // kdo sedí jen tak, bez ohledu na zdejší let
 stali(z,i,p=this.pz){if(z.drzi?.has(i))return false;const sv=z.id==='C'?svetle.filter(q=>q[0]<=z.sedadla[i].x).pop()[1]:.8;return sv>.3&&los2(i,z.id.charCodeAt(0))<.09*p}
 // lidé na tenhle let před nástupem. q: pořadí z poradi(), N: kolik jich nastoupí, hh(i): jejich stálé číslo, kl(i, příští): klíč. Volá Most
 nastup(m,g,tau,q,N,hh,P,klid,kl,od0){const{z,F,rS,max}=g,a=q.nas[0],r=i=>kdy(a,i,hh(i),q)-rS/q.v,r0=r(0),tj=i=>i<=max?r0-22+i*1.5:r(i-max-1)+.22*max+1.5
  for(let i=Math.max(0,Math.floor((tau-a)/q.roz)-1);i<N;i++){const ri=r(i),h=los2(i,m.i+3),k=kl(i,0);if(tau>=ri){const s=(ri+rS/q.v-tau)*q.v;if(s<=0)continue;O.b=0;F.na(s,O);this.clovek(k,O[0],O[1],O[2]+PI,z.y-(s<1?(1-s)*.35:0),null,rS-s,0,h*.4);continue}
   if(tau>=tj(i)){let p=0,hyb=0;for(let j=Math.max(0,i-max-2);j<i;j++){const x=clamp((tau-r(j)-.22*(i-j))/1.1);p+=1-ease(x);if(x>0&&x<1)hyb=1}p=Math.min(p,max);O.b=0;F.na(rS+p*.85,O);this.clovek(k,O[0],O[1],O[2]+PI+(hyb?0:(h-.5)*.6),z.y,hyb?'chuze2':['ceka','telefon','ceka2','stoj'][i*7%4],hyb?-p*.85:tau,hyb?0:1,h*.6);continue}
   if(!this.predtim(k,g,i,tau,tj(i),h,od0)&&i>g.mist.length+6&&tj(i)-tau>g.prich.L/1.38+20)break}
  // zaměstnanec u východu, jen když se blíží nástup
  if(tau>a-60&&tau<q.nas[1]+12)this.obsluha('b'+m.i,...g.odb,z.y,tau,tau>a-3&&tau<q.nas[1]?'pult':'ceka2')
  // za touhle obsluhou už přicházejí lidé na další let
  if(P&&!klid&&tau>100)for(let i=0;i<N;i++)this.predtim(kl(i,1),g,i,tau-P,tj(i),los2(i,m.i+3),null)}
 // než se postaví do fronty: přijde od terminálu, a kdo má místo, ještě si sedne. od: odkdy vůbec chodí (první let u stání), jinak chodí průběžně
 predtim(k,g,i,tau,tj,h,od){const z=g.z,mi=g.mist[i];
  if(mi){const c=mi.c||(mi.c=new Cara([mi.p,...mi.pr,...this.zpet(g.fr,g.F,g.dz,g.rS+Math.min(i,g.max)*.85)])),d=mi.d||(mi.d=new Cara([g.prich.b[0],g.w(mi.ul,g.pz),...mi.pr.slice().reverse(),mi.p])),od1=tj-c.L/1.1,ts=od==null?-150+(i*.618034%1)*120:od+d.L/1.22+i*1.7
   if(ts<od1-4){if(tau>=od1){c.na((tau-od1)*1.1,sir(O,k));return this.clovek(k,O[0],O[1],O[2],z.y,null,(tau-od1)*1.1,0,h*.6)}
    if(tau>=ts)return this.clovek(k,...mi.p,mi.ry,z.y,['sedim','ctu','sedim'][mi.i%3],tau+mi.i*3.1,2,h*.6);
    const s=d.L-(ts-tau)*1.22;if(s<0)return null;d.na(s,sir(O,k));return this.clovek(k,O[0],O[1],O[2],z.y,null,s,0,h*.6)}}
  const R=Math.min(i,g.max),pr=g.pri[R]||(g.pri[R]=new Cara([...g.dpr.map(p=>g.w(...p)),...this.zpet(g.fr,g.F,g.dz,g.rS+R*.85)])),s=pr.L-(tj-tau)*1.38;if(s<0)return null;pr.na(s,sir(O,k));return this.clovek(k,O[0],O[1],O[2],z.y,null,s,0,h*.6)}
 // vystupující od dveří mostu dál do budovy
 dal(k,g,s){if(s>g.ven.L)return;g.ven.na(s,sir(O,k));this.clovek(k,O[0],O[1],O[2],g.z.y-(s<1?(1-s)*.35:0),null,s,0,0)}
 step(t,ry=DEN,C,k){const e=this.e||(this.e={});e.C=C;e.k=k;this.kus=0;const p=this.pz=ry.p
  for(const z of this.zony){const[a,b,c,d]=z.box,co=Math.cos(z.r),si=Math.sin(z.r),q=z.f,X=q?(C.x-q.x)*co-(C.z-q.z)*si:C.x,Z=q?(C.x-q.x)*si+(C.z-q.z)*co:C.z,dx=Math.max(a-X,0,X-b),dz=Math.max(c-Z,0,Z-d),dd=Math.hypot(dx,dz);
   // shora přes střechu ani zezadu přes zeď dovnitř vidět není
   z.on=z.skrz(X,Z)&&1.8*k/Math.max(1,Math.hypot(dd,C.y-z.y))>this.prah&&(C.y-z.strop)<dd*1.5+1;if(z.o)z.o.visible=z.on;if(!z.on)continue
   if(z.sedadla){const n=z.drzi?.size||0;if(z.lp!==p||z.ln!==n){z.lp=p;z.ln=n;z.ls=[];z.sedadla.forEach((s,i)=>{if(this.stali(z,i))z.ls.push([i,...z.w(s.x,s.z),s.ry+z.r,los2(i,7),z.id+i])})}for(const[i,x,y,r,h,k]of z.ls)this.clovek(k,x,y,r,z.y,i%3===1?'ctu':'sedim',t+i*3.1,2,h)}}
  if(this.T2.on)for(const q of this.rady2)this.rada(q,t,'t',p,this.T2);if(this.T1.on)for(const q of this.rady1)this.rada(q,t,'o',p,this.T1)
  if(this.T2.on)this.stoji('T2',this.T2,t,p,10,i=>[[316,333,357,379,394,411,426,441,459,467][i],i%2?-16.5-los2(i,1)*3:-54.6+los2(i,1)*1.6,i%2?0:PI*(los2(i,2)-.5)])
  if(this.T1.on)this.stoji('T1',this.T1,t,p,8,i=>[i%2?249.5+los2(i,1)*2:282.9,2+i*11.5+los2(i,2)*2,i%2?-PI/2:los2(i,3)*6])
  if(this.SP.on)this.okno(t,p);if(this.ST.on)this.stara(t,p)
  // kdyby postavy docházely, práh se pomalu zpřísní, a když se uvolní, povolí
  this.prah+=clamp((this.Z.m.size>this.Z.max-12?52:30)-this.prah,-.05,.2)}
 stoji(id,z,t,p,n,f){for(let i=0;i<n;i++){if((i+.5)/n>p*.95)continue;const[a,b,r]=f(i),[x,y]=z.w(a,b);this.clovek(id+'s'+i,x,y,r+z.r,z.y,['telefon','ceka','ceka2'][i%3],t+i*13,1,los2(i,8))}}
 // velké sklo spojovací haly: pár lidí se dívá na plochu, mezi nimi rodič s dítětem
 okno(t,p){const z=this.SP,X=[216.9,217.6,221.1,225.2,229,229.9,232.9];for(let i=0;i<7;i++){if(i&&(i+.4)/7>p*.95)continue;const c=this.clovek('okno'+i,X[i],22.1-(i%3)*.25,(los2(i,1)-.5)*.5,z.y,['ceka','stoj','telefon','ceka2'][i%4],t+i*11,1,los2(i,8)*.5);if(c&&i===1)c.vys=.66}}
 // stará hala Terminálu 1: lidé, kteří na někoho čekají, a proud od průchodů k východům
 stara(t,p){const z=this.ST;this.stoji('ST',z,t,p,12,i=>[292.3+los2(i,1)*4.4,[-335,-310.5,-273,-238][i%4]+(los2(i,2)-.5)*3,-PI/2+(los2(i,3)-.5)]);const V=[-322,-284,-250];for(let i=0;i<16;i++){if((i+.5)/16>p)continue;const T=52+los2(i,4)*30,n=Math.floor((t+i*17)/T),s=(t+i*17-n*T)*(1+los2(i,5)*.3),pz=i%2?-303:-267,v=i%2?V[los2(i,n)*2|0]:V[1+los2(i,n)*2|0],o=(los2(i,6)-.5)*2,c=new Cara([[280.9,pz+o*.7],[284.6,pz+o],[295+o*.6,v+o],[300.9,v+o*.8]]);if(s>c.L)continue;c.na(s,sir(O,'v'+i+':'+n));this.clovek('v'+i+':'+n,O[0],O[1],O[2],z.y,null,s,0,los2(i,8)*.5)}}
}
