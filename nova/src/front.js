import * as T from 'three'
import {V,Kit,MAT as M,mix} from './kit.js'
import {TM,DECK} from './terminal.js'
// Před Terminálem 1: vozovka estakády s nájezdem od severu, lávky a stříška hotelu. Trasa a výška nájezdu jsou z DMP, © ČÚZK.
const RAMP=[[-101,379,DECK],[-409,379,DECK],[-420,379.6,6],[-430,381,5.5],[-440,382.3,4.9],[-450,383.6,4.2],[-460,385.1,3.4],[-470,386.7,2.55],[-480,388.3,1.75],[-490,390.3,1],[-500,392.8,.42],[-511,396,.03]]
export const najezd=w=>{for(let i=1;i<RAMP.length;i++)if(w>=RAMP[i][0]){const a=RAMP[i-1],b=RAMP[i],t=(w-a[0])/(b[0]-a[0]);return[mix(a[1],b[1],t),mix(a[2],b[2],t)]}return RAMP[RAMP.length-1].slice(1)}
const at=najezd
function deck(scene,k,ground,tex){
 const HW=3.15,P=[],U=[],I=[],ws=[];for(let w=-101;w>-511;w-=5)ws.push(w);ws.push(-511)
 // vzor vozovky leží v textuře pod garážemi: u 440 až 446,3, w −466 až −406, opakuje se po 60 m
 for(let i=0;i<ws.length-1;i++){const n=P.length/3,v=-466+((ws[i]+1001)%60+60)%60,V1=v-(ws[i]-ws[i+1]),s=V1<-466.01?60:0;for(const [w,t] of [[ws[i],v+s],[ws[i+1],V1+s]]){const [u,y]=at(w);for(const e of [-1,1]){P.push(u+e*HW,y+.05,w);U.push((443-300+e*HW)/170,1-(t+470)/270)}}I.push(n,n+1,n+2,n+1,n+3,n+2)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();if(g.attributes.normal.getY(0)<0){for(let i=0;i<I.length;i+=3)[I[i],I[i+1]]=[I[i+1],I[i]];g.setIndex(I);g.computeVertexNormals()}
 const o=new T.Mesh(g,ground(tex,{near:true,raised:true}));o.receiveShadow=true;scene.add(o)
 for(let i=0;i<ws.length-1;i++){const [w,z]=[ws[i],ws[i+1]];if(z>-420)continue;const [u,y]=at(w),[x,q]=at(z),m=(y+q)/2
  for(const e of [-1,1]){const b=V(u+e*(HW+.15),y,w),a=V(x+e*(HW+.15),q,z);k.bar(TM.deckZ,a.clone().setY(q+.35),b.clone().setY(y+.35),.3,1.1);if(m>.15)k.bar(TM.deckZ,a.clone().setY(q/2-.05),b.clone().setY(y/2-.05),.28,m<3.2?m:.01);k.bar(TM.navy,a.clone().setY(q+1.2),b.clone().setY(y+1.2),.08)}
  if(m>=3.2){k.bar(TM.deckZ,V(x,q-.5,z),V(u,y-.5,w),HW*2,.9);if(i%3===0)k.cyl(TM.column,u,(y-1)/2,w,.7,.7,y-1,20)}}
}
export function buildFront(scene,{ground,tex}){
 const k=new Kit(),g=new T.Group();deck(scene,k,ground,tex)
 const glazed=(x0,x1,z0,z1,y)=>{ // krytá lávka napříč: podlaha, modré rámy, zelené sklo střechy
  const L=x1-x0,c=(x0+x1)/2,m=(z0+z1)/2,w=z1-z0;k.box(TM.deck,c,y-.3,m,L,.55,w);k.box(TM.canopy,c,y+3,m,L,.05,w+.3);for(const z of [z0,z1]){k.box(TM.navy,c,y+1.1,z,L,.06,.06);k.box(TM.navy,c,y+2.92,z,L,.12,.1);k.box(M.bridgeGlass,c,y+.6,z,L,.95,.03)}for(let x=x0+.3;x<=x1;x+=2.4){for(const z of [z0,z1])k.box(TM.navy,x,y+1.45,z,.1,2.9,.1);k.box(TM.navy,x,y+2.95,m,.1,.14,w)}k.box(M.lampLow,c,y+2.8,m,L*.9,.04,.14)}
 glazed(386.3,398.6,-369.4,-365.5,DECK);glazed(386.3,403.4,-249.8,-245.6,DECK);k.cyl(TM.column,395.6,2.8,-247.7,.45,.45,5.6,18)
 // dál k hotelu je lávka otevřená a širší
 {const p=[[403.4,-249.8,-245.6],[409,-251,-245.8],[420,-251.8,-246]];for(let i=0;i<2;i++){const [a,c,d]=p[i],[b,e,f]=p[i+1];k.box(TM.deck,(a+b)/2,DECK-.3,(c+d+e+f)/4,b-a+.02,.55,((d-c)+(f-e))/2);for(const [q,r] of [[c,e],[d,f]]){k.bar(TM.navy,V(a,DECK+1.1,q),V(b,DECK+1.1,r),.07);k.bar(M.bridgeGlass,V(a,DECK+.55,q),V(b,DECK+.55,r),.03,.95)}}for(const u of [406,414])k.cyl(TM.column,u,2.8,-248.6,.4,.4,5.6,18)}
 // stříška před hotelem a chodník od haly k zastávkám
 k.box(TM.canopy,417.4,4.9,-266.7,4.9,.06,29);for(let z=-281;z<=-252;z+=4.83){k.box(TM.navy,417.4,4.78,z,4.9,.18,.1);k.cyl(TM.navy,415.2,2.4,z,.09,.09,4.8,10)}k.box(M.lampLow,417.2,4.66,-266.7,.14,.04,26)
 k.box(TM.flat,316.6,4.1,-247.7,13,.22,5.1);for(const z of [-250,-245.4])for(const u of [311,316.6,322.2])k.cyl(TM.navy,u,2,z,.1,.1,4,12);k.box(M.lampLow,316.6,3.96,-247.7,11,.04,.16)
 // lampy: čtyřramenné mezi stáními a řada na okraji estakády, paty ze snímku
 const head=(x,y,z,a,r)=>{const dx=Math.sin(a),dz=Math.cos(a);k.bar(M.galv,V(x,y-.1,z),V(x+dx*r,y,z+dz*r),.06);k.soft(M.dark,x+dx*(r+.3),y+.03,z+dz*(r+.3),.32,.13,.8,.05,a);k.box(M.lampLow,x+dx*(r+.3),y-.05,z+dz*(r+.3),.24,.03,.6,a)}
 for(const [x,z] of [[361.4,-389.6],[368.3,-297.1],[368.4,-262.3],[369.6,-228.6]]){k.box(M.concrete,x,.2,z,.7,.4,.7);k.cyl(M.galv,x,5.5,z,.13,.08,11,12);for(let a=0;a<4;a++)head(x,11,z,a*Math.PI/2,1.3)}
 for(let z=-371;z>=-431;z-=12){const [u,y]=at(z);k.cyl(M.galv,u+3.5,y+4,z,.1,.07,8,10);head(u+3.5,y+8,z,-Math.PI/2,.9)}
 // výjezd z parkoviště: závory a automaty
 for(const x of [346.1,350.35]){k.box(M.yellow,x,.55,-220.4,.42,1.1,.42);k.bar(M.white,V(x,.98,-220.4),V(x+3.1,1.02,-220.4),.07);k.box(M.alu,x,.7,-223.6,.34,1.4,.4);k.box(M.monitor,x+.18,1.1,-223.6,.02,.24,.2)}
 k.build(g,{stin:true});scene.add(g)
}
