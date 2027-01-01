// Kontrola provozu 1968: node nova/tools/letadla68/provoz.mjs [obrázek.json]. Jezdí se po betonu? Nedotknou se letadla? Kolik je vidět najednou?
import fs from 'node:fs'
import {execSync} from 'node:child_process'
const T='/tmp/provoz68.mjs';execSync(`npx esbuild nova/src/ruzyne1968/provoz68.js --bundle --format=esm --outfile=${T} --log-level=error`);const P=await import(T+'?'+Date.now())
const M=JSON.parse(fs.readFileSync('nova/src/ruzyne1968/data/letadla68.json')),W={};for(const l of Object.values(M))W[l.typ]=[l.delka,l.rozpeti];const N={'DC-9':[31.82,27.25],'DC-8':[45.87,43.41],'707':[46.61,44.42],'Il-14':[22.31,31.70]}
const mira=k=>W[k.split('|')[0]]||N[k.split('|')[0]],V=[]
const usek=(a,b,c,d)=>{const o=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);if(o(a,b,c)*o(a,b,d)<0&&o(c,d,a)*o(c,d,b)<0)return 0;const h=(p,u,v)=>{const w=[v[0]-u[0],v[1]-u[1]],t=Math.max(0,Math.min(1,((p[0]-u[0])*w[0]+(p[1]-u[1])*w[1])/(w[0]**2+w[1]**2)));return Math.hypot(p[0]-u[0]-t*w[0],p[1]-u[1]-t*w[1])};return Math.min(h(a,c,d),h(b,c,d),h(c,a,b),h(d,a,b))}
const tvar=(s,[L,S])=>{const r=[-s.dz,s.dx],f=(a,b)=>[s.x+s.dx*a+r[0]*b,s.z+s.dz*a+r[1]*b];return[[f(L/2,0),f(-L/2,0)],[f(L*.08,0),f(-L*.16,S/2)],[f(L*.08,0),f(-L*.16,-S/2)],[f(-L*.44,S*.18),f(-L*.44,-S*.18)]]}
function kontrola(krok,kol=84,dt=.5){let nej=0;const par={};for(let t=krok*40;t<krok*(40+kol);t+=dt){const l=[];for(let j=Math.floor(t/krok)-9;j<t/krok+1;j++){const k=P.kdo(j),m=mira(k),s=P.stav(j,t,m[0]);if(s)l.push([j,k,m,s,tvar(s,m)])}nej=Math.max(nej,l.length)
 for(let a=0;a<l.length;a++)for(let b=a+1;b<l.length;b++){if(l[a][3].y>8||l[b][3].y>8)continue;if(Math.hypot(l[a][3].x-l[b][3].x,l[a][3].z-l[b][3].z)>110)continue;let d=1e9;for(const u of l[a][4])for(const v of l[b][4])d=Math.min(d,usek(...u,...v));const p=[l[a],l[b]].map(x=>P.PORADI[(x[0]%4+4)%4]+':'+x[3].co).join(' × ');if(!(p in par)||d<par[p][0])par[p]=[+d.toFixed(1),l[a][1]+' × '+l[b][1],Math.round(t)]}}
 return{nej,par,min:Math.min(...Object.values(par).map(v=>v[0]))}}
if(process.argv[3]==='hledej'){for(let k=120;k<=200;k+=10)console.log(k,[0,10,20,30,40,50,60,70,80].map(c=>{P.ladeni(k,c);return kontrola(k,24,1).min}).join('  '));process.exit()}
const{nej,par}=kontrola(P.KROK);console.log('nejvíc letadel najednou',nej);for(const[k,v]of Object.entries(par).sort((a,b)=>a[1][0]-b[1][0]).slice(0,14))console.log(v[0]+' m',k,v[1],v[2])
for(const[i,L]of[[0,32],[1,38.85],[2,35.9],[3,53.12]]){const f=P.let68(i,L);console.log(f.m,'dovnitř',f.T_in.toFixed(0),'s, stojí',(f.vyjede-f.stoji).toFixed(0),'s, ven',(f.start-f.vyjede).toFixed(0),'s')}
const f0=P.let68(0,32.01),f2=P.let68(1,38.85);console.log('dvojice F1 stojí spolu od',f2.stoji.toFixed(0),'do',f0.vyjede.toFixed(0),'vstup',P.VSTUP)
const o=[];for(let j=0;j<4;j++){const L=mira(P.kdo(j))[0],f=P.let68(j,L),l=[];for(let t=f.dos;t<f.start+46;t+=1){const s=P.stav(j,t,L);l.push([s.x,s.z,s.v])}o.push(l)}fs.writeFileSync(process.argv[2]||'/tmp/provoz.json',JSON.stringify(o))
