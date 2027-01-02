import {Raycaster,Vector3,Quaternion,BufferGeometry,Group,Mesh,MeshBasicMaterial,MeshStandardMaterial,BoxGeometry,BufferAttribute,Color,Matrix4,DoubleSide} from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {clamp,ease,G} from './kit.js'
import {cesta,jizda,naCestu,souprava} from './cesty.js'
import {SV,Vec} from './technika.js'
import {STANDS} from './pier.js'
import {DSTANDS,DNOSE} from './terminal.js'
import {T1STANDS,FA,FB,toWorld} from './t1.js'
import {NOSE} from './demo.js'
import {los2} from './rytmus.js'
// Obsluha stojícího letadla. Kdy přijede který vůz, žádný veřejný zdroj neříká: pořadí a místa jsou podle běžných postupů, čas je zhuštěný. Je to naše režie, i nad živým letadlem.
// Soustava stání: a vpravo od osy letadla (pravobok), b od přídě k ocasu. Pravobok je volný, na levoboku stojí most.
const SV0=SV.svetla|SV.majak
// silnice u stání: R1 bližší pruh (jede se po něm směrem k pravoboku), R2 vzdálenější; kor: průjezd od silnice k letadlu; brany: vrata v budově [souřadnice podél, hloubka]
const pas=(brany,hl,R1,R2,kor,kor2=kor,vys=9)=>({brany,hl,R1,R2,kor,kor2,vys})
const CN=[27.75,80.25,95.25,117.75,200.25],DN=[252.4,259.9,267.4,319.9,334.9,342.4,357.4,379.9,402.4,432.4],BN=[36.4,43.9,66.3,81.3,118.8,141.3],AS=[22.75,30.25,45.25,105.25,112.75,120.25,127.75,135.25,150.25,157.75,165.25]
export const STANI={}
// hlavní cesta mezi Terminálem 2 a prstem B: osa podle čar na snímku, k severu pravý pruh, k jihu taky pravý
export const SEVER=[[208,-130,40],[209.7,-160,40],[210.3,-205,40],[206,-222,30],[198.5,-246,40],[189,-268,20],[176,-280,14]],JIH=[[168,-276.3,16],[184,-266,20],[193.6,-247,40],[200.6,-224,30],[206.6,-206,40],[206.3,-165,40],[201.4,-125,40]]
const doC=(u,l)=>l.map(([x,z,r])=>[u-x,NOSE-z,r])
for(const[n,u]of Object.entries(STANDS))STANI[n]={N:[u,NOSE],f:[0,1],...pas(CN.map(x=>u-x),NOSE+8.2,-26.4,-30.1,{20:23.4,19:22.5,18:12.5,17:22}[n],{20:23.4,19:22.5,18:21.6,17:22}[n],16),mezi:n==='18'?[[12.5,-13,12],[15.8,1,14],[21.6,17,9]]:null,vyj:[{20:15.5,19:12.4,18:12.4,17:13.2}[n],-14],zdroj:doC(u,[[126.4,-299],[126.4,-276.3,7],...JIH,[201.4,-17.3]]),ven:doC(u,[[208,-13.6,8],...SEVER,[126.4,-280,7],[126.4,-299]]),cat:n==='19'||n==='20',cis:true}
for(const[n,u]of Object.entries(DSTANDS)){const r=[240.7,288,335.7,380.7,425.7,470.7].find(r=>r+16>u+12);STANI[n]={N:[u,DNOSE],f:[0,-1],...pas(DN.map(x=>x-u),-(DNOSE-41.6),-22.6,-26.6,r?r+16.25-u:22.5,22.5,4),vyj:[r?r+8.8-u:12.5,-7.2],zdroj:[[604-u,-26.6]],ven:[[604-u,-22.6]],cat:true,cis:true}}
{const q={9:[28.5],10:[16],12:[22.5],11:[22.5]};for(const n in q){const s=T1STANDS[n];STANI[n]={N:[s.x,s.z],f:[s.dx,s.dz],...pas(BN.map(x=>s.x-x),-(-309-s.z),-21.7,-25.5,q[n][0],22.5,12),zdroj:null,cat:false,cis:false}}}
{const q={4:[17.3,43,26.5],6:[108.7,43.5,17.3]};for(const n in q){const s=T1STANDS[n],[a,b,k]=q[n];STANI[n]={N:[s.x,s.z],f:[s.dx,s.dz],...pas(AS.map(x=>x-a),-(b-11),-(b-22.3),-(b-18.7),k,22.5,7),zdroj:null,cat:false,cis:false}}}
for(const n in T1STANDS)if(!STANI[n]){const s=T1STANDS[n];STANI[n]={N:[s.x,s.z],f:[s.dx,s.dz],jen:1}}
export const svet=(S,a,b)=>[S.N[0]-S.f[0]*b-S.f[1]*a,S.N[1]-S.f[1]*b+S.f[0]*a]
// míry letadel: předový podvozek, spodní hrana zadního nákladového prostoru, práh pravých předních dveří, poloha zadních nákladových dveří a plnicího hrdla v křídle (vše od přídě v metrech)
const MIRY={A319:[5.07,2.1,3.4,20.4,17],A320:[5.07,2.1,3.4,24.2,18.6],A321:[5.07,2.1,3.4,30,22.9],B737:[3.9,1.5,2.75,21.5,18.3],B738:[3.9,1.5,2.75,26.4,21.2],B739:[3.9,1.5,2.75,29,22.6],BCS1:[3.4,1.95,3.1,21.9,17.6],BCS3:[3.36,1.95,3.1,24.4,19.5],E170:[3.7,1.95,2.6,20.2,16.3],E75L:[3.7,1.95,2.6,20.2,16.3],E190:[3.7,1.95,2.7,23.6,18.3],E195:[3.7,1.95,2.7,24.4,18.3],CRJ9:[2.01,1.85,2.05,24.4,21.6]}
const TAKE={A19N:'A319',A20N:'A320',A21N:'A321',B37M:'B737',B733:'B737',B38M:'B738',B39M:'B739',E75S:'E75L',E290:'E190',E295:'E195'}
// o kolik je práh nákladového prostoru blíž k ose než bok trupu (změřeno na modelech)
const VN={A319:.66,A320:.88,A321:.88,B737:.88,B738:.88,B739:.88,BCS1:.55,BCS3:.55,CRJ9:.5}
export const miry=(typ,L)=>{const m=MIRY[TAKE[typ]||typ]||[L*.105,1.95,3,L*.655,L*.51];return{pn:m[0],nk:m[1],dv:m[2],kd:m[3],kr:m[4],vn:VN[TAKE[typ]||typ]??(typ?.[0]==='E'?.72:.5)}}
// posun programu u jednotlivých stání, aby se soupravy nepotkávaly ve vratech a v pruzích (hledá ho nova/tools/technika/faze.py)
export const FAZE={4:40,6:350,9:40,10:350,11:398,12:15,17:204,18:126,19:398,20:15,26:354,27:226,28:281,29:384,30:191,31:297}
export const POSUN={4:{cis:20,cat:190},6:{cis:20,cat:190},9:{cis:20,cat:190},10:{cis:20,cat:190},11:{cis:20,cat:190},12:{cis:20,cat:190},17:{cis:20,cat:190},18:{cis:20,cat:190},19:{cis:20,cat:190},20:{cis:20,cat:196},26:{cis:20,cat:214},27:{cis:38,cat:220},28:{cis:38,cat:220},29:{cis:20,cat:226},30:{cis:20,cat:232},31:{cis:26,cat:190}}
const LS=14
// Otevřený zadní nákladový prostor. Tvar otvoru se sejme z trupu stojícího letadla, prostor za ním dopočítá shader pro každý bod zvlášť
// (paprsek od kamery do kvádru s podlahou, obložením, stropním světlem a kufry), takže má správnou hloubku ze všech stran a trup se nemusí řezat.
const luc=new Raycaster(),OBR=new Mesh(undefined,new MeshBasicMaterial({side:DoubleSide})),HL=6
function prostor(inv,S,H,kufru){const m=new MeshStandardMaterial({color:0xffffff,roughness:.85,side:DoubleSide});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{inv:{value:inv},kufru,night:G.night})
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform mat4 inv;varying vec3 vL,vK;').replace('#include <begin_vertex>','#include <begin_vertex>\nvL=(inv*vec4(position,1.)).xyz;vK=(inv*vec4(cameraPosition,1.)).xyz;')
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
 varying vec3 vL,vK;uniform float kufru,night;vec3 sviti=vec3(0.);
 float kv(vec3 o,vec3 d,vec3 c,vec3 h,out vec3 n){vec3 i=1./d,a=(c-h-o)*i,b=(c+h-o)*i,t1=min(a,b),t2=max(a,b);float n0=max(max(t1.x,t1.y),t1.z),f=min(min(t2.x,t2.y),t2.z);n=-sign(d)*step(t1.yzx,t1.xyz)*step(t1.zxy,t1.xyz);return n0<f&&n0>0.?n0:1e5;}`)
 .replace('#include <color_fragment>',`{const float S=${S.toFixed(3)},H=${H.toFixed(3)};vec3 d=normalize(vL-vK);vec2 q=abs(vec2(vL.x,vL.y-H*.5))-vec2(S*.5,H*.5)+.13;float sd=length(max(q,0.))+min(max(q.x,q.y),0.)-.13;
  if(sd>.062)discard;vec3 al;
  if(sd>0.){al=sd>.044?vec3(.10):sd>.016?vec3(.50,.51,.52):vec3(.022);if(vL.y<.01&&sd>.008)al=vec3(.44,.45,.46);} // rám, plechová lišta prahu a gumové těsnění
  else{float tx=((d.x>0.?S*.5:-S*.5)-vL.x)/d.x,ty=((d.y>0.?H:0.)-vL.y)/d.y,t=min(tx,ty),hl=d.z*t;
   if(hl<.13){al=(tx<ty?vec3(.34,.35,.34):d.y<0.?vec3(.46,.47,.48):vec3(.20))*(1.-2.6*hl);}
   else{vec3 lo=vec3(-2.6,-.03,.0),hi=vec3(4.4,H+.10,2.75),w=((step(0.,d)*(hi-lo)+lo)-vL)/d,n;t=min(min(w.x,w.y),w.z);n=t==w.x?vec3(-sign(d.x),0.,0.):t==w.y?vec3(0.,-sign(d.y),0.):vec3(0.,0.,-1.);
    vec3 p=vL+d*t;float sp;
    if(n.y>.5){sp=step(.93,fract(p.x*1.9))+step(.95,fract(p.z*1.25));al=mix(vec3(.30,.31,.32),vec3(.13),min(sp,1.)*.7);}
    else if(n.y<-.5){al=vec3(.52,.53,.51);float sv=smoothstep(.10,.07,abs(p.z-1.25))*step(.5,fract(p.x*.42+.35));sviti+=vec3(1.,.95,.86)*sv*mix(.9,1.7,night);}
    else{sp=step(.965,fract((abs(n.x)>.5?p.z:p.x)*1.85))+step(.97,fract(p.y*1.7+.1));al=mix(vec3(.57,.58,.55),vec3(.24),min(sp,1.)*.6);}
    vec3 kn;float tk;
    ${[[1.25,.29,1.35,.40,.29,.27,'.075,.082,.095'],[2.1,.33,1.45,.38,.33,.28,'.16,.045,.040'],[1.3,.80,1.42,.36,.22,.25,'.035,.075,.13'],[.15,.27,2.30,.41,.27,.26,'.055,.056,.060'],[1.05,.31,2.28,.39,.31,.27,'.11,.10,.075'],[-.75,.24,2.33,.36,.24,.24,'.05,.09,.075']].map((k,i)=>`if(kufru>${i}.5){tk=kv(vL,d,vec3(${k.slice(0,3).map(v=>v.toFixed(3))}),vec3(${k.slice(3,6).map(v=>v.toFixed(3))}),kn);if(tk<t){t=tk;n=kn;p=vL+d*t;vec3 r=(p-vec3(${k.slice(0,3).map(v=>v.toFixed(3))}))/vec3(${k.slice(3,6).map(v=>v.toFixed(3))});al=vec3(${k[6]})*(1.+.5*step(.86,max(max(abs(r.x)*step(abs(n.x),.5),abs(r.y)*step(abs(n.y),.5)),abs(r.z)*step(abs(n.z),.5))));}}`).join('\n    ')}
    // denní světlo přichází jen otvorem, uvnitř ubývá s dálkou; strop má vlastní svítidla
    vec3 v=vec3(clamp(p.x,-S*.4,S*.4),H*.55,.0)-p;float r2=dot(v,v)+.22;float ot=(.10+.90*max(dot(n,v)/sqrt(r2),0.))*max(p.z,.12)/sqrt(r2)/r2*1.05;
    vec3 l=vec3(clamp(p.x,-1.2,3.),H+.02,1.25)-p;float l2=dot(l,l)+.12;sviti+=al*vec3(1.,.94,.84)*(.14+max(dot(n,l)/sqrt(l2),0.))/(1.+1.7*l2)*mix(.34,.60,night);
    al*=clamp(ot,.004,.95);}
  }diffuseColor.rgb=al;}`)
 .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=sviti;')};m.customProgramCacheKey=()=>'naklad'+[S,H].join();return m}
// Vyklopené víko: vnější plech v barvě trupu v místě dveří, uvnitř světlý základ se žebry a dva závěsy. Celé je jedna síť s barvami ve vrcholech.
const VIKO=new MeshStandardMaterial({vertexColors:true,roughness:.46,metalness:.05,side:DoubleSide}),KRYCH=new BoxGeometry(1,1,1),RUB='#8e9488',ZEB='#6a7066'
const obarvi=(g,barva)=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k);const c=new Color(barva),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([c.r,c.g,c.b],i*3);g.setAttribute('color',new BufferAttribute(a,3));return g}
function odstin(stroj,uv){try{const t=stroj?.m[0].material.map?.image;if(!t||!uv)return'#d9dbdc';const c=document.createElement('canvas');c.width=c.height=1;const q=c.getContext('2d',{willReadFrequently:true});q.drawImage(t,uv.x*t.width-10,uv.y*t.height-10,20,20,0,0,1,1);const d=q.getImageData(0,0,1,1).data;return'#'+[0,1,2].map(i=>d[i].toString(16).padStart(2,'0')).join('')}catch{return'#d9dbdc'}}
// jen trojúhelníky trupu kolem dveří, ať se nehledá v celém letadle
function vyrez(g,o,[x,z],m){const c=o.worldToLocal(new Vector3(x,2,z)).z,P=g.attributes.position,U=g.attributes.uv,I=g.index?.array,n=I?I.length:P.count,p=[],u=[];for(let i=0;i<n;i+=3){const t=[0,1,2].map(k=>I?I[i+k]:i+k),q=t.map(k=>P.getZ(k)-c);if(Math.min(...q)>m||Math.max(...q)<-m)continue;for(const k of t){p.push(P.getX(k),P.getY(k),P.getZ(k));u.push(U.getX(k),U.getY(k))}}const r=new BufferGeometry();r.setAttribute('position',new BufferAttribute(new Float32Array(p),3));r.setAttribute('uv',new BufferAttribute(new Float32Array(u),2));return r}
function luk(S,p,kd,dno,vyska=1.18,s=1.75){const f=new Vector3(S.f[0],0,S.f[1]),do_=new Vector3(S.f[1],0,-S.f[0]),stroj=p.userData.stroj,R=(p.userData.tpl?.R||2)+.08,osax=p.position;p.updateMatrixWorld(true);let uv=null
 // u podrobných modelů se míří na skutečný tvar trupu, ne na kvádr pro klepnutí
 if(stroj){OBR.geometry=vyrez((stroj.geos[1]||stroj.geos[0])[0],stroj.g,svet(S,0,kd),s/2+.4);OBR.matrixWorld.copy(stroj.g.matrixWorld)}
 const bod=(b,y)=>{const[x,z]=svet(S,9,b);luc.set(new Vector3(x,y,z),do_);luc.far=9;let h;if(stroj){h=[];Mesh.prototype.raycast.call(OBR,luc,h);h=h.filter(q=>Math.abs(q.point.clone().sub(osax).dot(do_))<R).sort((a,b)=>a.distance-b.distance)[0];if(h&&!uv)uv=h.uv}else h=luc.intersectObject(p,true).filter(q=>q.object.visible&&!q.object.material?.transparent)[0];return h&&h.point}
 // práh nesmí být níž, než kde se bok trupu stáčí pod břicho
 const OK=.07,n=10,P=[],I=[],h0=dno+vyska;{let y=dno-OK,ok=false;for(;y<dno+.5;y+=.03){const a=bod(kd-s/2-OK,y),b=bod(kd+s/2+OK,y),t=bod(kd,y+1);if(a&&b&&t&&Math.max(a.clone().sub(t).dot(do_),b.clone().sub(t).dot(do_))<1.15){ok=true;break}}if(!ok)return null;dno=y+OK;vyska=Math.max(.9,h0-dno)}
for(let i=0;i<=n;i++)for(const e of[-1,1]){const q=bod(kd+e*(s/2+OK),dno-OK+(vyska+2*OK)*i/n);if(!q)return null;q.addScaledVector(do_,-.018);P.push(q)}
 // body musí ležet na trupu, ne na křídle nebo podvozku
 const d=P.map(q=>q.clone().sub(P[n]).dot(do_));if(Math.max(...d)-Math.min(...d)>1.5)return null
 for(let i=0;i<n;i++){const a=i*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}const tv=l=>{const g=new BufferGeometry();g.setFromPoints(l);g.setIndex(I);g.computeVertexNormals();return g},o=new Group()
 // místní osy otvoru: x k přídi, y nahoru, z dovnitř; počátek uprostřed prahu
 const st=P[4].clone().add(P[5]).multiplyScalar(.5);st.y=dno;const M=new Matrix4().makeBasis(f,new Vector3(0,1,0),do_).setPosition(st),kufru={value:HL};const a=new Mesh(tv(P),prostor(M.clone().invert(),s,vyska,kufru));a.receiveShadow=true;o.add(a);o.userData.kufru=kufru
 // víko: dva plechy 7 cm od sebe, čtyři žebra a dva závěsy
 const osa=P[2*n].clone().sub(P[2*n+1]).normalize(),k=P[2*n].clone().addScaledVector(do_,-.03),ven=new Quaternion().setFromAxisAngle(osa,2.05),vni=P.map((v,i)=>v.clone().addScaledVector(f,(i%2?-1:1)*OK*Math.sign(P[0].clone().sub(P[1]).dot(f))*-1).addScaledVector(new Vector3(0,1,0),i<2?OK:i>=2*n?-OK:0)),otoc=(l,q)=>l.map(v=>v.clone().sub(k).applyQuaternion(q).add(k));let q=ven,l=otoc(vni,q);if(l[0].clone().sub(k).dot(do_)>-.3){q=ven.clone().invert();l=otoc(vni,q)}
 const uv0=do_.clone().applyQuaternion(q).multiplyScalar(.07),rub=l.map(v=>v.clone().add(uv0)),plech=odstin(stroj,uv),D=[obarvi(tv(l),plech),obarvi(tv(rub),RUB)]
 {const E=[],J=[];const okr=[...Array(n+1).keys()].map(i=>i*2).concat([...Array(n+1).keys()].map(i=>(n-i)*2+1));okr.forEach((i,m)=>{E.push(l[i],rub[i]);const x=m*2,y=(m+1)%okr.length*2;J.push(x,x+1,y,y,x+1,y+1)});const g=new BufferGeometry();g.setFromPoints(E);g.setIndex(J);g.computeVertexNormals();D.push(obarvi(g,plech))}
 const tyc=(u,v,t)=>{const w=v.clone().sub(u);D.push(obarvi(KRYCH.clone().applyMatrix4(new Matrix4().compose(u.clone().add(v).multiplyScalar(.5),new Quaternion().setFromUnitVectors(new Vector3(0,0,1),w.clone().normalize()),new Vector3(t,t,w.length()))),ZEB))}
 for(let i=1;i<=4;i++){const r=Math.round(n*i/5);tyc(rub[r*2].clone().addScaledVector(uv0,.35),rub[r*2+1].clone().addScaledVector(uv0,.35),.045)}
 for(const e of[.18,.82]){const u=P[2*n].clone().lerp(P[2*n+1],e).addScaledVector(do_,.05);u.y-=.10;const r=Math.round(n*.55)*2;tyc(u,rub[r].clone().lerp(rub[r+1],e),.04)}
 const V=new Mesh(mergeGeometries(D,false),VIKO);V.castShadow=V.receiveShadow=true;o.add(V)
 return o}
export class Akce{ // jeden vůz nebo souprava s časovou osou: úseky jízdy a stání
 constructor(voz,t0){this.voz=voz;this.k=[];this.t0=t0;this.t=t0}
 jed(c,s0,s1,o={}){const j=jizda(c,s0,s1,{...o});this.k.push({a:this.t,b:this.t+j.T,c,j,sv:o.sv});this.t+=j.T;return this}
 stuj(T,fn){this.k.push({a:this.t,b:this.t+T,fn,T});this.t+=T;return this}
 do(t,fn){return this.stuj(Math.max(.1,t-this.t),fn)}
 // kde bude vedoucí vůz v čase t, ať na něj průjezdní provoz počká
 poloha(t,o){if(t<this.t0||t>=this.t)return null;const q=this.k.find(q=>t<q.b);if(!q||!q.j)return null;q.c.at(q.j.s(t-q.a)+1.5,o);return o}
 krok(t){const on=t>=this.t0&&t<this.t;for(const v of this.voz)v.ukaz(on);if(!on){this.last=null;this.zdr=0;for(const v of this.voz)v.s=null;return false}let ch=!this.last;this.last=1;let i=this.i||0;if(!this.k[i]||t<this.k[i].a||t>=this.k[i].b)i=this.k.findIndex(q=>t<q.b);this.i=i;const q=this.k[i];let p=q;if(!q.j){for(let j=i;j>=0;j--)if(this.k[j].j){p=this.k[j];break}if(!p.j)p=this.k.find(x=>x.j)}
  const s=q.j?q.j.s(t-q.a):p.a>t?p.j.s(0):p.j.s(1e9),v=q.j?q.j.v(t-q.a):0;ch=souprava(this.voz,p.c,s)||ch;for(let n=0;n<=i;n++)if(this.k[n].fn)ch=this.k[n].fn(clamp((t-this.k[n].a)/this.k[n].T),t-this.k[n].a,n<i)||ch;const brz=q.j&&q.j.v(t-q.a+.4)*Math.sign(v||1)<Math.abs(v)-.12;this.voz[0].sviti((q.j||q.T<20?SV0:SV.majak)|(brz?SV.brzda:0));for(const x of this.voz)if(x!==this.voz[0])x.sviti(0);return ch}
}
// vozy se půjčují ze společné zásoby, aby jich na letišti nebylo víc, než kolik je právě vidět
export class Pujcovna{constructor(P){this.P=P;this.vol={};this.kuzely=[]}
 vezmi(t,o){const l=this.vol[t]||(this.vol[t]=[]);return l.pop()||this.P.novy(t,o)}
 vrat(v){v.ukaz(false);v.s=null;(this.vol[v.typ]||(this.vol[v.typ]=[])).push(v)}}
const nakladKlece=(v,k)=>{if(!v.kufry)v.kufry=v.nalozi('kufry');const on=k>0;if(v.kufry.on!==on){v.kufry.on=on;v.near=null;return true}return false}
export class Obsluha{
 // S: stání, r: {L,SP,typ,cyklus: opakovat po 420 s | false: krátké odbavení}
 constructor(P,puj,n,r){this.P=P;this.puj=puj;this.n=n;const S=this.S=STANI[n];this.r=r;this.m=miry(r.typ,r.L);this.akce=[];this.stale=[];this.vse=[];const m=this.m,{L,SP}=r,siroky=SP>45
  const v=(t,o)=>{const q=puj.vezmi(t,o);this.vse.push(q);return q},W=(...p)=>p.map(([a,b,R])=>{const[x,z]=svet(S,a,b);return[x,z,R]})
  this.v=v;this.W=W
  // kužely u konců křídel, motorů a ocasu
  const kuz=this.kuz=puj.kuzely.pop()||Array.from({length:6},()=>new Vec(P,'kuzel'));[[SP/2+.5,L*.56],[-SP/2-.5,L*.56],[0,L+1.3],[7.9,L*.33],[-7.9,L*.33],[2.1,-.9]].forEach(([a,b],i)=>kuz[i].poloz(...svet(S,a,b),i*1.3))
  if(siroky)this.siroke();else if(!S.jen&&L>27&&!/^(AT|DH)/.test(r.typ))this.odbav(r.cyklus)
 }
 // širokotrupé: nakladač u předního nákladového prostoru a kontejnery na plošinkách, jen stojí
 siroke(){const S=this.S,L=this.r.L,ry=Math.atan2(S.f[0],S.f[1]),da=[-S.f[1],S.f[0]],kA=Math.atan2(-da[0],-da[1]),put=(t,a,b,r)=>{const q=this.v(t),[x,z]=svet(S,a,b);q.poloz(x,z,r);this.stale.push(q);return q},b=L*.215,n=put('nakladac',8.1,b,kA);n.nastav({h:.05,hm:1.55});for(let i=0;i<3;i++){const p=put('plosinak',15.6+i*3.6,b,kA);if(!p.kont)p.kont=p.nalozi('kontejner',[0,.62,0,Math.PI/2]);p.kont.on=i<2}put('tahac',26.8,b,kA+Math.PI);const cA=L>70&&this.r.typ==='A388'?20.3:15/* u A380 stojí cisterna mezi vnitřním a vnějším motorem */,cB=cA>15?b+14:b+8.2;put('cisterna',cA,cB,ry);put('naves',cA,cB+6.6,ry)}
 // vrata: nejbližší, odkud se dá rozumně najet; strana +1 znamená příjezd od pravoboku
 brana(min=11.5){const S=this.S,l=S.brany.filter(a=>Math.abs(a-S.kor)>min).sort((p,q)=>Math.abs(p-S.kor)-Math.abs(q-S.kor)),lev=l.find(a=>a<S.kor);return lev!=null&&S.kor-lev<75?lev:l[0]}
 tam(g){const S=this.S,R=g<S.kor?S.R1:S.R2;return[[g,S.hl-LS],[g,R,5.5],[S.kor,R,6.5]]}
 zpet(g){const S=this.S,R=g<S.kor?S.R2:S.R1;return[[S.kor,R,6.5],[g,R,5.5],[g,S.hl-LS]]}
 // průjezd od silnice podél pravoboku k bodu b
 kor(){const S=this.S;return S.mezi||(S.kor===S.kor2?[]:[[S.kor,S.vys-12,9],[S.kor2,S.vys,9]])}
 odbav(cyk){const r0=POSUN[this.n]||{},S=this.S,m=this.m,{L}=this.r,W=this.W,v=this.v,K=S.kor2,g=this.brana(),vz=c=>s=>s<c.zona||s>c.L-c.zonaK?6:3,C=(p,r)=>{const c=cesta(W(...p),r);c.zona=0;c.zonaK=0;return c}
  const kor=this.kor(),rok=[...kor].reverse(),len=(p,n)=>cesta(W(...p.slice(0,n+1))).L
  // ---- pás: vyčká před stáním, pak najede k zadnímu nákladovému prostoru
  // špička pásu dojede až k prahu, který je na zaobleném trupu dál od boku
  const pasA=6.15-m.vn,pi=[...this.tam(g),...kor,[K,m.kd,6],[pasA,m.kd]],ci=C(pi);ci.zona=len(pi,2);const D=this.P.V,sP=ci.L+D.pas.zz,u=Math.asin(clamp((m.nk+.12-.92)/6.7,0,.4)),hold=ci.zona+Math.max(4,-S.R1-9)
  const nahoru=k=>pv.nastav({u:u*ease(k)}),dolu=k=>pv.nastav({u:u*(1-ease(k))})
  const pv=v('pas'),po=C([[K,m.kd+13],[K,m.kd,6],[pasA,m.kd]]),pz=C([[K,m.kd+13+4],...rok,...this.zpet(g)])
  const ven=S.ven||[],vR=S.ven?.[0][1]
    const pa=new Akce([pv],0),tj=jizda(ci,D.pas.zz-2,hold,{v:5.5,vz:vz(ci)});if(cyk)pa.jed(ci,D.pas.zz-2,sP,{vz:vz(ci)});else{pa.t0=pa.t=-tj.T-6;pa.jed(ci,D.pas.zz-2,hold,{vz:vz(ci)}).do(6);pa.jed(ci,hold,sP,{v:3})}
  pa.stuj(5,nahoru);const pasOd=pa.t
  // ---- soupravy s klecemi
  const vlak=(t0,plne,do_,cek)=>{const t=v('tahac'),l=[t,v('klec'),v('klec'),v('klec')],bT=m.kd+3.3,p=[...this.tam(g),...kor,[K,bT,5.2],[4.7,bT,3.6],[4.7,L+3.6,4.5],[K,L+3.6,5],...rok,...this.zpet(g)],c=C(p);const nB=this.tam(g).length+kor.length;c.zona=len(p,2);c.zonaK=c.L-cesta(W(...p.slice(0,p.length-2))).L
   // první klec se zastaví u paty pásu
   const sKl=cesta(W(...p.slice(0,nB),[10.6,bT])).L,sS=sKl+7.0,a=new Akce(l,t0),vv=vz(c);if(cek!=null){const h=c.zona+1.5,j=jizda(c,-1.2,h,{vz:vv});a.t0=a.t=cek-j.T-12;a.jed(c,-1.2,h,{vz:vv}).do(cek);a.jed(c,h,sS,{v:2.8})}else a.jed(c,-1.2,sS,{vz:vv})
   const od=a.t,T=Math.max(20,do_-od)+1.75,stav=k=>{let ch=false;for(let i=0;i<3;i++){const h=plne?1-k*3>i?1:k*3<3-i?1:0:k*3>i+.85?1:0;ch=nakladKlece(l[i+1],h)||ch}return ch};a.stuj(T,stav);a.nabeh=()=>{for(let i=1;i<4;i++)nakladKlece(l[i],plne?1:0)};a.jed(c,sS,c.L+14,{vz:vv});const pr=cesta(W(...p.slice(0,nB+3),[K,m.kd-5])).L+13.5,j=a.k.at(-1).j;let vol=0;while(vol<j.T&&j.s(vol)<pr)vol+=.5;this.akce.push(a);return{od,do:od+T,plne,l,volno:od+T+vol,konec:a.t}}
  const V1=cyk?vlak(34,false,142):vlak(0,false,58,10),V2=cyk?vlak(Math.max(196,V1.konec+1),true,312):null
  // kufry na pásu: jedou, jen když u paty stojí souprava
  if(!pv.kufrik)pv.kufrik=[0,1,2,3,4].map(()=>{const q=pv.nalozi('kufr');q.on=false;return q});this.luk={od:pasOd-4};this.kufry={pv,l:pv.kufrik,okna:[V1,V2].filter(Boolean).map(q=>[Math.max(q.od,pasOd)+2,q.do-3,q.plne]),u}
  pa.do(cyk?V2.do+3:V1.do+3);this.luk.do=pa.t+3;pa.stuj(5,dolu).do((V2||V1).volno);pa.jed(po,sP-ci.L+po.L,3.5,{v:1.5,a:.5});const so=3.5;pa.stuj(1.2-m.vn);
  // couvl na průjezd přídí k silnici, odjede popředu
  pa.jed(pz,cesta(W([K,m.kd+17],[K,m.kd+13])).L+so,pz.L+8,{vz:s=>s>pz.L-len(this.zpet(g),2)-6?5.5:3});pa.nabeh=()=>pv.nastav({u:0});this.akce.push(pa)
  // ---- cisterna s návěsem: otočí se před křídlem a stojí přídí k silnici, volná k odjezdu. Náprava návěsu stojí tam, kde se souprava po otočce právě srovnala.
  if(cyk&&S.cis&&S.zdroj){const zc=m.kr-5.35,bT=m.kr-20.3,p=[...S.zdroj,[S.kor,S.zdroj.at(-1)[1],7],...kor.slice(0,-1),[K,zc,6],[10.4,zc,6],[10.4,bT-7]],i=p.length,c=C(p),oh=bT-4.4,cz=C([[10.4,zc],[10.4,oh,12],[S.vyj[0],Math.min(S.vyj[1],oh-4),12],[S.vyj[0],vR,7],...ven]),B=this.n%2?'B':'',q=v('cisterna'+B),nv=v('naves'+B),Dc=q.D,sM=cesta(W(...p.slice(0,i-1),[10.4,bT])).L+Dc.zz,a=new Akce([q,nv],r0.cis??46);c.zona=len(p,S.zdroj.length);a.jed(c,Dc.zz,sM,{v:8.3,vz:s=>s<c.zona?8.3:3});if(!q.hadice)q.hadice=q.nalozi('hadice');a.stuj(118,(k,t,po)=>{const on=!po&&k>.19&&k<.80;if(q.hadice.on!==on){q.hadice.on=on;q.near=null;return true}return false});a.nabeh=()=>{q.hadice.on=false;q.near=null};const s2=zc-bT+Dc.zz;a.jed(cz,s2,cz.L+18,{v:8.3});this.akce.push(a);this.cisDo=a.t}
  // ---- catering: k pravým předním dveřím, skříň se zvedne na nůžkách k prahu
  if(cyk&&S.cat&&S.zdroj){const bD=5.1,p=[...S.zdroj,[S.kor,S.zdroj.at(-1)[1],7],[S.kor,bD-13],[K,bD,6.5],[7.05,bD]],c=C(p),q=v('catering'),Dc=D.catering,h=Math.max(.5,m.dv-1.52),a=new Akce([q],r0.cat??226);c.zona=len(p,S.zdroj.length);a.jed(c,Dc.zz,c.L+Dc.zz,{v:8.3,vz:s=>s<c.zona?8.3:2.8});a.stuj(12,k=>q.nastav({h:h*ease(k),op:ease(k*3)}));a.stuj(66);a.stuj(11,k=>k>0&&q.nastav({h:h*(1-ease(k)),op:1-ease(k*3-2)}));const co=C([[K,bD+14],[K,bD,6.5],[7.05,bD]]);a.jed(co,co.L+Dc.zz,4,{v:1.5,a:.5}).stuj(1.2);const Z=S.zdroj,cz=C([[K,bD+18],[K,Math.min(bD-4,S.vys),8],[S.kor,S.kor===K?bD-9:S.vys-12,8],[S.kor,vR,7],...ven]);a.jed(cz,8,cz.L+8,{v:8.3,vz:s=>s<34?3:8.3});a.nabeh=()=>q.nastav({h:0,op:0});this.akce.push(a)}
  this.perioda=Math.max(420,Math.ceil(pa.t+3))
 }
 // tau: vteřiny od zastavení letadla; obsluha se opakuje a dlouhá jízda přesahuje do dalšího kola
 cas(a,tau){tau-=a.zdr||0;if(!this.r.cyklus||tau<0)return tau;const p=this.perioda,t=tau%p;return t<a.t0&&(this.r.trvale||tau>=p)?t+p:t}
 // v klidu se program nerozjede: v noci u části letadel, za bouřky u všech, naživo i u letadla, které už jednou obsloužené stojí dál. Co běží, doběhne.
 // zůstane stání v kole k bez obsluhy?
 bude(k,ryt){return ryt.bourka||los2(+this.n,this.r.ziv?k:0)>ryt.p*(this.r.ziv?.5:1)}
 rozhodni(tau,ryt){const r=this.r;if(!r.cyklus)return;const t=tau<0?0:tau%this.perioda,novy=ryt.skok!==this.skok||this.tp==null;if(!novy&&t>=this.tp-5){this.tp=t;return}
  this.tp=t;this.skok=ryt.skok;const k=Math.floor(Math.max(0,tau)/this.perioda),prvni=r.ziv&&!r.trvale&&k===0;this.klid=ryt.bourka||!prvni&&los2(+this.n,r.ziv?k:0)>ryt.p*(r.ziv?.5:1)
  if(novy&&this.klid)for(const a of this.akce)a.krok(-1e9)}
 krok(tau,kuzely=true,ryt){let ch=false;const c=this.r.cyklus;if(ryt)this.rozhodni(tau,ryt);const po=this.kuzOd&&!this.r.trvale;this.kuz.forEach((k,i)=>{const on=kuzely&&(!po||tau>this.kuzOd[i])&&!(tau>this.kuzDo?.[i]);if(k.on!==on){k.ukaz(on);ch=true}});for(const g of this.stale)if(!g.on){g.ukaz(true);ch=true}
  for(const a of this.akce){const t=this.cas(a,tau),byl=a.last;if(this.klid&&!byl)continue;if(!byl&&t>=a.t0&&t<a.t)a.nabeh?.();ch=a.krok(t)||ch}
  const lu=this.luk;if(lu){const t=c&&tau>=0?tau%this.perioda:tau,on=t>lu.od&&t<lu.do&&!this.klid;if(on&&lu.o===undefined&&this.r.letadlo)this.P.b.parent.add(lu.o=luk(this.S,this.r.letadlo,this.m.kd,this.m.nk)||new Group());if(lu.o&&lu.o.visible!==on){lu.o.visible=on;ch=true}}
  const k=this.kufry;if(k){let t=c&&tau>=0?tau%this.perioda:tau;if(lu?.o?.userData.kufru){let n=k.okna[0]?.[2]?0:HL;for(const o of k.okna)n+=((o[2]?HL:0)-n)*clamp((t-o[0])/(o[1]-o[0]));lu.o.userData.kufru.value=n}const o=this.klid?null:k.okna.find(o=>t>o[0]&&t<o[1]),pv=k.pv;k.l.forEach((q,i)=>{const on=!!o&&pv.on;if(q.on!==on){q.on=on;pv.near=null}if(on){let f=((t-o[0])/11+i/5)%1;if(!o[2])f=1-f;const z=-3.0+7.2*f,u=pv.st.u||0,zz=z+2.25;q.l=[-.30,.70+.30*Math.cos(u)+zz*Math.sin(u)+.02,-2.25+zz*Math.cos(u)-.30*Math.sin(u),Math.PI/2+i*.4,-u*0];pv.dirty=true}})}
  return ch}
 pryc(){if(this.luk?.o){this.luk.o.traverse(q=>q.geometry?.dispose());this.luk.o.children[0]?.material.dispose();this.luk.o.removeFromParent()}for(const k of this.kuz)k.ukaz(false);this.puj.kuzely.push(this.kuz);for(const v of this.vse){if(v.kufrik)for(const q of v.kufrik)q.on=false;this.puj.vrat(v)}this.vse=[];this.akce=[];this.stale=[]}
}
