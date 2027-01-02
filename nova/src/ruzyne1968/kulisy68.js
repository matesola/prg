// Květen 1968, KULISY: zem, obě výpravny na Jihu, věž, hangáry, zábrana a Sever na dohled.
// Rozměry a míra jistoty jsou v misto.js, prameny v docs/1968-kulisy.md. Co je 'hmota', má jen obrys z mapy 1966 a hrubou výšku.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import * as M from './misto.js'
const B={obklad:0xdedbd0,sklo:0x1d2a31,strecha:0x3b3b38,plech:0x6f726c,svetla:0xaaa89d,beton:0xb4b1a5,kov:0x2c3034,drevo:0x5c5347,hangar:0xa9a596,dum:0xc4beae,vrata:0x4c5550,cervena:0xb42a20,bila:0xe9e7df,sever:0xc9c7bd,ram:0xd6d4cb,stin:0x30302e}
export function postav(D){
 const g=new T.Group(),mista=new T.Group(),texy=[];mista.position.set(M.O[0],0,M.O[1]);mista.rotation.y=M.OTOC;g.add(mista);g.name='ruzyne1968'
 const mat={},m=(k,o={})=>mat[k]||(mat[k]=new T.MeshStandardMaterial({color:B[k],roughness:.82,metalness:0,...o}))
 m('sklo',{roughness:.12,metalness:.55,envMapIntensity:1.4});
 // obklad: drobné světlé dlaždice (P3, P4), kresba spár se opakuje po metru
 {const c=document.createElement('canvas'),x=c.getContext('2d');c.width=c.height=128;x.fillStyle='#fff';x.fillRect(0,0,128,128);x.strokeStyle='rgba(96,94,86,.5)';x.lineWidth=1.4;for(let i=0;i<=5;i++){x.beginPath();x.moveTo(i*25.6,0);x.lineTo(i*25.6,128);x.moveTo(0,i*25.6);x.lineTo(128,i*25.6);x.stroke()}const t=new T.CanvasTexture(c);texy.push(t);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;m('obklad',{roughness:.5,map:t})}
m('kov',{roughness:.5,metalness:.5});m('cervena',{roughness:.45,metalness:.25})
 // ---- díly se sbírají podle materiálu a nakonec slijí, ať je kreslení málo
 const dily={},pridej=(k,geo,x=0,y=0,z=0)=>{geo.translate(x,y,z);(dily[k]||(dily[k]=[])).push(geo.index?geo.toNonIndexed():geo)}
 const kvadr=(k,s0,s1,q0,q1,y0,y1)=>{const w=s1-s0,h=y1-y0,d=q1-q0,g=new T.BoxGeometry(w,h,d),u=g.attributes.uv;for(let i=0;i<24;i++)u.setXY(i,u.getX(i)*(i<8?d:w),u.getY(i)*(i<8||i>15?h:d));pridej(k,g,(s0+s1)/2,(y0+y1)/2,(q0+q1)/2)}
 const valec=(k,s,q,r,y0,y1,n=8,r2=r)=>pridej(k,new T.CylinderGeometry(r2,r,y1-y0,n),s,(y0+y1)/2,q)
 // okna v řadě na stěně q = konst (strana +1 k ploše, −1 k městu) nebo s = konst
 const okna=(s0,s1,q,y0,y1,n,strana,podil=.58,deleni=3)=>{const d=(s1-s0)/n,z0=q+(strana>0?0:-.1),z1=q+(strana>0?.1:0);for(let i=0;i<n;i++){const c=s0+d*(i+.5),a=c-d*podil/2,b=c+d*podil/2;kvadr('sklo',a,b,q+(strana>0?0:-.06),q+(strana>0?.06:0),y0,y1);for(let j=1;j<deleni;j++){const x=a+(b-a)*j/deleni;kvadr('ram',x-.03,x+.03,z0,z1,y0,y1)}kvadr('ram',a,b,z0,z1,y0+(y1-y0)*.68-.03,y0+(y1-y0)*.68+.03);kvadr('ram',a-.05,b+.05,z0,z1,y0-.07,y0)}}
 const zabradli=(s0,s1,q0,q1,y,v=1)=>{for(const[a,b,c,d]of[[s0,s1,q0,q0],[s0,s1,q1,q1],[s0,s0,q0,q1],[s1,s1,q0,q1]]){kvadr('kov',a-.03,b+.03,c-.03,d+.03,y+v-.05,y+v);kvadr('kov',a-.02,b+.02,c-.02,d+.02,y+v*.5-.02,y+v*.5+.02);const L=Math.hypot(b-a,d-c),k=Math.max(1,Math.round(L/2));for(let i=0;i<=k;i++)kvadr('kov',a+(b-a)*i/k-.025,a+(b-a)*i/k+.025,c+(d-c)*i/k-.025,c+(d-c)*i/k+.025,y,y+v)}}
 const S=M.STAVBY
 // ---- původní budova z roku 1937: dvě podlaží, světlý obklad, plochá střecha s ochozem (P3, P4, P5)
 {const{s,q,v}=S.budova1937;kvadr('obklad',s[0],s[1],q[0],q[1],0,v);kvadr('svetla',s[0]+.3,s[1]-.3,q[0]+.3,q[1]-.3,v,v+.12);zabradli(s[0]+.2,s[1]-.2,q[0]+.2,q[1]-.2,v+.1)
  okna(s[0]+1,s[1]-1,q[1],1.1,3.1,14,1);okna(s[0]+1,s[1]-1,q[1],5.0,7.0,14,1);okna(17.5,s[1]-1,q[0],1.1,3.1,10,-1);okna(s[0]+1,s[1]-1,q[0],5.0,7.0,14,-1)
  kvadr('beton',s[0]-.05,s[1]+.05,q[0]-.05,q[1]+.05,0,.55);kvadr('beton',s[0]-.12,s[1]+.12,q[0]-.12,q[1]+.12,v-.28,v);kvadr('beton',s[0],s[1],q[1],q[1]+.5,0,.35)}
 // ---- jihovýchodní díl: tři podlaží, nahoře prosklená nástavba s přesahem střechy a terasou (P1, P4)
 {const{s,q,v,nastavba:n}=S.kridlo;kvadr('obklad',s[0],s[1],q[0],q[1],0,v);zabradli(s[0]+.2,s[1]-.2,q[0]+.2,q[1]-.2,v)
  for(const y of[1.1,4.9,8.7]){okna(s[0]+.6,s[1]-.6,q[1],y,y+2,4,1);okna(s[0]+.6,s[1]-.6,q[0],y,y+2,4,-1);const d=(q[1]-q[0])/5;for(let i=0;i<5;i++)kvadr('sklo',s[1],s[1]+.06,q[0]+d*(i+.21),q[0]+d*(i+.79),y,y+2)}
  kvadr('sklo',s[0]+1.6,s[1]-1.6,q[0]+2.4,q[1]-2.4,v,v+n-.3);kvadr('svetla',s[0]+.6,s[1]-.6,q[0]+1.2,q[1]-1.2,v+n-.3,v+n)}
 // ---- věž: hranatý dřík, dva prosklené ochozy nad sebou, střecha se zábradlím a stožáry, k městu hodiny (P3, P4)
 {const{s,q,strana:a,v,stozar}=S.vez,h=a/2;kvadr('obklad',s-h,s+h,q-h,q+h,0,12.4)
  const patro=(y0,y1,r,rb,sklo)=>{valec('beton',s,q,rb,y0-.22,y0,12);if(sklo){valec('sklo',s,q,r,y0+.9,y1-.25,12);valec('obklad',s,q,r+.04,y0,y0+.9,12);valec('obklad',s,q,r+.04,y1-.25,y1,12)}else{valec('obklad',s,q,r,y0,y1,12);for(let i=0;i<12;i++){if(i===9)continue;const u=(i+.5)/12*Math.PI*2,g=new T.BoxGeometry(1.25,1.5,.08);g.rotateY(Math.PI/2-u);pridej('sklo',g,s+Math.cos(u)*r*.972,y0+2.1,q+Math.sin(u)*r*.972)}}
   const kr=new T.TorusGeometry(rb-.08,.035,4,24);kr.rotateX(Math.PI/2);pridej('kov',kr,s,y0+1.02,q);const k2=new T.TorusGeometry(rb-.08,.025,4,24);k2.rotateX(Math.PI/2);pridej('kov',k2,s,y0+.52,q);for(let i=0;i<12;i++){const u=i/12*Math.PI*2;valec('kov',s+Math.cos(u)*(rb-.08),q+Math.sin(u)*(rb-.08),.025,y0,y0+1.02,4)}}
  patro(12.4,16.3,4.5,6.1,false);patro(16.3,19.9,3.9,5.3,true);valec('svetla',s,q,4.4,19.9,20.2,12);valec('beton',s,q,1.1,20.2,21.3,8)
  const kr=new T.TorusGeometry(4.2,.03,4,24);kr.rotateX(Math.PI/2);pridej('kov',kr,s,21.25,q);for(let i=0;i<10;i++){const u=i/10*Math.PI*2;valec('kov',s+Math.cos(u)*4.2,q+Math.sin(u)*4.2,.025,20.2,21.25,4)}
  valec('kov',s,q,.09,21.3,stozar,5,.03);valec('kov',s+2.6,q-1.5,.05,20.2,25.2,4,.02);valec('kov',s-2.4,q+1.8,.05,20.2,24.4,4,.02)
  // příhradové stožáry u věže (P3): čtyři tenké nohy, výplň se neřeší
  for(const[x,z,vy]of[[s-7.5,q-9,17],[s+9.5,q-9,15.5]])for(const[a,b]of[[-.35,-.35],[.35,-.35],[.35,.35],[-.35,.35]])valec('kov',x+a,z+b,.035,S.budova1937.v,S.budova1937.v+vy,4,.012)}
 // ---- zahraniční výpravna: klenutá hala z přístavby 1957 a 1958, čela prosklená (P3, P5)
 {const{s,q,bok,vrchol}=S.zahranicni,a=(s[1]-s[0])/2,r=vrchol-bok,Rk=(a*a+r*r)/(2*r),cy=vrchol-Rk,u0=Math.asin(a/Rk),n=20,sc=(s[0]+s[1])/2
  kvadr('bila',s[0],s[1],q[0],q[1],0,bok)
  const P=[],bodK=i=>{const u=-u0+2*u0*i/n;return[sc+Math.sin(u)*Rk,cy+Math.cos(u)*Rk]};for(let i=0;i<n;i++){const[x0,y0]=bodK(i),[x1,y1]=bodK(i+1);P.push(x0,y0,q[0],x0,y0,q[1],x1,y1,q[1],x0,y0,q[0],x1,y1,q[1],x1,y1,q[0])}
  const kl=new T.BufferGeometry();kl.setAttribute('position',new T.Float32BufferAttribute(P,3));kl.computeVertexNormals();kl.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));pridej('svetla',kl)
  // čela: prosklená výseč pod klenbou se světlým rámem
  for(const[z,st]of[[q[1],1],[q[0],-1]]){const sh=new T.Shape();sh.moveTo(s[0]-sc+.5,bok);for(let i=1;i<n;i++){const[x,y]=bodK(i);sh.lineTo(x-sc,y-.35)}sh.lineTo(s[1]-sc-.5,bok);const c=new T.ShapeGeometry(sh);if(st<0)c.rotateY(Math.PI);pridej('sklo',c,sc,0,z+st*.05)
   for(let i=1;i<7;i++)kvadr('bila',s[0]+(s[1]-s[0])*i/7-.09,s[0]+(s[1]-s[0])*i/7+.09,z+st*.04,z+st*.1,bok,cy+Math.sqrt(Math.max(0,Rk*Rk-(s[0]+(s[1]-s[0])*i/7-sc)**2))-.3)}
  okna(s[0]+1,s[1]-1,q[1],.9,3.9,7,1,.8)}
 // ---- k ploše (P4, P5): přízemní prosklený přístavek s terasou před budovou 1937 a nízká tmavá stříška před halou. Rozměry jsou odhad.
 {const p=S.pristavek,k=S.striskaPlocha;kvadr('bila',p.s[0],p.s[1],p.q[0],p.q[1],0,p.v);okna(p.s[0]+.4,p.s[1]-.4,p.q[1],.9,p.v-.5,9,1,.86,2);kvadr('beton',p.s[0]-.15,p.s[1]+.15,p.q[0],p.q[1]+.25,p.v,p.v+.16);zabradli(p.s[0],p.s[1],p.q[0]+.1,p.q[1]+.1,p.v+.16)
  kvadr('strecha',k.s[0],k.s[1],k.q[0],k.q[1],k.v-.28,k.v);for(let x=k.s[0]+.8;x<k.s[1];x+=6.1)kvadr('kov',x-.07,x+.07,k.q[1]-.5,k.q[1]-.36,0,k.v-.28)
  // dveře haly k letadlům, odsud vede pěší cesta
  kvadr('stin',-16.2,-11.8,S.zahranicni.q[1],S.zahranicni.q[1]+.07,0,2.6);kvadr('ram',-14.04,-13.96,S.zahranicni.q[1],S.zahranicni.q[1]+.1,0,2.6)}
 // ---- lampy se dvěma rameny na parkovišti (P3), poloha odhad
 for(const[x,z]of M.LAMPY){const[ls,lq]=M.sq(x,z);valec('kov',ls,lq,.09,0,8.6,6,.06);kvadr('kov',ls-1.5,ls+1.5,lq-.04,lq+.04,8.5,8.58);for(const e of[-1.5,1.5])kvadr('svetla',ls+e-.32,ls+e+.32,lq-.14,lq+.14,8.36,8.5)}
 // ---- veřejná strana (P3): plochá stříška s přesahem přes halu i kus původní budovy, prosklený vstup, nápis na hraně
 {const{s,q,v}=S.striska,s1=17;kvadr('strecha',s[0],s1,q[0],q[1]+.2,v-.35,v);okna(s[0]+.6,s1-.6,q[1],.7,v-.5,30,-1,.94,1);kvadr('bila',0,s1,q[1],S.budova1937.q[0],0,v-.35)
  for(let x=s[0]+1;x<s1;x+=7.2)kvadr('beton',x-.14,x+.14,q[0]+.5,q[0]+.78,0,v-.35)
  kvadr('beton',s[0]-2,s1+2,q[0]-1.2,q[1],0,.14)}
 // ---- nízké provizorní stavby na severozápad: jen hmota
 {const{s,q,v}=S.provizoria;kvadr('drevo',s[0],s[1],q[0],q[1],0,v-.5);kvadr('strecha',s[0]-.3,s[1]+.3,q[0]-.3,q[1]+.3,v-.5,v)}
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
 for(const k in dily){const geo=mergeGeometries(dily[k].map(x=>{for(const a of Object.keys(x.attributes))if(!['position','normal','uv'].includes(a))x.deleteAttribute(a);if(!x.attributes.uv)x.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(x.attributes.position.count*2),2));return x})),me=new T.Mesh(geo,m(k));me.castShadow=k!=='sklo'&&k!=='kov';me.receiveShadow=true;mista.add(me)}
 // ---- nápisy (P3): LETIŠTĚ PRAHA na hraně stříšky, nad dveřmi ODLET a PŘÍLET, vlevo Pošta
 const napis=(txt,sirka,vyska,s,y,q,{barva='#efeee6',font='700 150px Rockwell,"Roboto Slab","Courier New",serif',obrys='#2a2a28'}={})=>{const c=document.createElement('canvas'),x=c.getContext('2d');c.width=2048;c.height=Math.round(2048*vyska/sirka);x.font=font;const w=x.measureText(txt).width,k=Math.min(c.width*.98/w,c.height*.86/150);x.setTransform(k,0,0,k,c.width/2,c.height/2);x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=9;x.strokeStyle=obrys;x.strokeText(txt,0,8);x.fillStyle=barva;x.fillText(txt,0,8)
  const t=new T.CanvasTexture(c);texy.push(t);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const p=new T.Mesh(new T.PlaneGeometry(sirka,vyska),new T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.35,side:T.DoubleSide,toneMapped:false}));p.position.set(s,y+vyska/2,q);p.rotation.y=Math.PI;mista.add(p);return p}
 {const{q,v}=S.striska;napis('LETIŠTĚ PRAHA',15.5,1.3,-9.6,v+.02,q[0]+.12);napis('ODLET   PŘÍLET',4.6,.32,-11.5,v-1.0,q[1]-.12,{font:'700 150px Arial,Helvetica,sans-serif',barva:'#f4f2e8',obrys:'#1a1a1a'});napis('Pošta',2.4,.5,2.4,v-1.05,q[1]-.12,{font:'italic 700 150px Georgia,serif',barva:'#f4f2e8',obrys:'#1a1a1a'})}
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
 // ---- Sever na dohled: skoro hotová budova a dílenský hangár jako hmoty, dva stožáry podle F1
 const hm=(P,v,k)=>{const xs=P.map(p=>p[0]),zs=P.map(p=>p[1]),b=new T.Mesh(new T.BoxGeometry(Math.max(...xs)-Math.min(...xs),v,Math.max(...zs)-Math.min(...zs)),m(k));b.position.set((Math.max(...xs)+Math.min(...xs))/2,v/2,(Math.max(...zs)+Math.min(...zs))/2);b.castShadow=b.receiveShadow=true;g.add(b)}
 hm(M.SEVER.budova,M.SEVER.v,'sever');hm(M.SEVER.hangar,M.SEVER.vh,'hangar')
 for(const[x,z,v]of M.STOZARY){const s=new T.Mesh(new T.CylinderGeometry(.12,.3,v,5),m('kov'));s.position.set(x,v/2,z);g.add(s)}
 return{group:g,pryc(){g.traverse(o=>{o.geometry?.dispose();if(o.isInstancedMesh&&o!==iz)o.dispose();for(const q of[].concat(o.material||[]))q.dispose()});for(const t of texy)t.dispose();iz.dispose();g.removeFromParent()}}
}
