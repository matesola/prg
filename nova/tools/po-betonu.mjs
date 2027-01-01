// Kontrola, že letadla v ukázce nejezdí po trávě: projde trasy z demo.js a porovná je s osami pojezdových drah, plochami a drahami z public/geo.json.
// Spuštění: node nova/tools/po-betonu.mjs   (skončí chybou, když některá trasa opustí beton)
import fs from 'fs';import {execSync} from 'child_process';import {fileURLToPath} from 'url';import path from 'path'
const K=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),tmp=path.join(K,'node_modules/.po-betonu.mjs')
fs.writeFileSync(tmp.replace('.mjs','-in.mjs'),`export {trasy,NOSE} from '${K}/nova/src/demo.js';export {STANDS} from '${K}/nova/src/pier.js';export {toScene} from '${K}/nova/src/kit.js';export * as T from 'three';export {runwayPaths,CASTR,roll} from '${K}/nova/src/runway.js'`)
execSync(`npx esbuild ${tmp.replace('.mjs','-in.mjs')} --bundle --format=esm --platform=node --log-level=error --outfile=${tmp}`,{cwd:K,stdio:'inherit'})
const {trasy,NOSE,STANDS,toScene,T,runwayPaths,CASTR,roll}=await import(tmp),g=JSON.parse(fs.readFileSync(path.join(K,'public/geo.json')))
const L=p=>{const o=[];for(let i=0;i<p.length;i+=2)o.push(toScene(p[i],p[i+1]));return o},TW=g.taxiway.map(t=>L(t.p)),AP=g.apron.map(t=>L(t.p)),RW=g.runway.map(t=>L(t.p))
const ds=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)},kCare=(x,z,S)=>{let b=1e9;for(const p of S)for(let i=1;i<p.length;i++)b=Math.min(b,ds(x,z,p[i-1],p[i]));return b}
const inP=(x,z,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
// jak daleko je bod od betonu: 0 na dráze a na ploše, jinak vzdálenost od nejbližší osy pojezdové dráhy
const odOsy=(x,z)=>kCare(x,z,RW)<22.5||AP.some(P=>inP(x,z,P))?0:kCare(x,z,TW)
const MEZ=6 /* m od osy: pojezdová dráha má na každou stranu 11,5 m a vnější kola Boeingu 777 jsou 5,5 m od osy letadla */;let chyb=0
for(const[s,u]of Object.entries(STANDS).filter(([s])=>s==='19'||s==='20')){const w=NOSE-38.7/2,t=trasy(u,w);for(const[n,pts,od,po]of[['ven',t.ven,0,1],['dovnitř',t.dovnitr,0,.9/* konec je najetí na stání */]]){const c=new T.CatmullRomCurve3(pts.map(q=>new T.Vector3(q[0],0,q[1])),false,'centripetal');c.arcLengthDivisions=400;const len=c.getLength(),N=Math.ceil(len/2);let max=0,kde
  for(let i=Math.round(od*N);i<=Math.round(po*N);i++){const q=c.getPointAt(i/N),d=odOsy(q.x,q.z);if(d>max){max=d;kde=[Math.round(q.x),Math.round(q.z)]}}
  const ok=max<=MEZ;if(!ok)chyb++;console.log(`${ok?'v pořádku':'MIMO BETON'}  stání ${s} ${n.padEnd(8)} ${Math.round(len)} m, nejdál od osy ${max.toFixed(1)} m${kde?' u '+kde:''}`)}}
// přistání a vzlety: každou půlvteřinu smyčky, jen dokud jsou kola na zemi
runwayPaths(g);for(const c of CASTR){let max=0,kde,n=0;for(let t=0;t<420;t+=.5){const s=roll(c,t);if(!s.shown||s.y>.05)continue;n++;const d=odOsy(s.x,s.z);if(d>max){max=d;kde=[Math.round(s.x),Math.round(s.z),'čas '+t]}}const ok=max<=MEZ;if(!ok)chyb++;console.log(`${ok?'v pořádku':'MIMO BETON'}  ${c.flight} ${c.run}, ${n/2} s na zemi, nejdál od osy ${max.toFixed(1)} m${kde?' u '+kde:''}`)}
fs.rmSync(tmp,{force:true});fs.rmSync(tmp.replace('.mjs','-in.mjs'),{force:true});process.exit(chyb?1:0)
