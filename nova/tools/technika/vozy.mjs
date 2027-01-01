// Vlastní vozy podle fotografií z ruzyňské plochy: Cobus 3000, tahač Douglas TBL 180, klecový vozík, trolejbus linky 59, osobní auta, dodávka, kola, maják, řidič.
// Příď +z, levý bok +x, y nahoru, metry. Barvy jsou v sRGB, plocha má druh povrchu (s) a případně světlo (l).
import * as T from '/home/claude/prg/node_modules/three/build/three.module.js'
import {toCreasedNormals,mergeVertices} from '/home/claude/prg/node_modules/three/examples/jsm/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from '/home/claude/prg/node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js'
const V=(x,y,z)=>new T.Vector3(x,y,z),A=2048,NX=512,NY=1024,PI=Math.PI
const h=n=>[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]
// povrch: 0 lak, 1 sklo, 2 matný (guma, plast), 3 kov, 4 lak s barvou podle vozu; světlo: 1 přední, 2 zadní, 3 oranžový maják, 4 modrý maják, 5 levý a 6 pravý směrový, 7 svítí za tmy, 8 obrysové, 9 svítící nápis
export const M={bila:{c:h(0xeef0ef),s:0},seda:{c:h(0xd3d5d1),s:0},cervena:{c:h(0xc9181c),s:0},cervena2:{c:h(0xb3161a),s:0},cerna:{c:h(0x141517),s:0},tint:{c:[1,1,1],s:4},sklo:{c:h(0x10161a),s:1},okno:{c:h(0x10161a),s:1,l:7},sklo2:{c:h(0x1d2a2e),s:1},guma:{c:h(0x1a1b1d),s:2},plast:{c:h(0x232528),s:2},pod:{c:h(0x0e0f10),s:2},kov:{c:h(0xb4b9bc),s:3},zinek:{c:h(0x9aa1a4),s:3},tmkov:{c:h(0x55595c),s:3},rafek:{c:h(0xa9adaf),s:3},zluta:{c:h(0xf0b41c),s:0},modra:{c:h(0x1c4aa0),s:0},svetlo:{c:h(0xe9ecee),s:1,l:1},zadni:{c:h(0xa01512),s:1,l:2},majak:{c:h(0xf08a12),s:1,l:3},modrak:{c:h(0x1a50d8),s:1,l:4},smerL:{c:h(0xe98a18),s:1,l:5},smerP:{c:h(0xe98a18),s:1,l:6},obrys:{c:h(0xe98a18),s:1,l:8},vnitrek:{c:h(0x5b6062),s:2,l:7},kuze:{c:h(0xb98a6c),s:2},vesta:{c:h(0xd7e21e),s:2},vlasy:{c:h(0x2c2420),s:2},drevo:{c:h(0x8a5a36),s:2}}
const B1=new T.BoxGeometry(1,1,1),m4=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(0,0,0,'YXZ')
export class K{
 constructor(){this.d=[]}
 // geometrie + materiál; uv = [x,y,w,h] v dlaždici nápisů převede uv 0..1
 add(g,m,mat4,uv,ostr=38){g=(g.index?g.toNonIndexed():g.clone());for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='uv'&&k!=='normal')g.deleteAttribute(k);if(mat4)g.applyMatrix4(mat4);if(ostr!==null)g=toCreasedNormals(g,ostr*PI/180);const n=g.attributes.position.count,U=new Float32Array(n*2).fill(-1),C=new Float32Array(n*3),S=new Float32Array(n*2);if(uv){const u=g.attributes.uv;for(let i=0;i<n;i++){U[i*2]=(NX+uv[0]+.6+u.getX(i)*(uv[2]-1.2))/A;U[i*2+1]=(NY+uv[1]+.6+(1-u.getY(i))*(uv[3]-1.2))/A}}for(let i=0;i<n;i++){C.set(uv?[1,1,1]:m.c,i*3);S[i*2]=m.s;S[i*2+1]=m.l||0}this.d.push([g.attributes.position.array,g.attributes.normal.array,U,C,S]);return this}
 at(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){return new T.Matrix4().compose(V(x,y,z),q.setFromEuler(e.set(rx,ry,rz)).clone(),V(sx,sy,sz))}
 box(m,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0){return this.add(B1,m,this.at(x,y,z,rx,ry,rz,sx,sy,sz))}
 rb(m,x,y,z,sx,sy,sz,r=.06,rx=0,ry=0,rz=0,n=0){n=n||(Math.max(sx,sy,sz)>1.2&&r>.035?2:1);return this.add(new RoundedBoxGeometry(sx,sy,sz,n,Math.min(r,sx/2.01,sy/2.01,sz/2.01)),m,this.at(x,y,z,rx,ry,rz),null,null)}
 cyl(m,x,y,z,r0,r1,h,n=16,rx=0,ry=0,rz=0,open=false){return this.add(new T.CylinderGeometry(r1,r0,h,n,1,open),m,this.at(x,y,z,rx,ry,rz))}
 bar(m,a,b,t=.05,t2=t){a=V(...a);b=V(...b);const d=b.clone().sub(a),L=d.length();return this.add(B1,m,new T.Matrix4().compose(a.add(b).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(V(0,0,1),d.divideScalar(L)),V(t,t2,L)))}
 trub(m,a,b,r=.022,n=6){a=V(...a);b=V(...b);const d=b.clone().sub(a),L=d.length();return this.add(new T.CylinderGeometry(r,r,L,n,1,true),m,new T.Matrix4().compose(a.add(b).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(V(0,1,0),d.divideScalar(L)),V(1,1,1)))}
 kriv(m,P,r=.03,n=6,k=16){return this.add(new T.TubeGeometry(new T.CatmullRomCurve3(P.map(p=>V(...p))),k,r,n,false),m,null,null,60)}
 // mnohoúhelník v rovině boku (pts [z,y]) na straně s=±1, x od osy
 bok(m,s,x,pts,uv){const S=new T.Shape(pts.map(p=>new T.Vector2(p[0],p[1]))),g=new T.ShapeGeometry(S,10);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setXYZ(i,s*x,p.getY(i),p.getX(i));if(s>0&&g.index){}const I=g.index.array;if(s>0)for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}
  // orientace ven
  const a=V().fromBufferAttribute(p,I[0]),b=V().fromBufferAttribute(p,I[1]),c=V().fromBufferAttribute(p,I[2]);if(b.sub(a).cross(c.sub(a)).x*s<0)for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}return this.add(g,m)}
 elipsa(m,s,x,z,y,a,b,r){const P=[];for(let i=0;i<20;i++){const t=i/20*2*PI,u=Math.cos(t)*a,v=Math.sin(t)*b;P.push([z+u*Math.cos(r)-v*Math.sin(r),y+u*Math.sin(r)+v*Math.cos(r)])}return this.bok(m,s,x,P)}
 // nápis: střed, šířka a výška, otočení kolem y (0 = čitelný zepředu, PI/2 z levého boku)
 nap(uv,x,y,z,w,hh,ry=0,rx=0,m=M.bila,l=0){return this.add(new T.PlaneGeometry(1,1),{...m,s:0,l},this.at(x,y,z,rx,ry,0,w,hh,1),uv)}
 // tažení přes řezy: [z, půlobrys shora dolů]
 loft(m,S,ostr=50){if(S[0][0]>S[S.length-1][0])S=[...S].reverse();const n=S[0][1].length*2-1,P=[],I=[],full=([z,p])=>[...p.map(([x,y])=>[x,y,z]),...p.slice(0,-1).reverse().map(([x,y])=>[-x,y,z])];for(const s of S)for(const v of full(s))P.push(...v)
  for(let i=0;i<S.length-1;i++)for(let j=0;j<n-1;j++){const a=i*n+j,b=a+1,c=a+n,d=c+1;I.push(a,c,b,b,c,d)}for(const [i,f] of [[0,0],[S.length-1,1]]){const [z,p]=S[i],k=P.length/3,o=full([z,p]);P.push(0,(p[0][1]+p[p.length-1][1])/2,z);for(const v of o)P.push(...v);for(let j=0;j<n-1;j++)f?I.push(k,k+2+j,k+1+j):I.push(k,k+1+j,k+2+j)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);return this.add(g,m,null,null,ostr)}
 /* Karoserie jako obal: půdorys (zaoblený obdélník) se mění s výškou, každé políčko si řekne o materiál.
    ys: výšky; tvar(y) -> {w půlšířka, zf, zr, rf, rr, bf vyklenutí čela, br}; Z: dělení boků; F: dělení čela; mat({y,x,z,kde}) */
 obal(ys,tvar,Z,F,mat,{nr=5,vrch=null,dno=null,ostr=34}={}){
  const smy=y=>{const t=tvar(y),{w,zf,zr,rf=.2,rr=.12,bf=0,br=0}=t,P=[];const cz=(x,b,r)=>b*(1-(x/(w-r))**2)
   for(const z of Z)P.push([w,Math.max(zr+rr,Math.min(zf-rf,z)),'L']);for(let i=1;i<nr;i++){const a=i/nr*PI/2;P.push([w-rf+rf*Math.cos(a),zf-rf+rf*Math.sin(a),'FL'])}
   for(const f of F){const x=f*(w-rf);P.push([x,zf+cz(x,bf,rf),'F'])}for(let i=1;i<nr;i++){const a=PI/2+i/nr*PI/2;P.push([-(w-rf)+rf*Math.cos(a),zf-rf+rf*Math.sin(a),'FP'])}
   for(const z of [...Z].reverse())P.push([-w,Math.max(zr+rr,Math.min(zf-rf,z)),'P']);for(let i=1;i<nr;i++){const a=PI+i/nr*PI/2;P.push([-(w-rr)+rr*Math.cos(a),zr+rr+rr*Math.sin(a),'BP'])}
   for(const f of [...F].reverse()){const x=f*(w-rr);P.push([x,zr-cz(x,br,rr),'B'])}for(let i=1;i<nr;i++){const a=PI*1.5+i/nr*PI/2;P.push([w-rr+rr*Math.cos(a),zr+rr+rr*Math.sin(a),'BL'])}return P}
  const R=ys.map(smy),n=R[0].length,by=new Map(),pos=[];const put=(m,...v)=>{if(!by.has(m))by.set(m,[]);by.get(m).push(...v)}
  // normály se počítají přes celý obal, aby přechod lak a sklo nezlomil odlesk
  const tris=[];for(let i=0;i<ys.length-1;i++)for(let j=0;j<n;j++){const k=(j+1)%n,a=[R[i][j][0],ys[i],R[i][j][1]],b=[R[i][k][0],ys[i],R[i][k][1]],c=[R[i+1][j][0],ys[i+1],R[i+1][j][1]],d=[R[i+1][k][0],ys[i+1],R[i+1][k][1]],kd=R[i][j][2]===R[i][k][2]?R[i][j][2]:(R[i][j][2].length>1?R[i][j][2]:R[i][k][2]);const m=mat({y:(ys[i]+ys[i+1])/2,x:(a[0]+b[0]+c[0]+d[0])/4,z:(a[2]+b[2]+c[2]+d[2])/4,kde:kd});if(!m)continue;for(const t of [[a,c,b],[b,c,d]]){const u=V(...t[1]).sub(V(...t[0])).cross(V(...t[2]).sub(V(...t[0])));if(u.length()>1e-8)tris.push([m,...t])}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(tris.flatMap(t=>[...t[1],...t[2],...t[3]]),3));const g2=toCreasedNormals(g,ostr*PI/180),P=g2.attributes.position.array,N=g2.attributes.normal.array;tris.forEach(([m],i)=>{if(!by.has(m))by.set(m,[[],[]]);const o=by.get(m);o[0].push(...P.slice(i*9,i*9+9));o[1].push(...N.slice(i*9,i*9+9))})
  for(const [m,[p,nn]] of by){const c=p.length/3,U=new Float32Array(c*2).fill(-1),C=new Float32Array(c*3),S=new Float32Array(c*2);for(let i=0;i<c;i++){C.set(m.c,i*3);S[i*2]=m.s;S[i*2+1]=m.l||0}this.d.push([Float32Array.from(p),Float32Array.from(nn),U,C,S])}
  const vic=(i,m,up)=>{const pts=R[i].map(p=>new T.Vector2(p[0],p[1])).filter((p,k,a)=>!k||p.distanceTo(a[k-1])>1e-4),sh=new T.ShapeGeometry(new T.Shape(pts),1),p=sh.attributes.position;for(let k=0;k<p.count;k++)p.setXYZ(k,p.getX(k),ys[i],p.getY(k));const I=sh.index.array,a=V().fromBufferAttribute(p,I[0]),b=V().fromBufferAttribute(p,I[1]),c=V().fromBufferAttribute(p,I[2]);if((b.sub(a).cross(c.sub(a)).y>0)!==up)for(let k=0;k<I.length;k+=3){const t=I[k];I[k]=I[k+1];I[k+1]=t}this.add(sh,m)}
  if(vrch)vic(ys.length-1,vrch,true);if(dno)vic(0,dno,false);return this}
 out(){const n=this.d.reduce((s,d)=>s+d[0].length/3,0),R=[3,3,2,3,2].map(w=>new Float32Array(n*w));let o=0;for(const d of this.d){d.forEach((a,i)=>R[i].set(a,o*[3,3,2,3,2][i]));o+=d[0].length/3}return R}
}
const otoc=(k,p,n=26)=>{} 
// ---- společné díly
export function kolo(r,w,rim=.56,{hl=0,sroub=8,disk=M.rafek}={}){ // osa kola je x, vnější strana +x
 const k=new K(),L=(P,m,n=22,os=32)=>k.add(new T.LatheGeometry(P.map(p=>new T.Vector2(p[0],p[1])),n),m,k.at(0,0,0,0,0,-PI/2),null,os),a=w/2,R=r*rim
 L([[R,-a*.86],[r*.80,-a],[r*.94,-a*.94],[r,-a*.70],[r,a*.70],[r*.94,a*.94],[r*.80,a],[R,a*.86]],M.guma)
 L([[R,a*.86],[R*.95,a*.80],[R*.90,a*.42+hl],[R*.52,a*.52+hl],[R*.48,a*.80+hl],[R*.20,a*.86+hl],[0,a*.86+hl]],disk,22)
 L([[0,-a*.4],[R*.9,-a*.4],[R,-a*.86]],M.pod,16)
 for(let i=0;i<sroub;i++){const t=i/sroub*2*PI;k.cyl(M.tmkov,a*.66+hl,Math.cos(t)*R*.70,Math.sin(t)*R*.70,R*.075,R*.075,.03,6,0,0,PI/2)}
 // dezén: mělké drážky po obvodu
 for(let i=0;i<20;i++){const t=i/20*2*PI;k.box(M.pod,0,Math.cos(t)*r*.997,Math.sin(t)*r*.997,w*.72,.012,.018,t)}
 return k}
export function autokolo(r,w,n=5){const k=new K(),L=(P,m,s=26)=>k.add(new T.LatheGeometry(P.map(p=>new T.Vector2(p[0],p[1])),s),m,k.at(0,0,0,0,0,-PI/2)),a=w/2,R=r*.68
 L([[R,-a],[r*.93,-a],[r,-a*.7],[r,a*.7],[r*.93,a],[R,a]],M.guma);L([[R,a],[R*.95,a*.9],[R*.93,a*.3],[0,a*.2]],M.tmkov,20);L([[R*1.01,a*1.01],[R*.93,a*1.03],[R*.92,a*.6]],M.rafek,24);L([[R*.24,a*.5],[R*.2,a*.98],[0,a]],M.rafek,12)
 for(let i=0;i<n;i++){const t=i/n*2*PI;for(const s of [-.16,.16])k.bar(M.rafek,[a*.86,Math.cos(t+s*.4)*R*.16,Math.sin(t+s*.4)*R*.16],[a*.92,Math.cos(t+s)*R*.95,Math.sin(t+s)*R*.95],.045,.085)}return k}
export function majak(k,x,y,z,m=M.majak,r=.07,hh=.13){k.cyl(M.plast,x,y+.015,z,r*1.15,r*1.1,.03,12);k.cyl(m,x,y+.03+hh/2,z,r,r*.86,hh,12);return k}
// místa řidičů: postavu samotnou dosazuje lide.js, ve voze je jen volant
export const RIDICI=new Map();export function ridic(k,x,y,z){RIDICI.set(k,[x,y,z]);k.add(new T.TorusGeometry(.19,.018,6,20),M.plast,k.at(x,y+.29,z+.46,-1.0,0,0));return k}
const range=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n)
const uniq=a=>[...new Set(a.map(v=>+v.toFixed(4)))].sort((x,y)=>x-y)
// podběh: černý oblouk na boku
const podbeh=(k,s,x,z,r,yc,y0,lem=null)=>{const P=[];const n=16;for(let i=0;i<=n;i++){const t=PI*i/n;P.push([z+Math.cos(t)*r,yc+Math.sin(t)*r])}P.push([z-r,y0],[z+r,y0]);k.bok(M.pod,s,x,P);if(lem){for(let i=0;i<n;i++){const a=PI*i/n,b=PI*(i+1)/n;k.bar(lem,[s*(x+.012),yc+Math.sin(a)*r,z+Math.cos(a)*r],[s*(x+.012),yc+Math.sin(b)*r,z+Math.cos(b)*r],.03,.05)}}}
// ================= COBUS 3000 =================
export function cobus(){
 const k=new K(),w=1.5,D=[[2.04,.59],[-1.43,-2.68],[-4.92,-5.96]],ys=[.30,.42,.80,1.11,1.60,2.10,2.68,2.86,2.955,3.01,3.03]
 const zf=y=>y<1.0?6.86-(1-Math.min(1,(y-.3)/.35))**2*.1:y<2.62?6.86-(y-1.0)*.23:6.49-(y-2.62)*.75
 const t=y=>{const o=y>2.86?[0,.03,.12,.32][[2.86,2.955,3.01,3.03].indexOf(y)]||0:y<.42?.02:0;return{w:w-o,zf:zf(y)-o*.6,zr:-6.92+(y>1.1?(y-1.1)*.04:0)+o*.6,rf:.34,rr:.16,bf:.17,br:.05}}
 const Zs=uniq([6.5,5.05,...D.flat(),3.62,...range(-6.7,6.4,14)])
 k.obal(ys,t,Zs,range(1,-1,10),({y,x,z,kde})=>{const F=kde[0]==='F',B=kde[0]==='B',bok=kde==='L'||kde==='P';if(F)return y>2.68?M.cerna:y>1.11?M.sklo:M.bila;if(B)return y>1.3&&y<2.6&&Math.abs(x)<1.25?M.sklo:y>1.11&&y<2.68&&!(kde==='B')?M.cerna:M.bila
  const dv=D.some(([a,b])=>z<a&&z>b);if(kde==='L'&&z>5.05&&z<6.6)return y>2.68?M.bila:y>.80?M.cerna:M.bila;if(dv&&y>.42&&y<2.68)return y<.80?M.bila:M.okno;return y>1.11&&y<2.68?M.okno:M.bila},{vrch:M.bila,dno:M.pod})
 for(const s of [-1,1]){const x=w+.004
  for(const [a,b] of D){const c=(a+b)/2;for(const z of [a,c,b])k.box(z===c?M.plast:M.tmkov,s*(x+.006),1.52,z,.022,2.3,z===c?.03:.045);k.box(M.tmkov,s*(x+.006),2.69,c,.022,.05,a-b+.04);k.box(M.zluta,s*(x+.008),.40,c,.012,.03,a-b)}
  for(const z of [4.99,3.05,-.45,-3.75,-6.4].filter(z=>s>0||z<4.9))k.box(M.cerna,s*(x+.003),1.9,z,.012,1.56,.05);k.box(M.plast,s*(x+.002),1.105,.0,.012,.02,13.0)
  k.box(M.plast,s*(x+.003),.70,.9,.01,.012,5.2);for(const z of [3.0,-.9,-3.3,-6.2])k.box(M.obrys,s*(x+.012),.86,z,.02,.05,.1)
  podbeh(k,s,x+.002,3.95,.60,.50,.29,M.plast);podbeh(k,s,x+.002,-3.15,.58,.50,.29,M.plast)
  // červené a modré tvary na zádi
  k.elipsa(M.cervena2,s,x+.010,-4.35,.98,.20,.50,s*-.0+ .45);k.elipsa(M.cervena2,s,x+.034,-5.42,1.02,.19,.50,.42);k.elipsa(M.modra,s,x+.012,-6.42,1.05,.24,.62,.08);k.elipsa(M.modra,s,x+.034,-5.28,2.12,.17,.24,.4);k.elipsa(M.modra,s,x+.034,-5.72,2.02,.15,.38,.5);k.elipsa(M.modra,s,x+.012,-6.42,2.2,.20,.24,.2);k.elipsa(M.cervena2,s,x+.012,-5.2,2.80,.11,.085,.3);k.elipsa(M.modra,s,x+.012,-5.75,2.80,.11,.085,.3);k.elipsa(M.cervena2,s,x+.012,-6.3,2.80,.13,.08,0)
  k.nap([400,0,300,64],s*(x+.006),2.81,3.4,2.0,.33,s*PI/2);k.nap([0,0,400,64],s*(x+.016),1.55,-.42,1.45,.235,s*PI/2);k.nap([512,250,360,110],s*(x+.006),.80,-.40,1.35,.41,s*PI/2)
  // zrcátka: bílé rohy sklopené dopředu
  k.kriv(M.bila,[[s*1.12,2.80,6.36],[s*1.42,2.90,6.75],[s*1.78,2.84,7.02],[s*1.84,2.62,7.06]],.055,8,14);k.rb(M.bila,s*1.86,2.28,7.05,.24,.66,.22,.08);k.box(M.sklo2,s*1.86,2.28,6.935,.18,.56,.01)
  // světla v rozích čela
  k.rb(M.seda,s*1.30,1.00,6.66,.26,.70,.20,.08,0,s*.55);k.cyl(M.svetlo,s*1.33,1.16,6.775,.085,.085,.03,16,PI/2,0,s*-.0);k.cyl(M.svetlo,s*1.33,.93,6.785,.085,.085,.03,16,PI/2);k.cyl(s>0?M.smerL:M.smerP,s*1.335,.74,6.785,.055,.055,.03,14,PI/2);k.cyl(M.svetlo,s*1.18,.50,6.86,.055,.055,.03,12,PI/2)
  k.rb(M.plast,s*1.30,.95,-6.90,.2,.78,.10,.04);for(const [y,m] of [[1.16,M.zadni],[.98,M.zadni],[.80,s>0?M.smerL:M.smerP]])k.cyl(m,s*1.30,y,-6.955,.07,.07,.02,14,PI/2)}
 k.nap([700,0,300,64],0,2.80,6.545,1.75,.30,0,-.62);k.nap([400,0,300,64],0,1.04,7.02,.85,.16,0,-.2);k.rb(M.seda,0,.62,7.0,1.9,.035,.05,.015);k.rb(M.seda,0,.70,7.0,2.0,.03,.05,.012);k.rb(M.plast,0,.35,6.92,2.2,.09,.14,.04)
 for(const s of [-1,1]){k.bar(M.plast,[s*.95,1.13,7.0],[s*.12,1.42,6.98],.025,.02)}k.box(M.bila,.92,1.22,6.985,.36,.20,.01,-.2);k.nap([900,128,112,26],0,.52,7.045,.52,.115)
 k.rb(M.bila,0,3.12,4.3,1.7,.20,1.35,.09);k.rb(M.bila,0,3.10,-2.4,1.9,.16,2.6,.07);k.box(M.plast,0,3.185,-2.4,1.3,.02,2.0)
 ridic(k,.75,1.12,5.55);k.box(M.plast,0,1.02,6.2,2.5,.18,.55)
 return{k,kola:[[1.27,3.95,.50,.30,1],[1.27,-3.15,.50,.30,0]],kolo:kolo(.50,.30,.60),L:13.9,W:3,H:3.2,zp:3.95,zz:-3.15,lampy:[[1.33,1.05,6.85],[-1.33,1.05,6.85]]}}
// ================= DOUGLAS TBL 180 (tahač bez oje) =================
export function tbl(){
 const k=new K(),W=1.42
 // kabina přes celou šířku přídě
 const ys=[.34,.40,.66,.98,1.02,1.30,1.60,1.86,1.93,1.965],t=y=>({w:W-(y>1?(y-1)*.05:0)-(y>1.9?.04:0),zf:3.78-(y>1?(y-1)*.10:0)-(y>1.9?.05:0),zr:2.10,rf:.10,rr:.05})
 k.obal(ys,t,uniq([2.2,2.32,3.5,3.6,3.68]),range(1,-1,8),({y,x,z,kde})=>{const s=kde[0]==='F';if(y<1.0)return M.bila;if(y>1.86)return M.bila;if(kde==='F')return M.sklo;if(kde==='L'||kde==='P')return z>2.30&&z<3.62?M.sklo:M.cerna;return kde==='B'?(Math.abs(x)<1.1&&y>1.1?M.sklo:M.cerna):M.cerna},{vrch:M.bila,dno:M.pod,nr:3})
 k.rb(M.bila,0,1.99,2.95,2.86,.07,1.80,.03);for(const s of [-1,1]){k.box(M.cerna,s*(W-.03),1.42,3.55,.06,.86,.07);k.box(M.cerna,s*(W-.03),1.42,2.28,.06,.86,.09);k.box(M.plast,s*(W+.012),1.05,2.95,.02,.035,1.36)
  k.box(M.plast,s*(W+.006),.70,2.32,.012,.60,.02);k.box(M.plast,s*(W+.006),.70,3.52,.012,.60,.02);k.rb(M.plast,s*(W+.03),.88,3.38,.03,.05,.16,.012)
  k.rb(M.plast,s*(W+.22),1.45,3.72,.12,.34,.20,.04);k.trub(M.plast,[s*W,1.78,3.6],[s*(W+.22),1.68,3.72],.018);k.trub(M.plast,[s*W,1.2,3.6],[s*(W+.22),1.28,3.72],.018)
  // světla za mříží v rozích
  k.rb(M.plast,s*1.12,.56,3.79,.44,.30,.06,.02);k.cyl(M.svetlo,s*1.22,.56,3.825,.085,.085,.03,14,PI/2);k.cyl(M.svetlo,s*1.02,.56,3.825,.085,.085,.03,14,PI/2);for(let i=0;i<5;i++)k.box(M.bila,s*1.12,.45+i*.055,3.85,.42,.012,.012)
  k.rb(s>0?M.smerL:M.smerP,s*1.12,.77,3.80,.22,.05,.04,.012)}
 k.nap([0,240,500,40],0,.405,3.787,1.70,.10);k.nap([0,64,260,48],-.0,.86,3.787,.98,.17);k.nap([260,64,120,48],1.02,.90,3.789,.36,.14);k.box(M.plast,0,.63,3.80,1.3,.02,.02);k.rb(M.plast,0,.30,3.70,.30,.18,.24,.04)
 for(const s of [-.42,.42]){k.bar(M.plast,[s+.3,1.04,3.79],[s-.25,1.36,3.77],.02,.015)}
 k.box(M.plast,0,.98,3.35,2.5,.10,.45);ridic(k,.62,.62,2.72);k.rb(M.plast,.62,.85,2.42,.5,.75,.14,.05);k.rb(M.plast,-.62,.85,2.42,.5,.75,.14,.05)
 // majáky podle fotky: vpředu dva, uprostřed komín
 majak(k,.72,2.02,3.1,M.majak,.075,.14);majak(k,-.55,2.02,3.0,{c:h(0xb01a14),s:1,l:3},.055,.10);k.cyl(M.bila,.18,2.16,2.5,.06,.045,.3,12)
 // plošina motoru, blatníky a ramena kolem předního podvozku letadla
 k.rb(M.bila,0,.60,1.15,2.86,.52,1.95,.05);k.rb(M.bila,.35,.96,1.0,1.5,.30,1.55,.05);k.rb(M.bila,-.85,.90,1.3,.75,.18,1.0,.04);k.box(M.plast,.35,1.115,1.0,1.1,.012,1.1);for(let i=0;i<7;i++)k.box(M.tmkov,.35,1.125,.55+i*.15,1.05,.012,.03);k.nap([0,330,128,128],1.107,.98,1.0,.9,.22,PI/2);k.nap([0,330,128,128],0,.96,.213,1.2,.24,PI)
 for(const s of [-1,1]){k.nap([0,240,500,40],s*1.434,.41,1.62,2.7,.11,s*PI/2);k.box(M.plast,s*1.436,.60,.9,.01,.40,.02);k.box(M.plast,s*1.436,.60,1.6,.01,.40,.02);k.rb(M.zinek,s*1.30,.90,2.0,.26,.03,.14,.01)
  // blatník velkého kola: černý oblouk
  const N=12;for(let i=0;i<N;i++){const a=PI*(.02+.96*i/N),b=PI*(.02+.96*(i+1)/N),r=.66;k.bar(M.cerna,[s*1.17,.55+Math.sin(a)*r,-.28+Math.cos(a)*r],[s*1.17,.55+Math.sin(b)*r,-.28+Math.cos(b)*r],.54,.035)}
  k.box(M.pod,s*.86,.62,-.28,.06,.8,1.2)
  // rameno
  k.rb(M.bila,s*1.08,.50,-2.05,.62,.34,3.15,.05);k.rb(M.bila,s*1.08,.70,-1.30,.56,.14,1.45,.04);k.box(M.plast,s*1.08,.677,-2.5,.44,.012,1.0);k.box(M.cerna,s*1.395,.50,-1.2,.01,.16,.9);k.nap([0,64,260,48],s*1.398,.52,-2.35,.62,.11,s*PI/2)
  k.rb(M.bila,s*1.08,.52,-3.62,.62,.38,.32,.05);k.nap([0,240,500,40],s*1.08,.42,-3.784,.56,.12,PI);k.rb(M.zadni,s*1.18,.60,-3.785,.16,.07,.03,.012);k.rb(s>0?M.smerL:M.smerP,s*.98,.60,-3.785,.14,.07,.03,.012);k.box(M.plast,s*1.40,.50,-3.0,.012,.02,.02)
  k.rb(M.tmkov,s*.62,.40,-1.55,.24,.20,1.05,.04)}
 // kolébka, ve které stojí příďová kola letadla
 k.rb(M.tmkov,0,.26,-1.55,1.25,.10,1.10,.03);k.rb(M.tmkov,0,.52,-.86,1.25,.62,.14,.03,.35);k.rb(M.zluta,0,.42,-2.16,1.15,.34,.10,.03,-.35);for(const s of [-1,1])k.cyl(M.kov,s*.45,.45,-1.98,.045,.045,.9,10,PI/2)
 return{k,kola:[[1.17,-.28,.55,.44,1],[1.12,-2.95,.36,.30,0]],kolo:kolo(.55,.44,.54,{disk:M.bila}),kolo2:kolo(.36,.30,.54,{disk:M.bila}),L:7.6,W:2.86,H:2.05,zp:-.28,zz:-2.95,cep:-1.55,lampy:[[1.12,.56,3.85],[-1.12,.56,3.85]]}}
// ================= klecový vozík na zavazadla (pozinkovaná klec, čtyři kola) =================
export function klec(){
 const k=new K(),L=1.42,W=.76,y0=.50,y1=2.02,Zn=M.zinek
 k.box(Zn,0,y0-.05,0,W*2,.05,L*2);for(const s of [-1,1]){k.rb(Zn,s*W,y0-.06,0,.05,.13,L*2+.04,.012);k.rb(Zn,0,y0-.06,s*L,W*2,.13,.05,.012)}
 for(const s of [-1,1]){for(const z of [-L,-L/2,0,L/2,L])k.box(Zn,s*W,(y0+y1)/2,z,.045,y1-y0,.045);for(const y of [.80,1.10,1.40,1.70,y1])k.trub(Zn,[s*W,y,-L],[s*W,y,L],y===y1?.024:.014,5);for(let i=1;i<14;i++)if(i%3.5)k.trub(Zn,[s*W,y0,-L+i*L/7],[s*W,1.40,-L+i*L/7],.010,4)}
 for(const z of [-L,L]){for(const y of [.80,1.10,1.40,1.70,y1])k.trub(Zn,[-W,y,z],[W,y,z],y===y1?.024:.014,5);for(let i=1;i<7;i++)k.trub(Zn,[-W+i*W*2/7,y0,z],[-W+i*W*2/7,y1,z],.012,4)}
 k.box(Zn,0,1.25,0,W*2,.03,L*2-.04);k.rb(M.bila,W+.03,1.55,L*.72,.01,.22,.42,.004);for(const s of [-1,1]){k.box(M.zadni,s*.62,.44,-L-.035,.12,.07,.012);k.box({...M.bila,s:1},s*.62,.44,L+.035,.1,.06,.012)}
 for(const z of [-.95,.95])k.box(M.tmkov,0,.30,z,1.2,.07,.07);k.rb(M.tmkov,0,.34,-L-.12,.08,.06,.24,.02)
 const o=new K();o.trub(Zn,[-.28,.32,0],[0,.32,.72],.025);o.trub(Zn,[.28,.32,0],[0,.32,.72],.025);o.trub(Zn,[0,.32,.70],[0,.32,1.02],.03);o.add(new T.TorusGeometry(.06,.018,6,14),Zn,o.at(0,.32,1.07,PI/2))
 return{k,oje:o,kola:[[.60,.95,.21,.14,1],[.60,-.95,.21,.14,0]],kolo:kolo(.21,.14,.55,{sroub:5}),L:2.9,W:1.6,H:2.05,zp:.95,zz:-.95,hak:-L-.22,ojL:1.07}}
// zavazadla do klece: tvrdé kufry i tašky, srovnané na dvou patrech
export function kufry(){let sd=7;const r=()=>(sd=sd*16807%2147483647)/2147483647,B=[0x1b1d21,0x1d2836,0x4a1a1e,0x2f3235,0x24332b,0x6c7073,0x43362c,0x14181e,0x283a4c,0x17191c,0x50545a],a=new K(),jeden=new K()
 for(const y0 of [.50,1.27]){for(const x of [-.36,.36]){let z=-1.30;while(z<1.20){const d=.24+r()*.10,hh=.46+r()*.22;if(z+d>1.34)break;const c={c:h(B[Math.floor(r()*B.length)]),s:r()<.45?0:2};a.rb(c,x+(r()-.5)*.04,y0+hh/2+.01,z+d/2,.62+r()*.06,hh,d-.02,.05,0,(r()-.5)*.08);a.rb(M.plast,x,y0+hh+.02,z+d/2,.2,.035,.03,.01);z+=d}}}
 jeden.rb({c:h(0x24344d),s:0},0,.13,0,.44,.25,.68,.055);jeden.rb(M.plast,0,.13,.35,.16,.03,.04,.012);for(const s of [-1,1])for(const x of [-1,1])jeden.cyl(M.pod,x*.17,.13+s*.09,-.35,.03,.03,.04,8,PI/2);return{vse:a,jeden}}
// ================= TROLEJBUS 24 m (linka 59) =================
export function trolejbus(){
 const W=1.275,yS=.92,yW=2.36,ys=[.30,.40,.62,yS,1.05,1.6,yW,2.62,2.86,2.93,2.965],o=y=>y>2.86?(y>2.95?.16:.045):0,cast=(z0,z1,celo,zad,dv,kol,cis)=>{
  const k=new K(),t=y=>({w:W-o(y),zf:z1-(celo?(y>1?(y-1)*.055:0)+(y<.4?.05:0):0)-o(y)*.5,zr:z0+(zad?(y>1.2?(y-1.2)*.05:0):0)+o(y)*.5,rf:celo?.20:.03,rr:zad?.16:.03,bf:celo?.07:0,br:zad?.03:0}),D=dv
  const cer=z=>cis==='a'?(z>1.55&&z<4.0?0:1)*0+(Math.abs(z-kol[0])<.98?1:0):cis==='b'?(Math.abs(z-kol[0])<.98?1:0):(z<z0+2.2?1:Math.abs(z-kol[0])<.98?1:0),strecha=z=>{const f=(z-z0)/(z1-z0);return cis==='a'?(f>.66&&f<.84||f<.13):cis==='b'?(f>.62&&f<.84):(f>.7&&f<.9||f<.12)}
  const Z=uniq([...D.flat(),...kol.flatMap(z=>[z-.98,z+.98]),...range(z0+.03,z1-(celo?.2:.03),Math.round((z1-z0)/.75)),z0+2.2])
  k.obal(ys,t,Z,range(1,-1,10),({y,x,z,kde})=>{if(kde[0]==='F'){if(!celo)return M.pod;return y>1.05?M.sklo:(x>.08&&x<.98?M.cervena:M.seda)}if(kde[0]==='B'){if(!zad)return M.pod;return y>1.6&&y<2.62?M.sklo:y>2.62?M.cerna:(x<-.2?M.seda:M.cervena)}
   const d=kde==='P'&&D.some(([a,b])=>z<a&&z>b);if(d&&y>.40&&y<2.62)return y<.62?M.cerna:M.okno;if(y>yS&&y<2.62)return y>yW?M.cerna:M.okno;if(y>=2.62)return strecha(z)?M.cervena:M.seda;return cer(z)?M.cervena:M.seda},{vrch:M.seda,dno:M.pod,nr:4})
  for(const s of [-1,1]){const x=W+.004;for(const z of kol)podbeh(k,s,x,z,.55,.50,.29,M.cervena);for(let z=z0+1.4;z<z1-.8;z+=1.45)if(!(s<0&&D.some(([a,b])=>z<a+.1&&z>b-.1)))k.box(M.cerna,s*(x),1.64,z,.012,1.42,.05);k.box(M.plast,s*x,yS,(z0+z1)/2,.012,.018,z1-z0-.3);for(let z=z0+.8;z<z1-.4;z+=2.6)k.box(M.obrys,s*(x+.006),.70,z,.016,.04,.09)}
  for(const [a,b] of D){const c=(a+b)/2;for(const z of [a,c,b])k.box(z===c?M.cerna:M.plast,-(W+.010),1.5,z,.022,2.2,.045);for(const q of [-1,1])k.trub(M.kov,[-(W+.03),1.0,c+q*.1],[-(W+.03),1.9,c+q*.1],.012,5)}
  return k}
 // tři články, dva měchy
 const a=cast(-4.55,4.95,true,false,[[3.95,2.75],[.75,-.65]],[2.05,-3.05],'a'),b=cast(-3.55,2.95,false,false,[[1.9,.5]],[-1.75],'b'),c=cast(-4.15,2.55,false,true,[[1.75,.35],[-2.35,-3.65]],[-.95],'c')
 // příď: panel linky, světla, stěrače, zrcátka
 a.nap([512,64,440,64],0,2.62,4.968,1.75,.255,0,-.06,M.bila,9);a.box(M.cerna,0,2.62,4.905,2.1,.34,.02,-.06);a.nap([390,64,110,48],.52,.86,5.026,.44,.19,0,0);for(const s of [-1,1]){a.rb(M.cerna,s*.98,.72,4.93,.40,.17,.10,.04,0,s*.30);a.cyl(M.svetlo,s*.90,.73,5.0,.06,.06,.03,14,PI/2,0,0);a.cyl(M.svetlo,s*1.04,.73,4.965,.055,.055,.03,14,PI/2);a.cyl(M.svetlo,s*.95,.50,4.985,.045,.045,.03,12,PI/2);a.box(s>0?M.smerL:M.smerP,s*1.155,.72,4.87,.06,.08,.05);a.rb(M.cerna,s*1.42,2.18,5.02,.20,.52,.16,.05);a.kriv(M.cerna,[[s*1.18,2.62,4.80],[s*1.36,2.62,4.98],[s*1.42,2.46,5.02]],.028,6,8);a.bar(M.plast,[s*.85,1.10,5.0],[s*.08,1.34,5.01],.022,.016)}
 a.nap([512,64,440,64],-(W+.022),2.48,4.4,.75,.12,-PI/2,0,M.bila,9);a.nap([900,128,112,26],-.12,.48,5.022,.5,.11);a.rb(M.plast,0,.33,4.93,2.1,.08,.12,.03);ridic(a,.68,.98,4.0);a.box(M.plast,.3,1.0,4.55,1.9,.16,.5)
 for(const [k,z0,z1] of [[a,-4.0,2.2],[b,-3.0,2.0],[c,-2.6,1.8]]){k.rb(M.seda,0,3.10,(z0+z1)/2,1.95,.32,z1-z0,.09);for(const s of [-1,1])for(let z=z0+.5;z<z1-.4;z+=1.1)k.box(M.plast,s*.985,3.10,z,.01,.16,.7)}
 c.nap([512,64,440,64],0,2.42,-4.118,.8,.17,PI,0,M.bila,9);for(const s of [-1,1]){c.rb(M.cerna,s*1.10,1.15,-4.13,.16,.62,.07,.03);c.box(M.zadni,s*1.10,1.30,-4.17,.12,.16,.02);c.box(s>0?M.smerL:M.smerP,s*1.10,1.10,-4.17,.12,.12,.02);c.box(M.zadni,s*1.10,.95,-4.17,.12,.10,.02);
  // sběrače leží sklopené na střeše: k letišti jezdí část trasy na baterii
  c.trub(M.plast,[s*.32,3.42,1.4],[s*.32,3.52,-4.6],.03,6);c.rb(M.plast,s*.32,3.52,-4.65,.09,.07,.18,.03)}c.rb(M.plast,0,3.36,1.35,1.1,.18,.6,.05)
 const mech=()=>{const k=new K();for(let i=0;i<9;i++){const z=-.44+i*.11;k.rb({c:h(i%2?0x24262a:0x3a3d42),s:2},0,1.68,z,i%2?2.40:2.50,i%2?2.5:2.6,.10,.05)}return k}
 return{a,b,c,mech:mech(),kolo:kolo(.48,.28,.60),kola:{a:[[1.10,2.05,1],[1.10,-3.05,0]],b:[[1.10,-1.75,0]],c:[[1.10,-.95,0]]},L:24.6,W:2.55,H:3.5}}
// ================= osobní auta: hladký obal po vodorovných řezech, bez značky =================
const po=(T,y)=>{for(let i=1;i<T.length;i++)if(y<=T[i][0]||i===T.length-1){const a=T[i-1],b=T[i],k=Math.max(0,Math.min(1,(y-a[0])/(b[0]-a[0])));return a.slice(1).map((v,j)=>v+(b[j+1]-v)*k)}}
export function auto(typ){const kom=typ==='kombi',k=new K(),P=M.tint,D=kom?-.42:0
 // výška: půlšířka, příď, záď, zaoblení vpředu, vzadu, vyklenutí
 const S=[[.20,.80,1.96,-1.98+D,.34,.28,.06],[.27,.885,2.07,-2.08+D,.42,.32,.08],[.42,.915,2.13,-2.13+D,.46,.34,.09],[.58,.925,2.13,-2.13+D,.48,.34,.10],[.68,.922,2.09,-2.12+D,.50,.34,.10],[.76,.912,1.98,-2.11+D,.52,.34,.11],[.82,.90,1.80,-2.10+D,.52,.33,.12],[.87,.886,1.52,-2.08+D,.46,.32,.12],[.905,.872,1.24,-2.06+D,.38,.30,.12],[.935,.855,1.08,-2.04+D,.30,.28,.12],
  [1.05,.815,.86,kom?-2.36:-1.95,.24,.26,.12],[1.20,.755,.57,kom?-2.27:-1.80,.22,.25,.11],[1.34,.695,.29,kom?-2.16:-1.62,.20,.24,.10],[1.405,.655,.13,kom?-2.08:-1.50,.20,.24,.10],[1.45,.59,-.06,kom?-1.98:-1.34,.22,.24,.09],[1.478,.47,-.30,kom?-1.80:-1.12,.24,.24,.07],[1.492,.28,-.55,kom?-1.50:-.90,.22,.22,.04]]
 const t=y=>{const[w,zf,zr,rf,rr,bf]=po(S,y);return{w,zf,zr,rf,rr,bf,br:bf*.7}},ys=S.map(q=>q[0]),zb=[.06,-.04],zc=kom?[-.94,-1.02]:[-.98,-1.06],zd=kom?[-1.66,-1.74]:[-9,-9]
 k.obal(ys,t,uniq([...zb,...zc,...(kom?zd:[]),...range(-1.9+D,1.6,13)]),range(1,-1,10),({y,x,z,kde})=>{if(y<.27)return M.plast;if(y>.935&&y<1.405){if(kde==='F')return M.sklo;if(kde==='B')return y>1.0?M.sklo:P;if(kde==='L'||kde==='P'){const s=q=>z<q[0]&&z>q[1];if(s(zb)||s(zc)||s(zd))return M.cerna;return M.sklo}return P}return P},{vrch:P,dno:M.pod,nr:6,ostr:46})
 const zz=kom?-1.42:-1.32,wx=y=>po(S,y)[0]
 for(const s of [-1,1]){for(const z of [1.3,zz]){const Pt=[],n=22;for(let i=0;i<=n;i++){const a=PI*(-.09+1.18*i/n);Pt.push([z+Math.cos(a)*.375,.335+Math.sin(a)*.375])}k.bok(M.pod,s,.927,Pt)}
  k.rb(M.plast,s*.905,.25,-.01,.05,.09,1.75,.02);for(const z of [.98,.01,-1.0]){for(const [y0,y1] of [[.36,.58],[.58,.76],[.76,.93]])k.bar(M.pod,[s*(wx(y0)-.0015),y0,z],[s*(wx(y1)-.0015),y1,z],.008,.012)}for(const z of [-.13,-1.10])k.rb(P,s*.912,.80,z,.035,.032,.18,.014)
  k.bar(M.plast,[s*(wx(.93)+.004),.93,.95],[s*(wx(.93)+.004),.93,zz-.42],.018,.02)
  k.rb(P,s*.99,1.0,.74,.20,.13,.12,.05);k.box(M.sklo2,s*.995,1.0,.677,.155,.095,.006);k.rb(M.plast,s*.89,.95,.78,.10,.03,.06,.012)
  k.rb(M.svetlo,s*.66,.69,1.945,.40,.095,.16,.04,.0,s*.50);k.rb(M.plast,s*.70,.40,2.005,.20,.10,.10,.03,0,s*.42);k.rb(s>0?M.smerL:M.smerP,s*.845,.70,1.70,.05,.07,.12,.02,0,s*.25)
  const zq=-2.055+D;k.rb(M.zadni,s*.70,.83,zq,.36,.13,.12,.04,0,-s*.28);k.rb(s>0?M.smerL:M.smerP,s*.545,.83,zq-.052,.09,.055,.05,.015,0,-s*.1);if(kom)k.kriv(M.kov,[[s*.55,1.44,.05],[s*.55,1.50,-.10],[s*.55,1.50,-1.60],[s*.55,1.44,-1.78]],.016,5,18)}
 const zg=2.222,zh=-2.195+D;k.rb(M.cerna,0,.60,2.215,.86,.10,.07,.03);k.rb(M.plast,0,.40,2.185,.92,.15,.07,.03);k.rb(M.plast,0,.33,zh+.035,1.1,.13,.07,.03);k.nap([900,128,112,26],0,.47,zg+.006,.50,.112);k.nap([900,128,112,26],0,.60,zh-.006,.50,.112,PI);for(const s of [-1,1])k.bar(M.plast,[s*.50,.945,1.12],[s*.02,.965,1.19],.02,.012);k.bar(M.plast,[.02,1.02,zh+.14],[-.32,1.10,zh+.17],.016,.012)
 return{k,kola:[[.815,1.3,.325,.21,1],[.815,zz,.325,.21,0]],kolo:autokolo(.325,.215,kom?6:5),L:kom?4.7:4.3,W:1.85,H:1.5,zp:1.3,zz,lampy:[[.66,.69,2.05],[-.66,.69,2.05]]}}
export function taxi(){const k=new K();k.rb(M.zluta,0,1.545,-.30,.62,.13,.17,.04);k.nap([900,160,120,40],0,1.55,-.212,.42,.10,0,0,M.bila,9);k.nap([900,160,120,40],0,1.55,-.388,.42,.10,PI,0,M.bila,9);return k}
// dodávka s vysokou střechou, bez značky
export function dodavka(){const k=new K(),W=.99,ys=[.30,.42,.70,1.0,1.08,1.40,1.75,2.05,2.30,2.42,2.47],t=y=>({w:W-(y>1.08?(y-1.08)*.045:0)-(y>2.35?.05:0)-(y>2.45?.12:0),zf:y<.75?2.70:y<1.08?2.70-(y-.75)*.75:2.45-(y-1.08)*.78-(y>2.05?(y-2.05)*.9:0),zr:-2.72+(y>1.2?(y-1.2)*.03:0)+(y>2.4?.05:0),rf:.24,rr:.08,bf:.10})
 k.obal(ys,t,uniq([2.0,1.62,.62,.52,-.72,-2.6,...range(-2.5,2.3,8)]),range(1,-1,8),({y,x,z,kde})=>{if(kde[0]==='F')return y>1.08&&y<2.05?M.sklo:y<.42?M.plast:M.tint;if(kde==='L'||kde==='P')return y<.42?M.plast:y>1.08&&y<1.75&&z>.62&&z<1.62?M.sklo:M.tint;return y>1.2&&y<2.0&&Math.abs(x)<.72&&kde==='B'?M.sklo:y<.42?M.plast:M.tint},{vrch:M.tint,dno:M.pod,nr:4})
 for(const s of [-1,1]){for(const z of [1.70,-1.60])podbeh(k,s,W+.004,z,.41,.36,.29);for(const [z,l] of [[.57,[.45,1.08,1.7,2.28]],[-.72,[.45,1.08,1.7,2.28]],[1.66,[.5,1.08]]])for(let i=1;i<l.length;i++){const x=y=>s*(t(y).w-.002);k.bar(M.pod,[x(l[i-1]),l[i-1],z],[x(l[i]),l[i],z],.010,.014)}k.rb(M.plast,s*(W+.005),.62,-.4,.03,.10,1.9,.012);k.rb(M.plast,s*(W+.14),1.42,1.60,.16,.30,.12,.04);k.rb(M.svetlo,s*.74,.86,2.56,.30,.24,.18,.05,0,s*.42);k.rb(M.zadni,s*.90,1.05,-2.72,.12,.46,.05,.02);k.rb(s>0?M.smerL:M.smerP,s*.90,.76,-2.72,.12,.10,.05,.02)}
 k.rb(M.plast,0,.70,2.77,1.1,.16,.06,.03);k.nap([900,128,112,26],0,.50,2.815,.50,.112);k.nap([900,128,112,26],0,.66,-2.735,.50,.112,PI);k.box(M.pod,0,1.3,-2.70,.014,1.9,.02);ridic(k,.45,.80,.95)
 return{k,kola:[[.86,1.70,.35,.23,1],[.86,-1.60,.35,.23,0]],kolo:autokolo(.35,.23,6),L:5.5,W:1.98,H:2.47,zp:1.7,zz:-1.6,lampy:[[.74,.86,2.7],[-.74,.86,2.7]]}}
export function hadice(){const k=new K(),H={c:h(0x1c1d1f),s:2};k.kriv(H,[[-1.25,1.5,.72],[-1.60,.9,.4],[-1.74,.06,-.7],[-1.72,.05,-5],[-1.80,.05,-10],[-1.62,.05,-14.5],[-.5,.05,-17.6],[.2,.06,-19.2],[.42,.7,-20.05],[.45,1.9,-20.3],[.45,2.95,-20.3]],.045,60,8);k.cyl(M.tmkov,.45,2.98,-20.3,.085,.07,.22,12);return k}
export function kuzel(){const k=new K();k.cyl({c:h(0xe2561a),s:2},0,.36,0,.17,.03,.66,14);k.cyl({c:h(0xf0f0ee),s:2},0,.46,0,.108,.066,.17,14,0,0,0,true);k.rb(M.pod,0,.025,0,.42,.05,.42,.02);return k}
export function klin(){const k=new K();for(const s of [-1,1])k.box(M.zluta,0,.09,s*.52,.42,.17,.12,0,0,0);k.trub(M.plast,[.15,.1,-.5],[.15,.1,.5],.012,5);return k}

// ================= CISTERNY S NÁVĚSEM =================
// Podle dvou fotek z ruzyňské plochy: f=0 bílá s červenou linkou a nápisem Czech Airlines Handling (nízká kabina Econic, návěs se dvěma nápravami),
// f=1 bílá s pruhem oblohy a tabulkou JET A-1 (vyšší kabina, návěs s jednou nápravou). Rozvory a délka 16 m jsou odečtené z fotek podle velikosti kol, skutečný výkres nemáme.
const linka={c:h(0xb51f2e),s:0},obloha={c:h(0x2b93c4),s:0}
export function cisTahac(f){
 const k=new K(),W=1.25,z0=3.85,ys=f?[.62,.70,1.10,1.42,1.62,2.05,2.48,2.62,2.86,2.95]:[.40,.48,.95,1.24,1.30,1.75,2.26,2.36,2.62,2.72],sk=f?[1.62,2.48]:[1.24,2.26],vr=ys.at(-1)
 const t=y=>({w:W-(y>vr-.08?.07:0),zf:z0-(y>sk[0]?(y-sk[0])*(f?.10:.05):0)-(y>vr-.05?.08:0),zr:1.98,rf:.16,rr:.04,bf:.06})
 k.obal(ys,t,uniq([2.0,2.18,2.95,3.05,3.55,3.65]),range(1,-1,8),({y,x,z,kde})=>{if(kde[0]==='F')return y>sk[0]&&y<sk[1]?M.sklo:f&&y<1.42&&kde==='F'?M.cerna:y<.5?M.plast:M.bila;if(kde==='L'||kde==='P')return y>(f?1.62:1.24)&&y<sk[1]&&z>(f?2.95:2.18)&&z<3.65?M.sklo:M.bila;return M.bila},{vrch:M.bila,dno:M.pod,nr:4})
 for(const s of[-1,1]){const d0=f?2.95:2.18,yd=f?1.15:1.14;for(const z of[d0-.05,3.70])k.bar(M.pod,[s*(W-.001),yd,z],[s*(W-.001),sk[1]+.05,z],.012,.014);k.rb(M.plast,s*(W+.012),sk[0]-.14,d0+.12,.03,.04,.20,.012);k.box(M.plast,s*(W-.06),f?.60:.44,3.45,.16,.05,.40);for(const x of[.12,.95])k.bar(M.plast,[s*x,sk[0]+.03,z0+.075],[s*(x-.30),sk[0]+.42,z0+.045],.02,.015)}
 k.rb(M.plast,0,sk[1]+.10,z0+.02,2.2,.13,.16,.03);k.rb(f?M.bila:M.plast,0,f?.84:.62,z0+.05,2.3,f?.30:.24,.10,.03);if(!f){k.rb(M.cerna,0,1.02,z0+.055,1.7,.16,.04,.015);k.box(M.plast,0,sk[0]-.02,z0+.06,2.2,.03,.03)}
 // podvozek, blatníky, nádrže
 for(const s of[-1,1]){k.box(M.pod,s*.42,.86,-.75,.12,.26,5.7);podbeh(k,s,W+.004,2.6,.60,.53,f?.62:.40);k.rb(M.plast,s*1.06,1.12,-2.6,.40,.06,1.25,.02);k.bar(M.plast,[s*1.06,1.10,-1.98],[s*1.06,.72,-1.82],.38,.05);k.rb(f?M.tmkov:M.plast,s*.98,.68,-.35,.46,.56,1.5,.06)
  k.rb(M.svetlo,s*.88,f?.84:.64,z0+.075,.32,.16,.08,.03);k.rb(s>0?M.smerL:M.smerP,s*1.13,f?.84:.64,z0+.02,.12,.15,.10,.03);k.rb(M.plast,s*(W+.17),sk[1]-.22,z0-.28,.16,.52,.12,.04);k.bar(M.plast,[s*W,sk[1]-.05,z0-.35],[s*(W+.16),sk[1]-.05,z0-.28],.03);k.rb(M.zadni,s*.95,.86,-3.62,.34,.13,.05,.02)}
 k.box(M.pod,0,.82,-3.45,2.1,.16,.10);k.cyl(M.plast,0,1.15,-2.25,.48,.48,.10,18);k.nap([900,128,112,26],0,f?.60:.46,z0+.085,.5,.112)
 // plošina za kabinou a skříň s čerpadlem a navijákem
 const mz=.72;k.rb(M.bila,0,1.66,mz,2.44,1.42,1.36,.06);k.box(M.tmkov,0,.93,1.0,2.4,.06,1.95);for(const s of[-1,1]){k.box(M.tmkov,s*1.224,1.62,mz,.012,1.24,1.20);for(let i=0;i<6;i++)k.box(M.zinek,s*1.232,1.12+i*.2,mz,.012,.15,1.16)
  for(const z of[1.45,1.93])k.trub(M.kov,[s*1.18,.96,z],[s*1.18,2.62,z],.02,5);for(const y of[1.75,2.2,2.62])k.trub(M.kov,[s*1.18,y,1.45],[s*1.18,y,1.93],.016,5);for(let i=0;i<3;i++)k.box(M.kov,s*1.22,.42+i*.26,1.68,.16,.03,.42)}
 if(f)for(const s of[-1,1])k.nap([0,466,120,44],s*1.242,1.82,mz,1.30,.62,s*PI/2);else{for(const s of[-1,1]){k.cyl(M.guma,s*1.16,1.62,mz,.50,.50,.16,20,0,0,PI/2);k.cyl(M.kov,s*1.18,1.62,mz,.16,.16,.20,12,0,0,PI/2);k.box(linka,s*(W+.006),1.10,2.86,.008,.07,1.5)}}
 majak(k,.7,vr,2.5);majak(k,-.7,vr,2.5);ridic(k,.62,f?1.20:.85,2.85)
 return{k,kola:[[1.10,2.6,.50,.30,1],[1.02,-2.6,.50,.42,0]],kolo:kolo(.50,.32,.62),L:7.5,W:2.5,H:vr+.16,zp:2.6,zz:-2.6,lampy:[[.9,.8,3.9],[-.9,.8,3.9]],hak:-2.25}}
export function cisNaves(f){
 const k=new K(),W=1.25,R=(yb,yt,w=W,q=1)=>{const P=[];if(f)return[[0,yt],[w*.50,yt],[w*.86,yt-.16*q],[w,yt-.42*q],[w,yb+.34*q],[w*.80,yb+.10*q],[w*.45,yb],[0,yb]];const cy=(yb+yt)/2,hh=(yt-yb)/2;for(let i=0;i<=12;i++){const a=PI*i/12,s=Math.max(0,Math.sin(a)),c=Math.cos(a);P.push([i%12?w*Math.pow(s,.62):0,cy+hh*Math.sign(c)*Math.pow(Math.abs(c),.72)])}return P}
 // vpředu je nádrž zvednutá nad točnicí, za ní klesne mezi nápravy
 k.loft(M.bila,[[5.25,R(1.72,2.72,W*.82,.7)],[5.12,R(1.56,2.92,W*.96)],[4.9,R(1.50,3.0)],[2.35,R(1.48,3.02)],[1.05,R(f?.98:.92,3.04)],[-4.85,R(f?1.06:1.22,3.04)],[-5.10,R(1.16,2.96,W*.95)],[-5.25,R(1.34,2.76,W*.80,.7)]],34)
 for(const s of[-1,1]){const osy=f?[-2.25]:[-1.60,-2.90];for(const z of osy){const n=10;for(let i=0;i<n;i++){const a=PI*(.06+.88*i/n),b=PI*(.06+.88*(i+1)/n);k.bar(f?M.bila:M.plast,[s*1.05,.50+Math.sin(a)*.62,z+Math.cos(a)*.62],[s*1.05,.50+Math.sin(b)*.62,z+Math.cos(b)*.62],.42,.035)}}
  k.box(M.pod,s*.42,.90,-2.3,.12,.22,4.2);k.box(M.zinek,s*.95,.62,1.55,.10,.86,.12);k.box(M.pod,s*.95,.17,1.55,.26,.05,.26);k.rb(M.tmkov,s*1.06,.72,.2,.32,.42,.9,.04)
  // zábradlí a lávka nahoře, obrysová světla
  k.trub(M.kov,[s*.58,3.36,4.5],[s*.58,3.36,-4.9],.02,5);for(let z=4.5;z>-5;z-=1.88)k.trub(M.kov,[s*.58,3.0,z],[s*.58,3.36,z],.018,5);for(const z of[4.2,1.4,-1.2,-4.2])k.box(M.obrys,s*(W-.01),1.45+(z>2?.35:0),z,.05,.05,.10)
  k.rb(M.zadni,s*.98,.94,-5.28,.34,.14,.05,.02);k.trub(M.kov,[s*.24,.62,-5.40],[s*.24,3.30,-5.34],.022,5)
  if(f){k.nap([0,466,508,44],s*(W+.010),2.08,-1.30,7.3,.62,s*PI/2);k.nap([920,368,100,36],s*(W+.012),2.46,3.9,.72,.26,s*PI/2);k.add(new T.PlaneGeometry(1,1),linka,k.at(s*(W+.012),2.28,3.0,0,s*PI/2,0,.30,.30,1).multiply(new T.Matrix4().makeRotationZ(PI/4)))}
  else{k.box(linka,s*(W+.002),1.78,-1.3,.016,.055,7.4);k.add(new T.PlaneGeometry(1,1),linka,k.at(s*(W+.008),2.26,.2,0,s*PI/2,0,.30,.30,1).multiply(new T.Matrix4().makeRotationZ(PI/4)));k.nap([0,112,380,110],s*(W+.008),2.28,-2.9,1.75,.50,s*PI/2)}}
 k.box(M.tmkov,0,3.05,-.2,.95,.03,9.3);for(const z of[3.6,1.2,-1.2,-3.6])k.cyl(M.zinek,0,3.10,z,.26,.26,.10,14);for(let i=0;i<9;i++)k.trub(M.kov,[-.24,.75+i*.3,-5.39],[.24,.75+i*.3,-5.39],.014,5);k.box(M.pod,0,.60,-5.2,2.3,.14,.10);k.box({c:h(0xe8861c),s:0},-.72,1.9,-5.262,.40,.30,.012);k.nap([900,128,112,26],.72,.78,-5.262,.50,.112,PI);k.cyl(M.pod,0,1.38,4.35,.09,.09,.30,10)
 return{k,kola:(f?[-2.25]:[-1.60,-2.90]).map(z=>[1.05,z,.50,.36,0]),kolo:kolo(.50,.36,.62,{hl:.02}),L:10.5,W:2.5,H:3.38,zp:4.35,zz:-2.25}}

// ================= SAFEAERO 220 (odmrazovač s jedním člověkem) =================
// Podle fotky vozu Czech Airlines Handling z roku 2016: nízký podvozek bez kabiny, řidič sedí v kabince na konci ramene. Za jízdy leží rameno vodorovně a kabinka je nad přední plošinou.
export function safeaero(){
 const k=new K(),W=1.25,cer={c:h(0xb8432c),s:0}
 k.rb(M.bila,0,1.02,-.55,2.5,.98,5.6,.07);k.rb(M.bila,0,1.60,1.35,2.1,.36,1.5,.06);for(let i=0;i<7;i++)k.box(M.tmkov,0,1.79,.78+i*.19,1.7,.012,.07);k.rb(M.bila,0,.52,3.05,2.4,.36,1.9,.05);k.box(M.pod,0,.48,-.2,1.7,.34,5.4)
 for(const s of[-1,1]){for(const z of[1.55,-1.95])podbeh(k,s,W+.004,z,.60,.52,.36);k.nap([0,240,500,40],s*(W-.045),.52,3.05,1.85,.15,s*PI/2);k.nap([0,112,380,110],s*(W+.008),1.20,-.35,1.55,.44,s*PI/2);k.box(M.plast,s*(W+.004),.80,-3.0,.01,.34,.5);k.rb(M.svetlo,s*.92,.56,4.0,.28,.16,.06,.03);k.rb(M.zadni,s*1.0,.95,-3.36,.16,.34,.05,.02);k.rb(s>0?M.smerL:M.smerP,s*1.14,.60,3.98,.10,.12,.06,.02)
  k.trub(M.kov,[s*1.1,1.5,-3.2],[s*1.1,2.3,-3.2],.02,5);k.trub(M.kov,[s*1.1,1.5,-1.9],[s*1.1,2.3,-1.9],.02,5);k.trub(M.kov,[s*1.1,2.3,-3.2],[s*1.1,2.3,-1.9],.02,5)}
 k.nap([0,240,500,40],0,.52,4.008,2.2,.17);k.nap([0,240,500,40],0,.62,-3.358,2.2,.17,PI)
 // otoč, rameno a hydraulika
 // rameno (r) a kabinka (q) jsou zvláštní díly: osa otoče je v bodě OT, konec ramene v bodě KR od ní
 const r=new K(),q=new K(),OT=[0,2.15,-2.45],KR=[0,.17,5.75],Y=y=>y-OT[1],Z=z=>z-OT[2];k.cyl(M.tmkov,0,1.62,-2.45,.62,.56,.26,20);r.rb(M.bila,0,Y(2.0),Z(-2.55),.9,.72,.9,.06);r.rb(M.bila,0,Y(2.32),Z(.05),.56,.62,5.5,.05);r.rb(M.seda,0,Y(2.32),Z(2.95),.42,.46,.7,.04);for(const s of[-1,1]){r.trub(M.kov,[s*.36,Y(1.9),Z(-2.1)],[s*.36,Y(2.06),Z(-.5)],.05,8);r.box(M.tmkov,s*.286,Y(2.32),Z(.05),.012,.05,5.2)}
 // ramínko s tryskou podél ramene
 r.trub(cer,[.46,Y(2.50),Z(-.9)],[.46,Y(2.52),Z(2.3)],.07,8);r.trub(cer,[.46,Y(2.72),Z(-.9)],[.46,Y(2.60),Z(1.7)],.045,6);r.cyl(M.tmkov,.46,Y(2.52),Z(2.42),.10,.07,.22,10,PI/2)
 // kabinka: skla dokola, bílý rám
 const cw=.62,cz=3.35-OT[2]-KR[2],yk=OT[1]+KR[1],y0=.86-yk,y1=2.86-yk,ys=[y0,y0+.08,1.30-yk,1.36-yk,2.55-yk,2.62-yk,y1];q.obal(ys,y=>({w:cw-(y>2.6-yk?.04:0),zf:cz+.68-(y>1.36-yk?(y-1.36+yk)*.10:0),zr:cz-.62,rf:.10,rr:.06}),[cz-.5,cz-.44,cz+.30,cz+.36],range(1,-1,4),({y,x,z,kde})=>y>1.36-yk&&y<2.55-yk&&(kde==='F'||(kde==='L'||kde==='P')&&z>cz-.44&&z<cz+.30||kde==='B'&&Math.abs(x)<.4)?M.sklo:y<1.30-yk&&y>y0+.08&&kde==='F'?M.sklo:M.bila,{vrch:M.bila,dno:M.pod,nr:3})
 majak(q,0,y1,cz);ridic(q,0,1.16-yk,cz-.05);RIDICI.set(k,[0,1.16,3.30]);q.cyl(M.tmkov,.40,y1+.02,cz+.66,.07,.05,.34,10,PI/2);r.rb(M.seda,0,KR[1],KR[2]-.25,.30,.30,.5,.03)
 return{k,vylo:r,kos:q,ot:OT,kola:[[1.095,1.55,.50,.34,1],[1.095,-1.95,.50,.34,0]],kolo:kolo(.50,.34,.60),L:7.45,W:2.5,H:3.02,zp:1.55,zz:-1.95,lampy:[[.9,.56,4.05],[-.9,.56,4.05]]}}

// ================= TRANSPORTER T5 =================
// Hlavní míry modelové řady: délka 4,89 m, šířka 1,904 m, výška 1,97 m, rozvor 3,0 m. Barva provozních vozů podle Dopravního řádu Letiště Praha (žlutá nebo oranžová).
export function t5(){
 const k=new K(),W=.952,Z=2.445,or={c:h(0xf39e18),s:0},ys=[.24,.34,.62,.80,.98,1.05,1.40,1.72,1.84,1.93,1.97]
 const t=y=>({w:W-(y>1.05?(y-1.05)*.11:0)-(y<.34?.03:0)-(y>1.88?.05:0)-(y>1.95?.14:0),zf:y<.7?Z:y<1.05?Z-.04-(y-.7)*.95:2.02-(y-1.05)*1.02-(y>1.8?(y-1.8)*1.4:0),zr:-Z+(y>1.0?(y-1.0)*.10:0)+(y>1.9?.06:0),rf:.26,rr:.12,bf:.13,br:.02})
 k.obal(ys,t,uniq([2.0,1.58,1.50,.62,.54,-.66,-.74,-2.18,-2.25,...range(-2.2,2.1,6)]),range(1,-1,8),({y,x,z,kde})=>{if(kde[0]==='F')return y>1.05&&y<1.84?M.sklo:y<.34?M.plast:or;if(kde==='L'||kde==='P')return y<.34?M.plast:y>1.05&&y<1.72&&(z>.62&&z<1.50||z>-.66&&z<.54||z>-2.18&&z<-.74)?M.sklo:or;return y>1.05&&y<1.72&&kde==='B'&&Math.abs(x)<.74?M.sklo:y<.34?M.plast:or},{vrch:or,dno:M.pod,nr:4})
 for(const s of[-1,1]){for(const z of[1.52,-1.48])podbeh(k,s,W+.004,z,.375,.345,.25);for(const[z,l]of[[.58,[.40,1.05,1.72,1.88]],[-.70,[.40,1.05,1.72,1.88]],[1.56,[.72,1.05]]])for(let i=1;i<l.length;i++){const x=y=>s*(t(y).w-.002);k.bar(M.pod,[x(l[i-1]),l[i-1],z],[x(l[i]),l[i],z],.010,.012)}
  k.box(M.pod,s*(W-.002),1.00,-1.25,.012,.02,1.7);for(const z of[1.0,-.42])k.rb(M.plast,s*(W+.008),.98,z,.03,.035,.16,.012);k.rb(or,s*(W+.13),1.12,1.56,.17,.20,.11,.045);k.box(M.sklo2,s*(W+.13),1.12,1.50,.14,.16,.008)
  k.rb(M.svetlo,s*.70,.78,2.375,.30,.15,.10,.04,-.20,s*.34);k.rb(s>0?M.smerL:M.smerP,s*.862,.78,2.295,.07,.13,.10,.025,-.1,s*.75);k.cyl(M.svetlo,s*.70,.42,2.47,.055,.055,.05,12,PI/2);k.rb(M.zadni,s*.875,1.18,-2.385,.09,.38,.075,.02,.1)}
 // černá maska a mřížka pod ní, značky
 k.rb(M.cerna,0,.78,2.475,.84,.12,.05,.02,-.2);k.rb(M.plast,0,.46,2.56,1.0,.17,.05,.03);k.nap([900,128,112,26],0,.60,2.588,.50,.112);k.nap([900,128,112,26],0,.72,-2.482,.50,.112,PI);k.box(M.pod,0,1.02,-2.455,1.5,.012,.02)
 for(const s of[-1,1])majak(k,s*.46,1.97,.45);k.box(M.plast,0,1.985,.45,1.15,.03,.14);ridic(k,.42,.72,.98)
 return{k,kola:[[.856,1.52,.335,.215,1],[.856,-1.48,.335,.215,0]],kolo:autokolo(.335,.215,7),L:4.95,W:1.904,H:2.12,zp:1.52,zz:-1.48,lampy:[[.72,.76,2.55],[-.72,.76,2.55]]}}
// nátěr cateringu: nápis na obou bocích skříně a červenobílá šachovnice, kterou ostatním barvám na ploše předepisuje Dopravní řád
export function nater(kx,kz0,kz1,y0,y1){const k=new K(),zs=(kz0+kz1)/2,L=kz1-kz0,H=y1-y0;for(const s of[-1,1]){k.nap([512,368,300,92],s*(kx+.008),y0+H*.50,zs-.1,L*.50,L*.50*92/300,s*PI/2);k.nap([820,368,88,88],s*(kx+.008),y1-H*.24,kz0+H*.24+.12,H*.34,H*.34,s*PI/2)}return k}
