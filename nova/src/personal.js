import {teren} from './teren.js'
import {Color} from 'three'
import {V,clamp} from './kit.js'
import {svet,STANI} from './obsluha.js'
import {CESTUJICI} from './lide.js'
import {konecRamene} from './technika.js'
import {DECK} from './terminal.js'
import {DEN,los2} from './rytmus.js'
import {Haly,Zasoba,KROK,veci,poradi,kdy} from './haly.js'
// Kdo je kde a co zrovna dělá. Každý člověk má rozvrh v čase obsluhy svého stání, takže je s vozy vždy ve stejném okamžiku.
// Lidi nikdo nevysílá: je to naše režie podle běžných postupů, stejná v ukázce i naživo.
const TAU=Math.PI*2,o2=[0,0],mod=(a,b)=>((a%b)+b)%b
const los=s=>{let a=Math.imul(s+11,2654435761)>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const KUFRY=['#1b1d22','#2b3040','#7a2f3b','#223a5e','#8a8f94','#2f6b3c','#b9862f','#5b2b6d','#c9ccc8','#a8431f'].map(h=>new Color(h))
// co dělá člověk, který zrovna jen stojí: pomalu střídá klidné postoje, každý podle svého posunu f jinak
const stridej=(l,f=0)=>{const P=l.reduce((a,q)=>a+q[1],0);return(t)=>{let k=mod(t+f*P,P);for(const q of l){if(k<q[1])return q[0];k-=q[1]}return l[0][0]}}
// rozvrh: [kdy tam má být, a, b, kam se dívá [da,db], klip, průchozí body]; do dalšího bodu vyjde právě včas
class Role{
 constructor(c,S,plan,o={}){this.c=c;this.S=S;this.p=plan;this.o=o;this.d=plan.map((q,i)=>{if(!i)return 0;const l=[plan[i-1],...(q[5]||[]).map(v=>[0,...v]),q];let L=0;for(let j=1;j<l.length;j++)L+=Math.hypot(l[j][1]-l[j-1][1],l[j][2]-l[j-1][2]);return L})}
 smer(da,db){const f=this.S.f;return Math.atan2(-f[0]*db-f[1]*da,-f[1]*db+f[0]*da)}
 krok(t){const q=this.stav(t),c=this.c;if(!q){c.ukaz(false);return}c.poloz(q.x,q.z,q.ry,this.o.y||0).ukaz(true).hraj(q.k,q.f)}
 // kde má v čase t být, kam se dívá a co dělá
 stav(t){const p=this.p,c=this.c,o=this.o;if(t<p[0][0]||o.do!=null&&t>o.do)return null;let i=p.length-1;while(i>0&&t<p[i][0])i--;const q=p[i],n=p[i+1];let ry;
  if(n){const L=this.d[i+1],T=n[0]-q[0],v=Math.max(o.v||1.42,L/Math.max(.5,T)),s=L-(n[0]-t)*v;if(L>.3&&s>0){const l=[q,...(n[5]||[]).map(w=>[0,...w]),n];let z=s,j=1;for(;j<l.length-1;j++){const d=Math.hypot(l[j][1]-l[j-1][1],l[j][2]-l[j-1][2]);if(z<=d)break;z-=d}const a=l[j-1],b=l[j],d=Math.hypot(b[1]-a[1],b[2]-a[2])||1,k=clamp(z/d);const[x,y]=svet(this.S,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k);ry=this.smer(b[1]-a[1],b[2]-a[2]);const kl=v>1.85?'svizne':'chuze';this.otoc(ry,t);this.jde=true;return{x,z:y,ry:this.ry,k:kl,f:s/KROK[kl]+c.fz}}}
  const[x,z]=svet(this.S,q[1],q[2]);const tq=q[6]?q[6](t):q[3];ry=this.smer(tq[0],tq[1]);this.otoc(ry,t);const K=typeof q[4]==='function'?q[4](t,t-q[0]):q[4];this.jde=false;const s={x,z,ry:this.ry};return Array.isArray(K)?{...s,k:K[0],f:K[1]}:{...s,k:K||'stoj',f:K==='ohne'||K==='stop'?t-q[0]:t+c.fz*9}}
 // tělo se do nového směru natočí za půl vteřiny
 otoc(ry,t){const dt=t-(this.t??-1e9);this.t=t;if(this.ry==null||dt<0||dt>1){this.ry=ry;return}let d=mod(ry-this.ry+Math.PI,TAU)-Math.PI;this.ry+=clamp(d,-5.5*dt,5.5*dt)}
}
// dveře pro lidi: přízemí budovy před přídí; odsud parta přichází a sem se vrací, nikdo se nezjeví na ploše
const DV=(S,i=0)=>[-3+(i%4-1.5)*.8,S.hl-1.2],CH=1.45
const delka=(l)=>{let L=0;for(let j=1;j<l.length;j++)L+=Math.hypot(l[j][0]-l[j-1][0],l[j][1]-l[j-1][1]);return L}
const prijd=(S,plan,i,pres=[])=>{const d=DV(S,i),q=plan[0],L=delka([d,...pres,[q[1],q[2]]]);return[[q[0]-L/CH-.4,...d,[0,1],'stoj'],[q[0],q[1],q[2],q[3],q[4],pres,q[6]],...plan.slice(1)]}
const odejdi=(S,plan,i,kdy,pres=[])=>{const l=plan.filter(q=>q[0]<=kdy-1),q=l.at(-1),d=DV(S,i),T=kdy+delka([[q[1],q[2]],...pres,d])/CH;return[[...l,[T,...d,[0,-1],'stoj',pres]],{do:T+.1}]}
// parta u jednoho stání
class Parta{
 constructor(D,ob,s,n,seed){const s_=n;this.D=D;this.ob=ob;this.r=[];const S=ob.S,m=ob.m,{L,SP}=ob.r,r=los(seed),cl=(o,...v)=>{const c=D.novy(o,{r});for(const g of v)c.dej(...[].concat(g));this.lidi.push(c);return c};this.lidi=[];const cyk=ob.r.cyklus,trv=ob.r.trvale,K=ob.kufry,P=this.P=ob.perioda||420
  const role=(c,plan,o={})=>{const q=new Role(c,S,plan,o);q.cyk=o.cyk;this.r.push(q);return q},kl=SP/2,tyc=c=>{const v=c.dej('tycka');const w=c.dej('tycka');w.l=1;return c}
  this.role=role;this.cl=cl;this.siroky=SP>45
  // kdy parta odchází: v ukázce než začne vytlačování, naživo po prvním kole. cela: příchod i odchod dveřmi
  const odl=ob.r.odlet,kon=odl!=null?odl:150,cela=(c,plan,i,kdy,pa=[],pb=[],o={})=>{if(!ob.r.ziv)plan=prijd(S,plan,i,pa);const[p,q]=odejdi(S,plan,i+1,kdy,pb);return role(c,p,{...o,...q})}
  this.kon=kon
  // ---- navigátor: vede letadlo na stání, zkříží tyčky, ukáže špalky; jen u letadla, které právě přijíždí
  if(!trv){const c=tyc(cl('vesta','sluch')),b=-Math.min(8.6,-S.hl-1.8>9?8.6:7),z=ob.r.ziv?-22:0;/* živá obsluha počítá čas od 22 vteřin po zastavení */// potom obejde pravou stranu s kužely a před odletem je zase sebere
   const t0=kon-46;cela(c,[[z-46,-1.2,b,[0,1],'stoj'],[z-30,-1.2,b,[0,1],'vpred'],[z-4.2,-1.2,b,[0,1],'stop'],[8+z*.6,-1.2,b,[0,1],'spalky'],[17,-3.4,b+1.5,[1,2],'ceka'],[36,7.2,L*.33-.8,[0,1],'ohne',[[8.4,-5.6]]],[52,kl-.2,L*.56-.9,[0,1],'ohne'],[72,4.6,-6.2,[-1,1],'ceka2',[[kl-2,4],[8.4,-5.6]]],...odl!=null?[[t0,kl-.2,L*.56-.9,[0,1],'ohne',[[8.4,-5.6],[kl-2,4]]],[t0+17,7.2,L*.33-.8,[0,1],'ohne']]:[]],0,odl!=null?kon-25:150,[],[[8.4,-5.6]]);this.navig=c;this.tyc=c.veci.filter(v=>v.g==='tycka')}
  // ---- handler: špalky k příďovému kolu a potom kužely kolem letadla
  if(!trv){const c=cl('tricko','sluch'),body=[[6,.95,m.pn,[-1,0],'ohne'],[16,-1.5,-1.2,[1,0],'ohne'],[28,-7.2,L*.33-.6,[0,1],'ohne'],[42,-kl+.3,L*.56-.9,[0,1],'ohne'],[62,-.7,L+1.6,[1,0],'ohne',[[-6,L*.8]]]],t0=kon-66;
   cela(c,[[-46,3.6,-5.4,[-.4,1],'stoj'],...body,...odl!=null?[[t0,-.7,L+1.6,[1,0],'ohne'],[t0+20,-kl+.3,L*.56-.9,[0,1],'ohne'],[t0+34,-7.2,L*.33-.6,[0,1],'ohne'],[t0+47,-1.5,-1.2,[1,0],'ohne',[[-6,-1]]]]:[[108,-6.8,L*.62,[1,-.4],'stoj',[[-6,L*.86]]]]],2,odl!=null?kon-12:150,[],[[-5,-3]]);ob.kuzOd=[54.6,44.6,64.6,38.6,30.6,18.6];if(odl!=null)ob.kuzDo=[kon-46+1.6,t0+21.6,t0+1.6,kon-29+1.6,t0+35.6,t0+48.6]}
  // ---- vedoucí odbavení: stojí před přídí, kde vidí celé letadlo, občas něco vyřídí telefonem a obejde příď a nakládku. Od zdroje u pravé strany přídě si drží odstup.
  {const c=cl('zena');c.dej('mobil');const f=r(),dozor=stridej([['ceka2',19],['telefon',13],['rozhled',15],['hovor',21],['stoj',11]],f),x0=odl!=null?-3.3:.6/* před přídí bude stát tahač */,pl=[[trv?-1:odl!=null?11:2,x0,-5.8,[-x0*.4+.2,1],dozor],[70,-2.3,m.pn-.6,[1,.35],'rozhled'],...odl!=null?[[88,x0,-5.8,[-x0*.4+.2,1],dozor]]:[[92,5.6,m.pn+5,[-.5,1],'rozhled',[[-1.8,-3.4],[1.2,-5.2],[7.5,-5.0],[7.5,2.6]]],[120,6.8,m.pn+8,[.15,1],stridej([['stoj',14],['telefon',13],['ceka2',16]],f)],[206,x0,-5.8,[-x0*.4+.2,1],dozor,[[7.5,2.6],[7.5,-5.0]]]]];if(odl!=null)cela(c,pl,1,kon-9);else role(c,pl,{cyk:1})}
  // ---- bagážníci: dva v řetězu mezi klecí a pásem (co jeden pustí, druhý v tu chvíli bere), třetí obsluhuje pás
  if(K){const zp=6.15+(K.pv.D.pas?.zz||0),od=Math.min(...K.okna.map(o=>o[0])),klid=[9.3,m.kd-3.6];
   const prace=(f)=>(t)=>{const o=K.okna.find(o=>t>o[0]-1&&t<o[1]);if(!o)return'stoj';let k=mod((t-o[0]+f)/5,1);return['kufr',(o[2]?k:1-k)*5]};this.prace=prace
   const okna=K.okna,bok=[[9.8,-6],[9.8,m.kd-7]],sch=(a,b,f,cek,pr,zp)=>{const ze=zp?[-1,-.5]:[1,.45],postoj=stridej(zp?[['ceka2',17],['stoj',12],['ceka',20]]:[['ceka',18],['ceka2',16],['rozhled',12]],r()),l=[[cyk?22+zp:okna[0][0]-34+zp,cek[0],cek[1],ze,postoj]];for(const o of okna){l.push([o[0]+1+zp*.3,a,b,[-.6,.8],prace(f),[[pr,m.kd-1.4]]]);l.push([o[1]+9+zp,cek[0],cek[1],ze,postoj,[[pr,m.kd-1.4]]])}return l}
   for(const[a,b,f,cek,os,pr,zp]of[[9.25,m.kd+.8,0,[klid[0],klid[1]],'vesta',10.1,0],[10.15,m.kd+1.7,2.5,[klid[0]+1.5,klid[1]-.3],'bunda',11.2,1.6]]){const c=cl(os,'sluch'),v=c.dej('kufr',KUFRY[(r()*KUFRY.length)|0]);v.on=false;const pl=sch(a,b,f,cek,pr,zp),q=odl!=null?cela(c,pl,zp?3:2,okna.at(-1)[1]+27+zp,bok,[...bok].reverse().concat([[-3.6,-9]])):role(c,pl,{cyk:1});q.kuf=v;q.f=f;q.okna=okna}
   {const c=cl('tricko','sluch');const pl=[[cyk?24:-4,7.4,m.kd-3.4,[-.3,1],'ceka2'],[Math.max(30,od-3),7.0,m.kd-1.58,[0,1],'pult'],[(okna.at(-1)[1])+4,7.4,m.kd-3.6,[1,.3],stridej([['ceka2',16],['rozhled',12],['ceka',18]],r())]];if(odl!=null)cela(c,pl,1,okna.at(-1)[1]+31,bok,[...bok].reverse().concat([[-3.6,-9]]));else role(c,pl,{cyk:1})}}
  // ---- pilot s vestou obejde před odletem letadlo: příď, motor, konec křídla, podvozek, ocas. Jen u části letadel; drží se levé strany, vpravo se nakládá.
  if(odl==null&&trv&&los2(+s_,11)<.55){const c=cl('vesta'),z0=+s_===29?163:150;/* u 29 by se potkal s autobusem */role(c,prijd(S,[[z0,-2.0,-2.4,[.6,1],'rozhled'],[z0+9,-1.5,m.pn-1.6,[.7,1],'ohne'],[z0+24,-7.6,L*.30,[.5,1],'rozhled',[[-4.4,L*.16]]],[z0+46,-kl+.9,L*.60,[.2,-1],'rozhled'],[z0+66,-4.6,L*.62,[1,-.5],'ohne'],[z0+84,-3.6,L*.86,[1,.2],'rozhled'],[z0+98,-1.2,L+1.9,[.2,-1],'rozhled']],2).concat([[z0+98+10+(L+SP)/CH,...DV(S,2),[0,-1],'stoj',[[-5.6,L*.86],[-kl-1.5,L*.62],[-7.6,-3]]]]),{do:z0+98+10+(L+SP)/CH+.1,pil:1})}
  // ---- tankista u hadice
  const cis=ob.akce.find(a=>a.voz[0].typ.startsWith('cisterna'));if(cis){const k=cis.k.find(k=>k.T===118);const c=cl('bunda','sluch'),v=cis.voz[0],zb=m.kr-20.3-v.D.ridic[2],kab=[8.75,zb],pr=[[8.6,zb+2],[8.6,m.kr-2]];this.r.push(Object.assign(new Role(c,S,[[k.a+2,...kab,[-1,0],'stoj'],[k.a+21,7.9,m.kr+.5,[-1,0],'pult',pr],[k.a+50,8.4,m.kr-.6,[0,-1],'ceka'],[k.a+78,7.9,m.kr+.5,[-1,0],'pult'],[k.b-2,...kab,[1,0],'stoj',[...pr].reverse()]],{do:k.b-1}),{ak:cis,voz:v}))}
 }
 vytlac(q){if(this.tl)return;const{r}=this.ob,S=this.ob.S,L=r.L,kl=r.SP/2,D=this.D,z=los(77+this.r.length),mk=(...v)=>{const c=D.novy('vesta',{r:z});for(const g of v)c.dej(g);this.lidi.push(c);return c};const a=mk('sluch'),b=mk('sluch'),c=mk('sluch');b.dej('tycka');b.dej('tycka').l=1;c.dej('tycka');c.dej('tycka').l=1
  const kr=(c,e,i)=>{const[p,o]=odejdi(S,prijd(S,[[-70,e<0?-kl+2:kl-4,-4.2,[-e,1],'stoj'],[-24,e*(kl+2.4),L*.62,[-e,.3],'kridlo'],[14,e*(kl+2.4),L*.62-9,[-e,0],'stoj'],[34,e<0?-6:7.4,-6.4,[-e,1],'stoj']],i),i,q.T+6);return new Role(c,S,p,o)}
  this.tl={a,krid:[kr(b,-1,0),kr(c,1,3)],pred:new Role(a,S,prijd(S,[[-70,3.0,-6.2,[-1,1],'ceka2'],[-12,3.1,this.ob.m.pn-.4,[-1,.2],'pult']],1),{}),dom:svet(S,...DV(S,1))}}
 krok(tau,s,T=0,vozy=[]){this.vozy=vozy;const P=this.P,cyk=this.ob.r.cyklus,trv=this.ob.r.trvale,klid=!!this.ob.klid,zmena=this.klid!=null&&this.klid!==klid&&this.skok===this.ob.skok;this.klid=klid;this.skok=this.ob.skok;if(this.tyc)for(const v of this.tyc)v.on=tau<19;
  for(const q of this.r){let t=tau;if(q.ak)t=this.ob.cas(q.ak,tau);else if(cyk&&q.cyk&&tau>=0){const k=Math.floor(tau/P);t=tau-k*P;/* v dalších kolech už nikdo nepřichází znovu, jen pokračuje */if((k>0||trv)&&t<q.p[0][0])t=q.p.at(-1)[0]+60}else if(cyk&&tau>P-10&&!q.cyk&&q.o.do){t=1e9}if(q.ak){if(klid&&!q.ak.last)t=-1e9;q.krok(t);q.voz.venku=q.c.on}else if(q.o.pil)q.krok(klid?-1e9:tau%P);else if(q.cyk&&cyk)this.smena(q,t,klid,zmena,T);else q.krok(t);
   if(q.kuf){const o=q.okna.find(o=>t>o[0]-1&&t<o[1]);let on=false;if(o&&!q.jde){const k0=mod((t-o[0]+q.f)/5,1),k=o[2]?k0:1-k0;on=k>.12&&k<.60;if(!on)q.kuf.bar=1;else if(q.kuf.bar){q.kuf.bar=0;const h=KUFRY[Math.abs(Math.floor((t+q.f)/5)*7)%KUFRY.length],a=this.D.tOs.image.data;a.set([h.r,h.g,h.b],q.kuf.i*16+4)}}q.kuf.on=on}}
  if(s.tlak){this.vytlac(s.tlak);const t=s.tlak.t,l=this.tl;for(const k of l.krid)k.krok(t);
   if(t<0)l.pred.krok(t);else{const T=s.tlak.T,q=s.tlak.poloha(Math.min(t,T)),q1=s.tlak.poloha(Math.min(t,T)+.4),x=q[0]-Math.cos(q[2])*3.1,z=q[1]+Math.sin(q[2])*3.1,v=Math.hypot(q1[0]-q[0],q1[1]-q[1])/.4;
    if(t<T+4){l.s=(l.s||0)+(l.x==null?0:Math.min(.5,Math.hypot(x-l.x,z-l.z)));l.x=x;l.z=z;l.a.poloz(x,z,v>.25?q[2]+Math.PI:q[2]+Math.PI*.5).ukaz(true).hraj(v>1.75?'svizne':v>.25?'chuze2':'pult',v>1.75?l.s/KROK.svizne:v>.25?l.s/KROK.chuze2:t)}
    else{/* konec: odstoupí stranou, zvednutou tyčkou dá volno, počká, až letadlo odroluje, a jde zpátky dovnitř */const d=Math.min(1,(t-T-4)/6)*9,X=x-Math.cos(q[2])*d,Z=z+Math.sin(q[2])*d,w=(t-T-22)*1.95;
     if(w<=0)l.a.poloz(X,Z,d<9?q[2]-Math.PI/2:q[2]+Math.PI/2).ukaz(true).hraj(d<9?'chuze':'kridlo',d<9?d/KROK.chuze:t);
     else{const dx=l.dom[0]-X,dz=l.dom[1]-Z,D=Math.hypot(dx,dz);l.a.poloz(X+dx/D*w,Z+dz/D*w,Math.atan2(dx,dz)).ukaz(w<D).hraj('svizne',w/KROK.svizne)}}}}
  else if(this.tl){for(const k of this.tl.krid)k.c.ukaz(false);this.tl.a.ukaz(false)}}
 // klid na stání: kdo nemá co dělat, odejde dveřmi dovnitř, a než se program zase rozjede, přijde zpátky
 smena(q,t,klid,zmena,T){const c=q.c,S=this.ob.S;if(zmena&&(klid?c.on:true)){const i=this.r.indexOf(q);if(klid)q.go={T:T+i*2.1,od:[c.x,c.z],k:svet(S,...DV(S,i)),ven:1};else{const s=q.stav(t);q.go=s&&{T:T+11+i*1.4,od:svet(S,...DV(S,i)),k:[s.x,s.z]}}}
  const g=q.go;if(!g){klid?c.ukaz(false):q.krok(t);return}
  if(!g.ven){const s=q.stav(t);if(s)g.k=[s.x,s.z]}const mezi=svet(S,8,-6),l=[g.od,mezi,g.k];let z=(T-g.T)*CH;const L=delka(l);if(z>=L||z<-40){q.go=null;klid?c.ukaz(false):q.krok(t);return}if(z<0){g.ven?c.ukaz(true).hraj('stoj',T):c.ukaz(false);return}const s=z;let j=1;for(;j<2;j++){const d=Math.hypot(l[j][0]-l[j-1][0],l[j][1]-l[j-1][1]);if(z<=d)break;z-=d}const a=l[j-1],b=l[j],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,k=clamp(z/d);q.jde=true;const x=a[0]+(b[0]-a[0])*k,y=a[1]+(b[1]-a[1])*k,ux=(b[0]-a[0])/d,uy=(b[1]-a[1])/d;
  // na služební silnici dá přednost vozu
  const dT=T-(g.posl??T);g.posl=T;if((g.ven?L-s:s)<30&&s>1)for(const v of this.vozy){if(!v.on||v.parkuje||v.s==null)continue;const e=v.x-x,f=v.z-y,p=e*ux+f*uy;if(e*e+f*f<(v.D.L/2+4.5)**2&&p>-1){g.T+=dT;c.poloz(x,y,Math.atan2(ux,uy)).ukaz(true).hraj('stoj',T);return}}
  c.poloz(x,y,Math.atan2(ux,uy)).ukaz(true).hraj('chuze',s/KROK.chuze+c.fz)}
 skryj(){for(const c of this.lidi)c.ukaz(false)}
 pryc(){this.skryj();for(const c of this.lidi)this.D.zrus(c)}
}
// cestující na cestě mostem: zástup stejně rychlých lidí s nestejnými rozestupy. Cesta nekončí u dveří: tentýž člověk předtím seděl v čekárně a stál ve frontě (haly.js).
class Most{
 constructor(D,b,i,H){this.kolo=0;this.D=D;this.b=b;this.i=i;this.H=H;this.ven=this.nas=0}
 cesta(){const b=this.b,q=(x,y,z)=>{const v=V(x,y,z);return b.frame?b.frame.localToWorld(v):v},C=b.C.getWorldPosition(V()),P=[];if(b.f>0&&!b.frame)P.push(q(b.u,4.85,-12.4),q(b.u,4.55,-25.4));for(const k of b.krcek||[])P.push(q(...k));P.push(q(b.u,b.y+.1,b.z));P.push(V(C.x,C.y+.1,C.z));const d=b.frame?b.frame.localToWorld(b.door.clone()):b.door.clone(),n=d.clone().sub(C).setY(0).normalize();d.addScaledVector(n,1.1);d.y=C.y+.1;P.push(d);let L=[0];for(let j=1;j<P.length;j++)L.push(L[j-1]+P[j].distanceTo(P[j-1]));return{P,L,T:L.at(-1)}}
 // vidim: most je vidět zvenku. Výstup a nástup se nikdy nepotkají, hlídá to poradi().
 krok(tau,s,ob,vidim){const b=this.b,H=this.H;this.ven=this.nas=0;this.ted=null;if(!s){this.dok=null;this.byl=false;return}const pristaven=b.k>.985&&!!b.door,cyk=!!s.cyklus,P=ob?.perioda||420,k0=tau<0?0:Math.floor(tau/P);if(pristaven){if(this.dok==null)this.dok=this.byl?tau:0}else{this.byl=true;this.dok=null}
  if(cyk&&!ob?.klid)this.ted=tau-k0*P;const g=H.brana(b),uvnitr=!!g&&g.z.on;if(!vidim&&!uvnitr||ob?.klid)return;if(pristaven&&this.kl!==b.door.x+b.door.z||!this.c&&b.door){this.kl=pristaven?b.door.x+b.door.z:0;this.c=this.cesta()}const{P:C,L,T}=this.c||{T:45},q=poradi(T,{cyklus:cyk,perioda:P,odlet:ob?.r.odlet,dok:k0||s.trvale?0:this.dok||0}),t=cyk&&tau>=0?tau-k0*P:tau,pk=this.pt!=null&&t<this.pt-P/2?this.kolo^=1:this.kolo,hh=i=>Math.abs(Math.sin((i+1)*127.1+this.i*311.7)*43758.5)%1,N=Math.max(1,Math.floor((q.nas[1]-q.nas[0])/q.roz)+1)
  // každé druhé kolo má jiné klíče, aby se lidé na další let nepletli s těmi, kdo ještě jdou mostem
  this.pt=t;const kl=(i,dal)=>'m'+this.i+':'+(i*6+101+(pk+dal)%2*3),kv=i=>'m'+this.i+':'+(i*6+pk*3)
  const na=(k0,i,s,ven)=>{const w=ven?T-s:s;let j=1;while(j<C.length-1&&w>L[j])j++;const k=(w-L[j-1])/(L[j]-L[j-1]||1),A=C[j-1],B=C[j],dx=B.x-A.x,dz=B.z-A.z,l=Math.hypot(dx,dz)||1,h2=(hh(i)*37.7)%1,kraj=Math.min(1,w/2.5),bok=((ven?.3:-.3)+(h2-.5)*.3)*(j===C.length-1?1-k*.55:Math.min(1,(w-L[j-1])/1.1,(L[j]-w)/1.1))*kraj,c=H.Z.vem(k0);if(!c)return;veci(c,0);c.sv=.5;c.poloz(A.x+dx*k-dz/l*bok,A.z+dz*k+dx/l*bok,Math.atan2(dx,dz)+(ven?Math.PI:0),A.y+(B.y-A.y)*k).ukaz(true).hraj(c.kl,s/KROK[c.kl])}
  if(this.c&&(pristaven||!cyk&&t>100)){const[a,z]=q.ven,Le=uvnitr?g.ven.L:0;for(let i=Math.max(0,Math.ceil((t-a-(T+Le)/q.v)/q.roz-1));i<=(z-a)/q.roz;i++){const s=(t-kdy(a,i,hh(i),q))*q.v;if(s<0)break;if(s<=T){this.ven++;if(vidim)na(kv(i),i,s,true)}else if(uvnitr)H.dal(kv(i),g,s-T)}}
  if(pristaven){const c=q.nas[0];for(let i=Math.max(0,Math.ceil((t-c-T/q.v)/q.roz-1));i<N;i++){const s=(t-kdy(c,i,hh(i),q))*q.v;if(s<0)break;if(s<=T){this.nas++;if(vidim)na(kl(i,0),i,s,false)}}}
  if(uvnitr)H.nastup(this,g,t,q,N,hh,cyk?P:0,cyk&&ob&&ob.bude?.(k0+1,H.ryt),kl,!cyk?-84:k0===0&&!s.trvale?-20:null)}
}
export class Personal{
 // pro Tower Mode: čekárna prstu C, kde se zrovna nastupuje, zvenku přes sklo
 deje(){return this.mosty.filter(m=>m.b.f>0&&!m.b.frame&&m.ted>160&&m.ted<320).map(m=>({n:'Nástup do letadla',s:'Čekárna prstu C, lidé jsou naše režie',f:36,p:()=>[m.b.u+7,8.3,-16.5],t:()=>[m.b.u-1,6.3,-5]}))}
 constructor(D,bridges,scene){this.D=D;this.pa=new Map();this.haly=new Haly(D,scene,new Zasoba(D,200,i=>D.cestujici(500+i)));this.mosty=bridges.list.filter(b=>b.s).map((b,i)=>new Most(D,b,i,this.haly));this.B=bridges;this.pred=this.predhalim();this.ridici=[];this.ryt=DEN}
 // za volant se sadí jen řidiči nejbližších vozů
 rid(t,P,C,k){const l=[];for(const v of P.vozy){const r=v.D.ridic;if(!r||!v.on||v.venku)continue;const d=Math.hypot(v.x-C.x,v.y+1.5-C.y,v.z-C.z);if(1.8*k/d>15)l.push([d,v])}l.sort((a,b)=>a[0]-b[0]);const chci=l.slice(0,14).map(q=>q[1]);for(const c of this.ridici)if(c.voz&&!chci.includes(c.voz)){c.voz=null;c.ukaz(false)}
  for(const v of chci){let c=this.ridici.find(c=>c.voz===v);if(!c){c=this.ridici.find(c=>!c.voz);if(!c){const i=this.ridici.length;c=this.D.novy(['bunda','vesta','tricko','bunda'][i%4],{r:los(900+i)});this.ridici.push(c)}c.voz=v}let[x,y,z]=v.D.ridic;if(v.typ==='safeaero'){const e=konecRamene(v);x=e[0];y+=e[1]-2.32;z+=e[2]-3.30}const cs=Math.cos(v.ry),sn=Math.sin(v.ry);c.vys=.94;c.poloz(v.x+cs*x+sn*(z-.08),v.z-sn*x+cs*(z-.08),v.ry,v.y+y-.40).ukaz(true).hraj('sedi',t+c.fz*7)}}
 // před terminály. Terminál 2: odlety na estakádě, lidé chodí mezi auty u obrubníku a halou. Terminál 1: zastávka trolejbusu, kam chodí od příletů.
 // Dveře haly na estakádě neumíme z fotek přesně umístit, jejich místa jsou odhad.
 predhalim(){const r=los(4242),l=[],D=this.D,pos=['ceka','ceka2','telefon','stoj'],dest=c=>{if(r()<.62){c.des=c.dej('destnik',KUFRY[r()*KUFRY.length|0]);c.des.on=false}return c};
  for(let i=0;i<5;i++){const c=D.cestujici(200+i),u=[340,367,402,431,463][i]+r()*4;l.push({c,druh:'stoji',mez:(i+.5)/5,x:u,z:-61.3-r()*.5,ry:r()*TAU,y:DECK+.09+teren(u,-65),f:r()*99,k:pos[r()*4|0]})}
  for(let i=0;i<14;i++)l.push({c:D.cestujici(210+i),druh:'auto',mez:(i+.5)/14,i,x:400,z:-66,v:.95+r()*.4,T:112+r()*60,f:r()*400});
  for(let i=0;i<9;i++){const z=-293+i*2.1+r();l.push({c:dest(D.cestujici(300+i)),druh:'zast',mez:(i+.3)/9,i,x:334.5+r()*1.2,z,ry:Math.PI/2+(r()-.5)*1.3,f:r()*99,k:pos[r()*4|0],st:'ceka',v:1.25})}
  for(let i=0;i<6;i++)l.push({c:dest(D.cestujici(320+i)),druh:'vystup',mez:i/9,i,x:337.4,z:-285,v:1.3,st:'pryc'});return l}
 // chůze po lomené cestě; vrací false na konci
 jdi(q,l,s,y){let L=0;for(let j=1;j<l.length;j++){const a=l[j-1],b=l[j],d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(s<=L+d){const k=(s-L)/(d||1),x=a[0]+(b[0]-a[0])*k,z=a[1]+(b[1]-a[1])*k,ry=Math.atan2(b[0]-a[0],b[1]-a[1]),c=q.c;let u=mod(ry-(q.r??ry)+Math.PI,TAU)-Math.PI;q.r=(q.r??ry)+clamp(u,-.12,.12);if(Math.abs(u)>2.2)q.r=ry;for(const v of c.veci)if(v.g==='kufrik')v.stoji=0;c.poloz(x,z,q.r,y(x,z)).ukaz(true).hraj(c.kl,s/KROK[c.kl]);return true}L+=d}return false}
 venku(t,provoz,videt){const ry=this.ryt,T2=(x,z)=>DECK+.09+teren(x,z),T1=(x,z)=>.13+teren(x,z),mokro=ry.dest,tr=provoz.trol,zs=!!(tr?.voz[0].on&&tr.zs>0),prijel=zs&&!this.zs;this.zs=zs;
  const ULICE=[348.4,383.6,418.8,436.4,454],AUTA=[335,365,408,428.6,444,456,468],VSTUP=[351,387,417,447],DVERE=[-278.4,-284.2,-290,-296.6],HALA=[[301.5,-250],[311,-247.7],[321.6,-247.7],[321.6,-224.6]]
  for(const q of this.pred){const c=q.c;if(c.des)c.des.on=mokro;const zde=videt(q.druh==='zast'||q.druh==='vystup'?335:q.x,q.druh==='zast'||q.druh==='vystup'?-284:q.z),hosti=q.mez<ry.p*(ry.bourka?.5:1);
   if(q.druh==='stoji'){if(!zde||!hosti){c.ukaz(false);continue}c.poloz(q.x,q.z,q.ry,q.y).ukaz(true).hraj(q.k,t+q.f);for(const v of c.veci)if(v.g==='kufrik')v.stoji=1;continue}
   if(q.druh==='auto'){const k=Math.floor((t+q.f)/q.T),s=(t+q.f-k*q.T)*q.v*(mokro?1.12:1),a=AUTA[los2(q.i,k)*7|0]+.6+q.i%3*.8,d=[...VSTUP].sort((x,y)=>Math.abs(x-a)-Math.abs(y-a))[los2(q.i+50,k)>.7?1:0]+(q.i%4-1.5)*.9,u=ULICE.reduce((m,x)=>Math.abs(x-d)<Math.abs(m-d)?x:m)+(q.i%3-1)*.8,g=318.7+9*Math.round((u-318.7)/9)+(q.i%5-2)*.6,l=[[a,-72.8],[d,-62.6],[d,-53.2],[u,-51.4],[u,-18],[g,-13.5],[g,-9.6]],H=this.haly;if(los2(q.i+90,k)>.6)l.reverse();/* uvnitř haly je vidět jen zblízka */c.sv=0;if(!zde||!hosti||!this.jdi(q,l,s,(x,z)=>z<-60.4?T2(x,z):H.T2.y)||c.z>-59.6&&!(H.T2.on&&H.vid(c.x,c.y,c.z,.2))){c.ukaz(false);if(!zde||!hosti)q.r=null}else if(c.z>-60)c.sv=1;continue}
   // zastávka: čekají, po příjezdu trolejbusu nastoupí, další postupně přijdou od haly
   if(q.druh==='zast'){const slot=[q.x,q.z],dv=[339.05,DVERE.reduce((a,b)=>Math.abs(b-q.z)<Math.abs(a-q.z)?b:a)];if(prijel&&q.st==='ceka'&&c.on){q.st='nastup';q.t=t+9.5+q.i*.8/* nejdřív vystoupí, kdo přijel */}
    if(!ry.trol||!hosti&&q.st!=='nastup'){c.ukaz(false);if(q.st==='ceka'){q.st='pryc';q.t=t+20*los2(q.i,t|0)}continue}
    if(q.st==='pryc'&&t>q.t&&!(t<this.posl+1.9&&t>=this.posl)){q.st='jde';q.t=this.posl=t;q.r=null}
    if(!zde){c.ukaz(false);if(q.st==='nastup'){q.st='pryc';q.t=t+30*q.i/9}else if(q.st==='jde'&&t>q.t+95)q.st='ceka';if(q.st==='ceka')c.on0=1;continue}
    if(q.st==='ceka'||q.st==='nastup'&&t<q.t){c.poloz(...slot,q.ry,T1(...slot)).ukaz(true).hraj(c.des?.on?'telefon':q.k,t+q.f);for(const v of c.veci)if(v.g==='kufrik')v.stoji=1}
    else if(q.st==='nastup'){if(!this.jdi(q,[slot,dv],(t-q.t)*1.3,T1)){c.ukaz(false);q.st='pryc';q.t=t+8+los2(q.i,t|0)*70}}
    else if(q.st==='jde'){if(!this.jdi(q,[...HALA,[332.6,-224.6],[332.6,q.z],slot],(t-q.t)*q.v,T1)){q.st='ceka';q.r=null}}
    else c.ukaz(false);continue}
   if(prijel&&hosti){q.st='ven';q.t=t+1+q.i*1.1;q.dv=DVERE[q.i%4]+.5;q.r=null}
   if(q.st!=='ven'||t<q.t||!zde||!this.jdi(q,[[339.05,q.dv],[338-q.i*.5,q.dv+1.2],[338-q.i*.5,-223.6+q.i*.5],...[...HALA].reverse().map(([x,z])=>[x-.9-q.i*.5,z+.9+q.i*.5])],(t-q.t)*q.v,T1)){c.ukaz(false);if(t>(q.t||0)+2)q.st='pryc'}}}
 // naživo jde technik se sluchátky vedle příďového kola, dokud tahač tlačí
 zivytlak(dt,tl,videt){const M=this.zt||(this.zt=new Map());for(const[k,c]of M)if(!tl.some(q=>q.klic===k)){this.D.zrus(c);M.delete(k)}for(const q of tl){let c=M.get(q.klic);if(!c){if(this.D.plno())continue;c=this.D.novy('vesta',{r:los(q.klic.length*77+5)});c.dej('sluch');c.s=0;c.vv=0;M.set(q.klic,c)}const x=q.x-Math.cos(q.ry)*3.1,z=q.z+Math.sin(q.ry)*3.1;if(!videt(x,z)){c.ukaz(false);continue}if(c.on&&dt>0){const d=Math.min(.6,Math.hypot(x-c.x,z-c.z));c.s+=d;c.vv+=(d/dt-c.vv)*Math.min(1,dt*3)}c.poloz(x,z,c.vv>.3?q.ry+Math.PI:q.ry+Math.PI/2).ukaz(true).hraj(c.vv>.3?'chuze2':'pult',c.vv>.3?c.s/KROK.chuze2:c.s+performance.now()/1000)}}
 step(dt,t,provoz,stani,C,fov,H,tlaky=[]){this.ryt=provoz.ryt||DEN;const D=this.D,k=H/(2*Math.tan(fov*Math.PI/360)),videt=(x,z)=>1.8*k/Math.max(1,Math.hypot(x-C.x,C.y,z-C.z))>8.5
  for(const[n,p]of this.pa){const o=provoz.st.get(n);if(o!==p.ob){p.pryc();this.pa.delete(n)}}
  for(const[n,ob]of provoz.st){const s=stani[n];if(!s||ob.S.jen)continue;const x=ob.S.N[0]-ob.S.f[0]*18,z=ob.S.N[1]-ob.S.f[1]*18;let p=this.pa.get(n);if(!videt(x,z)){if(p?.on){p.skryj();p.on=false}continue}if(!p){if(D.plno()){/* místo uvolní parta, kterou zrovna nikdo nevidí */const z=[...this.pa].find(([,q])=>!q.on);if(!z)continue;z[1].pryc();this.pa.delete(z[0])}p=new Parta(D,ob,s,n,+n*31+7);this.pa.set(n,p)}p.on=true;p.krok(ob.tau,s,t,provoz.P.vozy)}
  this.haly.ryt=this.ryt;this.haly.step(t,this.ryt,C,k);for(const m of this.mosty){const s=stani[m.b.s],P=m.P||(m.P=m.b.root.getWorldPosition(V()));m.krok(s?s.tau:-1,s,provoz.st.get(String(m.b.s)),!!s&&videt(P.x,P.z))}this.haly.Z.uklid();for(const c of this.haly.personal)if(c.uz!==this.haly.Z.t-1)c.ukaz(false)
  this.venku(t,provoz,videt)
  this.zivytlak(dt,tlaky,videt);this.rid(t,provoz.P,C,k);D.step(dt,C,fov,H);this.hybe=D.blizko}
}
