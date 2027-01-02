import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js'
import {V,clamp,mix} from './kit.js'
import {pripravRig,pripravGeo,pocitejOkna,posun,Stroj,lak,detail,sklo} from './stroj.js'
import {NATERY} from './natery.js'
import {NATMAL} from './natery_mal.js'
import {NATEJ} from './natery_ej.js'
import {PL3,LIV} from './livery.js'
import {chovani} from './chovani.js'
import {dalka,sdileny} from './dalka.js'
import {SI,siroke} from './siroka.js'
Object.assign(NATERY,NATMAL) // vlastní malované nátěry, čtvrtý údaj je barva motorů
// Rodiny A320 a 737 z FlightGearu (GPL v2): délka podle typu, motor a konec křídla podle typu a aerolinky, nátěr, imatrikulace, pohyb.
const GL=new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath('/vendor/jsm/libs/draco/')),TX=new T.TextureLoader(),W=2048,HT=704,mem=(m,k,f)=>{if(!m.has(k))m.set(k,f());return m.get(k)}
const A={p:[-9.6,-6.1],z:[4.85,9.8]},B={p:[-11,-7],z:[4.5,9]},Z={a319:{...A,a:1.6,b:2.13},a321:{...A,a:-4.27,b:-2.67},b737:{...B,a:3.05,b:2.79},b739:{...B,a:-1.37,b:-1.27}}
// rozměry z typových listů: délka, výška ocasu, dveře (od nosu, výška prahu)
const TYP={a319:[33.84,11.76,5,3.4],a320:[37.57,11.76,5,3.4],a321:[44.51,11.76,5,3.4],b737:[33.63,12.5,4.4,2.7],b738:[39.47,12.5,4.4,2.7],b739:[42.11,12.5,4.4,2.7],cs100:[35.02,11.6,4.96,3.1],cs300:[38.17,11.6,5.18,3.1],e170:[29.9,9.85,5.4,2.55],e175:[31.68,9.86,5.4,2.55],e17l:[31.68,9.86,5.4,2.55],e190:[36.24,10.57,5.4,2.6],e195:[38.65,10.55,5.4,2.6],e290:[36.33,10.85,5.4,2.85],e295:[41.6,10.7,5.4,2.7]}
const NEO={A19N:1,A20N:1,A21N:1,B38M:1,B39M:1},PW=new Set('WZZ DLH SWR AUA CFG AEE THY'.split(' ')),IAE=new Set('WZZ BAW QTR AEE'.split(' ')),PLOT=new Set('DLH BAW AFR SWR AUA FIN TAP IBE AEE EIN'.split(' ')),SPLIT=new Set('RYR TOM EXS'.split(' '))
export const umi=(type,code)=>!!TYP[code]||!!SI[code]
export function podoba(type,code,air){if(code[0]==='e')return{m:'ej',neo:code[1]==='2',v:code.slice(1).toUpperCase(),konec:''};if(code[0]==='c')return{m:'bcs',neo:true,v:code==='cs100'?'100':'300',konec:''};const m=code[0]==='a'?'a320':'b738',neo=!!NEO[type];return{m,neo,v:m==='b738'?(neo?'leap':'cfm'):neo?(PW.has(air)?'pw':'leap'):IAE.has(air)?'iae':'cfm',konec:m==='b738'?(neo||SPLIT.has(air)?'split':'vlnka'):!neo&&(code==='a319'||PLOT.has(air))?'plot':'sharklet'}}
const RIG=new Map(),GEO=new Map(),GEO2=new Map(),TEX=new Map(),ARCH=new Map(),DET=new Map()
const glb=(n,l)=>mem(GEO,n+l,()=>GL.loadAsync(`/m4/${n}-${l}.glb`).then(g=>{const o={};g.scene.traverse(x=>{if(x.isMesh)o[x.name]=x.geometry});return o}))
const geo=(n,l,code,vlastni)=>mem(GEO,[n,l,code,vlastni].join(),async()=>{const g=await glb(n,l),d=Z[code],rig=await mem(RIG,n,()=>fetch(`/m4/${n}.json`).then(r=>r.json()));return['lak','detail','sklo'].map(k=>{const q=pripravGeo(g[k].clone(),d);if(k==='sklo')pocitejOkna(q,n[0]==='e'?.17:.07);if(k==='lak'&&d&&!vlastni){const P=q.attributes.position,U=q.attributes.uv,h=HT/(n[0]==='a'?1216:1600),a=rig.z0+d.a,b=rig.z1-d.b;for(let i=0;i<U.count;i++)if(U.getY(i)<h)U.setX(i,(P.getZ(i)-a)/(b-a))}return q})})
const tex=u=>mem(TEX,u,()=>TX.loadAsync(u).then(t=>{t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.anisotropy=12;return t}))
// ---- arch nátěru: hotový obrázek, nebo na plátně přeskládaný na jinou délku či vybarvený v barvách aerolinky
const REZ={'a320-EZY':[2.2,-9.4,7.25]/* nápis je na každém boku jinde: levý střih, pravý před nápisem a za ním */,a320:-1.3,b738:0,'b738-TRA':4.8,'b738-THY':3,'a320-WZZ':-1.2,'a320-QTR':1.7,'a320-FIN':-1.2,'a320-THY':0,'a320-PGT':.15,'a320-EXS':-5.2},ROZTEC={a320:.533,b738:.508}
const PAS={'a320-WZZ':96,'a320-BAW':168,'a320-SAS':118,'a320-QTR':172,'a320-PGT':112,'a320-THY':140,'a320-EXS':62,'a320-AIZ':150,'a320-TKJ':150} // výška spodního pásu, který se stříhá zvlášť: nesmí vést nápisem
function preskladej(c,img,m,rig,d,rez,rezD,v){
 const H=img.height,z0=rig.z0,z1=rig.z1,n0=z0+d.a,n1=z1-d.b,s=z=>(z-z0)/(z1-z0)*W,t=z=>(z-n0)/(n1-n0)*W,P=ROZTEC[m]*4
 const kus=(a,b,o,y,h)=>{if(b-a>.001)c.drawImage(img,s(a),y,s(b)-s(a),h,t(a+o),y,t(b+o)-t(a+o)+.6,h)}
 const pas=(y,h,cuts)=>{let a=z0,o=d.a;for(const [z,k] of cuts){kus(a,z,o,y,h);if(k>0){a=z+k;o-=k}else{let L=-k,x=z;while(L>.01){const l=Math.min(P,L);kus(z,z+l,o+(x-z),y,h);x+=l;L-=l}a=z;o-=k}}kus(a,z1,o,y,h)}
 v??=m==='a320'?180:150;if(Array.isArray(rez)){pas(v,HT/2-v,[[rez[0],d.a+d.b]]);pas(HT/2,HT/2-v,[[rez[1],d.a],[rez[2],d.b]])}else pas(v,HT-2*v,[[rez,d.a+d.b]]);for(const y of[0,HT-v])pas(y,v,[[rezD,d.a],[6.2,d.b]]);c.drawImage(img,0,HT,W,H-HT,0,HT,W,H-HT)
 return r=>{const z=x=>z0+x/W*(z1-z0);return[t(z(r[0])-d.b),r[1],t(z(r[2])-d.b),r[3]]}}
const schema=a=>{if(PL3[a])return PL3[a];const l=LIV[a];return l?{t:[l[0],l[1]],s:[.66],n:l[2],c:l[0]}:{t:['#c9d0d6']}}
function vybarvi(c,H,sc){ // čistý trup: pruhy na kýlu, barva břicha, jméno bez loga
 c.globalCompositeOperation='multiply'
 if(sc.pruhy){const p=sc.pruhy,w=W/23;c.fillStyle=p;for(let i=0;i<24;i+=2)c.fillRect(i*w,0,w,HT);for(const x of[0,640])for(let i=0;i<14;i+=2)c.fillRect(x+i*46,HT,46,512)}
 else{const s=[0,...(sc.s||[]).filter(x=>x<1),1];for(let i=0;i<s.length-1;i++){c.fillStyle=sc.t[Math.min(i,sc.t.length-1)];const a=HT+512-(4+504*s[i+1])-(i===s.length-2?4:0),b=HT+512-(4+504*s[i])+(i?0:4);c.fillRect(0,a,1280,b-a)}
  if(sc.b){c.fillStyle=sc.b;c.fillRect(0,0,W,112);c.fillRect(0,HT-112,W,112)}}
 c.fillStyle=sc.wl||sc.w||(sc.pruhy?sc.pruhy:sc.t[sc.t.length-1]);if(sc.wl||sc.w)c.fillRect(1280,HT,768,512)
 c.globalCompositeOperation='source-over';if(sc.n){c.fillStyle=sc.c||'#333';c.textBaseline='middle';c.textAlign='left';let f=74;const F=()=>c.font=`700 ${f}px Helvetica,Arial,sans-serif`;F();while(c.measureText(sc.n).width>560&&f>30){f-=3;F()}
  c.save();c.translate(355,272);c.scale(1,-1);c.fillText(sc.n,0,0);c.restore();c.save();c.translate(355+c.measureText(sc.n).width,HT-272);c.scale(-1,1);c.fillText(sc.n,0,0);c.restore()}}
const NAHRADA={bcs:[[1420,132,1496,160],[1420,544,1496,572]],a320:[[1441,146,1514,173],[1441,530,1515,557]],b738:[[1290,232,1372,250],[1290,454,1372,472]]}
// kýl, barva motorů a jméno na čistý trup (A220 a E-Jety)
async function kylJmeno(c,air,sc,x0){const od=['a320','b738'].find(m=>m+'-'+air in NATERY)
 if(od){const f=(await tex(`/m4/l/${od}-${air}.webp`)).image,p=od==='b738'?150:0;for(const x of[0,640])c.drawImage(f,x+p,HT,632-p,512,x,HT,640,512)}else vybarvi(c,1216,{...sc,n:'',b:0,w:0,wl:0})
 if(sc.e){c.fillStyle=sc.e;c.fillRect(1280,HT,768,512)}
 if(sc.n){const D=air==='AFR';c.fillStyle=sc.c||'#333';c.textBaseline='middle';let f=D?66:74;const F=()=>c.font=`${D?800:700} ${f}px Helvetica,Arial,sans-serif`;F();while(c.measureText(sc.n).width>470&&f>30){f-=3;F()}const w=c.measureText(sc.n).width,ps=()=>{c.fillText(sc.n,0,0);if(D){c.fillStyle='#e1001a';c.beginPath();c.moveTo(w+9,-f*.36);c.lineTo(w+34,-f*.36);c.lineTo(w+20,-f*.10);c.lineTo(w+2,-f*.10);c.fill();c.fillStyle=sc.c}}
  c.save();c.translate(x0,272);c.scale(1,-1);ps();c.restore();c.save();c.translate(x0+w+(D?34:0),HT-272);c.scale(-1,1);ps();c.restore()}}
// E-Jety: kdo má vlastní nátěr, má ho pro každou délku zvlášť (nova/tools/letadla/ejet_natery.py); ostatní čistý trup, kýl ze svého A320 nebo 737 a jméno
const EJ2={'17L':'175'},EJA={SWR:'OAW',CLH:'DLH',HOP:'AFR'}
const archEJ=(v,air)=>mem(ARCH,'ej'+v+air,async()=>{const z=[v,EJ2[v],v==='175'?'17L':0].filter(Boolean),a=NATEJ[z[0]+'-'+air]?air:EJA[air]||air,k=z.map(q=>q+'-'+a).find(q=>q in NATEJ);if(k){const n=NATEJ[k];return{map:await tex(`/m4/l/ej-${k}.webp`),reg:[n[0],n[1]],barva:n[2],vl:true,sc:null}}
 const ci=z.map(q=>q+'-cisty').find(q=>q in NATEJ),n=NATEJ[ci],t=await tex(`/m4/l/ej-${ci}.webp`),sc=schema(a),k2=document.createElement('canvas');k2.width=W;k2.height=1472;const c=k2.getContext('2d');c.drawImage(t.image,0,0);await kylJmeno(c,a,sc,410)
 if(sc.wl||sc.w||sc.e){c.globalCompositeOperation='multiply';c.fillStyle=sc.wl||sc.w||sc.e;c.fillRect(0,1216,1024,256);c.globalCompositeOperation='source-over'}
 const o=new T.CanvasTexture(k2);o.flipY=false;o.colorSpace=T.SRGBColorSpace;o.anisotropy=12;return{map:o,reg:[n[0],n[1]],barva:n[2],vl:false,sc}})
// A220: trup, kýl a kryty motorů na jednom archu; kdo nemá vlastní nátěr, dostane kýl ze svého A320 nebo 737 a jméno na čistý trup
// A220 Smartwings létají v barvách Českých aerolinií (OK-FYC a další)
const arch220=(code,air)=>mem(ARCH,code+air,async()=>{if(air==='TVS')air='CSA';const v=code==='cs100'?'100':'300',nm=NATERY['bcs-'+v+'-'+air],vl=!!nm||air==='SWR'||air==='BTI'&&v==='300',reg=nm?[nm[0],nm[1]]:NAHRADA.bcs,barva=nm?.[2]||'#23262c',t=await tex(`/m4/l/bcs-${v}-${vl?air:'cisty'}.webp`);if(vl)return{map:t,reg,barva,vl:true,sc:nm?.[3]?{wl:nm[3]}:null}   // malované nátěry (malba.py): čtvrtý údaj je barva konců křídel
 const sc=schema(air),k=document.createElement('canvas');k.width=W;k.height=1216;const c=k.getContext('2d');c.drawImage(t.image,0,0);await kylJmeno(c,air,sc,345)
 const o=new T.CanvasTexture(k);o.flipY=false;o.colorSpace=T.SRGBColorSpace;o.anisotropy=12;return{map:o,reg,barva,vl:false,sc}})
const arch=(m,code,air,rig)=>m==='bcs'?arch220(code,air):m==='ej'?archEJ(code.slice(1).toUpperCase(),air):mem(ARCH,code+air,async()=>{
 const kl=m+'-'+air,ma=kl in NATERY,d=Z[code],vl=code==='a319'&&air==='TAP',n=NATERY[kl]||0,sc=ma?null:schema(air);let reg=n?[n[0],n[1]]:NAHRADA[m],barva=n?n[2]:air==='TOM'?'#ffffff':sc?.pruhy?'#333333':'#23262c'
 if(ma&&(!d||vl))return{map:await tex(`/m4/l/${kl}.webp`),reg,barva,vl,sc:n[3]?{e:n[3]}:sc}
 const t=await tex(`/m4/l/${ma?kl:m+'-cisty'}.webp`),img=t.image,H=img.height,k=document.createElement('canvas');k.width=W;k.height=H;const c=k.getContext('2d')
 if(d){const f=preskladej(c,img,m,rig,d,REZ[kl]??REZ[m],kl==='a320-WZZ'?-4.8:(d.p[0]+d.p[1])/2+.6,PAS[kl]);reg=reg.map(f)}else c.drawImage(img,0,0);if(sc)vybarvi(c,H,sc)
 const o=new T.CanvasTexture(k);o.flipY=false;o.colorSpace=T.SRGBColorSpace;o.anisotropy=12;return{map:o,reg,barva,vl,sc:n[3]?{e:n[3]}:sc}})
// skutečná imatrikulace z vysílače, napsaná tam, kde ji linka má
function znacka(text,r,barva){const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*(r[3]-r[1])/(r[2]-r[0]));const q=c.getContext('2d');q.fillStyle=barva;q.textAlign='center';q.textBaseline='middle';let f=c.height*1.32;const F=()=>q.font=`700 ${f}px "Helvetica Neue",Helvetica,Arial,sans-serif`;F();const w=q.measureText(text).width;q.translate(256,c.height*.54);q.scale(Math.min(1.25,506/w),1);q.fillText(text,0,0);const t=new T.CanvasTexture(c);t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
export async function hrdina(type,code,air,reg){
 if(SI[code])return siroke(code,air,reg,{mem,RIG,GEO,GEO2,DET,ARCH,glb,tex,schema,znacka},type)
 const f=podoba(type,code,air),n=f.m+'-'+f.v,base=await mem(RIG,n,()=>fetch(`/m4/${n}.json`).then(r=>r.json())),d=Z[code],a=await arch(f.m,code,air,base),rig=pripravRig(base,d),vl=!!a.vl
 const [g1,dt]=await Promise.all([geo(n,1,code,vl),tex(`/m4/${f.m==='b738'?'b738-cfm':f.m==='bcs'||f.m==='ej'?f.m:n}.webp`)]),sc=a.sc,barvy={gondola:sc?.e,winglet:sc?.wl||sc?.w}
 const c=f.m==='bcs',ej=f.m==='ej',H=f.m==='b738'?1600:ej?1472:1216,okna=ej?[1.02,1.60,base.okna[0]-.3,base.okna[1]+.3]:c?[.34,.92,f.v==='100'?-13.2:-13,f.v==='100'?8.4:10]:f.m==='a320'?[.05,'DLH SWR AUA SAS QTR BAW'.includes(air)&&air?1.02:1.42,-13.2+(d?.a||0),10.4-(d?.b||0)]:[.95,1.75,-14.6+(d?.a||0),12.2-(d?.b||0)],r4=r=>new T.Vector4(r[0]/W,r[1]/H,(r[2]-r[0])/W,(r[3]-r[1])/H)
 const mats=[lak(a.map,rig,okna,reg?{t:znacka(reg,a.reg[0],a.barva),a:r4(a.reg[0]),b:r4(a.reg[1]),pul:352/H}:null),mem(DET,n+JSON.stringify(barvy),()=>detail(dt,barvy,rig,f.m==='bcs'&&barvy.winglet?base.konec[0]-.95:0)),mem(DET,'sklo'+code,()=>sklo(ej?base.okna[0]-.5:c?(f.v==='100'?-13.2:-14.9):f.m==='b738'?-14.9+(d?.a||0):99))],D=(await dalka)?.letadla[n],g2=D?g1.map((g,i)=>mem(GEO2,g,()=>sdileny(g,D[i]))):[],s=new Stroj(rig,mats,[null,g1,g2.length&&g2.every(Boolean)?g2:null])
 s.skryj(f.konec==='plot'?['sharklet']:f.konec==='sharklet'?['fence']:f.konec==='split'?[]:['spodni']);s.setLod(1);let plny=0;s.detailne=()=>{if(!plny){plny=1;geo(n,0,code,vl).then(g=>{s.geos[0]=g;plny=2})}return plny===2}
 const z0=base.z0+(d?.a||0),[L,HH,dz,dy]=TYP[code],posz=-L/2-z0,kola=ej?{m:base.kola.rm,n:base.kola.rn}:c?{m:.535,n:.33}:{m:f.m==='a320'?.584:.565,n:f.m==='a320'?.38:.343},stoj=ej?[.394,.164]:f.m==='a320'?[.42,.10]:[.60,.02]
 const sed=f.m==='b738'?.044:f.m==='a320'?.008:.014,yM=c=>rig.kola.m+sed+.3048*c,z={zM:rig.zadni,zN:rig.pridove+(d?.a||0),posz,yM,yN:c=>rig.kola.n+sed+.3048*c,kola,stoj,m:f.m,x:ej?base.stopa:c?3:0}
 const zem=-yM(stoj[0]),tip=rig.tip,sp=rig.rozpeti/2,sv=ej?base.svetlo:c?[base.konec[0]-.06,base.konec[1],base.konec[2]-.35]:f.konec==='plot'?[17,.55,2.4]:f.m==='a320'?[17.02,.52,1.75]:[17.0,1.12,3.7]
 return{s,z,L,SP:rig.rozpeti,HH,FT:rig.hrbet+zem,FB:rig.bricho+zem,R:rig.trupR,door:V(-rig.trupR*.985,dy,-L/2+dz),chovani:chovani(s,z),
  svetla:{l:[-sv[0],sv[1],sv[2]],r:sv,t:[0,ej?1.5:c?1.0:f.m==='a320'?.62:1.6,ej?base.zad-.02:base.z1-(d?.b||0)+(c?.06:f.m==='a320'?.05:1.25)],b:[0,rig.hrbet+.1,-2.5],b2:[0,rig.bricho-(f.m==='a320'?.32:.35),-1.5],s1:ej?[-base.konec[0],base.konec[1],base.konec[2]]:[-sv[0]+.06,sv[1],sv[2]+.35],s2:ej?base.konec:[sv[0]-.06,sv[1],sv[2]+.35]},
  lampy:ej?[[-1.9,-.35,-3.9],[1.9,-.35,-3.9],[0,-1.45,rig.pridove]]:c?[[-1.95,-1.0,-5.6],[1.95,-1.0,-5.6],[0,-2.2,rig.pridove]]:f.m==='a320'?[[-2.45,-1.15,-5.1],[2.45,-1.15,-5.1],[0,-2.55,rig.pridove+(d?.a||0)+.1]]:[[-2.3,-.35,-4.9],[2.3,-.35,-4.9],[0,-1.75,rig.pridove+(d?.a||0)]]}}
