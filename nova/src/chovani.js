import {clamp,mix} from './kit.js'
// Co letadlo zrovna dělá. Vysílač posílá jen polohu, rychlost, výšku a stoupání, podvozek ani klapky ne.
// Řídí se proto běžnými postupy: podvozek dolů kolem 600 m a nahoru pár vteřin po odlepení, klapky po stupních, po dosednutí spoilery a obraceče, po dojezdu zpátky.
const k=(a,b,dt,s)=>a+clamp(b-a,-dt/s,dt/s),vyhlad=(a,b,dt,t)=>a+(b-a)*(1-Math.exp(-dt/t))
export function chovani(s,z){
 const S=s.st,m={prvni:true,rpm:0,cas:0,pritah:0,stup:0,prist:false,dosed:0,vz:0,sN:0,hd:null,tz:0,vM:0,vN:0,xM:z.stoj[0],xN:z.stoj[1]}
 Object.assign(S,{g:1,cm:z.stoj[0],cn:z.stoj[1]})
 return Object.assign(m,{krok(dt,o){ // o: y výška kol, gnd, v (m/s), vr (stopy/min), hd (rad), couva, drah, stoji (s), motory (0/1/null), pitch
  m.cas+=dt;m.zem=!!o.gnd;m.stoji=o.stoji;m.S=S;m.zr=vyhlad(m.zr||0,dt>0&&m.v0!=null?clamp((o.v-m.v0)/dt,-4,4):0,dt,.8);const vzduch=!o.gnd&&o.y>.6,dolu=o.vr<-120,nahoru=o.vr>250
  if(m.prvni){m.prvni=false;m.let=vzduch?9:0;m.dosed=0;m.bylVzduch=vzduch;m.pristava=vzduch&&!nahoru;S.g=vzduch&&(nahoru?o.y>25:o.y>650)?0:1;S.f=S.s=vzduch?(nahoru?(o.y<350?.28:0):o.y<450?1:o.y<650?.7:o.y<950?.35:0):o.drah&&o.v>15?.28:0;S.s=S.f>0?1:0;m.rpm=vzduch||o.v>.4||o.motory?1:0;if(vzduch){m.xM=m.xN=0}m.hd=o.hd}
  // dosednutí a odlepení
  if(vzduch&&o.v>35)m.let=(m.let||0)+dt;if(m.bylVzduch&&!vzduch&&(m.let||0)<4){m.dosed=0}
  if(m.bylVzduch&&!vzduch&&(m.let||0)>=4&&!nahoru){m.sklid=false;m.dosed=.001;m.prist=true;m.vM=Math.min(7,Math.abs(o.vr||400)/60*.55);m.kour=1;m.let=0}
  if(!m.bylVzduch&&vzduch){m.vz=0;m.let=0;m.prist=false;m.dosed=0}m.bylVzduch=vzduch;if(vzduch)m.vz+=dt;if(m.dosed)m.dosed+=dt
  if(vzduch){if(dolu)m.pristava=true;else if(nahoru&&m.vz<200&&o.vr>500)m.pristava=false}
  // podvozek: 9 s celý chod i s dvířky
  const g=!vzduch?1:m.pristava?(o.y<620?1:0):(o.y>12&&(m.vz>2.6||o.y>60)?0:S.g>0?1:0);S.g=k(S.g,g,dt,9)
  // klapky a sloty
  let f=0;if(vzduch)f=m.pristava?(o.y<430?1:o.y<650?.7:o.y<1000?.35:0):o.y<330?.28:0;else if(m.prist){if(o.gnd&&!o.drah&&m.dosed>12&&o.v<18||o.v<6)m.sklid=true;f=m.sklid?0:1}else f=o.drah&&o.v>1||m.jel&&o.v>.6&&!o.couva?.28:o.stoji>60?0:S.f>.01?.28:0
  if(!vzduch&&o.stoji>40)m.jel=true;if(!vzduch&&m.prist&&o.stoji>60)m.prist=false;S.f=k(S.f,f,dt,26);S.s=k(S.s,f>0?1:0,dt,12)
  // brzdicí štíty a obraceč tahu
  const brzdi=m.dosed>0&&m.dosed<60&&o.v>16;S.b=k(S.b,brzdi&&m.dosed>.4?1:0,dt,brzdi?.9:2.4);S.v=k(S.v,brzdi&&m.dosed>1.2&&o.v>31?1:0,dt,2)
  // kormidla: drobná práce ve vzduchu, směrovka a příď podle zatáčení
  let dh=0;if(m.hd!=null){dh=((o.hd-m.hd+Math.PI*3)%(Math.PI*2))-Math.PI}m.hd=o.hd;m.sN=vyhlad(m.sN,dt>0?dh/dt:0,dt,.35)
  const n=(a,b)=>Math.sin(m.cas*a)*.6+Math.sin(m.cas*b+1.3)*.4,ziv=vzduch?clamp(1.15-o.y/1500,.25,1):0
  S.al=S.ar=n(1.9,.73)*.30*ziv+clamp(-m.sN*6,-.5,.5)*ziv;S.ar=-S.al;S.e=n(1.3,.51)*.12*ziv+clamp((o.pitch||0)*2.2,-.1,.45);S.r=n(.7,.37)*.05*ziv+(o.gnd?clamp(m.sN*1.5,-.4,.4):0)
  const roz=z.zM-z.zN;S.t=vzduch?0:vyhlad(S.t,clamp(-Math.atan2(m.sN*roz,Math.max(o.v,.6))*(o.couva?-1:1)/(75*Math.PI/180),-.95,.95),dt,.5)
  // kola: po odlepení se dotočí
  m.vk=vzduch?(m.vk||0)*Math.exp(-dt/3):o.v*(o.couva?-1:1);S.w=(S.w+m.vk*dt/z.kola.m)%6.28318;S.wn=(S.wn+m.vk*dt/z.kola.n)%6.28318
  // tlumiče: pružina, dosednutí je opravdu stlačí
  const cil=vzduch?0:1,brzd=clamp((m.v0-o.v)/Math.max(dt,.001)/3,-.5,1.2)||0;m.v0=o.v;m.zb=vyhlad(m.zb||0,brzd,dt,.6);const prM=cil*z.stoj[0]*(1-.25*clamp((o.pitch||0)*8)),prN=cil*clamp(z.stoj[1]+.16*m.zb*(o.v>1?1:0)+(o.pitch>.01?-z.stoj[1]:0),0,.8),krokP=Math.min(dt,.05);m.vM+=((prM-m.xM)*46-m.vM*7.5)*krokP;m.xM=clamp(m.xM+m.vM*krokP,0,1);m.vN+=((prN-m.xN)*40-m.vN*8)*krokP;m.xN=clamp(m.xN+m.vN*krokP,0,1);S.cm=m.xM;S.cn=m.xN
  // motory: náběh asi čtvrt minuty, doběh po odstavení přes minutu
  const bezi=vzduch||o.v>.4&&!o.vlek||o.motory===1||o.motory==null&&(m.rpm>.2&&o.stoji<75);m.rpm=k(m.rpm,bezi?1:0,dt,bezi?16:55);const naplno=o.drah&&!m.prist&&(o.v>20||o.v>1&&m.zr>.8||o.chce>1.1),tah=vzduch?(m.pristava?(o.y<7?.37:.6):o.y>450?.9:1):naplno?1:S.v>.5?.8:.35+.1*clamp(o.couva?0:m.zr*2);m.tah=vyhlad(m.tah||.35,tah,dt,naplno?2.4:1.5);S.vir=m.rpm>.42?1:0;S.n=(S.n+dt*(S.vir?3.2+m.tah*2:Math.max(.12,m.rpm*26)))%6.28318
 }})}
