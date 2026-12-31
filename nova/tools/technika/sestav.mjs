// Složí převedené i vlastní vozy do jednoho souboru: díly na osách, úsporné verze na dálku, komprese Draco.
// Spouští se z adresáře, kde je gltf-transform, draco3dgltf a meshoptimizer (viz docs/nova.md).
import {Document,NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {draco} from '@gltf-transform/functions';import {MeshoptSimplifier as S} from 'meshoptimizer';import dr from 'draco3dgltf';import fs from 'fs'
import * as V from '/home/claude/prg/nova/tools/technika/vozy.mjs'
const O='/tmp/gse/out/',CIL='/home/claude/prg/public/m4/',J=JSON.parse(fs.readFileSync(O+'predlohy.json')),B=fs.readFileSync(O+'predlohy.bin');await S.ready
const K=V.K,M=V.M,W=[3,3,2,3,2],G={},VOZY={}
const dil=(v,n)=>{const d=J[v].dily.find(x=>x.n===n);let o=d.od;return W.map(w=>{const a=new Float32Array(B.buffer.slice(B.byteOffset+o,B.byteOffset+o+d.c*w*4));o+=d.c*w*4;return a})}
const spoj=(...l)=>W.map((w,i)=>{const r=new Float32Array(l.reduce((s,d)=>s+d[i].length,0));let o=0;for(const d of l){r.set(d[i],o);o+=d[i].length}return r})
const posun=(d,x,y,z,ot=0)=>{const P=d[0].slice(),N=d[1].slice(),c=Math.cos(ot),s=Math.sin(ot);for(let i=0;i<P.length;i+=3){const a=P[i],b=P[i+2];P[i]=a*c+b*s+x;P[i+1]+=y;P[i+2]=-a*s+b*c+z;const e=N[i],f=N[i+2];N[i]=e*c+f*s;N[i+2]=-e*s+f*c}return[P,N,...d.slice(2)]}
const box=d=>{const a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];for(let i=0;i<d[0].length;i++){a[i%3]=Math.min(a[i%3],d[0][i]);b[i%3]=Math.max(b[i%3],d[0][i])}return[a,b]}
// geo: jméno -> [data, {r0: podíl blízké verze, r1: podíl vzdálené, e0, e1}]
const geo=(n,d,o={})=>{G[n]=[d,o];return n}
const voz=(n,o)=>{VOZY[n]=o;return o}
// trojúhelníky, které patří ke kolu jen podle textury (lem blatníku), se vrátí karoserii
const zbytky={};function ocista(v,n){const d=dil(v,n);if(v!=='transporter')return d;const z=[...d[0]].filter((_,i)=>i%3===2).sort((a,b)=>a-b),m=z[z.length>>1],yes=[],no=[];for(let t=0;t<d[0].length/9;t++){const zs=[0,1,2].map(q=>d[0][t*9+q*3+2]);(zs.every(q=>Math.abs(q-m)<.42)?yes:no).push(t)}const vyber=l=>W.map((w,a)=>{const r=new Float32Array(l.length*3*w);l.forEach((t,j)=>r.set(d[a].subarray(t*3*w,t*3*w+3*w),j*3*w));return r});(zbytky[v]=zbytky[v]||[]).push(vyber(no));return vyber(yes)}
function kola(v,jm){const l=[];for(const n of jm){const d=ocista(v,n),[a,b]=box(d),c=[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],r=(b[1]-a[1])/2;geo(v+'.'+n,posun(d,-c[0],-c[1],-c[2]),{r1:.2});l.push({g:v+'.'+n,p:c.map(x=>+x.toFixed(4)),r:+r.toFixed(3),s:/^predni[LP]$/.test(n)?1:0})}return l}
function vlastni(v,r,rez={}){const rd=V.RIDICI.get(r.k);geo(v+'.telo',r.k.out(),rez);const l=[];r.kola.forEach(([x,z,R,w,s],i)=>{const g=v+(r.kolo2&&!s?'.kolo2':'.kolo');if(!G[g])geo(g,(r.kolo2&&!s?r.kolo2:r.kolo).out(),{r1:.12,e1:.06});for(const q of[1,-1])l.push({g,p:[q*x,R,z],r:R,s,o:q<0?1:0})});return voz(v,{telo:v+'.telo',kola:l,L:r.L,W:r.W,H:r.H,zp:r.zp,zz:r.zz,lampy:r.lampy,ridic:rd})}
const hw=d=>{const[a,b]=box(d);return[+(b[2]-a[2]).toFixed(2),+(Math.max(-a[0],b[0])*2).toFixed(2),+b[1].toFixed(2)]}
function prevzaty(v,kk,extra,dalsi={}){let t=dil(v,'telo'),rd;if(extra){const k=new K();extra(k);rd=V.RIDICI.get(k);t=spoj(t,k.out())}const l=kola(v,kk);if(zbytky[v])t=spoj(t,...zbytky[v]);geo(v+'.telo',t,dalsi.rez||{});const pr=l.filter(k=>k.s),za=l.filter(k=>!k.s),[L,Wd,H]=hw(t);const st=a=>a.length?+(a.reduce((s,k)=>s+k.p[2],0)/a.length).toFixed(3):null;return voz(v,{telo:v+'.telo',kola:l,L,W:Math.min(Wd,3),H,zp:st(pr)??0,zz:st(za)??0,ridic:rd,...dalsi.o})}
const T4SVETLA=k=>{for(const s of[1,-1]){k.rb(M.svetlo,s*.70,.945,2.165,.24,.125,.05,.02,-.17,s*.32);k.rb(M.zadni,s*.80,.86,-2.268,.13,.16,.03,.012)}}
const PRED=['predniL','predniP']
// ---- vlastní
vlastni('cobus',V.cobus());const tb=V.tbl();vlastni('tbl',tb).cep=tb.cep;vlastni('dodavka',V.dodavka())
for(const t of['auto','kombi'])vlastni(t,V.auto(t));geo('taxi',V.taxi().out())
{const r=V.klec();vlastni('klec',r,{r1:.18,e1:.05});Object.assign(VOZY.klec,{oje:{g:geo('klec.oje',r.oje.out(),{r1:.4}),p:[0,0,.95],l:r.ojL},hak:r.hak});const k=V.kufry();geo('kufry',k.vse.out(),{r0:.5,r1:.06,e0:.01,e1:.1});geo('kufr',k.jeden.out(),{r0:.6,r1:.2,e1:.08})}
{const r=V.trolejbus();geo('trol.kolo',r.kolo.out(),{r1:.12,e1:.06});for(const q of'abc'){geo('trol.'+q,r[q].out());const l=[];for(const[x,z,s]of r.kola[q])for(const m of[1,-1])l.push({g:'trol.kolo',p:[m*x,.48,z],r:.48,s,o:m<0?1:0});voz('trol'+q,{telo:'trol.'+q,kola:l,L:{a:9.6,b:6.6,c:6.8}[q],W:2.55,H:3.5,zp:r.kola[q][0][1],zz:r.kola[q].at(-1)[1],lampy:q==='a'?[[.97,.73,5.05],[-.97,.73,5.05]]:undefined,ridic:V.RIDICI.get(r[q]),cepP:{a:0,b:3.35,c:2.95}[q],cepZ:{a:-4.95,b:-3.95,c:0}[q]})}geo('mech',r.mech.out(),{r0:.4,r1:.1,e1:.08})}
geo('hadice',V.hadice().out(),{r1:.3,e1:.06});geo('kuzel',V.kuzel().out(),{r1:.3});geo('klin',V.klin().out())
// ---- převzaté
prevzaty('cisterna',['zadni','zadni2',...PRED]);
prevzaty('catering',['zadni',...PRED],null,{o:{H:4.2}});for(const n of['skrin','ramenoA','ramenoB','opery'])geo('catering.'+n,dil('catering',n));Object.assign(VOZY.catering,{dily:['skrin','ramenoA','ramenoB','opery'].map(n=>({n,g:'catering.'+n})),nuz:[1.27,-4.80,2.40]})
prevzaty('led',['zadni',...PRED]);prevzaty('pluh',['zadni',...PRED]);{const vl=dil('pluh','vlek');geo('pluh.vlek',vl);const k=kola('pluh',['vlekkola']);VOZY.pluh.dily=[{n:'vlek',g:'pluh.vlek'},{n:'vlekkola',g:'pluh.vlekkola',p:k[0].p}]}
prevzaty('schopf',['predniL','predniP','zadniL','zadniP']);
prevzaty('pas',['zadni',...PRED],k=>{V.ridic(k,.64,.70,1.46);V.majak(k,.62,1.95,1.75)});{const d=dil('pas','pas'),c=[0,.70,-2.25];geo('pas.pas',posun(d,...c.map(x=>-x)));VOZY.pas.dily=[{n:'pas',g:'pas.pas',p:c}]}
prevzaty('tahac',['zadni',...PRED],k=>{V.ridic(k,.38,.90,.70);V.majak(k,0,2.08,.95)},{o:{hak:-1.80}})
prevzaty('plosinak',['predni','zadni']);{const c=[0,0,.85];geo('plosinak.predek',posun(dil('plosinak','predek'),...c.map(x=>-x)));Object.assign(VOZY.plosinak,{oje:{g:'plosinak.predek',p:c,l:1.58},hak:-1.30,zp:.85,zz:-.85})}
geo('kontejner',dil('kontejner','telo'));{const c=[0,.62,0];VOZY.plosinak.nakl=c}
geo('tyc',dil('tyc','telo'),{r1:.15,e1:.05});
{geo('agregat.telo',dil('agregat','telo'),{r0:.55,e0:.004,r1:.10,e1:.06});voz('agregat',{telo:'agregat.telo',kola:[],L:4.1,W:1.64,H:2.06,zp:1.1,zz:-1.75})}
prevzaty('transporter',['predniL','predniP','zadniL','zadniP'],k=>{V.majak(k,.42,2.06,.35);V.majak(k,-.42,2.06,.35);T4SVETLA(k)},{o:{lampy:[[.7,.94,2.3],[-.7,.94,2.3]]}})
{const w=V.kolo(.70,.46,.50,{disk:{c:[.62,.08,.07],s:3}});const r={k:new K(),kola:[[1.30,3.164,.70,.46,1],[1.30,-1.995,.70,.46,0],[1.30,-3.677,.70,.46,0]],kolo:w,L:11.8,W:3,H:4.1,zp:3.164,zz:-2.84,lampy:[[1.1,1.2,5.95],[-1.1,1.2,5.95]]};const mk={...M.modrak};
 for(const s of[1,-1]){r.k.cyl(M.svetlo,s*1.19,1.15,5.23,.085,.085,.04,14,2.15);r.k.cyl(M.svetlo,s*1.19,1.34,5.35,.07,.07,.04,14,2.0);r.k.rb(M.zadni,s*1.36,1.68,-5.905,.17,.30,.03,.012);r.k.rb(mk,s*.98,3.42,4.55,.50,.20,.34,.05);r.k.rb(mk,s*1.33,3.42,-5.62,.30,.40,.42,.05);r.k.nap([512,128,260,60],s*1.512,2.30,.35,1.55,.36,s*Math.PI/2);r.k.nap([512,188,380,56],s*1.512,1.93,.35,1.75,.26,s*Math.PI/2)}
 vlastni('panther',r);G['panther.telo'][0]=spoj(dil('panther','telo'),r.k.out())}
prevzaty('schody',['kola'],k=>{V.majak(k,.55,1.72,.55)},{o:{zp:1.5,zz:-1.9}})
geo('nakladac.telo',dil('nakladac','telo'));geo('nakladac.loze',dil('nakladac','loze'));geo('nakladac.mustek',dil('nakladac','mustek'));for(const[n,l,x]of[['nuzA',4.7,.95],['nuzB',4.7,.84],['nuzC',2.65,.95],['nuzD',2.65,.84]]){const k=new K(),d=n==='nuzA'||n==='nuzC'?1:-1;for(const s of[1,-1])k.box(M.zluta,s*x,0,d*l/2,.09,.13,l);k.trub(M.tmkov,[-x,0,d*l/2],[x,0,d*l/2],.04);geo('nakladac.'+n,k.out(),{r0:1})}voz('nakladac',{telo:'nakladac.telo',kola:[],L:8.9,W:3.4,H:2.82,zp:2.3,zz:-2.5,dily:['loze','mustek','nuzA','nuzB','nuzC','nuzD'].map(n=>({n,g:'nakladac.'+n}))})
// ---- zápis
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'draco3d.encoder':await dr.createEncoderModule(),'draco3d.decoder':await dr.createDecoderModule()}),doc=new Document(),buf=doc.createBuffer(),sc=doc.createScene(),mat=doc.createMaterial('t')
function svar(d){const c=d[0].length/3,map=new Map(),I=new Uint32Array(c),kp=[];const[P,N,U,C,Sk]=d;for(let i=0;i<c;i++){const k=[Math.round(P[i*3]*4000),Math.round(P[i*3+1]*4000),Math.round(P[i*3+2]*4000),Math.round(N[i*3]*50),Math.round(N[i*3+1]*50),Math.round(N[i*3+2]*50),Math.round(U[i*2]*8192),Math.round(U[i*2+1]*8192),Math.round(C[i*3]*255),Math.round(C[i*3+1]*255),Math.round(C[i*3+2]*255),Sk[i*2],Sk[i*2+1]].join();let j=map.get(k);if(j===undefined){j=kp.length;map.set(k,j);kp.push(i)}I[i]=j}
 return[W.map((w,a)=>{const r=new Float32Array(kp.length*w);kp.forEach((i,j)=>{for(let q=0;q<w;q++)r[j*w+q]=d[a][i*w+q]});return r}),I]}
let suma=[0,0];function uspor(q,I,r,e,hrub){if(r>=1&&!e)return I;const[P,N,U,C,Sk]=q,n=P.length/3,A=new Float32Array(n*10);for(let i=0;i<n;i++){A.set([N[i*3],N[i*3+1],N[i*3+2],U[i*2]*4,U[i*2+1]*4,C[i*3],C[i*3+1],C[i*3+2],Sk[i*2],Sk[i*2+1]],i*10)}
 const v=hrub?[.06,.06,.06,.8,.8,.35,.35,.35,.3,.6]:[.25,.25,.25,1.5,1.5,.6,.6,.6,.6,.8],[o]=S.simplifyWithAttributes(I,P,3,A,10,v,null,Math.floor(I.length*r/3)*3,e,hrub?['Prune','Permissive','ErrorAbsolute']:['ErrorAbsolute']);return o}
function zapis(n,q,I){const u=new Map(),I2=new Uint32Array(I.length);I.forEach((v,i)=>{if(!u.has(v))u.set(v,u.size);I2[i]=u.get(v)});const ks=[...u.keys()],pick=(a,w,F=Float32Array,m=1)=>{const r=new F(ks.length*w);ks.forEach((i,j)=>{for(let z=0;z<w;z++)r[j*w+z]=F===Float32Array?a[i*w+z]:Math.round(Math.min(1,Math.max(0,a[i*w+z]))*m)});return r},ac=(a,t,nz=false)=>doc.createAccessor().setArray(a).setType(t).setNormalized(nz).setBuffer(buf)
 const p=doc.createPrimitive().setMaterial(mat).setIndices(ac(I2,'SCALAR')).setAttribute('POSITION',ac(pick(q[0],3),'VEC3')).setAttribute('NORMAL',ac(pick(q[1],3),'VEC3')).setAttribute('TEXCOORD_0',ac(pick(q[2],2),'VEC2')).setAttribute('COLOR_0',ac(pick(q[3],3),'VEC3')).setAttribute('TEXCOORD_1',ac(pick(q[4],2),'VEC2'));sc.addChild(doc.createNode(n).setMesh(doc.createMesh(n).addPrimitive(p)))}
const rad={},DAL={};for(const[n,[d,o]]of Object.entries(G)){const[q,I]=svar(d),a=uspor(q,I,o.r0??.5,o.e0??.0025,false),t=a.length/3;const b=uspor(q,a,o.r1??Math.max(.04,Math.min(.5,420/t)),o.e1??.09,true);zapis(n,q,a);DAL[n]=[q,b];if(!Object.values(VOZY).some(v=>v.telo===n||v.kola.some(k=>k.g===n)))zapis(n+'|1',q,b);rad[n]=[I.length/3,t,b.length/3];suma[0]+=t;suma[1]+=b.length/3}
// vůz na dálku: tělo i kola v jednom kuse
for(const[n,v]of Object.entries(VOZY)){const l=[DAL[v.telo]&&[...DAL[v.telo],0,0,0,0],...v.kola.map(k=>[...DAL[k.g],...k.p,k.o?Math.PI:0])],Q=[[],[],[],[],[]],I=[];let o=0;for(const[q,b,x,y,z,ot]of l){const d=posun(q,x,y,z,ot);d.forEach((a,i)=>Q[i].push(a));for(const i of b)I.push(i+o);o+=d[0].length/3}zapis('dal.'+n,W.map((w,i)=>{const r=new Float32Array(o*w);let c=0;for(const a of Q[i]){r.set(a,c);c+=a.length}return r}),Uint32Array.from(I));v.dal='dal.'+n;rad[v.dal]=[0,0,I.length/3]}
console.table(rad);console.log('celkem',suma)
doc.getRoot().listScenes()[0].setExtras({vozy:VOZY})
await doc.transform(draco({method:'edgebreaker',quantizePosition:14,quantizeNormal:9,quantizeTexcoord:14,quantizeColor:8,quantizeGeneric:10,quantizationVolume:'mesh'}));await io.write(CIL+'technika.glb',doc);fs.copyFileSync(O+'technika.webp',CIL+'technika.webp');console.log(fs.statSync(CIL+'technika.glb').size,fs.statSync(CIL+'technika.webp').size)
