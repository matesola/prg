import * as T from 'three'
import {PRO_STIN,STIN} from './kit.js'
// Dávka: hromada věcí z BatchedMesh nakreslená po druzích. BatchedMesh posílá každou věc zvlášť (na iPhonu asi 10 µs za kus),
// tady se všechny kusy stejného tvaru nakreslí jedním voláním. Polohy a barvy zůstávají v texturách, které BatchedMesh vede, mění se jen seznam čísel.
export const OHNISKO={x:0,z:0,r:200,lide:true} // kam dopadají stíny: co je dál, se do stínové mapy nekreslí
const PARS=`#ifdef USE_BATCHING
attribute float ii;uniform highp sampler2D batchingTexture;
mat4 getBatchingMatrix(const in float i){int w=textureSize(batchingTexture,0).x,j=int(i+.5)*4,x=j%w,y=j/w;return mat4(texelFetch(batchingTexture,ivec2(x,y),0),texelFetch(batchingTexture,ivec2(x+1,y),0),texelFetch(batchingTexture,ivec2(x+2,y),0),texelFetch(batchingTexture,ivec2(x+3,y),0));}
#endif
#ifdef USE_BATCHING_COLOR
uniform sampler2D batchingColorTexture;
#endif`
function poDruzich(m,b){const f=m.onBeforeCompile,k=m.customProgramCacheKey(),c=!!b._colorsTexture;m.defines={...m.defines,USE_BATCHING:''};if(c)m.defines.USE_BATCHING_COLOR=''
 m.onBeforeCompile=(s,r)=>{f.call(m,s,r);s.uniforms.batchingTexture={value:b._matricesTexture};if(c)s.uniforms.batchingColorTexture={value:b._colorsTexture};s.vertexShader=s.vertexShader.replace('#include <batching_pars_vertex>',PARS).replace('#include <batching_vertex>','mat4 batchingMatrix=getBatchingMatrix(ii);').replaceAll('getIndirectIndex(gl_DrawID)','(ii+.5)')}
 m.customProgramCacheKey=()=>'davka'+k;return m}
const F=new T.Frustum(),PV=new T.Matrix4(),S=new T.Sphere()
export class Davka{
 constructor(scene,b,mat,stin=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking}),lidi=false){this.b=b;b.visible=false;this.mat=poDruzich(mat,b);this.stin=poDruzich(stin,b);this.g=new T.Group();this.g.name=lidi?'lide':'vozy';scene.add(this.g);this.sady=[new Map(),new Map()];this.mensi=new Map()/* střední tvar → nejhrubší, pro kusy menší než 40 bodů (ve stínech 90) */
  PRO_STIN.push(z=>{const q=this.sady[1];if(z){if(lidi&&!OHNISKO.lide)return;const r=OHNISKO.r;this.napln(1,(x,y,w,p)=>Math.abs(x-OHNISKO.x)<r+p&&Math.abs(w-OHNISKO.z)<r+p)}else for(const o of q.values())o.visible=false})}
 dil(s,i){let o=this.sady[s].get(i);if(o)return o;const b=this.b,g=new T.InstancedBufferGeometry(),v=b._geometryInfo[i];for(const a in b.geometry.attributes)g.setAttribute(a,b.geometry.attributes[a]);if(b.geometry.index)g.setIndex(b.geometry.index);g.setDrawRange(v.start,v.count);o=new T.Mesh(g,this.mat);o.frustumCulled=false;o.raycast=()=>{};o.castShadow=!!s;o.receiveShadow=true;o.customDepthMaterial=this.stin;o.n=0;o.visible=false;this.misto(o,16);this.g.add(o);this.sady[s].set(i,o);return o}
 misto(o,n){const a=new T.InstancedBufferAttribute(new Float32Array(n),1);a.setUsage(T.DynamicDrawUsage);if(o.ii)a.array.set(o.ii.array);o.ii=a;o.geometry.setAttribute('ii',a);o.zm=1;o.geometry._maxInstanceCount=undefined/* three si pamatuje starou velikost */}
 // vybere viditelné kusy, které projdou zkouškou, a roztřídí je podle tvaru
 napln(s,plati){const b=this.b,I=b._instanceInfo,M=b._matricesTexture.image.data,Q=this.sady[s];for(const o of Q.values())o.n=0
  for(let i=0;i<I.length;i++){const q=I[i];if(!q.visible||!q.active||s&&this.bez?.[i])continue;const G=b._geometryInfo[q.geometryIndex],c=G.boundingSphere||b.getBoundingSphereAt(q.geometryIndex,S)&&G.boundingSphere,C=c.center,j=i*16,x=M[j]*C.x+M[j+4]*C.y+M[j+8]*C.z+M[j+12],y=M[j+1]*C.x+M[j+5]*C.y+M[j+9]*C.z+M[j+13],z=M[j+2]*C.x+M[j+6]*C.y+M[j+10]*C.z+M[j+14];if(!plati(x,y,z,c.radius))continue
   let gi=q.geometryIndex;const me=this.mensi.get(gi);if(me!==undefined&&(s&&STIN.hrube||this.p&&this.k*2*c.radius<(s?90:40)*Math.hypot(x-this.p.x,y-this.p.y,z-this.p.z)))gi=me;const o=Q.get(gi)||this.dil(s,gi);if(o.n>=o.ii.array.length)this.misto(o,o.n*2);if(o.ii.array[o.n]!==i){o.ii.array[o.n]=i;o.zm=1}o.n++}
  for(const o of Q.values()){o.visible=o.n>0;if(!o.n)continue;o.geometry.instanceCount=o.n;if(!o.zm)continue;o.zm=0;o.ii.clearUpdateRanges();o.ii.addUpdateRange(0,o.n);o.ii.needsUpdate=true}}
 step(C,H){this.p=C.position;this.k=H*C.projectionMatrix.elements[5]/2;PV.multiplyMatrices(C.projectionMatrix,C.matrixWorldInverse);F.setFromProjectionMatrix(PV);this.napln(0,(x,y,z,r)=>{S.center.set(x,y,z);S.radius=r;return F.intersectsSphere(S)})}
}
