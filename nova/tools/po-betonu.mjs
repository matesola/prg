// Kontrola pohybu letadel v ukázce: projde celou periodu po půl vteřině, normálně i v mrazu, a hlídá, že letadlo
//   1 jede jen po betonu (osy pojezdových drah, plochy a dráhy z public/geo.json),
//   2 neobjeví se a nezmizí na zemi ani blízko letiště,
//   3 neposkočí a neškubne rychlostí,
//   4 nepotká se s jiným letadlem a na dráze je samo.
// Spuštění: node nova/tools/po-betonu.mjs   (skončí chybou, když něco z toho neplatí)
import fs from 'fs';import {execSync} from 'child_process';import {fileURLToPath} from 'url';import path from 'path'
const K=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),tmp=path.join(K,'node_modules/.po-betonu.mjs')
fs.writeFileSync(tmp.replace('.mjs','-in.mjs'),`export {CAST,PERIODA,ready,pose,zMapy} from '${K}/nova/src/demo.js';export {toScene} from '${K}/nova/src/kit.js';export {off} from '${K}/nova/src/runway.js'`)
execSync(`npx esbuild ${tmp.replace('.mjs','-in.mjs')} --bundle --format=esm --platform=node --log-level=error --outfile=${tmp}`,{cwd:K,stdio:'inherit'})
globalThis.document??={createElementNS:()=>({addEventListener(){},removeEventListener(){}})} // demo.js přes runway.js a field.js táhne mraky.js, které hned načítají obrázek oblaků, a v node žádný dokument není
const {CAST,PERIODA,ready,pose,zMapy,toScene,off}=await import(tmp),g=JSON.parse(fs.readFileSync(path.join(K,'public/geo.json')))
const L=p=>{const o=[];for(let i=0;i<p.length;i+=2)o.push(toScene(p[i],p[i+1]));return o},TW=g.taxiway.map(t=>L(t.p)),AP=g.apron.map(t=>L(t.p)),RW=g.runway.map(t=>L(t.p))
const ds=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)},kCare=(x,z,S)=>{let b=1e9;for(const p of S)for(let i=1;i<p.length;i++)b=Math.min(b,ds(x,z,p[i-1],p[i]));return b}
const inP=(x,z,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
// jak daleko je bod od betonu: 0 na dráze a na ploše, jinak vzdálenost od nejbližší osy pojezdové dráhy
const odOsy=(x,z)=>kCare(x,z,RW)<22.5||AP.some(P=>inP(x,z,P))?0:kCare(x,z,TW)
const MEZ=6 /* m od osy: pojezdová dráha má na každou stranu 11,5 m a vnější kola Boeingu 777 jsou 5,5 m od osy letadla */;let chyb=0
const DELKA={BCS3:38.7,B738:39.5,A320:37.6},KROK=.5,DALEKO=3000 /* m od terminálu, kde se smí letadlo objevit nebo zmizet */,ROZESTUP=60,veta=(ok,t)=>{if(!ok)chyb++;console.log((ok?'v pořádku   ':'CHYBA       ')+t)}
zMapy(g);const C=CAST.filter(c=>c.out);for(const c of C)ready(c,DELKA[c.type])
for(const mraz of[false,true]){console.log(mraz?'\nV mrazu (s odmrazováním)':'Normálně');const S=C.map(c=>{const o=[];for(let t=0;t<PERIODA;t+=KROK)o.push(pose(c,t,mraz));return o}),N=S[0].length
 C.forEach((c,k)=>{const l=S[k];let max=0,kde='',skok=0,kdeS='',trh=0,kdeT='',vz=1e9,zmen=0,zem=0
  for(let i=0;i<N;i++){const s=l[i],q=l[(i+1)%N],r=l[(i+2)%N],t=i*KROK
   if(s.shown!==q.shown){const e=s.shown?s:q;zmen++;vz=Math.min(vz,e.y>40?Math.hypot(e.x,e.z):0)}
   if(!s.shown)continue;if(s.y<.05){zem++;if(!s.gear){const d=s.z>-121&&s.x>0&&s.x<200?0/* beton mezi prstem C a pruhem J BLUE, v geo.json jako plocha není */:odOsy(s.x,s.z);if(d>max){max=d;kde=` u ${Math.round(s.x)},${Math.round(s.z)} v čase ${t}`}}}
   if(q.shown&&r.shown){const v=Math.hypot(q.x-s.x,q.z-s.z)/KROK,w=Math.hypot(r.x-q.x,r.z-q.z)/KROK;if(v>skok){skok=v;kdeS=` v čase ${t}`}const j=Math.abs(w-v)/KROK;if(j>trh){trh=j;kdeT=` v čase ${t}`}}}
  veta(max<=MEZ&&zmen===2&&vz>DALEKO&&skok<130&&trh<3.5,`${c.flight.padEnd(10)} stání ${c.stand}: ${Math.round(zem*KROK)} s na zemi, nejdál od osy ${max.toFixed(1)} m${max>MEZ?kde:''}, mizí a objeví se ${Math.round(vz)} m daleko ve vzduchu${zmen===2?'':' ('+zmen+' změn)'}, největší zrychlení ${trh.toFixed(1)} m/s²${trh<3.5?'':kdeT}${skok<130?'':', skok'+kdeS}`)})
 let mn=1e9,kdo='',draha=0,kdoD='',vid=0;const naD=s=>{const[a,b]=off(0,s.x,s.z);return s.shown&&s.y<15&&Math.abs(b)<45&&a>-60&&a<3800},rozj=s=>s.co==='vzlet'
 for(let i=0;i<N;i++){let d=0,n=0;const kd=[];for(let a=0;a<C.length;a++){const p=S[a][i];if(!p.shown)continue;n++;if(naD(p)&&!(rozj(p)&&C.some((c,b)=>b!==a&&naD(S[b][i])&&S[b][i].co==='ven'))/* za rozjíždějícím se letadlem smí další najet na práh */){d++;kd.push(C[a].flight)}for(let b=a+1;b<C.length;b++){const q=S[b][i];if(!q.shown)continue;if(p.gear&&q.gear)continue;if(Math.abs(C[a].home[0]-p.x)+Math.abs(C[a].home[1]-p.z)<1||Math.abs(C[b].home[0]-q.x)+Math.abs(C[b].home[1]-q.z)<1)continue;const v=Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z);if(v<mn){mn=v;kdo=`${C[a].flight} a ${C[b].flight} v čase ${i*KROK}`}}}if(d>draha){draha=d;kdoD=kd.join(' a ')+' v čase '+i*KROK}vid=Math.max(vid,n)}
 veta(mn>ROZESTUP,`nejmenší vzdálenost dvou jedoucích letadel ${Math.round(mn)} m (${kdo})`);veta(draha<=1,`na dráze nejvýš ${draha} letadlo (za odlétajícím smí další najet na práh)${draha>1?': '+kdoD:''}`);console.log('            najednou vidět nejvýš '+vid+' letadla')}
fs.rmSync(tmp,{force:true});fs.rmSync(tmp.replace('.mjs','-in.mjs'),{force:true});process.exit(chyb?1:0)
