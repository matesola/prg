import * as T from 'three'
import {V,Kit,MAT as M,G,zblizka} from './kit.js'
import {teren} from './teren.js'
import {VAL} from './valy.js'
// Vyhlídky pro fanoušky letadel u obou drah. Val u Kněževsi podle fotografií z otevření v lednu 2019 (Letiště Praha, Český rozhlas): betonová plošina se zídkou k dráze, pozinkované trubkové
// zábradlí, dvě ramena schodů s podestou a dva koše. Val u křížení drah podle fotografií Kudy z nudy a ortofota: bílé zábradlí, šikmé informační tabule, krátké schody.
const ZINK=new T.MeshStandardMaterial({color:0xaab1b5,roughness:.42,metalness:.55}),BILA=new T.MeshStandardMaterial({color:0xe3e5e3,roughness:.5,metalness:.05}),BETON=M.concrete,DLAZBA=new T.MeshStandardMaterial({color:0x9c9084,roughness:.92}),KOS=new T.MeshStandardMaterial({color:0x2b3136,roughness:.55,metalness:.2}),LAMELA=new T.MeshStandardMaterial({color:0xa9afb2,roughness:.5,metalness:.3}),PRUH=new T.MeshStandardMaterial({color:0xd9c25a,roughness:.8}),WC=new T.MeshStandardMaterial({color:0x2a5d9a,roughness:.55}),WCB=new T.MeshStandardMaterial({color:0xdfe3e6,roughness:.5}),DREVO=new T.MeshStandardMaterial({color:0x8b6b48,roughness:.85})
const trubka=(k,m,a,b,r)=>{const d=V(...b).sub(V(...a)),l=d.length(),g=new T.CylinderGeometry(r,r,l,7,1,true).translate(0,l/2,0);k.add(m,g,new T.Matrix4().compose(V(...a),new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()),V(1,1,1)))}
// zábradlí podél lomené čáry: výšky vodorovných trubek, sloupky po zhruba `krok` metrech; patka 0 znamená, že stojí na plošině
function zabradli(k,m,P,y,tr,krok=1.35,r=.024,pata=0){for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/krok));for(const[h,q]of tr)trubka(k,m,[a[0],y(a[0],a[1])+h,a[1]],[b[0],y(b[0],b[1])+h,b[1]],q||r)
  for(let j=i>1?1:0;j<=n;j++){const t=j/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,h=y(x,z);trubka(k,m,[x,h+pata,z],[x,h+tr[0][0],z],.02);k.box(m,x,h+pata+.006,z,.11,.012,.11)}}}
// schody od hrany plošiny dolů: n stupňů v ramenech oddělených podestou
function schody(k,o){const{n,st,bez,pod,s,z0,mat}=o,w=s/2,body=[];let z=z0,y=0;const ram=pod?[n/2,n/2]:[n];ram.forEach((c,ri)=>{const za=z,ya=y;for(let i=0;i<c;i++){y-=st;if(i<c-1||ri<ram.length-1){const d=i===c-1&&pod?pod:bez;k.box(mat,0,y-.17,z-d/2,s,.34,d+.03);z-=d}}body.push([ya,za,y,z])})
 // betonové bočnice kopírují sklon ramen
 for(const e of[-1,1]){const sh=[];let zz=z0,yy=0;const H=.10,D=.42;const pts=[[z0,H]];ram.forEach((c,ri)=>{zz-=(c-1)*bez;yy-=c*st;pts.push([zz,yy+H+(ri<ram.length-1?st*.5:0)]);if(pod&&ri<ram.length-1){zz-=pod;pts.push([zz,yy+H+st*.5])}});const g=new T.Shape([...pts.map(p=>new T.Vector2(p[0],p[1])),...pts.slice().reverse().map(p=>new T.Vector2(p[0]+.05,p[1]-D))]),x=new T.ExtrudeGeometry(g,{depth:.14,bevelEnabled:false});x.rotateY(-Math.PI/2);x.translate(e>0?w+.14:-w,0,0);k.add(mat,x);sh.push(pts);if(e>0)schody.pts=pts}
 // nášlapné pruhy na prvním a posledním stupni
 k.box(PRUH,0,.003-st,z0-.05,s*.96,.008,.05);k.box(PRUH,0,-n*st+st+.004,z+.05,s*.96,.008,.05)
 return{pts:schody.pts,z,y:-n*st}}
function zabrSchody(k,m,pts,w,tr){for(const e of[-1,1]){const x=e*(w+.07);for(const[h,r]of tr)for(let i=1;i<pts.length;i++)trubka(k,m,[x,pts[i-1][1]+h,pts[i-1][0]],[x,pts[i][1]+h,pts[i][0]],r);for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/1.3));for(let j=i>1?1:0;j<=n;j++){const t=j/n;trubka(k,m,[x,a[1]+(b[1]-a[1])*t,a[0]+(b[0]-a[0])*t],[x,a[1]+(b[1]-a[1])*t+tr[0][0],a[0]+(b[0]-a[0])*t],.02)}}}}
const kos=(k,x,z)=>{k.box(KOS,x,.04,z,.44,.08,.44);k.box(KOS,x,.45,z,.40,.82,.40);for(const e of[-1,1]){for(let i=0;i<9;i++){k.box(LAMELA,x+e*.212,.14+i*.078,z,.012,.058,.34);k.box(LAMELA,x,.14+i*.078,z+e*.212,.34,.058,.012)}for(const f of[-1,1])k.box(KOS,x+e*.2,.98,z+f*.2,.03,.28,.03)}k.box(KOS,x,1.12,z,.50,.03,.50)}
// informační tabule: letadla, která tu létají, a plánek drah. Skutečný obsah tabulí neznáme, nakreslili jsme si vlastní.
const SIL={A:[[0,0],[.06,.5],[.2,.62],[.78,.62],[.86,.7],[.93,1],[1,1],[.985,.62],[.99,.5],[.9,.36],[.2,.3],[.05,.34]]}
function tabule(i){const c=document.createElement('canvas');c.width=640;c.height=400;const q=c.getContext('2d');q.fillStyle='#f4f5f2';q.fillRect(0,0,640,400);q.fillStyle='#14171c';q.fillRect(0,0,640,58);q.fillStyle='#ffc814';q.font='800 30px Overpass,Arial,sans-serif';q.textBaseline='middle';q.fillText(i===0?'Dráhy letiště':['','Malá a střední','Největší hosté'][i],24,31);q.fillStyle='#14171c'
 if(i===0){q.save();q.translate(330,235);q.lineCap='round';const ar=(a,b,w,f)=>{q.strokeStyle=f;q.lineWidth=w;q.beginPath();q.moveTo(...a);q.lineTo(...b);q.stroke()};ar([-240,105],[200,-118],17,'#5c646c');ar([-130,-60],[240,122],17,'#5c646c');ar([-236,103],[196,-116],2,'#fff');ar([-126,-58],[236,120],2,'#fff');q.font='700 22px Overpass,Arial,sans-serif';q.fillText('06',-285,112);q.fillText('24',215,-130);q.fillText('12',-172,-78);q.fillText('30',252,136);q.fillStyle='#e2b017';q.beginPath();q.roundRect(40,-62,120,52,8);q.fill();q.fillStyle='#14171c';q.font='600 17px Overpass,Arial,sans-serif';q.fillText('terminály',62,-35);q.restore()}
 else{const R=i===1?[['Airbus A320','37,6 m'],['Boeing 737-800','39,5 m'],['Airbus A220-300','38,7 m'],['Embraer 190','36,2 m']]:[['Airbus A380','72,7 m'],['Boeing 777-300ER','73,9 m'],['Airbus A350-900','66,8 m'],['Boeing 787-9','62,8 m']];R.forEach(([a,b],j)=>{const y=98+j*80,l=parseFloat(b)*(i===1?5.2:3.1);q.fillStyle='#14171c';q.font='700 23px Overpass,Arial,sans-serif';q.fillText(a,300,y-8);q.fillStyle='#5c646c';q.font='600 18px Overpass,Arial,sans-serif';q.fillText('délka '+b,300,y+18);q.fillStyle='#2b5d9c';q.beginPath();const h=l*.115;q.ellipse(40+l/2,y+6,l/2,h/2,0,0,7);q.fill();q.beginPath();q.moveTo(40+l*.80,y+4);q.lineTo(40+l*.93,y-l*.17);q.lineTo(40+l*.995,y-l*.17);q.lineTo(40+l*.95,y+6);q.fill();q.beginPath();q.moveTo(40+l*.38,y+h*.3);q.lineTo(40+l*.62,y+h*.9);q.lineTo(40+l*.70,y+h*.9);q.lineTo(40+l*.56,y+h*.2);q.fill();if(j<3){q.fillStyle='#d8dbd8';q.fillRect(24,y+40,592,1.5)}})}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
const MATTAB=[];const mt=i=>MATTAB[i]||=new T.MeshStandardMaterial({map:tabule(i),roughness:.45,envMapIntensity:.6})
// tabule na dvou nohách, skloněná k tomu, kdo stojí na plošině; ry 0 = čte se z místa s menším z
function pult(k,i,x,y,z,ry,m,sir=1.15){const c=Math.cos(ry),s=Math.sin(ry),p=(a,b)=>[x+a*c+b*s,z-a*s+b*c];for(const e of[-1,1]){const[u,w]=p(e*sir*.36,.1);trubka(k,m,[u,y-.5,w],[u,y+.86,w],.022)}const g=new T.PlaneGeometry(sir,sir*.625);g.rotateX(.62-Math.PI/2);g.rotateY(Math.PI+ry);g.translate(x,y+.985,z);k.add(mt(i),g);const d=new T.BoxGeometry(sir+.05,.03,sir*.625+.05);d.rotateX(.62);d.rotateY(Math.PI+ry);d.translate(x,y+.965,z);k.add(BILA,d)}
export function buildVyhlidky(scene){
 const skup=v=>{const g=new T.Group();g.position.set(v.c[0],v.y,v.c[1]);g.rotation.y=v.ry;scene.add(g);return g}
 {// Kněževes
  const v=VAL.K,k=new Kit(),{hl,hw}=v,A=hl-.06,yp=.42;k.box(BETON,0,-.14,0,hl*2,.28,hw*2);k.box(BETON,0,-.10,hw-.15,hl*2,1.04,.30)
  zabradli(k,ZINK,[[-A,hw-.15],[A,hw-.15]],()=>0,[[1.1,.027],[.52,.02]],1.42,.024,yp)
  for(const e of[-1,1])zabradli(k,ZINK,[[e*A,hw-.15],[e*A,-hw+.07],[e*1.06,-hw+.07]],()=>0,[[1.1,.027],[.56,.019],[.24,.019]],1.3)
  kos(k,-2.35,-.72);kos(k,2.35,-.72);const s=schody(k,{n:26,st:v.h/26,bez:.295,pod:.95,s:1.9,z0:-hw,mat:BETON});zabrSchody(k,ZINK,s.pts,.95,[[.98,.026],[.62,.019]])
  pult(k,1,-4.15,-.02,hw-.55,0,ZINK,.95);pult(k,0,4.15,-.02,hw-.55,0,ZINK,.95)
  const g=skup(v);zblizka2(k,g,950)}
 {// křížení drah
  const v=VAL.H,k=new Kit(),{hl,hw}=v,A=hl-.05,tr=[[1.1,.026],[.56,.02]];k.box(DLAZBA,0,-.10,0,hl*2,.2,hw*2);k.box(BETON,0,-.06,-hw-.03,hl*2,.16,.07)
  zabradli(k,BILA,[[-1.1,-hw+.05],[-A,-hw+.05],[-A,hw-.05],[A,hw-.05],[A,-hw+.05],[1.1,-hw+.05]],()=>0,tr,1.5)
  const s=schody(k,{n:14,st:v.h/14,bez:.285,pod:0,s:1.95,z0:-hw,mat:BETON});zabrSchody(k,BILA,s.pts,.98,[[.95,.026],[.5,.02]])
  ;[1,0,2].forEach((i,j)=>pult(k,i,(j-1)*2.9,-.02,hw-.42,0,BILA));pult(k,2,-A+.45,-.02,-.1,-Math.PI/2,BILA,.95);pult(k,1,A-.45,-.02,-.1,Math.PI/2,BILA,.95)
  // druhé, nižší zábradlí na svahu před plošinou (na ortofotu obdélník 3,5 m před tabulemi)
  const zem=(x,z)=>teren(...v.sv(x,z))-v.y;zabradli(k,BILA,[[-A,hw],[-A+.1,hw+3.5],[A-.1,hw+3.5],[A,hw]],zem,[[.9,.024]],1.8,.024,-.05)
  const g=skup(v);zblizka2(k,g,950)}
 {// mobilní toaleta u příjezdu k valu v Kněževsi
  const k=new Kit(),x=-371.1,z=-927.6,y=teren(x,z);k.box(WCB,x,y+1.08,z,1.1,2.1,1.1,.9);k.box(WC,x,y+2.2,z,1.18,.16,1.18,.9);k.box(WC,x,y+.06,z,1.16,.12,1.16,.9);zblizka(k,scene,[x,y,z],500)}
}
function zblizka2(k,g,dal){const l=new T.LOD(),q=new T.Group();k.build(q);l.addLevel(q,0);l.addLevel(new T.Object3D(),dal);g.add(l)}
