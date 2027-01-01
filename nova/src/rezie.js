import * as T from 'three'
import {V,clamp} from './kit.js'
import {run,off} from './runway.js'
import {VEZ} from './terminal.js'
// Tower Mode: režie nad tím, co se na letišti opravdu děje. Kamera nic nepřidává, jen si vybírá, na co se dívat.
// Přistání: spotter u dráhy s dlouhým sklem, pak doprovod po pojezdovkách až na stání. Když je klid, projíždí letištěm.
const LEN=[3711,3241],TD=380,EYE=V(330.6,43.7+VEZ,-124.4),deg=180/Math.PI,rad=Math.PI/180
const AX=[0,1].map(n=>{const a=run(n,0),b=run(n,1),c=run(n,0,1);return{u:b[0]-a[0],w:b[1]-a[1],nu:c[0]-a[0],nw:c[1]-a[1]}})
// Výšková mapa letiště: jednou se vykreslí shora a pak se z ní levně pozná, jestli kameře něco nestojí ve výhledu.
const X0=-420,Z0=-780,S0=1140,N=570
function heights(R,S,hide){
 const m=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:`varying float h;void main(){vec4 p=vec4(position,1.);
 #ifdef USE_INSTANCING
 p=instanceMatrix*p;
 #endif
 p=modelMatrix*p;h=p.y;gl_Position=projectionMatrix*viewMatrix*p;}`,fragmentShader:'varying float h;void main(){float q=clamp(h/64.,0.,.9999)*255.;gl_FragColor=vec4(floor(q)/255.,fract(q),0.,1.);}'})
 const c=new T.OrthographicCamera(-S0/2,S0/2,S0/2,-S0/2,1,140),t=new T.WebGLRenderTarget(N,N,{magFilter:T.NearestFilter,minFilter:T.NearestFilter}),off=[];c.position.set(X0+S0/2,120,Z0+S0/2);c.up.set(0,0,-1);c.lookAt(X0+S0/2,0,Z0+S0/2);c.updateMatrixWorld()
 S.traverse(o=>{if(o.visible&&(o.isPoints||o.isLine||o.isSprite||hide.has(o)||o.isMesh&&o.renderOrder>=6)){off.push(o);o.visible=false}})
 const col=R.getClearColor(new T.Color()),al=R.getClearAlpha(),old=S.overrideMaterial,px=new Uint8Array(N*N*4),H=new Float32Array(N*N),need=R.shadowMap.needsUpdate;R.shadowMap.needsUpdate=false
 S.overrideMaterial=m;R.setRenderTarget(t);R.setClearColor(0,1);R.clear();R.render(S,c);R.readRenderTargetPixels(t,0,0,N,N,px);R.setRenderTarget(null);S.overrideMaterial=old;R.setClearColor(col,al);R.shadowMap.needsUpdate=need;for(const o of off)o.visible=true;t.dispose();m.dispose()
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=((N-1-j)*N+i)*4;H[j*N+i]=(px[k]+px[k+1]/255)/255*64}
 const at=(x,z)=>{const i=Math.floor((x-X0)/S0*N),j=Math.floor((z-Z0)/S0*N);return i<0||j<0||i>=N||j>=N?0:H[j*N+i]}
 // skip0 a skip1: kus paprsku u kamery a u letadla se nepočítá
 return{at,clear(a,b,skip0=1,skip1=14){const d=a.distanceTo(b),n=Math.ceil(d/2.5);let hit=0;for(let i=0;i<=n;i++){const s=d*i/n;if(s<skip0||s>d-skip1)continue;const k=i/n;if(at(a.x+(b.x-a.x)*k,a.z+(b.z-a.z)*k)>a.y+(b.y-a.y)*k-.2&&++hit>1)return false}return true}}
}
// úhly doprovodu: směr od nosu (vpravo kladně), vzdálenost v délkách letadla, výška v délkách + metry, šířka obrazu v délkách
const UHLY=[{a:150,r:1.5,h:.10,m:1.4},{a:-36,r:1.6,h:.02,m:2},{vez:1},{a:-152,r:2.1,h:.62,m:2},{a:94,r:3.1,h:.03,m:2,s:1.75},{a:178,r:1.35,h:.05,m:2.4},{a:28,r:1.9,h:.16,m:2},{a:-98,r:2.6,h:.10,m:3,s:1.75}]
const STANI=[{a:-148,r:1.75,h:.42,m:2},{a:146,r:1.6,h:.10,m:1.6},{vez:1},{a:-118,r:2.0,h:.55,m:3},{a:168,r:1.9,h:.62,m:4}]
export function buildRezie(w){
 const {C,S,R,planes,orbit}=w;let on=false,T0=0,shot=null,want=null,tick=0,H=null,ui=0,wi=0,pause=0,lock=null,guest=null;const TR=new Map(),P=V(),A=V()
 const f0=V()
 // ---- kdo se jak hýbe: jen z polohy ve scéně, takže platí pro živý provoz i pro ukázku
 function track(dt){for(const k of [...TR.keys()])if(!planes.get(k)?.visible)TR.delete(k)
  for(const [k,p] of planes){if(!p?.visible)continue;const o=p.position;let q=TR.get(k);if(!q){TR.set(k,q={k,x:o.x,y:o.y,z:o.z,vx:0,vy:0,vz:0,s:0,acc:0,still:0,age:0,ph:''});continue}
   const dx=(o.x-q.x)/dt,dy=(o.y-q.y)/dt,dz=(o.z-q.z)/dt;q.x=o.x;q.y=o.y;q.z=o.z;q.age+=dt;if(Math.hypot(dx,dz)>330){q.vx=q.vz=q.vy=0;q.age=0;continue}
   const a=1-Math.exp(-dt/.7),s0=q.s;q.vx+=(dx-q.vx)*a;q.vy+=(dy-q.vy)*a;q.vz+=(dz-q.vz)*a;q.s=Math.hypot(q.vx,q.vz);q.acc+=((q.s-s0)/dt-q.acc)*(1-Math.exp(-dt/2));q.sp=(q.sp||q.s)+(q.s-(q.sp||q.s))*(1-Math.exp(-dt/4));q.still=q.s<.5?q.still+dt:0;q.ph=phase(p,q,k)}}
 function phase(p,q,k){
  const zr=w.trend(k)??q.acc,vr=w.vr(k);if(q.start&&p.position.y<=1.2&&q.s<3)q.start=false;if(q.ph==='couva'||q.still>240)q.arr=false
  if(q.age<1.6)return'';const y=p.position.y,air=y>1.2;f0.set(0,0,-1).applyQuaternion(p.quaternion);let rw=null
  for(let n=0;n<2;n++){const [a,b]=off(n,p.position.x,p.position.z),h=air&&q.s>20?(q.vx*AX[n].u+q.vz*AX[n].w)/q.s:f0.x*AX[n].u+f0.z*AX[n].w,d=h<0?-1:1;if(Math.abs(h)<.965)continue
   const to=d>0?TD-a:a-(LEN[n]-TD);if(air?!q.took&&!q.start&&vr<250&&q.vy<(q.ph==='finale'?3.5:.8)&&to>-1100&&to<9000&&Math.abs(b)<50+Math.max(0,to)*.05&&y<75+Math.max(0,to)*.09:Math.abs(b)<30&&a>-60&&a<LEN[n]+60)if(!rw||Math.abs(b)<Math.abs(rw.b))rw={n,d,a,b,to}}
  q.rw=rw;if(air){if(rw){q.arr=true;q.tt=Math.max(0,rw.to)/Math.max(45,q.sp);if(q.tt<36)q.blizko=true;return'finale'}if(q.start||q.took){q.took=true;return y<650?'stoupa':'pryc'}return'pryc'}
  if(rw&&q.s>7&&zr>.55){q.start=true;q.arr=false}if(q.start)return q.s>6?'start':rw?'ceka':'jede';if(q.arr&&q.s>25)return'dojezd';if(rw){if(!q.arr&&q.s>14&&zr<-.45)q.arr=true;if(q.arr)return q.s>9?'dojezd':q.s>1.2?'jede':'stoji';if(q.s<2.5)return'ceka';return'jede'}
  if(q.s>2.5)q.jel=q.vx*f0.x+q.vz*f0.z>0;if(q.jel&&q.still>1&&w.stand(q.k)){q.arr=true;q.jel=false}if(q.s>1.1)return q.vx*f0.x+q.vz*f0.z<0?'couva':'jede';return'stoji'}
 function score(k,q){const c=q.x>-650&&q.x<720&&q.z>-950&&q.z<420||q.arr?0:-14,g=k===guest?4:0
  switch(q.ph){case'finale':return q.blizko?100-Math.min(q.tt,36)*.15:-1;case'dojezd':return 90;case'start':return 88;case'stoupa':return q.y<260?78:-1;case'ceka':return q.still<90?56+g:-1;case'couva':return 48+g+c;case'jede':return(q.arr?52:44)+g+c;case'stoji':return q.arr&&q.still<75?54+g:-1}return-1}
 // výhled na střed, příď i záď letadla
 const vidi=(c,p,f,s0=1)=>{const L=len(p),b=mid(p,V());return[0,.42,-.42].every(k=>H.clear(c,V(b.x+f.x*L*k,b.y,b.z+f.z*L*k),s0,k?6:L*.5))}
 const cast=()=>[...TR].map(([k,q])=>({k,q,s:score(k,q)})).sort((a,b)=>b.s-a.s)
 // ---- záběry
 const port=()=>C.aspect<1,lens=(d,vw,lo=4.6)=>clamp(2*Math.atan(vw/C.aspect/2/Math.max(d,1))*deg,lo,w.base()),plan=k=>planes.get(k),len=p=>p.userData.L||38
 function spot(k){const p=plan(k),q=TR.get(k),{n,d,a}=q.rw,at=q.ph==='finale'?(d>0?TD+30:LEN[n]-TD-30):clamp(a+d*950,150,LEN[n]-150),sun=w.sun(),x=AX[n];let side=sun.y>.05?Math.sign(sun.x*x.nu+sun.z*x.nw)||1:0;const c0=run(n,at);if(!side)side=(c0[0]-150)*x.nu+(c0[1]+150)*x.nw>0?1:-1
  const pos=[side,-side].map(s=>{const c=run(n,at,s*92);return V(c[0],2.7,c[1])}),c=pos.find(c=>H.at(c.x,c.z)<1&&H.clear(c,V(c0[0],3,c0[1]),2,6))||pos[0];return{kind:'spot',k,c,max:150,min:6,fov:0}}
 function uhel(p,o,f,out){const L=len(p),m=port()?1.55:1,a=o.a*rad,c=Math.cos(a),s=Math.sin(a),r=o.r*L*m;return out.set(p.position.x+(f.x*c-f.z*s)*r,p.position.y+o.h*L*m+o.m,p.position.z+(f.z*c+f.x*s)*r)}
 const mid=(p,out)=>out.copy(p.position).setY(p.position.y+(p.userData.tpl?.HH||11)*.36)
 function vez(p){const b=mid(p,V()),d=V(b.x-EYE.x,0,b.z-EYE.z),l=d.length();if(l<130||l>1250)return null;const c=EYE.clone().addScaledVector(d,7.5/l);return H.clear(c,b,8,len(p)*.5)?c:null}
 function follow(k,list=UHLY){const p=plan(k),f=V(0,0,-1).applyQuaternion(p.quaternion);for(let i=0;i<list.length;i++){const o=list[(ui+i)%list.length];if(o.vez){if(p.position.y>300)continue;const c=vez(p),q=TR.get(k),za=mid(p,V());if(q){za.x+=q.vx*9;za.z+=q.vz*9}if(!c||!H.clear(c,za,8,4))continue;ui+=i+1;return{kind:'vez',k,c,max:17,min:5,fov:0}}
   const c=uhel(p,o,f,V());if(H.at(c.x,c.z)>c.y-1.2||!vidi(c,p,f))continue;const q=TR.get(k);if(q&&q.s>1&&[4,8,12].some(t=>H.at(c.x+q.vx*t,c.z+q.vz*t)>c.y-1.2))continue;ui+=i+1;return{kind:'jede',k,o:{...o},f,max:15+i%3*2,min:4,turn:(ui%2?1:-1)*(o.vez?0:1.1),list}}
  ui++;return{kind:'jede',k,o:{a:165,r:1.8,h:1.05,m:8},f,max:12,min:4,turn:1,list}}
 function make(k){const q=TR.get(k);guest=q.ph==='pryc'?null:k;if((q.ph==='finale'||q.ph==='start'&&q.s>26)&&q.rw)return spot(k);if(q.ph==='start'||q.ph==='ceka'){const s=follow(k,[{a:172,r:1.5,h:.07,m:2.6},{a:150,r:1.6,h:.12,m:2}]);s.start=1;s.max=q.ph==='ceka'?26:40;return s}
  if(q.ph==='stoji'){const s=follow(k,STANI);s.stani=1;s.max=34;return s}return follow(k)}
 // když se nic nehýbe: pomalá jízda po místech, občas zblízka u stojícího letadla
 function wide(){wi++;if(wi%3===0){const l=[...TR].filter(([k,q])=>q.ph==='stoji'&&w.stand(k));if(l.length){const s=follow(l[(wi/3|0)%l.length][0],STANI);s.klid=1;s.max=18;return s}}
  // drobnosti, které se zrovna dějí (drobnosti.js): zblízka, každý druhý klidný záběr
  if(wi%2){const d=w.deje();if(d.length){const m=d[(wi/2|0)%d.length];return{kind:'dej',m,max:17,min:5}}}
  const L=w.places(),m=L[(wi-(wi/3|0))%L.length],[p,t]=m.v.map(q=>V(...q));return{kind:'misto',m,p,t,max:19,min:3,turn:wi%2?1:-1}}
 const cut=s=>{if(!s)return;want={s,at:T0+(w.still?0:.34)};w.fade(true)}
 function decide(){if(want)return;const l=cast(),b=l[0]?.s>0?l[0]:null,c=shot?.k?l.find(a=>a.k===shot.k):null
  if(!shot)return cut(b?make(b.k):wide());const age=shot.age,live=c&&c.s>0
  if(b&&b.k!==shot.k&&b.s>=78&&age>5&&(!live||b.s>c.s+14))return cut(make(b.k));if(b&&!live&&age>shot.min)return cut(make(b.k))
  let over=age>shot.max||shot.over&&age>Math.min(shot.min,2);if(shot.hned||shot.k&&!plan(shot.k)?.visible)over=true
  if(c){const q=c.q;if(shot.kind==='spot'){const d=plan(shot.k).position.distanceTo(shot.c);if(q.arr&&q.ph!=='finale'&&(d>760||q.s<21)||q.took&&(d>1900||q.y>260)||q.ph==='pryc'||q.ph==='jede'||q.ph==='stoji')over=true}
   if(shot.start&&q.ph==='start'&&q.s>31)over=true;if(!shot.stani&&!shot.klid&&q.ph==='stoji'&&w.stand(shot.k)&&q.still>2&&age>shot.min)over=true}
  if(!over)return;if(live&&(!b||c.s>=b.s-10))return cut(make(c.k));cut(b&&b.k!==shot.k?make(b.k):wide())}
 function frame(dt){const s=shot,b=w.base();s.age+=dt;let fov=b
  if(s.kind==='misto'){const k=w.still?0:s.turn*(s.age-s.max/2)*.0085;A.copy(s.p).sub(s.t).applyAxisAngle(V(0,1,0),k).multiplyScalar(w.still?1:1.03-.0028*s.age);C.position.copy(s.t).add(A);orbit.target.copy(s.t)}
  else if(s.kind==='dej'){const m=s.m;C.position.set(...m.p());A.set(...m.t());s.aim=s.aim?s.aim.lerp(A,1-Math.exp(-dt*3)):A.clone();orbit.target.copy(s.aim);fov=m.f*(port()?1.5:1)}
  else{const p=plan(s.k);if(!p?.visible){s.over=true;return}const L=len(p),q=TR.get(s.k);mid(p,P)
   if(s.kind==='jede'){f0.set(0,0,-1).applyQuaternion(p.quaternion);s.f.lerp(f0,1-Math.exp(-dt/1.7)).normalize();if(!w.still)s.o.a+=s.turn*dt;uhel(p,s.o,s.f,C.position);C.position.y=Math.max(C.position.y,1.4);orbit.target.copy(P);if(s.o.s)fov=lens(C.position.distanceTo(P),L*(port()?1.4:s.o.s))
    s.t=(s.t||0)+dt;if(s.t>.4){s.t=0;const bad=H.at(C.position.x,C.position.z)>C.position.y-.8||!vidi(C.position,p,f0);s.bad=bad?(s.bad||0)+1:0;if(s.bad>2)s.over=true;if(H.at(C.position.x,C.position.z)>C.position.y)s.hned=true}}
   else{C.position.copy(s.c);const d=s.c.distanceTo(P),vw=L*(port()?1.5:2.05);const v0=vw/C.aspect,hv=s.kind==='spot'?Math.max(v0,Math.min(1.44*P.y,v0*2.2)):v0;fov=lens(d,hv*C.aspect,s.kind==='vez'?6.5:4.6);if(s.fov)fov=s.fov+(fov-s.fov)*(1-Math.exp(-dt*2.6));s.fov=fov;const lead=q&&q.s>4?.09*d*2*Math.tan(fov*rad/2)*C.aspect/q.s:0;P.x+=(q?.vx||0)*lead;P.z+=(q?.vz||0)*lead;{const v=2*d*Math.tan(fov*rad/2);const u=P.y+(port()?.11*v:0);P.y=s.kind==='spot'?Math.min(u,Math.max(.40*v,P.y-.30*v)):u}s.aim=s.aim?s.aim.lerp(P,1-Math.exp(-dt*9)):P.clone();orbit.target.copy(s.aim)
    if(s.kind==='vez'){s.t=(s.t||0)+dt;if(s.t>.5){s.t=0;s.bad=H.clear(s.c,mid(p,A),8,L*.5)?0:(s.bad||0)+1;if(s.bad>2)s.over=true}}}}
  w.fov(fov);C.lookAt(orbit.target)}
 function caption(){const s=shot;if(!s)return;const q=s.k&&TR.get(s.k);w.cap(s.k?{k:s.k,ph:s.klid?'stoji':q?.ph,tt:q?.tt,arr:q?.arr,st:w.stand(s.k),vez:s.kind==='vez'}:{m:s.m})}
 async function awake(){try{if(on&&!lock&&!document.hidden){lock=await navigator.wakeLock.request('screen');lock.addEventListener('release',()=>lock=null);if(!on){lock.release();lock=null}}return true}catch{lock=null;return false}}
 document.addEventListener('visibilitychange',()=>{if(on)awake()})
 // od záběru k ruční kameře: střed otáčení se vrátí na dosah
 const release=()=>{const d=C.position.distanceTo(orbit.target);if(d>420)orbit.target.sub(C.position).multiplyScalar(420/d).add(C.position)}
 return{kdo(dt){if(!on)track(dt);return[...TR].map(([k,q])=>({k,q}))},get on(){return on},get manual(){return on&&pause>T0},get calm(){return on&&!want&&shot?.kind==='misto'&&pause<=T0},
  async start(){if(on)return;on=true;H||=heights(R,S,new Set([...planes.values()].filter(Boolean)));T0=0;shot=want=guest=null;pause=0;tick=1;wi=Math.floor(Math.random()*6);return awake()},
  stop(){if(!on)return;on=false;want=null;w.fade(false);release();shot=null;lock?.release().catch(()=>{});lock=null},
  touch(){if(!on)return;if(pause<=T0)release();pause=T0+15;want=null;shot=null;w.fade(false);w.cap({rucne:1})},
  // vrací true, když kameru vede režie
  step(dt){if(!on)return false;T0+=dt;track(dt);if(pause>T0)return false;if(want&&T0>=want.at){shot=want.s;shot.age=0;want=null;frame(0);if(shot.over)shot=null;else caption();w.fade(false);tick=0}
   else if(shot)frame(dt);tick+=dt;if(tick>.5){tick=0;decide();if(!want)caption()}return!!shot},
  get info(){return{T0,kind:shot?.kind,k:shot?.k,age:shot?.age,o:shot?.o,m:shot?.m?.n,ph:shot?.k&&TR.get(shot.k)?.ph,fov:C.fov,all:cast().map(a=>[a.k,a.q.ph,+a.s.toFixed(1),+a.q.s.toFixed(1),Math.round(a.q.y),a.q.tt?Math.round(a.q.tt):0])}},TR,get H(){return H}}
}
