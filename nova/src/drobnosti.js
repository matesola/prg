import {Mesh,CylinderGeometry,MeshStandardMaterial,Vector3,Matrix4} from 'three'
import {V,clamp,ease} from './kit.js'
import {cesta} from './cesty.js'
import {Akce} from './obsluha.js'
import {SV} from './technika.js'
import {DECK} from './terminal.js'
import {teren} from './teren.js'
import {VAL} from './valy.js'
import {Zvire} from './zvirata.js'
import {los2} from './rytmus.js'
// Drobnosti, kterých si všimne ten, kdo se dívá dlouho. Žádné úkoly ani body, nikde se neohlašují, jen si na ně občas přejede Tower Mode.
// Základ je skutečný: letiště hlídají sokolníci s dravci a loví hlavně zajíce, halu obcházejí psovodi s ovčáky v košíku, na valech stojí fotografové
// a nové dálkové linky vítá vodní slavobrána. Kdy a kde přesně se to děje, je naše režie.
const TAU=Math.PI*2,mod=(a,b)=>((a%b)+b)%b,KROK=1.47,zlom=u=>mod(u+Math.PI,TAU)-Math.PI
// ostrůvek trávy mezi pojezdovkami G a J
const TR={x:-248,z:-208,a:14,b:24},SOK=[-246,-181]
const poCeste=(l,s)=>{for(let j=1;j<l.length;j++){const a=l[j-1],b=l[j],d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(s<=d)return[a[0]+(b[0]-a[0])*s/d,a[1]+(b[1]-a[1])*s/d,Math.atan2(b[0]-a[0],b[1]-a[1])];s-=d}return null}
export class Drobnosti{
 constructor(scene,D,provoz){this.D=D;this.pr=provoz;const P=provoz.P,r=i=>({r:()=>los2(i++,7)})
  // sokolník
  this.sok=D.novy('bunda',r(1));this.auto=P.novy('kombi',{barva:[.70,.71,.71]});this.auto.poloz(SOK[0]+5.2,SOK[1]+3.4,-2.2);this.dravec=new Zvire(scene,'dravec',1.1)
  // zajíci
  this.zaj=[0,1,2].map(i=>({z:new Zvire(scene,'zajic',.5),x:TR.x+(i-1)*6,zz:TR.z+(i-1)*7,ry:i*2,t:i*1.7,st:'pase',f:0,n:i}))
  // psovod
  this.psovod=D.novy('vesta',r(40));this.pes=new Zvire(scene,'pes',1.05);this.vod=new Mesh(new CylinderGeometry(.007,.007,1,4).translate(0,.5,0),new MeshStandardMaterial({color:0x23262a,roughness:.8}));this.vod.raycast=()=>{};this.vod.visible=false;scene.add(this.vod)
  // fotografové na valech: místo na plošině, postava; mimo místo, kde stojí kamera vyhlídky
  this.foto=[['K',-3.35,.42,'pan2'],['K',-2.55,.55,'pan4'],['K',3.25,.40,'pani1'],['K',2.62,.60,'pani3',.66],['H',-3.1,.45,'pan1'],['H',3.2,.5,'pan3']].map(([k,x,z,o,vys],i)=>{const v=VAL[k],c=D.novy(o,r(60+i*9)),[u,w]=v.sv(x,z);if(vys)c.vys=vys;else c.fot=c.dej('fotak');const d=c.dej('destnik');d.on=false;return{c,v,x:u,z:w,i,dite:!!vys,d,ry:v.ry}})
  this.sl=new Map();this.cas=0}
 // jak rychle se co hýbe, jen z poloh ve scéně
 sleduj(dt,planes){if(!(dt>0))return;for(const[k,p]of planes){if(!p?.visible){this.sl.delete(k);continue}const o=p.position,q=this.sl.get(k);if(!q){this.sl.set(k,{x:o.x,z:o.z,v:0,p});continue}const d=Math.hypot(o.x-q.x,o.z-q.z)/dt;q.v+=((d>330?0:d)-q.v)*(1-Math.exp(-dt/.5));q.x=o.x;q.z=o.z;q.p=p}}
 step(dt,T,{ryt,night,ukazka,planes,C,fov,H}){const k=H/(2*Math.tan(fov*Math.PI/360)),t=this.cas+=dt,p=C.position,vid=(x,z,m=8)=>1.8*k/Math.max(1,Math.hypot(x-p.x,p.y,z-p.z))>m;this.sleduj(dt,planes)
  const den=ryt.h>=8.4&&ryt.h<17.6&&night<.25&&!ryt.dest&&!ryt.snih&&!ryt.bourka,sok=den&&(ukazka||los2(Math.floor(ryt.h*2),3)<.6)
  // přijede a odjede, jen když se na něj nikdo nedívá
  if(this.je!==sok&&(this.je==null||this.skok!==ryt.skok||Math.hypot(p.x-SOK[0],p.z-SOK[1])>520)){this.je=sok;this.auto.ukaz(sok)}this.skok=ryt.skok
  this.sokolnik(t,vid);this.zajici(dt,t,ryt);this.psovodi(t,ryt,vid);this.fotografove(dt,t,ryt,night,vid);this.brana(T,ryt,ukazka,planes)
  for(const z of[this.dravec,this.pes,...this.zaj.map(q=>q.z)])z.vidno(p,k);this.vod.visible=this.pes.o.visible&&this.L_}
 // ---- sokolník: dravec sedí na rukavici, pak krouží nad ostrůvkem a vrátí se
 sokolnik(t,vid){const c=this.sok;if(!this.je){c.ukaz(false);this.dravec.pryc();return}const[x,z]=SOK,h=mod(t,96),let_=clamp((h-22)/7)*clamp((84-h)/9),e=ease(let_),a=t*.33,r=14+5*Math.sin(t*.21),o=[TR.x+1+Math.cos(a)*r*.9,10+5*Math.sin(t*.17+1),TR.z+9+Math.sin(a)*r];
  const ry=e>.02?Math.atan2(o[0]-x,o[2]-z):.5;this.ry=(this.ry??ry)+clamp(zlom(ry-(this.ry??ry)),-.03,.03);const drzi=e<1;if(vid(x,z))c.poloz(x,z,this.ry,0).ukaz(true).hraj(drzi?'kufr':'ceka',drzi?1.9+.12*Math.sin(t*1.1):t);else c.ukaz(false)
  const ru=[x+.2,1.35,z+.3];if(c.on&&drzi){RU.setFromMatrixPosition(c.ruka(2,MR));const a=Math.cos(this.ry)*c.vys,b=Math.sin(this.ry)*c.vys;ru[0]=x+RU.x*a+RU.z*b;ru[1]=RU.y*c.vys+.19;ru[2]=z-RU.x*b+RU.z*a}if(e<=0){this.dravec.dej(ru[0],ru[1],ru[2],this.ry,0,0,-.9,0,1);this.q=null;return}
  const X=ru[0]+(o[0]-ru[0])*e,Y=ru[1]+(o[1]-ru[1])*e,Z=ru[2]+(o[2]-ru[2])*e,q=this.q||[X,Y,Z],dx=X-q[0],dy=Y-q[1],dz=Z-q[2],l=Math.hypot(dx,dz);if(l>.004)this.dr=(this.dr??Math.atan2(dx,dz))+clamp(zlom(Math.atan2(dx,dz)-(this.dr??Math.atan2(dx,dz))),-.12,.12);this.q=[X,Y,Z];
  // střídá klouzání a několik záběrů
  const mava=e<.98||mod(t,9)<2.6;this.dravec.dej(X,Y,Z,this.dr||0,t*17,mava?.85:.10,clamp(-dy*3,-.5,.5),e>.98?.42:0)}
 // ---- zajíci: pasou se, panáčkují, a když něco zahučí kolem, utečou na druhý konec ostrůvku
 zajici(dt,t,ryt){const ven=!this.je&&!ryt.dest&&!ryt.bourka;if(!ven){for(const q of this.zaj)q.z.pryc();return}let hluk=null;for(const s of this.sl.values())if(s.v>4&&s.p.position.y<25&&Math.hypot(s.x-TR.x,s.z-TR.z)<85)hluk=s
  for(const q of this.zaj){const n=q.n;if(hluk&&q.st!=='bezi'&&Math.hypot(hluk.x-q.x,hluk.z-q.zz)<62&&t>(q.klid||0)){const a=Math.atan2(TR.x-hluk.x,TR.z-hluk.z)+(n-1)*.5;q.st='bezi';q.c=[TR.x+Math.sin(a)*TR.a*.8,TR.z+Math.cos(a)*TR.b*.8];q.klid=t+14+n*3}
   if(q.st==='pase'&&t>q.t){const u=los2(n,Math.floor(t*3));if(u<.3){q.st='panak';q.t=t+2+u*9}else{const a=los2(n+5,t|0)*TAU,d=1+u*4,x=q.x+Math.sin(a)*d,z=q.zz+Math.cos(a)*d;if(((x-TR.x)/TR.a)**2+((z-TR.z)/TR.b)**2<1){q.st='hopka';q.c=[x,z]}else q.t=t+.5}}
   else if(q.st==='panak'&&t>q.t){q.st='pase';q.t=t+1.5+los2(n,t|0)*6}
   let y=0,amp=0,sk=q.st==='panak'?-.62:.06+.05*Math.sin(t*2.1+n);if(q.st==='hopka'||q.st==='bezi'){const rych=q.st==='bezi'?9.5:1.5,skok=q.st==='bezi'?1.9:.55,dx=q.c[0]-q.x,dz=q.c[1]-q.zz,d=Math.hypot(dx,dz);q.ry+=clamp(zlom(Math.atan2(dx,dz)-q.ry),-9*dt,9*dt);const s=Math.min(d,rych*dt);if(d<.12){q.st='pase';q.t=t+1+los2(n+9,t|0)*5}else{q.x+=dx/d*s;q.zz+=dz/d*s;q.f+=s/skok*TAU;y=Math.abs(Math.sin(q.f/2))*(q.st==='bezi'?.20:.10);amp=q.st==='bezi'?1:.6;sk=-Math.cos(q.f/2)*.22}}
   q.sk=(q.sk||0)+(sk-(q.sk||0))*(1-Math.exp(-dt*9));q.z.dej(q.x,y+(q.st==='panak'?.05:0),q.zz,q.ry,q.f,amp,q.sk)}}
 // ---- psovod obchází chodník před Terminálem 2
 psovodi(t,ryt,vid){const c=this.psovod,l=[[417,-55],[417,-62.5],[420,-69.7],[470,-69.7],[336,-69.7],[385,-69.7],[387,-62.5],[387,-55]],s=mod(t*1.12,460),o=ryt.bourka?null:poCeste(l,s);if(!o||!vid(o[0],o[1],9)){c.ukaz(false);this.pes.pryc();this.L_=false;this.ps=null;return}const[x,z,ry]=o;this.pr_=(this.pr_??ry)+clamp(zlom(ry-(this.pr_??ry)),-.06,.06);const a=this.pr_,y=DECK+.09+teren(x,z);c.poloz(x,z,a,y).ukaz(true).hraj('chuze',s/KROK);this.ps=[x,y,z]
  const px=x+Math.cos(a)*.62+Math.sin(a)*.35,pz=z-Math.sin(a)*.62+Math.cos(a)*.35;this.pes.dej(px,y,pz,a+.05*Math.sin(t*.9),s*7.4,.42);
  const u=this._u||(this._u=[V(),V()]);u[0].set(x+Math.cos(a)*.27,y+.86,z-Math.sin(a)*.27);u[1].set(px+Math.sin(a)*.30,y+.72,pz+Math.cos(a)*.30).sub(u[0]);this.vod.position.copy(u[0]);this.vod.scale.set(1,u[1].length(),1);this.vod.quaternion.setFromUnitVectors(NAHORU,u[1].normalize());this.L_=true}
 // ---- fotografové: čekají, a když se něco blíží, otočí se za letadlem; dítě mu zamává
 fotografove(dt,t,ryt,night,vid){this.fotoTed=ryt.p>=.75&&night<.35&&!ryt.bourka;for(const q of this.foto){const{c,v}=q,je=ryt.p>=.75&&night<.35&&!ryt.bourka&&!(ryt.dest||ryt.snih?q.i%3:0);if(!je||!vid(q.x,q.z,9)){c.ukaz(false);continue}let b=null,bd=2600;for(const s of this.sl.values()){if(s.v<20&&s.p.position.y<3)continue;const d=Math.hypot(s.x-q.x,s.z-q.z);if(d<bd&&s.p.position.y<700){bd=d;b=s}}
   const ry=b?Math.atan2(b.x-q.x,b.z-q.z):v.ry+.5*Math.sin(t*.13+q.i*2);q.ry+=clamp(zlom(ry-q.ry),-1.6*dt,1.6*dt);q.d.on=ryt.dest;const kl=b?q.dite?(bd<520?'vpred':'stoj'):'telefon':['ceka','stoj','ceka2'][(q.i+Math.floor(t/23))%3];if(c.fot)c.fot.on=!!b&&!q.d.on;c.poloz(q.x,q.z,q.ry,v.y).ukaz(true).hraj(kl,t+q.i*3.1)}}
 // ---- vodní slavobrána: v Ukázce při každém příletu airBalticu, tedy jednou za tři kola; v mrazu a v noci ne
 brana(T,ryt,ukazka,planes){const c=mod(T+420,1260),on=ukazka&&!ryt.mraz&&!ryt.bourka&&ryt.p>=.75&&c>=298&&c<480,S=this.pr.sprej;if(!on){if(this.br){for(const v of this.br.voz)v.ukaz(false);for(const i of[0,1,4,5])S.dej(i);this.br.on=false}return}
  if(!this.br){const P=this.pr.P,voz=[P.novy('panther'),P.novy('panther')],X=-175,jizdy=[[[-470,-190],[-330,-155,20],[-235,-128,20],[-205,-156,12],[X,-156]],[[-470,-190],[-330,-155,20],[-235,-124,20],[-205,-96,12],[X,-96]]],zpet=[[[X-30,-156],[-146,-156,8],[-146,-138,8],[-300,-141,20],[-470,-190]],[[X-30,-96],[-146,-96,9],[-146,-132,9],[-300,-138,20],[-470,-188]]]
   this.br={voz,A:voz.map((v,i)=>{const D=v.D,a=cesta(jizdy[i],9),b=cesta(zpet[i],9),A=new Akce([v],300+i*5.5);A.jed(a,D.zz-D.L/2,a.L+D.zz,{v:11,a:1.5}).do(402+i*6).jed(b,30+D.zz,b.L+D.L,{v:11,a:1.5});return A})}}
  this.br.on=true;const q=planes.get('uBTI'),pr=c>344&&c<401&&!(q?.visible&&c>352&&q.position.x>-128),s=this.sila=clamp((this.sila||0)+(pr?.02:-.03));this.br.A.forEach((A,i)=>{A.krok(c);const v=this.br.voz[i],w=i?-1:1;if(s<=0){S.dej(i);S.dej(i+4);return}v.sviti(SV.svetla|SV.majak)
   for(const[j,dx]of[[i,.9],[i+4,-.9]])S.dej(j,{o:[v.x+3.4,3.7,v.z],d:[dx,18.5,w*12.4],pad:4.9,zivot:3.7,rozptyl:1.15,velikost:1.7,barva:0,sila:s*.8})})}
 // co by stálo za záběr: pro Tower Mode, když nic nelétá
 deje(){const l=[],K=VAL.K;if(this.je)l.push({n:'Sokolník',s:'Biologická ochrana letiště, naše režie',f:30,p:()=>[SOK[0]-7,1.9,SOK[1]+10.5],t:()=>{const o=this.dravec.o.position,w=.72;return[SOK[0]+(o.x-SOK[0])*w,1.5+(o.y-1.5)*w,SOK[1]+(o.z-SOK[1])*w]}})
  if(this.zaj[0].z.on)l.push({n:'Zajíci u pojezdovky G',s:'Naše režie, ale opravdu tu žijí',f:11,p:()=>[TR.x+17,1.3,TR.z+27],t:()=>[this.zaj.reduce((a,q)=>a+q.x/3,0),.5,this.zaj.reduce((a,q)=>a+q.zz/3,0)]})
  if(this.psTed())l.push({n:'Psovod na obchůzce',s:'Terminál 2, naše režie',f:26,p:()=>{const o=this.psTed()||[400,0,-69.7];return[o[0]+7,DECK+1.9,-78.5]},t:()=>{const o=this.psTed()||[400,DECK,-69.7];return[o[0],o[1]+.8,o[2]]}})
  if(this.fotoTed){const a=K.sv(8.5,6.5),b=K.sv(-.4,.3);l.push({n:'Fotografové na valu',s:'Kněževes, naše režie',f:34,p:()=>[a[0],K.y+1.5,a[1]],t:()=>[b[0],K.y+1.1,b[1]]})}
  return l}
 psTed(){const o=poCeste([[417,-62.5],[420,-69.7],[470,-69.7],[336,-69.7],[385,-69.7]],mod(this.cas*1.12,460)-7.5);return o&&mod(this.cas*1.12,460)>12?[o[0],DECK+.09+teren(o[0],o[1]),o[1]]:null}
}
const NAHORU=new Vector3(0,1,0),RU=new Vector3(),MR=new Matrix4()
