// Nejhrubší podoba zaparkovaných aut (110 trojúhelníků): python3 nova/tools/technika/mini/export.py, pak node nova/tools/technika/mini/mini.mjs 110 (vyžaduje npm balíček meshoptimizer mimo repo)
import {MeshoptSimplifier as S} from 'meshoptimizer'
import fs from 'fs'
await S.ready
const D=JSON.parse(fs.readFileSync('nova/tools/ref/dal.json')),cil=+(process.argv[2]||100),O={}
for(const t in D){const d=D[t],n=d.p.length/3,P=new Float32Array(d.p),A=new Float32Array(n*7),I=new Uint32Array(d.ix)
 for(let i=0;i<n;i++){A.set([d.n[i*3],d.n[i*3+1],d.n[i*3+2],d.c[i*3],d.c[i*3+1],d.c[i*3+2],d.uv1[i*2]/4],i*7)}
 const[r,e]=S.simplifyWithAttributes(I,P,3,A,7,[.25,.25,.25,.5,.5,.5,1],null,cil*3,.25,['Permissive','Prune'])
 console.log(t,I.length/3,'→',r.length/3,'chyba',e.toFixed(3));const m=new Map(),q=[];for(const i of r){if(!m.has(i))m.set(i,m.size);q.push(m.get(i))}const v=[...m.keys()],g=(a,k,z)=>v.flatMap(i=>a.slice(i*k,i*k+k).map(x=>+x.toFixed(z)));O[t]={i:q,p:g(d.p,3,3),n:g(d.n,3,2),uv:g(d.uv,2,4),uv1:g(d.uv1,2,2),c:g(d.c,3,3)}}
fs.writeFileSync('public/m4/mini.json',JSON.stringify(O));console.log(fs.statSync('public/m4/mini.json').size)
