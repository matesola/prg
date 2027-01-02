// Obsluha 1968: upravená kopie tools/lide/lod.mjs, bez pohybů (ty se berou ze společné sady).
// Zjednoduší postavy na tři úrovně podrobnosti a zapíše je do jednoho souboru pro web. node lod.mjs (spouští se v /tmp/lide)
import fs from 'fs';import zlib from 'zlib';import {MeshoptSimplifier as S,MeshoptEncoder as E} from 'meshoptimizer'
await S.ready;await E.ready;const O='/tmp/lide/out/',J=JSON.parse(fs.readFileSync(O+'lide.json')),B=fs.readFileSync(O+'lide.bin'),rd=(r,T)=>new T(B.buffer.slice(B.byteOffset+r[0],B.byteOffset+r[0]+r[1]*4))
import sharp from 'sharp';const T_=await sharp(O+'arch.webp').ensureAlpha().raw().toBuffer({resolveWithObject:true}),VZ=[...Array(16).keys()].map(i=>{const x=J.vz[0]+i%4*64+32,y=J.vz[1]+(i>>2)*64+32;return[x,y,...T_.data.subarray((y*J.W+x)*4,(y*J.W+x)*4+3)]})
const vzorek=(u,v)=>{const x=Math.min(J.W-1,u*J.W|0),y=Math.min(J.H-1,v*J.H|0),c=T_.data.subarray((y*J.W+x)*4,(y*J.W+x)*4+3);let b=0,bd=1e9;VZ.forEach((z,i)=>{const e=(z[2]-c[0])**2+(z[3]-c[1])**2+(z[4]-c[2])**2;if(e<bd){bd=e;b=i}});return[VZ[b][0]/J.W,VZ[b][1]/J.H]}
// střihy, které se zdálky nedají zjednodušit, si půjčí tvar od podobné postavy
const JAKO={bunda:'vesta',pan1:'pan3',pan2:'pan3',pan4:'pan3',pani2:'pani1',pani4:'pani3'}
const CIL=[3400,900,220],buf=[];let off=0;const put=a=>{const b=Buffer.from(a.buffer,a.byteOffset,a.byteLength);while(off%4){buf.push(Buffer.alloc(1));off++}buf.push(b);const o=off;off+=b.length;return[o,a.length]},out=[]
for(const P of J.osoby){const p=rd(P.p,Float32Array),n=rd(P.nr,Float32Array),uv=rd(P.uv,Float32Array),m=rd(P.mat,Float32Array),d=rd(P.dil,Float32Array),si=rd(P.si,Uint32Array),sw=rd(P.sw,Float32Array),ix=rd(P.ix,Uint32Array),L=[]
 for(let l=0;l<(JAKO[P.n]?2:3);l++){let src=ix;/* oči a obočí jen zblízka */src=Uint32Array.from([...Array(ix.length/3).keys()].filter(i=>l===0?1:d[ix[i*3]]!==1&&d[ix[i*3]]!==2).flatMap(i=>[...ix.subarray(i*3,i*3+3)]))
  // díly zvlášť, každý dostane svůj podíl trojúhelníků: hlava a ruce víc, boty míň
  const podil=l===0?{0:.36,1:.02,2:.02,3:.16,4:.09,5:.35}:l===1?{0:.30,3:.20,4:.10,5:.40}:{0:.26,3:.20,4:.12,5:.42};let vys=[];const ploche=[];const at=new Float32Array(p.length/3*6);for(let i=0;i<p.length/3;i++){at.set(n.subarray(i*3,i*3+3),i*6);at[i*6+3]=uv[i*2];at[i*6+4]=uv[i*2+1];at[i*6+5]=m[i]}
  for(const k of Object.keys(podil)){const t=[];for(let i=0;i<src.length;i+=3)if(d[src[i]]==k)t.push(src[i],src[i+1],src[i+2]);if(!t.length)continue;const c=Math.min(t.length,Math.round(CIL[l]*podil[k])*3),w=l===2?[.05,.05,.05,.2,.2,.5]:[.25,.25,.25,2,2,1]
   let[r]=S.simplifyWithAttributes(Uint32Array.from(t),p,3,at,6,w,null,c,1,['ErrorAbsolute']);// střihy z mnoha kusů (bundy, obleky) se jemně zjednodušit nedají: zblízka dostanou víc trojúhelníků, zdálky hrubý tvar s plochou barvou
   if(r.length>c*1.35&&l===1)[r]=S.simplifyWithAttributes(Uint32Array.from(t),p,3,at,6,[.05,.05,.05,.3,.3,1],null,c,1,['ErrorAbsolute','Permissive']);
   if(r.length>c*1.35&&l===2){[r]=S.simplifySloppy(Uint32Array.from(t),p,3,null,c,1);ploche.push([vys.length,vys.length+r.length])}vys.push(...r)}
  let P2=p,N2=n,U2=uv,M2=m,D2=d,SI=si,SW=sw;if(ploche.length){const nv=p.length/3,ex=[];for(const[a,b]of ploche)for(let i=a;i<b;i+=3){const t=[vys[i],vys[i+1],vys[i+2]],y=t.map(v=>p[v*3+1]).sort((x,y)=>x-y)[1],vz=vzorek(uv[t[0]*2],uv[t[0]*2+1]);for(let k=0;k<3;k++){ex.push([t[k],vz,m[t[0]]]);vys[i+k]=nv+ex.length-1}}
   const roz=(a,w,f)=>{const o=new a.constructor((nv+ex.length)*w);o.set(a);ex.forEach((e,i)=>{for(let k=0;k<w;k++)o[(nv+i)*w+k]=f?f(e,k):a[e[0]*w+k]});return o};P2=roz(p,3);N2=roz(n,3);U2=roz(uv,2,(e,k)=>e[1][k]);M2=roz(m,1,e=>e[2]);D2=roz(d,1);SI=roz(si,4);SW=roz(sw,4)}
  {const p=P2,n=N2,uv=U2,m=M2,d=D2,si=SI,sw=SW,pr=Uint32Array.from(vys);const[re,poc]=E.reorderMesh(pr,true,true),q={p:new Int16Array(poc*3),n:new Int8Array(poc*4),u:new Uint16Array(poc*2),s:new Uint8Array(poc*4),w:new Uint8Array(poc*4)}
  for(let i=0;i<p.length/3;i++){const j=re[i];if(j===0xffffffff)continue;for(let k=0;k<3;k++){q.p[j*3+k]=Math.round(p[i*3+k]*12000);q.n[j*4+k]=Math.round(n[i*3+k]*127)}q.n[j*4+3]=m[i]*10+(d[i]==3?1:0);q.u[j*2]=Math.round(uv[i*2]*65535);q.u[j*2+1]=Math.round(uv[i*2+1]*65535);const poc2=l===2?2:4;let s=0;for(let k=0;k<poc2;k++)s+=sw[i*4+k];let z=255;for(let k=poc2-1;k>=0;k--){q.s[j*4+k]=si[i*4+k];const v=k?Math.round(sw[i*4+k]/s*255):z;q.w[j*4+k]=v;z-=v}}
  L.push({v:poc,t:pr.length/3,p:put(q.p),n:put(q.n),u:put(q.u),s:put(q.s),w:put(q.w),i:put(Uint16Array.from(pr))})}}
 console.log(P.n,L.map(q=>q.t+'/'+q.v).join('  '));out.push({n:P.n,z:P.z,kosti:P.kosti.map(m=>m.map(v=>+v.toFixed(5))),lod:L,jako:JAKO[P.n]})}
const js=Buffer.from(JSON.stringify({vz:J.vz.map((v,i)=>v/[J.W,J.H][i]),dvz:[64/J.W,64/J.H],kost:J.kost,osoby:out})+'   ');const jl=js.length&~3,hl=Buffer.alloc(4);hl.writeUInt32LE(jl)
fs.writeFileSync(O+'obsluha0.bin',zlib.gzipSync(Buffer.concat([hl,js.subarray(0,jl),...buf]),{level:9}));console.log(off)
