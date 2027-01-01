// Vzor oblaků pro nova/src/mraky.js: tři kanály (kupy, beránci, řasy) 256 × 256, hodnoty srovnané podle pořadí, takže práh odpovídá pokrytí v procentech.
// Postup je z lanovka.app (src/page.html, oddíl MRAKY). Dřív se vzor počítal při každém startu stránky (na telefonu zhruba vteřina práce), teď je to obrázek.
// Spuštění: node nova/tools/mraky.mjs  →  public/nova/t/mraky.png
import zlib from 'zlib';import fs from 'fs'
const N=256,hs=(x,y,s)=>{const v=Math.sin(x*127.1+y*311.7+s*74.7)*43758.5453;return v-Math.floor(v)},md=(q,p)=>((q%p)+p)%p
const vn=(x,y,p,s)=>{const X=Math.floor(x),Y=Math.floor(y),f=x-X,g=y-Y,u=f*f*(3-2*f),v=g*g*(3-2*g),h=(i,j)=>hs(md(i,p),md(j,p),s);return(h(X,Y)*(1-u)+h(X+1,Y)*u)*(1-v)+(h(X,Y+1)*(1-u)+h(X+1,Y+1)*u)*v}
const fbm=(x,y,p,o,s)=>{let a=.5,r=0;for(let i=0;i<o;i++){r+=a*vn(x*p,y*p,p,s+i);p*=2;a*=.5}return r}
const cell=(x,y,p,s)=>{x*=p;y*=p;let d=9;const X=Math.floor(x),Y=Math.floor(y);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const a=md(X+i,p),b=md(Y+j,p);d=Math.min(d,Math.hypot(X+i+hs(a,b,s)-x,Y+j+hs(a,b,s+5)-y))}return Math.max(0,1-d)}
const F=[0,1,2].map(()=>new Float32Array(N*N)),D=new Uint8Array(N*N*3)
for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=i/N,y=j/N,k=j*N+i;F[0][k]=fbm(x,y,5,5,1)*.5+cell(x,y,9,3)*.3+cell(x,y,21,9)*.15;F[1][k]=cell(x,y,13,21)*.8+fbm(x,y,16,3,31)*.35;F[2][k]=fbm(x+.16*fbm(x,y,3,3,41),y,5,6,51)}
F.forEach((f,c)=>{Uint32Array.from(f.keys()).sort((a,b)=>f[a]-f[b]).forEach((q,r)=>{D[q*3+c]=r/(N*N)*255})})
const T=new Uint32Array(256).map((_,n)=>{let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0}),crc=b=>{let c=0xffffffff;for(const x of b)c=T[(c^x)&255]^(c>>>8);return(c^0xffffffff)>>>0}
const kus=(t,d)=>{const l=Buffer.alloc(4);l.writeUInt32BE(d.length);const td=Buffer.concat([Buffer.from(t),d]),c=Buffer.alloc(4);c.writeUInt32BE(crc(td));return Buffer.concat([l,td,c])}
const h=Buffer.alloc(13);h.writeUInt32BE(N,0);h.writeUInt32BE(N,4);h[8]=8;h[9]=2
const raw=Buffer.alloc(N*(N*3+1));for(let j=0;j<N;j++)Buffer.from(D.buffer,j*N*3,N*3).copy(raw,j*(N*3+1)+1)
fs.writeFileSync(new URL('../../public/nova/t/mraky.png',import.meta.url),Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),kus('IHDR',h),kus('IDAT',zlib.deflateSync(raw,{level:9})),kus('IEND',Buffer.alloc(0))]))
