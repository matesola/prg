import * as T from 'three'
import {G,toScene} from './kit.js'
import {ground,vVY} from './field.js'
import {teren} from './teren.js'
// Dráhy 06/24 a 12/30: osy z ortofota. a běží po dráze od prahu 24 (12), b kolmo; příletový směr 24 a 12 je tedy +a.
export const AXIS=[[90,-1270.6,Math.atan2(3201.7,-1871.5)],[-1054.9,591.9,Math.atan2(115.6,3238.2)]]
export const run=(n,a,b=0)=>{const [u,w,t]=AXIS[n],c=Math.cos(t),s=Math.sin(t);return[u+a*c-b*s,w+a*s+b*c]},off=(n,x,z)=>{const [u,w,t]=AXIS[n],c=Math.cos(t),s=Math.sin(t);return[(x-u)*c+(z-w)*s,(z-w)*c-(x-u)*s]}
export function buildRunways(scene,load,max,P){
 const tex=(u,a)=>{const t=load(u);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(a,max);return t},mesh=(v,t,map,order)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('normal',new T.Float32BufferAttribute(v.map((q,i)=>i%3===1?1:0),3));g.setAttribute('uv',new T.Float32BufferAttribute(t,2))
  const m=Object.assign(ground(map,{near:true,wild:true}),{transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4}),o=new T.Mesh(g,m);o.receiveShadow=true;o.frustumCulled=false;o.renderOrder=order;scene.add(o);return o}
 const quad=(v,t,c,u0,v0,u1,v1)=>{for(const [i,j] of [[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]]){const p=c(i,j);v.push(p[0],0,p[1]);t.push(i?u1:u0,1-(j?v1:v0))}}
 const S=P.pas,v=[],t=[];for(const [n,a0,a1,x,wd,row] of S.q)quad(v,t,(i,j)=>run(n,i?a1:a0,j?S.hb:-S.hb),x/S.W,(row*S.row+3)/S.H,(x+wd)/S.W,(row*S.row+3+S.h)/S.H)
 const D=P.dl,q=D.K+2*D.pad,v2=[],t2=[];D.q.forEach(([u,w],k)=>{const x=k%D.n*q+D.pad,y=Math.floor(k/D.n)*q+D.pad;quad(v2,t2,(i,j)=>[u+i*D.T,w+j*D.T],x/D.W,y/D.H,(x+D.K)/D.W,(y+D.K)/D.H)})
 return[mesh(v2,t2,tex('/nova/t/pojezd.webp',8),-5),mesh(v,t,tex('/nova/t/drahy.webp',12),-4)]
}
// ---- světla: rozestupy, barvy a délky podle letecké příručky ČR, LKPR AD 2.14 (platnost podzim 2026). Směrová světla svítí jen do svého směru.
const WHITE=[1,.93,.80],RED=[1,.10,.05],GREEN=[.10,1,.42],YEL=[1,.66,.12],BLUE=[.12,.3,1]
const LEN=[3709,3240] // konce betonu na ortofotu v jednotkách modelu; jednotka je podél 06/24 1,0026 m a podél 12/30 1,0036 m (viz docs/nova.md, K06)
// [vzdálenost po dráze, osa nejbližší skříně]
export const papi=(n,e)=>n?e>0?[375,-38]:[2755,37.5]:e>0?[402,-36.5]:[3233,39]
// přibližovací řady světel: [dráha, poloha, šířka], stojany pod nimi staví vybava.js
export const RADY=[],SVETLA=[]
export function buildLights(scene,geo,lines,lampy=[]){
 const P=[],C=[],S=[],D=[],K=[];const put=(u,w,h,c,s,d=[0,0],k=0)=>{P.push(u,h+teren(u,w),w);C.push(...c);S.push(s);D.push(...d);K.push(k)}
 const R=(n,a,b,h,c,s,to=0,k=0)=>{const [u,w]=run(n,a,b),t=AXIS[n][2];put(u,w,h,c,s,[Math.cos(t)*to,Math.sin(t)*to],k)}   // to: ke které straně svítí (+1 ve směru +a)
 // x = vzdálenost od prahu ve směru přistání; e = +1 pro 24 a 12, −1 pro 06 a 30
 const at=(n,e,x)=>e>0?3+x:LEN[n]-3-x
 for(const n of [0,1])for(const e of [1,-1]){const L=LEN[n],T_=L-6
  for(let x=0;x<=T_;x+=60)for(const s of [-1,1])R(n,at(n,e,x),s*23.4,.45,x>T_-600?YEL:WHITE,1.5,-e)
  if(n===0)for(let x=15,i=0;x<T_;x+=15,i++)R(n,at(n,e,x),MIDB(at(n,e,x)),.05,x<2815?WHITE:x<3415&&i%2?WHITE:RED,.85,-e)
  for(let b=-22.5;b<=22.6;b+=3)R(n,at(n,e,-2),b,.25,GREEN,1.35,-e);for(let i=0;i<8;i++)R(n,at(n,e,T_+2),-21+i*6,.25,RED,1.35,-e)
  // křídlové příčky prahu mají 24 a 30
  if(n===0&&e>0||n===1&&e<0)for(const s of [-1,1])for(let i=0;i<5;i++)R(n,at(n,e,-2),s*(24.5+i*2.5),.35,GREEN,1.35,-e)
  // PAPI vlevo od dráhy, sestupový úhel 3°; poloha z ortofota a OpenStreetMap
  ;[3.5,3.167,2.833,2.5].forEach((g,i)=>R(n,papi(n,e)[0],papi(n,e)[1]+Math.sign(papi(n,e)[1])*i*9.1,.8,WHITE,3.2,-e,g))
 }
 // dotyková zóna jen dráha 24, 900 m
 for(let x=30;x<=900;x+=30)for(const s of [-1,1])for(const b of [9.6,11.1,12.6])R(0,at(0,1,x),s*b,.05,WHITE,.8,-1)
 // přibližovací soustavy: 24 kategorie II/III 900 m, 30 kategorie I 900 m, 06 zkrácená 480 m, 12 jednoduchá 420 m; tvar podle předpisu L14
 const bar=(n,e,x,w,m,c=WHITE)=>{RADY.push([n,at(n,e,-x),w]);for(let i=0;i<m;i++)R(n,at(n,e,-x),(i/(m-1)-.5)*w,.6,c,1.7,-e)}
 for(let x=30;x<=900;x+=30){bar(0,1,x,4,5);bar(1,-1,x,4,5);if(x<=480)bar(0,-1,x,4,5);if(x<=270)for(const s of [-1,1])for(const b of [9.6,11.1,12.6])R(0,at(0,1,-x),s*b,.6,RED,1.4,-1)}
 bar(0,1,150,24,11);bar(0,1,300,30,13);bar(1,-1,300,30,13);bar(0,-1,300,30,13);for(let x=60;x<=420;x+=60){R(1,at(1,1,-x),0,.6,WHITE,1.8,-1);RADY.push([1,at(1,1,-x),.6])};bar(1,1,300,30,11)
 // pojezdové dráhy: zelená osa a modré okraje jen tam, kde je příručka uvádí; světlo sedne na namalovanou osu
 const grid=new Map(),key=(u,w)=>Math.floor(u/3)+','+Math.floor(w/3);for(const [k,wd,ds,f] of lines)if((k==='Y'||k==='O'||k==='B')&&!ds&&wd<.35)for(let i=2;i<f.length;i+=2){const a=[f[i-2]/20,f[i-1]/20],b=[f[i]/20,f[i+1]/20],l=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.max(1,Math.ceil(l));for(let j=0;j<=m;j++){const p=[a[0]+(b[0]-a[0])*j/m,a[1]+(b[1]-a[1])*j/m],q=key(...p);grid.has(q)?grid.get(q).push(p):grid.set(q,[p])}}
 const snap=(u,w)=>{let best=[u,w],bd=2.9;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const p of grid.get(key(u+i*3,w+j*3))||[]){const d=Math.hypot(p[0]-u,p[1]-w);if(d<bd){bd=d;best=p}}return best}
 const onRun=(u,w,m)=>{const [a,b]=off(0,u,w),[c,d]=off(1,u,w);return a>-60&&a<3770&&Math.abs(b)<m||c>-60&&c<3300&&Math.abs(d)<m},near6=(u,w)=>{const [a,b]=off(0,u,w);return a>-60&&a<3770&&Math.abs(b)<130}
 const along=(p,step,o,f)=>{for(let i=2;i<p.length;i+=2){const ax=p[i-2],ay=p[i-1],dx=p[i]-ax,dy=p[i+1]-ay,L=Math.hypot(dx,dy)||1;for(let t=0;t<L;t+=step)f(...toScene(ax+dx*t/L-dy/L*o,ay+dy*t/L+dx/L*o))}},gate=(u,w)=>Math.abs(u-85)<140&&Math.abs(w+22)<128||u>200&&u<560&&w>-206&&w<158||u>300&&u<470&&w>-475&&w<-196
 const CL=new Set('A A1 B B1 B2 C D E F G H H1 J L L1 Q R Z'.split(' ')),ED=new Set('G L P Q Q1 Q5 S'.split(' '))
 for(const t of geo.taxiway)if(!t.ref||CL.has(t.ref))along(t.p,24,0,(u,w)=>{if(!gate(u,w)&&!onRun(u,w,10))put(...snap(u,w),.08,GREEN,.7)})
 const seg=[];for(const t of geo.taxiway)for(let i=2;i<t.p.length;i+=2)seg.push([...toScene(t.p[i-2],t.p[i-1]),...toScene(t.p[i],t.p[i+1])])
 const inside=(x,y)=>{if(x>-455&&x<540&&y>-420&&y<245||onRun(x,y,31))return true;for(const [a,b,c,d] of seg){const dx=c-a,dy=d-b,t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/((dx*dx+dy*dy)||1)));if(Math.hypot(x-a-dx*t,y-b-dy*t)<12.4)return true}return false}
 for(const t of geo.taxiway)for(const o of [-13,13])along(t.p,60,o,(u,w)=>{if((ED.has(t.ref)||near6(u,w))&&!inside(u,w))put(u,w,.4,BLUE,.8)})
 // obslužné a polní cesty podél drah lampy nemají
 const uDrah=(u,w)=>{const[a,b]=off(0,u,w),[c,d]=off(1,u,w);return a>-700&&a<4400&&Math.abs(b)<460||c>-700&&c<3950&&Math.abs(d)<460}
 for(const r of geo.road_major)along(r.p,38,8,(u,w)=>{if(!gate(u,w)&&!vVY(u,w))put(u,w,9,[1,.62,.28],1.8)});for(const r of geo.road_minor.slice(0,700))along(r.p,55,4,(u,w)=>{if(!gate(u,w)&&!vVY(u,w)&&!uDrah(u,w))put(u,w,7,[1,.70,.38],1.1)});for(const[u,w,f,s,r]of lampy)put(u+Math.sin(f)*(r+.4),w+Math.cos(f)*(r+.4),s===1?10.1:7.5,[1,.68,.34],1.2+.5*s)
 const g=new T.BufferGeometry();for(const [n,a,k] of [['position',P,3],['color',C,3],['size',S,1],['dir',D,2],['papi',K,1]])g.setAttribute(n,new T.Float32BufferAttribute(a,k));SVETLA.length=0;for(let i=0;i<K.length;i++)if(P[i*3+1]-teren(P[i*3],P[i*3+2])>.35&&P[i*3+1]-teren(P[i*3],P[i*3+2])<.47)SVETLA.push([P[i*3],P[i*3+2],0,C[i*3+2]>.9&&C[i*3]<.5?1:0])
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,premultipliedAlpha:true,blending:T.AdditiveBlending,uniforms:{night:G.night,px:{value:900},haze:{value:.0002}},vertexShader:`attribute float size,papi;attribute vec3 color;attribute vec2 dir;varying vec3 c;uniform float px,haze,night;
 void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;float s=size*.55*px/-p.z;gl_PointSize=clamp(s,1.6,26.);vec3 v=cameraPosition-position;vec2 h=normalize(v.xz+1e-4);float f=dot(dir,dir)>.1?smoothstep(.02,.30,dot(h,dir)):1.,on=night;vec3 k=color;
 if(papi>0.){float e=degrees(atan(v.y,length(v.xz)));k=mix(vec3(1.,.07,.04),vec3(1.,.95,.88),smoothstep(papi-.05,papi+.05,e));f=smoothstep(.93,.98,dot(h,dir));on=max(night,.45);}
 c=k*f*on*min(1.,max(s,.35)/1.6)*exp(-pow(haze*-p.z,2.));if(f<.01)gl_Position=vec4(2.,2.,2.,1.);}`,fragmentShader:'varying vec3 c;void main(){vec2 q=gl_PointCoord-.5;float d=max(0.,1.-length(q)*2.);gl_FragColor=vec4(c*(d*d*2.2+pow(d,8.)*5.),0.);}'})
 const o=new T.Points(g,m);o.frustumCulled=false;o.renderOrder=3;scene.add(o);return o
}
const MIDB=a=>.6-(a-24)/3663*.3
// ---- ukázka: přistání a vzlet na dráze 24, naše režie
const line=p=>{const c=new T.CatmullRomCurve3(p.map(q=>new T.Vector3(q[0],0,q[1])),false,'centripetal');c.arcLengthDivisions=5000;return{c,L:c.getLength()}},go=(p,s)=>{const k=Math.max(0,Math.min(1,s/p.L)),a=p.c.getPointAt(k),t=p.c.getTangentAt(k);return[a.x,a.z,t.x,t.z]}
let EXIT,ENTRY
export const CASTR=[{id:'EZS',type:'A320',air:'EZY',flight:'easyJet',run:'pristani',t0:4},{id:'RYR',type:'B738',air:'RYR',flight:'Ryanair',run:'vzlet',t0:22},{id:'DL2',type:'A320',air:'DLH',flight:'Lufthansa',run:'pristani',t0:222},{id:'UA2',type:'B77W',air:'UAE',flight:'Emirates',run:'vzlet',t0:228},{id:'BT2',type:'BCS3',air:'BTI',flight:'airBaltic',run:'pristani',t0:352}]
export function runwayPaths(geo){const D=geo.taxiway.filter(t=>t.ref==='D').map(t=>{const o=[];for(let i=0;i<t.p.length;i+=2)o.push(toScene(t.p[i],t.p[i+1]));return o}).find(o=>o.some(q=>Math.abs(off(0,...q)[1])<3)&&o.length>10);if(Math.abs(off(0,...D[0])[1])>Math.abs(off(0,...D.at(-1))[1]))D.reverse()
 const a0=off(0,...D[0])[0];EXIT=line([...Array.from({length:Math.floor((a0-60-420)/50)},(_,i)=>run(0,420+i*50,.4)),...D]);ENTRY=line([[-197,-345],...[[919.7,-204.9],[904.3,-197.7],[889.7,-192.4],[875.4,-190.2]/* oblouk z G na A podle osy z mapy, dřív jedna přímka přes okraj trávy */,[760,-190],[500,-190],[237,-190],[72,-190],[44,-188],[19,-162],[9,-131],[12.5,-99.5],[31,-62],[59,-28],[87.5,-12],[131,-1],[190,.55],[230,.55]].map(q=>run(0,...q))])}
const PRES={pristani:170,vzlet:0} // přistání, které začne na konci smyčky, v další doběhne
export function roll(c,t){
 const s={shown:false,y:0,pitch:0,beacon:true,strobe:true};t-=c.t0;if(t<0&&t+420<PRES[c.run])t+=420;if(t<0)return s;s.shown=true
 if(c.run==='pristani'){const v0=70,TA=44,A=1.32,vx=20,dist=EXIT.L
  if(t<TA){const x=(TA-t)*v0,[u,w]=run(0,420-x,.5),[p,q]=run(0,421-x,.5);return{...s,x:u,z:w,dx:p-u,dz:q-w,y:x>260?x*.0524-6.8:Math.max(0,6.8*Math.pow(x/260,1.7)),pitch:x>260?.045:.045+.05*(1-x/260),v:v0}}
  const e=t-TA,t1=(v0-vx)/A,d1=(v0*v0-vx*vx)/(2*A);let d,v;if(e<t1){d=v0*e-A*e*e/2;v=v0-A*e}else{const f=e-t1,t2=(vx-9)/.55,d2=(vx*vx-81)/1.1;if(f<t2){d=d1+vx*f-.275*f*f;v=vx-.55*f}else{d=d1+d2+9*(f-t2);v=9}}
  if(d>dist-6)return{...s,shown:false};const [x,z,dx,dz]=go(EXIT,d);return{...s,x,z,dx,dz,v,pitch:Math.max(0,.095*(1-e/3.2)),strobe:Math.abs(off(0,x,z)[1])<30}}
 const TX=ENTRY.L/10.5+6;if(t<TX){const k=t/TX,q=k<.9?k/.95:1-(1-k)*(1-k)/.19,[x,z,dx,dz]=go(ENTRY,ENTRY.L*Math.min(1,q)*.985);return{...s,x,z,dx,dz,v:9,strobe:Math.abs(off(0,x,z)[1])<30}}
 const e=t-TX-7,[x0,z0]=go(ENTRY,ENTRY.L*.985),a0=off(0,x0,z0)[0],acc=2.05,tr=37;const d=e<0?0:e<tr?acc*e*e/2:acc*tr*tr/2+76*(e-tr)+.25*(e-tr)*(e-tr),h=e-tr-3;if(h>48)return{...s,shown:false};const [x,z]=run(0,a0+d,.55),[p,q]=run(0,a0+d+1,.55)
 return{...s,x,z,dx:p-x,dz:q-z,v:e<0?0:Math.min(80,acc*e),y:h<0?0:Math.min(12*h,1.4*h*h),pitch:e<tr?0:Math.min(.24,(e-tr)*.055)}
}
