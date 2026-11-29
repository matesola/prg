/* Malá Ruzyně 2.0: živé dioráma Letiště Václava Havla Praha */
'use strict';
{
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const LAT0=50.1008,LON0=14.26,KX=111320*Math.cos(LAT0*Math.PI/180),KY=110540,ELEV_FT=1247;
const LIFT=a=>a>2?70*Math.log1p(a/40):0;
const COARSE=matchMedia('(pointer:coarse)').matches,RM=matchMedia('(prefers-reduced-motion:reduce)');
const toW=(lat,lon)=>[(lon-LON0)*KX,-(lat-LAT0)*KY];
const buzz=ms=>{try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};
const cv=$('c'),ctx=cv.getContext('2d');
let W=0,H=0,DPR=1;
const view={cx:-425,cy:-260,s:.2};
let follow=null,sel=null,G=null,sheetView=null,tv=false;

/* ---------- světlo: den, zlatá hodinka, soumrak, noc ---------- */
const PAL={
 bg:['#c9cf9f','#121a20'],farm:['#d8d3a1','#131b20'],grass:['#a9c784','#16221d'],wood:['#7fa266','#101c17'],urban:['#e4ddcf','#1a2026'],water:['#8fc3dd','#0d2131'],
 roadC:['#b9b3a6','#0a0e12'],road:['#fbf8f0','#2a2f35'],rail:['#8b857c','#3a3a3a'],apron:['#cfcdc8','#272b30'],twy:['#a3a4a7','#23272c'],rwy:['#5d6066','#1a1d21'],
 mark:['#ffffff','#9aa0a6'],twyLine:['#f2c200','#8a7a1c'],bld:['#efe9df','#2a2f36'],bldT:['#f7f7f5','#4a4334'],hangar:['#dfe4ea','#303841']
};
const SNOW='#eef2f5';
const hex=h=>{h=h.replace('#','');return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16))};
const mixH=(a,b,t)=>{const x=hex(a),y=hex(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
let night=0,sunS={el:30,az:180},golden=0,twi=0;
const C=k=>{let c=mixH(PAL[k][0],PAL[k][1],night);if(WX.snow&&(k==='grass'||k==='farm'||k==='bg'||k==='urban'))c=mixH(c,night>.5?'#3a4450':SNOW,.72);else if(WX.snow&&k==='wood')c=mixH(c,night>.5?'#2c3540':'#d5dde2',.45);if(WX.rain&&(k==='rwy'||k==='apron'||k==='twy'))c=mixH(c,'#1c232b',.28);return c};
function sun(d){const r=Math.PI/180,n=d/864e5+2440587.5-2451545,L=(280.46+.9856474*n)%360,g=((357.528+.9856003*n)%360)*r,lam=(L+1.915*Math.sin(g)+.02*Math.sin(2*g))*r,e=23.439*r,ra=Math.atan2(Math.cos(e)*Math.sin(lam),Math.cos(lam)),dec=Math.asin(Math.sin(e)*Math.sin(lam)),gm=(280.46061837+360.98564736629*n)%360,Hh=(gm+LON0)*r-ra,la=LAT0*r,el=Math.asin(Math.sin(la)*Math.sin(dec)+Math.cos(la)*Math.cos(dec)*Math.cos(Hh)),az=Math.atan2(-Math.sin(Hh),Math.tan(dec)*Math.cos(la)-Math.sin(la)*Math.cos(Hh));return{el:el/r,az:(az/r+360)%360}}
function dayPhase(){const e=sunS.el,am=sunS.az<180;if(e<-6)return'noc';if(e<0)return am?'svítání':'soumrak';if(e<9)return am?'ráno':'zlatá hodinka';return'den'}
function updSun(){sunS=sun(Date.now());const n=clamp((4-sunS.el)/10,0,1),g=clamp(1-Math.abs(sunS.el-3)/7,0,1),tw=clamp(1-Math.abs(sunS.el+3)/4.5,0,1);
  const ch=Math.abs(n-night)>.02||Math.abs(g-golden)>.04||Math.abs(tw-twi)>.04;night=n;golden=g;twi=tw;return ch}

/* ---------- geometrie ---------- */
const P={},RWY=[],TERMS=[],LIGHTS={edge:[],ctr:[],thr:[],end:[],twy:[]};
const TROLE={'Terminál 1':['Lety mimo schengenský prostor','T1',0],'Terminál 2':['Lety do zemí schengenského prostoru','T2',1],'Terminál 3':['Soukromé lety','T3',-1],'Terminál 4':['Vládní lety','T4',-1],'Prst A':['Část Terminálu 1, lety mimo Schengen','T1',0],'Prst B':['Část Terminálu 1, lety mimo Schengen','T1',0],'Prst C':['Část Terminálu 2, lety v Schengenu','T2',1],'Prst D':['Část Terminálu 2, lety v Schengenu','T2',1]};
function poly(arr,close){const p=new Path2D();for(const it of arr){const a=it.p;p.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)p.lineTo(a[i],a[i+1]);if(close)p.closePath()}return p}
function along(a,step,fn){let carry=0;for(let i=2;i<a.length;i+=2){const x0=a[i-2],y0=a[i-1],dx=a[i]-x0,dy=a[i+1]-y0,L=Math.hypot(dx,dy);let d=carry;while(d<L){fn(x0+dx*d/L,y0+dy*d/L);d+=step}carry=d-L}}
function build(g){
  for(const k of['farm','grass','wood','urban','water','apron','terminal','hangar','blast_pad','helipad'])P[k]=poly(g[k]||[],true);
  P.bld=poly(g.building||[],true);P.roadMaj=poly(g.road_major||[],false);P.roadMin=poly(g.road_minor||[],false);P.rail=poly(g.rail||[],false);
  P.twy=new Path2D();for(const t of g.taxiway||[]){P.twy.addPath(poly([t],false));along(t.p,32,(x,y)=>LIGHTS.twy.push(x,y))}
  for(const t of g.terminal||[]){if(!t.name||!TROLE[t.name])continue;const a=t.p;let x=0,y=0;for(let i=0;i<a.length;i+=2){x+=a[i];y+=a[i+1]}TERMS.push({name:t.name,path:poly([t],true),cx:x/(a.length/2),cy:y/(a.length/2)})}
  const by={};for(const r of g.runway){(by[r.ref]=by[r.ref]||[]).push(r.p)}
  for(const ref in by){const pts=[];for(const a of by[ref])for(let i=0;i<a.length;i+=2)pts.push([a[i],a[i+1]]);
    let best=[pts[0],pts[1]],bd=0;for(const a of pts)for(const b of pts){const d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d>bd){bd=d;best=[a,b]}}
    const [A,B]=best,brg=(Math.atan2(B[0]-A[0],-(B[1]-A[1]))*180/Math.PI+360)%360,ids=ref.split('/'),num=Math.round(((brg-4.5+360)%360)/10)||36;
    const n1=ids.find(s=>Math.abs(+s-num)<=1||Math.abs(+s-num)>=35)||ids[0],n2=ids.find(s=>s!==n1)||ids[1];
    RWY.push({ref,A,B,L:bd,ux:(B[0]-A[0])/bd,uy:(B[1]-A[1])/bd,brg,ids:[n1,n2],w:45})}
  for(const r of RWY){const {A,ux,uy,L,w}=r,nx=-uy,ny=ux;
    for(let d=0;d<=L;d+=60)for(const s of[-1,1])LIGHTS.edge.push(A[0]+ux*d+nx*s*(w/2+1.5),A[1]+uy*d+ny*s*(w/2+1.5));
    for(let d=15;d<L;d+=30)LIGHTS.ctr.push(A[0]+ux*d,A[1]+uy*d);
    for(let o=-w/2;o<=w/2;o+=3){LIGHTS.thr.push(A[0]+nx*o-ux*2,A[1]+ny*o-uy*2);LIGHTS.end.push(r.B[0]+nx*o+ux*2,r.B[1]+ny*o+uy*2)}}
}

/* ---------- statická vrstva (kešovaná) ---------- */
const st=document.createElement('canvas'),sx=st.getContext('2d'),M=.25;let sv=null,stDirty=true,lastSt=0;
const fillP=(c,p,col)=>{c.fillStyle=col;c.fill(p)};
const strokeP=(c,p,col,w,s)=>{c.strokeStyle=col;c.lineWidth=Math.max(w,.8/s);c.stroke(p)};
function drawRunways(c,s){
  for(const r of RWY){const {A,ux,uy,L,w}=r,nx=-uy,ny=ux;
    c.fillStyle=C('rwy');c.beginPath();c.moveTo(A[0]+nx*w/2,A[1]+ny*w/2);c.lineTo(r.B[0]+nx*w/2,r.B[1]+ny*w/2);c.lineTo(r.B[0]-nx*w/2,r.B[1]-ny*w/2);c.lineTo(A[0]-nx*w/2,A[1]-ny*w/2);c.closePath();c.fill();
    if(s<.05)continue;c.fillStyle=C('mark');
    const rect=(d0,len,o,wd)=>{c.beginPath();const x=A[0]+ux*d0+nx*o,y=A[1]+uy*d0+ny*o;c.moveTo(x-nx*wd/2,y-ny*wd/2);c.lineTo(x-nx*wd/2+ux*len,y-ny*wd/2+uy*len);c.lineTo(x+nx*wd/2+ux*len,y+ny*wd/2+uy*len);c.lineTo(x+nx*wd/2,y+ny*wd/2);c.fill()};
    for(let d=130;d<L-160;d+=50)rect(d,30,0,.9);rect(0,L,w/2-1,.9);rect(0,L,-w/2+1,.9);
    for(const end of[0,1]){const R=(d0,len,o,wd)=>end?rect(L-d0-len,len,-o,wd):rect(d0,len,o,wd);
      for(let i=0;i<6;i++){R(6,30,3+i*3.2,1.8);R(6,30,-3-i*3.2,1.8)}
      R(300,45,6.5,4);R(300,45,-6.5,4);for(const dd of[150,450,600]){R(dd,22,9,1.8);R(dd,22,-9,1.8)}
      if(w*s>6){c.save();const d=end?L-70:70;c.translate(A[0]+ux*d,A[1]+uy*d);c.rotate(Math.atan2(uy,ux)+(end?-Math.PI/2:Math.PI/2));c.font='800 18px Overpass, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(r.ids[end],0,0);c.restore()}}}
}
function renderStatic(){
  const sw=Math.ceil(W*(1+2*M)*DPR),sh=Math.ceil(H*(1+2*M)*DPR);if(st.width!==sw||st.height!==sh){st.width=sw;st.height=sh}
  sv={cx:view.cx,cy:view.cy,s:view.s};$('thc').setAttribute('content',C('bg'));const s=view.s,c=sx;
  const T=(ox=0,oy=0)=>c.setTransform(DPR*s,0,0,DPR*s,DPR*(W*M+W/2-view.cx*s+ox*s),DPR*(H*M+H/2-view.cy*s+oy*s));
  c.setTransform(1,0,0,1,0,0);c.fillStyle=C('bg');c.fillRect(0,0,sw,sh);
  if(!G)return;T();c.lineJoin='round';c.lineCap='round';
  fillP(c,P.farm,C('farm'));fillP(c,P.urban,C('urban'));fillP(c,P.grass,C('grass'));fillP(c,P.wood,C('wood'));fillP(c,P.water,C('water'));
  strokeP(c,P.rail,C('rail'),2.5,s);
  strokeP(c,P.roadMin,C('roadC'),8,s);strokeP(c,P.roadMaj,C('roadC'),16,s);strokeP(c,P.roadMin,C('road'),6,s);strokeP(c,P.roadMaj,C('road'),13,s);
  fillP(c,P.apron,C('apron'));fillP(c,P.blast_pad,C('twy'));strokeP(c,P.twy,C('twy'),23,s);
  drawRunways(c,s);
  if(s>.12){c.strokeStyle=C('twyLine');c.lineWidth=Math.max(.6,.8/s);c.stroke(P.twy)}
  if(night<.95&&sunS.el>1){const k=Math.min(5,1/Math.tan(Math.max(5,sunS.el)*Math.PI/180)),a=(sunS.az+180)*Math.PI/180,dx=Math.sin(a)*k,dy=-Math.cos(a)*k;
    c.save();c.globalAlpha=(WX.ovc?.12:.32)*(1-night);c.fillStyle='#2d3420';for(const [p,h] of[[P.bld,7],[P.hangar,14],[P.terminal,16]]){T(dx*h,dy*h);c.fill(p)}c.restore();T()}
  fillP(c,P.bld,C('bld'));fillP(c,P.hangar,C('hangar'));fillP(c,P.terminal,C('bldT'));
  if(s>.2){c.strokeStyle=night>.5?'rgba(255,200,120,.75)':'rgba(40,90,140,.5)';c.lineWidth=(night>.5?2.2:1.4)/s;c.stroke(P.terminal)}
  if(s>.9&&G.stand){c.fillStyle=night>.5?'#c9b14a':'#b08d00';c.font=`600 ${10/s}px Overpass, sans-serif`;c.textAlign='center';for(const t of G.stand)if(t.r)c.fillText(t.r,t.p[0],t.p[1])}
  // barva světla: zlatá hodinka a soumrak
  c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='multiply';
  if(golden>.02){c.fillStyle=`rgba(255,196,150,${.2*golden*(1-night*.5)})`;c.fillRect(0,0,sw,sh)}
  if(twi>.02){c.fillStyle=`rgba(140,132,210,${.3*twi})`;c.fillRect(0,0,sw,sh)}
  c.restore();
  if(night>.05){c.save();c.globalAlpha=night;
    if(G.stand){c.globalCompositeOperation='lighter';const wet=WX.rain?1.7:1;for(const t of G.stand){const g=c.createRadialGradient(t.p[0],t.p[1],0,t.p[0],t.p[1],70*wet);g.addColorStop(0,`rgba(255,190,110,${.22*wet})`);g.addColorStop(1,'rgba(255,190,110,0)');c.fillStyle=g;c.fillRect(t.p[0]-70*wet,t.p[1]-70*wet,140*wet,140*wet)}
      for(const t of TERMS){const g=c.createRadialGradient(t.cx,t.cy,0,t.cx,t.cy,260);g.addColorStop(0,'rgba(255,200,130,.16)');g.addColorStop(1,'rgba(255,200,130,0)');c.fillStyle=g;c.fillRect(t.cx-260,t.cy-260,520,520)}
      c.globalCompositeOperation='source-over'}
    const dot=(arr,col,r)=>{c.fillStyle=col;const R=Math.max(r,1.1/s);for(let i=0;i<arr.length;i+=2)c.fillRect(arr[i]-R/2,arr[i+1]-R/2,R,R)};
    if(s>.15)dot(LIGHTS.twy,'#39e07a',1.2);else{c.globalAlpha=night*.5;dot(LIGHTS.twy.filter((v,i)=>i%6<2),'#39e07a',1);c.globalAlpha=night}
    dot(LIGHTS.edge,'#fff6d8',1.6);dot(LIGHTS.ctr,'#ffffff',1);dot(LIGHTS.thr,'#3dff6e',1.6);dot(LIGHTS.end,'#ff3b30',1.6);c.restore()}
  for(const t of G.tower||[]){const z=Math.max(14,16/s);c.save();c.translate(t.p[0],t.p[1]);c.scale(z,z);c.fillStyle='rgba(0,0,0,.3)';c.fillRect(-.12,-.1,.5,.2);c.fillStyle=night>.5?'#56606b':'#e8ecef';c.fillRect(-.09,-.9,.18,.9);c.fillStyle=night>.5?'#ffd98a':'#2c6fb0';c.beginPath();c.moveTo(-.28,-1.05);c.lineTo(.28,-1.05);c.lineTo(.2,-.85);c.lineTo(-.2,-.85);c.fill();c.fillStyle='#1c2a38';c.fillRect(-.3,-1.12,.6,.08);c.restore()}
  stDirty=false;lastSt=performance.now();
}

/* ---------- provoz ---------- */
const AC=new Map();let feedOk=0,qnh=1013,firstPoll=true;
const LEN={A319:33.8,A320:37.6,A20N:37.6,A321:44.5,A21N:44.5,A318:31.4,B737:31.2,B738:39.5,B38M:39.5,B739:42,B39M:42.2,B752:47.3,B763:54.9,B764:61.4,B772:63.7,B77W:73.9,B788:56.7,B789:62.8,B78X:68.3,A332:58.8,A333:63.7,A339:63.7,A359:66.8,A35K:73.8,A388:72.7,B744:70.7,B748:76.3,A346:75.3,E190:36.2,E195:38.7,E290:36.2,E295:41.5,E75L:31.7,AT76:27.2,AT75:27.2,AT72:27.2,AT45:22.7,DH8D:32.8,CRJ9:36.4,CRJ7:32.5,BCS3:38.7,BCS1:35,SU95:29.9,A306:54.1,B734:36.4,B733:33.4,BE40:14.8,PC12:14.4,PC24:16.9,C25A:14.4,C25B:16.3,C560:15.8,C56X:15.8,C68A:19.4,CL35:20.9,CL60:21,GLF6:30.4,GLEX:30.3,GL7T:33.8,F2TH:20.2,FA7X:23.2,FA8X:24.5,E55P:15.6,E50P:12.8,LJ45:17.7,H25B:15.6,C172:8.3,P28A:7.3,SR22:7.9,DA40:8,C208:11.5,L410:14.4,B350:14.2,EC35:12.2,EC45:13,H145:13.6,A139:16.7,EC30:12.9};
const CATL={A1:9,A2:16,A3:38,A4:47,A5:64,A7:14,B1:7};
const QUAD=new Set(['A388','B744','B748','A346','A343','A342','B742','C17','A400']),WIDE=/^(A3[0345]|A35|B7[4678]|B78|IL96|A306|MD11|A310)/,TPROP=/^(AT[4-7]|DH8|DHC|L410|B350|BE20|C208|PC12|SF34|D328|JS41|F50|C130|BE9)/,BIZ=/^(C25|C5[0-9]|C6|C7|CL3|CL6|GLF|GLEX|GL[5-8]|F2TH|F900|FA[5-8]|E5[05]|LJ|H25|PC24|BE40|PRM1|HDJT|G280|CL30)/,GA=/^(C1[5-9]|C2[0-1]|P28|SR2|DA[24]|PA|BE3|M20|TB|Z42|ZLIN|C42|P20|DR40)/,HELI=/^(EC|H1|H6|A1[0-9]|AS|B06|B4|R44|R22|S76|AW|MI|EN48)/;
function cls(o){const t=o.ty||'';if(o.c==='A7'||HELI.test(t))return'heli';if(QUAD.has(t))return'quad';if(WIDE.test(t)||o.c==='A5')return'wide';if(TPROP.test(t))return'tprop';if(BIZ.test(t))return'biz';if(GA.test(t)||o.c==='A1')return'ga';return'jet'}
const LIV={CSA:['#d6202f','#1d3f8f','Czech Airlines'],TVS:['#0a5ca8','#7fc241','Smartwings'],RYR:['#073590','#f1c933','Ryanair'],RUK:['#073590','#f1c933','Ryanair UK'],WZZ:['#c6007e','#2a2a6c','Wizz Air'],WMT:['#c6007e','#2a2a6c','Wizz Air Malta'],WUK:['#c6007e','#2a2a6c','Wizz Air UK'],EZY:['#ff6600','#ff6600','easyJet'],EJU:['#ff6600','#ff6600','easyJet Europe'],EZS:['#ff6600','#ff6600','easyJet Switzerland'],DLH:['#0a1d3d','#f9b000','Lufthansa'],CLH:['#0a1d3d','#f9b000','Lufthansa CityLine'],AFR:['#002157','#e1001a','Air France'],KLM:['#00a1de','#00a1de','KLM'],BAW:['#0b2a5b','#d40e14','British Airways'],SWR:['#e2001a','#e2001a','Swiss'],AUA:['#e2001a','#e2001a','Austrian'],LOT:['#173b6e','#173b6e','LOT'],UAE:['#d71921','#2a7d2e','Emirates'],QTR:['#5c0632','#5c0632','Qatar Airways'],THY:['#c70a0c','#c70a0c','Turkish Airlines'],SAS:['#000f3c','#000f3c','SAS'],FIN:['#0b1560','#0b1560','Finnair'],EWG:['#a5027d','#1e3264','Eurowings'],AEE:['#0e2f6e','#7b8fd1','Aegean'],ELY:['#0b2e7a','#0b2e7a','El Al'],SXS:['#ffb300','#e30613','SunExpress'],PGT:['#ffd200','#e5007d','Pegasus'],VLG:['#ffcc00','#5a5a5a','Vueling'],TAP:['#e3001b','#3aaa35','TAP'],ITY:['#0a4e9b','#0a4e9b','ITA Airways'],IBE:['#d7192d','#fcb200','Iberia'],ETD:['#bd8b13','#bd8b13','Etihad'],CCA:['#d7192d','#d7192d','Air China'],KAL:['#1c75bc','#1c75bc','Korean Air'],GEL:['#18396b','#18396b','Georgian'],DHK:['#ffcc00','#d40511','DHL'],BCS:['#ffcc00','#d40511','DHL'],UPS:['#5a3e2b','#f2b705','UPS'],FDX:['#4d148c','#ff6600','FedEx'],LDM:['#d00','#d00','Lauda'],BEL:['#002a5c','#e30613','Brussels Airlines'],TRA:['#00d66c','#00d66c','Transavia'],NOZ:['#d81939','#d81939','Norwegian'],ICE:['#0b2a5b','#f5a800','Icelandair'],RAM:['#c1272d','#c1272d','Royal Air Maroc'],FDB:['#0b2a5b','#f39200','flydubai'],SVA:['#0d5c3e','#0d5c3e','Saudia'],AIC:['#d32027','#f39200','Air India'],TOM:['#00a4e4','#00a4e4','TUI'],TUI:['#00a4e4','#00a4e4','TUI'],ASL:['#003a70','#e30613','Air Serbia'],BTI:['#0b2a5b','#ffcc00','airBaltic'],ROT:['#002b5c','#002b5c','TAROM'],LZB:['#d6202f','#d6202f','Bulgaria Air'],AZE:['#00a0e0','#00a0e0','AZAL'],UZB:['#00609c','#00609c','Uzbekistan Airways'],CTN:['#00519e','#00519e','Croatia Airlines'],ENT:['#e30613','#0b2a5b','Enter Air'],AHY:['#00a0e0','#00a0e0','AZAL']};
const SCH=new Set('AT BE BG HR CZ DK EE FI FR DE GR HU IS IT LV LI LT LU MT NL NO PL PT RO SK SI ES SE CH'.split(' '));
const GND=a=>a.c==='C1'||a.c==='C2'||a.t==='GND';
const alName=o=>(o.rt&&o.rt.al)||(LIV[(o.f||'').slice(0,3)]||[])[2]||'';
const tyName=o=>o.desc?o.desc.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase()).replace(/\bAtr\b/,'ATR'):(o.ty||'');

async function poll(){
  try{const r=await fetch('/api/traffic',{cache:'no-store'});if(!r.ok)throw 0;const d=await r.json();const now=performance.now();feedOk=Date.now();const seen=new Set();
    for(const a of d.ac){if(a.c==='C0'||a.t==='TWR')continue;seen.add(a.h);
      const [x,y]=toW(a.lat,a.lon),agl=a.alt==='g'||a.alt==null?0:Math.max(0,((a.alt+(qnh-1013.25)*27)-ELEV_FT)*.3048);
      let o=AC.get(a.h);const t0=now-(a.s||0)*1000,wasG=o?o.gnd:undefined;
      if(!o){o={h:a.h,x,y,dx:x,dy:y,hd:a.tr??0,dhd:a.tr??0,agl,dagl:agl,born:now,seed:parseInt(a.h,16)||7};AC.set(a.h,o)}
      const ms=(a.gs||0)*.5144,tr=a.tr;
      if(tr==null){const mv=Math.hypot(x-o.x,y-o.y);if(mv>3)o.hd=(Math.atan2(x-o.x,-(y-o.y))*180/Math.PI+360)%360}else o.hd=tr;
      Object.assign(o,{x,y,t0,ms,agl,vr:a.vr||0,f:a.f,ty:a.t,desc:a.d,r:a.r,c:a.c,alt:a.alt,gs:a.gs,gnd:a.alt==='g',veh:GND(a),last:now,sq:a.sq});
      o.k=cls(o);
      if(wasG!==undefined&&wasG!==o.gnd)onGround(o,wasG?'up':'down');
      if(!firstPoll)watch(o);
      if(o.f&&!o.veh&&!o.rt&&!o.rtq)queueRoute(o)}
    for(const [h,o] of AC)if(!seen.has(h)&&now-o.last>45000){AC.delete(h);if(sel===o)closeSheet()}
    firstPoll=false;updRwy();updHud();if(sheetView)renderSheet(true);
  }catch(e){}
  setTimeout(poll,document.hidden?15000:2500)
}
const RC=new Map();let rq=[],rqBusy=false;
try{const s=JSON.parse(localStorage.getItem('rc2')||'{}');for(const k in s)RC.set(k,s[k])}catch(e){}
function queueRoute(o){o.rtq=1;if(RC.has(o.f)){o.rt=RC.get(o.f);return}rq.push(o);runQ()}
async function runQ(){if(rqBusy)return;rqBusy=true;while(rq.length){const o=rq.shift();try{const r=await fetch('/api/route?cs='+encodeURIComponent(o.f));const d=await r.json();RC.set(o.f,d);o.rt=d;inbound(o);if(sel===o)renderSheet(true)}catch(e){}await new Promise(r=>setTimeout(r,350))}rqBusy=false;
  try{const obj={};let i=0;for(const [k,v] of RC){if(i++>500)break;obj[k]=v}localStorage.setItem('rc2',JSON.stringify(obj))}catch(e){}}
function rtBad(o){const r=o.rt;if(!r||!r.o||!r.d)return true;if(r.o.ic&&r.o.ic===r.d.ic)return true;return Math.hypot(o.x,o.y)<20000&&(o.gnd||o.agl<3000)&&r.o.ic!=='LKPR'&&r.d.ic!=='LKPR'}
const city=e=>e?(e.ic==='LKPR'?'Praha':(e.c||e.i||'?')):'?';
function rtTxt(o){return rtBad(o)?'':city(o.rt.o)+' → '+city(o.rt.d)}
function dir(o){if(rtBad(o))return null;return o.rt.d.ic==='LKPR'?'arr':o.rt.o.ic==='LKPR'?'dep':null}
function otherCC(o){if(rtBad(o))return null;return o.rt.d.ic==='LKPR'?o.rt.o.cc:o.rt.d.cc}

/* ---------- počasí ---------- */
let W_=null,WX={vis:9999,fog:0,snow:0,rain:0,ts:0,cover:0,ovc:0,wd:0,ws:0};
async function metar(){try{const m=await(await fetch('/api/metar')).json();if(m&&m.rawOb){const old=W_?{...WX}:null;W_=m;qnh=m.altim||qnh;parseWx();if(old)wxMoments(old);stDirty=true;updHud();if(sheetView&&sheetView.v==='weather')renderSheet(true)}}catch(e){}setTimeout(metar,10*60000)}
function parseWx(){const m=W_,raw=m.rawOb;const v=/CAVOK/.test(raw)?9999:(raw.match(/\s(\d{4})(?:\s|NDV)/)||[])[1];const vis=v?+v:9999,wx=(m.wxString||'')+' '+raw.split(' ').slice(3).join(' ');
  const cl=m.clouds||[],cov={FEW:1,SCT:2,BKN:3,OVC:4,VV:4};const cover=Math.max(0,...cl.map(c=>cov[c.cover]||0));
  WX={vis,fog:/\b(FG|BR|HZ)\b/.test(wx)||vis<5000?1:0,snow:/(^|[\s+-])(SN|SG|SHSN|BLSN)/.test(wx)?1:0,rain:/(^|[\s+-])(RA|DZ|SHRA|TSRA)/.test(wx)?1:0,ts:/TS/.test(m.wxString||'')?1:0,cover,ovc:cover>=4,wd:+m.wdir||0,ws:+m.wspd||0,vrb:m.wdir==='VRB'}}
function wxWord(){if(!W_)return'';if(WX.ts)return'bouřka';if(WX.snow)return'sněží';if(WX.rain)return'prší';if(WX.fog)return WX.vis<1000?'mlha':'opar';return['jasno','skoro jasno','polojasno','oblačno','zataženo'][WX.cover]}
function wxIcon(){const n=night>.5,k=WX.ts?'ts':WX.snow?'sn':WX.rain?'ra':WX.fog?'fg':WX.cover>=3?'cl':n?'mo':'su';
  const p={su:'<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>',mo:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',cl:'<path d="M7 18h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.4 1.6A3.3 3.3 0 0 0 7 18z"/>',ra:'<path d="M7 14h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.4 1.6A3.3 3.3 0 0 0 7 14z"/><path d="M9 17l-1 3M13 17l-1 3M17 17l-1 3"/>',sn:'<path d="M7 13h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.4 1.6A3.3 3.3 0 0 0 7 13z"/><path d="M9 17v.01M13 19v.01M17 17v.01M11 21v.01"/>',fg:'<path d="M4 9h16M3 13h18M5 17h14"/>',ts:'<path d="M7 13h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.4 1.6A3.3 3.3 0 0 0 7 13z"/><path d="M13 14l-3 4h4l-3 4"/>'}[k];
  return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`}
const tC=t=>(t>0?'+':t<0?'−':'')+Math.abs(t)+' °C';

/* ---------- dráha v provozu ---------- */
let activeRwy=null,rwyWhy='';
function updRwy(){const votes={};
  for(const o of AC.values()){if(o.veh||o.gnd||o.agl>900||Math.hypot(o.x,o.y)>14000)continue;
    for(const r of RWY)for(const [i,b] of[[0,r.brg],[1,(r.brg+180)%360]]){if(Math.abs(((o.hd-b+540)%360)-180)<15){const k=r.ids[i];votes[k]=(votes[k]||0)+1}}}
  let best=null,bv=0;for(const k in votes)if(votes[k]>bv){bv=votes[k];best=k}
  rwyWhy='podle letadel na přiblížení a po vzletu';
  if(!best){rwyWhy='odhad podle větru';if(!W_||WX.vrb||WX.ws<4)best=activeRwy||'24';else{let hv=-1e9;for(const r of RWY)for(const [i,b] of[[0,r.brg],[1,(r.brg+180)%360]]){const h=Math.cos((WX.wd-b)*Math.PI/180)*WX.ws+(r.ref==='06/24'?2:0);if(h>hv){hv=h;best=r.ids[i]}}}}
  activeRwy=best}
function rwyFor(o){let best='',bd=25;for(const r of RWY)for(const [i,b] of[[0,r.brg],[1,(r.brg+180)%360]]){const df=Math.abs(((o.hd-b+540)%360)-180);if(df<bd){bd=df;best=r.ids[i]}}return best}

/* ---------- fáze letu ---------- */
function phase(o){if(o.veh)return'Vozidlo na ploše';const d=Math.hypot(o.x,o.y);
  if(o.gnd)return o.gs<2?'Stojí':o.gs<38?'Pojíždí':'Na dráze';
  if(o.agl<1500&&d<18000&&o.vr<-250)return'Na přiblížení';if(o.vr>250&&d<30000&&o.agl<4000)return'Stoupá po vzletu';if(o.agl<600&&d<6000)return'Nízko nad letištěm';
  const dr=dir(o);return dr==='arr'?'Míří do Prahy':dr==='dep'?'Odlétá z Prahy':'Přelet'}
function badge(o){const p=phase(o),dr=dir(o);let k='b-gnd',t=p;
  if(!o.gnd&&(dr==='arr'||p==='Na přiblížení')){k='b-arr';t='Přílet'}else if(!o.gnd&&(dr==='dep'||p==='Stoupá po vzletu')){k='b-dep';t='Odlet'}else if(o.gnd&&dr==='dep'){k='b-dep';t='Odlet'}else if(o.gnd&&dr==='arr'&&o.gs>2){k='b-arr';t='Po přistání'}
  return{k,t,p}}
function lists(){const arr=[],dep=[];
  for(const o of AC.values()){if(o.veh)continue;const d=Math.hypot(o.x,o.y),dr=dir(o);
    const toward=-(o.x*Math.sin(o.hd*Math.PI/180)-o.y*Math.cos(o.hd*Math.PI/180))/Math.max(d,1);
    if(!o.gnd&&(dr==='arr'||(!o.rt&&toward>.6&&o.vr<-200))&&o.ms>30)arr.push([d/o.ms/60,o]);
    else if(!o.gnd&&(dr==='dep'||(!o.rt&&toward<-.6&&o.vr>200))&&d<80000)dep.push([d,o]);
    else if(o.gnd&&dr==='dep')dep.push([-1-(o.gs>3?1:0),o])}
  arr.sort((a,b)=>a[0]-b[0]);dep.sort((a,b)=>a[0]-b[0]);return{arr,dep}}
function counts(){let g=0,a=0,v=0;for(const o of AC.values()){if(o.veh)v++;else if(o.gnd)g++;else if(Math.hypot(o.x,o.y)<40000)a++}return{g,a,v}}
function updHud(){const c=counts();$('brandSub').textContent=`${c.g} na zemi, ${c.a} ve vzduchu`;
  if(W_){$('wxT').textContent=tC(W_.temp);$('wxS').textContent=wxWord();$('wxI').innerHTML=wxIcon()}
  const lg=Object.keys(LOG).length;$('logN').textContent=lg;$('logN').style.display=lg?'block':'none'}

/* ---------- siluety ---------- */
function shape(h){const p=new Path2D();p.moveTo(h[0][0],h[0][1]);for(const q of h)p.lineTo(q[0],q[1]);for(const q of h.slice().reverse())p.lineTo(-q[0],q[1]);p.closePath();return p}
const SH={
 jet:shape([[0,-.5],[.04,-.47],[.06,-.4],[.06,-.1],[.42,.13],[.42,.18],[.06,.1],[.05,.33],[.17,.43],[.17,.47],[.02,.45],[0,.5]]),
 wide:shape([[0,-.5],[.045,-.47],[.07,-.4],[.07,-.12],[.48,.12],[.48,.17],[.07,.08],[.06,.33],[.19,.43],[.19,.47],[.02,.45],[0,.5]]),
 tprop:shape([[0,-.5],[.04,-.48],[.06,-.4],[.06,-.16],[.5,-.14],[.5,-.06],[.06,-.04],[.045,.33],[.16,.4],[.16,.45],[.02,.44],[0,.5]]),
 biz:shape([[0,-.5],[.04,-.46],[.06,-.38],[.06,-.02],[.34,.16],[.34,.2],[.06,.12],[.05,.42],[.17,.47],[.17,.5],[0,.5]]),
 ga:shape([[0,-.5],[.05,-.46],[.06,-.3],[.5,-.28],[.5,-.18],[.06,-.16],[.04,.32],[.18,.38],[.18,.44],[0,.46]])
};
SH.quad=SH.wide;
const ENG={jet:[[-.17,-.06,.05,.1],[.17,-.06,.05,.1]],wide:[[-.2,-.08,.07,.12],[.2,-.08,.07,.12]],quad:[[-.19,-.09,.055,.11],[-.33,.0,.05,.1],[.19,-.09,.055,.11],[.33,.0,.05,.1]],tprop:[[-.17,-.22,.05,.12],[.17,-.22,.05,.12]],biz:[[-.09,.18,.05,.12],[.09,.18,.05,.12]],ga:[]};
const WT={jet:[.42,.15],wide:[.48,.14],quad:[.48,.14],tprop:[.5,-.1],biz:[.34,.18],ga:[.5,-.23]};
const lenOf=o=>LEN[o.ty]||CATL[o.c]||({ga:8,biz:18,tprop:26,heli:13,wide:60,quad:70})[o.k]||36;

/* ---------- kreslení: letadla, vozidla, život na zemi ---------- */
function drawAc(c,o,t,s){
  const L0=lenOf(o),k=o.k||'jet',len=Math.max(L0*1.35,(k==='heli'?16:k==='ga'?15:22)/s),lift=LIFT(o.dagl),sc=1+.25*Math.log1p(o.dagl/400);
  const x=o.dx,y=o.dy,hd=o.dhd*Math.PI/180,Lv=LIV[(o.f||'').slice(0,3)]||['#9aa3ad','#9aa3ad'],L=len*sc;
  if(o===sel){const rr=L*.72*(1+.07*Math.sin(t/220));c.strokeStyle='rgba(255,210,31,.95)';c.lineWidth=2.5/s;c.beginPath();c.arc(x,y-lift,rr,0,7);c.stroke();c.strokeStyle='rgba(255,210,31,.3)';c.lineWidth=7/s;c.stroke()}
  const shp=SH[k]||SH.jet;
  c.save();c.translate(x+lift*.25,y+lift*.12);c.rotate(hd);c.scale(len,len);c.fillStyle=`rgba(20,25,20,${night>.6?.12:.26*Math.max(.25,1-lift/400)})`;
  if(k==='heli'){c.beginPath();c.ellipse(0,0,.15,.32,0,0,7);c.fill()}else c.fill(shp);c.restore();
  c.save();c.translate(x,y-lift);c.rotate(hd);c.scale(L,L);
  const body=night>.6?'#cdd2d8':'#fbfbf9',px=1/(L*s);
  if(k==='heli'){c.fillStyle=Lv[0]==='#9aa3ad'?'#d63a2f':Lv[0];c.beginPath();c.ellipse(0,0,.14,.3,0,0,7);c.fill();c.fillRect(-.02,.2,.04,.3);c.strokeStyle='rgba(30,30,30,.65)';c.lineWidth=.035;const a=t/45;c.beginPath();for(const q of[0,Math.PI/2]){c.moveTo(Math.cos(a+q)*.55,Math.sin(a+q)*.55);c.lineTo(-Math.cos(a+q)*.55,-Math.sin(a+q)*.55)}c.stroke();c.restore();label(c,o,x,y-lift,len,s);return}
  c.fillStyle=body;c.fill(shp);c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=px;c.stroke(shp);
  c.fillStyle='#8b939c';for(const e of ENG[k]||[])c.fillRect(e[0]-e[2]/2,e[1],e[2],e[3]);
  if(k==='tprop'||k==='ga'){c.strokeStyle='rgba(40,40,40,.55)';c.lineWidth=Math.max(.015,px);const a=t/30,pr=k==='ga'?[[0,-.5]]:[[-.17,-.23],[.17,-.23]];for(const q of pr){c.beginPath();c.moveTo(q[0]-Math.cos(a)*.11,q[1]-Math.sin(a)*.02);c.lineTo(q[0]+Math.cos(a)*.11,q[1]+Math.sin(a)*.02);c.stroke()}}
  c.fillStyle=Lv[0];c.fillRect(-.018,.3,.036,.2);if(k!=='biz'&&k!=='ga'){c.beginPath();c.moveTo(-.17,.43);c.lineTo(-.17,.47);c.lineTo(.17,.47);c.lineTo(.17,.43);c.lineTo(.045,.36);c.lineTo(-.045,.36);c.fill()}
  c.fillStyle=Lv[1];c.fillRect(-.05,-.42,.1,.025);
  const wt=WT[k],r_=Math.max(.018,1.4*px),blink=(t+o.seed%997)%1200<90,str=(t+o.seed%613)%1000<60;
  c.fillStyle='#ff2a2a';c.beginPath();c.arc(-wt[0],wt[1],r_,0,7);c.fill();c.fillStyle='#1dff6a';c.beginPath();c.arc(wt[0],wt[1],r_,0,7);c.fill();
  if(blink&&(!o.gnd||o.gs>1)){c.fillStyle='#ff3030';c.beginPath();c.arc(0,0,r_*1.6,0,7);c.fill()}
  if(str&&!o.gnd){c.fillStyle='#fff';for(const q of[-wt[0],wt[0]]){c.beginPath();c.arc(q,wt[1],r_*2.4,0,7);c.fill()}}
  if(night>.5&&!o.gnd&&o.dagl<600){c.fillStyle='rgba(255,250,220,.9)';c.beginPath();c.arc(0,-.5,r_*2,0,7);c.fill()}
  c.restore();
  // ocasní plocha (2.5D)
  if(k!=='ga'){c.save();c.translate(x,y-lift);const tx=-Math.sin(hd)*.4*L,ty=Math.cos(hd)*.4*L;c.fillStyle=Lv[0];c.beginPath();c.moveTo(tx,ty);c.lineTo(tx+Math.sin(hd)*.12*L,ty-Math.cos(hd)*.12*L);c.lineTo(tx+Math.sin(hd)*.06*L,ty-Math.cos(hd)*.06*L-.16*L);c.closePath();c.fill();c.restore()}
  // přistávací světlo v noci
  if(night>.4&&!o.gnd&&o.dagl<800&&o.vr<-100){c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(x,y,0,x,y,len*1.4);g.addColorStop(0,`rgba(255,240,200,${.25*night})`);g.addColorStop(1,'rgba(255,240,200,0)');c.fillStyle=g;c.fillRect(x-len*1.4,y-len*1.4,len*2.8,len*2.8);c.restore()}
  label(c,o,x,y-lift,len,s)
}
function label(c,o,x,y,len,s){if(!(s>.2||o===sel||o===tvT))return;const lab=o.f||o.r||'';if(!lab)return;const fs=11/s;c.font=`700 ${fs}px 'Overpass Mono', monospace`;
  const w=c.measureText(lab).width,px=x+len*.55,py=y-len*.35,b=badge(o),bar=b.k==='b-arr'?'#2b7bd8':b.k==='b-dep'?'#e8731a':null,hi=o===sel||o===tvT;
  c.fillStyle=hi?'#ffd21f':'rgba(18,18,18,.84)';c.fillRect(px-3/s,py-fs*.95,w+6/s,fs*1.3);if(bar){c.fillStyle=bar;c.fillRect(px-3/s,py-fs*.95,2.5/s,fs*1.3)}c.fillStyle=hi?'#121212':'#ffd21f';c.fillText(lab,px+(bar?1/s:0),py)}
function drawVeh(c,o,t,s){const len=Math.max(7,6/s),w=len*.45,hd=o.dhd*Math.PI/180;c.save();c.translate(o.dx,o.dy);c.rotate(hd);
  c.fillStyle='rgba(0,0,0,.25)';c.fillRect(-w/2+1,-len/2+1,w,len);const fm=/^FOLLOW/.test(o.f);
  c.fillStyle=fm?'#ffd21f':/^(PLET|VYSAV|SNOW|ODMR|DEIC)/.test(o.f)?'#ff7a00':'#f2f2ee';c.fillRect(-w/2,-len/2,w,len);
  if(fm){c.fillStyle='#111';for(let i=0;i<3;i++)for(let j=0;j<2;j++)if((i+j)%2)c.fillRect(-w/2+j*w/2,-len/2+i*len/3,w/2,len/3)}
  if((t+o.seed*37)%700<220){c.fillStyle='#ff9d00';c.beginPath();c.arc(0,0,Math.max(1.2,2.2/s),0,7);c.fill()}c.restore()}
// ilustrační servisní vozíky u stojících letadel (nejsou skutečná data)
function drawAmbient(c,o,t,s){const L=lenOf(o),hd=o.dhd*Math.PI/180,n=1+o.seed%3;c.save();c.translate(o.dx,o.dy);c.rotate(hd);
  for(let i=0;i<n;i++){const ph=t/9000+i*2.1+(o.seed%100)/17,side=i%2?1:-1,cx=side*L*.32,cy=-L*.05+i*L*.18,r=L*.16,m=(Math.sin(ph*2)+1)/2;
    const ax=cx+Math.cos(ph)*r*m,ay=cy+Math.sin(ph)*r*.6*m;const w=Math.max(2.2,2.4/s),h=w*1.6;c.fillStyle='rgba(0,0,0,.22)';c.fillRect(ax-w/2+.7,ay-h/2+.7,w,h);c.fillStyle=night>.6?'#7a838c':'#e4e4de';c.fillRect(ax-w/2,ay-h/2,w,h)}
  c.restore()}
function drawTrail(c,o,s){const a=o.tl,n=a.length/3;c.lineCap='round';c.lineWidth=Math.max(1.5/s,2.5);const col=night>.5?'200,215,255':'255,255,255';
  for(let i=1;i<n;i++){c.strokeStyle=`rgba(${col},${(i/n)*.42})`;c.beginPath();c.moveTo(a[i*3-3],a[i*3-2]-LIFT(a[i*3-1]));c.lineTo(a[i*3],a[i*3+1]-LIFT(a[i*3+2]));c.stroke()}
  c.strokeStyle=`rgba(${col},.42)`;c.beginPath();c.moveTo(a[a.length-3],a[a.length-2]-LIFT(a[a.length-1]));c.lineTo(o.dx,o.dy-LIFT(o.dagl));c.stroke()}
function drawSocks(c,t,s){if(!G||!G.sock||s<.22||!W_)return;const ws=WX.vrb?3:WX.ws,to=((WX.vrb?t/80:WX.wd)+180)*Math.PI/180,f=Math.min(1,ws/15),L=Math.max(9,10/s);
  for(const p of G.sock){const wob=Math.sin(t/180+p[0])*(.25-.15*f);c.save();c.translate(p[0],p[1]);c.fillStyle='#555';c.fillRect(-.6/s,-.6/s,1.2/s,1.2/s);c.rotate(to+wob);c.scale(L,L);
    const len=.35+.65*f,droop=1-f;c.beginPath();c.moveTo(-.12,0);c.lineTo(.12,0);c.lineTo(.05*(1-droop*.5),-len);c.lineTo(-.05*(1-droop*.5),-len);c.closePath();c.fillStyle='#ff6a00';c.fill();
    c.fillStyle='#fff';c.fillRect(-.1,-len*.35,.2,len*.15);c.fillRect(-.08,-len*.7,.16,len*.15);c.restore()}}
// stíny mraků podle oblačnosti a větru
const cloudSpr=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(20,28,40,1)');gr.addColorStop(.6,'rgba(20,28,40,.55)');gr.addColorStop(1,'rgba(20,28,40,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);return c})();
const clouds=Array.from({length:12},(_,i)=>({x:(Math.random()-.5)*14000,y:(Math.random()-.5)*10000,r:600+Math.random()*900,a:.6+Math.random()*.4,i}));
function drawClouds(c,dt){if(!W_||night>.6||WX.cover<1||WX.fog)return;const n=[0,2,4,8,12][WX.cover],a=(WX.wd+180)*Math.PI/180,v=Math.max(2,WX.ws)*.5144*14;
  c.save();c.globalAlpha=(.1+.03*WX.cover)*(1-night);for(let i=0;i<n;i++){const k=clouds[i];k.x+=Math.sin(a)*v*dt/1000;k.y-=Math.cos(a)*v*dt/1000;if(k.x>7000)k.x-=14000;if(k.x<-7000)k.x+=14000;if(k.y>5000)k.y-=10000;if(k.y<-5000)k.y+=10000;
    c.drawImage(cloudSpr,k.x-k.r,k.y-k.r*.7,k.r*2,k.r*1.4)}c.restore()}
const parts=Array.from({length:160},()=>({x:Math.random(),y:Math.random(),z:.4+Math.random()*.8}));let flash=0,nextFlash=0;
function drawWx(c,dt,t){
  if(WX.snow||WX.rain){c.fillStyle=c.strokeStyle=WX.snow?'rgba(255,255,255,.85)':'rgba(200,215,235,.45)';c.lineWidth=1;const wx=Math.sin((WX.wd+180)*Math.PI/180)*Math.min(1,WX.ws/20);
    for(const p of parts){p.y+=dt*(WX.snow?.00005:.0009)*p.z;p.x+=dt*(WX.snow?.00002*Math.sin(p.y*20+p.z*9)+wx*.00004:wx*.0003);if(p.y>1){p.y=0;p.x=Math.random()}if(p.x<0)p.x+=1;if(p.x>1)p.x-=1;
      if(WX.snow){c.beginPath();c.arc(p.x*W,p.y*H,1.6*p.z,0,7);c.fill()}else{c.beginPath();c.moveTo(p.x*W,p.y*H);c.lineTo(p.x*W+wx*6,p.y*H+12*p.z);c.stroke()}}}
  if(WX.fog){const a=WX.vis<800?.55:WX.vis<2000?.38:.18;c.fillStyle=`rgba(${night>.5?'90,100,110':'235,238,240'},${a})`;c.fillRect(0,0,W,H)}
  if(WX.ts&&!RM.matches){if(t>nextFlash){flash=1;nextFlash=t+6000+Math.random()*14000}if(flash>0){c.fillStyle=`rgba(230,235,255,${flash*.35})`;c.fillRect(0,0,W,H);flash-=dt/140}}
}

/* ---------- smyčka ---------- */
let lastT=performance.now(),lastSun=0,inertia=null,anim=null;const rip=[];
function frame(t){const dt=Math.min(100,t-lastT);lastT=t;
  if(t-lastSun>60000){lastSun=t;const p0=dayPhase();if(updSun())stDirty=true;const p1=dayPhase();if(p0!==p1)phaseMoment(p1)}
  if(inertia){view.cx-=inertia.vx*dt/view.s;view.cy-=inertia.vy*dt/view.s;const f=Math.exp(-dt/325);inertia.vx*=f;inertia.vy*=f;if(Math.hypot(inertia.vx,inertia.vy)<.02)inertia=null}
  if(tv)tvFrame(t,dt);
  for(const o of AC.values()){const age=Math.min(20,(t-o.t0)/1000),a=o.hd*Math.PI/180,px=o.x+Math.sin(a)*o.ms*age,py=o.y-Math.cos(a)*o.ms*age,k=1-Math.exp(-dt/350);
    o.dx+=(px-o.dx)*k;o.dy+=(py-o.dy)*k;o.dagl+=(o.agl+o.vr*.00508*age-o.dagl)*k;if(o.dagl<0)o.dagl=0;
    const dh=((o.hd-o.dhd+540)%360)-180;o.dhd=(o.dhd+dh*Math.min(1,dt/500)+360)%360;
    if(!o.veh&&!o.gnd&&o.dagl>15){if(!o.tl)o.tl=[];if(t-(o.tlT||0)>900){o.tlT=t;o.tl.push(o.dx,o.dy,o.dagl);if(o.tl.length>150)o.tl.splice(0,3)}}else if(o.gnd&&o.tl)o.tl=null}
  if(follow&&!anim){if(!AC.has(follow.h))follow=null;else{const k=1-Math.exp(-dt/(tv?900:350));view.cx+=(follow.dx-view.cx)*k;view.cy+=(follow.dy-LIFT(follow.dagl)*.5+(sheetView&&W<760?H*.18/view.s:0)-view.cy)*k}}
  if(anim){const p=Math.min(1,(t-anim.t0)/anim.d),e=anim.io?(p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2):1-Math.pow(1-p,3);view.cx=anim.a.cx+(anim.b.cx-anim.a.cx)*e;view.cy=anim.a.cy+(anim.b.cy-anim.a.cy)*e;view.s=anim.a.s*Math.pow(anim.b.s/anim.a.s,e);if(p>=1)anim=null}
  const kk=sv?view.s/sv.s:1,moved=sv&&(Math.abs(view.cx-sv.cx)*view.s>W*M*.8||Math.abs(view.cy-sv.cy)*view.s>H*M*.8||kk<.75||kk>1.4);
  const idle=!drag&&!anim&&!pinch&&!inertia;
  if(stDirty||moved||(sv&&idle&&(sv.cx!==view.cx||sv.cy!==view.cy||sv.s!==view.s)&&t-lastSt>(follow?450:120)))renderStatic();
  ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle=C('bg');ctx.fillRect(0,0,cv.width,cv.height);
  if(sv){const k2=view.s/sv.s,X0=(sv.cx-view.cx)*view.s+(-W*M-W/2)*k2+W/2,Y0=(sv.cy-view.cy)*view.s+(-H*M-H/2)*k2+H/2;ctx.drawImage(st,X0*DPR,Y0*DPR,st.width*k2,st.height*k2)}
  const s=view.s;ctx.setTransform(DPR*s,0,0,DPR*s,DPR*(W/2-view.cx*s),DPR*(H/2-view.cy*s));
  if(night>.2&&activeRwy){const r=RWY.find(r=>r.ids.includes(activeRwy));if(r){const end=r.ids[0]===activeRwy?0:1,T=end?r.B:r.A,ux=end?r.ux:-r.ux,uy=end?r.uy:-r.uy,nx=-uy,ny=ux,R=Math.max(1.4,1.6/s);
    ctx.globalAlpha=night;ctx.fillStyle='#fff2c4';for(let d=30;d<=900;d+=30){const x=T[0]+ux*d,y=T[1]+uy*d;ctx.fillRect(x-R/2,y-R/2,R,R);if(d===300)for(let o=-15;o<=15;o+=3)ctx.fillRect(x+nx*o-R/2,y+ny*o-R/2,R,R)}
    const rd=900-((t%500)/500)*870;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(T[0]+ux*rd,T[1]+uy*rd,Math.max(4,5/s),0,7);ctx.fill();ctx.globalAlpha=1}}
  drawSocks(ctx,t,s);
  const list=[...AC.values()];
  if(s>.35)for(const o of list)if(!o.veh&&o.gnd&&o.gs<1)drawAmbient(ctx,o,t,s);
  for(const o of list)if(o.veh)drawVeh(ctx,o,t,s);
  for(const o of list)if(o.tl&&o.tl.length>5)drawTrail(ctx,o,s);
  list.sort((a,b)=>a.dagl-b.dagl);for(const o of list)if(!o.veh)drawAc(ctx,o,t,s);
  drawClouds(ctx,dt);
  for(let i=rip.length-1;i>=0;i--){const r=rip[i],p=(t-r.t0)/420;if(p>=1){rip.splice(i,1);continue}ctx.strokeStyle=`rgba(255,210,31,${(1-p)*.8})`;ctx.lineWidth=2/s;ctx.beginPath();ctx.arc(r.x,r.y,(6+34*(1-(1-p)*(1-p)))/s,0,7);ctx.stroke()}
  if(s>.8&&G){ctx.save();ctx.translate(338,-560);const z=7/s;ctx.scale(z,z);ctx.fillStyle='#d6202f';ctx.beginPath();ctx.moveTo(0,.35);ctx.bezierCurveTo(-1,-.3,-.45,-1,0,-.45);ctx.bezierCurveTo(.45,-1,1,-.3,0,.35);ctx.fill();ctx.restore()}
  ctx.setTransform(DPR,0,0,DPR,0,0);drawWx(ctx,dt,t);
  const ag=(Date.now()-feedOk)/1000;$('live').className=!feedOk||ag>30?'dead':ag>8?'stale':'';
  requestAnimationFrame(frame)}

/* ---------- ovládání kamery ---------- */
let drag=null,pinch=null;const ptrs=new Map();
function resize(){DPR=Math.min(2,window.devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;stDirty=true}
addEventListener('resize',resize);
const clampS=s=>clamp(s,.03,4);
function zoomAt(f,px,py){const s2=clampS(view.s*f),wx=view.cx+(px-W/2)/view.s,wy=view.cy+(py-H/2)/view.s;view.s=s2;view.cx=wx-(px-W/2)/s2;view.cy=wy-(py-H/2)/s2}
function flyTo(x,y,s,d=700,io=false){anim={t0:performance.now(),d,io,a:{...view},b:{cx:x,cy:y,s:clampS(s)}};if(RM.matches){Object.assign(view,anim.b);anim=null}}
function fitS(){const wide=W>=760,top=wide?0:70,left=wide&&sheetView?410:0,aw=W-left-24,ah=H-top-24;return{s:Math.min(aw/4300,ah/3100),left,top}}
function fit(d){const f=fitS();flyTo(-425-(f.left/2)/f.s,-260-(f.top/2)/f.s,f.s,d||700,!!d)}
function userMoved(){follow=null;inertia=null;anim=null;if(tv)setTV(false)}
cv.addEventListener('wheel',e=>{e.preventDefault();userMoved();zoomAt(Math.exp(-e.deltaY*.0015),e.clientX,e.clientY)},{passive:false});
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});anim=null;inertia=null;
  if(ptrs.size===1)drag={x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,t:performance.now()};else if(ptrs.size===2){const [a,b]=[...ptrs.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),mx:(a.x+b.x)/2,my:(a.y+b.y)/2};drag=null;userMoved()}});
cv.addEventListener('pointermove',e=>{if(!ptrs.has(e.pointerId))return;ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pinch&&ptrs.size===2){const [a,b]=[...ptrs.values()],d=Math.hypot(a.x-b.x,a.y-b.y),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;zoomAt(d/pinch.d,mx,my);view.cx-=(mx-pinch.mx)/view.s;view.cy-=(my-pinch.my)/view.s;pinch={d,mx,my}}
  else if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>6){drag.moved=1;userMoved();cv.classList.add('drag')}
    if(drag.moved){view.cx-=dx/view.s;view.cy-=dy/view.s;const nw=performance.now(),dm=Math.max(1,nw-(drag.lt||nw-16));drag.vx=.7*(dx/dm)+.3*(drag.vx||0);drag.vy=.7*(dy/dm)+.3*(drag.vy||0);drag.lt=nw}
    drag.x=e.clientX;drag.y=e.clientY}});
let lastTap=0;
function up(e){if(!ptrs.has(e.pointerId))return;ptrs.delete(e.pointerId);cv.classList.remove('drag');
  if(drag&&!drag.moved&&performance.now()-drag.t<450){const now=performance.now();if(now-lastTap<300){userMoved();zoomAt(2,e.clientX,e.clientY);lastTap=0}else{lastTap=now;tap(e.clientX,e.clientY)}}
  else if(drag&&drag.moved&&performance.now()-drag.lt<60&&!RM.matches&&Math.hypot(drag.vx,drag.vy)>.08&&ptrs.size===0)inertia={vx:drag.vx,vy:drag.vy};
  if(ptrs.size<2)pinch=null;drag=null;if(ptrs.size===1){const p=[...ptrs.values()][0];drag={x:p.x,y:p.y,sx:p.x,sy:p.y,t:0,moved:1}}}
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
function tap(px,py){const wx=view.cx+(px-W/2)/view.s,wy=view.cy+(py-H/2)/view.s;rip.push({x:wx,y:wy,t0:performance.now()});
  if(tv){setTV(false);return}
  let best=null,bd=(COARSE?40:28)/view.s;for(const o of AC.values()){if(o.veh&&view.s<.3)continue;const d=Math.hypot(o.dx-wx,o.dy-LIFT(o.dagl)-wy);if(d<bd){bd=d;best=o}}
  if(best){select(best);return}
  if(G)for(const t of G.tower||[]){const z=Math.max(14,16/view.s);if(Math.hypot(t.p[0]-wx,t.p[1]-z*.6-wy)<Math.max(z*.7,24/view.s)){buzz(6);openSheet('tower');return}}
  if(view.s>.8&&Math.hypot(338-wx,-560-wy)<12/view.s){moment('havel'+Date.now(),9,'Václav Havel <span style="color:#d6202f">♥</span>',null,8000,0);return}
  sx.setTransform(1,0,0,1,0,0);for(const t of TERMS)if(sx.isPointInPath(t.path,wx,wy)){buzz(6);openSheet('term',t);return}
  closeSheet()}
$('zin').onclick=()=>{userMoved();zoomAt(1.6,W/2,H/2)};$('zout').onclick=()=>{userMoved();zoomAt(1/1.6,W/2,H/2)};$('home').onclick=()=>{userMoved();closeSheet();fit()};
$('brand').onclick=()=>openSheet('overview');$('wx').onclick=()=>openSheet('weather');$('log').onclick=()=>openSheet('log');$('tower').onclick=()=>setTV(!tv);
addEventListener('keydown',e=>{if(e.key==='Escape'){if(tv)setTV(false);else closeSheet()}else if(e.key==='+'||e.key==='=')zoomAt(1.4,W/2,H/2);else if(e.key==='-')zoomAt(1/1.4,W/2,H/2)});

/* ---------- bottom sheet ---------- */
function select(o){if(o!==sel)buzz(8);sel=o;openSheet('plane',o);
  const sx_=(o.dx-view.cx)*view.s+W/2,sy_=(o.dy-LIFT(o.dagl)-view.cy)*view.s+H/2,bottom=W<760?H*.55:H;
  if(sx_<40||sx_>W-40||sy_<80||sy_>bottom)flyTo(o.dx,o.dy+(W<760?H*.18/Math.max(view.s,.35):0),Math.max(view.s,.35),650)}
function openSheet(v,arg){sheetView={v,arg};if(v!=='plane'){sel=null;follow=null}renderSheet();$('sheet').classList.add('on');document.body.classList.add('sheet');$('shBody').scrollTop=0}
function closeSheet(){$('sheet').classList.remove('on');document.body.classList.remove('sheet');sheetView=null;sel=null;if(!tv)follow=null}
function fl(o,extra){const b=badge(o);return`<li data-h="${esc(o.h)}"><span class="sign">${esc(o.f||o.r||o.h)}</span><span class="rt">${esc(rtTxt(o)||tyName(o)||o.ty)}<small>${esc(alName(o)||b.p)}</small></span><span class="num">${esc(extra)}</span></li>`}
function flList(arr,fmt,empty){return arr.length?`<ul class="fl">${arr.map(fmt).join('')}</ul>`:`<p class="empty">${empty}</p>`}
function atisTxt(){const m=W_;if(!m)return'Věž zrovna mlčí, počasí se ještě načítá.';const NATO=['Alfa','Bravo','Charlie','Delta','Echo','Foxtrot','Golf','Hotel','India','Juliett','Kilo','Lima','Mike','November','Oscar','Papa','Quebec','Romeo','Sierra','Tango','Uniform','Victor','Whiskey','X-ray','Yankee','Zulu'],L=NATO[new Date().getUTCHours()%26],tc=x=>x<0?'mínus '+(-x):String(x);
  return`<b>Ruzyně, informace ${L}.</b> Dráha v používání ${esc(activeRwy||'24')}. Vítr ${m.wspd?(WX.vrb?'proměnlivý':esc(m.wdir)+' stupňů')+', '+esc(m.wspd)+' uzlů':'klid'}. ${/CAVOK/.test(m.rawOb)?'CAVOK.':'Dohlednost '+(WX.vis>=9999?'10 kilometrů a více':WX.vis+' metrů')+'.'} Teplota ${tc(m.temp)}, rosný bod ${tc(m.dewp)}. QNH ${esc(m.altim)}. Při prvním spojení ohlaste, že máte informaci ${L}.`}
function renderSheet(soft){if(!sheetView)return;const {v,arg}=sheetView;let T='',B='';
  if(v==='plane'){const o=arg;if(!AC.has(o.h)){closeSheet();return}const b=badge(o),inLog=LOG[o.r||o.h];
    T=`<div><span class="sign">${esc(o.f||o.r||o.h)}</span> <b>${esc(alName(o))}</b></div>`;
    B=`<p class="big">${o.veh?'Vozidlo na odbavovací ploše':esc(rtTxt(o)||(o.rt?'Trasa nejistá':'Trasa neznámá'))}</p>
      <span class="badge ${b.k}"><i></i>${esc(b.t)}</span> <span class="sub" style="display:inline">${esc(b.t!==b.p?b.p:'')}${o.sq==='7700'?', nouzový kód 7700':o.sq==='7600'?', bez spojení 7600':''}</span>
      <div class="grid"><div><small>Typ</small>${esc(tyName(o)||'?')}${o.ty?` <span class="num">(${esc(o.ty)})</span>`:''}</div><div><small>Imatrikulace</small><span class="num">${esc(o.r||'?')}</span></div>
      <div><small>Výška</small><span class="num">${o.gnd?'na zemi':o.alt!=null?Math.round(o.alt).toLocaleString('cs')+' ft\n'+Math.round(o.agl).toLocaleString('cs')+' m nad letištěm':'?'}</span></div>
      <div><small>Rychlost</small><span class="num">${o.gs!=null?Math.round(o.gs)+' kt\n'+Math.round(o.gs*1.852)+' km/h':'?'}</span></div></div>
      <div class="btns"><button class="pri" data-act="follow">${follow===o?'Nesledovat':'Sledovat'}</button>${o.veh?'':`<button data-act="spot">${inLog?'V deníku, zapsat znovu':'Zapsat do deníku'}</button>`}</div>
      ${inLog?`<p class="note">Poprvé spatřeno ${new Date(inLog.first).toLocaleDateString('cs')}, celkem ${inLog.n}×.</p>`:''}`}
  else if(v==='term'){const t=arg,role=TROLE[t.name],{arr,dep}=lists(),sch=role[2];
    const f=o=>{if(sch<0)return false;const cc=otherCC(o);return cc?(SCH.has(cc)===!!sch):false};
    let near=0;for(const o of AC.values())if(!o.veh&&o.gnd&&o.gs<2&&Math.hypot(o.dx-t.cx,o.dy-t.cy)<500)near++;
    T=`<h2 id="shT2">${esc(t.name)}</h2>`;B=`<p class="sub">${esc(role[0])}</p><div class="stats"><div><b>${near}</b><small>letadel stojí poblíž</small></div><div><b>${arr.filter(x=>f(x[1])).length}</b><small>přiletí</small></div><div><b>${dep.filter(x=>f(x[1])).length}</b><small>odletí</small></div></div>
      ${sch<0?'<p class="note">Tady se odbavují lety, které v otevřených datech většinou nevidíme.</p>':`<h3>Přílety ${role[1]}</h3>${flList(arr.filter(x=>f(x[1])).slice(0,6),([m,o])=>fl(o,'za '+Math.max(1,Math.round(m))+' min'),'Teď sem nikdo nemíří.')}
      <h3>Odlety ${role[1]}</h3>${flList(dep.filter(x=>f(x[1])).slice(0,6),([d,o])=>fl(o,d<0?(o.gs>3?'pojíždí':'u brány'):Math.round(o.agl)+' m'),'Teď odsud nikdo neodlétá.')}
      <p class="note">Rozdělení podle cílové země z trasy letu (Schengen ano či ne), ne podle letištní tabule.</p>`}`}
  else if(v==='tower'){const c=counts(),{arr,dep}=lists();T=`<h2>Věž Ruzyně</h2>`;
    B=`<p class="sub">Provozní souhrn z dat, která vidíme</p><div class="stats"><div><b>${c.g}</b><small>na zemi</small></div><div><b>${c.a}</b><small>ve vzduchu</small></div><div><b>${c.v}</b><small>vozidel</small></div></div>
      <h3>Dráha v provozu</h3><p><span class="sign rwy">${esc(activeRwy||'24')}</span> <span class="sub" style="display:inline">${esc(rwyWhy)}</span></p>
      <div class="btns"><button class="pri" data-act="tv">Spustit Tower Mode</button></div>
      <h3>Nejbližší přílety</h3>${flList(arr.slice(0,4),([m,o])=>fl(o,'za '+Math.max(1,Math.round(m))+' min'),'Na přiblížení teď nikdo není.')}
      <details><summary>ATIS (neoficiální)</summary><p>${atisTxt()}</p><p class="note">Sestaveno z METARu. Skutečný ATIS vysílá ŘLP.</p></details>`}
  else if(v==='weather'){const m=W_;T=`<h2>Počasí na Ruzyni</h2>`;
    B=m?`<p class="big">${esc(wxWord().replace(/^./,c=>c.toUpperCase()))}, ${tC(m.temp)}${m.wspd?`, vítr ${Math.round(m.wspd*1.852)} km/h`:', bezvětří'}</p>
      <div class="grid"><div><small>Vítr</small><span class="num">${m.wspd?(WX.vrb?'proměnlivý':esc(m.wdir)+'°')+' '+esc(m.wspd)+(m.wgst?'G'+esc(m.wgst):'')+' kt':'klid'}</span></div><div><small>Dohlednost</small><span class="num">${WX.vis>=9999?'10 km a více':WX.vis>=1000?(WX.vis/1000).toLocaleString('cs')+' km':WX.vis+' m'}</span></div>
      <div><small>Teplota / rosný bod</small><span class="num">${tC(m.temp)} / ${tC(m.dewp)}</span></div><div><small>Tlak QNH</small><span class="num">${esc(m.altim)} hPa</span></div>
      <div><small>Oblačnost</small>${(m.clouds||[]).map(c=>esc(({FEW:'skoro jasno',SCT:'polojasno',BKN:'oblačno',OVC:'zataženo'}[c.cover]||c.cover))+(c.base?' '+Math.round(c.base*.3048/10)*10+' m':'')).join(', ')||'bez oblačnosti pod 1 500 m'}</div><div><small>Pozorováno</small><span class="num">${new Date(m.obsTime*1000).toLocaleTimeString('cs',{hour:'2-digit',minute:'2-digit'})}</span></div></div>
      <details><summary>Pro piloty: METAR</summary><p class="raw">${esc(m.rawOb)}</p></details><p class="note">Zdroj: METAR LKPR z aviationweather.gov. Déšť, sníh, mlha a mraky na mapě jsou výtvarný výklad těchto dat.</p>`:'<p class="empty">Počasí se načítá.</p>'}
  else if(v==='overview'){const c=counts(),{arr,dep}=lists();T=`<h2>Malá Ruzyně</h2>`;
    B=`<p class="sub">Živé dioráma Letiště Václava Havla. ${esc(dayPhase().replace(/^./,x=>x.toUpperCase()))}, dráha ${esc(activeRwy||'24')}.</p><div class="stats"><div><b>${c.g}</b><small>na zemi</small></div><div><b>${c.a}</b><small>ve vzduchu</small></div><div><b>${c.v}</b><small>vozidel</small></div></div>
      <h3>Přilétají</h3>${flList(arr.slice(0,5),([m,o])=>fl(o,'za '+Math.max(1,Math.round(m))+' min'),'Teď nikdo na přiblížení.')}
      <h3>Odlétají</h3>${flList(dep.slice(0,5),([d,o])=>fl(o,d<0?(o.gs>3?'pojíždí':'u brány'):Math.round(o.agl)+' m'),'Teď nikdo neodlétá.')}
      <p class="note">Klepněte na letadlo, terminál, věž nebo počasí. Věž v doku spustí Tower Mode.${navigator.standalone===false?' Na plochu: Sdílet, Přidat na plochu.':''}</p>
      <p class="note">Letadla a vozidla s majákem: <a href="https://adsb.fi" target="_blank" rel="noopener">adsb.fi</a>. Trasy: <a href="https://www.adsbdb.com" target="_blank" rel="noopener">adsbdb</a>. Počasí: <a href="https://aviationweather.gov" target="_blank" rel="noopener">AWC</a>. Mapa © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>. Drobné šedé vozíky u stojících letadel jsou ilustrační, ne skutečná data. Neslouží k navigaci.</p>`}
  else if(v==='log'){const items=Object.values(LOG).sort((a,b)=>b.last-a.last),types={},als=new Set();for(const e of items){if(e.t)types[e.t]=(types[e.t]||0)+1;if(e.al)als.add(e.al)}
    T=`<h2>Deník pozorování</h2>`;B=items.length?`<div class="stats"><div><b>${items.length}</b><small>letadel</small></div><div><b>${Object.keys(types).length}</b><small>typů</small></div><div><b>${als.size}</b><small>aerolinek</small></div></div>
      <h3>Sbírka typů</h3><div class="types">${Object.entries(types).sort((a,b)=>b[1]-a[1]).map(([t,n])=>`<span class="${Date.now()-(items.find(e=>e.t===t)||{}).first<864e5?'new':''}">${esc(t)}${n>1?' ×'+n:''}</span>`).join('')}</div>
      <h3>Naposledy</h3><ul class="fl">${items.slice(0,40).map(e=>`<li data-h="${esc(e.h)}"><span class="sign">${esc(e.f||e.r)}</span><span class="rt">${esc(e.d||e.t)}<small>${esc([e.r,e.al].filter(Boolean).join(', '))}</small></span><span class="num">${new Date(e.last).toLocaleDateString('cs',{day:'numeric',month:'numeric'})}</span></li>`).join('')}</ul>
      <div class="btns"><button data-act="copylog">Kopírovat deník</button><button data-act="clearlog">${clearArm?'Opravdu smazat?':'Smazat deník'}</button></div>`
      :'<p class="big">Zatím prázdno.</p><p class="sub">Klepněte na letadlo a zapište ho do deníku. Každý nový typ dostane razítko.</p>'}
  if(!(soft&&v==='plane'&&$('shBody').matches(':active'))){$('shT').innerHTML=T;$('shBody').innerHTML=B}}
let clearArm=0;
$('shX').onclick=closeSheet;
$('shBody').addEventListener('click',e=>{const a=e.target.closest('[data-act]');if(a){const act=a.dataset.act;
    if(act==='follow'){const o=sheetView.arg;follow=follow===o?null:o;if(follow&&view.s<.35)flyTo(o.dx,o.dy,.5,600);renderSheet()}
    else if(act==='spot')spot(sheetView.arg);
    else if(act==='tv')setTV(true);
    else if(act==='copylog'){const txt=Object.values(LOG).map(e=>[new Date(e.first).toLocaleDateString('cs'),e.r,e.t,e.al,e.f].join('\t')).join('\n');navigator.clipboard&&navigator.clipboard.writeText(txt).then(()=>moment('cp'+Date.now(),9,'Deník zkopírován do schránky',null,5000,0)).catch(()=>{})}
    else if(act==='clearlog'){if(clearArm){LOG={};saveLog();clearArm=0;updHud()}else{clearArm=1;setTimeout(()=>{clearArm=0;if(sheetView&&sheetView.v==='log')renderSheet()},4000)}renderSheet()}
    return}
  const l=e.target.closest('li[data-h]');if(l){const o=AC.get(l.dataset.h);if(o){select(o);flyTo(o.dx,o.dy,Math.max(view.s,.5),650)}else moment('na'+l.dataset.h,9,'Tohle letadlo teď v okolí Prahy nevidíme',null,5000,60000)}});
// tažení sheetu dolů
{const sh=$('sheet'),hd=$('shHead');let sw=null;
  hd.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;sw={y:e.clientY,t:performance.now(),dy:0,id:e.pointerId};hd.setPointerCapture(e.pointerId);sh.style.transition='none'});
  hd.addEventListener('pointermove',e=>{if(!sw||e.pointerId!==sw.id)return;let dy=e.clientY-sw.y;if(dy<0)dy=-Math.sqrt(-dy)*3;sw.dy=dy;sh.style.transform=`translateY(${dy}px)`});
  const end=()=>{if(!sw)return;const v=sw.dy/Math.max(1,performance.now()-sw.t),close=sw.dy>90||(v>.11&&sw.dy>16);sw=null;if(close)closeSheet();sh.style.transition='';sh.style.transform=''};
  hd.addEventListener('pointerup',end);hd.addEventListener('pointercancel',end)}

/* ---------- živé momenty ---------- */
const MQ=[],mSeen=new Map();let mOn=null,mLast=0;
function moment(key,prio,html,o,ttl=60000,cool=1800000){const n=Date.now();if(cool&&n-(mSeen.get(key)||0)<cool)return;mSeen.set(key,n);if(MQ.some(m=>m.key===key))return;MQ.push({key,prio,html,h:o?o.h:'',exp:n+ttl});MQ.sort((a,b)=>b.prio-a.prio)}
function pumpM(){const n=Date.now(),el=$('moment');for(let i=MQ.length-1;i>=0;i--)if(MQ[i].exp<n)MQ.splice(i,1);
  if(mOn){if(n<mOn.until)return;el.classList.remove('on');mOn=null;mLast=n;return}
  if(!MQ.length||n-mLast<(MQ[0].prio>=4?3500:12000))return;const m=MQ.shift();mOn={...m,until:n+(m.prio>=9?3200:5000)};el.innerHTML=`<span class="t">${m.html}</span>`;el.dataset.h=m.h;el.classList.add('on')}
setInterval(pumpM,400);
$('moment').addEventListener('click',()=>{const o=AC.get($('moment').dataset.h);$('moment').classList.remove('on');if(mOn)mOn.until=0;if(o){if(tv)setTV(false);select(o);flyTo(o.dx,o.dy,Math.max(view.s,.6),700)}});
const chip=o=>`<span class="sign">${esc(o.f||o.r)}</span>`;
function onGround(o,kind){if(o.veh||!(o.f||o.r)||Math.hypot(o.x,o.y)>6000)return;const rw=rwyFor(o);
  if(kind==='down'){if(mSeen.has('fin'+o.h))return;moment('dn'+o.h,4,`${chip(o)} přistál${rw?' na '+esc(rw):''}${rtBad(o)?'':', přilétá z: '+esc(city(o.rt.o))}`,o,20000)}
  else moment('up'+o.h,4,`${chip(o)} vzlétl${rw?' z '+esc(rw):''}${rtBad(o)?'':', směr '+esc(city(o.rt.d))}`,o,20000)}
function watch(o){if(o.veh)return;const d=Math.hypot(o.x,o.y);
  if((o.k==='wide'||o.k==='quad')&&!o.gnd&&o.dagl<350&&d<6000&&o.vr<-200)moment('fin'+o.h,5,`Právě přistává ${esc(tyName(o)||'velký dálkový letoun')} ${chip(o)}`,o,15000);
  if(o.k==='heli'&&d<10000)moment('heli'+o.h,1,`Nad letištěm je vrtulník ${chip(o)}`,o,40000);
  if(o.sq==='7700')moment('sq'+o.h,6,`${chip(o)} vysílá nouzový kód 7700`,o,60000,3600000)}
function inbound(o){if(dir(o)!=='arr'||o.gnd)return;const d=Math.hypot(o.x,o.y);if(d<45000&&d>8000)moment('in'+o.h,1,`Blíží se ${chip(o)}, ${esc(rtTxt(o))}`,o,90000)}
function phaseMoment(p){const T={'svítání':'Svítá. Letiště se probouzí','ráno':'Ráno nad Ruzyní','den':'Den na Ruzyni','zlatá hodinka':'Zlatá hodinka nad Ruzyní','soumrak':'Soumrak, rozsvěcí se dráhová světla','noc':'Noc nad Ruzyní'};moment('ph'+p,2,esc(T[p]),null,120000,3*3600000)}
function wxMoments(o){if(WX.snow&&!o.snow)moment('wsn',3,'Nad letištěm začíná sněžit',null,600000,3600000);if(WX.rain&&!o.rain)moment('wra',2,'Na Ruzyni začíná pršet',null,600000,3600000);
  if(WX.fog&&!o.fog)moment('wfg',2,'Přichází mlha, dohlednost klesá',null,600000,3600000);if(WX.ts&&!o.ts)moment('wts',3,'Nad letištěm je bouřka',null,600000,3600000);
  if(!WX.fog&&o.fog)moment('wfg0',1,'Mlha se zvedá',null,600000,3600000)}
setInterval(()=>{if(night>.5){let a=0;for(const o of AC.values())if(!o.veh&&!o.gnd&&Math.hypot(o.x,o.y)<30000)a++;if(a===0)moment('quiet',0,'Na nebi nad Ruzyní je teď klid',null,120000,3600000)}},60000);

/* ---------- Tower Mode: živý spořič obrazovky ---------- */
let tvT=null,tvSince=0,tvZoom=.5,wl=null,lastDir=0,panI=0,panT=0;
function tvScore(o){if(o.veh||!(o.f||o.r))return -1;const d=Math.hypot(o.x,o.y);
  if(!o.gnd&&o.dagl<700&&d<9000&&o.vr<-150)return 100-d/300;if(o.gnd&&o.gs>40)return 96;if(!o.gnd&&o.dagl<900&&o.vr>200&&d<9000)return 86;
  if(!o.gnd&&o.dagl<2500&&d<30000&&o.vr<-100)return 60-d/1000;if(o.gnd&&o.gs>6)return 40+(o.seed%10);return -1}
const tvZ=o=>o.gnd?(o.gs>40?.45:.9):o.dagl<900?.32:.15;
function director(t){let best=null,bs=-1;for(const o of AC.values()){const sc=tvScore(o)+(o===tvT?12:0);if(sc>bs){bs=sc;best=o}}
  const cur=tvT&&AC.has(tvT.h)?tvScore(tvT):-1,hold=t-tvSince<16000;
  if(bs>=0&&best!==tvT&&(cur<0||!hold||(tvScore(best)>=86&&cur<86))){tvT=best;tvSince=t;follow=null;tvZoom=tvZ(best);flyTo(best.dx,best.dy-LIFT(best.dagl)*.5,tvZoom,1800,true);setTimeout(()=>{if(tv&&tvT===best)follow=best},1850)}
  else if(bs<0&&tvT){tvT=null;follow=null;panT=0}
  if(tvT){tvZoom=tvZ(tvT);$('capT').innerHTML=`${chip(tvT)} ${esc(phase(tvT))}<small>${esc(rtTxt(tvT)||tyName(tvT))}</small>`}
  else{$('capT').innerHTML=`Tower Mode<small>Je klid, rozhlížím se po letišti</small>`;
    if(t-panT>22000){panT=t;const f=fitS(),V=[[-425,-260,f.s],[400,-720,.5],[-1700,-420,.3],[1300,700,.35]][panI++%4];flyTo(V[0],V[1],V[2],3200,true)}}
  $('cap').classList.add('on')}
function tvFrame(t,dt){if(t-lastDir>1000){lastDir=t;director(t)}if(tvT&&!anim)view.s*=Math.pow(tvZoom/view.s,Math.min(1,dt/2000))}
async function lock(){try{if(tv&&navigator.wakeLock&&!wl){wl=await navigator.wakeLock.request('screen');wl.addEventListener('release',()=>{wl=null})}}catch(e){}}
function setTV(on){if(tv===on)return;tv=on;document.body.classList.toggle('tv',on);$('tower').setAttribute('aria-pressed',on);
  if(on){closeSheet();tvT=null;tvSince=0;lastDir=0;panT=0;lock();buzz(10);try{if(!COARSE&&document.fullscreenEnabled&&!document.fullscreenElement)document.documentElement.requestFullscreen().catch(()=>{})}catch(e){}}
  else{tvT=null;follow=null;$('cap').classList.remove('on');if(wl){wl.release().catch(()=>{});wl=null}try{if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})}catch(e){}}}
$('capX').onclick=()=>setTV(false);
$('capT').onclick=()=>{const o=tvT;setTV(false);if(o)select(o)};

/* ---------- deník pozorování ---------- */
let LOG={};try{LOG=JSON.parse(localStorage.getItem('spot1')||'{}')}catch(e){}
function saveLog(){try{localStorage.setItem('spot1',JSON.stringify(LOG))}catch(e){}}
function spot(o){const k=o.r||o.h,n=Date.now(),ex=LOG[k],newType=!!o.ty&&!Object.values(LOG).some(e=>e.t===o.ty),al=alName(o),newAl=!!al&&!Object.values(LOG).some(e=>e.al===al);
  if(ex){ex.last=n;ex.n++;ex.f=o.f||ex.f}else LOG[k]={r:o.r||'',h:o.h,t:o.ty||'',d:tyName(o),al,f:o.f||'',first:n,last:n,n:1};saveLog();updHud();
  const st_=$('stamp');st_.innerHTML=newType?`Nový typ<small>${esc(tyName(o)||o.ty)}</small>`:newAl?`Nová aerolinka<small>${esc(al)}</small>`:ex?`Znovu spatřeno<small>${esc(o.r||o.f)}</small>`:`Zapsáno<small>${esc(o.r||o.f)}</small>`;
  st_.classList.remove('on');void st_.offsetWidth;st_.classList.add('on');buzz(newType?[12,40,12]:10);renderSheet()}

/* ---------- start ---------- */
resize();updSun();{const f=fitS();view.s=f.s;view.cx=-425-(f.left/2)/f.s;view.cy=-260-(f.top/2)/f.s}
fetch('/geo.json').then(r=>r.json()).then(g=>{G=g;build(g);stDirty=true});
metar();poll();requestAnimationFrame(frame);updHud();
setTimeout(()=>{const c=counts(),p=dayPhase();const T={'noc':'Noc nad Ruzyní','svítání':'Svítá nad Ruzyní','soumrak':'Soumrak nad Ruzyní','ráno':'Ráno nad Ruzyní','zlatá hodinka':'Zlatá hodinka nad Ruzyní','den':'Živě z Ruzyně'}[p];
  moment('intro',5,`${esc(T)}: ${c.g} letadel na zemi, ${c.a} ve vzduchu`,null,20000,0);
  try{if(!localStorage.getItem('hint2')){localStorage.setItem('hint2','1');moment('hint',3,'Klepněte na letadlo, terminál nebo věž',null,60000,0)}}catch(e){}},2600);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){lastT=performance.now();lock();if(updSun())stDirty=true}});
}
