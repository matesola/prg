// Nejhrubší tvary vozů a letadel do dálky. Ukládá se jen seznam trojúhelníků nad vrcholy středního tvaru, proto se po změně modelu musí spustit znovu:
// python3 nova/tools/dalka/export.py && node nova/tools/dalka/dalka.mjs (vyžaduje npm balíček meshoptimizer, cesta k němu v proměnné MESHOPT)
import fs from 'fs'
const{MeshoptSimplifier:S}=await import(process.env.MESHOPT||'meshoptimizer');await S.ready
const D=JSON.parse(fs.readFileSync('nova/tools/ref/dalka.json')),H={vozy:{},letadla:{}},U=[];let o=0
const uloz=(n,r)=>{U.push(...r);const q=[n,o,r.length];o+=r.length;return q}
for(const t in D.vozy){const d=D.vozy[t],n=d.n,A=new Float32Array(n*7);for(let i=0;i<n;i++)A.set([d.normal[i*3],d.normal[i*3+1],d.normal[i*3+2],d.color[i*3],d.color[i*3+1],d.color[i*3+2],d.uv1[i*2]/4],i*7)
 const f=(c,e)=>S.simplifyWithAttributes(new Uint32Array(d.i),new Float32Array(d.position),3,A,7,[.25,.25,.25,.5,.5,.5,1],null,c*3,e,['Permissive','Prune']);const[r,e]=f(120,.25),[k,e2]=f(36,1);console.log(t,d.i.length/3,'→',r.length/3,e.toFixed(3),'| stín',k.length/3,e2.toFixed(3));H.vozy[t]=[uloz(n,r),uloz(n,k)]}
const CIL=[900,800,420,118]
for(const t in D.letadla)H.letadla[t]=D.letadla[t].map((d,j)=>{const n=d.n,A=new Float32Array(n*7);for(let i=0;i<n;i++)A.set([d.normal[i*3],d.normal[i*3+1],d.normal[i*3+2],d.uv[i*2]*2,d.uv[i*2+1]*2,d.skinIndex[i],d.druh[i]],i*7)
 const[r,e]=S.simplifyWithAttributes(new Uint32Array(d.i),new Float32Array(d.position),3,A,7,[.25,.25,.25,1,1,4,4],null,Math.min(CIL[j]*3,d.i.length),.03,j>1?[]:['Prune']);console.log(t,j,d.i.length/3,'→',r.length/3,e.toFixed(4));return uloz(n,r)})
const J=Buffer.from(JSON.stringify(H)),p=Buffer.alloc(4+Math.ceil(J.length/2)*2);p.writeUInt32LE(p.length-4,0);p.fill(32,4);J.copy(p,4);fs.writeFileSync('public/m4/dalka.bin',Buffer.concat([p,Buffer.from(Uint16Array.from(U).buffer)]));console.log(fs.statSync('public/m4/dalka.bin').size>>10,'kB')
