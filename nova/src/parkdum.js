import * as T from 'three'
import {V,Kit,stinidlo,zblizka,MAT as M,G,skin,lit,mistnost,room,reseed,rnd} from './kit.js'
import {TM} from './terminal.js'
import {Plochy,PANELY,LAMELY,OKNA} from './plochy.js'
// Parkovací dům C (HOCHTIEF 2001) před Terminálem 1: šest nadzemních podlaží, dvě kruhové rampy, modré schodišťové věže, tyrkysové stínicí panely.
// Půdorys z OpenStreetMap, výšky z výškového modelu ČÚZK (horní parkovací plocha 16,8 m, věže 20,3 m), dělení z fotografií zhotovitele a panoramat Mapy.com.
// Solární střecha nad horním patrem je z ortofota; její výška 19,9 m je odhad z panoramatu, výškový model je starší než ona.
const D=[4.12,7.29,10.46,13.63,16.8],PV=19.9,Y=V(0,1,0),std=(c,r,m=0,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o})
const OBR=[[399.9,-365.6],[400,-474.1],[447.4,-474.1],[447.2,-495.8],[494.6,-488.7],[510.4,-488.7],[510.2,-378.8],[479.4,-379.1],[479.4,-357.8],[430.8,-357.8],[430.8,-365.5]].reverse() // po obvodu tak, aby líc stěny mířil ven
const RAMPY=[{x:432.2,z:-486.2,s:1,f:Math.PI/2},{x:501.3,z:-367,s:-1,f:-Math.PI/2}] // f = úhel, kde se rampa potkává s patry; s = na kterou stranu stoupá
const DEN=`float a=min(min(p.x-400.,510.-p.x),min(p.z+489.,-358.-p.z));return .16+.80*exp(-max(a,0.)/6.5);`
const BE=(c,r,k,o={},st=1)=>{const m=mistnost(c,r,{svit:'return mix(.36,.12,smoothstep(11.,14.5,p.y))*(.8+.35*sin(p.z*.39)*sin(p.x*.2));',den:DEN,klic:'garaz'+k,strop:st});Object.assign(m,o);return m}
const beton=BE(0xa9a69c,.9,'b'),podl=BE(0x8f8b80,.85,'p'),strop=BE(0xa8a59a,.9,'s',{},1.35),pas=skin(std(0xb7b3a8,.88),{dirt:.12,streak:.05}),modra=std(0x2c4f9c,.42,.3),beton2=skin(std(0xa9a498,.92),{dirt:.22,streak:.2})
const vez=(m=>{m.emissive=new T.Color(0x2f6fd0);m.userData.glow=.006;return skin(m,{dirt:.02,streak:0,rough:.02,ribs:[{axis:'x',pitch:1.42,width:.07,depth:.62,bump:.15},{axis:'z',pitch:1.42,width:.07,depth:.62,bump:.15},{axis:'y',pitch:1.585,width:.07,depth:.62,bump:.15}]})})(room(0x15305f,.06,.006))
const zariv=lit(0xfff0cf,2.6,.25),sklon=(m=>{m.emissive=new T.Color(0x1f8f86);m.userData.glow=.035;return m})(room(0x1c7a74,.12,.035))
export function buildParkdum(scene,strecha){
 const k=new Kit(),J=new Kit(),St=new Kit(),g=new T.Group(),pan=new Plochy(),lam=new Plochy(),okna=new Plochy(),auta=[];let c=0
 // ---- patra: podlaha a strop jako tenké desky v půdorysu
 const tvar=(l,y,dolu)=>{const s=new T.ShapeGeometry(new T.Shape(l.map(p=>new T.Vector2(p[0],-p[1]))));s.rotateX(-Math.PI/2);const q=s.toNonIndexed();if(dolu){const p=q.attributes.position,n=q.attributes.normal;for(let i=0;i<p.count;i+=3){const x=p.getX(i),z=p.getZ(i);p.setX(i,p.getX(i+1));p.setZ(i,p.getZ(i+1));p.setX(i+1,x);p.setZ(i+1,z)}for(let i=0;i<n.count;i++)n.setXYZ(i,0,-1,0)}q.translate(0,y,0);return q}
 for(const y of [.07,...D])k.add(podl,tvar(OBR,y,false));for(const y of D)k.add(strop,tvar(OBR,y-.42,true));k.add(strop,tvar(OBR,PV-.35,true));for(const y of D)St.add(pas,tvar(OBR,y-.3,true))
 // ---- fasáda po hranách
 const N=OBR.length;for(let e=0;e<N;e++){const [ax,az]=OBR[e],[bx,bz]=OBR[(e+1)%N],L=Math.hypot(bx-ax,bz-az),x=V((bx-ax)/L,0,(bz-az)/L),n=V().crossVectors(x,Y),A=V(ax,0,az),ry=Math.atan2(-x.z,x.x),b=Math.max(1,Math.round(L/2.72)),m=L/b
  const at=(s,o,y)=>V().copy(A).addScaledVector(x,s).addScaledVector(n,o).setY(y),deska=(mat,s0,s1,y0,y1,t,o=0)=>{const p=at((s0+s1)/2,o-t/2,(y0+y1)/2);k.box(mat,p.x,p.y,p.z,s1-s0,y1-y0,t,ry)}
  // u ramp je fasáda otevřená, tam se jezdí
  const volno=s=>{const p=at(s,0,0);return RAMPY.some(r=>Math.hypot(p.x-r.x,p.z-r.z)<15.2)},vez_=s=>{const p=at(s,-.6,0);return VEZE.some(v=>p.x>v[0]-1.1&&p.x<v[1]+1.1&&p.z>v[2]-1.1&&p.z<v[3]+1.1)}
  for(const y of D){deska(pas,0,L,y-.55,y+.32,.3,.05);const q=at(L/2,-.1,y-.1);St.box(pas,q.x,q.y,q.z,L,.8,.28,ry)}deska(LAMELYpas,0,L,PV-.32,PV+.12,.3,.12)
  for(const y of D)for(const h of [.62,.98])J.bar(modra,at(0,-.08,y+h),at(L,-.08,y+h),.05)
  for(let i=0;i<b;i++){const s0=i*m,s1=s0+m;if(volno((s0+s1)/2)||vez_((s0+s1)/2))continue
   const lav=n.x<-.9&&at(s0,0,0).z>-371.5;for(let j=lav?2:1;j<5;j++){const y=D[j]-.30,P=at(s0+.03,.12+.98,y-1.32),up=V().copy(n).multiplyScalar(-.98).setY(1.32),l=up.length();pan.kus(P,x,up.normalize(),m-.06,l,c++,0)}
   lam.kus(at(s0,-.12,D[4]+.42),x,Y,m,PV-.34-D[4]-.42,c++,1)
   for(const q of i===b-1||volno(s1+m/2)||vez_(s1+m/2)?[s0,s1]:[s0]){J.bar(modra,at(q,1.10,D[0]-.55),at(q,1.10,D[4]+.35),.09);for(let j=0;j<5;j++){const y=D[j];J.bar(modra,at(q,.1,y-.42),at(q,1.10,y+(j?-1.55:.55)),.055)}}}
  // přízemí: západ a sever bílé lamely, východ šedé panely s okny kanceláří půjčoven, jih vrata a vjezdy
  const sl=Math.max(1,Math.round(L/8.1)),d=L/sl;for(let i=0;i<=sl;i++){const p=at(Math.min(L-.5,Math.max(.5,i*d)),-.5,0);k.cyl(pas,p.x,1.85,p.z,.42,.42,3.7,18)}
  for(let i=0;i<sl;i++){const s0=i*d+.45,s1=(i+1)*d-.45;if(volno((s0+s1)/2)||vez_((s0+s1)/2))continue
   const vychod=n.x>.9,jih=n.z>.9&&L>20;if(vychod){if(i%4===1){lam.kus(at(s0,-.4,.1),x,Y,s1-s0,3.45,c++,1)}else{deska(M.alu,s0,s1,.08,1.42,.12,-.35);deska(M.alu,s0,s1,3.1,3.56,.12,-.35);okna.kus(at(s0,-.42,1.42),x,Y,s1-s0,1.7,c++,3)}}
   else if(jih&&(i===1||i===4)){deska(M.alu,s0,s0+.9,.08,3.56,.14,-.3);const p=at((s0+s1)/2+.4,-.2,3.34);J.box(M.yellow,p.x,p.y,p.z,s1-s0-1.2,.22,.08,ry);for(const q of [.3,.7]){const r=at(s0+(s1-s0)*q,.02,3.75);J.cyl(M.red,r.x,r.y,r.z,.34,.34,.05,18,ry,Math.PI/2)}}
   else lam.kus(at(s0,-.4,.1),x,Y,s1-s0,3.45,c++,jih?1:0)}
  // auta u zábradlí, čelem ven i dovnitř
  reseed(77+e);for(let j=0;j<5;j++)for(let i=0;i<b;i++){const s=(i+.5)*m;if(s<6||s>L-6||volno(s)||vez_(s)||rnd()>(j<3?.55:.34))continue;const p=at(s,-3.1,0);auta.push([p.x,D[j],p.z,Math.atan2(n.x,n.z)+(rnd()<.3?Math.PI:0),Math.floor(rnd(0,97)),n.x,n.z])}
  for(let j=-1;j<4;j++)for(const o of L>40?[-2.2,-7.4]:[-2.2]){const y=j<0?3.2:D[j]+2.45;if(L>10)k.bar(zariv,at(3,o,y),at(L-3,o,y),.11,.05)}}
 for(let i=0;i<6;i++)for(let j=0;j<14;j++){const u=416.5+15.85*i,w=-470+8.1*j;if(u<481||w<-381)k.cyl(beton,u,8.2,w,.4,.4,16.2,10)}
 for(const [u,w,a,b] of [[432.4,-420,9.6,5.6],[463.4,-420,9.4,5.6],[491.8,-420,5.2,5.6]]){k.box(beton,u,9.9,w,a-.6,19.6,b-.6);k.box(bile,u,20.9,w,a,2.2,b)}
 // ---- solární střecha
 const s=tvar(OBR,PV+.13,false),p=s.attributes.position,t=s.attributes.uv;for(let i=0;i<p.count;i++)t.setXY(i,(p.getX(i)-398)/116,1-(p.getZ(i)+498)/142);const S=new T.Mesh(s,strecha);S.receiveShadow=S.castShadow=true;g.add(S)
 // ---- modré schodišťové věže
 for(const [u0,u1,w0,w1] of VEZE){k.box(vez,(u0+u1)/2,10.1,(w0+w1)/2,u1-u0,20.2,w1-w0);St.box(pas,(u0+u1)/2,10.1,(w0+w1)/2,u1-u0,20.2,w1-w0);k.box(modra,(u0+u1)/2,20.26,(w0+w1)/2,u1-u0+.16,.16,w1-w0+.16);k.box(beton2,(u0+u1)/2,20.3,(w0+w1)/2,u1-u0-.5,.12,w1-w0-.5)}
 // ---- kruhové rampy: jedna šroubovice o stoupání 3,17 m na otáčku, poslední otáčka slouží jako střecha nad výjezdem do horního patra
 const R0=5.3,R1=12.1,ST=3.17,KROK=28
 for(const r of RAMPY){const T0=-5.2,T1=1,n=Math.round((T1-T0)*KROK),bod=(q,rr,dy)=>{const f=r.f-r.s*q*Math.PI*2;return V(r.x+Math.cos(f)*rr,D[4]+ST*q+dy,r.z+Math.sin(f)*rr)},A={v:[],s:[],p:[],z:[]},ctyr=(l,a,b,c2,d2)=>l.push(...[a,b,c2,a,c2,d2].flatMap(q=>[q.x,q.y,q.z]))
  for(let i=0;i<n;i++){const q0=T0+i/KROK,q1=T0+(i+1)/KROK,v=(l,ra,ya,rb,yb,o)=>{const a=bod(q0,ra,ya),b=bod(q1,ra,ya),c2=bod(q1,rb,yb),d2=bod(q0,rb,yb);(r.s>0)===o?ctyr(l,a,b,c2,d2):ctyr(l,b,a,d2,c2)}
   if(bod(q1,0,0).y<.2)continue
   v(A.v,R1,0,R0,0,true);v(A.s,R1,-.35,R0,-.35,false);v(A.p,R1+.12,-.45,R1+.12,.55,true);v(A.p,R1-.12,.55,R1-.12,-.4,true);v(A.p,R1+.12,.55,R1-.12,.55,true);v(A.p,R0-.1,.55,R0-.1,-.4,true);v(A.p,R0+.1,-.4,R0+.1,.55,true);v(A.p,R0+.1,.55,R0-.1,.55,true)
   const y=bod(q0,0,0).y,u=bod(q0,R1+.14,-.42),w=bod(q1,R1+.14,-.42),k0=((q0%1)+1)%1
   if(y>5&&!(k0<.075||k0>.90)){const a=r.s>0?w:u,b=r.s>0?u:w,xx=V().subVectors(b,a),l=xx.length();xx.normalize();const mm=V((a.x+b.x)/2-r.x,0,(a.z+b.z)/2-r.z).normalize(),up=mm.multiplyScalar(-1).multiplyScalar(.98).setY(1.32),h=up.length(),P0=V().copy(a).sub(up);up.normalize();const roz=1.075;P0.addScaledVector(xx,-l*(roz-1)/2);pan.kus(P0,xx,up,l*roz-.05,h,c++,0)}
  }
  // pořadí vrcholů určuje líc, u protiběžné rampy se obrací
  for(const [l,mat] of [[A.v,podl],[A.s,strop],[A.p,pasR]]){const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(l,3));q.computeVertexNormals();k.add(mat,q);if(l!==A.v)St.add(pas,q)}
  for(let i=0;i<KROK;i++){const q=i/KROK;if(q<.075||q>.90)continue;const f=r.f-r.s*q*Math.PI*2,x=r.x+Math.cos(f)*(R1+1.12),z=r.z+Math.sin(f)*(R1+1.12),yt=D[4]+ST*q+.3;J.cyl(modra,x,(yt+2.6)/2,z,.05,.05,yt-2.6,5);if(i%4===0)k.cyl(beton,r.x+Math.cos(f)*(R1-.9),D[4]/2,r.z+Math.sin(f)*(R1-.9),.36,.36,D[4],12)}
  {const pts=[];for(let i=0;i<=KROK;i++)pts.push(bod(i/KROK,R1,.98));for(let i=0;i<KROK;i++)J.bar(modra,pts[i],pts[i+1],.05)}
  // portál nad výjezdem do horního patra a skleněný stan nad okem rampy
  const sm=Math.sin(r.f),pz=r.z+sm*11.4;k.box(beton2,r.x+r.s*1.2,19.25,pz,16.4,1.15,8.8);St.box(pas,r.x+r.s*1.2,19.25,pz,16.4,1,8.7);k.cyl(pas,r.x-r.s*5,17.8,pz+sm*2.6,.45,.45,2,16);k.cyl(pas,r.x+r.s*7,17.8,pz+sm*2.6,.45,.45,2,16);for(const q of [-4.2,4.2]){for(const h of [.45,.9])J.box(modra,r.x+r.s*1.2,19.83+h,pz+q,16.4,.05,.05);for(let i=0;i<=6;i++)J.box(modra,r.x+r.s*1.2-8.1+2.7*i,20.28,pz+q,.05,.9,.05)}for(const q of [-8.1,8.1])for(const h of [.45,.9])J.box(modra,r.x+r.s*1.2+q,19.83+h,pz,.05,.05,8.4)
  const vr=V(r.x,22.35,r.z);for(let i=0;i<8;i++){const a=(i+.5)/8*Math.PI*2,b=(i+1.5)/8*Math.PI*2,p0=V(r.x+Math.cos(a)*6.35,21,r.z+Math.sin(a)*6.35),p1=V(r.x+Math.cos(b)*6.35,21,r.z+Math.sin(b)*6.35);const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute([vr,p1,p0,vr,p0,p1].flatMap(o=>[o.x,o.y,o.z]),3));q.computeVertexNormals();k.add(sklon,q);St.add(pas,q);k.bar(M.white,vr,p0,.09);k.bar(M.white,p0,p1,.10);k.bar(M.white,vr,p0.clone().lerp(p1,.5),.05);for(const t of [.35,.68])k.bar(M.white,vr.clone().lerp(p0,t),vr.clone().lerp(p1,t),.05);const o=V(r.x+Math.cos(a)*5.4,0,r.z+Math.sin(a)*5.4);k.cyl(modra,o.x,20,o.z,.09,.09,2.6,8)}
 }
 k.build(g,{cast:false});stinidlo(St,g);zblizka(J,g,[455,10,-425],300);g.add(pan.mesh(PANELY,{cast:true}),lam.mesh(LAMELY),okna.mesh(OKNA));scene.add(g);return{auta}
}
const VEZE=[[398.8,405,-474.9,-465],[398.8,405.2,-386.2,-378],[409.2,416.6,-369.4,-364.4],[506.9,511.3,-489.9,-479],[506.7,511.2,-393.6,-385.2]]
const LAMELYpas=std(0xc9cccb,.5,.2),bile=skin(std(0xdadcdb,.6,.1),{dirt:.05}),pasR=(m=>{m.side=T.DoubleSide;return m})(skin(std(0xb7b3a8,.88),{dirt:.12,streak:.05}))
