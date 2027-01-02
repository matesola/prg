import * as T from 'three'
import {V,G,clamp} from './kit.js'
import {Davka} from './davka.js'
// Lidé: všichni na letišti se kreslí jedním voláním (BatchedMesh), kosti počítá grafická karta z předpočítané textury pohybů.
// Těla a oblečení MakeHuman (CC0, přes humanforge), chůze a postoje jsou skutečně nahraní lidé z CMU Motion Capture, klidné postoje jsou složené ručně. Výroba: nova/tools/lide.
const M=new T.Matrix4(),M2=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(0,0,0,'YXZ'),p=V(),s1=V(1,1,1),sm=V(),B4=['Head','Spine2','LeftHand','RightHand']
const lin=h=>new T.Color(h)
// barvy cestujících: tlumené, jak se lidi v Praze v zimě opravdu oblékají
const VRCH=['#2b3040','#1b1d22','#4a4238','#5b2f2f','#37463a','#6b6f76','#8c7b62','#223a5e','#7a2f3b','#a9a294','#33323a','#54607a'].map(lin),SPOD=['#1f2a3d','#16181d','#3a3d44','#4a4136','#2a3a55'].map(lin),VLAS=['#2a1a10','#120d0a','#4b3220','#7a5a34','#a98753','#6d6a66','#1a1412'].map(lin),NAVY=lin('#1c2536')
export const PERSONAL=['bunda','vesta','tricko','zena'],CESTUJICI=['pan1','pan2','pan3','pan4','pani1','pani2','pani3','pani4']
const KUFR=['#1b1d22','#2b3040','#7a2f3b','#223a5e','#8a8f94','#2f6b3c','#b9862f','#c9ccc8']
const SKIN=`
uniform highp sampler2D tPoh,tOs;
mat4 kost(float r,float k){int x=int(k)*3;vec4 a,b,c;int y=int(r);float f=fract(r);a=mix(texelFetch(tPoh,ivec2(x,y),0),texelFetch(tPoh,ivec2(x,y+1),0),f);b=mix(texelFetch(tPoh,ivec2(x+1,y),0),texelFetch(tPoh,ivec2(x+1,y+1),0),f);c=mix(texelFetch(tPoh,ivec2(x+2,y),0),texelFetch(tPoh,ivec2(x+2,y+1),0),f);return mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.);}
mat4 poza(vec4 o,float r){vec4 k=aS+o.w;mat4 m=kost(r,k.x)*aW.x;if(aW.y>.01)m+=kost(r,k.y)*aW.y;if(aW.z>.01)m+=kost(r,k.z)*aW.z;if(aW.w>.01)m+=kost(r,k.w)*aW.w;return m;}
mat4 kostra(){int j=int(getIndirectIndex(gl_DrawID));vec4 o=texelFetch(tOs,ivec2(0,j),0);if(o.w<0.)return mat4(1.);mat4 m=poza(o,o.x);if(o.z>.01)m=m*(1.-o.z)+poza(o,o.y)*o.z;return m;}
`
function latka(tex,U,hloubka){const m=hloubka?new T.MeshDepthMaterial({depthPacking:T.BasicDepthPacking}):new T.MeshStandardMaterial({map:tex,roughness:.86,metalness:0,side:T.DoubleSide,shadowSide:T.BackSide,envMapIntensity:.9})
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U)
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aS,aW;attribute float aM;varying vec4 vT;varying float vD,vS;')
  .replace('#include <batching_pars_vertex>','#include <batching_pars_vertex>\n'+SKIN)
  if(hloubka){s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=(kostra()*vec4(position,1.)).xyz;');return}
  s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>',`mat4 kM=kostra();vec3 objectNormal=mat3(kM)*normal;
  {int j=int(getIndirectIndex(gl_DrawID));float k=floor(aM/10.+.01);vD=k;vec4 a=texelFetch(tOs,ivec2(1,j),0),b=texelFetch(tOs,ivec2(2,j),0),c=texelFetch(tOs,ivec2(3,j),0);vS=a.a;vT=vec4(k==1.?a.rgb:k==2.?b.rgb:k==3.?c.rgb:k==5.?a.rgb*.8:k==6.?b.rgb*.55:vec3(1.),0.);if(k==5.||k==6.)vT.a=1.;if(k==7.)vT.a=2.;}`)
  .replace('#include <begin_vertex>','vec3 transformed=(kM*vec4(position,1.)).xyz;')
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vT;varying float vD,vS;uniform float night;float odr=0.;')
  .replace('#include <map_fragment>',`vec4 tx=texture2D(map,vMapUv);if(tx.a<.3)discard;bool latka=vT.a>.5&&vT.a<1.5;diffuseColor.rgb=latka?vT.rgb:tx.rgb*vT.rgb;if(vD<.5&&tx.a>.7&&tx.a<.9)odr=1.;`)
  .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*(odr*.55*night+(vT.a>1.5?mix(1.4,9.,night):0.))+diffuseColor.rgb*vec3(1.,.92,.80)*vS*mix(.20,.62,night);')}
 m.customProgramCacheKey=()=>'lide'+(hloubka?1:0);return m}
// navic(J,P): přidá vlastní pohyby jiné epochy (ruzyne1968), vrací doplněné řádky
const cti=async u=>{const[r,tex]=await Promise.all([fetch(u+'.bin'),new T.TextureLoader().loadAsync(u+'.webp')]);const buf=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),n=new Uint32Array(buf,0,1)[0],J=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n)));tex.flipY=false;tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return{buf,n,J,tex}}
export async function nacti(scene,max=1060,navic){
 const{buf,n,J,tex}=await cti('/m4/lide'),D=new Davy(scene,J,buf,4+n,tex,max);const P=new Int16Array(buf.slice(4+n+J.pohyb[0],4+n+J.pohyb[0]+J.pohyb[1]*2));const Q=navic?navic(J,P):P;for(const k of J.klipy)D.kl[k.n]=k;if(navic)D.pro={klipy:J.klipy.slice(),Q,fps:J.fps,rodic:J.rodic};await D.kosti(Q);return D}
// další sada postav se stejnými pohyby (obsluha roku 1968): vlastní sítě a arch, pohyby z první sady D
export async function sada(D,scene,max,u){const{buf,n,J,tex}=await cti(u),p=D.pro;Object.assign(J,{klipy:p.klipy.slice(),fps:p.fps,rodic:p.rodic});const E=new Davy(scene,J,buf,4+n,tex,max);await E.kosti(p.Q);D.pro=null;return E}
export class Davy{
 constructor(scene,J,buf,o0,tex,max){this.J=J;this.os={};this.kl={};for(const k of J.klipy)this.kl[k.n]=k;this.max=max;this.vsichni=[]
  const g={},rd=(r,K)=>new K(buf.slice(o0+r[0],o0+r[0]+r[1]*K.BYTES_PER_ELEMENT)),A=(a,n,z)=>new T.BufferAttribute(a,n,z);let nv=0,ni=0
  J.osoby.forEach((o,i)=>{this.os[o.n]={i,z:o.z,n:o.n,jako:o.jako};o.lod.forEach((L,l)=>{const d=new T.BufferGeometry(),n=rd(L.n,Int8Array),N=new Float32Array(L.v*3),m=new Float32Array(L.v);for(let j=0;j<L.v;j++){for(let k=0;k<3;k++)N[j*3+k]=n[j*4+k]/127;m[j]=n[j*4+3]}
   d.setAttribute('position',A(Float32Array.from(rd(L.p,Int16Array),v=>v/12000),3));d.setAttribute('normal',A(N,3));d.setAttribute('uv',A(rd(L.u,Uint16Array),2,true));d.setAttribute('aS',A(rd(L.s,Uint8Array),4));d.setAttribute('aW',A(rd(L.w,Uint8Array),4,true));d.setAttribute('aM',A(m,1));d.setIndex(A(rd(L.i,Uint16Array),1));g[o.n+l]=d})})
  this.doplnky(g);for(const k in g){nv+=g[k].attributes.position.count;ni+=g[k].index.count}
  this.tOs=new T.DataTexture(new Float32Array(4*4*max),4,max,T.RGBAFormat,T.FloatType);const U=this.U={tPoh:{value:null},tOs:{value:this.tOs},night:G.night}
  const b=this.b=new T.BatchedMesh(max,nv,ni,latka(tex,U,false));b.customDepthMaterial=latka(tex,U,true);b.sortObjects=false;b.perObjectFrustumCulled=true;b.castShadow=b.receiveShadow=true;b.frustumCulled=false;b.raycast=()=>{};this.g={}
  for(const k in g){const d=g[k];d.computeBoundingBox();d.boundingSphere=/^[a-z]+\d?[012]$/.test(k)?new T.Sphere(V(0,.95,0),1.5):null;if(!d.boundingSphere)d.computeBoundingSphere();const s=d.boundingSphere.clone(),i=this.g[k]=b.addGeometry(d);b.getBoundingSphereAt?.(i,new T.Sphere())?.copy(s);const gi=b._geometryInfo?.[i];if(gi)gi.boundingSphere=s}
  scene.add(b);this.davka=new Davka(scene,b,b.material,b.customDepthMaterial,true);this.bez=this.davka.bez=new Uint8Array(max)/* kdo je pod střechou, ten stín nevrhá */}
 // zavazadla, tyčky a sluchátka: malé tvary z barevných vzorků na konci archu
 doplnky(g){const vz=this.J.vz,dv=this.J.dvz,u=i=>[vz[0]+(i%4+.5)*dv[0],vz[1]+((i>>2)+.5)*dv[1]],sl=(l)=>{const P=[],N=[],U=[],S=[],W=[],Mt=[],I=[];let o=0;for(const[d,c,m=0]of l){const x=d.index?d.toNonIndexed():d,a=x.attributes,n=a.position.count,[uu,vv]=u(c);for(let i=0;i<n;i++){P.push(a.position.getX(i),a.position.getY(i),a.position.getZ(i));N.push(a.normal.getX(i),a.normal.getY(i),a.normal.getZ(i));U.push(uu*65535,vv*65535);S.push(0,0,0,0);W.push(255,0,0,0);Mt.push(m*10);I.push(o++)}}
   const d=new T.BufferGeometry();d.setAttribute('position',new T.Float32BufferAttribute(P,3));d.setAttribute('normal',new T.Float32BufferAttribute(N,3));d.setAttribute('uv',new T.BufferAttribute(new Uint16Array(U),2,true));d.setAttribute('aS',new T.BufferAttribute(new Uint8Array(S),4));d.setAttribute('aW',new T.BufferAttribute(new Uint8Array(W),4,true));d.setAttribute('aM',new T.Float32BufferAttribute(Mt,1));d.setIndex(I);return d}
  const box=(x,y,z,a,b,c)=>new T.BoxGeometry(a,b,c).translate(x,y,z),cyl=(x,y,z,r,h,n=8,r2=r)=>new T.CylinderGeometry(r2,r,h,n).translate(x,y,z),obly=(a,b,c,r)=>{const s=new T.Shape(),w=a/2-r,h=b/2-r;s.absarc(w,h,r,0,Math.PI/2);s.absarc(-w,h,r,Math.PI/2,Math.PI);s.absarc(-w,-h,r,Math.PI,Math.PI*1.5);s.absarc(w,-h,r,Math.PI*1.5,Math.PI*2);return new T.ExtrudeGeometry(s,{depth:c-.03,bevelEnabled:true,bevelSize:.015,bevelThickness:.015,bevelSegments:1,curveSegments:3}).translate(0,0,-c/2+.015)}
  g.tycka=sl([[cyl(0,-.02,0,.019,.15),3],[cyl(0,.21,0,.022,.32,8,.017),5,7]])
  // kufr na kolečkách: počátek dole u koleček, madlo nahoře
  const kufr=(a,b,c)=>[[obly(a,b,c,.05).translate(0,b/2+.06,0),0,1],...[-.3,-.1,.1,.3].map(f=>[box(f*a*1.1,b/2+.06,c/2+.004,.012,b*.8,.012),7]),...[-1,1].flatMap(s=>[[cyl(0,0,0,.028,.03,8).rotateZ(Math.PI/2).translate(s*a*.36,.03,-c*.3),3],[box(s*.09,b+.06+.2,-c/2+.03,.012,.42,.012),11]]),[box(0,b+.46,-c/2+.03,.21,.025,.03),3]]
  g.kufrik=sl(kufr(.36,.5,.22));g.kufr=sl([[obly(.62,.44,.26,.06),0,1],[box(0,.235,0,.18,.03,.03),3],...[-.2,-.07,.07,.2].map(f=>[box(f,0,.132,.02,.36,.012),7])])
  g.batoh=sl([[obly(.30,.44,.15,.07),0,1],[obly(.22,.20,.06,.04).translate(0,-.09,-.10),0,1],[box(-.10,.02,.12,.045,.36,.10),3],[box(.10,.02,.12,.045,.36,.10),3]])
  g.taska=sl([[obly(.38,.26,.13,.04).translate(0,-.38,0),0,1],[box(-.08,-.16,0,.015,.22,.02),3],[box(.08,-.16,0,.015,.22,.02),3],[box(0,-.055,0,.17,.02,.025),3]])
  g.sluch=sl([[cyl(0,0,0,.042,.045,10).rotateZ(Math.PI/2).translate(.082,.075,.012),6],[cyl(0,0,0,.042,.045,10).rotateZ(Math.PI/2).translate(-.082,.075,.012),6],[new T.TorusGeometry(.098,.010,4,12,Math.PI).translate(0,.112,.012),3]])
  g.kulich=sl([[new T.SphereGeometry(.112,10,6,0,Math.PI*2,0,Math.PI*.52).scale(.86,1.06,1.06).translate(0,.115,.018),0,1]]);g.mobil=sl([[box(0,0,0,.07,.145,.012),3]]);
  g.fotak=sl([[box(0,0,0,.14,.10,.07),3],[cyl(0,0,0,.045,.17,9).rotateX(Math.PI/2).translate(0,-.005,.11),3],[cyl(0,0,0,.052,.03,9).rotateX(Math.PI/2).translate(0,-.005,.19),11]])
  // deštník: počátek ve špičce, tyč míří dolů k ruce
  g.destnik=sl([[new T.ConeGeometry(.54,.21,9,1,true).translate(0,-.105,0),0,1],[cyl(0,-.62,0,.011,1.24,5),3],[cyl(0,-1.2,0,.02,.12,6),3]])}
 // sedící v čekárně: nohy a trup řidiče, ruce v klíně, nebo telefon v ruce. Otočení kostí jsou v pohyb.bin proti scéně, takže se dají skládat.
 sedici(D){const J=this.J,sh=this.kl.sedi,tl=this.kl.telefon,n=sh.n_+1,kb=J.kost,ruce=['LeftArm','RightArm','LeftForeArm','RightForeArm','LeftHand','RightHand'].map(k=>kb.indexOf(k)),prave=ruce.filter((_,i)=>i%2),out=new Int16Array(D.length+2*n*91);out.set(D);let o=D.length;const uhel=.62,sx=Math.sin(uhel),cx=Math.cos(uhel)
  for(const jm of['sedim','ctu']){const k={n:jm,od:o/91,n_:sh.n_,v:0,s:1};J.klipy.push(k);this.kl[jm]=k;for(let r=0;r<n;r++,o+=91){const a=(sh.od+r)*91;out.set(D.subarray(a,a+91),o);for(const b of ruce){const q=o+b*4,x=out[q],y=out[q+1],z=out[q+2],w=out[q+3];out[q]=cx*x+sx*w;out[q+1]=cx*y-sx*z;out[q+2]=cx*z+sx*y;out[q+3]=cx*w-sx*x}
    if(jm==='ctu'){const u=(tl.od+Math.round(tl.n_*.2*(1-Math.cos(r/sh.n_*Math.PI*2))))*91;for(const b of prave)out.set(D.subarray(u+b*4,u+b*4+4),o+b*4)}}}return out}
 async kosti(D){D=this.sedici(D);const J=this.J,n=J.osoby.length,W=n*66,R=D.length/91,pre=this.pre=J.osoby.map(()=>new Float32Array(R*B4.length*12)),half=T.DataUtils.toHalfFloat,tex=new Uint16Array(W*R*4),rb=J.rodic,ib=B4.map(b=>J.kost.indexOf(b)),fi=['LeftFoot','LeftToeBase','RightFoot','RightToeBase'].map(k=>J.kost.indexOf(k)),S=new Float32Array(22*9),X=new Float32Array(66);this.radku=R;const stopy=this.stopy=J.osoby.map(()=>new Float32Array(R*8))
  for(let c=0;c<n;c++){const H=J.osoby[c].kosti.map(m=>[m[12],m[13],m[14]]),leg=Math.hypot(...[0,1,2].map(k=>H[15][k]-H[14][k]))+Math.hypot(...[0,1,2].map(k=>H[16][k]-H[15][k]))
   for(let r=0;r<R;r++){const o=r*91;for(let b=0;b<22;b++){let x=D[o+b*4]/32767,y=D[o+b*4+1]/32767,z=D[o+b*4+2]/32767,w=D[o+b*4+3]/32767;const l=1/Math.hypot(x,y,z,w);x*=l;y*=l;z*=l;w*=l;const t=b*9;S[t]=1-2*(y*y+z*z);S[t+1]=2*(x*y-z*w);S[t+2]=2*(x*z+y*w);S[t+3]=2*(x*y+z*w);S[t+4]=1-2*(x*x+z*z);S[t+5]=2*(y*z-x*w);S[t+6]=2*(x*z-y*w);S[t+7]=2*(y*z+x*w);S[t+8]=1-2*(x*x+y*y)
     const a=rb[b],h=H[b];if(a<0){X[0]=D[o+88]/16000*leg;X[1]=h[1];X[2]=D[o+90]/16000*leg+h[2]}else{const d0=h[0]-H[a][0],d1=h[1]-H[a][1],d2=h[2]-H[a][2],u=a*9;for(let k=0;k<3;k++)X[b*3+k]=X[a*3+k]+S[u+k*3]*d0+S[u+k*3+1]*d1+S[u+k*3+2]*d2}}
    // nejnižší bod podrážky stojí vždy přesně na zemi
    let dol=9;for(let i=0;i<4;i++){const b=fi[i],h=H[b],pt=i%2?[0,.012-h[1],.075]:[0,.012-h[1],-.055];dol=Math.min(dol,X[b*3+1]+S[b*9+3]*pt[0]+S[b*9+4]*pt[1]+S[b*9+5]*pt[2])}
    for(let i=0;i<4;i+=2){const f=fi[i]*3,p=fi[i+1]*3,o=r*8+i*2,dx=X[p]-X[f],dz=X[p+2]-X[f+2];stopy[c][o]=X[f]+dx*.45;stopy[c][o+1]=X[f+2]+dz*.45;stopy[c][o+2]=Math.min(X[f+1]-H[fi[i]][1],X[p+1]-H[fi[i+1]][1])-dol;stopy[c][o+3]=Math.atan2(dx,dz)}
    for(let b=0;b<22;b++){const h=H[b],u=b*9,t=(r*W+c*66+b*3)*4,j=ib.indexOf(b);for(let k=0;k<3;k++){const tr=X[b*3+k]-(k===1?dol-.012:0)-(S[u+k*3]*h[0]+S[u+k*3+1]*h[1]+S[u+k*3+2]*h[2]);for(let z=0;z<3;z++)tex[t+k*4+z]=half(S[u+k*3+z]);tex[t+k*4+3]=half(tr);if(j>=0){const w=(r*4+j)*12+k*4;for(let z=0;z<3;z++)pre[c][w+z]=S[u+k*3+z];pre[c][w+3]=tr}}}}
   if(c%2)await new Promise(r=>setTimeout(r))}
  this.H=J.osoby.map(o=>ib.map(i=>V(o.kosti[i][12],o.kosti[i][13],o.kosti[i][14])));const lok=['LeftForeArm','RightForeArm'].map(k=>J.kost.indexOf(k));this.tyc=J.osoby.map((o,c)=>lok.map((i,s)=>{const d=this.H[c][2+s].clone().sub(V(o.kosti[i][12],o.kosti[i][13],o.kosti[i][14])).normalize();return new T.Matrix4().compose(d.clone().multiplyScalar(.075).add(V(0,0,.025)),new T.Quaternion().setFromUnitVectors(V(0,1,0),d),V(1,1,1))}));const t=this.U.tPoh.value=new T.DataTexture(tex,W,R,T.RGBAFormat,T.HalfFloatType);t.needsUpdate=true
  // telefon leží v dlani podél prstů: dlaň v klidové póze míří dolů, kolmo na předloktí
  this.tel=J.osoby.map((o,c)=>{const i=J.kost.indexOf('RightForeArm'),d=this.H[c][3].clone().sub(V(o.kosti[i][12],o.kosti[i][13],o.kosti[i][14])).normalize(),n=V(0,-1,0).addScaledVector(d,d.y).normalize();return new T.Matrix4().makeBasis(n.clone().cross(d),d,n.clone().negate()).setPosition(d.clone().multiplyScalar(.085).addScaledVector(n,.028))})}
 // posledních 330 míst patří cestujícím v mostech a v halách
 plno(rez=330){return this.b.instanceCount>this.max-rez}
 inst(g){const i=this.b.addInstance(this.g[g]);this.b.setVisibleAt(i,false);return i}
 novy(o,opt){const c=new Clovek(this,o,opt);this.vsichni.push(c);return c}
 // cestující se zavazadlem: tažený kufr, batoh, taška, nebo nic
 cestujici(n){let a=Math.imul(n+7,2654435761)>>>0;const r=()=>{a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};const c=this.novy(CESTUJICI[r()*CESTUJICI.length|0],{r}),z=r(),b=lin(KUFR[r()*KUFR.length|0]);c.kl=['chuze','chuze2','chuze2'][r()*3|0];if(z<.42){c.dej('kufrik',b).l=1}else if(z<.66)c.dej('batoh',b);else if(z<.84){c.dej('taska',b)}if(r()<.22)c.dej('kulich',VRCH[r()*VRCH.length|0]);return c}
 zrus(c){c.ukaz(false);this.b.deleteInstance(c.i);for(const v of c.veci)this.b.deleteInstance(v.i);const i=this.vsichni.indexOf(c);if(i>=0)this.vsichni.splice(i,1)}
 // po posunu všech: podrobnost podle velikosti na obraze, snímek pohybu a doplňky do rukou
 step(dt,cam,fov,H){const k=H/(2*Math.tan(fov*Math.PI/360));let n=0,b=0;for(const c of this.vsichni)if(c.on){n++;c.krok(dt,cam,k);if(c.lod<2)b++}this.blizko=b;this.davka.g.visible=n>0;this.pocet=n;if(n)this.tOs.needsUpdate=true}
}
const KDE={tycka:1,taska:1,mobil:1}
export class Clovek{
 constructor(D,osoba,{r=Math.random,barva}={}){this.D=D;this.o=D.os[osoba];this.i=D.inst(osoba+0);this.lod=0;this.on=false;this.x=this.y=this.z=this.ry=0;this.k=null;this.w=0;this.vys=.95+.08*r();this.fz=r();this.veci=[];const a=D.tOs.image.data,t=this.i*16,st=PERSONAL.includes(osoba),V_=st?NAVY:barva||VRCH[r()*VRCH.length|0],S_=SPOD[r()*SPOD.length|0],L=VLAS[r()*VLAS.length|0];this.vrch=V_;a.set([0,0,0,this.o.i*22, V_.r*1.25,V_.g*1.25,V_.b*1.25,0, S_.r*1.25,S_.g*1.25,S_.b*1.25,0, L.r,L.g,L.b,0],t);D.bez[this.i]=0;this.r0=0}
 // g: druh věci, kam: kost, barva
 dej(g,barva){const D=this.D,i=D.inst(g),a=D.tOs.image.data,c=barva||this.vrch;a.set([0,0,0,-1,c.r,c.g,c.b,0,1,1,1,0,1,1,1,0],i*16);D.bez[i]=0;const v={g,i,on:true,vid:false};this.veci.push(v);return v}
 poloz(x,z,ry,y=0){this.x=x;this.z=z;this.ry=ry;this.y=y;return this}
 ukaz(b){if(b!==this.on){this.on=b;this.D.b.setVisibleAt(this.i,b);if(!b)for(const v of this.veci)if(v.vid){v.vid=false;this.D.b.setVisibleAt(v.i,false)}this.k=null}return this}
 // klip a čas v něm ve vteřinách; přechod mezi klipy se třetinu vteřiny prolíná
 hraj(k,t){const K=this.D.kl[k];if(this.k!==k){if(this.k){this.r1=this.row;this.w=1}this.k=k}let f=t*this.D.J.fps*(K.r||1);f=K.s?f-Math.floor(f/K.n_)*K.n_:clamp(f,0,K.n_-.001);this.row=K.od+f;return this}
 ruka(j,out){const P=this.D.pre[this.o.i],h=this.D.H[this.o.i][j],r=Math.floor(this.row),f=this.row-r,a=(r*4+j)*12,b=a+48;const m=i=>P[a+i]+(P[b+i]-P[a+i])*f;return out.set(m(0),m(1),m(2),m(3),m(4),m(5),m(6),m(7),m(8),m(9),m(10),m(11),0,0,0,1).multiply(M2.makeTranslation(h.x,h.y,h.z))}
 // bota j (0 levá, 1 pravá) ve světě: x, z, zdvih nad zemí, směr
 bota(j,o){const S=this.D.stopy[this.o.i],i=Math.floor(this.row)*8+j*4,c=Math.cos(this.ry)*this.vys,s=Math.sin(this.ry)*this.vys,x=S[i],z=S[i+1];o[0]=this.x+x*c+z*s;o[1]=this.z-x*s+z*c;o[2]=S[i+2];o[3]=this.ry+S[i+3];return o}
 krok(dt,cam,k){const D=this.D,b=D.b,d=Math.hypot(this.x-cam.x,this.y+1-cam.y,this.z-cam.z),px=1.8*k/Math.max(d,.5),mez=this.sv?1.5:1/* za sklem stačí hrubší tvar */,l=px>(this.lod===0?120:140)*mez?0:px>(this.lod<2?34:40)?1:2;if(l!==this.lod){this.lod=l;b.setGeometryIdAt(this.i,D.g[(l===2&&this.o.jako||this.o.n)+l])}
  b.setMatrixAt(this.i,M.compose(p.set(this.x,this.y,this.z),q.setFromEuler(e.set(0,this.ry,0)),sm.setScalar(this.vys)));const a=D.tOs.image.data,t=this.i*16,sv=this.sv||0;a[t]=this.row;/* světlo haly: uvnitř budovy na ně nesvítí slunce ani nebe */if(a[t+7]!==sv){a[t+7]=sv;D.bez[this.i]=sv>0?1:0;for(const v of this.veci){a[v.i*16+7]=sv;D.bez[v.i]=sv>0?1:0}}a[t+3]=(l===2&&this.o.jako?D.os[this.o.jako].i:this.o.i)*22;if(this.w>0){this.w=Math.max(0,this.w-dt/.33);a[t+1]=this.r1;a[t+2]=this.w*this.w*(3-2*this.w)}else a[t+2]=0
  for(const v of this.veci){const vid=v.on&&px>(v.g==='tycka'?10:v.g==='destnik'?9:26);if(v.vid!==vid){v.vid=vid;b.setVisibleAt(v.i,vid)}if(vid)b.setMatrixAt(v.i,this.kam(v))}}
 kam(v){const X=v.m||(v.m=new T.Matrix4());X.copy(M.compose(p.set(this.x,this.y,this.z),q.setFromEuler(e.set(0,this.ry,0)),sm.setScalar(this.vys)))
  switch(v.g){
   case'sluch':case'kulich':return X.multiply(this.ruka(0,R0));
   case'batoh':return X.multiply(this.ruka(1,R0)).multiply(R1.makeTranslation(0,-.02,-.15).scale(sm.set(.9,.9,.9)));
   case'tycka':{this.ruka(v.l?2:3,R0);/* tyčka pokračuje ve směru předloktí */return X.multiply(R0).multiply(this.D.tyc[this.o.i][v.l?0:1])}
   case'destnik':{this.ruka(3,R0);p.setFromMatrixPosition(R0).applyMatrix4(X);const y=this.y+2.14*this.vys,x=this.x+(p.x-this.x)*.25,z=this.z+(p.z-this.z)*.25;sm.set(x-p.x,y-p.y,z-p.z).normalize();q.setFromUnitVectors(NAH,sm);return X.compose(p.set(x,y,z),q,s1)}
   case'fotak':return X.multiply(this.ruka(0,R0)).multiply(R1.makeTranslation(0,.045,.16));
   case'mobil':return X.multiply(this.ruka(3,R0)).multiply(this.D.tel[this.o.i]);
   case'taska':{this.ruka(v.l?2:3,R0);p.setFromMatrixPosition(R0).applyMatrix4(X);return X.compose(p,q.setFromEuler(e.set(0,this.ry+Math.PI/2,0)),s1)}
   case'kufrik':{/* tažený kufr: madlo v ruce, kolečka na zemi */this.ruka(2,R0);p.setFromMatrixPosition(R0).applyMatrix4(X);const y=Math.max(.3,p.y-this.y-.06),n=clamp(Math.acos(clamp(y/1.0)),.1,.9);if(v.stoji===2){const a=Math.sin(this.ry),b=Math.cos(this.ry);return X.compose(p.set(this.x+a*.66+b*.27,this.y,this.z+b*.66-a*.27),q.setFromEuler(e.set(0,this.ry+Math.PI/2,0)),s1)}if(v.stoji){return X.compose(p.set(p.x+Math.sin(this.ry)*.02,this.y,p.z+Math.cos(this.ry)*.02),q.setFromEuler(e.set(0,this.ry,0)),s1)}const l=Math.sin(n);return X.compose(p.set(p.x-Math.sin(this.ry)*l,this.y+.01,p.z-Math.cos(this.ry)*l),q.setFromEuler(e.set(n,this.ry,0)),s1)}
   case'kufr':{/* mezi rukama */this.ruka(2,R0);this.ruka(3,R1);p.setFromMatrixPosition(R0);sm.setFromMatrixPosition(R1);const a=Math.atan2(-(p.z-sm.z),p.x-sm.x);p.add(sm).multiplyScalar(.5);p.y-=.02;p.x+=Math.sin(a)*.04;p.z+=Math.cos(a)*.04;return X.multiply(R0.compose(p,q.setFromEuler(e.set(Math.PI/2,a,0,'YXZ')),s1))}
  }return X}
}
const NAH=V(0,1,0),R0=new T.Matrix4(),R1=new T.Matrix4()
