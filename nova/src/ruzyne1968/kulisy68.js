// Květen 1968, KULISY: zem, obě výpravny na Jihu, věž, hangáry, zábrana a Sever na dohled.
// Rozměry a míra jistoty jsou v misto.js, prameny v docs/1968-kulisy.md. Co je 'hmota', má jen obrys z mapy 1966 a hrubou výšku.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import * as M from './misto.js'
const B={obklad:0xd9d5c8,sklo:0x2b3a42,strecha:0x3b3b38,krytina:0x4a4b48,mriz:0xffffff,tvarnice:0xffffff,plech:0x6f726c,svetla:0xaaa89d,beton:0xb4b1a5,kov:0x2c3034,drevo:0x5c5347,hangar:0xa9a596,dum:0xc4beae,vrata:0x4c5550,cervena:0xb42a20,bila:0xe9e7df,sever:0xc9c7bd,ram:0xd6d4cb,stin:0x30302e}
export function postav(D){
 const g=new T.Group(),mista=new T.Group(),texy=[];mista.position.set(M.O[0],0,M.O[1]);mista.rotation.y=M.OTOC;g.add(mista);g.name='ruzyne1968'
 const mat={},m=(k,o={})=>mat[k]||(mat[k]=new T.MeshStandardMaterial({color:B[k],roughness:.82,metalness:0,...o}))
 m('sklo',{roughness:.12,metalness:.55,envMapIntensity:1.4});
 // obklad: drobné světlé dlaždice (P3, P4), kresba spár se opakuje po metru
 {const c=document.createElement('canvas'),x=c.getContext('2d');c.width=c.height=256;x.fillStyle='#fff';x.fillRect(0,0,256,256);for(let i=0;i<2;i++)for(let j=0;j<4;j++){const h=Math.abs(Math.sin(i*7.3+j*3.1)*43758.5)%1;x.fillStyle=`rgba(120,112,92,${(.02+.07*h).toFixed(3)})`;x.fillRect(i*128,j*64,128,64)}x.strokeStyle='rgba(70,68,60,.7)';x.lineWidth=2.4;for(let i=0;i<=2;i++){x.beginPath();x.moveTo(i*128,0);x.lineTo(i*128,256);x.stroke()}for(let j=0;j<=4;j++){x.beginPath();x.moveTo(0,j*64);x.lineTo(256,j*64);x.stroke()}const t=new T.CanvasTexture(c);texy.push(t);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1/1.2,1/1.2);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;m('obklad',{roughness:.5,map:t})}
 // prosklené čelo haly: hustá světlá mříž příček (P3), skleněné tvárnice u vstupu (P4)
 {const c=document.createElement('canvas'),x=c.getContext('2d');c.width=c.height=128;x.fillStyle='#8f9ca0';x.fillRect(0,0,128,128);x.strokeStyle='#e8e6dc';x.lineWidth=14;x.strokeRect(0,0,128,128);const t=new T.CanvasTexture(c);texy.push(t);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1/.95,1/.8);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;m('mriz',{roughness:.3,metalness:.25,map:t,side:T.DoubleSide})
  const d=document.createElement('canvas'),y=d.getContext('2d');d.width=d.height=64;y.fillStyle='#b9c2c0';y.fillRect(0,0,64,64);y.strokeStyle='#e9e8e0';y.lineWidth=7;y.strokeRect(0,0,64,64);const u=new T.CanvasTexture(d);texy.push(u);u.wrapS=u.wrapT=T.RepeatWrapping;u.repeat.set(1/.2,1/.2);u.colorSpace=T.SRGBColorSpace;m('tvarnice',{roughness:.25,metalness:.1,map:u})}
m('kov',{roughness:.5,metalness:.5});m('cervena',{roughness:.45,metalness:.25})
 // ---- díly se sbírají podle materiálu a nakonec slijí, ať je kreslení málo
 const dily={},dilyS={};let cil=dily;const pridej=(k,geo,x=0,y=0,z=0)=>{geo.translate(x,y,z);(cil[k]||(cil[k]=[])).push(geo.index?geo.toNonIndexed():geo)}
 const kvadr=(k,s0,s1,q0,q1,y0,y1)=>{const w=s1-s0,h=y1-y0,d=q1-q0,g=new T.BoxGeometry(w,h,d),u=g.attributes.uv;for(let i=0;i<24;i++)u.setXY(i,u.getX(i)*(i<8?d:w),u.getY(i)*(i<8||i>15?h:d));pridej(k,g,(s0+s1)/2,(y0+y1)/2,(q0+q1)/2)}
 const valec=(k,s,q,r,y0,y1,n=8,r2=r)=>pridej(k,new T.CylinderGeometry(r2,r,y1-y0,n),s,(y0+y1)/2,q)
 // okna v řadě na stěně q = konst (strana +1 k ploše, −1 k městu) nebo s = konst
 const okna=(s0,s1,q,y0,y1,n,strana,podil=.58,deleni=3)=>{const d=(s1-s0)/n,z0=q+(strana>0?0:-.1),z1=q+(strana>0?.1:0);for(let i=0;i<n;i++){const c=s0+d*(i+.5),a=c-d*podil/2,b=c+d*podil/2;kvadr('sklo',a,b,q+(strana>0?0:-.06),q+(strana>0?.06:0),y0,y1);for(let j=1;j<deleni;j++){const x=a+(b-a)*j/deleni;kvadr('ram',x-.03,x+.03,z0,z1,y0,y1)}kvadr('ram',a,b,z0,z1,y0+(y1-y0)*.68-.03,y0+(y1-y0)*.68+.03);kvadr('ram',a-.05,b+.05,z0,z1,y0-.07,y0)}}
 const zabradli=(s0,s1,q0,q1,y,v=1)=>{for(const[a,b,c,d]of[[s0,s1,q0,q0],[s0,s1,q1,q1],[s0,s0,q0,q1],[s1,s1,q0,q1]]){kvadr('kov',a-.03,b+.03,c-.03,d+.03,y+v-.05,y+v);kvadr('kov',a-.02,b+.02,c-.02,d+.02,y+v*.5-.02,y+v*.5+.02);const L=Math.hypot(b-a,d-c),k=Math.max(1,Math.round(L/2));for(let i=0;i<=k;i++)kvadr('kov',a+(b-a)*i/k-.025,a+(b-a)*i/k+.025,c+(d-c)*i/k-.025,c+(d-c)*i/k+.025,y,y+v)}}
 const S=M.STAVBY
 const plot=(a,b,c,d,y,v=1)=>{tyc('kov',[a,y+v-.03,c],[b,y+v-.03,d],.03);tyc('kov',[a,y+v*.5,c],[b,y+v*.5,d],.02);const L=Math.hypot(b-a,d-c),k=Math.max(1,Math.round(L/1.6));for(let i=0;i<=k;i++)kvadr('kov',a+(b-a)*i/k-.02,a+(b-a)*i/k+.02,c+(d-c)*i/k-.02,c+(d-c)*i/k+.02,y,y+v)}
 // okno: sklo, světlý rám kolem, příčle a parapet. Stěna q = konst (oknaQ, strana +1 k ploše) nebo s = konst (oknaS, strana +1 k jihovýchodu)
 const okno=(po,a,b,e,str,y0,y1,del)=>{const f0=e+(str>0?0:-.09),f1=e+(str>0?.09:0),g0=e+(str>0?0:-.05),g1=e+(str>0?.05:0),K=(k,x0,x1,z0,z1,h0,h1)=>po?kvadr(k,z0,z1,x0,x1,h0,h1):kvadr(k,x0,x1,z0,z1,h0,h1)
  K('sklo',a,b,g0,g1,y0,y1);for(let j=1;j<del;j++){const x=a+(b-a)*j/del;K('ram',x-.03,x+.03,f0,f1,y0,y1)}K('ram',a,b,f0,f1,y0+(y1-y0)*.7-.03,y0+(y1-y0)*.7+.03)
  K('ram',a-.06,a,f0,f1,y0,y1);K('ram',b,b+.06,f0,f1,y0,y1);K('ram',a-.06,b+.06,f0,f1,y1,y1+.06);K('beton',a-.1,b+.1,e+(str>0?0:-.14),e+(str>0?.14:0),y0-.09,y0)}
 const oknaQ=(s0,s1,q,y0,y1,n,str,sir=1.5,del=2,dv=[])=>{const d=(s1-s0)/n;for(let i=0;i<n;i++){const c=s0+d*(i+.5);if(dv.includes(i)){kvadr('vrata',c-.95,c+.95,q+(str>0?0:-.07),q+(str>0?.07:0),0,2.45);kvadr('ram',c-1.03,c+1.03,q+(str>0?0:-.1),q+(str>0?.1:0),2.45,2.53);kvadr('ram',c-.02,c+.02,q+(str>0?0:-.1),q+(str>0?.1:0),0,2.45);kvadr('beton',c-1.5,c+1.5,q+(str>0?0:-1.2),q+(str>0?1.2:0),2.75,2.87)}else okno(false,c-sir/2,c+sir/2,q,str,y0,y1,del)}}
 const oknaS=(q0,q1,s,y0,y1,n,str,sir=1.5,del=2)=>{const d=(q1-q0)/n;for(let i=0;i<n;i++){const c=q0+d*(i+.5);okno(true,c-sir/2,c+sir/2,s,str,y0,y1,del)}}
 // tyč mezi dvěma body a příhradový stožár (čtyři nohy, příčky a úhlopříčky)
 const tyc=(k,p0,p1,r,n=4)=>{const a=new T.Vector3(...p0),b=new T.Vector3(...p1),d=b.clone().sub(a),g=new T.CylinderGeometry(r,r,d.length(),n,1,true);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize()));pridej(k,g,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2)}
 const prihrada=(s,q,y0,y1,w0=.55,w1=.14,pole=7)=>{const R=[[-1,-1],[1,-1],[1,1],[-1,1]],bodP=(i,t)=>{const w=w0+(w1-w0)*t;return[s+R[i][0]*w,y0+(y1-y0)*t,q+R[i][1]*w]};for(let i=0;i<4;i++){tyc('kov',bodP(i,0),bodP(i,1),.03);for(let j=0;j<pole;j++){tyc('kov',bodP(i,j/pole),bodP((i+1)%4,(j+1)/pole),.014,3);tyc('kov',bodP(i,(j+1)/pole),bodP((i+1)%4,(j+1)/pole),.014,3)}}valec('kov',s,q,.03,y1,y1+1.6,4,.01)}
 const reflektory=(s,q,y0,y1)=>{valec('kov',s,q,.06,y0,y1,5);kvadr('kov',s-1.1,s+1.1,q-.04,q+.04,y1-.05,y1+.03);for(const e of[-.95,-.5,.5,.95])kvadr('svetla',s+e-.17,s+e+.17,q-.16,q+.16,y1+.03,y1+.32)}
 const valba=(k,a0,a1,b0,b1,okap,H)=>{const d=(b1-b0)/2,m0=a0+d,m1=a1-d,bm=(b0+b1)/2,y=okap+H,P=[a0,okap,b0,m0,y,bm,m1,y,bm, a0,okap,b0,m1,y,bm,a1,okap,b0, m0,y,bm,a0,okap,b1,a1,okap,b1, m0,y,bm,a1,okap,b1,m1,y,bm, a0,okap,b0,a0,okap,b1,m0,y,bm, a1,okap,b0,m1,y,bm,a1,okap,b1],g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.computeVertexNormals();g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));pridej(k,g)}
 const PA=S.patra
 // ---- původní budova z roku 1937: dvě podlaží, světlý obklad, plochá střecha se zábradlím (P1, P3, P4), půdorys z mapy 1966
 {const{s,q,v}=S.budova1937;kvadr('obklad',s[0],s[1],q[0],q[1],0,v);kvadr('svetla',s[0]+.3,s[1]-.3,q[0]+.3,q[1]-.3,v,v+.1);kvadr('beton',s[0]-.12,s[1]+.12,q[0]-.12,q[1]+.12,v-.26,v+.04);kvadr('beton',s[0]-.05,s[1]+.05,q[0]-.05,q[1]+.05,0,.5)
  plot(s[0]+.2,s[1],q[1]-.2,q[1]-.2,v+.04);plot(s[0]+.2,s[1],q[0]+.2,q[0]+.2,v+.04);plot(s[0]+.2,s[0]+.2,q[0]+.2,q[1]-.2,v+.04)
  oknaQ(s[0]+1,s[1]-.6,q[1],PA[0][0],PA[0][1],13,1,1.5,2,[3,9]);oknaQ(s[0]+1,s[1]-.6,q[1],PA[1][0],PA[1][1],13,1);oknaQ(s[0]+6,s[1]-.6,q[0],PA[0][0],PA[0][1],11,-1);oknaQ(s[0]+1,s[1]-.6,q[0],PA[1][0],PA[1][1],13,-1)
  kvadr('beton',s[0],s[1],q[1],q[1]+.6,0,.16);for(const[x,z]of[[15,-8],[21,-11],[34.5,-11],[28,-6]])kvadr('strecha',x-.6,x+.6,z-.6,z+.6,v+.1,v+.75)}
 // ---- spojovací díl mezi budovou a jihovýchodním blokem (P4): dole vstup se stěnami ze skleněných tvárnic a balkon nad ním, v patře pás oken
 {const{s,q,v}=S.spoj,b=S.balkon;kvadr('obklad',s[0],s[1],q[0],q[1],0,v);kvadr('svetla',s[0],s[1],q[0]+.3,q[1]-.3,v,v+.1);kvadr('beton',s[0],s[1],q[1]-.05,q[1]+.12,v-.26,v+.04)
  for(let i=0;i<3;i++){const a=s[0]+.35+(s[1]-s[0]-.7)*i/3;okno(false,a+.08,a+(s[1]-s[0]-.7)/3-.08,q[1],1,PA[1][0]-.3,PA[1][1]+.3,2)}
  kvadr('tvarnice',s[0]+.3,s[0]+1.7,q[1],q[1]+.08,.3,3.1);kvadr('tvarnice',s[1]-1.7,s[1]-.3,q[1],q[1]+.08,.3,3.1);kvadr('stin',s[0]+1.8,s[1]-1.8,q[1],q[1]+.06,0,2.7);kvadr('ram',(s[0]+s[1])/2-.03,(s[0]+s[1])/2+.03,q[1],q[1]+.1,0,2.7)
  kvadr('beton',b.s[0],b.s[1],q[1],b.q,b.v-.2,b.v);plot(b.s[0],b.s[1],b.q-.06,b.q-.06,b.v);plot(b.s[0]+.06,b.s[0]+.06,q[1]+.1,b.q-.06,b.v);oknaQ(s[0]+.5,s[1]-.5,q[0],PA[0][0],PA[0][1],2,-1);oknaQ(s[0]+.5,s[1]-.5,q[0],PA[1][0],PA[1][1],2,-1)}
 // ---- jihovýchodní blok (P1, P4): dvě obložená podlaží, terasa se zábradlím vyložená před líc, na ní ustoupené prosklené patro s tmavou střechou s přesahem
 {const{s,q,v,nastavba:n}=S.kridlo;kvadr('obklad',s[0],s[1],q[0],q[1],0,v);kvadr('beton',s[0]-.05,s[1]+.05,q[0]-.05,q[1]+.05,0,.5)
  for(const[y0,y1]of[[PA[0][0],PA[0][1]+.2],[PA[1][0]-.2,PA[1][1]+.3]]){oknaQ(s[0]+1.6,s[1]-1.6,q[1],y0,y1,4,1,1.25);oknaS(q[0]+.8,q[1]-.8,s[1],y0,y1,5,1,1.25)}
  valec('kov',s[0]+.9,q[1]+.1,.06,0,v,5)
  const t=n.terasa;kvadr('beton',s[0]-.6,s[1]+t,q[0],q[1]+t,v-.05,v+.2);plot(s[0]-.55,s[1]+t-.06,q[1]+t-.06,q[1]+t-.06,v+.2);plot(s[1]+t-.06,s[1]+t-.06,q[0],q[1]+t-.06,v+.2);plot(s[0]-.55,s[0]-.55,S.spoj.q[1],q[1]+t-.06,v+.2)
  const a0=n.s[0],a1=n.s[1],b0=n.q[0],b1=n.q[1],y0=v+.2,y1=y0+n.sokl,y2=y1+n.sklo;kvadr('obklad',a0,a1,b0,b1,y0,y1);kvadr('sklo',a0+.05,a1-.05,b0+.05,b1-.05,y1,y2);kvadr('bila',a0-.05,a1+.05,b0-.05,b1+.05,y2,y2+.22)
  for(let i=0,k=Math.round((a1-a0)/1.3);i<=k;i++){const x=a0+(a1-a0)*i/k;kvadr('ram',x-.04,x+.04,b1-.02,b1+.03,y1,y2);kvadr('ram',x-.04,x+.04,b0-.03,b0+.02,y1,y2)}
  for(let i=0,k=Math.round((b1-b0)/1.3);i<=k;i++){const z=b0+(b1-b0)*i/k;kvadr('ram',a1-.02,a1+.03,z-.04,z+.04,y1,y2);kvadr('ram',a0-.03,a0+.02,z-.04,z+.04,y1,y2)}
  kvadr('strecha',a0-n.presah,a1+n.presah,b0-n.presah,b1+n.presah,y2+.22,y2+.4);valba('strecha',a0-n.presah+.1,a1+n.presah-.1,b0-n.presah+.1,b1+n.presah-.1,y2+.4,n.strecha)}
 // ---- zadní křídlo do města (mapa 1966, jihovýchodní stěna na P1 a P5): dvě podlaží, okna v pravidelném rytmu; obklad a počet oken odhad
 {const{s,q,v}=S.zadni;kvadr('obklad',s[0],s[1],q[0],q[1],0,v);kvadr('svetla',s[0]+.3,s[1]-.3,q[0]+.3,q[1],v,v+.1);kvadr('beton',s[0]-.12,s[1]+.12,q[0]-.12,q[1],v-.26,v+.04);kvadr('beton',s[0]-.05,s[1]+.05,q[0]-.05,q[1],0,.5)
  for(const[y0,y1]of PA){oknaS(q[0]+.8,q[1]-.4,s[1],y0,y1,12,1);oknaS(q[0]+.8,q[1]-.4,s[0],y0,y1,12,-1);oknaQ(s[0]+.8,s[1]-.8,q[0],y0,y1,4,-1)}}
 // ---- věž: stojí na střeše u severozápadního konce budovy (mapa 1966, P1, P3, P4). Nad střechou zděné patro s hodinami k městu a ochozem, prosklená kabina s ochozem, střecha se zábradlím a anténami
 {const{s,q,strana:a,v,stozar}=S.vez,h=a/2,v0=S.budova1937.v;kvadr('obklad',s-h,s+h,q-h,q+h,v0,12.4)
  const patro=(y0,y1,r,rb,sklo)=>{valec('beton',s,q,rb,y0-.22,y0,12);if(sklo){valec('sklo',s,q,r,y0+.9,y1-.25,12);valec('obklad',s,q,r+.04,y0,y0+.9,12);valec('obklad',s,q,r+.04,y1-.25,y1,12);for(let i=0;i<12;i++){const u=(i+.5)/12*Math.PI*2;valec('ram',s+Math.cos(u)*(r+.02),q+Math.sin(u)*(r+.02),.05,y0+.9,y1-.25,4)}}else{valec('obklad',s,q,r,y0,y1,12);for(let i=0;i<12;i++){if(i===9)continue;const u=(i+.5)/12*Math.PI*2,g=new T.BoxGeometry(1.25,1.5,.08);g.rotateY(Math.PI/2-u);pridej('sklo',g,s+Math.cos(u)*r*.972,y0+2.1,q+Math.sin(u)*r*.972)}}
   const kr=new T.TorusGeometry(rb-.08,.035,4,24);kr.rotateX(Math.PI/2);pridej('kov',kr,s,y0+1.02,q);const k2=new T.TorusGeometry(rb-.08,.025,4,24);k2.rotateX(Math.PI/2);pridej('kov',k2,s,y0+.52,q);for(let i=0;i<12;i++){const u=i/12*Math.PI*2;valec('kov',s+Math.cos(u)*(rb-.08),q+Math.sin(u)*(rb-.08),.025,y0,y0+1.02,4)}}
  patro(12.4,16.3,4.5,6.1,false);patro(16.3,19.9,3.9,5.3,true);valec('svetla',s,q,4.4,19.9,20.2,12);valec('beton',s,q,1.1,20.2,21.3,8)
  const kr=new T.TorusGeometry(4.2,.03,4,24);kr.rotateX(Math.PI/2);pridej('kov',kr,s,21.25,q);for(let i=0;i<10;i++){const u=i/10*Math.PI*2;valec('kov',s+Math.cos(u)*4.2,q+Math.sin(u)*4.2,.025,20.2,21.25,4)}
  valec('kov',s,q,.09,21.3,stozar,5,.03);for(const y of[23.2,24.6,25.8]){kvadr('kov',s-1.1,s+1.1,q-.02,q+.02,y,y+.04);for(const e of[-1.1,1.1])valec('kov',s+e,q,.015,y-.45,y+.45,3)}
  valec('kov',s+2.6,q-1.5,.05,20.2,25.2,4,.02);valec('kov',s-2.4,q+1.8,.05,20.2,24.4,4,.02)
  // příhradové stožáry na střechách (P1, P3, P4): že tam stály a zhruba kde, výšky odhad
  for(const[x,z,y0,y1]of S.stozary)prihrada(x,z,y0,y1)}
 // ---- zahraniční výpravna (přístavba 1957 a 1958): klenutá hala s osou kolmo k průčelí, po stranách nižší ploché lodi, čela prosklená do husté světlé mříže (P3)
 {const{s,q,bok,vrchol,lode,zebra}=S.zahranicni,a=(s[1]-s[0])/2,r=vrchol-bok,Rk=(a*a+r*r)/(2*r),cy=vrchol-Rk,u0=Math.asin(a/Rk),n=24,sc=(s[0]+s[1])/2
  kvadr('bila',s[0],s[1],q[0],q[1],0,bok);for(const[l0,l1]of lode){kvadr('bila',l0,l1,q[0],q[1],0,bok);kvadr('strecha',l0-.15,l1+.15,q[0]-.15,q[1]+.15,bok,bok+.18)}
  const bodK=i=>{const u=-u0+2*u0*i/n;return[sc+Math.sin(u)*Rk,cy+Math.cos(u)*Rk]},pas=(k,z0,z1,dy)=>{const P=[];for(let i=0;i<n;i++){const[x0,y0]=bodK(i),[x1,y1]=bodK(i+1);P.push(x0,y0+dy,z0,x0,y0+dy,z1,x1,y1+dy,z1,x0,y0+dy,z0,x1,y1+dy,z1,x1,y1+dy,z0)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.computeVertexNormals();g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));pridej(k,g)}
  pas('krytina',q[0]-.3,q[1]+.3,0);for(const z of zebra)pas('svetla',z-.22,z+.22,.05)
  for(const[z,st]of[[q[1],1],[q[0],-1]]){const sh=new T.Shape();sh.moveTo(s[0]-sc+.2,bok*.2);sh.lineTo(s[0]-sc+.2,bok);for(let i=1;i<n;i++){const[x,y]=bodK(i);sh.lineTo(x-sc,y-.18)}sh.lineTo(s[1]-sc-.2,bok);sh.lineTo(s[1]-sc-.2,bok*.2);const c=new T.ShapeGeometry(sh);if(st<0)c.rotateY(Math.PI);pridej('mriz',c,sc,0,z+st*.06)
   // lem čela a drobné zábradlí nad ním (na P3 tečkovaná linka nad obloukem)
   for(let i=0;i<n;i++){const[x0,y0]=bodK(i),[x1,y1]=bodK(i+1);tyc('bila',[x0,y0+.02,z+st*.3],[x1,y1+.02,z+st*.3],.09,4);tyc('kov',[x0,y0+.55,z+st*.3],[x1,y1+.55,z+st*.3],.018,3);valec('kov',x0,z+st*.3,.016,y0,y0+.55,3)}}}
 // ---- k ploše: nízká plochá hala před klenbou (mapa 1966, na P4 tmavá deska na sloupcích), přístavek u paty věže (mapa). Prosklení a dveře jsou odhad.
 {const k=S.halaPlocha,p=S.paticka;kvadr('strecha',k.s[0],k.s[1],k.q[0],k.q[1],k.v-.3,k.v);kvadr('svetla',k.s[0],k.s[1],k.q[0],k.q[1],k.v,k.v+.04);kvadr('bila',k.s[0]+.8,k.s[1]-.8,k.q[0],k.q[1]-.9,0,.7)
  kvadr('sklo',k.s[0]+.8,k.s[1]-.8,k.q[0],k.q[1]-.9,.7,k.v-.3);for(let x=k.s[0]+.8;x<=k.s[1]-.79;x+=(k.s[1]-k.s[0]-1.6)/19){kvadr('ram',x-.04,x+.04,k.q[1]-.92,k.q[1]-.86,.7,k.v-.3)}
  for(let x=k.s[0]+.4;x<=k.s[1]-.39;x+=(k.s[1]-k.s[0]-.8)/6)kvadr('kov',x-.07,x+.07,k.q[1]-.3,k.q[1]-.16,0,k.v-.3)
  kvadr('stin',S.dvere[0],S.dvere[1],k.q[1]-.9,k.q[1]-.83,0,2.6);kvadr('ram',(S.dvere[0]+S.dvere[1])/2-.04,(S.dvere[0]+S.dvere[1])/2+.04,k.q[1]-.9,k.q[1]-.8,0,2.6);kvadr('ram',S.dvere[0]-.06,S.dvere[1]+.06,k.q[1]-.9,k.q[1]-.8,2.6,2.7)
  kvadr('bila',p.s[0],p.s[1],p.q[0],p.q[1],0,p.v);kvadr('svetla',p.s[0]-.15,p.s[1]+.15,p.q[0],p.q[1]+.15,p.v,p.v+.14);okno(false,p.s[0]+.6,p.s[1]-.6,p.q[1],1,1,2.5,3);okno(true,p.q[0]+1,p.q[1]-1,p.s[1],1,1,2.5,4)}
 // ---- lampy se dvěma rameny na parkovišti (P3), poloha odhad
 for(const[x,z]of M.LAMPY){const[ls,lq]=M.sq(x,z);valec('kov',ls,lq,.09,0,8.6,6,.06);kvadr('kov',ls-1.5,ls+1.5,lq-.04,lq+.04,8.5,8.58);for(const e of[-1.5,1.5])kvadr('svetla',ls+e-.32,ls+e+.32,lq-.14,lq+.14,8.36,8.5)}
 // ---- veřejná strana (P3, kamera snímku dopočítaná): plochá stříška na sloupech přes halu i roh budovy 1937, za ní prosklená předsíň, závětří s dveřmi ODLET a PŘÍLET
 {const{s,q,v,sloupy,zavetri}=S.striska,e=S.predsin;kvadr('strecha',s[0],s[1],q[0],q[1]+.1,v-.38,v);kvadr('ram',s[0]-.03,s[1]+.03,q[0]-.03,q[0]+.02,v-.38,v+.02)
  for(const x of sloupy)kvadr('beton',x-.17,x+.17,q[0]+.45,q[0]+.79,0,v-.38)
  kvadr('bila',e.s[0],e.s[1],e.q[0],e.q[1],0,.55);kvadr('sklo',e.s[0],e.s[1],e.q[0],e.q[1],.55,e.v-.5);kvadr('bila',e.s[0],e.s[1],e.q[0],e.q[1],e.v-.5,e.v);kvadr('svetla',e.s[0]-.1,e.s[1]+.1,e.q[0],e.q[1],e.v,e.v+.08)
  for(let i=0,k=Math.round((e.s[1]-e.s[0])/1.75);i<=k;i++){const x=e.s[0]+(e.s[1]-e.s[0])*i/k;kvadr('ram',x-.035,x+.035,e.q[0]-.05,e.q[0]+.02,.55,e.v-.5)}kvadr('ram',e.s[0],e.s[1],e.q[0]-.05,e.q[0]+.02,2.45,2.52)
  kvadr('ram',zavetri[0],zavetri[1],e.q[0]-1.5,e.q[0],2.62,2.78);for(const x of[zavetri[0],zavetri[1]])kvadr('ram',x-.05,x+.05,e.q[0]-1.5,e.q[0],0,2.62);kvadr('stin',zavetri[0]+.05,zavetri[1]-.05,e.q[0]-1.46,e.q[0]-1.42,0,2.62);for(let i=1;i<4;i++){const x=zavetri[0]+(zavetri[1]-zavetri[0])*i/4;kvadr('ram',x-.04,x+.04,e.q[0]-1.52,e.q[0]-1.44,0,2.62)}
  kvadr('beton',s[0]-1.5,s[1]+1.5,q[0]-1.4,e.q[0],0,.14)
  for(const[x,z,y]of S.svetlomety)reflektory(x,z,y,y+3.2)}
 for(let i=1;i<S.plot.length;i++)plot(S.plot[i-1][0],S.plot[i][0],S.plot[i-1][1],S.plot[i][1],0,1.3)
 // ---- provizorní stavby na severozápad od haly: půdorysy z mapy 1966, jinak hmota (dřevěné provizorium podle G2)
 for(const[a0,a1,b0,b1,v,tm]of S.provizoria){kvadr('drevo',a0,a1,b0,b1,0,v-.3);kvadr(tm?'strecha':'svetla',a0-.25,a1+.25,b0-.25,b1+.25,v-.3,v);if(a1-a0>12)oknaQ(a0+1,a1-1,b1,1,2.4,Math.round((a1-a0)/3.2),1,1.6,2)}
 // ---- hangáry a dílny kolem: hmota podle mapy
 // ---- hangáry, dílny a domy kolem: půdorysy z mapy 1966 (misto.js), výšky, střechy, vrata a okna obecné
 const sedlo=(k,a0,a1,b0,b1,okap,H)=>{const P=[],pr=(...t)=>P.push(...t),podel=a1-a0>=b1-b0;if(podel){const qm=(b0+b1)/2;pr(a0,okap,b0,a0,okap+H,qm,a1,okap+H,qm);pr(a0,okap,b0,a1,okap+H,qm,a1,okap,b0);pr(a0,okap+H,qm,a0,okap,b1,a1,okap,b1);pr(a0,okap+H,qm,a1,okap,b1,a1,okap+H,qm);pr(a0,okap,b0,a0,okap,b1,a0,okap+H,qm);pr(a1,okap,b0,a1,okap+H,qm,a1,okap,b1)}
  else{const sm=(a0+a1)/2;pr(a0,okap,b0,sm,okap+H,b1,sm,okap+H,b0);pr(a0,okap,b0,a0,okap,b1,sm,okap+H,b1);pr(sm,okap+H,b0,sm,okap+H,b1,a1,okap,b1);pr(sm,okap+H,b0,a1,okap,b1,a1,okap,b0);pr(a0,okap,b0,sm,okap+H,b0,a1,okap,b0);pr(a0,okap,b1,a1,okap,b1,sm,okap+H,b1)}
  const kg=new T.BufferGeometry();kg.setAttribute('position',new T.Float32BufferAttribute(P,3));kg.computeVertexNormals();kg.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));pridej(k,kg)}
 const sklaQ=(a0,a1,b,y0,y1,n,str)=>{const d=(a1-a0)/n;for(let i=0;i<n;i++){const c=a0+d*(i+.5);kvadr('sklo',c-d*.3,c+d*.3,b+(str>0?0:-.07),b+(str>0?.07:0),y0,y1)}}
 const sklaS=(b0,b1,a,y0,y1,n,str)=>{const d=(b1-b0)/n;for(let i=0;i<n;i++){const c=b0+d*(i+.5);kvadr('sklo',a+(str>0?0:-.07),a+(str>0?.07:0),c-d*.3,c+d*.3,y0,y1)}}
 for(const[a0,a1,b0,b1,v,vr]of M.HANGARY){const okap=v-3.4;kvadr('hangar',a0,a1,b0,b1,0,okap);sedlo('plech',a0-.5,a1+.5,b0-.5,b1+.5,okap,3.4);kvadr('beton',a0-.1,a1+.1,b0-.1,b1+.1,0,.5)
  const vy=Math.min(okap-1.2,9.5),po=vr[0]==='s',L=po?b1-b0:a1-a0,n=Math.max(2,Math.round((L-8)/15)),e=vr==='s0'?a0-.14:vr==='s1'?a1:vr==='q0'?b0-.14:b1
  for(let i=0;i<n;i++){const c0=(po?b0:a0)+4+(L-8)*i/n,c1=c0+(L-8)/n-.35;po?kvadr('vrata',e,e+.14,c0+.35,c1,0,vy):kvadr('vrata',c0+.35,c1,e,e+.14,0,vy)}
  // pás oken pod okapem na stranách bez vrat
  if(vr!=='q0')sklaQ(a0+3,a1-3,b0,okap-2.4,okap-.9,Math.max(4,Math.round((a1-a0)/7)),-1);if(vr!=='q1')sklaQ(a0+3,a1-3,b1,okap-2.4,okap-.9,Math.max(4,Math.round((a1-a0)/7)),1)
  if(vr!=='s0')sklaS(b0+3,b1-3,a0,okap-2.4,okap-.9,Math.max(4,Math.round((b1-b0)/7)),-1);if(vr!=='s1')sklaS(b0+3,b1-3,a1,okap-2.4,okap-.9,Math.max(4,Math.round((b1-b0)/7)),1)}
 for(const[a0,a1,b0,b1,v,tvar,svetla]of M.DOMY){const st=svetla?'plech':'strecha',H=tvar==='sedlo'?Math.min(3.2,Math.min(a1-a0,b1-b0)*.28):0,okap=v-H;kvadr('dum',a0,a1,b0,b1,0,okap)
  if(tvar==='sedlo')sedlo(st,a0-.35,a1+.35,b0-.35,b1+.35,okap,H);else if(tvar==='pila'){const n=Math.round((b1-b0)/9);for(let i=0;i<n;i++){const c0=b0+(b1-b0)*i/n,c1=b0+(b1-b0)*(i+1)/n
    // pilová střecha: šikmá plocha a svislé prosklení každého pole
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([a0,okap,c0,a0,okap+2.2,c1,a1,okap+2.2,c1,a0,okap,c0,a1,okap+2.2,c1,a1,okap,c0],3));g.computeVertexNormals();g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(12),2));pridej(st,g);kvadr('sklo',a0+1,a1-1,c1-.08,c1,okap+.3,okap+2.1)}kvadr(st,a0-.2,a1+.2,b0-.2,b1+.2,okap-.25,okap)}
  else kvadr(st,a0-.25,a1+.25,b0-.25,b1+.25,okap,okap+.3)
  const p=Math.max(1,Math.round((okap-1)/3.1));for(let k=0;k<p;k++){const y=1.1+k*3.1;if(a1-a0>=8){sklaQ(a0+1,a1-1,b0,y,y+1.5,Math.round((a1-a0)/3.6),-1);sklaQ(a0+1,a1-1,b1,y,y+1.5,Math.round((a1-a0)/3.6),1)}if(b1-b0>=8){sklaS(b0+1,b1-1,a0,y,y+1.5,Math.round((b1-b0)/3.6),-1);sklaS(b0+1,b1-1,a1,y,y+1.5,Math.round((b1-b0)/3.6),1)}}}
 // ---- červená trubková přenosná zábrana se svislými příčkami (F1)
 const zab=[],Z=M.ZABRANA,L=Z.dilec;for(const[a,b]of Z.useky){const n=Math.round((b-a)/L);for(let i=0;i<n;i++)zab.push(a+(b-a)*i/n)}
 const tr=new T.CylinderGeometry(1,1,1,6),iz=new T.InstancedMesh(tr,m('cervena'),zab.length*20),o=new T.Object3D();let ni=0
 const trubka=(x0,y0,z0,x1,y1,z1,r)=>{o.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);const d=new T.Vector3(x1-x0,y1-y0,z1-z0),l=d.length();o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.divideScalar(l));o.scale.set(r,l,r);o.updateMatrix();iz.setMatrixAt(ni++,o.matrix)}
 for(const s of zab){const a=s+.06,b=s+L-.06,q=Z.q,v=Z.vyska;trubka(a,0,q,a,v-.12,q,.019);trubka(b,0,q,b,v-.12,q,.019);trubka(a+.12,v,q,b-.12,v,q,.019);trubka(a,v-.12,q,a+.12,v,q,.019);trubka(b,v-.12,q,b-.12,v,q,.019);trubka(a,.16,q,b,.16,q,.014)
  trubka(a,.02,q-.28,a,.02,q+.28,.016);trubka(b,.02,q-.28,b,.02,q+.28,.016);for(let i=1;i<12;i++)trubka(a+(b-a)*i/12,.16,q,a+(b-a)*i/12,v,q,.008)}
 iz.count=ni;iz.instanceMatrix.needsUpdate=true;iz.castShadow=true;iz.frustumCulled=false;mista.add(iz)
 // ---- Sever na dohled (květen 1968: skoro hotový, bez provozu). Půdorysy z mapy 1966, podoba ze snímků ČTK z června a července 1968 (G4). V souřadnicích scény, ne výpraven.
 cil=dilyS
 {const V=M.SEVER,{u,w,v,presah:p,svetlik:sv}=V.hala
  // hala: skleněný plášť se štíhlými sloupy a vyložená střešní deska (snímek z haly 4. 7. 1968)
  kvadr('sklo',u[0]+.3,u[1]-.3,w[0]+.3,w[1]-.3,.6,v-1.3);kvadr('beton',u[0],u[1],w[0],w[1],0,.6);kvadr('bila',u[0]-p,u[1]+p,w[0]-p,w[1]+p,v-1.3,v);kvadr('ram',u[0]+.2,u[1]-.2,w[0]+.2,w[1]-.2,v*.47,v*.47+.35)
  for(let i=0,n=Math.round((w[1]-w[0])/6);i<=n;i++){const z=w[0]+(w[1]-w[0])*i/n;for(const x of[u[0],u[1]])kvadr('bila',x-.2,x+.2,z-.2,z+.2,0,v-1.3)}
  for(let i=1,n=Math.round((u[1]-u[0])/6);i<n;i++){const x=u[0]+(u[1]-u[0])*i/n;for(const z of[w[0],w[1]])kvadr('bila',x-.2,x+.2,z-.2,z+.2,0,v-1.3)}
  kvadr('bila',sv.u[0],sv.u[1],sv.w[0],sv.w[1],v,v+sv.v);kvadr('sklo',sv.u[0]-.05,sv.u[1]+.05,sv.w[0]-.05,sv.w[1]+.05,v+.6,v+sv.v-.5)
  // nízká dvoupodlažní prosklená křídla se střešní terasou (snímky 4. 7. 1968), výšky odhad
  const nizke=(a0,a1,b0,b1,h,ter)=>{kvadr('beton',a0,a1,b0,b1,0,.4);kvadr('sklo',a0+.4,a1-.4,b0+.4,b1-.4,.4,h-.5);kvadr('bila',a0-.3,a1+.3,b0-.3,b1+.3,h*.48,h*.48+.45);kvadr('bila',a0-.5,a1+.5,b0-.5,b1+.5,h-.5,h)
   const L=Math.max(a1-a0,b1-b0),po=a1-a0>b1-b0;for(let i=0,n=Math.max(2,Math.round(L/6));i<=n;i++){const t=i/n;if(po)for(const z of[b0,b1])kvadr('bila',a0+(a1-a0)*t-.12,a0+(a1-a0)*t+.12,z-.12,z+.12,0,h-.5);else for(const x of[a0,a1])kvadr('bila',x-.12,x+.12,b0+(b1-b0)*t-.12,b0+(b1-b0)*t+.12,0,h-.5)}
   if(ter){plot(a0-.4,a1+.4,b0-.4,b0-.4,h);plot(a0-.4,a1+.4,b1+.4,b1+.4,h);plot(a0-.4,a0-.4,b0-.4,b1+.4,h)}}
  nizke(V.galerie.u[0],V.galerie.u[1],V.galerie.w[0],V.galerie.w[1],V.galerie.v,true);for(const[a0,a1,b0,b1,h]of V.kridla)nizke(a0,a1,b0,b1,h,false)
  for(const[a0,a1,b0,b1,h]of V.technika){kvadr('sever',a0,a1,b0,b1,0,h);kvadr('svetla',a0-.3,a1+.3,b0-.3,b1+.3,h,h+.25);sklaQ(a0+2,a1-2,b0,1.2,2.8,Math.round((a1-a0)/4),-1);sklaQ(a0+2,a1-2,b0,4.6,6.2,Math.round((a1-a0)/4),-1);sklaS(b0+2,b1-2,a1,1.2,2.8,Math.round((b1-b0)/4),1);sklaS(b0+2,b1-2,a1,4.6,6.2,Math.round((b1-b0)/4),1)}
  {const{c,d,uhel,v:h}=V.sikma,gb=new T.BoxGeometry(d[0],h,d[1]);gb.rotateY(-uhel*Math.PI/180);pridej('sever',gb,c[0],h/2,c[1])}
  // hangár: hala s posuvnými vraty k východu (dole plná, nahoře prosklená, snímek z 19. 6. 1968), na západě nižší dílny se světlíky (mapa)
  const H=V.hangar.hala,Dl=V.hangar.dilny,hv=H.v;kvadr('hangar',H.u[0],H.u[1],H.w[0],H.w[1],0,hv);kvadr('plech',H.u[0]-.6,H.u[1]+.6,H.w[0]-.6,H.w[1]+.6,hv,hv+.5)
  for(let i=0,n=36;i<=n;i++){const z=H.w[0]+(H.w[1]-H.w[0])*i/n;kvadr('svetla',H.u[0]+2,H.u[1]-2,z-.35,z+.35,hv+.5,hv+1.1)}
  {const n=10,L=(H.w[1]-H.w[0]-6)/n,e=H.u[1];kvadr('bila',e,e+.3,H.w[0],H.w[1],15,hv);for(let i=0;i<n;i++){const z0=H.w[0]+3+L*i;kvadr('vrata',e,e+.2,z0+.25,z0+L-.25,0,7.6);kvadr('sklo',e,e+.22,z0+.25,z0+L-.25,7.6,15);for(let j=1;j<7;j++)kvadr('ram',e+.2,e+.3,z0+L*j/7-.06,z0+L*j/7+.06,7.6,15);kvadr('ram',e+.2,e+.3,z0+.25,z0+L-.25,11.2,11.4)}
   for(const z of[H.w[0],H.w[1]]){const st=z===H.w[0]?-1:1;kvadr('sklo',H.u[0]+4,H.u[1]-4,z+(st>0?0:-.2),z+(st>0?.2:0),5,15);for(let j=0;j<=16;j++){const x=H.u[0]+4+(H.u[1]-H.u[0]-8)*j/16;kvadr('ram',x-.08,x+.08,z+(st>0?.18:-.28),z+(st>0?.28:-.18),5,15)}}}
  kvadr('hangar',Dl.u[0],Dl.u[1],Dl.w[0],Dl.w[1],0,Dl.v);kvadr('plech',Dl.u[0]-.4,Dl.u[1],Dl.w[0]-.4,Dl.w[1]+.4,Dl.v,Dl.v+.4);for(let i=0;i<4;i++){const x=Dl.u[0]+6+(Dl.u[1]-Dl.u[0]-10)*i/3;kvadr('sklo',x-1.6,x+1.6,Dl.w[0]+8,Dl.w[1]-8,Dl.v+.4,Dl.v+1.3)}
  sklaS(Dl.w[0]+4,Dl.w[1]-4,Dl.u[0],1.4,3.4,30,-1);sklaS(Dl.w[0]+4,Dl.w[1]-4,Dl.u[0],5,7,30,-1)
  // osvětlovací stožáry odbavovací plochy (snímek 4. 7. 1968): vysoké v řadě u budovy, nižší s širokou hlavou na druhé straně. Počet a výšky ze snímku, místa odhad.
  const S2=V.stozary;for(const[x,z]of S2.vysoke){valec('svetla',x,z,.55,0,S2.v,7,.28);valec('kov',x,z,.9,S2.v-2.2,S2.v-2,7);kvadr('kov',x-.8,x+.8,z-.5,z+.5,S2.v,S2.v+1.5)}
  for(const[x,z]of S2.stredni){valec('svetla',x,z,.3,0,S2.vs,6,.18);kvadr('kov',x-1.6,x+1.6,z-.35,z+.35,S2.vs,S2.vs+1.2)}}
 cil=dily
 for(const[sb,kam]of[[dily,mista],[dilyS,g]])for(const k in sb){const geo=mergeGeometries(sb[k].map(x=>{for(const a of Object.keys(x.attributes))if(!['position','normal','uv'].includes(a))x.deleteAttribute(a);if(!x.attributes.uv)x.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(x.attributes.position.count*2),2));return x})),me=new T.Mesh(geo,m(k));me.castShadow=k!=='sklo'&&k!=='kov';me.receiveShadow=true;kam.add(me)}
 // ---- nápisy (P3): LETIŠTĚ PRAHA na hraně stříšky, nad dveřmi ODLET a PŘÍLET, vlevo Pošta
 const napis=(txt,sirka,vyska,s,y,q,{barva='#efeee6',font='700 150px Rockwell,"Roboto Slab","Courier New",serif',obrys='#2a2a28'}={})=>{const c=document.createElement('canvas'),x=c.getContext('2d');c.width=2048;c.height=Math.round(2048*vyska/sirka);x.font=font;const w=x.measureText(txt).width,k=Math.min(c.width*.98/w,c.height*.86/150);x.setTransform(k,0,0,k,c.width/2,c.height/2);x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=9;x.strokeStyle=obrys;x.strokeText(txt,0,8);x.fillStyle=barva;x.fillText(txt,0,8)
  const t=new T.CanvasTexture(c);texy.push(t);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const p=new T.Mesh(new T.PlaneGeometry(sirka,vyska),new T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.35,side:T.DoubleSide,toneMapped:false}));p.position.set(s,y+vyska/2,q);p.rotation.y=Math.PI;mista.add(p);return p}
 {const{q,v,napis:n}=S.striska,e=S.predsin,t={barva:'#1b1b19',obrys:'#1b1b19'};napis('LETIŠTĚ PRAHA',n.sirka,n.vyska,n.s,v+.12,q[0]+.1,t);kvadr('kov',n.s-n.sirka/2,n.s+n.sirka/2,q[0]+.08,q[0]+.12,v+.05,v+.1)
  napis('ODLET   PŘÍLET',4.4,.3,(S.striska.zavetri[0]+S.striska.zavetri[1])/2,2.82,e.q[0]-1.56,{font:'700 150px Arial,Helvetica,sans-serif',barva:'#f4f2e8',obrys:'#1a1a1a'});napis('Pošta',1.9,.46,-9.55,3.3,e.q[0]-.12,{font:'italic 700 150px Georgia,serif',barva:'#f4f2e8',obrys:'#1a1a1a'})}
 {const{s,q}=S.vez,c=document.createElement('canvas'),x=c.getContext('2d');c.width=c.height=256;x.fillStyle='#ecebe2';x.beginPath();x.arc(128,128,124,0,7);x.fill();x.strokeStyle='#222';x.lineWidth=5;x.stroke();for(let i=0;i<12;i++){const u=i/12*Math.PI*2;x.beginPath();x.moveTo(128+Math.sin(u)*100,128-Math.cos(u)*100);x.lineTo(128+Math.sin(u)*116,128-Math.cos(u)*116);x.stroke()}
  const ruc=(u,l,w)=>{x.lineWidth=w;x.beginPath();x.moveTo(128,128);x.lineTo(128+Math.sin(u)*l,128-Math.cos(u)*l);x.stroke()};ruc((17+28/60)/12*Math.PI*2,62,9);ruc(28/60*Math.PI*2,96,6)
  const t=new T.CanvasTexture(c);texy.push(t);t.colorSpace=T.SRGBColorSpace;const h=new T.Mesh(new T.CircleGeometry(.95,24),new T.MeshBasicMaterial({map:t,toneMapped:false}));h.position.set(s,14.5,q-4.56);h.rotation.y=Math.PI;mista.add(h)}
 // ---- zem: dvě desky s kresbou z nova/tools/ruzyne1968/zem68.py, stejný materiál jako dnešní zem (mokro, sníh, roční doba, stíny oblaků)
 const tex=(u,a)=>{const t=D.load(u);texy.push(t);t.colorSpace=T.SRGBColorSpace;t.anisotropy=a;return t},J=M.ZEM.jih
 const sh=new T.Shape(M.ZEM.pokryti.map(p=>new T.Vector2(p[0],-p[1])));const Sd=M.ZEM.stred,obd=r=>new T.Path([[r[0],r[2]],[r[1],r[2]],[r[1],r[3]],[r[0],r[3]]].map(p=>new T.Vector2(p[0],-p[1])));sh.holes.push(obd(Sd))
 const fg=new T.ShapeGeometry(sh);fg.rotateX(-Math.PI/2);{const p=fg.attributes.position,t=fg.attributes.uv;for(let i=0;i<p.count;i++)t.setXY(i,(p.getX(i)+3000)/6000,1-(p.getZ(i)+3000)/5400)}
 const dal=new T.Mesh(fg,D.ground(tex('/nova/r68/zem.webp',8),{far:true,wild:true,snih:1,kresba:true}));dal.receiveShadow=true;dal.position.y=.02;g.add(dal)
 // okolí areálu v kroku 1,2 m (pole, cesty, pojezdy), uprostřed díra pro desku areálu
 {const o=new T.Shape([[Sd[0],Sd[2]],[Sd[1],Sd[2]],[Sd[1],Sd[3]],[Sd[0],Sd[3]]].map(p=>new T.Vector2(p[0],-p[1])));o.holes.push(obd(J));const og=new T.ShapeGeometry(o);og.rotateX(-Math.PI/2);const p=og.attributes.position,t=og.attributes.uv;for(let i=0;i<p.count;i++)t.setXY(i,(p.getX(i)-Sd[0])/(Sd[1]-Sd[0]),1-(p.getZ(i)-Sd[2])/(Sd[3]-Sd[2]));const st=new T.Mesh(og,D.ground(tex('/nova/r68/okoli.webp',12),{far:true,wild:true,snih:1,kresba:true}));st.position.y=.02;st.receiveShadow=true;g.add(st)}
 const ng=new T.PlaneGeometry(J[1]-J[0],J[3]-J[2]);ng.rotateX(-Math.PI/2);const bl=new T.Mesh(ng,D.ground(tex('/nova/r68/jih.webp',12),{near:true,kresba:true}));ng.translate((J[0]+J[1])/2,0,(J[2]+J[3])/2);bl.position.y=.02;bl.receiveShadow=true;g.add(bl)
 // jemná kresba tam, kde divák stojí (zábrana, stání A1 a B1): 6 cm na bod, leží těsně nad deskou areálu
 {const P=M.ZEM.predni,pg=new T.PlaneGeometry(P[1]-P[0],P[3]-P[2]);pg.rotateX(-Math.PI/2);const pr=new T.Mesh(pg,D.ground(tex('/nova/r68/plocha.webp',16),{near:true,kresba:true}));pg.translate((P[0]+P[1])/2,0,(P[2]+P[3])/2);pr.position.y=.034;pr.receiveShadow=true;g.add(pr)}
 // ---- stromy: polohy z mapy 1966 (tmavé skvrnité ostrůvky), tvar a výška obecné. Dvě kreslení na všechny.
 {const V=M.ZEM.stromy||[],stred=M.bod(60,0);for(const blizko of[true,false]){const P=V.filter(p=>(Math.hypot(p[0]-stred[0],p[1]-stred[1])<650)===blizko),n=P.length;if(!n)continue
  // blízko výpraven koruny s více plochami a se stínem, dál jen dvacet trojúhelníků na strom a bez stínu
  const kg=new T.IcosahedronGeometry(1,blizko?1:0),pos=kg.attributes.position;for(let i=0;i<pos.count;i++){const h=Math.sin(pos.getX(i)*12.9+pos.getY(i)*78.2+pos.getZ(i)*37.7)*43758.5,r=1+.18*(h-Math.floor(h)-.5);pos.setXYZ(i,pos.getX(i)*r,pos.getY(i)*1.18,pos.getZ(i)*r)}kg.computeVertexNormals()
  const kor=new T.InstancedMesh(kg,new T.MeshStandardMaterial({roughness:.95,flatShading:true}),n),km=new T.InstancedMesh(new T.CylinderGeometry(.11,.16,1,blizko?5:3),m('drevo'),n),o=new T.Object3D(),c=new T.Color()
  for(let i=0;i<n;i++){const[x,z,r]=P[i],h=Math.abs(Math.sin((x+z)*12.9898)*43758.5453)%1,v=r*(1.5+.7*h);o.position.set(x,v*.42+r*.95,z);o.scale.set(r,r*(1.05+.35*h),r);o.rotation.y=h*6.28;o.updateMatrix();kor.setMatrixAt(i,o.matrix);c.setRGB(.030+.022*h,.062+.034*((h*7)%1),.020+.010*h);kor.setColorAt(i,c);o.position.set(x,v*.25,z);o.scale.set(r*.9,v*.5,r*.9);o.updateMatrix();km.setMatrixAt(i,o.matrix)}
  kor.castShadow=blizko;kor.receiveShadow=true;for(const q of[kor,km]){q.instanceMatrix.needsUpdate=true;q.computeBoundingSphere();g.add(q)}}}
 // ---- dva stožáry vpravo na F1
 for(const[x,z,v]of M.STOZARY){const s=new T.Mesh(new T.CylinderGeometry(.12,.3,v,5),m('kov'));s.position.set(x,v/2,z);g.add(s)}
 return{group:g,pryc(){g.traverse(o=>{o.geometry?.dispose();if(o.isInstancedMesh&&o!==iz)o.dispose();for(const q of[].concat(o.material||[]))q.dispose()});for(const t of texy)t.dispose();iz.dispose();g.removeFromParent()}}
}
