import * as T from 'three'
import {V,clamp} from './kit.js'
import {pripravRig,pripravGeo,pocitejOkna,Stroj,lak,detail,sklo,vrtule} from './stroj.js'
import {NATERY} from './natery.js'
import {NATEJ} from './natery_ej.js'
import {NATSI} from './natery_si.js'
import {NATMALSI} from './natery_mal_si.js'
import {chovani} from './chovani.js'
import {dalka,sdileny} from './dalka.js'
// Širokotrupá letadla (nova/tools/letadla/siroke.py). Každá délka má vlastní tvar, nátěr je jeden arch 3072 × 1792:
// nahoře trup rozvinutý podle úhlu, pod ním kýl zleva a zprava a dvě gondoly, dole konce křídel.
for(const k in NATMALSI)if(k.startsWith('ej-'))NATEJ[k.slice(3)]=NATMALSI[k];else NATSI[k]=NATMALSI[k]
const W=3072,HT=896,HK=640,HG=256,H=HT+HK+HG
// model, výška ocasu, dveře (od nosu, výška prahu)
export const SI={b788:['788',6.5,4.4],b789:['789',6.5,4.4],b78x:['78X',6.5,4.4],a332:['332',5.75,4.6],a333:['333',5.75,4.6],a359:['359',6.9,4.95],a35k:['35K',6.9,4.95],a380:['388',6.7,5.1],b772:['772',6.45,4.9],b773:['77W',6.45,4.9],b763:['763',5.6,4.1],at72:['AT7',20.1,1.2],at42:['AT4',15.6,1.2],q400:['DH4',4.9,1.1],crj900:['CR9',4.7,2.05],b190:['B19',3.8,1.35],d328:['D38',3.9,1.2]}
// kdo pro koho s ATR létá
const ATR={ABR:'FDX'}
// nákladní 767 nemá okna: dopravci, kteří ji jinak nemají, a letadla s gruzínskou značkou
const NAKLAD=new Set('DHK FDX UPS ABX GTI CKS TAY SWN BOX GEL IGT MGA PAC AMZ'.split(' '))
const plocha=m=>{const o=new T.CanvasTexture(m);o.flipY=false;o.colorSpace=T.SRGBColorSpace;o.anisotropy=12;return o}
function jmeno(c,sc,max=760){if(!sc.n)return;c.fillStyle=sc.c||'#333';c.textBaseline='middle';c.textAlign='left';let f=100;const F=()=>c.font=`700 ${f}px Helvetica,Arial,sans-serif`;F();while(c.measureText(sc.n).width>max&&f>40){f-=4;F()}const w=c.measureText(sc.n).width
 c.save();c.translate(520,318);c.scale(1,-1);c.fillText(sc.n,0,0);c.restore();c.save();c.translate(520+w,HT-318);c.scale(-1,1);c.fillText(sc.n,0,0);c.restore()}
// kýl linky, která tu má skutečný nátěr na jiném typu
async function kyl(c,air,tex,sc){
 const s=Object.keys(NATSI).find(k=>k.endsWith('-'+air));if(s){c.drawImage((await tex(`/m4/l/si-${s}.webp`)).image,0,HT,1920,HK,0,HT,1920,HK);return}
 const e=Object.keys(NATEJ).find(k=>k.endsWith('-'+air)),n=['a320','b738'].find(m=>m+'-'+air in NATERY);if(e||n){const im=(await tex(`/m4/l/${e?'ej-'+e:n+'-'+air}.webp`)).image,p=n==='b738'&&!e?150:0;for(const i of[0,1])c.drawImage(im,i*640+p,704,632-p,512,i*960,HT,952,HK);return}
 const g=[0,...(sc.s||[]).filter(x=>x<1),1];c.globalCompositeOperation='multiply';for(let i=0;i<g.length-1;i++){c.fillStyle=sc.t[Math.min(i,sc.t.length-1)];c.fillRect(0,HT+HK*(1-g[i+1]),1920,HK*(g[i+1]-g[i])+1)}c.globalCompositeOperation='source-over'}
// 777F vysílá stejný typ jako 777-200LR (B77L). Do Prahy s ním létá jen nákladní doprava, osobní 200LR mají tihle dopravci
const OSOBNI77L=new Set('ACA AIC PIA ETH TUA DAL JAI'.split(' '))
// nákladní stroj nemá okénka cestujících: z tvaru skel zůstane jen kabina
const bezOken=(g,z)=>{const P=g.attributes.position,I=g.index.array,o=[];for(let i=0;i<I.length;i+=3)if(P.getZ(I[i])<z)o.push(I[i],I[i+1],I[i+2]);g.setIndex(o);return g}
async function arch(v,air,schema,tex,nak){const k=v+'-'+air;if(air&&k in NATSI){const n=NATSI[k];return{map:await tex(`/m4/l/si-${k}.webp`),reg:[n[0],n[1]],barva:n[2],sc:null}}
 const ci=v+(nak?'-naklad':'-cisty'),n=NATSI[ci],t=await tex(`/m4/l/si-${ci}.webp`),sc=schema(air),m=document.createElement('canvas');m.width=W;m.height=H;const c=m.getContext('2d');c.drawImage(t.image,0,0);await kyl(c,air,tex,sc);if(sc.e){c.globalCompositeOperation='multiply';c.fillStyle=sc.e;c.fillRect(1920,HT,1152,HK);c.globalCompositeOperation='source-over'}jmeno(c,sc,v[0]==='A'||v==='DH4'||v==='CR9'?560:v==='B19'||v==='D38'?900:760);return{map:plocha(m),reg:[n[0],n[1]],barva:n[2],sc}}
export async function siroke(code,air,reg,{mem,RIG,GEO,GEO2,DET,ARCH,glb,tex,schema,znacka},type){if(code[1]==='t'&&ATR[air])air=ATR[air]
 const[v,dz,dy]=SI[code],nak=v==='763'&&(NAKLAD.has(air)||/^4L-/.test(reg||'')),n='si-'+(nak?'76F':v),F=type==='B77L'&&!OSOBNI77L.has(air),nn=n+(F?'F':''),base=await mem(RIG,n,()=>fetch(`/m4/${n}.json`).then(r=>r.json())),a=await mem(ARCH,nn+air+(nak?'n':''),()=>arch(F?'77F':v,air,schema,tex,nak)),rig=pripravRig(base),r4=r=>new T.Vector4(r[0]/W,r[1]/H,(r[2]-r[0])/W,(r[3]-r[1])/H)
 const geo=l=>mem(GEO,nn+l+'si',async()=>{const g=await glb(n,l);return['lak','detail','sklo','vrtule'].filter(k=>g[k]).map(k=>{const q=pripravGeo(g[k].clone());q.boundingSphere.radius=base.L*.6;if(k==='sklo')pocitejOkna(q,.14);return F&&k==='sklo'?bezOken(q,base.okna[0]-.5):q})})
 const[g1,dt]=await Promise.all([geo(1),tex(`/m4/${base.detail}.webp`)]),okna=base.malovana&&!nak?[base.oknay[0]-.12,base.oknay[1]+.12,base.okna[0]-.3,base.okna[1]+.3]:[98,99,0,0]
 const mats=[lak(a.map,rig,okna,reg?{t:znacka(reg,a.reg[0],a.barva),a:r4(a.reg[0]),b:r4(a.reg[1]),pul:HT/2/H}:null),mem(DET,n,()=>detail(dt,{},rig)),mem(DET,'sklo'+n,()=>sklo(base.malovana&&!nak?99:base.okna[0]-.5,base.trupR+.3))];if(g1[3])mats.push(mem(DET,'vrtule'+n,()=>vrtule(rig)))
 const D=(await dalka)?.letadla[n],g2=D?g1.map((g,i)=>mem(GEO2,g,()=>{const q=sdileny(g,D[i]);return F&&i===2&&q?bezOken(q,base.okna[0]-.5):q})):[],s=new Stroj(rig,mats,[null,g1,g2.length&&g2.every(Boolean)?g2:null],base.L*.6);s.setLod(1)
 let plny=0;s.detailne=()=>{if(!plny){plny=1;geo(0).then(g=>{s.geos[0]=g;plny=2})}return plny===2}
 // stojící letadlo: tlumiče stlačené tak, aby seděla výška ocasu z typového listu a trup stál vodorovně
 const m0=base.motory[0][2],lz=m0<-9?-6.5:m0>4?-1.5:m0+1,K=rig.kola,zd=base.zdvih,cm=clamp((base.vyska-base.HH-K.m)/zd,.08,.92),cn=clamp((K.m+zd*cm-K.n)/zd,.04,.92),yM=c=>K.m+.02+zd*c,L=base.L
 const z={zM:rig.zadni,zN:rig.pridove,posz:-L/2-base.pred,yM,yN:c=>K.n+.02+zd*c,kola:{m:K.rm,n:K.rn},stoj:[cm,cn],m:'si',x:base.stopa},zem=-yM(cm),sv=base.svetlo,ko=base.konec,x1=base.trupR*.72
 return{s,z,L,SP:base.rozpeti,HH:base.HH,FT:rig.hrbet+zem,FB:rig.bricho+zem,R:base.trupR,door:V(-base.trupR*.985,dy,-L/2+dz),chovani:chovani(s,z),
  svetla:{l:[-sv[0],sv[1],sv[2]],r:sv,t:base.zadni_svetlo||[0,base.osa.at(-1)[1],base.zad-.02],b:[0,rig.hrbet+.1,-3],b2:[0,rig.bricho-.25,-2],s1:[-ko[0],ko[1],ko[2]],s2:ko},
  lampy:[[-x1,rig.bricho+1.5,lz],[x1,rig.bricho+1.5,lz],[0,K.n+1.6,rig.pridove]]}}
