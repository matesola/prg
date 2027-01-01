import * as T from 'three'
// MRAKY podle lanovka.app (src/page.html, oddíl MRAKY 29. 12. 2026): druhy oblačnosti kreslí sama obloha, žádné kreslení navíc.
// Nízká vrstva = kupy, při velkém pokrytí souvislá deka, střední = beránci, vysoká = řasy. Druh je odhad podle výšky základny, ne pozorování.
// Vzor je jedna dlaždice 256 × 256 spočtená po kouscích při startu (asi třetina vteřiny práce, do té doby je obloha bez kup), hodnoty jsou srovnané podle pořadí, takže práh odpovídá pokrytí v procentech.
// Stín kup na zemi (field.js) bere tentýž vzor posunutý ve směru slunce, sedí tedy s oblohou.
// mk: nízká, střední, vysoká (0 až 1), mokro (déšť, sníh, bouřka); mp: kamera v rovině mraků (x, z děleno výškou), posun větrem; mz: posun stínu ke slunci a jeho síla
export const MRAK=(()=>{const N=256,hs=(x,y,s)=>{const v=Math.sin(x*127.1+y*311.7+s*74.7)*43758.5453;return v-Math.floor(v)},md=(q,p)=>((q%p)+p)%p
 const vn=(x,y,p,s)=>{const X=Math.floor(x),Y=Math.floor(y),f=x-X,g=y-Y,u=f*f*(3-2*f),v=g*g*(3-2*g),h=(i,j)=>hs(md(i,p),md(j,p),s);return(h(X,Y)*(1-u)+h(X+1,Y)*u)*(1-v)+(h(X,Y+1)*(1-u)+h(X+1,Y+1)*u)*v}
 const fbm=(x,y,p,o,s)=>{let a=.5,r=0;for(let i=0;i<o;i++){r+=a*vn(x*p,y*p,p,s+i);p*=2;a*=.5}return r}
 const cell=(x,y,p,s)=>{x*=p;y*=p;let d=9;const X=Math.floor(x),Y=Math.floor(y);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const a=md(X+i,p),b=md(Y+j,p);d=Math.min(d,Math.hypot(X+i+hs(a,b,s)-x,Y+j+hs(a,b,s+5)-y))}return Math.max(0,1-d)}
 const F=[0,1,2].map(()=>new Float32Array(N*N)),D=new Uint8Array(N*N*4)
 const radek=j=>{for(let i=0;i<N;i++){const x=i/N,y=j/N,k=j*N+i;F[0][k]=fbm(x,y,5,5,1)*.5+cell(x,y,9,3)*.3+cell(x,y,21,9)*.15;F[1][k]=cell(x,y,13,21)*.8+fbm(x,y,16,3,31)*.35;F[2][k]=fbm(x+.16*fbm(x,y,3,3,41),y,5,6,51)}}
 const tex=new T.DataTexture(D,N,N);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.anisotropy=4;tex.needsUpdate=true
 ;(async()=>{const dech=()=>new Promise(r=>setTimeout(r,0));for(let j=0;j<N;j++){radek(j);if(j%8===7)await dech()}for(let c=0;c<3;c++){const f=F[c];Uint32Array.from(f.keys()).sort((a,b)=>f[a]-f[b]).forEach((q,r)=>{D[q*4+c]=r/(N*N)*255});await dech()}tex.needsUpdate=true})()
 return{tex,H:1100,mk:new T.Vector4(),mp:new T.Vector4(),mz:new T.Vector3()}})()
// hustota kup v bodě roviny mraků a jejich krytí
export const MRAK_GLSL=`uniform sampler2D mt;uniform vec4 mk,mp;
float mrN(vec2 p){vec2 q=p*.083+vec2(mp.z*.0009,mp.z*.00025);return texture2D(mt,q).r+(texture2D(mt,q*3.7+.21).r-.5)*.26+(texture2D(mt,q*11.3+.47).r-.5)*.09;}
float mrA(float n){float k=1.-mk.x;return mix(smoothstep(k,k+.12,n),1.,smoothstep(.78,.92,mk.x));}
`
