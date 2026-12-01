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
const view={cx:-425,cy:-260,s:.2,rot:0,tilt:0};
// kamera: rotace a náklon; heights jdou ve směru LV (svět/metr), LU = výška letadel, VD = směr k divákovi na zemi
let LV=[0,-.72],LU=[0,-1],VD=[0,1];
function camM(v){const c=Math.cos(v.rot),sn=Math.sin(v.rot),cp=1-.5*v.tilt;return[v.s*c,v.s*cp*sn,-v.s*sn,v.s*cp*c]}
// 6.0: skutečná perspektivní kamera (stejná matematika pro WebGL i pro dotyky a popisky)
let G3on=false,T3=null;const G3={ready:false};const FOV3=34*Math.PI/180,F3=1/Math.tan(FOV3/2);
function cam3(v=view){const te=v.tilt*clamp((v.s-.06)/.22,0,1),el=(88-66*te)*Math.PI/180,sn=Math.sin(v.rot),c=Math.cos(v.rot),D=H*F3/(2*v.s),ce=Math.cos(el),se=Math.sin(el);
  const C=[v.cx+sn*D*ce,v.cy+c*D*ce,D*se],Fv=[-sn*ce,-c*ce,-se],Rv=[c,-sn,0],Uv=[-sn*se,-c*se,ce];return{C,F:Fv,R:Rv,U:Uv,D,el}}
function proj3(x,y,h,v=view){const k=cam3(v),dx=x-k.C[0],dy=y-k.C[1],dz=h-k.C[2],z=dx*k.F[0]+dy*k.F[1]+dz*k.F[2],xs=dx*k.R[0]+dy*k.R[1],ys=dx*k.U[0]+dy*k.U[1]+dz*k.U[2],q=F3*H/2/Math.max(z,.01);return[CX0+xs*q,CY0-ys*q,z]}
function unproj3(px,py,v=view){const k=cam3(v),a=(px-CX0)/(F3*H/2),b=-(py-CY0)/(F3*H/2),d=[k.F[0]+k.R[0]*a+k.U[0]*b,k.F[1]+k.R[1]*a+k.U[1]*b,k.F[2]+k.U[2]*b];const dz=Math.min(d[2],-.02),t=-k.C[2]/dz;return[k.C[0]+d[0]*t,k.C[1]+d[1]*t]}
function camVecs(v){const c=Math.cos(v.rot),sn=Math.sin(v.rot),cp=1-.5*v.tilt,k=(.72+.42*v.tilt)/cp;LV=[-sn*k,-c*k];LU=[LV[0]/.72,LV[1]/.72];VD=[sn,c]}
function setCam(c,v,ox=0,oy=0,offX=0,offY=0){const m=camM(v),X=v.cx-ox,Y=v.cy-oy;c.setTransform(DPR*m[0],DPR*m[1],DPR*m[2],DPR*m[3],DPR*(offX+CX0-(m[0]*X+m[2]*Y)),DPR*(offY+CY0-(m[1]*X+m[3]*Y)))}
function proj(x,y,v=view,h=0){if(G3on)return proj3(x,y,h,v);const m=camM(v);return[m[0]*(x-v.cx)+m[2]*(y-v.cy)+CX0,m[1]*(x-v.cx)+m[3]*(y-v.cy)+CY0]}
function scr2w(dx,dy,v=view){if(G3on){const p=unproj3(CX0+dx,CY0+dy,v);return[p[0]-v.cx,p[1]-v.cy]}const m=camM(v),det=m[0]*m[3]-m[1]*m[2];return[(m[3]*dx-m[2]*dy)/det,(-m[1]*dx+m[0]*dy)/det]}
function unproj(px,py,v=view){if(G3on)return unproj3(px,py,v);const d=scr2w(px-CX0,py-CY0,v);return[v.cx+d[0],v.cy+d[1]]}
const lifted=o=>{if(G3on)return[o.dx,o.dy];const l=LIFT(o.dagl);return[o.dx+LU[0]*l,o.dy+LU[1]*l]};
let follow=null,sel=null,G=null,sheetView=null,tv=false,shH=0;
const PERF={fr:[],ft:[],st:[]},QS=new URLSearchParams(location.search),TOFF=QS.get('t')&&!isNaN(Date.parse(QS.get('t')))?Date.parse(QS.get('t'))-Date.now():0,NOW=()=>Date.now()+TOFF;

/* ---------- světlo: den, zlatá hodinka, soumrak, noc ---------- */
const PAL={
 bg:['#cdd3a4','#141f2c'],farm:['#d6cf9c','#15212e'],grass:['#a2c58a','#172632'],wood:['#6c9a62','#111d27'],urban:['#e9e1d1','#1b2531'],water:['#79b6c4','#0d1f31'],
 roadC:['#c2baa8','#0c121a'],road:['#fbf6ea','#323d4a'],rail:['#8b857c','#3b4350'],apron:['#dad5ca','#2c3642'],twy:['#9fa5ad','#26303b'],rwy:['#4b5058','#1d242d'],
 mark:['#ffffff','#a6b0bb'],twyLine:['#f2c200','#9a8a2c'],bld:['#efe9df','#2a3340'],bldT:['#f7f7f5','#4a4334'],hangar:['#dfe4ea','#2f3a47'],park:['#c6c4bf','#232c37']
};
/* ---------- výtvarný směr: celé letiště jako hračka na podstavci ----------
   A dřevěná hračka, B sběratelský model, C útulný svět, S syntéza (výchozí). Přepínač ?style=a|b|c pro srovnání. */
const ARTS={
  a:{pal:{grass:'#6fbf4e',farm:'#cfe08a',wood:'#2f8f45',urban:'#f3e6c4',water:'#4fb3e0',apron:'#f1e4c4',twy:'#7e8fa6',rwy:'#4d5a6e',road:'#fffaf0',roadC:'#d8b98a',park:'#d9cdb3'},
     farmC:['#bfe07a','#d8e68f','#a7d470','#e8dc86','#c6e39a','#b4dc7a'],table:['#e9dcc4','#0c1119'],side:['#c98a4b','#3a2a1d'],rim:'#f6d9ae',thick:70,
     roofs:['#e2463a','#2f7fd1','#f4c21b','#3aa35a','#ef7d2b'],term:['#f7f3ea','#e2463a'],outline:'rgba(40,32,24,.55)',tree:'#2f9a4a',tex:null,round:3.2},
  b:{pal:{grass:'#93b878',farm:'#cfcb98',wood:'#4f7d4a',urban:'#e4ddcf',water:'#6aa6b8',apron:'#d2cdc2',twy:'#8d95a0',rwy:'#3f444c',road:'#f2efe8',roadC:'#b3ab9c',park:'#bdbab3'},
     farmC:['#cfc996','#c2cc93','#b5c487','#d4c38f','#c9d1ab','#bcc28a'],table:['#2a2d31','#0a0d12'],side:['#1d1f22','#121418'],rim:'#5b5f66',thick:40,
     roofs:['#d9dcdf','#c9cdd2','#e2e0da','#bfc6ce'],term:['#f1f1ef','#9fb3c4'],outline:null,tree:'#3e6e3f',tex:'stripes',round:.8},
  c:{pal:{grass:'#97cf6e',farm:'#e6dc98',wood:'#4fa85a',urban:'#f6ead6',water:'#79c8d6',apron:'#efe6d3',twy:'#97a6b8',rwy:'#5d6a7c',road:'#fffbf2',roadC:'#e2cfae',park:'#e2d6bf'},
     farmC:['#e8dd96','#cfe49a','#bfdc8a','#f0d590','#d8e8ad','#c8dd8c'],table:['#f3e9da','#0d121b'],side:['#e9d2b0','#2d2a2a'],rim:'#fff7ea',thick:55,
     roofs:['#e98a6a','#5fb3b3','#f2c76b','#8fbf7f','#a8a3d8','#f0a6a0'],term:['#fbf6ec','#5fb3b3'],outline:null,tree:'#4fae5c',tex:'flock',round:2.6},
};
ARTS.s={...ARTS.c,pal:{...ARTS.c.pal,grass:'#8ccc62',wood:'#3f9f52',rwy:'#566378',twy:'#8c9cb1',water:'#5fbfdc'},farmC:['#b9dc84','#a6d376','#cde59a','#e6d98e','#9ccd72','#c4e08f'],
  roofs:['#e7785c','#4fa9b0','#f2c35a','#7fb86e','#9a93d6','#ef9c8e'],side:['#d9a873','#33291f'],rim:'#fff3dd',thick:62,outline:'rgba(60,48,36,.22)',tree:'#3fa452',tex:'flock',round:2.8};
ARTS.s.pal.farm='#c9df8e';ARTS.s.pal.urban='#f1ead8';ARTS.s.table=['#ece0cc','#1d2536'];ARTS.s.side=['#cf9b63','#5a4532'];ARTS.s.thick=120;
const ART=ARTS[(new URLSearchParams(location.search).get('style')||'s').toLowerCase()]||ARTS.s;
for(const k in ART.pal)if(PAL[k])PAL[k][0]=ART.pal[k];Object.assign(PAL,{grass:[PAL.grass[0],'#1d3a3a'],farm:[PAL.farm[0],'#203538'],wood:[PAL.wood[0],'#123027'],urban:[PAL.urban[0],'#263040'],water:[PAL.water[0],'#16304a']});PAL.bg[0]=ART.table[0];PAL.bg[1]=ART.table[1];
const SNOW='#eef2f5';
const hex=h=>{h=h.replace('#','');return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16))};
const mixH=(a,b,t)=>{const x=hex(a),y=hex(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
let night=0,sunS={el:30,az:180},golden=0,twi=0;
const C=k=>{let c=mixH(PAL[k][0],PAL[k][1],night);if(WX.snow&&(k==='grass'||k==='farm'||k==='urban'))c=mixH(c,night>.5?'#3a4450':SNOW,.72);else if(WX.snow&&k==='wood')c=mixH(c,night>.5?'#2c3540':'#d5dde2',.45);if(WX.rain&&(k==='rwy'||k==='apron'||k==='twy'))c=mixH(c,'#1c232b',.28);return c};
function sun(d){const r=Math.PI/180,n=d/864e5+2440587.5-2451545,L=(280.46+.9856474*n)%360,g=((357.528+.9856003*n)%360)*r,lam=(L+1.915*Math.sin(g)+.02*Math.sin(2*g))*r,e=23.439*r,ra=Math.atan2(Math.cos(e)*Math.sin(lam),Math.cos(lam)),dec=Math.asin(Math.sin(e)*Math.sin(lam)),gm=(280.46061837+360.98564736629*n)%360,Hh=(gm+LON0)*r-ra,la=LAT0*r,el=Math.asin(Math.sin(la)*Math.sin(dec)+Math.cos(la)*Math.cos(dec)*Math.cos(Hh)),az=Math.atan2(-Math.sin(Hh),Math.tan(dec)*Math.cos(la)-Math.sin(la)*Math.cos(Hh));return{el:el/r,az:(az/r+360)%360}}
function dayPhase(){const e=sunS.el,am=sunS.az<180;if(e<-6)return'noc';if(e<0)return am?'svítání':'soumrak';if(e<9)return am?'ráno':'zlatá hodinka';return'den'}
function updSun(){sunS=sun(NOW());const n=clamp((4-sunS.el)/10,0,1),g=clamp(1-Math.abs(sunS.el-3)/7,0,1),tw=clamp(1-Math.abs(sunS.el+3)/4.5,0,1);
  const ch=Math.abs(n-night)>.02||Math.abs(g-golden)>.04||Math.abs(tw-twi)>.04;night=n;golden=g;twi=tw;return ch}

/* ---------- geometrie ---------- */
const K3=.72;// výška do obrazu: dioráma viděné od jihu, nahoru = výš
const P={},RWY=[],TERMS=[],LIGHTS={edge:[],ctr:[],thr:[],end:[],twy:[]},BLD=[],BRIDGES=[],MASTS=[],ROADS=[],TREES={n:0},SHB=[];
const TROLE={'Terminál 1':['Lety mimo schengenský prostor','T1',0],'Terminál 2':['Lety do zemí schengenského prostoru','T2',1],'Terminál 3':['Soukromé lety','T3',-1],'Terminál 4':['Vládní lety','T4',-1],'Prst A':['Část Terminálu 1, lety mimo Schengen','T1',0],'Prst B':['Část Terminálu 1, lety mimo Schengen','T1',0],'Prst C':['Část Terminálu 2, lety v Schengenu','T2',1],'Prst D':['Část Terminálu 2, lety v Schengenu','T2',1]};
let rs=12345;const rnd=()=>(rs=(rs*16807)%2147483647)/2147483647;
function poly(arr,close){const p=new Path2D();for(const it of arr){const a=it.p;p.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)p.lineTo(a[i],a[i+1]);if(close)p.closePath()}return p}
function along(a,step,fn){let carry=0;for(let i=2;i<a.length;i+=2){const x0=a[i-2],y0=a[i-1],dx=a[i]-x0,dy=a[i+1]-y0,L=Math.hypot(dx,dy);let d=carry;while(d<L){fn(x0+dx*d/L,y0+dy*d/L,dx/L,dy/L);d+=step}carry=d-L}}
const scr=document.createElement('canvas').getContext('2d');
function prepBuildings(g){
  const add=(arr,kind0,defH)=>{for(const b of arr||[]){let kind=kind0;const a=b.p;if(a.length<6)continue;
    let h=b.height?parseFloat(b.height):b.building?parseFloat(b.building)*3.4:defH;if(!isFinite(h)||h<=0)h=defH;h=clamp(h,3,kind==='t'?22:32);
    const path=new Path2D();path.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)path.lineTo(a[i],a[i+1]);path.closePath();
    const walls=[];let minX=1e9,maxX=-1e9,minY=1e9,maxY=-1e9;const n=a.length/2;
    for(let i=0;i<n;i++){const x0=a[i*2],y0=a[i*2+1];minX=Math.min(minX,x0);maxX=Math.max(maxX,x0);minY=Math.min(minY,y0);maxY=Math.max(maxY,y0);
      const j=(i+1)%n,x1=a[j*2],y1=a[j*2+1],dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy);if(L<.8)continue;
      let nx=dy/L,ny=-dx/L;if(scr.isPointInPath(path,(x0+x1)/2+nx*.7,(y0+y1)/2+ny*.7)){nx=-nx;ny=-ny}walls.push([x0,y0,x1,y1,nx,ny,L])}
    const area=(maxX-minX)*(maxY-minY);if(area<40&&kind==='b')continue;
    const tw=g.tower&&g.tower[0];if(tw&&Math.hypot((minX+maxX)/2-tw.p[0],(minY+maxY)/2-tw.p[1])<30){kind='twr';h=30}
    let st_=null;if(kind==='t'){const nm=b.name||'';st_=nm==='Terminál 2'?'T2':nm==='Terminál 1'||nm==='Prst A'||nm==='Prst B'?'T1':nm==='Terminál 4'?'T4':nm==='Prst C'?'T2p':null;if(st_==='T2')h=14;if(st_==='T4')h=11}
    let ang=0,best=0;for(let i=0;i<n;i++){const j=(i+1)%n,L=Math.hypot(a[j*2]-a[i*2],a[j*2+1]-a[i*2+1]);if(L>best){best=L;ang=Math.atan2(a[j*2+1]-a[i*2+1],a[j*2]-a[i*2])}}
    BLD.push({kind,h,path,walls,maxY,cx:(minX+maxX)/2,cy:(minY+maxY)/2,w:maxX-minX,d:maxY-minY,area,seed:Math.abs(Math.round(a[0]*7+a[1]*13))%997,name:b.name,st:st_,ang,pts:a})}};
  add(g.building,'b',7);add(g.hangar,'h',16);add(g.terminal,'t',15);
  // 5.0: střešní technika (vzduchotechnika s ventilátory, světlíky) natočená podle osy budovy
  rs=99;for(const b of BLD){const big=b.kind==='t'||b.kind==='h';if(!big&&!(b.kind==='b'&&b.area>700))continue;const ca=Math.cos(b.ang),sa=Math.sin(b.ang),R_=Math.hypot(b.w,b.d)/2,max=big?16:2,inP=(x,y)=>scr.isPointInPath(b.path,x,y);b.units=[];b.sky=[];
    const fits=(x,y,w,d,m)=>{for(const [du,dv] of[[-1,-1],[1,-1],[1,1],[-1,1]]){const u=du*(w/2+m),v=dv*(d/2+m);if(!inP(x+ca*u-sa*v,y+sa*u+ca*v))return false}return true};
    for(let v=-R_+10;v<R_-6&&b.units.length<max;v+=big?24:12)for(let u=-R_+10;u<R_-6&&b.units.length<max;u+=big?30:14){if(rnd()<(big?.5:.7))continue;const w=big?4+rnd()*5:2.6+rnd()*2,d=big?3+rnd()*3:2+rnd()*1.5,x=b.cx+ca*u-sa*v+rnd()*4,y=b.cy+sa*u+ca*v+rnd()*4;if(fits(x,y,w,d,1.5))b.units.push([x,y,w,d,b.ang,rnd()<.6?1:0])}
    if(b.kind==='t'&&b.st!=='T2'&&b.st!=='T4')for(const off of[-7,7])for(let u=-R_;u<R_;u+=15){const x=b.cx+ca*u-sa*off,y=b.cy+sa*u+ca*off;if(fits(x,y,10,3.6,1.2))b.sky.push([x,y])}}
  BLD.sort((p,q)=>p.maxY-q.maxY);
  for(const [lo,hi,hh] of[[0,6.5,5],[6.5,11,9],[11,17,14],[17,99,20]]){const p=new Path2D();for(const b of BLD)if(b.h>=lo&&b.h<hi)p.addPath(b.path);SHB.push([p,hh])}
}
function prepTrees(g){const sh=new Path2D(),cn=new Path2D(),hi=new Path2D();let tot=0;rs=777;const pos=[];TREES.pos=pos;
  for(const w of g.wood||[]){const a=w.p;let minX=1e9,maxX=-1e9,minY=1e9,maxY=-1e9;for(let i=0;i<a.length;i+=2){minX=Math.min(minX,a[i]);maxX=Math.max(maxX,a[i]);minY=Math.min(minY,a[i+1]);maxY=Math.max(maxY,a[i+1])}
    if(maxX<-5200||minX>4200||maxY<-3200||minY>2600)continue;const path=poly([w],true);let cnt=0;
    for(let y=minY;y<maxY&&cnt<700&&tot<9000;y+=21)for(let x=minX;x<maxX&&cnt<700;x+=21){const jx=x+rnd()*15,jy=y+rnd()*15;if(!scr.isPointInPath(path,jx,jy))continue;const r=4.2+rnd()*3.2;pos.push(jx,jy,r);
      sh.moveTo(jx+r,jy);sh.arc(jx,jy,r,0,7);cn.moveTo(jx+r,jy);cn.arc(jx,jy,r,0,7);hi.moveTo(jx-r*.25+r*.45,jy-r*.3);hi.arc(jx-r*.25,jy-r*.3,r*.45,0,7);cnt++;tot++}}
  // živé ploty: řady kulatých keřů po hranách polí (modelová krajina místo plochých polygonů)
  let hb=0;const bb=P.boardBox||[-5200,-3200,4200,2600];for(const f of g.farm||[]){along(f.p,17,(x,y)=>{if(hb>7000||x<bb[0]||x>bb[2]||y<bb[1]||y>bb[3]||rnd()<.18)return;const jx=x+(rnd()-.5)*4,jy=y+(rnd()-.5)*4,r=3.2+rnd()*2.6;if(hb%2===0)pos.push(jx,jy,-r);
    sh.moveTo(jx+r,jy);sh.arc(jx,jy,r,0,7);cn.moveTo(jx+r,jy);cn.arc(jx,jy,r,0,7);hi.moveTo(jx-r*.25+r*.45,jy-r*.3);hi.arc(jx-r*.25,jy-r*.3,r*.45,0,7);hb++;tot++})}
  TREES.sh=sh;TREES.cn=cn;TREES.hi=hi;TREES.n=tot}
const STANDS=[],APM={};
function prepBridges(g){if(!g.gate||!g.stand)return;const used=new Set(),TB=BLD.filter(q=>q.kind==='t');for(const gt of g.gate){let best=null,bd=95;for(const s of g.stand){const d=Math.hypot(s.p[0]-gt.p[0],s.p[1]-gt.p[1]);if(d<bd&&d>12&&!used.has(s)){bd=d;best=s}}
    if(!best)continue;const ux=(best.p[0]-gt.p[0])/bd,uy=(best.p[1]-gt.p[1])/bd,inT=(x,y)=>TB.some(q=>scr.isPointInPath(q.path,x,y));let e=0;while(e<bd-8&&inT(gt.p[0]+ux*e,gt.p[1]+uy*e))e+=1;if(e>=bd-8)continue;e+=3.5;
    used.add(best);const gx=gt.p[0]+ux*e,gy=gt.p[1]+uy*e,hm=[gx+ux*13,gy+uy*13];BRIDGES.push({g:[gx,gy],st:best,ux,uy,bd:bd-e,home:hm,cur:[hm[0],hm[1]],ref:gt.r,o:null})}
  prepStands(g)
  const seen=new Set();for(const s of g.stand){const k=Math.round(s.p[0]/70)+','+Math.round(s.p[1]/70);if(seen.has(k))continue;seen.add(k);MASTS.push([s.p[0]+18,s.p[1]+14])}}
// 5.0: geometrie značení stání (nos k terminálu u mostů, u vzdálených stání ve směru příjezdu)
function prepStands(g){const tp=[];for(const t of g.taxiway||[])along(t.p,8,(x,y)=>tp.push(x,y));
  const near=(x,y,lim)=>{let b=null,bd=lim;for(let i=0;i<tp.length;i+=2){const d=Math.hypot(tp[i]-x,tp[i+1]-y);if(d<bd){bd=d;b=[tp[i],tp[i+1]]}}return b};
  const lead=new Path2D(),stop=new Path2D(),dia=[],num=[],bySt=new Map(BRIDGES.map(b=>[b.st,b]));
  for(const st of g.stand||[]){const [x,y]=st.p,br=bySt.get(st);let ux,uy,entry;
    if(br){ux=-br.ux;uy=-br.uy;entry=near(x-ux*55,y-uy*55,70)}else{entry=near(x,y,110);if(!entry)continue;const d=Math.hypot(x-entry[0],y-entry[1]);if(d<14)continue;ux=(x-entry[0])/d;uy=(y-entry[1])/d}
    const nx=-uy,ny=ux,sx_=x+ux*4,sy_=y+uy*4,cx=x-ux*32,cy=y-uy*32;
    if(entry){lead.moveTo(entry[0],entry[1]);lead.quadraticCurveTo(cx,cy,x-ux*14,y-uy*14);lead.lineTo(sx_,sy_)}else{lead.moveTo(x-ux*50,y-uy*50);lead.lineTo(sx_,sy_)}
    stop.moveTo(sx_-nx*2.6,sy_-ny*2.6);stop.lineTo(sx_+nx*2.6,sy_+ny*2.6);stop.moveTo(sx_+ux*1.6-nx*1.2,sy_+uy*1.6-ny*1.2);stop.lineTo(sx_+ux*1.6+nx*1.2,sy_+uy*1.6+ny*1.2);
    const side=br?14:17,fw=br?Math.min(br.bd*.45,24):10;for(const sg of[-1,1]){const qx=x+ux*fw+nx*side*sg,qy=y+uy*fw+ny*side*sg;if(scr.isPointInPath(P.apron,qx,qy))dia.push([qx,qy,Math.atan2(uy,ux)])}
    if(st.r)num.push([x-ux*26+nx*5.5,y-uy*26+ny*5.5,Math.atan2(uy,ux)+Math.PI/2,st.r]);
    STANDS.push({p:st.p,ux,uy,r:st.r,br})}
  {let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const a of g.apron||[])for(let i=0;i<a.p.length;i+=2){x0=Math.min(x0,a.p[i]);x1=Math.max(x1,a.p[i]);y0=Math.min(y0,a.p[i+1]);y1=Math.max(y1,a.p[i+1])}APM.abox=[x0,y0,x1,y1]}
  APM.lead=lead;APM.stop=stop;APM.dia=dia;APM.num=num;
  // stop čáry na pojezdových drahách: dvě plné a dvě přerušované čáry napříč
  const hold=new Path2D(),holdD=new Path2D();for(const h of g.hold||[]){const [x,y]=h;let best=null,bd=40;for(const t of g.taxiway||[]){const a=t.p;for(let i=2;i<a.length;i+=2){const x0=a[i-2],y0=a[i-1],dx=a[i]-x0,dy=a[i+1]-y0,L2=dx*dx+dy*dy;if(!L2)continue;const q=clamp(((x-x0)*dx+(y-y0)*dy)/L2,0,1),d=Math.hypot(x0+dx*q-x,y0+dy*q-y);if(d<bd){bd=d;const L=Math.sqrt(L2);best=[dx/L,dy/L]}}}
    if(!best)continue;const [ux,uy]=best,nx=-uy,ny=ux;(APM.hs||(APM.hs=[])).push([x+nx*13.5,y+ny*13.5,Math.atan2(uy,ux)],[x-nx*13.5,y-ny*13.5,Math.atan2(uy,ux)]);for(const [o,p] of[[-1.5,hold],[-.5,hold],[.5,holdD],[1.5,holdD]]){p.moveTo(x+ux*o-nx*11,y+uy*o-ny*11);p.lineTo(x+ux*o+nx*11,y+uy*o+ny*11)}}
  APM.hold=hold;APM.holdD=holdD;
}
const SLP={};function slabPat(nl){const k=nl?1:0;if(SLP[k])return SLP[k];const n=document.createElement('canvas');n.width=n.height=48;const q=n.getContext('2d');q.fillStyle=nl?'rgba(255,255,255,.035)':'rgba(90,80,64,.065)';q.fillRect(0,0,48,1.4);q.fillRect(0,0,1.4,48);const p=sx.createPattern(n,'repeat');try{p.setTransform(new DOMMatrix().scale(7.5/48))}catch(e){}return SLP[k]=p}
function drawStands(c,s){if(!APM.lead||s<.14)return;const nl=night>.5;
  if(s>.45&&!FAST){const pt=slabPat(nl);if(pt){c.fillStyle=pt;c.fill(P.apron)}}
  const Y=nl?'#b59a3a':'#f0bd2c';c.lineCap='round';
  c.strokeStyle=Y;c.lineWidth=Math.max(.45,.7/s);c.stroke(APM.lead);c.lineWidth=Math.max(.7,1/s);c.stroke(APM.stop);
  if(s>.3){c.lineWidth=Math.max(.35,.6/s);c.strokeStyle=Y;c.stroke(APM.hold);c.setLineDash([1.6,1.2]);c.stroke(APM.holdD);c.setLineDash([])}
  if(s>.55){const red=nl?'#7a3631':'#e2483b';for(const [x,y,a] of APM.dia){c.save();c.translate(x,y);c.rotate(a+Math.PI/4);c.fillStyle=red;rr(c,-2,-2,4,4,.7);c.fill();c.fillStyle=nl?'#8b8f94':'#fff8ef';rr(c,-.9,-.9,1.8,1.8,.4);c.fill();c.restore()}}
  if(s>.35){c.fillStyle=Y;c.font="800 6px 'Katagami Sans', sans-serif";c.textAlign='center';c.textBaseline='middle';for(const [x,y,a,t] of APM.num){c.save();c.translate(x,y);c.rotate(a);c.fillText(t,0,0);c.restore()}}}
function prepRoads(g){for(const r of g.road_major||[]){const a=r.p;let L=0;const cum=[0];for(let i=2;i<a.length;i+=2){L+=Math.hypot(a[i]-a[i-2],a[i+1]-a[i-1]);cum.push(L)}
    let near=false;for(let i=0;i<a.length;i+=2)if(Math.hypot(a[i]-500,a[i+1]+500)<2600)near=true;if(near&&L>150)ROADS.push({a,cum,L})}}
const PARK={path:null,cars:[],body:[],cab:[]};const PCOL=['#d9dcdf','#3d4a5c','#8c2f2f','#e5e1d6','#2f3a33','#9aa3ad','#1f2329','#c9b27a'];
function prepParking(g){if(!g.parking)return;PARK.path=poly(g.parking,true);rs=2024;const body=PCOL.map(()=>new Path2D()),cab=PCOL.map(()=>new Path2D());let n=0;
  for(const pk of g.parking){const a=pk.p,path=poly([pk],true);let best=0,ang=0,minX=1e9,maxX=-1e9,minY=1e9,maxY=-1e9;for(let i=0;i<a.length;i+=2){minX=Math.min(minX,a[i]);maxX=Math.max(maxX,a[i]);minY=Math.min(minY,a[i+1]);maxY=Math.max(maxY,a[i+1]);if(i>=2){const L=Math.hypot(a[i]-a[i-2],a[i+1]-a[i-1]);if(L>best){best=L;ang=Math.atan2(a[i+1]-a[i-1],a[i]-a[i-2])}}}
    if((maxX-minX)*(maxY-minY)>250000)continue;const ca=Math.cos(ang),sa=Math.sin(ang),cx=(minX+maxX)/2,cy=(minY+maxY)/2,R_=Math.hypot(maxX-minX,maxY-minY)/2;
    for(let v=-R_;v<R_;v+=16.4)for(const row of[0,5.2])for(let u=-R_;u<R_;u+=2.7){const x=cx+ca*u-sa*(v+row),y=cy+sa*u+ca*(v+row);if(n>5000||rnd()>.72||!scr.isPointInPath(path,x,y))continue;n++;const ci=Math.floor(rnd()*PCOL.length),hw=.95,hl=2.15;
      const pt=(du,dv)=>[x+ca*du-sa*dv,y+sa*du+ca*dv];const q=[pt(-hw,-hl),pt(hw,-hl),pt(hw,hl),pt(-hw,hl)];body[ci].moveTo(q[0][0],q[0][1]);for(const p of q.slice(1))body[ci].lineTo(p[0],p[1]);body[ci].closePath();
      const r_=[pt(-hw*.8,-hl*.45),pt(hw*.8,-hl*.45),pt(hw*.8,hl*.5),pt(-hw*.8,hl*.5)];cab[ci].moveTo(r_[0][0],r_[0][1]);for(const p of r_.slice(1))cab[ci].lineTo(p[0],p[1]);cab[ci].closePath()}}
  PARK.body=body;PARK.cab=cab;PARK.n=n}
function drawParking(c,s){if(!PARK.path)return;c.fillStyle=C('park');c.fill(PARK.path);if(s<.22||!PARK.n)return;
  for(let i=0;i<PCOL.length;i++){c.fillStyle=night>.5?mixH(PCOL[i],'#121820',.6):PCOL[i];c.fill(PARK.body[i])}
  c.save();c.translate(LV[0]*1.3,LV[1]*1.3);for(let i=0;i<PCOL.length;i++){c.fillStyle=night>.5?mixH(PCOL[i],'#2a3440',.55):mixH(PCOL[i],'#ffffff',.25);c.fill(PARK.cab[i])}c.restore()}
const TUGS=[];
function prepTugs(g){if(!g.svc||!P.apron)return;const rt=[];for(const r of g.svc){const a=r.p;let L=0;const cum=[0];for(let i=2;i<a.length;i+=2){L+=Math.hypot(a[i]-a[i-2],a[i+1]-a[i-1]);cum.push(L)}
    const mx=a[Math.floor(a.length/4)*2],my=a[Math.floor(a.length/4)*2+1];if(L>120&&scr.isPointInPath(P.apron,mx,my))rt.push({a,cum,L})}
  rs=31337;for(let i=0;i<Math.min(14,rt.length);i++){const r=rt[Math.floor(rnd()*rt.length)];TUGS.push({r,d:rnd()*r.L,v:(4+rnd()*3)*(rnd()<.5?-1:1),n:2+Math.floor(rnd()*3)})}
  for(let i=0;i<Math.min(3,rt.length);i++){const r=rt[Math.floor(rnd()*rt.length)];TUGS.push({r,d:rnd()*r.L,v:(5+rnd()*2)*(rnd()<.5?-1:1),n:0,bus:1})}}
function drawTugs(c,dt,s,t){if(s<.3)return;for(const k of TUGS){k.d+=k.v*dt/1000;const [x,y,a]=roadPt(k.r,k.d),dirA=a+(k.v<0?Math.PI:0);if(!onScr(x,y,40))continue;
  drawToy(c,k.bus?'bus':'bag',x,y,dirA,t||0,k.n+(k.bus?7:0),s<.6?1.8:1.4)}}
function roadPt(r,d){d=((d%r.L)+r.L)%r.L;let i=1;while(i<r.cum.length-1&&r.cum[i]<d)i++;const t=(d-r.cum[i-1])/Math.max(.01,r.cum[i]-r.cum[i-1]),a=r.a,x0=a[i*2-2],y0=a[i*2-1],x1=a[i*2],y1=a[i*2+1];return[x0+(x1-x0)*t,y0+(y1-y0)*t,Math.atan2(x1-x0,-(y1-y0))]}
const FARMC=ART.farmC;
function build(g){
  P.farmV=FARMC.map(()=>new Path2D());(g.farm||[]).forEach((f,i)=>{const a=f.p;const k=Math.abs(Math.round(a[0]*3+a[1]*7))%FARMC.length;P.farmV[k].addPath(poly([f],true))});
  for(const k of['farm','grass','wood','urban','water','apron','terminal','hangar','blast_pad','helipad'])P[k]=poly(g[k]||[],true);
  {let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const k of['runway','apron','terminal'])for(const f of g[k]||[])for(let i=0;i<f.p.length;i+=2){x0=Math.min(x0,f.p[i]);x1=Math.max(x1,f.p[i]);y0=Math.min(y0,f.p[i+1]);y1=Math.max(y1,f.p[i+1])}
   x0-=650;x1+=650;y0-=560;y1+=560;const B=new Path2D();if(B.roundRect)B.roundRect(x0,y0,x1-x0,y1-y0,520);else B.rect(x0,y0,x1-x0,y1-y0);P.board=B;P.boardBox=[x0,y0,x1,y1]}
  P.roadMaj=poly(g.road_major||[],false);LIGHTS.road=[];for(const r of g.road_major||[])along(r.p,70,(x,y,dx,dy)=>LIGHTS.road.push(x-dy*9,y+dx*9));P.roadMin=poly(g.road_minor||[],false);P.rail=poly(g.rail||[],false);
  P.twy=new Path2D();for(const t of g.taxiway||[]){P.twy.addPath(poly([t],false));along(t.p,32,(x,y)=>LIGHTS.twy.push(x,y))}
  for(const t of g.terminal||[]){if(!t.name||!TROLE[t.name])continue;const a=t.p;let x=0,y=0;for(let i=0;i<a.length;i+=2){x+=a[i];y+=a[i+1]}TERMS.push({name:t.name,path:poly([t],true),cx:x/(a.length/2),cy:y/(a.length/2),h:parseFloat(t.height)||15})}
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
  segIndex(g);prepBuildings(g);prepTrees(g);prepBridges(g);prepRoads(g);initCars();prepParking(g);prepTugs(g);
}

/* ---------- statická vrstva (kešovaná) ---------- */
const st=document.createElement('canvas'),sx=st.getContext('2d'),shc=document.createElement('canvas');let M=.25;let sv=null,stDirty=true,lastSt=0;
const fillP=(c,p,col)=>{c.fillStyle=col;c.fill(p)};
const strokeP=(c,p,col,w,s)=>{c.strokeStyle=col;c.lineWidth=Math.max(w,.8/s);c.stroke(p)};
function drawRunways(c,s){
  for(const r of RWY){const {A,ux,uy,L,w}=r,nx=-uy,ny=ux;
    c.fillStyle=CC('rwy');c.beginPath();c.moveTo(A[0]+nx*w/2,A[1]+ny*w/2);c.lineTo(r.B[0]+nx*w/2,r.B[1]+ny*w/2);c.lineTo(r.B[0]-nx*w/2,r.B[1]-ny*w/2);c.lineTo(A[0]-nx*w/2,A[1]-ny*w/2);c.closePath();c.fill();
    if(s<.05)continue;c.fillStyle=CC('mark');
    const rect=(d0,len,o,wd)=>{c.beginPath();const x=A[0]+ux*d0+nx*o,y=A[1]+uy*d0+ny*o;c.moveTo(x-nx*wd/2,y-ny*wd/2);c.lineTo(x-nx*wd/2+ux*len,y-ny*wd/2+uy*len);c.lineTo(x+nx*wd/2+ux*len,y+ny*wd/2+uy*len);c.lineTo(x+nx*wd/2,y+ny*wd/2);c.fill()};
    for(let d=130;d<L-160;d+=50)rect(d,30,0,.9);rect(0,L,w/2-1,.9);rect(0,L,-w/2+1,.9);
    for(const end of[0,1]){const R=(d0,len,o,wd)=>end?rect(L-d0-len,len,-o,wd):rect(d0,len,o,wd);
      for(let i=0;i<6;i++){R(6,30,3+i*3.2,1.8);R(6,30,-3-i*3.2,1.8)}
      R(300,45,6.5,4);R(300,45,-6.5,4);for(const dd of[150,450,600]){R(dd,22,9,1.8);R(dd,22,-9,1.8)}
      if(w*s>6){c.save();const d=end?L-70:70;c.translate(A[0]+ux*d,A[1]+uy*d);c.rotate(Math.atan2(uy,ux)+(end?-Math.PI/2:Math.PI/2));c.font="800 18px 'Katagami Sans', sans-serif";c.textAlign='center';c.textBaseline='middle';c.fillText(r.ids[end],0,0);c.restore()}}}
}
function grade(){if(!W_)return{t:null,sat:0,sh:1};if(WX.fog)return{t:'196,206,216',ta:.2,sat:.32,sh:.15};if(WX.snow)return{t:'222,232,248',ta:.14,sat:.25,sh:.3};
  if(WX.rain||WX.ts)return{t:'190,204,224',ta:.16,sat:.08,sh:.15};if(WX.cover>=4)return{t:'214,224,240',ta:.1,sat:0,sh:.3};if(WX.cover===3)return{t:'236,240,248',ta:.05,sat:0,sh:.6};return{t:null,sat:0,sh:1}}
let thcLast='';function updThc(){const hc=C('bg');if(hc!==thcLast){thcLast=hc;$('thc').setAttribute('content',hc)}}
function sunVec(){const a=sunS.az*Math.PI/180;return[Math.sin(a),-Math.cos(a)]}
function shadowOff(){const k=Math.min(1.7,1/Math.tan(Math.max(8,sunS.el)*Math.PI/180)),a=(sunS.az+180)*Math.PI/180;return[Math.sin(a)*k,-Math.cos(a)*k]}
const ROOF={b:['#ebe5da','#283240'],h:['#d9dfe5','#2d3846'],t:['#e4e6e6','#3a3f48'],twr:['#e9edf0','#3a4553']},WALL={b:['#c9bfb0','#1a222d'],h:['#aeb8c2','#1c2531'],t:['#86a9c2','#24303e'],twr:['#5f8fbf','#1d2b3d']};
// 4.0: budova jako vrstvený model se zaoblenými hranami (vrstvy = obrys tažený kulatým spojem), sklo jako pás, střecha se světlou hranou
const GLASS=['#7fc4cf','#ffcf8a'];
function drawSoftBuilding(c,b,s){const h=b.h,LX=LV[0],LY=LV[1],lv=Math.hypot(LX,LY),hpx=h*lv*s,r=b.kind==='b'?Math.min(2.2,Math.min(b.w,b.d)*.1):Math.min(5,Math.min(b.w,b.d)*.09),
    N=FAST?Math.min(3,Math.max(2,Math.ceil(hpx/2))):clamp(Math.ceil(hpx/1.6),2,26),roofBase=b.kind==='t'?ART.term[0]:b.kind==='twr'?ROOF.twr[0]:ART.roofs[b.seed%ART.roofs.length],
    roof=mixH(roofBase,ROOF[b.kind][1],night),wall=b.kind==='t'?mixH('#eef1f2',WALL.t[1],night):mixH(mixH(roofBase,'#f4efe6',.55),WALL[b.kind][1],night),glassOn=b.kind==='t'||b.kind==='h'&&h>12,lit=night>.35;
  c.lineJoin='round';const lay=(hh,col,w)=>{c.save();c.translate(LX*hh,LY*hh);c.fillStyle=col;c.fill(b.path);if(w>0){c.strokeStyle=col;c.lineWidth=w;c.stroke(b.path)}c.restore()};
  lay(0,mixH(wall,'#141a22',.55),r*2+1.2);
  for(let i=1;i<N;i++){const f=i/N,hh=h*f;let col=mixH(wall,'#1b222c',.34*(1-f)+.04);
    if(glassOn&&f>.3&&f<(b.kind==='t'?.86:.7)){const g=lit?mixH(GLASS[1],'#b8762e',.25*(1-f)):mixH(GLASS[0],'#2c4a5c',.35*(1-f)+.1);col=lit?mixH(g,'#ffefc8',.15):g}
    else if(lit&&b.kind==='b'&&h>=5&&((b.seed+i)%4===0))col=mixH(col,'#ffcf8a',.35);
    lay(hh,col,r*2)}
  c.save();c.translate(LX*h,LY*h);c.strokeStyle=night>.5?mixH(roof,'#000000',.1):mixH(roof,'#ffffff',.5);c.lineWidth=r*2;c.stroke(b.path);c.fillStyle=roof;c.fill(b.path);
  if(night<.5&&r>1.5){c.strokeStyle=mixH(roof,'#ffffff',.22);c.lineWidth=r*.7;c.stroke(b.path)}c.restore()}
function drawBuildings(c,s){const sv_=sunVec(),day=1-night,snowR=WX.snow,lod=s<.11,LX=LV[0],LY=LV[1];
  const order=BLD.map(b=>[b.cx*VD[0]+b.cy*VD[1],b]).sort((p,q)=>p[0]-q[0]);
  for(const [,b] of order){if(b.kind==='twr'){drawTowerModel(c,b,s);continue}const h=b.h;if(!lod){drawSoftBuilding(c,b,s);if(b.st==='T2'){drawVault(c,b,s);continue}c.save();c.translate(LX*h,LY*h);
      if(!FAST&&s>.18&&(b.kind==='t'||b.kind==='h')){c.save();c.clip(b.path);const vert=b.w>b.d,step=b.kind==='h'?5:13;c.strokeStyle=b.kind==='t'?(night>.5?'rgba(255,220,160,.22)':'rgba(120,150,175,.2)'):(night>.5?'rgba(255,255,255,.05)':'rgba(255,255,255,.4)');c.lineWidth=b.kind==='t'?1.1:1;c.beginPath();
        if(vert)for(let x=b.cx-b.w/2;x<b.cx+b.w/2;x+=step){c.moveTo(x,b.cy-b.d);c.lineTo(x,b.cy+b.d)}else for(let y=b.cy-b.d/2;y<b.cy+b.d/2;y+=step){c.moveTo(b.cx-b.w,y);c.lineTo(b.cx+b.w,y)}c.stroke();c.restore()}
      drawRoofKit(c,b,s);
      if(WX.snow){c.fillStyle=night>.5?'rgba(90,100,112,.6)':'rgba(248,251,255,.75)';c.fill(b.path)}c.restore();continue}
    if(lod&&h<6&&b.area<900){c.fillStyle=mixH(ROOF[b.kind][0],ROOF[b.kind][1],night);c.save();c.translate(LX*h,LY*h);c.fill(b.path);c.restore();continue}
    const STW={T1:['#55707f','#1f2a35'],T4:['#f2f0ea','#3a3d40'],T2p:['#86a9c2','#24303e']},wc=b.st&&STW[b.st]?mixH(STW[b.st][0],STW[b.st][1],night):b.kind==='t'?mixH(ART.term[1],WALL.t[1],night):b.kind==='twr'?mixH(WALL.twr[0],WALL.twr[1],night):mixH(mixH(ART.roofs[b.seed%ART.roofs.length],'#3a3a3a',.28),WALL[b.kind][1],night),vis=b.walls.filter(w=>w[4]*VD[0]+w[5]*VD[1]>.04);
    for(const w of vis){const lam=Math.max(0,w[4]*sv_[0]+w[5]*sv_[1]);c.fillStyle=mixH(wc,'#000000',(.38-.3*lam)*day+.05);
      c.beginPath();c.moveTo(w[0],w[1]);c.lineTo(w[2],w[3]);c.lineTo(w[2]+LX*h,w[3]+LY*h);c.lineTo(w[0]+LX*h,w[1]+LY*h);c.closePath();c.fill()}
    if(!lod&&!FAST&&(night>.35||s>.3)){c.save();const lit=night>.35;
      if(b.kind==='t'&&s>.45){c.save();c.lineWidth=Math.max(.25,.5/s);c.strokeStyle=lit?'rgba(60,40,20,.45)':'rgba(255,255,255,.45)';c.beginPath();for(const w of vis){const n=Math.floor(w[6]/4.5);for(let j=1;j<n;j++){const f=j/n,x=w[0]+(w[2]-w[0])*f,y=w[1]+(w[3]-w[1])*f;c.moveTo(x,y);c.lineTo(x+LX*h,y+LY*h)}}c.stroke();c.restore()}
      if(b.kind==='t'){c.lineWidth=Math.max(Math.hypot(LX,LY)*h*.42,.8/s);c.strokeStyle=lit?`rgba(255,214,150,${.55+.35*night})`:b.st==='T4'?'rgba(45,55,65,.75)':b.st==='T1'?'rgba(150,185,205,.45)':'rgba(210,232,245,.55)';if(b.st==='T4')c.lineWidth=Math.max(Math.hypot(LX,LY)*h*.18,.6/s);c.beginPath();for(const w of vis){if(w[6]<6)continue;const ox=LX*h*.5,oy=LY*h*.5;c.moveTo(w[0]+(w[2]-w[0])*.04+ox,w[1]+(w[3]-w[1])*.04+oy);c.lineTo(w[2]-(w[2]-w[0])*.04+ox,w[3]-(w[3]-w[1])*.04+oy)}c.stroke()}
      else if(b.kind==='twr'){const top=h*.86;c.lineWidth=Math.hypot(LX,LY)*h*.14;c.strokeStyle=lit?'rgba(190,255,230,.9)':'rgba(180,215,240,.8)';c.beginPath();for(const w of vis){c.moveTo(w[0]+LX*top,w[1]+LY*top);c.lineTo(w[2]+LX*top,w[3]+LY*top)}c.stroke()}
      else if(h>=5){const lv=Math.max(1,Math.floor(h/3.4));c.lineWidth=Math.max(Math.hypot(LX,LY)*1.1,.7/s);c.setLineDash([2.2,1.6]);
        for(let i=0;i<lv;i++){const on=!lit||((b.seed+i*7)%5>1);if(!on)continue;c.strokeStyle=lit?(b.kind==='h'?'rgba(190,215,250,.5)':(b.seed+i)%3===0?'rgba(215,228,255,.62)':'rgba(255,206,128,.8)'):'rgba(70,100,130,.3)';c.beginPath();
          const k=(i+.5)*3.4,ox=LX*k,oy=LY*k;for(const w of vis){if(w[6]<5)continue;c.moveTo(w[0]+(w[2]-w[0])*.08+ox,w[1]+(w[3]-w[1])*.08+oy);c.lineTo(w[2]-(w[2]-w[0])*.08+ox,w[3]-(w[3]-w[1])*.08+oy)}c.stroke()}
        c.setLineDash([])}
      c.restore()}
    if(b.st==='T2'&&!lod){drawVault(c,b,s);continue}
    c.save();c.translate(LX*h,LY*h);let rc=mixH(b.kind==='t'?ART.term[0]:b.kind==='twr'?ROOF.twr[0]:ART.roofs[b.seed%ART.roofs.length],ROOF[b.kind][1],night);if(b.st==='T4')rc=mixH('#f4f2ec','#3c4046',night);if(snowR)rc=mixH(rc,night>.5?'#5a6470':SNOW,.8);c.fillStyle=rc;c.fill(b.path);
    if(!FAST&&s>.18&&(b.kind==='t'||b.kind==='h')){c.save();c.clip(b.path);const vert=b.w>b.d,step=b.kind==='h'?5:13;c.strokeStyle=b.kind==='t'?(night>.5?'rgba(255,220,160,.22)':'rgba(120,150,175,.2)'):(night>.5?'rgba(255,255,255,.05)':'rgba(255,255,255,.4)');c.lineWidth=b.kind==='t'?1.1:1;c.beginPath();
      if(vert)for(let x=b.cx-b.w/2;x<b.cx+b.w/2;x+=step){c.moveTo(x,b.cy-b.d);c.lineTo(x,b.cy+b.d)}else for(let y=b.cy-b.d/2;y<b.cy+b.d/2;y+=step){c.moveTo(b.cx-b.w,y);c.lineTo(b.cx+b.w,y)}c.stroke();c.restore()}
    if(b.kind==='t'||b.kind==='h'){c.strokeStyle=night>.5?'rgba(0,0,0,.35)':'rgba(120,128,136,.55)';c.lineWidth=1.4;c.stroke(b.path);
      drawRoofKit(c,b,s)}
    if(b.kind==='twr'){c.strokeStyle=night>.5?'#59616a':'#7c848c';c.lineWidth=Math.max(.6,.6/s);c.beginPath();c.moveTo(b.cx,b.cy);c.lineTo(b.cx+LX*9,b.cy+LY*9);c.stroke()}
    if(s>.15){c.strokeStyle=night>.5?'rgba(255,255,255,.06)':mixH(rc,'#ffffff',.55);c.lineWidth=Math.max(ART.round,.8/s);c.stroke(b.path);if(ART.outline&&night<.5){c.strokeStyle=ART.outline;c.lineWidth=Math.max(.5,.7/s);c.stroke(b.path)}}
    c.restore()}}
// 5.0: hračková střešní technika: světlíky jako modré sklíčko, boxy vzduchotechniky s kulatým ventilátorem
function drawRoofKit(c,b,s){if(s<.2||FAST)return;const nl=night>.5;
  if(b.sky&&b.sky.length&&s>.25){for(const [x,y] of b.sky){c.save();c.translate(x,y);c.rotate(b.ang);c.fillStyle=nl?'rgba(255,207,138,.55)':'#bcd9e4';rr(c,-5,-1.8,10,3.6,1.6);c.fill();c.fillStyle=nl?'rgba(255,240,200,.5)':'rgba(255,255,255,.7)';rr(c,-4.2,-1.4,4,1.2,.6);c.fill();c.restore()}}
  if(!b.units)return;const uh=b.kind==='b'?1.6:2.6;
  for(const u of b.units){c.save();c.translate(u[0],u[1]);c.rotate(u[4]);const w=u[2],d=u[3];
    c.fillStyle=nl?'rgba(0,0,0,.25)':'rgba(70,80,92,.18)';rr(c,-w/2+.6,-d/2+.6,w,d,.9);c.fill();
    c.fillStyle=nl?'#262c33':'#c3c9cf';rr(c,-w/2,-d/2,w,d,.9);c.fill();c.restore();
    c.save();c.translate(u[0]+LV[0]*uh,u[1]+LV[1]*uh);c.rotate(u[4]);c.fillStyle=nl?'#343b44':'#f3f5f6';rr(c,-w/2,-d/2,w,d,.9);c.fill();
    if(u[5]&&s>.45){const r=Math.min(w,d)*.32;c.fillStyle=nl?'#1d2228':'#8d969f';c.beginPath();c.arc(-w*.2,0,r,0,7);c.fill();if(w>5){c.beginPath();c.arc(w*.22,0,r,0,7);c.fill()}c.strokeStyle=nl?'#3b434c':'#d9dee2';c.lineWidth=.35;c.beginPath();c.moveTo(-w*.2-r,0);c.lineTo(-w*.2+r,0);c.stroke()}
    c.restore()}}
// Terminál 2: odletová hala s ocelovými obloukovými vazníky (až 24 m), zde jako klenba přes celý půdorys
function drawVault(c,b,s){const ca=Math.cos(b.ang),sa=Math.sin(b.ang),a=b.pts,he=b.h,hc=24,sv_=sunVec();let w0=1e9,w1=-1e9,u0=1e9,u1=-1e9;
  for(let i=0;i<a.length;i+=2){const u=a[i]*ca+a[i+1]*sa,w=-a[i]*sa+a[i+1]*ca;u0=Math.min(u0,u);u1=Math.max(u1,u);w0=Math.min(w0,w);w1=Math.max(w1,w)}
  const N=s>.5?14:8,hw=(w1-w0),H=f=>he+(hc-he)*Math.sin(Math.PI*f),pt=(u,w)=>[u*ca-w*sa,u*sa+w*ca],strips=[];
  for(let i=0;i<N;i++){const f0=i/N,f1=(i+1)/N,fm=(f0+f1)/2,slope=(hc-he)*Math.PI*Math.cos(Math.PI*fm)/hw,nw=-slope/Math.hypot(1,slope),nz=1/Math.hypot(1,slope),nx=-sa*nw,ny=ca*nw;
    strips.push({f0,f1,h:H(fm),lam:Math.max(0,nx*sv_[0]+ny*sv_[1])*.6+nz*.5,depth:(pt((u0+u1)/2,w0+hw*fm)[0]*VD[0]+pt((u0+u1)/2,w0+hw*fm)[1]*VD[1])})}
  strips.sort((p,q)=>p.depth-q.depth);const base=night>.5?'#3f4249':WX.snow?SNOW:'#e9ebeb';
  for(const st of strips){c.save();c.translate(LV[0]*st.h,LV[1]*st.h);c.clip(b.path);const q=[pt(u0,w0+hw*st.f0),pt(u1,w0+hw*st.f0),pt(u1,w0+hw*st.f1),pt(u0,w0+hw*st.f1)];
    c.fillStyle=mixH(base,'#2b3440',clamp(.55-st.lam*.6,0,.5)*(1-night*.5));c.beginPath();c.moveTo(q[0][0],q[0][1]);for(const p of q.slice(1))c.lineTo(p[0],p[1]);c.closePath();c.fill();c.restore()}
  if(s>.15){c.strokeStyle=night>.5?'rgba(255,214,150,.35)':'rgba(70,85,100,.45)';c.lineWidth=Math.max(.6,.7/s);c.beginPath();
    for(let u=u0+8;u<u1;u+=12){for(let i=0;i<=16;i++){const f=i/16,p=pt(u,w0+hw*f),h=H(f),x=p[0]+LV[0]*h,y=p[1]+LV[1]*h;if(i)c.lineTo(x,y);else c.moveTo(x,y)}}
    c.stroke()}}
// řídicí věž ŘLP: železobetonový dřík, dvoupodlažní nástavba, polygonální prosklená kabina, otočný radar na střeše
function prism(c,cx,cy,r,n,h0,h1,col,rot0=0){const P=[];for(let i=0;i<n;i++){const a=rot0+i*2*Math.PI/n;P.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r])}
  for(let i=0;i<n;i++){const p=P[i],q=P[(i+1)%n],mx=(p[0]+q[0])/2-cx,my=(p[1]+q[1])/2-cy;if(mx*VD[0]+my*VD[1]<=0)continue;c.fillStyle=col(mx/r,my/r);c.beginPath();c.moveTo(p[0]+LV[0]*h0,p[1]+LV[1]*h0);c.lineTo(q[0]+LV[0]*h0,q[1]+LV[1]*h0);c.lineTo(q[0]+LV[0]*h1,q[1]+LV[1]*h1);c.lineTo(p[0]+LV[0]*h1,p[1]+LV[1]*h1);c.closePath();c.fill()}
  return P}
function drawTowerModel(c,b,s){const sv_=sunVec(),nl=night>.5,sh=(nx,ny,base)=>mixH(base,'#000000',(nl?.1:.32-.26*Math.max(0,nx*sv_[0]+ny*sv_[1])));const cx=b.cx,cy=b.cy,z=Math.max(1,.22/s),r0=4.2*z,r1=7.2*z,H0=21*z;
  prism(c,cx,cy,r0,8,0,H0,(nx,ny)=>sh(nx,ny,nl?'#2b3440':'#d7d9d6'));
  const ring=prism(c,cx,cy,r1*.92,8,H0,H0+2.6*z,(nx,ny)=>sh(nx,ny,nl?'#26344a':'#4f86bd'),Math.PI/8);
  prism(c,cx,cy,r1*.92,8,H0+2.6*z,H0+3.2*z,(nx,ny)=>sh(nx,ny,nl?'#3a4048':'#f0f2f3'),Math.PI/8);
  const gl=prism(c,cx,cy,r1,8,H0+3.2*z,H0+7.6*z,(nx,ny)=>nl?'rgba(185,250,228,.92)':mixH('#355f84','#9cc4e0',Math.max(0,nx*sv_[0]+ny*sv_[1])*.6),Math.PI/8);
  c.fillStyle=nl?'#3a4553':'#e9edf0';c.beginPath();gl.forEach((p,i)=>{const x=p[0]+LV[0]*H0*0+LV[0]*(H0+7.9*z),y=p[1]+LV[1]*(H0+7.9*z);i?c.lineTo(x,y):c.moveTo(x,y)});c.closePath();c.fill();
  c.strokeStyle=nl?'#59616a':'#7c848c';c.lineWidth=Math.max(.5,.5/s);c.beginPath();for(const p of gl){c.moveTo(p[0]+LV[0]*(H0+3.2*z),p[1]+LV[1]*(H0+3.2*z));c.lineTo(p[0]+LV[0]*(H0+7.6*z),p[1]+LV[1]*(H0+7.6*z))}c.stroke();
  b.top=H0+7.9*z;b.z=z}
function drawRadar(c,t){const b=BLD.find(q=>q.kind==='twr');if(!b||!b.top)return;const z=b.z,a=RM.matches?.6:t/1400,hx=b.cx+LV[0]*(b.top+1.6*z),hy=b.cy+LV[1]*(b.top+1.6*z);
  c.strokeStyle=night>.5?'#8a939c':'#5b636b';c.lineWidth=.8*z;c.beginPath();c.moveTo(b.cx+LV[0]*b.top,b.cy+LV[1]*b.top);c.lineTo(hx,hy);c.stroke();
  c.lineWidth=1.3*z;c.strokeStyle=night>.5?'#b9c2cb':'#3f474f';c.beginPath();c.moveTo(hx-Math.cos(a)*4.5*z,hy-Math.sin(a)*4.5*z);c.lineTo(hx+Math.cos(a)*4.5*z,hy+Math.sin(a)*4.5*z);c.stroke()}
// 5.0: nástupní most jako hračka: rotunda u terminálu, dvě teleskopické části, kabina a podvozek; když letadlo zaparkuje, most se pomalu přisune ke dveřím
let brT=0;
function bridgeTargets(t,s){if(t-brT<500)return;brT=t;const docked=[...AC.values()].filter(o=>!o.veh&&!o.hidden&&(o.rgnd??o.gnd)&&(ENGINE==='new'?o.phase==='stand':o.gs<1));
  for(const b of BRIDGES){let o=null,bd=32;for(const q of docked){const d=Math.hypot(q.dx-b.st.p[0],q.dy-b.st.p[1]);if(d<bd){bd=d;o=q}}b.o=o}}
// klidné mosty jsou ve statické vrstvě (nic nestojí), za běhu se kreslí jen ten, který se zrovna přisouvá
function stepBridges(t,dt,s){if(!BRIDGES.length||s<.08)return;bridgeTargets(t,s);const k=RM.matches?1:1-Math.exp(-dt/1800);
  for(const b of BRIDGES){let tx=b.home[0],ty=b.home[1];if(b.o){const o=b.o,L=lenOf(o)*exag(s),a=o.dhd*Math.PI/180,hx=Math.sin(a),hy=-Math.cos(a),f=o.hw3||L*.055+1.2;let px=o.dx+hx*L*.33,py=o.dy+hy*L*.33;const lx=hy,ly=-hx,sg=((b.g[0]-px)*lx+(b.g[1]-py)*ly)>=0?1:-1;px+=lx*f*sg;py+=ly*f*sg;const d=Math.hypot(px-b.g[0],py-b.g[1]);if(d<48&&d>10){tx=px;ty=py}}
    const e=Math.hypot(tx-b.cur[0],ty-b.cur[1]);if(!b.anim&&e>1.5){b.anim=true;stDirty=true}
    if(b.anim){b.cur[0]+=(tx-b.cur[0])*k;b.cur[1]+=(ty-b.cur[1])*k;if(Math.hypot(tx-b.cur[0],ty-b.cur[1])<.3){b.cur[0]=tx;b.cur[1]=ty;b.anim=false;stDirty=true}}}}
function drawBridges(c,s,dyn){if(!BRIDGES.length||s<.08)return;const nl=night>.5,H=4.6;const vis=BRIDGES.filter(b=>!!b.anim===dyn&&(!dyn||onScr((b.g[0]+b.cur[0])/2,(b.g[1]+b.cur[1])/2,60*s+40)));
  if(!vis.length)return;c.save();c.lineCap='round';c.lineJoin='round';const [sdx,sdy]=night>.6?[0,0]:shadowOff();
  const seg=(f0,f1,h,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();for(const b of vis){const dx=b.cur[0]-b.g[0],dy=b.cur[1]-b.g[1];c.moveTo(b.g[0]+dx*f0+LV[0]*h,b.g[1]+dy*f0+LV[1]*h);c.lineTo(b.g[0]+dx*f1+LV[0]*h,b.g[1]+dy*f1+LV[1]*h)}c.stroke()};
  // stín
  if(night<.9){c.strokeStyle=`rgba(26,32,44,${.2*(1-night)*grade().sh+.04})`;c.lineWidth=4.2;c.beginPath();for(const b of vis){c.moveTo(b.g[0]+sdx*H,b.g[1]+sdy*H);c.lineTo(b.cur[0]+sdx*H,b.cur[1]+sdy*H)}c.stroke()}
  // podvozek: noha a dvě kolečka
  c.strokeStyle=nl?'#3c434c':'#8e98a2';c.lineWidth=.9;c.beginPath();for(const b of vis){const x=b.g[0]+(b.cur[0]-b.g[0])*.72,y=b.g[1]+(b.cur[1]-b.g[1])*.72;c.moveTo(x,y);c.lineTo(x+LV[0]*(H-1),y+LV[1]*(H-1))}c.stroke();
  c.fillStyle=nl?'#1d2228':'#3a4149';c.beginPath();for(const b of vis){const dx=b.cur[0]-b.g[0],dy=b.cur[1]-b.g[1],L=Math.hypot(dx,dy)||1,x=b.g[0]+dx*.72,y=b.g[1]+dy*.72,nx=-dy/L,ny=dx/L;for(const sg of[-1,1]){const wx=x+nx*1.3*sg,wy=y+ny*1.3*sg;c.moveTo(wx+.75,wy);c.arc(wx,wy,.75,0,7)}}c.fill();
  // rotunda (vrstvy po celých dávkách)
  for(let i=0;i<5;i++){c.fillStyle=i<4?(nl?'#434b55':mixH('#c9d0d6','#9aa3ac',(4-i)*.12)):(nl?'#59626d':'#f6f7f8');c.beginPath();for(const b of vis){const x=b.g[0]+LV[0]*(1+i*1.1),y=b.g[1]+LV[1]*(1+i*1.1);c.moveTo(x+3.3,y);c.arc(x,y,3.3,0,7)}c.fill()}
  // teleskopický tunel: širší vnitřní a užší vnější díl, boční pás skla, světlá střecha
  for(const [f0,f1,w] of[[0,.55,3.9],[.5,.95,3.3]]){for(let i=0;i<4;i++)seg(f0,f1,H-1.6+i*.5,w,nl?'#3a424c':mixH('#aeb7c0','#d8dee3',i/3));seg(f0,f1,H-.4,w*.92,nl?'rgba(255,207,138,.8)':'#8fcad6');seg(f0,f1,H+.4,w,nl?'#4d5560':'#f1f3f5');seg(f0,f1,H+.55,w*.35,nl?'rgba(255,255,255,.06)':'rgba(255,255,255,.95)')}
  // kabina u dveří
  c.lineJoin='round';for(let i=0;i<4;i++){const hh=H-1.6+i*.75,col=i<3?(nl?'#3b434d':mixH('#9aa4ae','#c4ccd3',i/2)):(nl?'#525b66':'#f6f7f8');c.fillStyle=c.strokeStyle=col;c.lineWidth=2;c.beginPath();
    for(const b of vis){const dx=b.cur[0]-b.g[0],dy=b.cur[1]-b.g[1],L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,cx=b.cur[0]+LV[0]*hh-ux*.3,cy=b.cur[1]+LV[1]*hh-uy*.3,P_=(u,v)=>[cx+ux*u-uy*v,cy+uy*u+ux*v],q=[P_(-1.1,-1.6),P_(1.1,-1.6),P_(1.1,1.6),P_(-1.1,1.6)];c.moveTo(q[0][0],q[0][1]);for(let j=1;j<4;j++)c.lineTo(q[j][0],q[j][1]);c.closePath()}c.fill();c.stroke()}
  {const lit=vis.filter(b=>b.o);if(lit.length){c.strokeStyle=nl?'rgba(255,214,150,.9)':'#ffd36b';c.lineWidth=.7;c.beginPath();for(const b of lit){const dx=b.cur[0]-b.g[0],dy=b.cur[1]-b.g[1],L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,hh=H-.2,cx=b.cur[0]+LV[0]*hh+ux*1.5,cy=b.cur[1]+LV[1]*hh+uy*1.5;c.moveTo(cx+uy*1.9,cy-ux*1.9);c.lineTo(cx-uy*1.9,cy+ux*1.9)}c.stroke()}}
  c.restore()}
function drawMasts(c,s,lamps){if(s<.12)return;const tx=LV[0]*24,ty=LV[1]*24;
  if(!lamps){c.strokeStyle=night>.5?'#3b4148':'rgba(120,128,136,.75)';c.lineWidth=Math.max(.5,.5/s);c.beginPath();for(const m of MASTS){c.moveTo(m[0],m[1]);c.lineTo(m[0]+tx,m[1]+ty)}c.stroke();c.fillStyle=night>.5?'#555c64':'#6f777f';for(const m of MASTS)c.fillRect(m[0]+tx-2,m[1]+ty-1,4,1.6);return}
  const R=Math.max(1.6,2/s);c.fillStyle='#fff1cf';for(const m of MASTS){c.beginPath();c.arc(m[0]+tx,m[1]+ty,R,0,7);c.fill()}}
function drawTower(c,s,lamps){if(!lamps)return;const b=BLD.find(q=>q.kind==='twr');if(!b||!b.top)return;const x=b.cx+LV[0]*(b.top-2.5*b.z),y=b.cy+LV[1]*(b.top-2.5*b.z);
  c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(x,y,0,x,y,40);g.addColorStop(0,`rgba(170,255,220,${.3*night})`);g.addColorStop(1,'rgba(170,255,220,0)');c.fillStyle=g;c.fillRect(x-40,y-40,80,80);c.restore();
  c.fillStyle='#ff3030';c.beginPath();c.arc(b.cx+LV[0]*(b.top+3.5*b.z),b.cy+LV[1]*(b.top+3.5*b.z),Math.max(1.2,1.4/s),0,7);c.fill();
  if(night>.5){const ph=(performance.now()/1000)%2,on=ph<.18||(ph>1&&ph<1.18);if(on){const bx=b.cx+LV[0]*(b.top+1.5*b.z),by=b.cy+LV[1]*(b.top+1.5*b.z),col=ph<1?'235,250,255':'120,255,160';c.save();c.globalCompositeOperation='lighter';const gg=c.createRadialGradient(bx,by,0,bx,by,Math.max(14,26/s));gg.addColorStop(0,`rgba(${col},.75)`);gg.addColorStop(1,`rgba(${col},0)`);c.fillStyle=gg;c.fillRect(bx-60/s,by-60/s,120/s,120/s);c.restore()}}}
let FAST=false,stFast=false;
let GS=null;function glowSprite(){if(GS)return GS;GS=document.createElement('canvas');GS.width=GS.height=64;const q=GS.getContext('2d'),g=q.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,200,120,.36)');g.addColorStop(.25,'rgba(255,200,120,.16)');g.addColorStop(1,'rgba(255,200,120,0)');q.fillStyle=g;q.fillRect(0,0,64,64);return GS}
let FP=null;function furrowPat(){if(FP)return FP;const n=document.createElement('canvas');n.width=n.height=32;const q=n.getContext('2d');q.strokeStyle='rgba(70,60,20,.9)';q.lineWidth=3;for(let i=-32;i<64;i+=8){q.beginPath();q.moveTo(i,0);q.lineTo(i+32,32);q.stroke()}FP=sx.createPattern(n,'repeat');try{FP.setTransform(new DOMMatrix().scale(.25))}catch(e){}return FP}
let GP=null;function grassPat(){if(GP)return GP;const n=document.createElement('canvas');n.width=n.height=64;const q=n.getContext('2d');
  if(ART.tex==='stripes'){q.fillStyle='rgba(255,255,255,.16)';q.fillRect(0,0,64,32)}else{rs=99;for(let i=0;i<140;i++){q.fillStyle=i%3?'rgba(40,90,20,.22)':'rgba(255,255,230,.35)';q.beginPath();q.arc(rnd()*64,rnd()*64,.6+rnd()*1.1,0,7);q.fill()}}
  GP=sx.createPattern(n,'repeat');try{GP.setTransform(new DOMMatrix().scale(ART.tex==='stripes'?.7:.18))}catch(e){}return GP}
function renderStatic(fast){const t0=performance.now();FAST=!!fast;stFast=FAST;
  const sw=Math.ceil(W*(1+2*M)*DPR),sh=Math.ceil(H*(1+2*M)*DPR);if(st.width!==sw||st.height!==sh){st.width=sw;st.height=sh}
  sv={cx:view.cx,cy:view.cy,s:view.s,rot:view.rot,tilt:view.tilt};camVecs(sv);updThc();{const bg=C('bg');let v=bg;if(PS.on){const sky=night>.5?'#141c2c':WX.cover>=4||WX.fog?'#d9dee3':'#cfe1ee',hz=night>.5?'#26324a':mixH(C('grass'),'#f4efe2',.55);v=`linear-gradient(to bottom,${sky} 0%,${mixH(sky,hz,.5)} 18%,${hz} 34%,${hz} 100%)`}document.documentElement.style.background=document.body.style.background=v}const s=view.s,c=sx;
  const T=(ox=0,oy=0)=>setCam(c,sv,ox,oy,W*M,H*M);
  c.setTransform(1,0,0,1,0,0);c.fillStyle=C('bg');c.fillRect(0,0,sw,sh);
  if(!G)return;T();c.lineJoin='round';c.lineCap='round';
  // stůl, stín podstavce, bok podstavce a světlá hrana
  if(P.board){const th=ART.thick,sd=mixH(ART.side[0],ART.side[1],night),[ox,oy]=shadowOff();
    c.save();for(const [f,a] of[[1.9,.05],[1.45,.07],[1.1,.09],[.8,.11]]){c.save();c.translate(-LV[0]*th+(ox*.5+.12)*th*f,-LV[1]*th+(oy*.5+.2)*th*f);c.fillStyle=`rgba(40,28,18,${a*(1-night*.4)})`;c.fill(P.board);c.lineJoin='round';c.strokeStyle=c.fillStyle;c.lineWidth=th*f*.9;c.stroke(P.board);c.restore()}
    const K=FAST?4:12;for(let i=K;i>=1;i--){const f=i/K;c.save();c.translate(-LV[0]*th*f,-LV[1]*th*f);c.fillStyle=f>.9?mixH(sd,'#000000',.3):f<.12?mixH(sd,'#ffffff',.35):mixH(sd,(i%2?'#000000':'#ffffff'),.04+.12*f*.3);c.fill(P.board);c.restore()}
    if(!FAST){c.save();c.translate(-LV[0]*th*.5,-LV[1]*th*.5);c.strokeStyle=night>.5?'rgba(255,214,150,.06)':'rgba(255,255,255,.18)';c.lineWidth=2;c.stroke(P.board);c.restore()}
    c.fillStyle=WX.snow?C('farm'):mixH(C('grass'),night>.5?'#000000':'#fffbe8',night>.5?.1:.16);c.fill(P.board);c.restore();c.save();c.clip(P.board)}
  if(night<.5&&!WX.snow&&P.farmV){for(let i=0;i<FARMC.length;i++)fillP(c,P.farmV[i],mixH(FARMC[i],PAL.farm[1],night))}else fillP(c,P.farm,C('farm'));if(!FAST&&s>.06&&!WX.snow){c.save();c.clip(P.farm);c.globalAlpha=.22*(1-night);c.fillStyle=furrowPat();c.fill(P.farm);c.restore()}
  if(s>.05){c.strokeStyle=mixH(ART.tree,PAL.wood[1],night);c.lineWidth=Math.max(5,1.4/s);c.stroke(P.farm);if(!FAST&&s>.12){c.save();c.translate(LV[0]*2.5,LV[1]*2.5);c.strokeStyle=mixH(mixH(ART.tree,'#d9f0a0',.25),PAL.wood[1],night);c.lineWidth=Math.max(3.2,.9/s);c.stroke(P.farm);c.restore()}}
  fillP(c,P.urban,C('urban'));{const gh=WX.snow?2:4;if(!FAST)fillP(c,P.grass,mixH(C('grass'),'#1d2a14',.38));c.save();c.translate(LV[0]*gh,LV[1]*gh);fillP(c,P.grass,C('grass'));if(!FAST&&night<.6){c.strokeStyle=mixH(C('grass'),'#ffffe0',.28);c.lineWidth=Math.max(2,.7/s);c.stroke(P.grass)}c.restore()}if(ART.tex&&!FAST&&s>.3&&!WX.snow){const pt=grassPat();if(pt){c.save();c.globalAlpha=night>.5?.25:.55;c.fillStyle=pt;c.fill(P.grass);c.restore()}}fillP(c,P.wood,mixH(C('wood'),C('grass'),.35));fillP(c,P.water,C('water'));
  strokeP(c,P.rail,C('rail'),2.5,s);
  strokeP(c,P.roadMin,C('roadC'),8,s);strokeP(c,P.roadMaj,C('roadC'),16,s);strokeP(c,P.roadMin,C('road'),6,s);strokeP(c,P.roadMaj,C('road'),13,s);
  drawParking(c,s);
  fillP(c,P.apron,C('apron'));fillP(c,P.blast_pad,C('twy'));strokeP(c,P.twy,night>.5?'#3a4656':mixH(ART.pal.apron,'#ffffff',.35),29,s);strokeP(c,P.twy,C('twy'),23,s);
  drawRunways(c,s);
  if(s>.12){c.strokeStyle=C('twyLine');c.lineWidth=Math.max(.6,.8/s);c.stroke(P.twy)}
  drawStands(c,s);
  if(night>.3&&!FAST){c.save();c.globalCompositeOperation='lighter';const a=.16*night;for(const t of TERMS){const R_=180,g=c.createRadialGradient(t.cx,t.cy,0,t.cx,t.cy,R_);g.addColorStop(0,`rgba(255,190,110,${a})`);g.addColorStop(1,'rgba(255,190,110,0)');c.fillStyle=g;c.fillRect(t.cx-R_,t.cy-R_,2*R_,2*R_)}
    if(LIGHTS.road&&s>.08){const rr_=Math.max(9,5/s)*2.6,sp=glowSprite();c.globalAlpha=.9*night;for(let i=0;i<LIGHTS.road.length;i+=2)c.drawImage(sp,LIGHTS.road[i]-rr_,LIGHTS.road[i+1]-rr_,rr_*2,rr_*2);c.globalAlpha=1}c.restore()}
  // noční kaluže světla ze stožárů na odbavovací ploše
  if(night>.3&&MASTS.length){c.save();c.clip(P.apron);c.globalCompositeOperation='lighter';const wet=WX.rain?1.5:1;
    for(const m of MASTS){const g=c.createRadialGradient(m[0],m[1],0,m[0],m[1],62*wet);g.addColorStop(0,`rgba(255,184,104,${.3*night*wet})`);g.addColorStop(.55,`rgba(255,170,90,${.1*night*wet})`);g.addColorStop(1,'rgba(255,170,90,0)');c.fillStyle=g;c.fillRect(m[0]-62*wet,m[1]-62*wet,124*wet,124*wet)}c.restore()}
  // stíny: stromy a budovy podle skutečného slunce
  if(!FAST&&night<.95&&sunS.el>1){const [dx,dy]=shadowOff(),q=shc.getContext('2d');if(shc.width!==sw||shc.height!==sh){shc.width=sw;shc.height=sh}
    q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,sw,sh);q.fillStyle='#000';const TQ=(ox,oy)=>setCam(q,sv,ox,oy,W*M,H*M);
    if(TREES.n&&s>.07){TQ(dx*7,dy*7);q.fill(TREES.sh)}
    for(const [p,h] of SHB)for(let f=.34;f<=1.001;f+=.33){TQ(dx*h*f,dy*h*f);q.fill(p)}
    c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=.22*grade().sh*(1-night);c.drawImage(shc,0,0);c.restore();T()}
  if(TREES.n&&s>.07){const wd=WX.snow?C('wood'):mixH(ART.tree,PAL.wood[1],night);if(!FAST){T(LV[0]*3,LV[1]*3);c.fillStyle=mixH(wd,'#0c1a10',.35);c.fill(TREES.cn)}T(LV[0]*7,LV[1]*7);c.fillStyle=wd;c.fill(TREES.cn);if(s>.18){c.fillStyle=mixH(wd,WX.snow?SNOW:'#fffbe0',WX.snow?.55:.3*(1-night));c.fill(TREES.hi)}T()}
  if(SHB.length&&s>.09&&!fast){c.save();c.strokeStyle=`rgba(20,26,34,${.16*(1-night*.4)})`;c.lineWidth=2.6;c.lineJoin='round';for(const [p] of SHB)c.stroke(p);c.restore()}
  drawMasts(c,s,false);
  drawBuildings(c,s);
  drawBridges(c,s,false);
  if(P.board){c.restore();c.strokeStyle=night>.5?'rgba(255,255,255,.08)':ART.rim;c.lineWidth=Math.max(5,2.2/s);c.stroke(P.board);if(night>.5){c.strokeStyle='rgba(255,214,150,.18)';c.lineWidth=Math.max(9,4/s);c.stroke(P.board)}}
  drawTower(c,s,false);
  {const gr=grade();if(gr.t&&night<.6){c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='multiply';c.fillStyle=`rgba(${gr.t},${gr.ta*(1-night)})`;c.fillRect(0,0,sw,sh);if(gr.sat&&!fast){c.globalCompositeOperation='saturation';c.globalAlpha=gr.sat;c.fillStyle='#808080';c.fillRect(0,0,sw,sh)}c.restore()}}
  if(night>.3&&!FAST){c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='soft-light';const cx_=sw*.32,cy_=sh*.4,lg=c.createRadialGradient(cx_,cy_,0,cx_,cy_,Math.max(sw,sh)*.7);lg.addColorStop(0,`rgba(255,214,160,${.55*night})`);lg.addColorStop(.6,`rgba(255,190,130,${.18*night})`);lg.addColorStop(1,'rgba(10,14,30,0)');c.fillStyle=lg;c.fillRect(0,0,sw,sh);c.restore()}
  c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='multiply';
  if(golden>.02){c.fillStyle=`rgba(255,196,150,${.2*golden*(1-night*.5)})`;c.fillRect(0,0,sw,sh)}
  if(twi>.02){c.fillStyle=`rgba(140,132,210,${.3*twi})`;c.fillRect(0,0,sw,sh)}
  c.restore();
  if(night>.05){c.save();c.globalAlpha=night;
    const dot=(arr,col,r)=>{c.fillStyle=col;const R=Math.max(r,1.1/s);for(let i=0;i<arr.length;i+=2)c.fillRect(arr[i]-R/2,arr[i+1]-R/2,R,R)};
    if(s>.15)dot(LIGHTS.twy,'#39e07a',1.2);else{c.globalAlpha=night*.5;dot(LIGHTS.twy.filter((v,i)=>i%6<2),'#39e07a',1);c.globalAlpha=night}
    dot(LIGHTS.edge,'#fff6d8',1.6);dot(LIGHTS.ctr,'#ffffff',1);dot(LIGHTS.thr,'#3dff6e',1.6);dot(LIGHTS.end,'#ff3b30',1.6);
    if(s>.12){c.fillStyle='#ffd9a0';const R=Math.max(1,1.3/s);for(const b of BRIDGES){c.beginPath();c.arc(b.cur[0]+LV[0]*5,b.cur[1]+LV[1]*5,R,0,7);c.fill()}}
    if(sv.tilt>.3&&s>.15){c.save();c.globalCompositeOperation='lighter';const px_=Math.cos(sv.rot),py_=-Math.sin(sv.rot);c.fillStyle=`rgba(255,200,135,${.045*night*sv.tilt})`;c.beginPath();
      for(const m of MASTS){const tx=m[0]+LV[0]*24,ty=m[1]+LV[1]*24;c.moveTo(tx,ty);c.lineTo(m[0]+px_*16,m[1]+py_*16);c.lineTo(m[0]-px_*16,m[1]-py_*16);c.closePath()}c.fill();c.restore()}
    drawMasts(c,s,true);drawTower(c,s,true);c.restore()}
  stDirty=false;lastSt=performance.now();PERF.st.push(lastSt-t0);if(PERF.st.length>60)PERF.st.shift();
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
const tyName=o=>o.desc?o.desc.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase()).replace(/\bAtr\b/,'ATR').replace(/\bA-(\d)/,'A$1').replace(/(\d)Neo\b/,'$1neo').replace(/\bMax\b/,'MAX').replace(/\bErj\b/,'ERJ').replace(/\bCrj\b/,'CRJ'):(o.ty||'');

async function poll(){
  try{const r=await fetch('/api/traffic',{cache:'no-store'});if(!r.ok)throw 0;const d=await r.json();const now=performance.now();feedOk=Date.now();if(d.now){const off=d.now-Date.now()/1000;srvOff=srvOff==null?off:srvOff+(off-srvOff)*.2}const seen=new Set();
    for(const a of d.ac){if(a.c==='C0'||a.t==='TWR')continue;seen.add(a.h);
      const [x,y]=toW(a.lat,a.lon),agl=a.alt==='g'||a.alt==null?0:Math.max(0,((a.alt+(qnh-1013.25)*27)-ELEV_FT)*.3048);
      let o=AC.get(a.h);const t0=now-(a.s||0)*1000,wasG=o?o.gnd:undefined;
      if(!o){o={h:a.h,x,y,dx:x,dy:y,hd:a.tr??0,dhd:a.tr??0,agl,dagl:agl,born:now,seed:parseInt(a.h,16)||7};AC.set(a.h,o)}
      const ms=(a.gs||0)*.5144,tr=a.tr;
      if(tr==null){const mv=Math.hypot(x-o.x,y-o.y);if(mv>3)o.hd=(Math.atan2(x-o.x,-(y-o.y))*180/Math.PI+360)%360}else o.hd=tr;
      Object.assign(o,{x,y,t0,ms,agl,vr:a.vr||0,f:a.f,ty:a.t,desc:a.d,r:a.r,c:a.c,alt:a.alt,gs:a.gs,gnd:a.alt==='g',veh:GND(a),last:now,sq:a.sq});
      o.k=cls(o);
      if(ENGINE==='new')obsPush(o,a,d.now||Date.now()/1000);if(ENGINE==='old'&&wasG!==undefined&&wasG!==o.gnd)onGround(o,wasG?'up':'down');
      if(!firstPoll)watch(o);
      if(o.f&&!o.veh&&!o.rt&&!o.rtq)queueRoute(o)}
    for(const [h,o] of AC)if(!seen.has(h)&&now-o.last>45000){AC.delete(h);if(follow===o)follow=null;if(sel===o){closeSheet();moment('gone'+h,8,`${esc(o.f||o.r||'Letadlo')} je mimo dosah přijímačů. Detail jsme zavřeli.`,null,6000,0)}}
    firstPoll=false;updRwy();updHud();if(sheetView)renderSheet(true);
  }catch(e){}
  setTimeout(poll,document.hidden?15000:2500)
}
/* ---------- 4.1 pohybový engine ----------
   ADS-B → telemetrický buffer (pozorování) → odhad stavu (filtr stání, odlehlé body, map matching) → trajektorie (Catmull-Rom v čase)
   → pohyb (setrvačnost, zatáčení s omezenou úhlovou rychlostí, pushback) → renderer. Svět se kreslí se záměrným zpožděním DELAY,
   aby se poloha skládala ze známých pozorování místo hádání budoucnosti. */
const QP=new URLSearchParams(location.search),ENGINE=QP.get('engine')==='old'?'old':'new';
let DELAY=QP.has('delay')?+QP.get('delay'):15;if(ENGINE==='old')DELAY=0;
let srvOff=null;const simNow=()=>Date.now()/1000+(srvOff||0),renderT=()=>simNow()-DELAY;
// síť pojezdových a vzletových drah: úsečky v mřížce 60 m
const SEG=[],SGRID=new Map(),SC=60;
function segIndex(g){const add=(x0,y0,x1,y1,k,id)=>{const i=SEG.length;SEG.push([x0,y0,x1,y1,k,id]);const L=Math.hypot(x1-x0,y1-y0),n=Math.max(1,Math.ceil(L/SC));
    for(let j=0;j<=n;j++){const x=x0+(x1-x0)*j/n,y=y0+(y1-y0)*j/n,key=Math.floor(x/SC)+','+Math.floor(y/SC);let a=SGRID.get(key);if(!a)SGRID.set(key,a=[]);if(a[a.length-1]!==i)a.push(i)}};
  let id=0;for(const t of g.taxiway||[]){const a=t.p;for(let i=2;i<a.length;i+=2)add(a[i-2],a[i-1],a[i],a[i+1],'t',id);id++}
  for(const r of RWY){add(r.A[0],r.A[1],r.B[0],r.B[1],'r',id++)}}
function matchSeg(x,y,ux,uy,prev){let best=null,bs=1e9;const cx=Math.floor(x/SC),cy=Math.floor(y/SC),seen=new Set();
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const a=SGRID.get((cx+i)+','+(cy+j));if(!a)continue;for(const k of a){if(seen.has(k))continue;seen.add(k);const sg=SEG[k],dx=sg[2]-sg[0],dy=sg[3]-sg[1],L2=dx*dx+dy*dy||1;
    let t=((x-sg[0])*dx+(y-sg[1])*dy)/L2;t=Math.max(0,Math.min(1,t));const px=sg[0]+dx*t,py=sg[1]+dy*t,d=Math.hypot(x-px,y-py),L=Math.sqrt(L2),al=ux||uy?Math.abs((dx*ux+dy*uy)/L):1;
    const sc=d+28*(1-al)+(prev!=null&&sg[5]!==prev?6:0);if(sc<bs){bs=sc;best={px,py,d,id:sg[5],k:sg[4],al}}}}return best}
const CAT=o=>{const L=lenOf(o);return L>60?{tau:1.4,w:9}:L>45?{tau:1.1,w:12}:L>25?{tau:.85,w:17}:{tau:.55,w:32}};
// příjem pozorování z ADS-B
function obsPush(o,a,now){const tObs=now-(a.s||0),B=o.B||(o.B=[]),last=B[B.length-1];if(last&&tObs<=last.t+.15)return;
  const [x,y]=toW(a.lat,a.lon);let ob={t:tObs,x,y,gs:(a.gs||0)*.5144,tr:a.tr,agl:o.agl,vr:a.vr||0,gnd:a.alt==='g'};
  if(last){const dt=Math.max(.5,ob.t-last.t),v=Math.hypot(ob.x-last.x,ob.y-last.y)/dt,lim=ob.gnd?Math.max(30,ob.gs*2.2+12):Math.max(140,ob.gs*1.8+60);
    if(v>lim){if(!o.sus||Math.hypot(ob.x-o.sus.x,ob.y-o.sus.y)>Math.max(60,ob.gs*(ob.t-o.sus.t)*1.6+40)){o.sus=ob;o.nOut=(o.nOut||0)+1;return}o.sus=null;o.jump=1}else o.sus=null}
  // stání: kotva = medián posledních pozic, telemetrický šum se nepřenáší do modelu
  if(ob.gnd&&ob.gs<1){const q=o.parkQ||(o.parkQ=[]);q.push([x,y]);if(q.length>9)q.shift();const mx=q.map(p=>p[0]).sort((a,b)=>a-b),my=q.map(p=>p[1]).sort((a,b)=>a-b);
    if(q.length>=3&&Math.hypot(x-mx[q.length>>1],y-my[q.length>>1])<18){ob.x=mx[q.length>>1];ob.y=my[q.length>>1]}ob.st=1}else o.parkQ=null;
  // map matching na zemi: měkké přitažení ke středu pojezdové dráhy jen při dostatečné jistotě
  if(ob.gnd&&ob.gs>=1&&SEG.length){const tr=(ob.tr!=null?ob.tr:last?Math.atan2(x-last.x,-(y-last.y))*180/Math.PI:0)*Math.PI/180,ux=Math.sin(tr),uy=-Math.cos(tr),m=matchSeg(ob.x,ob.y,ux,uy,o.segId);
    if(m&&m.d<26&&m.al>.8){const w=Math.max(0,Math.min(1,(26-m.d)/16));ob.x+=(m.px-ob.x)*w;ob.y+=(m.py-ob.y)*w;ob.m=w;o.segId=m.id;ob.rw=m.k==='r'}else{ob.m=0;if(!m||m.d>40)o.segId=null}}
  B.push(ob);while(B.length>2&&B[1].t<simNow()-DELAY-25)B.shift();if(B.length>40)B.shift()}
// poloha v čase T: Catmull-Rom mezi pozorováními, za posledním omezená a zpomalující extrapolace
function trajAt(o,T){const B=o.B;if(!B||!B.length)return null;const n=B.length;if(T<B[0].t)return{pre:1,...B[0],vx:0,vy:0,ext:0};
  let i=n-2;while(i>0&&B[i].t>T)i--;
  if(T>=B[n-1].t||n<2){const b=B[n-1],tau=T-b.t,E=b.gnd?(b.st?0:6):12,tt=Math.min(tau,E),f=E?tt-tt*tt/(2*E):0,tr=(b.tr??0)*Math.PI/180,v=b.st?0:b.gs;
    const vx=Math.sin(tr)*v,vy=-Math.cos(tr)*v,fall=E?Math.max(0,1-tau/E):0;return{x:b.x+vx*f,y:b.y+vy*f,vx:vx*fall,vy:vy*fall,agl:Math.max(0,b.agl+b.vr*.00508*Math.min(tau,8)),gnd:b.gnd,st:b.st,ext:tau,rw:b.rw,tr:b.tr}}
  const a=B[Math.max(0,i-1)],p0=B[i],p1=B[i+1],c=B[Math.min(n-1,i+2)],h=p1.t-p0.t,u=(T-p0.t)/h,u2=u*u,u3=u2*u;
  if(h>14&&p0.gnd&&Math.hypot(p1.x-p0.x,p1.y-p0.y)>40){const tau=T-p0.t,E=p0.st?0:6,tt=Math.min(tau,E),f=E?tt-tt*tt/(2*E):0,tr=(p0.tr??0)*Math.PI/180,v=p0.st?0:p0.gs;return{x:p0.x+Math.sin(tr)*v*f,y:p0.y-Math.cos(tr)*v*f,vx:0,vy:0,agl:p0.agl,gnd:true,st:p0.st,ext:tau,gap:1,rw:p0.rw,tr:p0.tr}}
  const m0x=(p1.x-a.x)/Math.max(.1,p1.t-a.t)*h,m0y=(p1.y-a.y)/Math.max(.1,p1.t-a.t)*h,m1x=(c.x-p0.x)/Math.max(.1,c.t-p0.t)*h,m1y=(c.y-p0.y)/Math.max(.1,c.t-p0.t)*h;
  const h00=2*u3-3*u2+1,h10=u3-2*u2+u,h01=-2*u3+3*u2,h11=u3-u2;
  const st=p0.st&&p1.st,x=st?p1.x:h00*p0.x+h10*m0x+h01*p1.x+h11*m1x,y=st?p1.y:h00*p0.y+h10*m0y+h01*p1.y+h11*m1y;
  const d00=6*u2-6*u,d10=3*u2-4*u+1,d01=-6*u2+6*u,d11=3*u2-2*u,vx=st?0:(d00*p0.x+d10*m0x+d01*p1.x+d11*m1x)/h,vy=st?0:(d00*p0.y+d10*m0y+d01*p1.y+d11*m1y)/h;
  return{x,y,vx,vy,agl:p0.agl+(p1.agl-p0.agl)*u,gnd:u<.5?p0.gnd:p1.gnd,st,ext:0,rw:p0.rw||p1.rw,tr:p1.tr,gs:p0.gs+(p1.gs-p0.gs)*u}}
// pohyb modelu: setrvačnost, plynulé zatáčení, pushback, bezpečný přechod při velké korekci
function motionStep(o,t,dt){const T=renderT(),q=trajAt(o,T);if(!q)return;if(q.pre){o.hidden=1;return}
  if(o.hidden){o.hidden=0;o.dx=q.x;o.dy=q.y;o.dagl=q.agl;o.fade=t;if(q.tr!=null)o.dhd=q.tr}
  const c=CAT(o),k=1-Math.exp(-dt/1000/(.18+c.tau*.12)),ex=q.x-o.dx,ey=q.y-o.dy,err=Math.hypot(ex,ey);
  if(err>(q.gnd?90:900)||(o.wasGap&&!q.gap&&err>15)){o.dx=q.x;o.dy=q.y;o.fade=t;o.nJump=(o.nJump||0)+1;if(q.vx||q.vy)o.dhd=(Math.atan2(q.vx,-q.vy)*180/Math.PI+360)%360}else{o.dx+=ex*k;o.dy+=ey*k}o.wasGap=q.gap;
  o.dagl+=(q.agl-o.dagl)*k;if(o.dagl<0)o.dagl=0;o.rgnd=q.gnd;o.rst=q.st;o.ext=q.ext;o.rv=Math.hypot(q.vx,q.vy);o.onRw=q.rw;
  // orientace: ze směru věrohodného pohybu, omezená úhlová rychlost podle velikosti letadla
  let want=null;const sp=o.rv;
  if(q.gnd){if(sp>.5){const mv=Math.atan2(q.vx,-q.vy)*180/Math.PI;const back=((mv-o.dhd+540)%360)-180;
      const pc=o.phase==='stand'||o.phase==='push'||o.phase==='hold'&&o.prevPh==='stand'||(o.phase==='taxi'&&o.prevPh==='stand'&&t-(o.phT||0)<5000);if(pc&&Math.abs(back)>120&&sp<4){if(o.phase!=='push'){o.prevPh=o.phase;o.phase='push';o.phT=t}want=(mv+180)%360}else want=mv}}
  else want=sp>20?Math.atan2(q.vx,-q.vy)*180/Math.PI:(q.tr??null);
  if(want!=null){const dh=((want-o.dhd+540)%360)-180,mx=(q.gnd?c.w:6)*dt/1000*(q.gnd&&sp<3?.6:1);o.dhd=(o.dhd+Math.max(-mx,Math.min(mx,dh))+360)%360}
  // stav s hysterezí
  const ph=o.phase,now=t;let np=ph;
  if(q.ext>45&&!q.gnd)np='unknown';else if(q.gnd){if(o.phase==='push'&&sp>.6)np='push';else if(sp<.6)np=(ph==='taxi'&&now-(o.phT||0)<6000)?'hold':(ph==='hold'&&now-(o.phT||0)<20000&&!q.st)?'hold':'stand';else if(q.rw&&sp>22)np=(ph==='landroll'||ph==='approach'||ph==='flare')?'landroll':'takeoff';else np='taxi'}
  else{np=q.agl<450&&o.vr<-150?(q.agl<60?'flare':'approach'):o.vr>250?'climb':'air'}
  if(np!==ph){if(!o.phC||o.phC!==np){o.phC=np;o.phCT=now}if(now-o.phCT>(np==='stand'?2500:np==='takeoff'||np==='landroll'?400:1200)||!ph){if(ph&&ph!==np)o.phN=(o.phN||0)+1;o.prevPh=ph;o.phase=np;o.phT=now;o.phC=null}}else o.phC=null;
  // okamžiky synchronizované s modelem: dosednutí a vzlet až ve chvíli, kdy je uživatel vidí
  if(o.rgndPrev!==undefined&&o.rgndPrev!==q.gnd&&!o.veh)onGround(o,q.gnd?'down':'up');o.rgndPrev=q.gnd;
  if(window.__trace&&window.__trace[o.h])window.__trace[o.h].push([+(t/1000).toFixed(3),+o.dx.toFixed(2),+o.dy.toFixed(2),+o.dhd.toFixed(1),o.phase||'',+q.ext.toFixed(1)])}
const RC=new Map();let rq=[],rqBusy=false;
try{const s=JSON.parse(localStorage.getItem('rc3')||'{}');for(const k in s)RC.set(k,s[k])}catch(e){}
function queueRoute(o){o.rtq=1;if(RC.has(o.f)){o.rt=RC.get(o.f);return}rq.push(o);runQ()}
async function runQ(){if(rqBusy)return;rqBusy=true;while(rq.length){const o=rq.shift();try{const r=await fetch('/api/route?cs='+encodeURIComponent(o.f));const d=await r.json();RC.set(o.f,d);o.rt=d;inbound(o);if(sel===o)renderSheet(true)}catch(e){}await new Promise(r=>setTimeout(r,350))}rqBusy=false;
  try{const obj={};let i=0;for(const [k,v] of RC){if(i++>500)break;obj[k]=v}localStorage.setItem('rc3',JSON.stringify(obj))}catch(e){}}
function rtBad(o){const r=o.rt;if(!r||!r.o||!r.d)return true;if(r.o.ic&&r.o.ic===r.d.ic)return true;return Math.hypot(o.x,o.y)<20000&&(o.gnd||o.agl<3000)&&r.o.ic!=='LKPR'&&r.d.ic!=='LKPR'}
const CZC={Zurich:'Curych',Zürich:'Curych',London:'Londýn',Paris:'Paříž',Munich:'Mnichov',München:'Mnichov',Vienna:'Vídeň',Wien:'Vídeň',Rome:'Řím',Roma:'Řím',Warsaw:'Varšava',Warszawa:'Varšava',Brussels:'Brusel',Copenhagen:'Kodaň',Athens:'Atény',Lisbon:'Lisabon',Milan:'Milán',Venice:'Benátky',Naples:'Neapol',Geneva:'Ženeva',Cologne:'Kolín nad Rýnem',Berlin:'Berlín',Dresden:'Drážďany',Moscow:'Moskva',Kiev:'Kyjev',Kyiv:'Kyjev',Bucharest:'Bukurešť',Belgrade:'Bělehrad',Krakow:'Krakov',Cracow:'Krakov',Cairo:'Káhira',Doha:'Dauhá',Dubai:'Dubaj',Reykjavik:'Reykjavík',Seville:'Sevilla',Malaga:'Málaga',Basel:'Basilej',Sofia:'Sofie',Kosice:'Košice',Budapest:'Budapešť',Prague:'Praha',Hanover:'Hannover',Nuremberg:'Norimberk',Brunswick:'Braunschweig',Luxembourg:'Lucemburk',Tbilisi:'Tbilisi',Yerevan:'Jerevan',Istanbul:'Istanbul',Tenerife:'Tenerife',Larnaca:'Larnaka',Heraklion:'Heraklion',Thessaloniki:'Soluň',Marrakech:'Marrákeš',Hurghada:'Hurghada',Bologna:'Boloňa',Florence:'Florencie',Turin:'Turín',Gothenburg:'Göteborg'};
const city=e=>{if(!e)return'?';if(e.ic==='LKPR')return'Praha';const n=e.c||e.i||'?';return CZC[n]||n};
const staleS=()=>feedOk?(Date.now()-feedOk)/1000:1e9;
const VK=[[/^FOLLOW/,'Follow-me','Navádí letadla po ploše'],[/^(HAS|FIRE|HZS)/,'Hasiči','Letištní hasičský záchranný sbor'],[/^(PLET|SNOW|ODMR|DEIC|VYSAV|SWEEP)/,'Údržba plochy','Úklid, zimní údržba nebo odmrazování'],[/^(TUG|PUSH)/,'Tahač','Přetahování letadel']];
function vehKind(o){const f=o.f||'';for(const k of VK)if(k[0].test(f))return{n:k[1],d:k[2]};return{n:'Letištní vozidlo',d:''}}
const ago=sec=>sec<5?'živě':sec<60?`před ${Math.round(sec)} s`:`před ${Math.round(sec/60)} min`;
// 6.2: karta letadla: údaje o letadle, průběh letu, náhled modelu
const ACI=new Map();function acInfo(o){if(!o.h||ACI.has(o.h))return ACI.get(o.h);ACI.set(o.h,null);fetch('/api/ac?hex='+o.h).then(r=>r.json()).then(d=>{ACI.set(o.h,d||0);if(sel===o)renderSheet(true)}).catch(()=>{});return null}
const hav=(a1,o1,a2,o2)=>{const r=Math.PI/180,x=Math.sin((a2-a1)*r/2)**2+Math.cos(a1*r)*Math.cos(a2*r)*Math.sin((o2-o1)*r/2)**2;return 12742*Math.asin(Math.sqrt(x))};
const PRG_=[50.1008,14.26];
function flightProg(o){const r=o.rt;if(rtBad(o)||r.o.la==null||r.d.la==null)return null;const la=LAT0-o.y/KY,lo=LON0+o.x/KX,dO=hav(r.o.la,r.o.lo,la,lo),dD=hav(la,lo,r.d.la,r.d.lo),tot=hav(r.o.la,r.o.lo,r.d.la,r.d.lo);return{p:clamp(dO/Math.max(1,dO+dD),0,1),left:dD,tot}}
const apName=e=>e&&e.n?e.n.replace(/\s*\(.*\)\s*/,' ').replace(/ (International )?Airport$/i,'').trim():'';
function routeHTML(o){const dr=dir(o);if(rtBad(o)){const near=Math.hypot(o.x,o.y)<12000,gnd=o.gnd;const guess=gnd&&o.phase&&/taxi|hold|takeoff|push/.test(o.phase)?'Odlétá z Prahy':gnd?'Na zemi v Praze':near&&o.vr<-300?'Přilétá do Prahy':near&&o.vr>300?'Odlétá z Prahy':'';
    return`<div class="route unk"><div><b>${guess?'PRG':'???'}</b></div><div class="arr">→</div><div><b>???</b></div></div><p class="sub">${guess?esc(guess)+', ':''}cíl tohoto letu databáze letů nezná</p>`}
  const r=o.rt,pg=flightProg(o),A=e=>`<div><b>${esc(e.i||e.ic||'?')}</b><span>${esc(city(e))}</span><small>${esc(apName(e))}</small></div>`;
  const lbl=dr==='arr'?`Přílet z: ${city(r.o)}`:dr==='dep'?`Odlet do: ${city(r.d)}`:`Přelet ${city(r.o)} → ${city(r.d)}`;
  let extra='';if(pg){const km=Math.round(pg.tot/10)*10;extra=dr==='arr'&&!o.gnd?`přistane asi za ${eta(o)} min, celkem ${km.toLocaleString('cs')} km`:dr==='dep'&&!o.gnd?`zbývá ${Math.round(pg.left).toLocaleString('cs')} km z ${km.toLocaleString('cs')} km`:`vzdálenost ${km.toLocaleString('cs')} km`}
  return`<p class="lbl rl">${esc(lbl)}</p><div class="route">${A(r.o)}<div class="arr">→</div>${A(r.d)}</div>${pg?`<div class="prog"><i style="width:${(pg.p*100).toFixed(1)}%"></i><b style="left:${(pg.p*100).toFixed(1)}%">✈︎</b></div>`:''}${extra?`<p class="sub">${esc(extra)}</p>`:''}`}
let PV=null;function prevStart(o){prevStop();const cv_=$('acPrev');if(!cv_)return;const code=ACM[o.ty]?ACM[o.ty][0]:null;if(!code){cv_.style.display='none';return}const dpr=Math.min(2,devicePixelRatio||1);cv_.width=cv_.clientWidth*dpr;cv_.height=cv_.clientHeight*dpr;
  const p3=(o.f||'').slice(0,3),al=LALIAS[p3]||p3;let fr=o.pvFr??10;PV={o,t:0,raf:0};const step=(t)=>{if(!PV||PV.o!==o||!document.body.contains(cv_))return;PV.raf=requestAnimationFrame(step);if(t-PV.t<(RM.matches?1e9:110))return;PV.t=t;
    const a=sprAsset(code);if(!a||!SPM||!SPM[code])return;const me=SPM[code],lv=me.liv&&me.liv.includes(al)?sprLiv(code,al):null,hi=lv?sprHiL(code,al):sprHi(code);const sch0=lv?null:scheme(o),sch=sch0?Object.assign({id:p3},sch0):null;
    let F=me.F,cnv;if(hi){F*=2;cnv=sprFrame(lv?code+'-'+al:code,hi,'h'+fr,hi.hibase,hi.himask,(fr%6)*F,Math.floor(fr/6)*F,F,sch,0)}else{const A_=lv?{...a,base:lv.base}:a;cnv=sprFrame(lv?code+'-'+al:code,A_,'f'+fr,A_.base,a.mask,(fr%6)*F,Math.floor(fr/6)*F,F,sch,0)}
    const g=cv_.getContext('2d'),W0=cv_.width,H0=cv_.height,sz=Math.min(W0*.95,H0*1.6);g.clearRect(0,0,W0,H0);g.fillStyle='rgba(30,40,55,.12)';g.beginPath();g.ellipse(W0/2,H0*.66,sz*.36,sz*.07,0,0,7);g.fill();g.imageSmoothingQuality='high';g.drawImage(cnv,W0/2-sz/2,H0*.52-sz/2,sz,sz);fr=(fr+1)%me.N;o.pvFr=fr};PV.raf=requestAnimationFrame(step)}
function prevStop(){if(PV){cancelAnimationFrame(PV.raf);PV=null}}
function rtTxt(o){return rtBad(o)?'':city(o.rt.o)+' → '+city(o.rt.d)}
function dir(o){if(rtBad(o))return null;return o.rt.d.ic==='LKPR'?'arr':o.rt.o.ic==='LKPR'?'dep':null}
function otherCC(o){if(rtBad(o))return null;return o.rt.d.ic==='LKPR'?o.rt.o.cc:o.rt.d.cc}

/* ---------- počasí ---------- */
let W_=null,WX={vis:9999,fog:0,snow:0,rain:0,ts:0,cover:0,ovc:0,wd:0,ws:0};
async function metar(){try{const m=await(await fetch('/api/metar')).json();if(m&&m.rawOb){const old=W_?{...WX}:null;W_=m;qnh=m.altim||qnh;parseWx();if(old)wxMoments(old);stDirty=true;updHud();if(sheetView&&sheetView.v==='weather')renderSheet(true)}}catch(e){}setTimeout(metar,10*60000)}
function parseWx(){const m=W_,raw=m.rawOb;const fx=QS.get('wx');const v=/CAVOK/.test(raw)?9999:(raw.match(/\s(\d{4})(?:\s|NDV)/)||[])[1];const vis=v?+v:9999,wx=(m.wxString||'')+' '+raw.split(' ').slice(3).join(' ');
  const cl=m.clouds||[],cov={FEW:1,SCT:2,BKN:3,OVC:4,VV:4};const cover=Math.max(0,...cl.map(c=>cov[c.cover]||0));
  WX={vis,fog:/\b(FG|BR|HZ)\b/.test(wx)||vis<5000?1:0,snow:/(^|[\s+-])(SN|SG|SHSN|BLSN)/.test(wx)?1:0,rain:/(^|[\s+-])(RA|DZ|SHRA|TSRA)/.test(wx)?1:0,ts:/TS/.test(m.wxString||'')?1:0,cover,ovc:cover>=4,wd:+m.wdir||0,ws:+m.wspd||0,vrb:m.wdir==='VRB'};
  if(fx){if(fx==='snow')Object.assign(WX,{snow:1,fog:1,vis:1500,cover:3});if(fx==='rain')Object.assign(WX,{rain:1,cover:4,ovc:1});if(fx==='fog')Object.assign(WX,{fog:1,vis:600});if(fx==='ts')Object.assign(WX,{ts:1,rain:1,cover:4,ovc:1});if(fx==='clouds')Object.assign(WX,{cover:3})}}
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
const PHT={stand:'Stojí',push:'Pushback',taxi:'Pojíždí',hold:'Čeká',takeoff:'Rozjíždí se ke vzletu',landroll:'Brzdí po přistání',flare:'Dosedá',approach:'Na přiblížení',climb:'Stoupá po vzletu'};
function phase(o){if(o.veh)return'Vozidlo na ploše';if(o.phase&&PHT[o.phase]&&!o.hidden&&Math.hypot(o.x,o.y)<9000)return o.phase==='hold'&&o.onRw?'Čeká na dráze':PHT[o.phase];const d=Math.hypot(o.x,o.y);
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
function updHud(){const c=counts(),st=staleS();document.body.classList.toggle('offline',st>30&&!!feedOk);$('brandSub').textContent=st>30?(feedOk?`Bez spojení, data ${ago(st)}`:'Připojuji se k živým datům'):`${c.g} na zemi, ${c.a} ve vzduchu`;{const bt=document.querySelector('#brand b');if(bt){bt.dataset.d=ENGINE==='new'&&DELAY>0&&st<=30?`−${DELAY} s`:'';bt.title=bt.dataset.d?`Model ukazuje provoz se zpožděním ${DELAY} s`:''}}
  if(W_){$('wxT').textContent=tC(W_.temp);$('wxS').textContent=wxWord();$('wxI').innerHTML=wxIcon()}
  const lg=Object.keys(LOG).length;$('logN').textContent=lg;$('logN').style.display=lg?'block':'none'}

/* ---------- siluety ---------- */
function fusPath(w,nose=.5,tail=.5){const p=new Path2D();p.moveTo(0,-nose);p.bezierCurveTo(w*.6,-nose,w,-nose+.06,w,-nose+.14);p.lineTo(w,.27);p.bezierCurveTo(w,.4,w*.35,tail-.02,0,tail);p.bezierCurveTo(-w*.35,tail-.02,-w,.4,-w,.27);p.lineTo(-w,-nose+.14);p.bezierCurveTo(-w,-nose+.06,-w*.6,-nose,0,-nose);p.closePath();return p}
function wingPath(pts){const p=new Path2D();for(const sg of[1,-1]){p.moveTo(pts[0][0]*sg,pts[0][1]);for(const q of pts.slice(1))p.lineTo(q[0]*sg,q[1]);p.closePath()}return p}
const CMP={
 jet:{fw:.055,wing:[[.04,-.13],[.43,.1],[.44,.15],[.04,.08]],stab:[[.03,.35],[.17,.44],[.17,.48],[.03,.46]],eng:[[.17,-.07,.055,.13]],tip:[.43,.13]},
 wide:{fw:.07,wing:[[.05,-.16],[.49,.1],[.5,.15],[.05,.08]],stab:[[.04,.34],[.2,.44],[.2,.48],[.04,.46]],eng:[[.2,-.11,.075,.16]],tip:[.49,.13]},
 tprop:{fw:.05,wing:[[.04,-.19],[.5,-.17],[.5,-.09],[.04,-.08]],stab:[[.02,.42],[.15,.43],[.15,.48],[.02,.48]],eng:[[.17,-.27,.05,.18]],tip:[.5,-.13],props:[[.17,-.28],[-.17,-.28]]},
 biz:{fw:.05,wing:[[.04,-.04],[.34,.14],[.35,.19],[.04,.12]],stab:[[.02,.43],[.17,.47],[.17,.5],[.02,.5]],eng:[[.09,.16,.05,.15]],tip:[.34,.17],tt:1},
 ga:{fw:.06,nose:.5,tail:.46,wing:[[.05,-.29],[.5,-.28],[.5,-.18],[.05,-.17]],stab:[[.03,.37],[.18,.38],[.18,.44],[.03,.44]],eng:[],tip:[.5,-.23],props:[[0,-.51]],nofin:1}};
CMP.quad={...CMP.wide,eng:[[.19,-.12,.06,.14],[.34,-.02,.055,.12]]};
for(const k in CMP){const m=CMP[k];m.fus=fusPath(m.fw,m.nose,m.tail);m.wingP=wingPath(m.wing);m.stabP=wingPath(m.stab);const u=new Path2D();u.addPath(m.fus);u.addPath(m.wingP);u.addPath(m.stabP);m.all=u}
const lenOf=o=>(TSPEC[o.ty]&&TSPEC[o.ty][0])||LEN[o.ty]||CATL[o.c]||({ga:8,biz:18,tprop:26,heli:13,wide:60,quad:70})[o.k]||36;

// skutečné rozměry typů (výrobci, Skybrary): délka, rozpětí, výška, průměr trupu [m], šíp náběžné hrany [°], koncové plochy, motory
const TSPEC={A20N:[37.57,35.8,11.76,3.95,25,'shark','w2'],A320:[37.57,34.1,11.76,3.95,25,'fence','w2'],A319:[33.84,34.1,11.76,3.95,25,'fence','w2'],A19N:[33.84,35.8,11.76,3.95,25,'shark','w2'],A321:[44.51,34.1,11.76,3.95,25,'fence','w2'],A21N:[44.51,35.8,11.76,3.95,25,'shark','w2'],A318:[31.44,34.1,12.56,3.95,25,'fence','w2'],
 B38M:[39.52,35.9,12.3,3.76,25,'scim','w2'],B39M:[42.16,35.9,12.3,3.76,25,'scim','w2'],B37M:[35.56,35.9,12.3,3.76,25,'scim','w2'],B738:[39.47,35.79,12.5,3.76,25,'blend','w2'],B737:[33.63,35.79,12.5,3.76,25,'blend','w2'],B739:[42.11,35.79,12.5,3.76,25,'blend','w2'],B734:[36.4,28.9,11.1,3.76,25,'none','w2'],B733:[33.4,28.9,11.1,3.76,25,'none','w2'],B752:[47.3,38.05,13.6,3.76,25,'blend','w2'],
 BCS3:[38.7,35.1,11.5,3.5,22,'cant','w2'],BCS1:[35,35.1,11.5,3.5,22,'cant','w2'],E190:[36.24,28.72,10.57,3.01,23,'cant','w2'],E195:[38.65,28.72,10.55,3.01,23,'cant','w2'],E290:[36.25,33.72,10.96,3.01,23,'none','w2'],E295:[41.5,35.1,10.9,3.01,23,'none','w2'],E75L:[31.68,26,9.86,3.01,23,'cant','w2'],E170:[29.9,26,9.85,3.01,23,'cant','w2'],
 CRJ9:[36.2,24.85,7.5,2.69,26,'cant','r2t'],CRJ7:[32.5,23.24,7.57,2.69,26,'cant','r2t'],SU95:[29.94,27.8,10.28,3.46,25,'cant','w2'],
 AT76:[27.17,27.05,7.65,2.57,3,'none','p2h'],AT75:[27.17,27.05,7.65,2.57,3,'none','p2h'],AT72:[27.17,27.05,7.65,2.57,3,'none','p2h'],AT45:[22.67,24.57,7.59,2.57,3,'none','p2h'],AT46:[22.67,24.57,7.59,2.57,3,'none','p2h'],DH8D:[32.83,28.42,8.34,2.69,2,'none','p2h'],SF34:[19.73,21.44,6.94,2.31,3,'none','p2l'],
 B788:[56.72,60.12,16.92,5.91,32,'rake','w2'],B789:[62.81,60.12,16.97,5.91,32,'rake','w2'],B78X:[68.3,60.12,17.02,5.91,32,'rake','w2'],B763:[54.94,47.57,15.85,5.03,31.5,'none','w2'],B764:[61.37,51.92,16.88,5.03,31.5,'rake','w2'],B772:[63.73,60.93,18.5,6.2,31.6,'none','w2'],B77W:[73.86,64.8,18.5,6.2,31.6,'rake','w2'],B77L:[63.73,64.8,18.5,6.2,31.6,'rake','w2'],
 A332:[58.82,60.3,17.39,5.64,30,'fence','w2'],A333:[63.66,60.3,16.79,5.64,30,'fence','w2'],A339:[63.66,64,16.79,5.64,30,'shark','w2'],A359:[66.8,64.75,17.05,5.96,31.9,'curl','w2'],A35K:[73.79,64.75,17.08,5.96,31.9,'curl','w2'],A306:[54.08,44.84,16.53,5.64,28,'fence','w2'],A310:[46.66,43.9,15.8,5.64,28,'fence','w2'],
 A388:[72.72,79.75,24.09,7.14,33.5,'fence','w4'],B744:[70.66,64.44,19.41,6.5,37.5,'blend','w4'],B748:[76.3,68.4,19.4,6.5,37.5,'rake','w4'],A346:[75.36,63.45,17.22,5.64,30,'fence','w4'],A343:[63.69,60.3,16.85,5.64,30,'fence','w4'],
 BE40:[14.75,13.25,4.24,1.7,20,'none','r2t'],PC24:[16.85,17,5.4,1.8,10,'none','r2t'],C25A:[14.4,15.5,4.2,1.6,3,'none','r2'],C25B:[16.3,16.3,4.6,1.6,3,'none','r2'],C56X:[15.8,17.2,5.2,1.7,10,'none','r2'],C68A:[19.4,22,6.2,1.9,27,'cant','r2t'],CL35:[20.9,19.5,6.1,2.1,25,'cant','r2t'],CL60:[21,19.6,6.3,2.2,25,'cant','r2t'],GLF6:[30.4,30.4,7.9,2.5,33,'blend','r2t'],GLEX:[30.3,28.7,7.6,2.7,35,'blend','r2t'],GL7T:[33.8,31.7,8.2,2.7,35,'blend','r2t'],F2TH:[20.2,21.4,7.1,2.5,25,'cant','r2'],FA7X:[23.2,26.2,7.9,2.4,30,'cant','r3'],FA8X:[24.5,26.3,8,2.4,30,'cant','r3'],E55P:[15.6,16.2,5.1,1.8,15,'cant','r2t'],E50P:[12.8,12.3,4.4,1.6,8,'none','r2'],LJ45:[17.7,14.6,4.3,1.7,13,'cant','r2t'],H25B:[15.6,15.7,5.4,1.8,20,'none','r2'],
 PC12:[14.4,16.3,4.3,1.6,0,'cant','p1'],C208:[11.5,15.9,4.5,1.6,0,'none','p1h'],L410:[14.42,19.98,5.97,2,0,'none','p2h'],B350:[14.2,17.65,4.4,1.6,0,'none','p2t'],C172:[8.28,11,2.72,1.1,0,'none','p1h'],P28A:[7.3,10.7,2.2,1.1,0,'none','p1'],SR22:[7.9,11.7,2.7,1.2,0,'none','p1'],DA40:[8,11.9,2,1.1,0,'none','p1']};
const TDEF={jet:'A20N',wide:'B788',quad:'B744',tprop:'AT76',biz:'CL60',ga:'C172'};
const MODELS={};
function getModel(o){const key=TSPEC[o.ty]?o.ty:TDEF[o.k]||'A20N';if(MODELS[key])return MODELS[key];
  const [Lm,Bm,Hm,Dm,sw,wl,en]=TSPEC[key],r=Dm/2/Lm,sb=Bm/2/Lm,ta=Math.tan(sw*Math.PI/180),prop=en[0]==='p',rear=en[0]==='r',high=/h$/.test(en),tt=/t$/.test(en)||(prop&&en!=='p1'&&en!=='p2l')||rear&&en!=='r2'&&en!=='r3',ga=Lm<10.5;
  const cr=(prop?.09:rear?.16:.19)*Bm/Lm,ct=cr*(prop?.62:.3),yr=ga?-.22:prop?-.1:rear?-.06:Lm>50?-.14:-.12,yl=yr+ta*(sb-r);
  const wing=prop||sw<5?[[r,yr],[sb,yl],[sb,yl+ct],[r,yr+cr]]:[[r,yr],[sb,yl],[sb,yl+ct],[r+.34*(sb-r),yr+cr*.92],[r,yr+cr]];
  if(wl==='rake'){wing[1]=[sb,yl+ct*.55];wing.splice(1,0,[sb*.88,yr+ta*(sb*.88-r)])}
  const ss=(tt?.13:.165)*Bm/Lm*(prop?1.25:1),sr=tt?.48:.355,sc=prop?.075:.1,stab=[[r*.6,sr],[ss,sr+Math.tan((prop?8:32)*Math.PI/180)*ss],[ss,sr+Math.tan((prop?8:32)*Math.PI/180)*ss+sc*.45],[r*.5,sr+sc]];
  const De=prop?1.4/Lm:clamp(.058*Lm,1.5,3.9)/Lm*(rear?.75:1),le=De*(rear?2.6:2.3),eng=[],props=[];
  if(en==='w2')eng.push([Lm>50?.32*sb+r*.5:.34*sb+r*.4,0,De,le]);
  if(en==='w4')eng.push([.3*sb+r*.5,0,De*.85,le*.9],[.6*sb,0,De*.8,le*.85]);
  for(const e of eng)e[1]=yr+ta*(e[0]-r)-le*.38;
  if(rear)eng.push([r+De*.62,.17,De,le]);
  if(prop&&en!=='p1'&&en!=='p1h'){const f=en==='p2h'?.3:.26,ex=r+(sb-r)*f;eng.push([ex,yr-.06,De*.9,cr*1.35]);props.push([ex,yr-.075],[-ex,yr-.075])}
  if(en==='p1'||en==='p1h')props.push([0,-.505]);
  const fus=fusPath(r,.5,ga?.46:.5),wingP=wingPath(wing),stabP=wingPath(stab),all=new Path2D();all.addPath(fus);all.addPath(wingP);all.addPath(stabP);
  const G=Dm*.45,fh=Math.max(1.2,Hm-Dm-G-(tt?.4:0));
  return MODELS[key]={key,fw:r,D:Dm,fh,fus,wingP,stabP,all,eng,props,pr:(prop?(en.startsWith('p1')?1.9:3.9)/2:0)/Lm,tip:[sb,yl+ct*.5],tipLE:[sb,yl],ct,wl,tt,high,rear,ga,sb}}
const BODY={KLM:'#d8eef9',DHK:'#ffd200',BCS:'#ffd200',ETD:'#e8dcc4',QTR:'#dde0e2',UPS:'#5a3e2b'};

/* ---------- kreslení: letadla, vozidla, život na zemi ---------- */
const LBL=[];
// zvětšení letadel: vzdáleně kvůli čitelnosti, zblízka ve skutečném měřítku k budovám
const exag=s=>1+.6*clamp((.8-s)/.65,0,1);
// prostorové letadlo: vrstvy trupu, křídla ve výšce, motory, podvozek na zemi, svislá SOP
/* ---------- 4.0: sběratelské modely letadel (předrenderované sprity ze skutečných 3D modelů) ----------
   Zdroj geometrie: Flightradar24/fr24-3d-models (GPLv2, odvozeno z FlightGear FGMEMBERS). Sprity: public/ac, licence GPLv2, viz public/ac/LICENSE.md.
   Pořadí výběru: přesný typ, pak nejbližší typ stejné rodiny, jinak procedurální model podle skutečných rozměrů. Nikdy jiný typ kvůli livreji. */
const ACM={A319:['a319',1],A19N:['a319',0],A320:['a320',1],A20N:['a320',0],A321:['a321',1],A21N:['a321',0],B737:['b737',1],B738:['b738',1],B38M:['b738',0],B739:['b739',1],B39M:['b739',0],
  BCS1:['cs100',1],BCS3:['cs300',1],E170:['e170',1],E75L:['e170',0],E75S:['e170',0],E175:['e170',0],E190:['e190',1],E195:['e190',0],E290:['e190',0],E295:['e190',0],
  AT43:['atr42',1],AT45:['atr42',1],AT46:['atr42',1],DH8D:['q400',1],CRJ9:['crj900',1],CRJX:['crj900',0],CRJ7:['crj900',0],B788:['b788',1],B789:['b789',1],B78X:['b789',0],
  B762:['b763',0],B763:['b763',1],B764:['b763',0],B772:['b772',1],B77L:['b772',0],B773:['b773',1],B77W:['b773',0],A332:['a332',1],A333:['a333',1],A338:['a332',0],A339:['a333',0],A359:['a359',1],A35K:['a359',0],A388:['a380',1],
  C550:['citation',1],C551:['citation',1],P28A:['pa28',1],P28B:['pa28',1],P28R:['pa28',0]};
// stylizované livreje: barvy aerolinky na ocasu, motorech a břiše, bez log a nápisů (nejsou to skutečné livreje)
const LVS={RYR:{tail:[[0,'#073590']],eng:'#073590',belly:'#073590'},RUK:{tail:[[0,'#073590']],eng:'#073590',belly:'#073590'},
  WZZ:{tail:[[0,'#2a2a6c'],[.45,'#c6007e']],eng:'#c6007e'},WMT:{tail:[[0,'#2a2a6c'],[.45,'#c6007e']],eng:'#c6007e'},WUK:{tail:[[0,'#2a2a6c'],[.45,'#c6007e']],eng:'#c6007e'},
  AFR:{tail:[[0,'#ffffff'],[.1,'#002157'],[.24,'#ffffff'],[.32,'#e1001a'],[.46,'#ffffff']]},EZY:{tail:[[0,'#ff6600']],eng:'#ff6600'},EJU:{tail:[[0,'#ff6600']],eng:'#ff6600'},EZS:{tail:[[0,'#ff6600']],eng:'#ff6600'},
  AUA:{tail:[[0,'#e2001a'],[.42,'#ffffff'],[.6,'#e2001a']]},CSA:{tail:[[0,'#1d3f8f'],[.55,'#d6202f']]},UAE:{tail:[[0,'#2a7d2e'],[.25,'#ffffff'],[.5,'#1b1b1b'],[.75,'#d71921']]},
  BAW:{tail:[[0,'#0b2a5b'],[.35,'#d40e14'],[.55,'#ffffff'],[.7,'#0b2a5b']]},PGT:{tail:[[0,'#ffd200'],[.6,'#e5007d']],eng:'#ffd200'},QTR:{tail:[[0,'#5c0632']],belly:'#9aa1a8'},
  KLM:{tail:[[0,'#00a1de']],belly:'#00a1de'},DLH:{tail:[[0,'#0a1d3d']]},CLH:{tail:[[0,'#0a1d3d']]},TVS:{tail:[[0,'#0a5ca8'],[.62,'#7fc241']]}};
function scheme(o){const p=(o.f||'').slice(0,3);if(LVS[p])return LVS[p];const l=LIV[p];if(!l)return null;return{tail:l[1]&&l[1]!==l[0]?[[0,l[0]],[.66,l[1]]]:[[0,l[0]]]}}
let SPM=null;fetch('/ac/meta.json').then(r=>r.json()).then(j=>{SPM=j}).catch(()=>{});
const SPL={};function sprAsset(code){let a=SPL[code];if(a)return a.ok?a:null;a=SPL[code]={ok:false,n:0};
  for(const [k,ext] of[['base','webp'],['mask','webp'],['top','webp'],['topMask','webp']]){const im=new Image();im.decoding='async';im.onload=()=>{if(++a.n===4)a.ok=true};im.onerror=()=>{a.err=1};im.src=`/ac/${code}.${k}.${ext}`;a[k]=im}return null}
// skutečné livreje (FlightGear, GPL v2): jen tam, kde sedí rozložení textury na model a livrej je aktuální; jinak stylizované barvy
const LALIAS={RUK:'RYR',KLC:'KLM',WMT:'WZZ',WUK:'WZZ',EJU:'EZY',EZS:'EZY'};
const SPLV={};function sprLiv(code,al){const key=code+'-'+al;let a=SPLV[key];if(a)return a.ok?a:null;a=SPLV[key]={ok:false,n:0};for(const k of['base','top']){const im=new Image();im.decoding='async';im.onload=()=>{if(++a.n===2)a.ok=true};im.src=`/ac/${key}.${k}.webp`;a[k]=im}return null}
const SPH={};function sprHi(code){let a=SPH[code];if(a)return a.ok?a:null;a=SPH[code]={ok:false,n:0};for(const k of['hibase','himask']){const im=new Image();im.decoding='async';im.onload=()=>{if(++a.n===2)a.ok=true};im.src=`/ac/${code}.${k}.${'webp'}`;a[k]=im}return null}
const SPHL={};function sprHiL(code,al){const key=code+'-'+al;let a=SPHL[key];if(a)return a.ok?a:null;a=SPHL[key]={ok:false};const im=new Image();im.decoding='async';im.onload=()=>{a.ok=true};im.src=`/ac/${key}.hibase.webp`;a.hibase=im;return null}
const SPC=new Map();const hexRGB=h=>hex(h);
function sprFrame(code,a,key,img,mk,sx,sy,F,sch,nb){const ck=code+'|'+key+'|'+(sch?sch.id:'-')+'|'+nb;let cv=SPC.get(ck);if(cv){SPC.delete(ck);SPC.set(ck,cv);return cv}
  cv=document.createElement('canvas');cv.width=cv.height=F;const g=cv.getContext('2d',{willReadFrequently:true});g.drawImage(img,sx,sy,F,F,0,0,F,F);
  if(sch||nb){const d=g.getImageData(0,0,F,F),p=d.data;let m=null;if(sch){const t=document.createElement('canvas');t.width=t.height=F;const tg=t.getContext('2d',{willReadFrequently:true});tg.drawImage(mk,sx,sy,F,F,0,0,F,F);m=tg.getImageData(0,0,F,F).data}
    const tb=sch?sch.tail.map(b=>[b[0],hexRGB(b[1])]):null,eg=sch&&sch.eng?hexRGB(sch.eng):null,bl=sch&&sch.belly?hexRGB(sch.belly):null,nk=[1,.8,.66,.56][nb],nt=[[1,1,1],[.92,.95,1.05],[.85,.9,1.1],[.8,.86,1.12]][nb];
    for(let i=0;i<p.length;i+=4){if(!p[i+3])continue;let col=null;if(m){const tr=m[i],eg_=m[i+1],be=m[i+2];if(tr>4){const tt=tr/255;col=tb[0][1];for(const b of tb)if(tt>=b[0])col=b[1]}else if(eg_>128&&eg)col=eg;else if(be>128&&bl)col=bl}
      let r=p[i],gg=p[i+1],b=p[i+2];if(col){const l=Math.min(1.08,(r*.3+gg*.59+b*.11)/228);r=col[0]*l;gg=col[1]*l;b=col[2]*l}
      p[i]=Math.min(255,r*nk*nt[0]);p[i+1]=Math.min(255,gg*nk*nt[1]);p[i+2]=Math.min(255,b*nk*nt[2])}
    g.putImageData(d,0,0)}
  SPC.set(ck,cv);if(SPC.size>72)SPC.delete(SPC.keys().next().value);return cv}
const SIL={};function silOf(code,top){let c=SIL[code];if(c)return c;c=document.createElement('canvas');c.width=top.width;c.height=top.height;const g=c.getContext('2d');g.drawImage(top,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#0e141a';g.fillRect(0,0,c.width,c.height);return SIL[code]=c}
function drawAcSprite(c,o,t,s,L,L0,X,Y,lift,hd,x0,y0){const mp=ACM[o.ty];if(!mp||!SPM||!SPM[mp[0]]||new URLSearchParams(location.search).get('spr')==='0')return false;const code=mp[0],a=sprAsset(code);if(!a)return false;
  const me=SPM[code],top=view.tilt<.5,nb=night<.25?0:night<.5?1:night<.8?2:3,p3=(o.f||'').slice(0,3),al=LALIAS[p3]||p3,lv=me.liv&&me.liv.includes(al)?sprLiv(code,al):null,ac=lv?code+'-'+al:code,A_=lv?{...a,base:lv.base,top:lv.top}:a;o.livReal=!!lv;
  const sch0=lv?null:scheme(o),sch=sch0?Object.assign({id:p3},sch0):null;
  const p=proj(X,Y),e=L/L0,wk=(L/me.L)/me.tppm;let cv,F,k;
  // stín: skutečná silueta modelu promítnutá na zem, měkce a krátce (světlo modelového stolu), ve výšce se odpojí
  {const gnd=(o.rgnd??o.gnd),so=night>.6?[0,0]:shadowOff(),hh=gnd?1.4:Math.min(lift,80)*.55,sa=(night>.6?.18:.26*grade().sh+.06)*Math.max(.25,1-lift/260),sil=silOf(code,a.top);
    c.save();c.globalAlpha*=sa;c.translate(x0+so[0]*hh,y0+so[1]*hh);c.rotate(hd);c.scale(wk,wk);c.drawImage(sil,-me.TF/2,-me.TF/2);if(gnd){c.globalAlpha*=.7;c.scale(1.04,1.04);c.drawImage(sil,-me.TF/2,-me.TF/2)}c.restore()}
  if(top){F=me.TF;cv=sprFrame(ac,A_,'top',A_.top,a.topMask,0,0,F,sch,nb);c.save();c.translate(X,Y);c.rotate(hd);c.scale(wk,wk);c.imageSmoothingQuality='high';c.drawImage(cv,-F/2,-F/2);c.restore()}
  else{F=me.F;const dx=-VD[0],dy=-VD[1],nx=Math.sin(hd),ny=-Math.cos(hd);let rel=Math.atan2(dx*ny-dy*nx,dx*nx+dy*ny);const fr=((Math.round(rel/(2*Math.PI)*me.N)%me.N)+me.N)%me.N;
    k=e*s/me.ppm*(L0/me.L);const hi=F*k>230?(lv?sprHiL(code,al):sprHi(code)):null;if(hi){F=F*2;k/=2;cv=sprFrame(ac,hi,'h'+fr,hi.hibase,hi.himask,(fr%6)*F,Math.floor(fr/6)*F,F,sch,nb)}else cv=sprFrame(ac,A_,'f'+fr,A_.base,a.mask,(fr%6)*F,Math.floor(fr/6)*F,F,sch,nb)}
  if(!top){c.save();c.setTransform(DPR*k,0,0,DPR*k,p[0]*DPR,p[1]*DPR);c.imageSmoothingQuality='high';c.drawImage(cv,-F/2,-F/2);c.restore()}
  // světla: poziční na koncích křídel, maják na hřbetě (v noci výraznější)
  const sp=me.SP/2*e*(L0/me.L),rx=Math.cos(hd),ry=Math.sin(hd),wh=(me.fC*.55)*e,r_=Math.max(1.3,2.4*s*e*.12)/s;
  const pt=(x,y,h)=>[x+LV[0]*h,y+LV[1]*h];const lp=pt(X-rx*sp,Y-ry*sp,wh),rp=pt(X+rx*sp,Y+ry*sp,wh);
  c.fillStyle='#ff2a2a';c.beginPath();c.arc(lp[0],lp[1],r_,0,7);c.fill();c.fillStyle='#1dff6a';c.beginPath();c.arc(rp[0],rp[1],r_,0,7);c.fill();
  const ph=(t+o.seed%997)%1200;if((!(o.rgnd??o.gnd)||o.gs>1)&&(ph<80||(ph>600&&ph<680))){const bp=pt(X,Y,(me.fC+3.2*me.HH/12)*e);c.fillStyle='#ff3030';c.beginPath();c.arc(bp[0],bp[1],r_*1.6,0,7);c.fill()}
  return true}
function drawAc(c,o,t,s){
  const L0=lenOf(o),k=o.k||'jet',len=Math.max(L0*exag(s),(k==='heli'?16:k==='ga'?15:22)/s),hop=o.pop&&(o.rgnd??o.gnd)&&!RM.matches&&t-o.pop<650?Math.sin((t-o.pop)/650*Math.PI)*len*.1:0,lift=LIFT(o.dagl)+hop,sc=1+.25*Math.log1p(o.dagl/400),L=len*sc,Lpx=L*s;
  if(k==='heli'||Lpx<(ACM[o.ty]?18:28))return drawAcFlat(c,o,t,s);
  const m=getModel(o),x=o.dx,y=o.dy,X=x+LU[0]*lift,Y=y+LU[1]*lift,hd=o.dhd*Math.PI/180,Lv=LIV[(o.f||'').slice(0,3)]||['#9aa3ad','#9aa3ad'],px=1/Lpx;
  if(o===sel){const rr=L*.72*(1+.07*Math.sin(t/220));c.strokeStyle='rgba(255,210,31,.95)';c.lineWidth=2.5/s;c.beginPath();c.ellipse(X,Y,rr,rr,0,0,7);c.stroke();c.strokeStyle='rgba(255,210,31,.3)';c.lineWidth=7/s;c.stroke()}
  const D=m.D,G=(o.rgnd??o.gnd)?D*.45:0,ch=Math.cos(hd),shd=Math.sin(hd),v=[(ch*LV[0]+shd*LV[1])/L0,(-shd*LV[0]+ch*LV[1])/L0],vd=[ch*VD[0]+shd*VD[1],-shd*VD[0]+ch*VD[1]];
  if(drawAcSprite(c,o,t,s,L,L0,X,Y,lift,hd,x,y,len)){LBL.push([o,X+LV[0]*(G+D*2)*L/L0,Y+LV[1]*(G+D*2)*L/L0,len]);return}
  // stín na zemi podle slunce
  {const so=night>.6?[0,0]:shadowOff(),hh=(o.rgnd??o.gnd)?G+D*.5:Math.min(lift,60)*.5,sa=night>.6?.16:.3*Math.max(.2,1-lift/320);c.save();c.translate(x+so[0]*hh,y+so[1]*hh);c.rotate(hd);c.scale(len,len);c.fillStyle=`rgba(18,24,30,${sa})`;c.fill(m.all);c.restore()}
  if((o.rgnd??o.gnd)){c.save();c.translate(x,y);c.rotate(hd);c.fillStyle=`rgba(14,20,26,${night>.6?.3:.26})`;c.beginPath();c.ellipse(0,0,len*m.fw*1.6,len*.46,0,0,7);c.fill();c.restore()}
  c.save();c.translate(X,Y);c.rotate(hd);c.scale(L,L);
  const at=(h,f)=>{c.save();c.translate(v[0]*h,v[1]*h);f();c.restore()};
  const body=BODY[(o.f||'').slice(0,3)]||(night>.6?'#cdd5de':'#f7f8f6'),shade=mixH(body,night>.6?'#1b2430':'#55606d',.5),wingC=night>.6?'#9aa4af':'#d9dee4',wingD=mixH(wingC,'#3d4652',.45),edge='rgba(0,0,0,.28)';
  const lw=Math.max(px,.004);
  if((o.rgnd??o.gnd)){c.strokeStyle='#2a2f36';c.lineWidth=Math.max(.012,1.2*px);c.beginPath();for(const p of[[0,-.36],[m.fw*1.4,.03],[-m.fw*1.4,.03]]){c.moveTo(p[0],p[1]);c.lineTo(p[0]+v[0]*G,p[1]+v[1]*G)}c.stroke();
    c.fillStyle='#1c2026';for(const p of[[0,-.36],[m.fw*1.4,.03],[-m.fw*1.4,.03]]){c.beginPath();c.ellipse(p[0],p[1],.012,.022,0,0,7);c.fill()}}
  const high=m.high,wH=high?G+D*.92:G+D*.22,eH=m.rear?G+D*.55:high?G+D*.78:G+D*.02;
  const eng=()=>{for(const e of m.eng)for(const sg of[1,-1]){c.beginPath();c.ellipse(e[0]*sg,e[1]+e[3]/2,e[2]/2,e[3]/2,0,0,7);c.fill()}};
  if(!high&&!m.rear){at(eH,()=>{c.fillStyle=shade;eng()});at(eH+D*.28,()=>{c.fillStyle=Lv[1]==='#9aa3ad'?'#b4bcc5':mixH(Lv[1],'#aab3bc',.3);eng();c.fillStyle='#e9edf1';for(const e of m.eng)for(const sg of[1,-1]){c.beginPath();c.ellipse(e[0]*sg,e[1]+e[3]*.1,e[2]*.5,e[3]*.11,0,0,7);c.fill()}c.fillStyle='#262c33';for(const e of m.eng)for(const sg of[1,-1]){c.beginPath();c.ellipse(e[0]*sg,e[1]+e[3]*.1,e[2]*.36,e[3]*.08,0,0,7);c.fill()}})}
  if(!high){at(wH,()=>{c.fillStyle=wingD;c.fill(m.wingP)});at(wH+D*.07,()=>{c.fillStyle=wingC;c.fill(m.wingP);c.strokeStyle=edge;c.lineWidth=lw;c.stroke(m.wingP)})}
  const n=Lpx>140?14:Lpx>70?9:5;for(let i=0;i<=n;i++){const f=i/n;at(G+D*f,()=>{c.fillStyle=mixH(shade,body,Math.pow(f,.7));c.fill(m.fus)})}
  at(G+D,()=>{c.strokeStyle=edge;c.lineWidth=lw;c.stroke(m.fus);c.save();c.clip(m.fus);c.fillStyle=Lv[0];c.fillRect(-.1,.3,.2,.25);c.restore();
    if(Lpx>40){c.fillStyle=night>.6?'rgba(255,255,255,.07)':'rgba(255,255,255,.4)';c.beginPath();c.ellipse(-m.fw*.28,-.02,m.fw*.2,.4,0,0,7);c.fill()}
    c.fillStyle='rgba(20,34,48,.9)';c.beginPath();c.moveTo(-m.fw*.66,-.43);c.quadraticCurveTo(0,-.475,m.fw*.66,-.43);c.lineTo(m.fw*.52,-.405);c.quadraticCurveTo(0,-.44,-m.fw*.52,-.405);c.closePath();c.fill()});
  if(Lpx>70){const sd=vd[0]>0?1:-1;at(G+D*.62,()=>{c.strokeStyle=night>.5?'rgba(255,225,160,.6)':'rgba(40,55,70,.55)';c.lineWidth=Math.max(.005,.8*px);for(const dy of[-.33,.22]){c.strokeRect(sd*m.fw*.93-.006,dy,.012,.035)}})}
  if(Lpx>55){const sd=vd[0]>0?1:-1;at(G+D*.6,()=>{c.strokeStyle=night>.5?'rgba(255,225,160,.85)':'rgba(30,45,60,.55)';c.lineWidth=Math.max(.006,.9*px);c.setLineDash([.012,.01]);c.beginPath();c.moveTo(sd*m.fw*.96,-.36);c.lineTo(sd*m.fw*.96,.26);c.stroke();c.setLineDash([])})}
  if(high){at(eH,()=>{c.fillStyle=shade;eng()});at(wH,()=>{c.fillStyle=wingD;c.fill(m.wingP)});at(wH+D*.07,()=>{c.fillStyle=wingC;c.fill(m.wingP);c.strokeStyle=edge;c.lineWidth=lw;c.stroke(m.wingP);c.fillStyle=Lv[1]==='#9aa3ad'?'#b4bcc5':Lv[1];eng()})}
  if(m.rear)at(eH,()=>{c.fillStyle=Lv[1]==='#9aa3ad'?'#aab2bb':mixH(Lv[1],'#aab2bb',.3);eng()});
  // koncové plochy křídel: sharklety, split scimitar, zalomené konce, A350
  if(m.wl!=='none'&&m.wl!=='rake'&&Lpx>45){const hw=m.wl==='shark'?2.4:m.wl==='scim'?2.0:m.wl==='blend'?2.4:m.wl==='curl'?2.6:m.wl==='cant'?1.5:.9,ca=m.wl==='cant'||m.wl==='curl'?.25*hw/L0:0;
    for(const sg of[1,-1]){const p=(dx,dy,h)=>[sg*(m.tipLE[0]+dx)+v[0]*(wH+h),m.tipLE[1]+dy+v[1]*(wH+h)];const a=p(0,m.ct*.1,0),b=p(0,m.ct*.95,0),c2=p(ca,m.ct*1.05,hw),d=p(ca,m.ct*.55,hw);
      c.fillStyle=m.wl==='fence'?wingC:Lv[0]==='#9aa3ad'?wingC:Lv[0];c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(c2[0],c2[1]);c.lineTo(d[0],d[1]);c.closePath();c.fill();c.strokeStyle=edge;c.lineWidth=lw;c.stroke()}}
  if(m.props){const a=t/30;at(wH+D*.1,()=>{c.strokeStyle='rgba(30,30,30,.5)';c.lineWidth=Math.max(.012,px);for(const q of m.props){c.beginPath();const pr=m.pr||.08;c.moveTo(q[0]-Math.cos(a)*pr,q[1]-Math.sin(a)*.01);c.lineTo(q[0]+Math.cos(a)*pr,q[1]+Math.sin(a)*.01);c.stroke()}})}
  const tt=!!m.tt,hb=G+D*.85,fh=m.fh;
  if(!tt)at(G+D*.62,()=>{c.fillStyle=wingC;c.fill(m.stabP);c.strokeStyle=edge;c.lineWidth=lw;c.stroke(m.stabP)});
  if(!m.nofin){const P=(yy,h)=>[v[0]*h,yy+v[1]*h];const p=[P(.3,hb),P(.495,hb),P(.5,hb+fh),P(.43,hb+fh)];c.fillStyle=Lv[0];c.beginPath();c.moveTo(p[0][0],p[0][1]);for(const q of p.slice(1))c.lineTo(q[0],q[1]);c.closePath();c.fill();c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=lw;c.stroke();
    if(Lv[1]!==Lv[0]){const q=P(.45,hb+fh*.55);c.fillStyle=Lv[1];c.beginPath();c.arc(q[0],q[1],D/L0*.6,0,7);c.fill()}}
  else at(G+D*.62,()=>{c.fillStyle=wingC;c.fill(m.stabP)});
  if(tt)at(hb+fh,()=>{c.save();c.translate(0,0);c.fillStyle=wingC;c.fill(m.stabP);c.strokeStyle=edge;c.lineWidth=lw;c.stroke(m.stabP);c.restore()});
  // světla: poziční na koncích křídel, maják nahoře a dole, záblesky
  const tp=m.tip,r_=Math.max(.014,1.3*px),ph=(t+o.seed%997)%1200,beacon=ph<80||(ph>600&&ph<680),q_=(t+o.seed%613)%1100,str=(!(o.rgnd??o.gnd)||o.gs>35)&&(q_<50||(q_>120&&q_<160));
  at(wH+D*.08,()=>{c.fillStyle='#ff2a2a';c.beginPath();c.arc(-tp[0],tp[1],r_,0,7);c.fill();c.fillStyle='#1dff6a';c.beginPath();c.arc(tp[0],tp[1],r_,0,7);c.fill();if(str){c.fillStyle='#fff';for(const q of[-tp[0],tp[0]]){c.beginPath();c.arc(q,tp[1],r_*2.4,0,7);c.fill()}}});
  if(beacon&&(!(o.rgnd??o.gnd)||o.gs>1)){at(G+D*1.02,()=>{c.fillStyle='#ff3030';c.beginPath();c.arc(0,.02,r_*1.7,0,7);c.fill()})}
  c.restore();
  if(night>.4&&!(o.rgnd??o.gnd)&&o.dagl<800&&o.vr<-100){c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(x,y,0,x,y,len*1.4);g.addColorStop(0,`rgba(255,240,200,${.22*night})`);g.addColorStop(1,'rgba(255,240,200,0)');c.fillStyle=g;c.fillRect(x-len*1.4,y-len*1.4,len*2.8,len*2.8);c.restore()}
  if(night>.4&&(o.rgnd??o.gnd)&&o.gs>3){c.save();c.globalCompositeOperation='lighter';const fx=x+shd*len*.9,fy=y-ch*len*.9,g=c.createRadialGradient(fx,fy,0,fx,fy,len*.7);g.addColorStop(0,`rgba(255,245,210,${.28*night})`);g.addColorStop(1,'rgba(255,245,210,0)');c.fillStyle=g;c.fillRect(fx-len*.7,fy-len*.7,len*1.4,len*1.4);c.restore()}
  LBL.push([o,X+LV[0]*(G+D)*L/L0,Y+LV[1]*(G+D)*L/L0,len])
}
function drawAcFlat(c,o,t,s){
  const L0=lenOf(o),k=o.k||'jet',len=Math.max(L0*exag(s),(k==='heli'?16:k==='ga'?15:22)/s),lift=LIFT(o.dagl),sc=1+.25*Math.log1p(o.dagl/400);
  const x=o.dx,y=o.dy,X=x+LU[0]*lift,Y=y+LU[1]*lift,hd=o.dhd*Math.PI/180,Lv=LIV[(o.f||'').slice(0,3)]||['#9aa3ad','#9aa3ad'],L=len*sc,m=k==='heli'?CMP.jet:getModel(o),det=L*s>30,px=1/(L*s);
  if(o===sel){const rr=L*.72*(1+.07*Math.sin(t/220));c.strokeStyle='rgba(255,210,31,.95)';c.lineWidth=2.5/s;c.beginPath();c.arc(X,Y,rr,0,7);c.stroke();c.strokeStyle='rgba(255,210,31,.3)';c.lineWidth=7/s;c.stroke()}
  // stín na zemi: čím výš, tím slabší a dál
  const sa=night>.6?.12:.28*Math.max(.18,1-lift/320);c.save();c.translate(x+lift*.22,y+lift*.1);c.rotate(hd);c.scale(len,len);c.fillStyle=`rgba(20,25,20,${sa})`;
  if(k==='heli'){c.beginPath();c.ellipse(0,0,.15,.32,0,0,7);c.fill()}else c.fill(m.all);c.restore();
  c.save();c.translate(X,Y);c.rotate(hd);c.scale(L,L);
  if(k==='heli'){c.fillStyle=Lv[0]==='#9aa3ad'?'#d63a2f':Lv[0];c.beginPath();c.ellipse(0,0,.14,.3,0,0,7);c.fill();c.fillStyle='rgba(30,50,70,.7)';c.beginPath();c.ellipse(0,-.16,.09,.1,0,0,7);c.fill();c.fillRect(-.02,.2,.04,.3);c.strokeStyle='rgba(30,30,30,.6)';c.lineWidth=.035;const a=t/45;c.beginPath();for(const q of[0,Math.PI/2]){c.moveTo(Math.cos(a+q)*.55,Math.sin(a+q)*.55);c.lineTo(-Math.cos(a+q)*.55,-Math.sin(a+q)*.55)}c.stroke();c.restore();LBL.push([o,X,Y,len]);return}
  const body=BODY[(o.f||'').slice(0,3)]||(night>.6?'#cfd4da':'#fbfbf9'),wingC=night>.6?'#9ea5ad':'#dde2e7',edge='rgba(0,0,0,.32)';
  if(!det){c.fillStyle=body;c.fill(m.all);c.strokeStyle=edge;c.lineWidth=px;c.stroke(m.all)}
  else{c.fillStyle=wingC;c.fill(m.wingP);c.fill(m.stabP);c.strokeStyle=edge;c.lineWidth=px;c.stroke(m.wingP);c.stroke(m.stabP)}
  // motory
  for(const e of m.eng)for(const sg of[1,-1]){const ex=e[0]*sg;c.fillStyle=det?Lv[1]==='#9aa3ad'?'#a3abb4':mixH(Lv[1],'#9aa3ad',.35):'#8b939c';c.beginPath();c.ellipse(ex,e[1]+e[3]/2,e[2]/2,e[3]/2,0,0,7);c.fill();if(det){c.fillStyle='#2b3138';c.beginPath();c.ellipse(ex,e[1]+e[3]*.12,e[2]*.34,e[3]*.1,0,0,7);c.fill()}}
  if(det){c.fillStyle=body;c.fill(m.fus);c.strokeStyle=edge;c.stroke(m.fus);
    c.save();c.clip(m.fus);c.fillStyle=Lv[0];c.fillRect(-.1,.3,.2,.25);c.restore();
    c.fillStyle='rgba(25,40,55,.85)';c.beginPath();c.moveTo(-m.fw*.62,-.43);c.quadraticCurveTo(0,-.47,m.fw*.62,-.43);c.lineTo(m.fw*.5,-.41);c.quadraticCurveTo(0,-.44,-m.fw*.5,-.41);c.closePath();c.fill()}
  if(m.props){c.strokeStyle='rgba(40,40,40,.55)';c.lineWidth=Math.max(.015,px);const a=t/30;for(const q of m.props){c.beginPath();c.moveTo(q[0]-Math.cos(a)*.11,q[1]-Math.sin(a)*.02);c.lineTo(q[0]+Math.cos(a)*.11,q[1]+Math.sin(a)*.02);c.stroke()}}
  if(!m.nofin&&!m.tt){c.fillStyle=Lv[0];c.fillRect(-.018,.3,.036,.2)}
  // světla: poziční stále, maják červeně, záblesky bíle (dvojitě)
  const tp=m.tip,r_=Math.max(.016,1.3*px),ph=(t+o.seed%997)%1200,beacon=ph<80||(ph>600&&ph<680),str=!(o.rgnd??o.gnd)||o.gs>35?((t+o.seed%613)%1100<50||((t+o.seed%613)%1100>120&&(t+o.seed%613)%1100<160)):false;
  c.fillStyle='#ff2a2a';c.beginPath();c.arc(-tp[0],tp[1],r_,0,7);c.fill();c.fillStyle='#1dff6a';c.beginPath();c.arc(tp[0],tp[1],r_,0,7);c.fill();
  if(beacon&&(!(o.rgnd??o.gnd)||o.gs>1)){c.fillStyle='#ff3030';c.beginPath();c.arc(0,.02,r_*1.7,0,7);c.fill()}
  if(str){c.fillStyle='#fff';for(const q of[-tp[0],tp[0]]){c.beginPath();c.arc(q,tp[1],r_*2.4,0,7);c.fill()}c.beginPath();c.arc(0,.5,r_*1.6,0,7);c.fill()}
  c.restore();
  if(!m.nofin){c.save();c.translate(X,Y);const f=m.tt?.44:.4,tx=-Math.sin(hd)*f*L,ty=Math.cos(hd)*f*L,hh=(m.tt?.13:.16)*L;c.fillStyle=Lv[0];c.beginPath();c.moveTo(tx,ty);c.lineTo(tx+Math.sin(hd)*.12*L,ty-Math.cos(hd)*.12*L);c.lineTo(tx+Math.sin(hd)*.05*L+LU[0]*hh,ty-Math.cos(hd)*.05*L+LU[1]*hh);c.lineTo(tx-Math.sin(hd)*.01*L+LU[0]*hh*.92,ty+Math.cos(hd)*.01*L+LU[1]*hh*.92);c.closePath();c.fill();
    if(det&&Lv[1]!==Lv[0]){c.fillStyle=Lv[1];c.beginPath();c.arc(tx+Math.sin(hd)*.05*L+LU[0]*hh*.55,ty-Math.cos(hd)*.05*L+LU[1]*hh*.55,hh*.16,0,7);c.fill()}
    if(m.tt){c.fillStyle=Lv[0];c.beginPath();c.arc(tx+Math.sin(hd)*.04*L+LU[0]*hh,ty-Math.cos(hd)*.04*L+LU[1]*hh,.06*L,0,7);c.fill()}c.restore()}
  if(night>.4&&!(o.rgnd??o.gnd)&&o.dagl<800&&o.vr<-100){c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(x,y,0,x,y,len*1.4);g.addColorStop(0,`rgba(255,240,200,${.25*night})`);g.addColorStop(1,'rgba(255,240,200,0)');c.fillStyle=g;c.fillRect(x-len*1.4,y-len*1.4,len*2.8,len*2.8);c.restore()}
  if(night>.4&&(o.rgnd??o.gnd)&&o.gs>3){c.save();c.globalCompositeOperation='lighter';const fx=x+Math.sin(hd)*len*.9,fy=y-Math.cos(hd)*len*.9,g=c.createRadialGradient(fx,fy,0,fx,fy,len*.7);g.addColorStop(0,`rgba(255,245,210,${.3*night})`);g.addColorStop(1,'rgba(255,245,210,0)');c.fillStyle=g;c.fillRect(fx-len*.7,fy-len*.7,len*1.4,len*1.4);c.restore()}
  LBL.push([o,X,Y,len])
}
// popisky bez kolizí: nejdřív vybrané a letadla v pohybu
function flushLabels(c0,s){const c=lbx;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,LB.width,LB.height);const W=innerWidth,H=innerHeight;if(window.__noLbl){LBL.length=0;return}const pr=o=>o===sel||o===tvT?0:!o.gnd&&o.dagl<1500?1:o.gnd&&o.gs>3?2:3;
  const obst=LBL.map(([o,x,y,len,h3])=>{const p=fwdP(...proj(x,y,view,h3||0)),r=Math.max(9,len*s*.52);return[p[0]-r,p[1]-r,2*r,2*r]}),placed=[];
  const hit=(rc,arr)=>arr.some(q=>rc[0]<q[0]+q[2]&&rc[0]+rc[2]>q[0]&&rc[1]<q[1]+q[3]&&rc[1]+rc[3]>q[1]);
  const mode=tv?'tv':s<.22?'far':s<.7?'mid':'near';let farN=0;
  LBL.sort((a,b)=>pr(a[0])-pr(b[0]));c.save();c.setTransform(DPR,0,0,DPR,0,0);
  for(const [o,x,y,len,h3] of LBL){const hi=o===sel||o===tvT;
    if(mode==='tv'&&!hi)continue;if(mode==='far'&&!hi){const ev=!o.gnd&&o.dagl<700&&Math.hypot(o.x,o.y)<9000||o.gnd&&o.gs>38;if(!ev||farN>=2)continue;farN++}
    const lab=o.f||o.r||'';if(!lab)continue;const two=(mode==='near'||hi&&s>.45)&&!o.veh,sub=two?(rtTxt(o)||tyName(o)):'';
    c.font="700 11px 'Overpass Mono', monospace";const w1=c.measureText(lab).width;c.font="600 11px 'Katagami Round', sans-serif";const w2=sub?c.measureText(sub).width:0;
    const [sx0,sy0]=fwdP(...proj(x,y,view,h3||0)),r_=Math.max(9,len*s*.52)+3,w=Math.max(w1,w2)+(two?10:6),h=two?30:14;
    const cands=[[sx0+r_*.75,sy0-r_-h],[sx0-r_*.75-w,sy0-r_-h],[sx0-w/2,sy0-r_-h-2],[sx0+r_,sy0-h/2],[sx0-r_-w,sy0-h/2],[sx0-w/2,sy0+r_+2]];
    const order=o.lp!=null?[o.lp,...cands.keys()].filter((v,i,a)=>a.indexOf(v)===i):[...cands.keys()];let ok=null,oi=null;
    for(const i of order){const [px,py]=cands[i],rc=[px,py,w,h];if(px<4||px+w>W-4||py<4||py+h>H-4)continue;if(!hit(rc,placed)&&!hit(rc,obst)){ok=rc;oi=i;break}}
    if(!ok&&hi){ok=[sx0-w/2,sy0-r_-h-2,w,h];oi=2}if(!ok)continue;o.lp=oi;placed.push(ok);
    if((hi||s>.5)&&Math.hypot(ok[0]+ok[2]/2-sx0,ok[1]+h/2-sy0)>r_+24){c.strokeStyle='rgba(18,18,18,.35)';c.lineWidth=1;c.beginPath();c.moveTo(ok[0]+ok[2]/2,ok[1]+(ok[1]<sy0?h:0));c.lineTo(sx0,sy0);c.stroke()}
    const b=badge(o),bar=b.k==='b-arr'?'#2b7bd8':b.k==='b-dep'?'#e8731a':null;
    c.fillStyle=hi?'#ffd21f':'rgba(18,18,18,.84)';if(c.roundRect){c.beginPath();c.roundRect(ok[0],ok[1],ok[2],ok[3],3);c.fill()}else c.fillRect(ok[0],ok[1],ok[2],ok[3]);
    if(bar){c.fillStyle=bar;c.fillRect(ok[0],ok[1]+2,2.5,ok[3]-4)}c.fillStyle=hi?'#121212':'#ffd21f';c.font="700 11px 'Overpass Mono', monospace";c.fillText(lab,ok[0]+4+(bar?1:0),ok[1]+11);
    if(two){c.font="600 11px 'Katagami Round', sans-serif";c.fillStyle=hi?'rgba(18,18,18,.75)':'rgba(255,255,255,.82)';c.fillText(sub,ok[0]+4+(bar?1:0),ok[1]+25)}}
  c.restore();LBL.length=0}
function drawVeh(c,o,t,s){const hd=o.dhd*Math.PI/180,fm=/^FOLLOW/.test(o.f||''),mt=/^(PLET|VYSAV|SNOW|ODMR|DEIC|SWEEP)/.test(o.f||''),k=Math.max(1,Math.min(6,14/(4.8*s)));
  if(o===sel){const r=4.2*k*(1+.08*Math.sin(t/220));c.strokeStyle='rgba(255,210,31,.95)';c.lineWidth=2.5/s;c.beginPath();c.arc(o.dx,o.dy,r,0,7);c.stroke()}
  const hop=o.pop&&!RM.matches&&t-o.pop<600?Math.sin((t-o.pop)/600*Math.PI)*1.2*k:0;c.save();c.translate(LU[0]*hop,LU[1]*hop);
  drawToy(c,fm?'follow':mt?'vanO':'van',o.dx,o.dy,hd,t,o.seed,k);c.restore();if(o.f)LBL.push([o,o.dx+LV[0]*2*k,o.dy+LV[1]*2*k,5*k])}
// ilustrační odbavovací technika u stojících letadel: tlumené barvy, bez majáků, nejde na ni klepnout
// [x podíl délky, y podíl délky, natočení, model]: tahač u nosu, pásový nakladač, catering, cisterna, schody, vozíky se zavazadly
const GSE=[[0,-.62,0,'tug'],[.11,.24,.35,'belt'],[.15,-.3,.2,'cater'],[.3,.03,.1,'fuel'],[-.12,.34,-.35,'stairs'],[.27,.36,.55,'bag']];
function drawAmbient(c,o,t,s){if(o.k==='heli'||o.k==='ga'||s<.5||!onScr(o.dx,o.dy,lenOf(o)*s*1.2))return;const L=lenOf(o)*exag(s),hd=o.dhd*Math.PI/180,ch=Math.cos(hd),sh=Math.sin(hd),k=exag(s)*1.55;
  for(let i=0;i<GSE.length;i++){if((o.seed>>i)%3===0)continue;const g=GSE[i];drawToy(c,g[3],o.dx+ch*g[0]*L-sh*g[1]*L,o.dy+sh*g[0]*L+ch*g[1]*L,hd+g[2],t,o.seed+i,k)}}
/* ---------- modelová technika: malé hračky z matného plastu ---------- */
// lokální rámec: -y je dopředu, rozměry v metrech, v = posun na metr výšky
const onScr=(x,y,m)=>{const p=proj(x,y);return p[0]>-m&&p[0]<W+m&&p[1]>-m&&p[1]<H+m};
const vOf=a=>{const ch=Math.cos(a),sh=Math.sin(a);return[ch*LV[0]+sh*LV[1],-sh*LV[0]+ch*LV[1]]};
const nCol=col=>night>.55?mixH(col,'#262d36',.58):col;
function rr(c,x,y,w,l,r){c.beginPath();if(c.roundRect)c.roundRect(x,y,w,l,r);else c.rect(x,y,w,l)}
function box(c,v,x,y,w,l,h0,h1,col,rim){const top=nCol(col),sd=mixH(top,'#1a2029',.42),r=Math.min(w,l)*.24;
  for(const h of h1-h0>.9?[h0,(h0+h1)/2]:[h0]){c.save();c.translate(v[0]*h,v[1]*h);rr(c,x,y,w,l,r);c.fillStyle=sd;c.fill();c.restore()}
  c.save();c.translate(v[0]*h1,v[1]*h1);rr(c,x,y,w,l,r);c.fillStyle=top;c.fill();if(rim!==0){c.strokeStyle=night>.55?'rgba(255,255,255,.07)':'rgba(255,255,255,.45)';c.lineWidth=Math.min(w,l)*.09;c.stroke()}c.restore()}
function glass(c,v,x,y,w,l,h,lit){c.save();c.translate(v[0]*h,v[1]*h);rr(c,x,y,w,l,Math.min(w,l)*.3);c.fillStyle=lit&&night>.45?'rgba(255,214,150,.92)':night>.55?'#141a22':'#2b3d4f';c.fill();c.restore()}
function lamp(c,v,x,y,h,col,on,r){if(!on)return;c.save();c.translate(v[0]*h,v[1]*h);c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill();if(night>.4){c.globalCompositeOperation='lighter';c.globalAlpha=.35;c.beginPath();c.arc(x,y,r*3.2,0,7);c.fill()}c.restore()}
function shadowBox(c,w,l){c.fillStyle=night>.6?'rgba(0,0,0,.28)':'rgba(16,22,30,.24)';rr(c,-w/2-.25,-l/2-.1,w+.6,l+.5,Math.min(w,l)*.3);c.fill()}
const TOYS={
  follow(c,v,t,seed){shadowBox(c,1.9,4.6);box(c,v,-.95,-2.3,1.9,4.6,.25,.95,'#ffcf1a');box(c,v,-.8,-1.05,1.6,2.5,.95,1.55,'#ffcf1a',0);
    c.save();c.translate(v[0]*1.56,v[1]*1.56);c.fillStyle=nCol('#15181c');for(let i=0;i<4;i++)for(let j=0;j<2;j++)if((i+j)%2)c.fillRect(-.8+j*.8,-1.05+i*.625,.8,.625);c.restore();
    glass(c,v,-.72,-1.22,1.44,.32,1.25);const ph=(t+seed*53)%800;lamp(c,v,-.45,-.2,1.75,'#ffa21a',ph<260,.24);lamp(c,v,.45,-.2,1.75,'#ffa21a',ph>400&&ph<660,.24)},
  vanO(c,v,t,seed){TOYS.van(c,v,t,seed,'#f07c19')},
  van(c,v,t,seed,col='#f4f3ef'){shadowBox(c,2,5.2);box(c,v,-1,-2.6,2,5.2,.3,1.9,col);glass(c,v,-.88,-2.55,1.76,.7,1.55,1);c.save();c.translate(v[0]*1.91,v[1]*1.91);c.fillStyle=nCol('#f07c19');c.fillRect(-1,-.3,2,.5);c.restore();
    lamp(c,v,0,-1.6,2.05,'#ffa21a',(t+seed*41)%900<300,.22)},
  tug(c,v,t,seed){shadowBox(c,2.4,5);box(c,v,-1.2,-2.5,2.4,5,.25,1.05,'#f2c218');box(c,v,-.65,1,1.3,1.3,1.05,1.95,'#f2c218',0);glass(c,v,-.58,.98,1.16,.36,1.7);lamp(c,v,0,1.6,2.05,'#ffa21a',(t+seed*29)%1000<320,.2)},
  belt(c,v,t,seed){shadowBox(c,2,7.5);box(c,v,-1,-1.2,2,4.6,.25,.95,'#e9b422');box(c,v,-.42,-3.8,.84,7,.95,1.25,'#3b4048',0);c.save();c.translate(v[0]*1.27,v[1]*1.27);c.strokeStyle=night>.55?'rgba(255,255,255,.08)':'rgba(255,255,255,.28)';c.lineWidth=.08;for(let k=-3.5;k<3;k+=.7){c.beginPath();c.moveTo(-.4,k);c.lineTo(.4,k);c.stroke()}c.restore();glass(c,v,-.8,1.45,1.6,.4,1.4)},
  cater(c,v,t,seed){shadowBox(c,2.4,7);box(c,v,-1.15,-3.5,2.3,1.9,.3,2.1,'#2f6db5');glass(c,v,-1,-3.45,2,.5,1.75,1);box(c,v,-1.2,-1.4,2.4,4.8,.7,3.5,'#f5f4f0');c.save();c.translate(v[0]*3.51,v[1]*3.51);c.fillStyle=nCol('#2f6db5');c.fillRect(-1.2,-1.4,2.4,.35);c.restore()},
  fuel(c,v,t,seed){shadowBox(c,2.5,9);box(c,v,-1.2,-4.5,2.4,2,.3,2.2,'#f3f2ee');glass(c,v,-1.05,-4.45,2.1,.5,1.8,1);box(c,v,-1.25,-2.3,2.5,6.6,.8,2.9,'#e7e9ea');c.save();c.translate(v[0]*2.91,v[1]*2.91);c.fillStyle=nCol('#d6312a');c.fillRect(-1.25,-1.1,2.5,.55);c.fillRect(-1.25,2.6,2.5,.55);c.restore()},
  stairs(c,v,t,seed){shadowBox(c,2.2,6.5);box(c,v,-1.1,-3.25,2.2,6.5,.3,1.2,'#f1f0eb');for(let k=0;k<5;k++)box(c,v,-.7,-2.6+k*.95,1.4,.95,1.2,1.4+k*.55,'#c9ccd0',0);glass(c,v,-.95,2.3,1.9,.5,1.05)},
  bag(c,v,t,seed){const C=['#d9452e','#2f6db5','#f2c218','#3a8f5c','#8a5bb0','#ef8a2e'];shadowBox(c,1.4,2.6);box(c,v,-.7,-1.3,1.4,2.6,.25,1.15,'#d9452e');glass(c,v,-.6,-1.25,1.2,.35,1);
    for(let j=1;j<=3;j++){c.save();c.translate(0,j*3.1);shadowBox(c,1.5,2.6);box(c,v,-.75,-1.3,1.5,2.6,.35,.75,'#a7b0ba');for(let q=0;q<3;q++)box(c,v,-.6+(q%2)*.62,-1.1+q*.75,.55,.6,.75,1.2,C[(seed+j*3+q)%C.length],0);c.restore()}},
  bus(c,v,t,seed){shadowBox(c,2.6,12);box(c,v,-1.3,-6,2.6,12,.35,1.6,'#f3f4f1');box(c,v,-1.28,-5.9,2.56,11.8,1.6,2.55,night>.45?'#ffd89a':'#30445a',0);box(c,v,-1.22,-5.8,2.44,11.6,2.55,3,'#f3f4f1');c.save();c.translate(v[0]*3.01,v[1]*3.01);c.fillStyle=nCol('#2f6db5');c.fillRect(-1.22,-5.8,2.44,.5);c.restore()}
};
function drawToy(c,kind,x,y,a,t,seed,k=1){const v=vOf(a);c.save();c.translate(x,y);c.rotate(a);if(k!==1)c.scale(k,k);TOYS[kind](c,v,t,seed);c.restore()}
// ilustrační auta na příjezdových silnicích
const CARS=[];const CARC=['#d9dcdf','#3d4a5c','#8c2f2f','#e5e1d6','#2f3a33','#9aa3ad','#1f2329'];
function initCars(){rs=4242;CARS.length=0;if(!ROADS.length)return;for(let i=0;i<34;i++){const r=ROADS[i%ROADS.length];CARS.push({r,d:rnd()*r.L,v:(11+rnd()*7)*(rnd()<.5?-1:1),col:CARC[i%CARC.length]})}}
function drawCars(c,dt,s){if(s<.16||RM.matches&&s<0)return;const nl=night>.45;
  for(const k of CARS){k.d+=k.v*dt/1000;const [x,y,a]=roadPt(k.r,k.d),dirA=a+(k.v<0?Math.PI:0),ox=Math.cos(dirA)*2.6,oy=Math.sin(dirA)*2.6;
    c.save();c.translate(x+ox,y+oy);c.rotate(dirA);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(-.9,-2.1,2.2,4.6);c.fillStyle=nl?mixH(k.col,'#11151a',.55):k.col;c.fillRect(-1.1,-2.3,2.2,4.6);
    if(nl){c.fillStyle='rgba(255,248,220,.95)';c.fillRect(-1,-2.6,.7,.5);c.fillRect(.3,-2.6,.7,.5);c.fillStyle='rgba(255,40,40,.9)';c.fillRect(-1,2.2,.7,.4);c.fillRect(.3,2.2,.7,.4)}c.restore()}}
// adventní strom u Terminálu 2 (od 1. neděle adventní do Tří králů)
function advent(){const d=new Date(NOW()),y=d.getFullYear(),x=new Date(y,11,25),a=new Date(y,11,25-((x.getDay()||7))-21);return d>=a||d<new Date(y,0,7)}
let XMAS=null;
function drawSnowman(c,t,s){if(!WX.snow||s<.45||!XMAS)return;const x=XMAS[0]-26,y=XMAS[1]+8,v=LV,k=Math.max(1,1.2/s);if(!onScr(x,y,30))return;c.save();c.translate(x,y);c.scale(k,k);
  c.fillStyle='rgba(20,30,40,.18)';c.beginPath();c.ellipse(.6,.3,1.6,.7,0,0,7);c.fill();const ball=(h,r)=>{c.fillStyle=night>.55?'#aeb8c4':'#fbfdff';c.beginPath();c.arc(v[0]*h,v[1]*h,r,0,7);c.fill();c.strokeStyle='rgba(120,140,160,.35)';c.lineWidth=.12;c.stroke()};
  ball(.9,1.05);ball(2.3,.78);ball(3.4,.55);c.fillStyle='#f07c19';c.beginPath();c.arc(v[0]*3.4+.35,v[1]*3.4,.14,0,7);c.fill();c.fillStyle='#1d232b';c.fillRect(v[0]*3.95-.4,v[1]*3.95-.08,.8,.16);c.fillRect(v[0]*4.4-.27,v[1]*4.4-.1,.54,v[1]*-.45+.2);c.restore()}
function drawXmas(c,t,s){if(s<.22||!advent())return;if(!XMAS){const t2=TERMS.find(q=>q.name==='Terminál 2');if(!t2)return;XMAS=[t2.cx+175,t2.cy+65]}
  c.save();const [bx,by]=proj(XMAS[0],XMAS[1]),z=s*1.25;c.setTransform(DPR*z,0,0,DPR*z,DPR*bx,DPR*by);const x=0,y=0,h=16*.9;c.fillStyle='rgba(0,0,0,.2)';c.beginPath();c.ellipse(x+4,y+1,6,2.5,0,0,7);c.fill();
  c.fillStyle='#5a3b22';c.fillRect(x-.8,y-2,1.6,2);c.fillStyle=night>.6?'#163a26':'#1f5c3a';for(let i=0;i<3;i++){const yy=y-2-i*h/3.4,ww=6.5-i*1.8;c.beginPath();c.moveTo(x-ww,yy);c.lineTo(x+ww,yy);c.lineTo(x,yy-h/2.2);c.closePath();c.fill()}
  const cols=['#ffd21f','#ff4b4b','#7ad7ff','#ffffff'];for(let i=0;i<14;i++){const u=((i*37)%100)/100,v=((i*61)%100)/100,yy=y-2-v*h*.85,ww=(6.5-v*5.5)*(u*2-1);if((t/400+i)%3<(RM.matches?3:2)){c.fillStyle=cols[i%4];c.beginPath();c.arc(x+ww*.85,yy,.55,0,7);c.fill()}}
  c.fillStyle='#ffd21f';c.beginPath();c.arc(x,y-2-h*.98,1.2,0,7);c.fill();c.restore()}

function drawTrail(c,o,s){const a=o.tl,n=a.length/3;c.lineCap='round';c.lineWidth=Math.max(1.5/s,2.5);const col=night>.5?'200,215,255':'255,255,255';
  for(let i=1;i<n;i++){c.strokeStyle=`rgba(${col},${(i/n)*.42})`;c.beginPath();const l0=LIFT(a[i*3-1]),l1=LIFT(a[i*3+2]);c.moveTo(a[i*3-3]+LU[0]*l0,a[i*3-2]+LU[1]*l0);c.lineTo(a[i*3]+LU[0]*l1,a[i*3+1]+LU[1]*l1);c.stroke()}
  c.strokeStyle=`rgba(${col},.42)`;c.beginPath();const lz=LIFT(a[a.length-1]),P_=lifted(o);c.moveTo(a[a.length-3]+LU[0]*lz,a[a.length-2]+LU[1]*lz);c.lineTo(P_[0],P_[1]);c.stroke()}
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
  if(WX.fog||WX.rain||WX.snow){const a=WX.fog?(WX.vis<800?.5:WX.vis<2000?.38:.22):WX.snow?.22:.16,col=night>.5?'70,82,96':WX.rain?'200,210,222':'232,236,240',g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(.55,`rgba(${col},${a*.45})`);g.addColorStop(1,`rgba(${col},${a*.12})`);c.fillStyle=g;c.fillRect(0,0,W,H)}
  if(WX.ts&&!RM.matches){if(t>nextFlash){flash=1;nextFlash=t+6000+Math.random()*14000}if(flash>0){c.fillStyle=`rgba(230,235,255,${flash*.35})`;c.fillRect(0,0,W,H);flash-=dt/140}}
}

/* ---------- smyčka ---------- */
let lastT=performance.now(),lastSun=0,inertia=null,anim=null;const rip=[];
let lastDraw=0,thcTilt=0;
function frame(t){if((view.tilt>.02&&QP.has('persp'))!==PS.on)resize();else perspSet();const busy=drag||pinch||anim||inertia||ptrs.size;if(!busy&&t-lastDraw<31){requestAnimationFrame(frame);return}lastDraw=t;const dt=Math.min(100,t-lastT);lastT=t;PERF.fr.push(dt);if(PERF.fr.length>240)PERF.fr.shift();const tf0=performance.now();
  if(t-lastSun>60000){lastSun=t;const p0=dayPhase();if(updSun())stDirty=true;const p1=dayPhase();if(p0!==p1)phaseMoment(p1);$('vig').style.opacity=(.12+.6*night).toFixed(2)}
  if(rotAnim||Math.abs(view.tilt-(thcTilt||0))>.04){thcTilt=view.tilt;updThc()}
  if(rotAnim){const p=Math.min(1,(t-rotAnim.t0)/rotAnim.d),e=p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;view.rot=rotAnim.a.rot+(rotAnim.b.rot-rotAnim.a.rot)*e;view.tilt=rotAnim.a.tilt+(rotAnim.b.tilt-rotAnim.a.tilt)*e;if(p>=1)rotAnim=null}
  if(inertia){const d_=scr2w(inertia.vx*dt,inertia.vy*dt);view.cx-=d_[0];view.cy-=d_[1];const f=Math.exp(-dt/325);inertia.vx*=f;inertia.vy*=f;if(Math.hypot(inertia.vx,inertia.vy)<.02)inertia=null}
  if(tv)tvFrame(t,dt);
  if(ENGINE==='new'){for(const o of AC.values()){if(o.B)motionStep(o,t,dt);else{o.dx=o.x;o.dy=o.y}
    if(!o.veh&&!o.rgnd&&o.dagl>15&&!o.hidden){if(!o.tl)o.tl=[];if(t-(o.tlT||0)>900){o.tlT=t;o.tl.push(o.dx,o.dy,o.dagl);if(o.tl.length>150)o.tl.splice(0,3)}}else if(o.rgnd&&o.tl)o.tl=null}}
  else for(const o of AC.values()){const age0=(t-o.t0)/1000,age=age0<8?age0:8+Math.min(4,(age0-8)*.3),a=o.hd*Math.PI/180,px=o.x+Math.sin(a)*o.ms*age,py=o.y-Math.cos(a)*o.ms*age,k=1-Math.exp(-dt/350);
    o.dx+=(px-o.dx)*k;o.dy+=(py-o.dy)*k;o.dagl+=(o.agl+o.vr*.00508*age-o.dagl)*k;if(o.dagl<0)o.dagl=0;
    const dh=((o.hd-o.dhd+540)%360)-180;o.dhd=(o.dhd+dh*Math.min(1,dt/500)+360)%360;
    if(!o.veh&&!o.gnd&&o.dagl>15){if(!o.tl)o.tl=[];if(t-(o.tlT||0)>900){o.tlT=t;o.tl.push(o.dx,o.dy,o.dagl);if(o.tl.length>150)o.tl.splice(0,3)}}else if(o.gnd&&o.tl)o.tl=null}
  if(follow&&!anim){if(!AC.has(follow.h))follow=null;else{const P_=lifted(follow),vo=visOff(),tx=P_[0]+vo[0],ty=P_[1]+vo[1];if(ENGINE==='new'){const cv=follow.camV||(follow.camV={vx:0,vy:0}),w=2*Math.PI/(tv?6:3.2),h=Math.min(.05,dt/1000);let ex=tx-view.cx,ey=ty-view.cy;const dz=6/view.s;if(Math.hypot(ex,ey)<dz){ex*=.25;ey*=.25}cv.vx+=(w*w*ex-2*w*cv.vx)*h;cv.vy+=(w*w*ey-2*w*cv.vy)*h;view.cx+=cv.vx*h;view.cy+=cv.vy*h}else{const k=1-Math.exp(-dt/(tv?900:350));view.cx+=(tx-view.cx)*k;view.cy+=(ty-view.cy)*k}}}
  if(anim){const p=Math.min(1,(t-anim.t0)/anim.d),e=anim.io?(p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2):1-Math.pow(1-p,3);view.cx=anim.a.cx+(anim.b.cx-anim.a.cx)*e;view.cy=anim.a.cy+(anim.b.cy-anim.a.cy)*e;view.s=anim.a.s*Math.pow(anim.b.s/anim.a.s,e);if(p>=1)anim=null}
  if(T3&&!G3.ready&&G&&BLD.length){try{init3D()}catch(e){console.warn('3D init',e);T3=null;G3on=false}}
  if(G3on){CX0=W/2;CY0=H*(H>W?.4:.46);{const sm=H*F3/(2*11000),bb=P.boardBox;if(view.s<sm)view.s=sm;const mx=(bb[2]-bb[0])*.3,my=(bb[3]-bb[1])*.3;view.cx=clamp(view.cx,bb[0]+mx,bb[2]-mx);view.cy=clamp(view.cy,bb[1]+my,bb[3]-my)}camVecs(view);stepBridges(t,dt,view.s);ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);
    try{render3(t,dt)}catch(e){console.warn('3D',e);G3on=false;G3.R&&(G3.R.domElement.style.display='none');stDirty=true}
    if(pcWant){LBL.length=0;lbx.setTransform(1,0,0,1,0,0);lbx.clearRect(0,0,LB.width,LB.height);const r=pcWant;pcWant=null;finishPostcard().then(r)}else flushLabels(ctx,view.s);
    ctx.setTransform(DPR,0,0,DPR,0,0);drawWx(ctx,dt,t);
    PERF.ft.push(performance.now()-tf0);if(PERF.ft.length>240)PERF.ft.shift();const ag=(Date.now()-feedOk)/1000;$('live').className=!feedOk||ag>30?'dead':ag>8?'stale':'';requestAnimationFrame(frame);return}
  camVecs(view);let WM=null,moved=false;
  if(sv){const a=camM(view),b=camM(sv),mc=new DOMMatrix([a[0],a[1],a[2],a[3],CX0-(a[0]*view.cx+a[2]*view.cy),CY0-(a[1]*view.cx+a[3]*view.cy)]),ms=new DOMMatrix([b[0],b[1],b[2],b[3],W*M+CX0-(b[0]*sv.cx+b[2]*sv.cy),H*M+CY0-(b[1]*sv.cx+b[3]*sv.cy)]);WM=mc.multiply(ms.inverse());
    const inv=WM.inverse(),bw=W*(1+2*M),bh=H*(1+2*M);for(const [qx,qy] of[[0,0],[W,0],[0,H],[W,H]]){const p=inv.transformPoint({x:qx,y:qy});if(p.x<0||p.y<0||p.x>bw||p.y>bh){moved=true;break}}
    const kk=view.s/sv.s;if(kk<.75||kk>1.4||Math.abs(view.tilt-sv.tilt)>.06||Math.abs(view.rot-sv.rot)>.12)moved=true}
  const idle=!drag&&!anim&&!pinch&&!inertia&&!rotAnim;
  if(stDirty||moved)renderStatic(!idle);else if(sv&&idle&&(stFast||sv.cx!==view.cx||sv.cy!==view.cy||sv.s!==view.s||sv.rot!==view.rot||sv.tilt!==view.tilt)&&t-lastSt>(follow?450:140))renderStatic(false);
  camVecs(view);if(sv&&(stDirty||moved)){}
  ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle=C('bg');ctx.fillRect(0,0,cv.width,cv.height);
  if(sv){const a=camM(view),b=camM(sv),mc=new DOMMatrix([a[0],a[1],a[2],a[3],CX0-(a[0]*view.cx+a[2]*view.cy),CY0-(a[1]*view.cx+a[3]*view.cy)]),ms=new DOMMatrix([b[0]*DPR,b[1]*DPR,b[2]*DPR,b[3]*DPR,DPR*(W*M+CX0-(b[0]*sv.cx+b[2]*sv.cy)),DPR*(H*M+CY0-(b[1]*sv.cx+b[3]*sv.cy))]),wm=mc.multiply(ms.inverse());
    ctx.setTransform(DPR*wm.a,DPR*wm.b,DPR*wm.c,DPR*wm.d,DPR*wm.e,DPR*wm.f);ctx.drawImage(st,0,0)}
  if(view.tilt>.05){ctx.setTransform(DPR,0,0,DPR,0,0);const g=ctx.createLinearGradient(0,0,0,H*.45),hc=hex(C('bg')).join(',');g.addColorStop(0,`rgba(${hc},${.7*view.tilt})`);g.addColorStop(.3,`rgba(${hc},${.22*view.tilt})`);g.addColorStop(1,`rgba(${hc},0)`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H*.45)}
  const s=view.s;setCam(ctx,view);
  if(night>.2&&activeRwy){const r=RWY.find(r=>r.ids.includes(activeRwy));if(r){const end=r.ids[0]===activeRwy?0:1,T=end?r.B:r.A,ux=end?r.ux:-r.ux,uy=end?r.uy:-r.uy,nx=-uy,ny=ux,R=Math.max(1.4,1.6/s);
    ctx.globalAlpha=night;ctx.fillStyle='#fff2c4';for(let d=30;d<=900;d+=30){const x=T[0]+ux*d,y=T[1]+uy*d;ctx.fillRect(x-R/2,y-R/2,R,R);if(d===300)for(let o=-15;o<=15;o+=3)ctx.fillRect(x+nx*o-R/2,y+ny*o-R/2,R,R)}
    const rd=900-((t%500)/500)*870;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(T[0]+ux*rd,T[1]+uy*rd,Math.max(4,5/s),0,7);ctx.fill();ctx.globalAlpha=1}}
  drawSocks(ctx,t,s);drawRadar(ctx,t);
  const list=[...AC.values()].filter(o=>!o.hidden);
  if(s>.35)for(const o of list)if(!o.veh&&(ENGINE==='new'?o.phase==='stand':o.gnd&&o.gs<1))drawAmbient(ctx,o,t,s);
  stepBridges(t,dt,s);drawBridges(ctx,s,true);
  for(const o of list)if(o.veh)drawVeh(ctx,o,t,s);
  drawCars(ctx,dt,s);drawTugs(ctx,dt,s,t);drawXmas(ctx,t,s);drawSnowman(ctx,t,s);
  for(const o of list)if(o.tl&&o.tl.length>5)drawTrail(ctx,o,s);
  const stl=staleS()>60;list.sort((a,b)=>a.dagl-b.dagl);for(const o of list)if(!o.veh){const fa=o.fade?Math.min(1,(t-o.fade)/700):1;ctx.globalAlpha=(stl?.42:1)*fa;drawAc(ctx,o,t,s)}ctx.globalAlpha=1;if(stl)LBL.length=0;
  if(pcWant){LBL.length=0;lbx.setTransform(1,0,0,1,0,0);lbx.clearRect(0,0,LB.width,LB.height)}else flushLabels(ctx,s);
  drawClouds(ctx,dt);
  for(let i=rip.length-1;i>=0;i--){const r=rip[i],p=(t-r.t0)/420;if(p>=1){rip.splice(i,1);continue}ctx.strokeStyle=`rgba(255,210,31,${(1-p)*.8})`;ctx.lineWidth=2/s;ctx.beginPath();ctx.arc(r.x,r.y,(6+34*(1-(1-p)*(1-p)))/s,0,7);ctx.stroke()}
  if(s>.8&&G){ctx.save();const hp=proj(338,-560);ctx.setTransform(DPR*7,0,0,DPR*7,DPR*hp[0],DPR*hp[1]);ctx.fillStyle='#d6202f';ctx.beginPath();ctx.moveTo(0,.35);ctx.bezierCurveTo(-1,-.3,-.45,-1,0,-.45);ctx.bezierCurveTo(.45,-1,1,-.3,0,.35);ctx.fill();ctx.restore()}
  ctx.setTransform(DPR,0,0,DPR,0,0);drawWx(ctx,dt,t);
  if(pcWant){if(stFast)stDirty=true;else{const r=pcWant;pcWant=null;finishPostcard().then(r)}}
  PERF.ft.push(performance.now()-tf0);if(PERF.ft.length>240)PERF.ft.shift();
  const ag=(Date.now()-feedOk)/1000;$('live').className=!feedOk||ag>30?'dead':ag>8?'stale':'';
  requestAnimationFrame(frame)}

/* ---------- ovládání kamery ---------- */
let drag=null,pinch=null,rotAnim=null;const ptrs=new Map();
const LB=document.createElement('canvas');LB.id='lb';Object.assign(LB.style,{position:'fixed',left:'0',top:'0',width:'100%',height:'100%',pointerEvents:'none',zIndex:'1'});cv.after(LB);const lbx=LB.getContext('2d');
const PS={on:false,th:0,P:0,EW:0,EH:0,L:0,T:0,c:0,s:0};let CX0=0,CY0=0;
function invP(X,Y){if(!PS.on)return[X,Y];const xs=X-(PS.L+PS.EW/2),ys=Y-(PS.T+PS.EH),y=ys*PS.P/(PS.P*PS.c+ys*PS.s),f=PS.P/(PS.P-y*PS.s);return[xs/f+PS.EW/2,y+PS.EH]}
function fwdP(u,v){if(!PS.on)return[u,v];const x=u-PS.EW/2,y=v-PS.EH,f=PS.P/(PS.P-y*PS.s);return[PS.L+PS.EW/2+x*f,PS.T+PS.EH+y*PS.c*f]}
const lx=e=>invP(e.clientX,e.clientY)[0],ly=e=>invP(e.clientX,e.clientY)[1];
function perspSet(){const th=PS.on?34*clamp((view.tilt-.25)/.75,0,1):0;if(Math.abs(th-PS.th)<.05&&PS.th0===PS.on)return;PS.th0=PS.on;PS.th=th;const r=th*Math.PI/180;PS.c=Math.cos(r);PS.s=Math.sin(r);
  cv.style.transform=PS.on?`perspective(${PS.P}px) rotateX(${th.toFixed(2)}deg)`:'';const m=invP(innerWidth/2,innerHeight*.52);CX0=PS.on?m[0]:W/2;CY0=PS.on?m[1]:H/2}
function resize(){const deep=view.tilt>.02&&QP.has('persp');PS.on=deep;
  if(deep){M=.25;const weak=(navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=3;DPR=Math.min(weak?1:1.2,window.devicePixelRatio||1);PS.EW=Math.round(innerWidth*1.45);PS.EH=Math.round(innerHeight*1.65);PS.L=-(PS.EW-innerWidth)/2;PS.T=innerHeight-PS.EH;PS.P=innerHeight*1.35;
    Object.assign(cv.style,{width:PS.EW+'px',height:PS.EH+'px',left:PS.L+'px',top:PS.T+'px',transformOrigin:'50% 100%',webkitMaskImage:'linear-gradient(to bottom,transparent 0,rgba(0,0,0,.5) 12%,#000 30%)',maskImage:'linear-gradient(to bottom,transparent 0,rgba(0,0,0,.5) 12%,#000 30%)'});W=PS.EW;H=PS.EH}
  else{M=.25;DPR=Math.min(2,window.devicePixelRatio||1);Object.assign(cv.style,{width:'',height:'',left:'',top:'',transform:'',webkitMaskImage:'',maskImage:''});const r=cv.getBoundingClientRect();W=Math.max(innerWidth,Math.round(r.width));H=Math.max(innerHeight,Math.round(r.height))}
  cv.width=W*DPR;cv.height=H*DPR;PS.th=-1;perspSet();if(G3.R)G3.R.setSize(innerWidth,innerHeight);if(LB){LB.width=innerWidth*DPR;LB.height=innerHeight*DPR}stDirty=true}
addEventListener('resize',resize);addEventListener('orientationchange',()=>setTimeout(resize,300));if(window.visualViewport)visualViewport.addEventListener('resize',resize);
const clampS=s=>clamp(s,.03,4);
function zoomAt(f,px,py){if(G3on){const w0=unproj(px,py);if(Math.hypot(w0[0]-view.cx,w0[1]-view.cy)>1.2*Math.max(W,H)/view.s){px=CX0;py=CY0}}const w=unproj(px,py);view.s=clampS(view.s*f);const d=scr2w(px-CX0,py-CY0);view.cx=w[0]-d[0];view.cy=w[1]-d[1]}
function rotAt(da,px,py){const w=unproj(px,py);view.rot=(view.rot+da)%(Math.PI*2);const d=scr2w(px-CX0,py-CY0);view.cx=w[0]-d[0];view.cy=w[1]-d[1];updCompass()}
function panBy(dx,dy){const d=scr2w(dx,dy);view.cx-=d[0];view.cy-=d[1]}
function flyTo(x,y,s,d=700,io=false){anim={t0:performance.now(),d,io,a:{...view},b:{cx:x,cy:y,s:clampS(s)}};if(RM.matches){Object.assign(view,anim.b);anim=null}}
function camTo(rot,tilt,d=900){let r=rot;const cur=view.rot;r=cur+((((r-cur)%(2*Math.PI))+3*Math.PI)%(2*Math.PI)-Math.PI);rotAnim={t0:performance.now(),d,a:{rot:cur,tilt:view.tilt},b:{rot:r,tilt}};if(RM.matches){view.rot=r;view.tilt=tilt;rotAnim=null}setTimeout(updCompass,d+20)}
// posun středu, aby obsah nekryly HUD nahoře a dok/sheet dole (v souřadnicích obrazovky)
const scrShift=(dy,s)=>scr2w(0,dy,{...view,s});
function fitS(){const wide=W>=760,top=wide?0:70,left=wide&&sheetView?410:0,aw=W-left-24,ah=H-top-24;return{s:Math.min(aw/4300,ah/(3100*(1-.5*view.tilt))),left,top}}
function compose(){const wide=W>=760,top=wide?0:64,bot=wide?0:80;let x=0,y=0,n=0;const add=(px,py,w)=>{x+=px*w;y+=py*w;n+=w};
  for(const t of TERMS)if(t.name==='Terminál 1'||t.name==='Terminál 2')add(t.cx,t.cy,5);
  for(const o of AC.values())if(!o.veh&&Math.hypot(o.x-300,o.y+650)<2400&&(o.gnd||o.dagl<600))add(o.x,o.y,1);
  if(!n){x=330;y=-650;n=1}x/=n;y/=n;const g3=!QP.has('2d'),span=g3?(wide?560:300):(wide?2900:880),s=clamp(Math.min((W-24)/span,(H-top-bot)/(span*1.05*(1-.5*view.tilt))),.1,g3?2.6:.7),sh=scrShift(-(top-bot)/2,s);
  return g3?{cx:x+sh[0]*.3,cy:y+60,s}:{cx:x+(wide?-150:20)+sh[0],cy:y-170+sh[1],s}}
function visOff(){return sheetView&&W<760&&$('sheet').classList.contains('on')?scr2w(0,shCY0-10):[0,0]}
function fit(d){const f=fitS();if(P.boardBox){const [x0,y0,x1,y1]=P.boardBox,ss=Math.min((W-40)/(x1-x0),(H-f.top-60)/((y1-y0)*(1-.5*view.tilt)+ART.thick*1.6)),sh=scr2w(0,-(f.top-20)/2,{...view,s:ss});flyTo((x0+x1)/2+sh[0],(y0+y1)/2+ART.thick*.4+sh[1],ss,d||700,!!d);return}const sh=scr2w(-f.left/2,-f.top/2,{...view,s:f.s});flyTo(-425+sh[0],-260+sh[1],f.s,d||700,!!d)}
function userMoved(){userTouched=true;follow=null;inertia=null;anim=null;if(tv)tvManual()}
cv.addEventListener('wheel',e=>{e.preventDefault();userMoved();if(e.shiftKey)rotAt(e.deltaY*.003,lx(e),ly(e));else if(e.altKey)view.tilt=clamp(view.tilt+e.deltaY*.002,0,1);else zoomAt(Math.exp(-e.deltaY*.0015),lx(e),ly(e))},{passive:false});
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:lx(e),y:ly(e)});anim=null;inertia=null;
  if(ptrs.size===1)drag={x:lx(e),y:ly(e),sx:lx(e),sy:ly(e),t:performance.now(),orbit:e.button===2||e.ctrlKey};
  else if(ptrs.size===2){const [a,b]=[...ptrs.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),ang:Math.atan2(b.y-a.y,b.x-a.x),mx:(a.x+b.x)/2,my:(a.y+b.y)/2,d0:Math.hypot(a.x-b.x,a.y-b.y),a0:Math.atan2(b.y-a.y,b.x-a.x),my0:(a.y+b.y)/2,mode:null};drag=null;userMoved()}});
cv.addEventListener('pointermove',e=>{if(!ptrs.has(e.pointerId))return;ptrs.set(e.pointerId,{x:lx(e),y:ly(e)});
  if(pinch&&ptrs.size===2){const [a,b]=[...ptrs.values()],d=Math.hypot(a.x-b.x,a.y-b.y),ang=Math.atan2(b.y-a.y,b.x-a.x),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
    // gesto: dva prsty nahoru a dolů naklání, jinak zoom, otáčení a posun
    if(!pinch.mode){const dd=Math.abs(d-pinch.d0),da=Math.abs(((ang-pinch.a0+3*Math.PI)%(2*Math.PI))-Math.PI),dy=Math.abs(my-pinch.my0),flat=Math.abs(Math.sin(ang))<.5;
      if(dy>14&&dd<12&&da<.12&&flat)pinch.mode='tilt';else if(dd>12||da>.12||dy>14)pinch.mode='map'}
    if(pinch.mode==='tilt'){view.tilt=clamp(view.tilt-(my-pinch.my)/220,0,1)}
    else if(pinch.mode==='map'){zoomAt(d/pinch.d,mx,my);const dA=((ang-pinch.ang+3*Math.PI)%(2*Math.PI))-Math.PI;if(Math.abs(ang-pinch.a0)>.06||Math.abs(view.rot)>0)rotAt(dA,mx,my);panBy(mx-pinch.mx,my-pinch.my)}
    pinch.d=d;pinch.ang=ang;pinch.mx=mx;pinch.my=my}
  else if(drag){const dx=lx(e)-drag.x,dy=ly(e)-drag.y;if(!drag.moved&&Math.hypot(lx(e)-drag.sx,ly(e)-drag.sy)>6){drag.moved=1;userMoved();cv.classList.add('drag')}
    if(drag.moved){if(drag.orbit){rotAt(dx*.006,CX0,CY0);view.tilt=clamp(view.tilt-dy/250,0,1)}else{panBy(dx,dy);const nw=performance.now(),dm=Math.max(1,nw-(drag.lt||nw-16));drag.vx=.7*(dx/dm)+.3*(drag.vx||0);drag.vy=.7*(dy/dm)+.3*(drag.vy||0);drag.lt=nw}}
    drag.x=lx(e);drag.y=ly(e)}});
let lastTap=0;
function up(e){if(!ptrs.has(e.pointerId))return;ptrs.delete(e.pointerId);cv.classList.remove('drag');
  if(drag&&!drag.moved&&performance.now()-drag.t<450){const now=performance.now();if(now-lastTap<300){userMoved();zoomAt(2,lx(e),ly(e));lastTap=0}else{lastTap=now;tap(lx(e),ly(e))}}
  else if(drag&&drag.moved&&!drag.orbit&&performance.now()-drag.lt<60&&!RM.matches&&Math.hypot(drag.vx,drag.vy)>.08&&ptrs.size===0)inertia={vx:drag.vx,vy:drag.vy};
  if(ptrs.size<2){if(pinch)updCompass();pinch=null}drag=null;if(ptrs.size===1){const p=[...ptrs.values()][0];drag={x:p.x,y:p.y,sx:p.x,sy:p.y,t:0,moved:1}}}
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
function tap(px,py){const [wx,wy]=unproj(px,py);rip.push({x:wx,y:wy,t0:performance.now()});camVecs(view);
  let best=null,bd=COARSE?40:28;for(const o of AC.values()){if(o.veh&&view.s<.3||o.hidden)continue;const q=lifted(o),p=G3on?proj3(o.dx,o.dy,o.h3||0):proj(q[0],q[1]),d=Math.hypot(p[0]-px,p[1]-py);if(d<bd){bd=d;best=o}}
  if(best){if(tv)setTV(false);select(best);return}
  if(tv){if(!$('cap').classList.toggle('dim'))capT0=performance.now();return}
  const twr=BLD.find(b=>b.kind==='twr');if(twr){const tp=twr.top||40,p0=proj(twr.cx,twr.cy),p1=proj(twr.cx+LV[0]*tp,twr.cy+LV[1]*tp),r=Math.max(18,8*(twr.z||1)*view.s);
    const t_=clamp(((px-p0[0])*(p1[0]-p0[0])+(py-p0[1])*(p1[1]-p0[1]))/Math.max(1,(p1[0]-p0[0])**2+(p1[1]-p0[1])**2),0,1),qx=p0[0]+(p1[0]-p0[0])*t_,qy=p0[1]+(p1[1]-p0[1])*t_;if(Math.hypot(px-qx,py-qy)<r){buzz(6);openSheet('tower');return}}
  if(advent()&&XMAS&&view.s>.22){const p=proj(XMAS[0],XMAS[1]);if(Math.hypot(p[0]-px,p[1]-10*view.s-py)<Math.max(22,20*view.s)){moment('xm'+Date.now(),9,'Advent na Ruzyni. Tenhle stromek stojí jen v modelu',null,8000,0);return}}
  if(view.s>.8){const p=proj(338,-560);if(Math.hypot(p[0]-px,p[1]-py)<14){moment('havel'+Date.now(),9,'Václav Havel <span style="color:#d6202f">♥</span>',null,8000,0);return}}
  sx.setTransform(1,0,0,1,0,0);for(const t of TERMS){const h=t.h||15;if(sx.isPointInPath(t.path,wx,wy)||sx.isPointInPath(t.path,wx-LV[0]*h,wy-LV[1]*h)){buzz(6);openSheet('term',t);return}}
  if(!sheetView){if(!wasCalm){document.body.classList.add('calm','watch')}return}
  closeSheet()}
function updCompass(){const b=$('compass');if(!b)return;const off=Math.abs(((view.rot+3*Math.PI)%(2*Math.PI))-Math.PI)>.03||view.tilt>.02;b.classList.toggle('show',off);b.querySelector('svg').style.transform=`rotate(${view.rot}rad)`;$('d3').classList.toggle('on',view.tilt>.5);$('d3').setAttribute('aria-pressed',view.tilt>.5)}
$('zin').onclick=()=>{userMoved();zoomAt(1.6,CX0,CY0)};$('zout').onclick=()=>{userMoved();zoomAt(1/1.6,CX0,CY0)};
$('home').onclick=()=>{userMoved();closeSheet();const c=compose();if(Math.abs(view.s-c.s)/c.s<.12&&Math.hypot(view.cx-c.cx,view.cy-c.cy)*view.s<60)fit(900);else flyTo(c.cx,c.cy,c.s,900,true)};
$('d3').onclick=()=>{userTouched=true;buzz(6);const on=view.tilt<.5;camTo(on?view.rot:0,on?1:0,900);try{localStorage.setItem('tilt',on?'1':'0')}catch(e){}};
$('compass').onclick=()=>{buzz(6);camTo(0,view.tilt>.5?view.tilt:0,700)};
$('brand').onclick=()=>openSheet('overview');$('wx').onclick=()=>openSheet('weather');$('log').onclick=()=>openSheet('log');$('tower').onclick=()=>setTV(!tv);
addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('input,textarea'))return;const k=e.key;
  if(k==='Escape'){if(tv)setTV(false);else closeSheet()}else if(k==='+'||k==='=')zoomAt(1.4,CX0,CY0);else if(k==='-')zoomAt(1/1.4,CX0,CY0);
  else if(k==='q'||k==='Q'){userMoved();rotAt(-.2,CX0,CY0)}else if(k==='e'||k==='E'){userMoved();rotAt(.2,CX0,CY0)}else if(k==='t'||k==='T')$('d3').onclick()});

/* ---------- bottom sheet ---------- */
function select(o){if(o!==sel)buzz(8);sel=o;o.pop=performance.now();openSheet('plane',o);
  camVecs(view);const q=lifted(o),[sx_,sy_]=proj(q[0],q[1]),bottom=W<760?H*.55:H;
  if(sx_<40||sx_>W-40||sy_<80||sy_>bottom){const s2=Math.max(view.s,.35),sh=W<760?scr2w(0,Math.min(H*.6,shH||H*.45)/2-10,{...view,s:s2}):[0,0];flyTo(q[0]+sh[0],q[1]+sh[1],s2,650,true)}}
function openSheet(v,arg){sheetView={v,arg};if(v!=='plane'){sel=null;follow=null}renderSheet();$('sheet').classList.add('on');document.body.classList.add('sheet');$('shBody').scrollTop=0}
function closeSheet(){prevStop();$('sheet').classList.remove('on');document.body.classList.remove('sheet');sheetView=null;sel=null;if(!tv)follow=null}
function fl(o,extra){const b=badge(o);return`<li data-h="${esc(o.h)}"><span class="sign">${esc(o.f||o.r||'bez znaku')}</span><span class="rt">${esc(rtTxt(o)||tyName(o)||o.ty||'Letadlo')}<small>${esc(alName(o)||b.p)}</small></span><span class="num">${esc(extra)}</span></li>`}
function flList(arr,fmt,empty){return arr.length?`<ul class="fl">${arr.map(fmt).join('')}</ul>`:`<p class="empty">${empty}</p>`}
function atisTxt(){const m=W_;if(!m)return'Počasí se ještě načítá.';const NATO=['Alfa','Bravo','Charlie','Delta','Echo','Foxtrot','Golf','Hotel','India','Juliett','Kilo','Lima','Mike','November','Oscar','Papa','Quebec','Romeo','Sierra','Tango','Uniform','Victor','Whiskey','X-ray','Yankee','Zulu'],L=NATO[new Date().getUTCHours()%26],tc=x=>x<0?'mínus '+(-x):String(x);
  return`<b>Ruzyně, informace ${L}.</b> Dráha v používání ${esc(activeRwy||'24')}. Vítr ${m.wspd?(WX.vrb?'proměnlivý':esc(m.wdir)+' stupňů')+', '+esc(m.wspd)+' uzlů':'klid'}. ${/CAVOK/.test(m.rawOb)?'CAVOK.':'Dohlednost '+(WX.vis>=9999?'10 kilometrů a více':WX.vis+' metrů')+'.'} Teplota ${tc(m.temp)}, rosný bod ${tc(m.dewp)}. QNH ${esc(m.altim)}. Při prvním spojení ohlaste, že máte informaci ${L}.`}
let shTouch=0;$('sheet').addEventListener('pointerdown',()=>{shTouch=performance.now()},{passive:true});
function renderSheet(soft){if(!sheetView)return;if(soft&&performance.now()-shTouch<2500)return;const {v,arg}=sheetView;let T='',B='';
  if(v==='plane'){const o=arg;if(!AC.has(o.h)){closeSheet();return}const b=badge(o),inLog=LOG[o.r||o.h],age=(performance.now()-o.last)/1000+(o.t0?Math.max(0,(o.last-o.t0)/1000):0),fu=`<button class="pri" data-act="follow">${follow===o?'Nesledovat':'Sledovat'}</button>`,
      prov=`<div><small>Poslední zpráva</small><span class="num">${age<5?'živě':ago(age)}</span>${age>=12?'<br><span class="sub" style="display:inline">poloha dopočítaná</span>':''}${ENGINE==='new'&&DELAY?`<br><span class="sub" style="display:inline">model se zpožděním ${DELAY}&nbsp;s</span>`:''}</div>`;
    if(o.veh){const vk=vehKind(o);T=`<div>${o.f?`<span class="sign">${esc(o.f)}</span> `:''}<b>${esc(vk.n)}</b></div>`;
      B=`<p class="big">${o.gs>2?'Jede po ploše':'Stojí'}</p>${vk.d?`<p class="sub">${esc(vk.d)}</p>`:''}
      <div class="grid">${o.gs>2?`<div><small>Rychlost</small><span class="num">${Math.round(o.gs*1.852)} km/h</span></div>`:''}${prov}</div>
      <div class="btns">${fu}</div><p class="note">Skutečné vozidlo letiště s vysílačem ADS-B. Na mapě je pro čitelnost zvětšené.</p>`}
    else{const ty=tyName(o),rt=rtTxt(o),g=[],ai=acInfo(o);
      if(o.ty)g.push(`<div><small>Přesný typ</small><span class="num">${esc(ai&&ai.ty?ai.ty:o.ty)}</span>${ai&&ai.man?`<br><span class="sub" style="display:inline">${esc(ai.man)}, kód ${esc(o.ty)}</span>`:''}</div>`);
      if(o.r)g.push(`<div><small>Imatrikulace</small><span class="num">${esc(o.r)}</span>${ai&&ai.cn?`<br><span class="sub" style="display:inline">${esc(ai.cn)}</span>`:''}</div>`);
      if(ai&&ai.own)g.push(`<div><small>Provozovatel</small>${esc(ai.own)}</div>`);
      {const d=Math.hypot(o.x,o.y)/1000;if(d>2)g.push(`<div><small>Od Ruzyně</small><span class="num">${d<20?d.toFixed(1).replace('.',','):Math.round(d)} km</span></div>`)}
      if(!o.gnd&&o.agl!=null)g.push(`<div><small>Výška nad letištěm</small><span class="num">${Math.round(o.agl/10)*10>0?(Math.round(o.agl/10)*10).toLocaleString('cs')+' m':'těsně nad zemí'}</span>${o.alt!=null&&o.alt!=='g'?`<br><span class="sub" style="display:inline">${Math.round(o.alt).toLocaleString('cs')} ft</span>`:''}</div>`);
      if(o.gs!=null&&o.gs>2)g.push(`<div><small>Rychlost</small><span class="num">${Math.round(o.gs*1.852)} km/h</span><br><span class="sub" style="display:inline">${Math.round(o.gs)} kt</span></div>`);
      g.push(prov);
      T=`<div><span class="sign">${esc(o.f||o.r||'bez znaku')}</span> <b>${esc(alName(o))}</b></div>`;
      B=`<canvas id="acPrev" class="acprev" aria-label="Model letadla ${esc(ty||o.ty||'')}"></canvas>
      <p class="big">${esc(ty||o.ty||'Letadlo')}</p>${routeHTML(o)}
      <span class="badge ${b.k}"><i></i>${esc(b.t)}</span> <span class="sub" style="display:inline">${esc(b.t!==b.p?b.p:'')}${o.sq==='7700'?', nouzový kód 7700':o.sq==='7600'?', bez spojení 7600':''}</span>
      <div class="grid">${g.join('')}</div>
      <div class="btns">${fu}<button data-act="spot">${inLog?'V deníku, zapsat znovu':'Zapsat do deníku'}</button></div>
      ${inLog?`<p class="note">Poprvé spatřeno ${new Date(inLog.first).toLocaleDateString('cs')}, celkem ${inLog.n}×.</p>`:''}${!rt&&o.rt?'<p class="note">Trasu z databáze letů nelze s jistotou spárovat, proto ji neukazujeme.</p>':''}`;if(!o.rtq&&o.f)queueRoute(o)}}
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
      <div class="btns"><button class="pri" data-act="tv">Spustit Tower Mode</button></div><h3>Kam se podívat</h3><div class="btns cams"><button data-act="cam" data-v="panorama">Celé letiště</button><button data-act="cam" data-v="apron">Odbavovací plocha</button><button data-act="cam" data-v="terminal">Terminál 2</button><button data-act="cam" data-v="runway">Dráha</button></div>
      <h3>Nejbližší přílety</h3>${flList(arr.slice(0,4),([m,o])=>fl(o,'za '+Math.max(1,Math.round(m))+' min'),'Na přiblížení teď nikdo není.')}
      <details><summary>ATIS (neoficiální)</summary><p>${atisTxt()}</p><p class="note">Sestaveno z METARu. Skutečný ATIS vysílá ŘLP.</p></details>`}
  else if(v==='weather'){const m=W_;T=`<h2>Počasí na Ruzyni</h2>`;
    B=m?`<p class="big">${esc(wxWord().replace(/^./,c=>c.toUpperCase()))}, ${tC(m.temp)}${m.wspd?`, vítr ${Math.round(m.wspd*1.852)} km/h`:', bezvětří'}</p>
      <div class="grid"><div><small>Vítr</small><span class="num">${m.wspd?(WX.vrb?'proměnlivý':esc(m.wdir)+'°')+' '+esc(m.wspd)+(m.wgst?'G'+esc(m.wgst):'')+' kt':'klid'}</span></div><div><small>Dohlednost</small><span class="num">${WX.vis>=9999?'10 km a více':WX.vis>=1000?(WX.vis/1000).toLocaleString('cs')+' km':WX.vis+' m'}</span></div>
      <div><small>Teplota / rosný bod</small><span class="num">${tC(m.temp)} / ${tC(m.dewp)}</span></div><div><small>Tlak QNH</small><span class="num">${esc(m.altim)} hPa</span></div>
      <div><small>Oblačnost</small>${(m.clouds||[]).map(c=>esc(({FEW:'skoro jasno',SCT:'polojasno',BKN:'oblačno',OVC:'zataženo'}[c.cover]||c.cover))+(c.base?' '+Math.round(c.base*.3048/10)*10+' m':'')).join(', ')||'bez oblačnosti pod 1 500 m'}</div><div><small>Pozorováno</small><span class="num">${new Date(m.obsTime*1000).toLocaleTimeString('cs',{hour:'2-digit',minute:'2-digit'})}</span></div></div>
      <details><summary>Pro piloty: METAR</summary><p class="raw">${esc(m.rawOb)}</p></details><p class="note">Zdroj: METAR LKPR z aviationweather.gov. Déšť, sníh, mlha a mraky na mapě jsou výtvarný výklad těchto dat.</p>`:'<p class="empty">Počasí se načítá.</p>'}
  else if(v==='overview'){const c=counts(),{arr,dep}=lists();T=`<h2>Malá Ruzyně</h2>`;
    B=`<p class="sub">Živé dioráma Letiště Václava Havla${ENGINE==='new'&&DELAY?`, pohyb se zpožděním ${DELAY} s, aby byl plynulý`:''}. ${esc(dayPhase().replace(/^./,x=>x.toUpperCase()))}, dráha ${esc(activeRwy||'24')}.</p><div class="stats"><div><b>${c.g}</b><small>na zemi</small></div><div><b>${c.a}</b><small>ve vzduchu</small></div><div><b>${c.v}</b><small>vozidel</small></div></div>
      <h3>Přilétají</h3>${flList(arr.slice(0,5),([m,o])=>fl(o,'za '+Math.max(1,Math.round(m))+' min'),'Teď nikdo na přiblížení.')}
      <h3>Odlétají</h3>${flList(dep.slice(0,5),([d,o])=>fl(o,d<0?(o.gs>3?'pojíždí':'u brány'):Math.round(o.agl)+' m'),'Teď nikdo neodlétá.')}
      <div class="btns"><button data-act="postcard">Pohlednice z tohoto pohledu</button></div>
      <p class="note">Klepněte na letadlo, terminál, věž nebo počasí. Věž v doku spustí Tower Mode.${navigator.standalone===false?' Na plochu: Sdílet, Přidat na plochu.':''}</p>
      <p class="note">Letadla a vozidla s majákem: <a href="https://adsb.fi" target="_blank" rel="noopener">adsb.fi</a>. Trasy: <a href="https://www.adsbdb.com" target="_blank" rel="noopener">adsbdb</a>. Počasí: <a href="https://aviationweather.gov" target="_blank" rel="noopener">AWC</a>. Mapa © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>. Odbavovací technika, autobusy a vozíky bez štítku jsou ilustrační, ne skutečný provoz. Skutečná vozidla s vysílačem mají štítek a dají se otevřít. Neslouží k navigaci.</p>`}
  else if(v==='log'){const items=Object.values(LOG).sort((a,b)=>b.last-a.last),types={},als=new Set();for(const e of items){if(e.t)types[e.t]=(types[e.t]||0)+1;if(e.al)als.add(e.al)}
    T=`<h2>Deník pozorování</h2>`;B=items.length?`<div class="stats"><div><b>${items.length}</b><small>letadel</small></div><div><b>${Object.keys(types).length}</b><small>typů</small></div><div><b>${als.size}</b><small>aerolinek</small></div></div>
      <h3>Sbírka typů</h3><div class="types">${Object.entries(types).sort((a,b)=>b[1]-a[1]).map(([t,n])=>`<span class="${Date.now()-(items.find(e=>e.t===t)||{}).first<864e5?'new':''}">${esc(t)}${n>1?' ×'+n:''}</span>`).join('')}</div>
      <h3>Naposledy</h3><ul class="fl">${items.slice(0,40).map(e=>`<li data-h="${esc(e.h)}"><span class="sign">${esc(e.f||e.r)}</span><span class="rt">${esc(e.d||e.t)}<small>${esc([e.r,e.al].filter(Boolean).join(', '))}</small></span><span class="num">${new Date(e.last).toLocaleDateString('cs',{day:'numeric',month:'numeric'})}</span></li>`).join('')}</ul>
      <div class="btns"><button data-act="copylog">Kopírovat deník</button><button data-act="clearlog">${clearArm?'Opravdu smazat?':'Smazat deník'}</button></div>`
      :'<p class="big">Zatím prázdno.</p><p class="sub">Klepněte na letadlo a zapište ho do deníku. Každý nový typ dostane razítko.</p>'}
  if(!(soft&&v==='plane'&&$('shBody').matches(':active'))){$('shT').innerHTML=T;$('shBody').innerHTML=B;if(v==='plane'&&!arg.veh)prevStart(arg);else prevStop()}requestAnimationFrame(()=>{shH=$('sheet').offsetHeight})}
let clearArm=0;
$('shX').onclick=closeSheet;
$('shBody').addEventListener('click',e=>{const a=e.target.closest('[data-act]');if(a){const act=a.dataset.act;
    if(act==='follow'){const o=sheetView.arg;follow=follow===o?null:o;if(follow&&view.s<.35)flyTo(o.dx,o.dy,.5,600);renderSheet()}
    else if(act==='spot')spot(sheetView.arg);
    else if(act==='tv')setTV(true);
    else if(act==='cam'){buzz(6);const v=camView(a.dataset.v);closeSheet();userMoved();applyView(v,2200);moment('cam'+Date.now(),9,esc(v.t),null,3500,0)}
    else if(act==='postcard'){buzz(8);a.disabled=true;postcard().then(()=>{a.disabled=false})}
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
function moment(key,prio,html,o,ttl=60000,cool=1800000){const n=Date.now();if(o&&staleS()>45)return;if(cool&&n-(mSeen.get(key)||0)<cool)return;mSeen.set(key,n);if(MQ.some(m=>m.key===key))return;MQ.push({key,prio,html,h:o?o.h:'',exp:n+ttl});MQ.sort((a,b)=>b.prio-a.prio)}
function pumpM(){const n=Date.now(),el=$('moment');for(let i=MQ.length-1;i>=0;i--)if(MQ[i].exp<n)MQ.splice(i,1);
  if(mOn){if(n<mOn.until)return;el.classList.remove('on');mOn=null;mLast=n;return}
  if(!MQ.length||n-mLast<(MQ[0].prio>=4?3500:15000))return;const m=MQ.shift();mOn={...m,until:n+(m.prio>=9?3200:5200)};el.innerHTML=`<span class="t">${m.html}</span>`;el.dataset.h=m.h;el.classList.add('on')}
setInterval(pumpM,400);
$('moment').addEventListener('click',()=>{const o=AC.get($('moment').dataset.h);$('moment').classList.remove('on');if(mOn)mOn.until=0;if(o){if(tv)setTV(false);select(o)}});
const chip=o=>`<span class="sign">${esc(o.f||o.r)}</span>`;
const eta=o=>Math.max(1,Math.round(Math.hypot(o.x,o.y)/Math.max(60,o.ms)/60));
function onGround(o,kind){if(o.veh||!(o.f||o.r)||Math.hypot(o.x,o.y)>6000)return;const rw=rwyFor(o),ok=!rtBad(o);
  if(kind==='down'){if(mSeen.has('fin'+o.h))return;moment('dn'+o.h,4,`${chip(o)} přistál na dráze ${esc(rw||'')}${ok?` · ${esc(city(o.rt.o))} → Praha`:''}`,o,20000)}
  else moment('up'+o.h,4,`${chip(o)} vzlétl z dráhy ${esc(rw||'')}${ok?` · Praha → ${esc(city(o.rt.d))}`:''}`,o,20000)}
const vehMove=new Map();
function watch(o){const d=Math.hypot(o.x,o.y);
  if(o.veh){if(/^FOLLOW/.test(o.f)){const was=vehMove.get(o.h);const mv=o.gs>6;if(was===false&&mv)moment('fm'+o.h,1,'Follow-me se rozjelo po odbavovací ploše',o,20000,900000);vehMove.set(o.h,mv)}return}
  if((o.k==='wide'||o.k==='quad')&&!o.gnd&&o.dagl<350&&d<6000&&o.vr<-200)moment('fin'+o.h,5,`Na finále je širokotrupý ${esc(tyName(o)||'letoun')} ${chip(o)}`,o,15000);
  if(o.k==='heli'&&d<10000)moment('heli'+o.h,1,`Nad letištěm krouží vrtulník ${chip(o)}`,o,40000);
  if(o.k==='ga'&&!o.gnd&&d<8000)moment('ga'+o.h,0,`Mezi dopravními letadly se proplétá malé ${esc(tyName(o)||'letadlo')} ${chip(o)}`,o,40000);
  if(o.sq==='7700')moment('sq'+o.h,6,`${chip(o)} vysílá nouzový kód 7700`,o,60000,3600000)}
function inbound(o){if(dir(o)!=='arr'||o.gnd)return;const d=Math.hypot(o.x,o.y);if(d<45000&&d>9000)moment('in'+o.h,1,`${chip(o)} letí ${esc(rtTxt(o))}, přistane asi za ${eta(o)} min`,o,90000)}
function phaseMoment(p){const set=sunS.az>180&&Math.abs(sunS.az-244)<25;
  const T={'svítání':'Svítá nad Ruzyní','ráno':'Ráno nad Ruzyní','den':'','zlatá hodinka':set?'Slunce klesá k obzoru':'Zlatá hodinka nad Ruzyní','soumrak':'Soumrak. Rozsvěcují se světla dráhy','noc':'Noc nad Ruzyní'};if(T[p])moment('ph'+p,2,esc(T[p]),null,120000,3*3600000)}
function wxMoments(o){if(WX.snow&&!o.snow)moment('wsn',3,'Nad letištěm začíná sněžit',null,600000,3600000);if(WX.rain&&!o.rain)moment('wra',2,'Na Ruzyni začíná pršet',null,600000,3600000);
  if(WX.fog&&!o.fog)moment('wfg',2,'Přichází mlha, dohlednost klesá',null,600000,3600000);if(WX.ts&&!o.ts)moment('wts',3,'Nad letištěm je bouřka',null,600000,3600000);
  if(!WX.fog&&o.fog)moment('wfg0',1,'Mlha se zvedá',null,600000,3600000)}
// první příběh: ze skutečných dat, bez opakování čísel z hlavičky
function story(){const {arr,dep}=lists();const a=arr.find(([m,o])=>m<15&&!rtBad(o)),dg=dep.find(([d,o])=>d<0&&o.gs>3&&!rtBad(o));
  if(a)return moment('st'+a[1].h,3,`${chip(a[1])} letí ${esc(rtTxt(a[1]))}, přistane asi za ${Math.max(1,Math.round(a[0]))} min`,a[1],30000);
  if(dg)return moment('st'+dg[1].h,3,`${chip(dg[1])} pojíždí k dráze, poletí ${esc(rtTxt(dg[1]))}`,dg[1],30000);
  if(night>.5){let g=0;for(const o of AC.values())if(!o.veh&&o.gnd&&o.gs<2)g++;if(g)moment('stq',2,`Noční Ruzyně. Na zemi stojí ${g} ${g===1?'letadlo':g<5?'letadla':'letadel'}`,null,30000)}}
setInterval(()=>{if(night>.5){let a=0;for(const o of AC.values())if(!o.veh&&!o.gnd&&Math.hypot(o.x,o.y)<30000)a++;if(a===0)moment('quiet',0,'Na nebi nad Ruzyní je teď ticho',null,120000,3*3600000)}},60000);

/* ---------- kompoziční pohledy (art direction kamery) ---------- */
function camView(name){const T2=TERMS.find(t=>t.name==='Terminál 2')||{cx:330,cy:-650},f=fitS(),ar=activeRwy||'24';
  if(name==='panorama')return{cx:G3on?T2.cx-260:-250,cy:G3on?T2.cy+120:-520,s:G3on?Math.max(f.s*1.35,.55):f.s*1.35,rot:-.4,tilt:G3on?.92:1,t:'Panorama letiště'};
  if(name==='terminal')return{cx:T2.cx-80,cy:T2.cy-60,s:G3on?1.5:.95,rot:.55,tilt:1,t:'Život u terminálu'};
  if(name==='runway'){const r=RWY.find(r=>r.ids.includes(ar))||RWY[0];if(!r)return camView('panorama');const end=r.ids[0]===ar?0:1,T=end?r.B:r.A,ux=end?-r.ux:r.ux,uy=end?-r.uy:r.uy,b=Math.atan2(ux,-uy);
    return{cx:T[0]+ux*(G3on?420:650),cy:T[1]+uy*(G3on?420:650),s:G3on?1.05:.36,rot:-b+1.05,tilt:1,t:'Pozorování dráhy '+ar}}
  if(name==='apron'){let x=0,y=0,n=0;for(const o of AC.values())if(!o.veh&&o.gnd&&o.gs<2&&Math.hypot(o.x-T2.cx,o.y-T2.cy)<900){x+=o.x;y+=o.y;n++}if(!n){x=T2.cx-120;y=T2.cy+40;n=1}
    return{cx:x/n,cy:y/n,s:G3on?2.3:1.7,rot:-.95+(panI%2)*.5,tilt:1,t:'Odbavovací plocha'}}
  if(name==='postcard')return{cx:T2.cx+60,cy:T2.cy+20,s:.62,rot:-.8,tilt:1,t:'Noční pohlednice'};
  return camView('panorama')}
function applyView(v,d=2600){flyTo(v.cx,v.cy,v.s,d,true);camTo(v.rot,v.tilt,d)}

/* ---------- Tower Mode: režírovaný živý film ---------- */
let tvT=null,shot=null,tvPause=0,wl=null,lastDir=0,panI=0,capT0=0,camPrev=null;
function tvScore(o){if(o.veh||!(o.f||o.r))return -1;const d=Math.hypot(o.x,o.y);
  if(!o.gnd&&o.dagl<700&&d<9000&&o.vr<-150)return 100-d/300;if(o.gnd&&o.gs>40)return 96;if(!o.gnd&&o.dagl<900&&o.vr>200&&d<5000)return 86;
  if(!o.gnd&&o.dagl<2500&&d<30000&&o.vr<-100)return 60-d/1000;if(o.gnd&&o.gs>6)return 40+(o.seed%10);return -1}
const tvZ=o=>G3on?clamp(Math.min(W,H*1.2)*.46/(lenOf(o)*1.15),.6,7.5)*(o.gnd?1:o.dagl<900?.6:.3):o.gnd?(o.gs>40?.55:1.25):o.dagl<900?.36:.16;let tvAng=0;
const shotLen=o=>{const sc=tvScore(o);return sc>=95?28000:sc>=86?21000:sc>=60?19000:16000};
function cap(html){$('capT').innerHTML=html;capT0=performance.now();$('cap').classList.add('on');$('cap').classList.remove('dim')}
function wideShot(t){const L=night>.5?['panorama','postcard','apron','runway','terminal']:['panorama','apron','terminal','runway'],v=camView(L[panI++%L.length]);
  shot={kind:'wide',t0:t,dur:16000,drift:[(panI%2?1:-1)*4,(panI%3?-1.5:1.5)],spin:(panI%2?1:-1)*.01};tvT=null;follow=null;applyView(v,2800);cap(`Tower Mode<small>${esc(v.t)}</small>`)}
function followShot(o,t){tvT=o;shot={kind:'follow',o,t0:t,dur:shotLen(o),zoom:tvZ(o),orb:(tvAng%2?1:-1)*.035};follow=null;const k3=G3on?[.45,-.5,Math.PI-.7,Math.PI+.75][tvAng++%4]:(o.seed%2?.4:-.4);camTo(-o.dhd*Math.PI/180+k3,G3on?1:o.gnd?.85:1,2200);{const q=lifted(o);flyTo(q[0],q[1],shot.zoom*.6,2200,true)};setTimeout(()=>{if(tv&&shot&&shot.o===o)follow=o},2250);
  cap(`${chip(o)} ${esc(phase(o))}<small>${esc(rtTxt(o)||tyName(o))}</small>`)}
function director(t){if(t<tvPause){return}
  let best=null,bs=-1;for(const o of AC.values()){if(shot&&shot.o===o)continue;const sc=tvScore(o);if(sc>bs){bs=sc;best=o}}
  const over=!shot||t-shot.t0>shot.dur||(shot.kind==='follow'&&(!AC.has(shot.o.h)||tvScore(shot.o)<0||Math.abs(shot.o.dx)>3800||Math.abs(shot.o.dy-LIFT(shot.o.dagl))>2600));
  const urgent=best&&bs>=95&&(!shot||shot.kind==='wide'||(shot.kind==='follow'&&tvScore(shot.o)<86));
  if(urgent&&(!shot||t-shot.t0>4000)){followShot(best,t);return}
  if(over){if(shot&&shot.kind==='follow')wideShot(t);else if(best&&bs>=0)followShot(best,t);else wideShot(t)}
  else if(shot.kind==='follow'&&AC.has(shot.o.h))$('capT').innerHTML=`${chip(shot.o)} ${esc(phase(shot.o))}<small>${esc(rtTxt(shot.o)||tyName(shot.o))}</small>`}
function tvFrame(t,dt){if(t-lastDir>1000){lastDir=t;director(t)}if(t-capT0>6500)$('cap').classList.add('dim');
  if(t<tvPause||!shot||anim)return;
  if(shot.kind==='follow'){view.s*=Math.pow(shot.zoom/view.s,Math.min(1,dt/7000));if(G3on&&!rotAnim&&!RM.matches)view.rot+=shot.orb*dt/1000}
  else if(!RM.matches){panBy(-shot.drift[0]*dt/1000,-shot.drift[1]*dt/1000);if(!rotAnim)view.rot+=shot.spin*dt/1000}}
let userTouchedTV=false;
function tvManual(){userTouchedTV=true;tvPause=performance.now()+15000;shot=null;tvT=null;follow=null;cap('Ruční kamera<small>Tower Mode se za chvíli vrátí k režii</small>')}
async function lock(){try{if(tv&&navigator.wakeLock&&!wl){wl=await navigator.wakeLock.request('screen');wl.addEventListener('release',()=>{wl=null})}}catch(e){}}
function setTV(on){if(tv===on)return;tv=on;document.body.classList.toggle('tv',on);$('tower').setAttribute('aria-pressed',on);
  if(on){closeSheet();camPrev={rot:view.rot,tilt:view.tilt};tvT=null;shot=null;tvPause=0;lastDir=0;lock();buzz(10);try{if(!COARSE&&document.fullscreenEnabled&&!document.fullscreenElement)document.documentElement.requestFullscreen().catch(()=>{})}catch(e){}}
  else{tvT=null;shot=null;follow=null;if(camPrev&&!userTouchedTV)camTo(camPrev.rot,camPrev.tilt,900);userTouchedTV=false;$('cap').classList.remove('on');if(wl){wl.release().catch(()=>{});wl=null}try{if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})}catch(e){}}}
$('capX').onclick=()=>setTV(false);
$('capT').onclick=()=>{const o=tvT;setTV(false);if(o)select(o)};

/* ---------- deník pozorování ---------- */
let LOG={};try{LOG=JSON.parse(localStorage.getItem('spot1')||'{}')}catch(e){}
function saveLog(){try{localStorage.setItem('spot1',JSON.stringify(LOG))}catch(e){}}
function spot(o){const k=o.r||o.h,n=Date.now(),ex=LOG[k],newType=!!o.ty&&!Object.values(LOG).some(e=>e.t===o.ty),al=alName(o),newAl=!!al&&!Object.values(LOG).some(e=>e.al===al);
  if(ex){ex.last=n;ex.n++;ex.f=o.f||ex.f}else LOG[k]={r:o.r||'',h:o.h,t:o.ty||'',d:tyName(o),al,f:o.f||'',first:n,last:n,n:1};saveLog();updHud();
  const st_=$('stamp');st_.innerHTML=newType?`Nový typ<small>${esc(tyName(o)||o.ty)}</small>`:newAl?`Nová aerolinka<small>${esc(al)}</small>`:ex?`Znovu spatřeno<small>${esc(o.r||o.f)}</small>`:`Zapsáno<small>${esc(o.r||o.f)}</small>`;
  st_.classList.remove('on');void st_.offsetWidth;st_.classList.add('on');buzz(newType?[12,40,12]:10);renderSheet()}

/* ---------- pohlednice: čistá scéna bez rozhraní ---------- */
let pcWant=null;
function postcard(){return new Promise(res=>{pcWant=res})}
async function finishPostcard(){const W0=cv.width,H0=cv.height,pad=Math.round(Math.min(W0,H0)*.045),cap=Math.round(Math.max(pad*2.6,90*DPR)),pc=document.createElement('canvas');pc.width=W0+pad*2;pc.height=H0+pad+cap;
  const g=pc.getContext('2d');g.fillStyle='#f6f2e8';g.fillRect(0,0,pc.width,pc.height);g.drawImage((G3on&&G3.R?(render3(performance.now(),0),G3.R.domElement):cv),pad,pad,W0,H0);if(G3on)g.drawImage(cv,pad,pad);g.strokeStyle='rgba(0,0,0,.12)';g.lineWidth=Math.max(1,DPR);g.strokeRect(pad,pad,W0,H0);
  const fs=Math.round(cap*.3),y0=H0+pad;g.textBaseline='middle';g.fillStyle='#1b1f24';g.font=`700 ${fs}px 'Katagami Sans',sans-serif`;g.fillText('Malá Ruzyně',pad,y0+cap*.4);
  const d=new Date(NOW());g.font=`500 ${Math.round(fs*.55)}px 'Katagami Round',sans-serif`;g.fillStyle='#5b6470';
  {const st=`Letiště Václava Havla Praha · ${d.toLocaleDateString('cs')} ${d.toLocaleTimeString('cs',{hour:'2-digit',minute:'2-digit'})}${W_?' · '+tC(W_.temp)+', '+wxWord():''}`;let f2=Math.round(fs*.55);while(f2>8&&(g.font=`500 ${f2}px 'Katagami Round',sans-serif`,g.measureText(st).width>pc.width-pad*2))f2--;g.fillText(st,pad,y0+cap*.74)}
  const sw=fs*2.3,sh=fs*1.15,sx=pc.width-pad-sw,sy=y0+cap*.4-sh/2;g.fillStyle='#121212';g.fillRect(sx,sy,sw,sh);g.strokeStyle='#ffd21f';g.lineWidth=Math.max(2,fs*.07);g.strokeRect(sx,sy,sw,sh);g.fillStyle='#ffd21f';g.font=`700 ${Math.round(fs*.62)}px 'Overpass Mono',monospace`;g.textAlign='center';g.fillText('PRG',sx+sw/2,sy+sh/2+1);
  const blob=await new Promise(r=>pc.toBlob(r,'image/jpeg',.92));if(!blob)return;const file=new File([blob],'mala-ruzyne.jpg',{type:'image/jpeg'});
  if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:'Malá Ruzyně'});return}catch(e){if(e.name==='AbortError')return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='mala-ruzyne.jpg';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);moment('pc'+Date.now(),9,'Pohlednice uložena',null,5000,0)}

/* ---------- klidný režim ---------- */
let lastAct=performance.now(),wasCalm=false;const wake=()=>{lastAct=performance.now();wasCalm=document.body.classList.contains('calm');document.body.classList.remove('calm','watch')};
for(const ev of['pointerdown','wheel','keydown'])addEventListener(ev,wake,{passive:true,capture:true});
setInterval(()=>{if(staleS()>30)updHud();if(!tv&&!sheetView&&performance.now()-lastAct>12000&&!document.body.classList.contains('calm'))document.body.classList.add('calm')},1000);

/* ---------- start ---------- */
let userTouched=false;
resize();updSun();try{if(localStorage.getItem('tilt')!=='0')view.tilt=1}catch(e){view.tilt=1}$('vig').style.opacity=(.12+.6*night).toFixed(2);{const f=fitS();view.s=f.s;view.cx=-425-(f.left/2)/f.s;view.cy=-260-(f.top/2)/f.s}
fetch('/geo.json').then(r=>r.json()).then(g=>{G=g;build(g);stDirty=true;updCompass();if(!userTouched){const c=compose();Object.assign(view,{cx:c.cx,cy:c.cy,s:c.s})}});
metar();poll();requestAnimationFrame(frame);updHud();
setTimeout(()=>{if(!userTouched&&!sel){const c=compose();flyTo(c.cx,c.cy,c.s,1400,true)}story();
  try{if(!localStorage.getItem('hint2')){localStorage.setItem('hint2','1');moment('hint',3,'Klepněte na letadlo, vozidlo nebo budovu',null,9000,0)}}catch(e){}},3200);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){lastT=performance.now();lock();if(updSun())stDirty=true}});
// měření a náhled pro vývoj: ?t=2026-11-30T15:40 a ?wx=snow|rain|fog|ts
/* ---------- 6.0: skutečné 3D (WebGL, three.js r170, MIT) ----------
   Země se kreslí stávajícím 2D kódem do textur (celá deska + ostrý výřez kolem kamery), budovy, stromy, mosty, věž a stožáry jsou skutečná tělesa,
   letadla jsou předrenderované sprity ze 3D modelů (billboard, shora plocha na zemi), stíny budov a stromů z mapy stínů. ?2d vrací starý renderer. */
const WEAK3=!QP.has('hq')&&((navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=3);
(function(){if(QP.has('2d'))return;try{const c=document.createElement('canvas');if(!(c.getContext('webgl2')||c.getContext('webgl')))return}catch(e){return}
  Promise.all([import('/vendor/three.module.min.js'),import('/vendor/jsm/loaders/GLTFLoader.js'),import('/vendor/jsm/loaders/DRACOLoader.js'),import('/vendor/jsm/utils/BufferGeometryUtils.js'),import('/vendor/jsm/geometries/RoundedBoxGeometry.js'),import('/vendor/jsm/environments/RoomEnvironment.js')])
    .then(([m,gl,dr,bu,rb,re])=>{G3.ADD={GLTFLoader:gl.GLTFLoader,DRACOLoader:dr.DRACOLoader,merge:bu.mergeGeometries,RB:rb.RoundedBoxGeometry,Room:re.RoomEnvironment};T3=m}).catch(e=>console.warn('3D nedostupné',e))})();
let DRY=null;function dryPat(){if(DRY)return DRY;const n=document.createElement('canvas');n.width=n.height=512;const q=n.getContext('2d');rs=5151;
  for(let k=0;k<70;k++){const cx=rnd()*512,cy=rnd()*512,m=6+Math.floor(rnd()*16),sp=10+rnd()*26;q.fillStyle=k%3?'rgba(214,186,138,.55)':'rgba(196,176,118,.45)';
    for(let i=0;i<m;i++){const x=cx+(rnd()-.5)*sp*2,y=cy+(rnd()-.5)*sp,r=2+rnd()*9;for(const [ox,oy] of[[0,0],[-512,0],[512,0],[0,-512],[0,512]]){q.beginPath();q.ellipse(x+ox,y+oy,r*1.6,r,0,0,7);q.fill()}}}
  for(let i=0;i<900;i++){q.fillStyle=i%2?'rgba(60,96,30,.18)':'rgba(240,236,190,.22)';q.fillRect(rnd()*512,rnd()*512,1.2,1.2)}
  DRY=sx.createPattern(n,'repeat');try{DRY.setTransform(new DOMMatrix().scale(.6))}catch(e){}return DRY}
function drawChevrons(c,s,Y){if(!G.blast_pad||s<.05)return;c.strokeStyle=Y;c.lineWidth=Math.max(1.4,.8/s);c.lineCap='butt';c.lineJoin='miter';c.beginPath();
  for(const bp of G.blast_pad){const [ax,ay,bx,by]=bp.p;let near=1e9,end=0;for(const r of RWY)for(const E of[r.A,r.B]){const da=Math.hypot(E[0]-ax,E[1]-ay),db=Math.hypot(E[0]-bx,E[1]-by);if(da<near){near=da;end=0}if(db<near){near=db;end=1}}
    const R0=end?[bx,by]:[ax,ay],F0=end?[ax,ay]:[bx,by],L=Math.hypot(F0[0]-R0[0],F0[1]-R0[1]);if(L<10)continue;const ux=(F0[0]-R0[0])/L,uy=(F0[1]-R0[1])/L,nx=-uy,ny=ux,hw=(+bp.width||45)/2-2;
    for(let d=10;d<L-6;d+=18){const x=R0[0]+ux*d,y=R0[1]+uy*d;c.moveTo(x+ux*hw*.7+nx*hw,y+uy*hw*.7+ny*hw);c.lineTo(x,y);c.lineTo(x+ux*hw*.7-nx*hw,y+uy*hw*.7-ny*hw)}}c.stroke()}
function drawHoldSigns(c,s){if(!APM.hs||s<.3)return;const nl=night>.5;for(const [x,y,a] of APM.hs){c.save();c.translate(x,y);c.rotate(a);c.fillStyle=nl?'#6e2a26':'#d8362c';rr(c,-1.7,-.7,3.4,1.4,.3);c.fill();c.fillStyle=nl?'#9a9a9a':'#ffffff';c.fillRect(-1.1,-.12,2.2,.24);c.restore()}}
// celá země v půdorysu (bez výšek), stejné barvy a značení jako 2D, plus nové detaily
const G3COL={grass:['#7db457','#2f4a33'],apron:['#c8b799','#454c58'],twy:['#6b7480','#2c333d'],rwy:['#646d78','#262c35'],urban:['#d6cdbd','#363b44'],road:['#8a919a','#3a4350'],roadC:['#c9c3b5','#3b4652'],wood:['#5d9a45','#22381f'],water:['#7fc1d6','#1e3446'],park:['#a4abb3','#3d4652'],farm:['#c9c27a','#2e3a28'],mark:['#fbfbf8','#b8bcc4'],twyLine:['#f0bc25','#b99a3a']};
const SNOWY={grass:1,farm:1,wood:.6,urban:.7,apron:.35,twy:.15,rwy:.1,road:.4,roadC:.6,park:.5};
const CC=n=>{if(!(G3on&&G3COL[n]))return C(n);let c=mixH(G3COL[n][0],G3COL[n][1],night);if(WX.snow&&SNOWY[n])c=mixH(c,night>.5?'#5a6470':'#eef3f7',SNOWY[n]*.85);return c};
let FELT=null;function feltPat(){if(FELT)return FELT;const n=document.createElement('canvas');n.width=n.height=512;const q=n.getContext('2d');rs=909;
  for(let i=0;i<420;i++){const x=rnd()*512,y=rnd()*512,r=3+rnd()*16;q.fillStyle=rnd()<.5?'rgba(120,175,80,.35)':'rgba(170,205,110,.3)';for(const [ox,oy] of[[0,0],[-512,0],[512,0],[0,-512],[0,512]]){q.beginPath();q.ellipse(x+ox,y+oy,r*1.5,r,rnd()*3,0,7);q.fill()}}
  for(let i=0;i<60;i++){const x=rnd()*512,y=rnd()*512,r=5+rnd()*14;q.fillStyle='rgba(214,196,140,.36)';q.beginPath();q.ellipse(x,y,r*1.8,r,rnd()*3,0,7);q.fill()}
  for(let i=0;i<9000;i++){q.fillStyle=i%2?'rgba(255,255,230,.16)':'rgba(40,90,20,.16)';q.fillRect(rnd()*512,rnd()*512,1,1)}FELT=sx.createPattern(n,'repeat');try{FELT.setTransform(new DOMMatrix().scale(.35))}catch(e){}return FELT}
function slabVar(c,s){if(s<.45||!APM.abox)return;const [x0,y0,x1,y1]=APM.abox,S=7.5,nl=night>.5;c.save();c.clip(P.apron);rs=4321;const lo=Math.floor(x0/S)*S,to=Math.floor(y0/S)*S;
  for(let x=lo;x<x1;x+=S)for(let y=to;y<y1;y+=S){const v=rnd();if(v<.55)continue;c.fillStyle=nl?`rgba(255,255,255,${(v-.55)*.05})`:v>.8?`rgba(255,250,235,${(v-.8)*.5})`:`rgba(110,90,60,${(v-.55)*.18})`;c.fillRect(x,y,S,S)}c.restore()}
function drawGroundPlan(c,s){const lv=LV,lu=LU;LV=[0,0];LU=[0,0];FAST=false;const nl=night>.5;c.lineJoin='round';c.lineCap='round';
  c.save();c.clip(P.board);
  c.fillStyle=WX.snow?CC('farm'):mixH(CC('grass'),nl?'#000000':'#fffbe8',nl?.1:.16);c.fill(P.board);if(!WX.snow&&night<.85){c.save();c.globalAlpha=.5*(1-night);c.fillStyle=dryPat();c.fill(P.board);c.restore()}
  if(night<.5&&!WX.snow&&P.farmV){for(let i=0;i<FARMC.length;i++)fillP(c,P.farmV[i],mixH(FARMC[i],PAL.farm[1],night))}else fillP(c,P.farm,CC('farm'));
  if(s>.06&&!WX.snow){c.save();c.clip(P.farm);c.globalAlpha=.22*(1-night);c.fillStyle=furrowPat();c.fill(P.farm);c.restore()}
  fillP(c,P.urban,CC('urban'));fillP(c,P.grass,CC('grass'));if(night<.85&&!WX.snow){c.save();c.globalAlpha=.55*(1-night);c.fillStyle=feltPat();c.fill(P.grass);c.fill(P.board);c.restore()}
  if(!WX.snow&&night<.85){c.save();c.globalAlpha=.7*(1-night);c.fillStyle=dryPat();c.fill(P.grass);c.restore()}
  fillP(c,P.wood,mixH(CC('wood'),CC('grass'),.35));fillP(c,P.water,CC('water'));
  strokeP(c,P.rail,CC('rail'),2.5,s);
  strokeP(c,P.roadMin,CC('roadC'),8,s);strokeP(c,P.roadMaj,CC('roadC'),16,s);strokeP(c,P.roadMin,CC('road'),6,s);strokeP(c,P.roadMaj,CC('road'),13,s);
  drawParking(c,s);
  const Y=nl?'#9c8640':'#e9b52a',sh=nl?'#3a4656':mixH(ART.pal.apron,'#ffffff',.35);
  fillP(c,P.apron,CC('apron'));slabVar(c,s);if(s>.45&&!WX.snow){c.fillStyle=slabPat(nl);c.fill(P.apron)}
  for(const r of RWY){c.strokeStyle=sh;c.lineWidth=r.w+16;c.lineCap='butt';c.beginPath();c.moveTo(r.A[0],r.A[1]);c.lineTo(r.B[0],r.B[1]);c.stroke()}c.lineCap='round';
  strokeP(c,P.twy,sh,31,s);strokeP(c,P.twy,Y,23.6,s);strokeP(c,P.twy,CC('twy'),22.6,s);
  if(s>.45&&!WX.snow){c.save();c.lineWidth=22.6;c.strokeStyle=slabPat(nl);c.stroke(P.twy);c.restore()}
  fillP(c,P.blast_pad,CC('twy'));drawChevrons(c,s,Y);
  drawRunways(c,s);
  if(s>.12){c.strokeStyle=CC('twyLine');c.lineWidth=Math.max(.6,.8/s);c.stroke(P.twy)}
  drawStands(c,s);drawHoldSigns(c,s);
  if(night>.3){c.save();c.globalCompositeOperation='lighter';const a=.16*night;for(const t of TERMS){const R_=180,g=c.createRadialGradient(t.cx,t.cy,0,t.cx,t.cy,R_);g.addColorStop(0,`rgba(255,190,110,${a})`);g.addColorStop(1,'rgba(255,190,110,0)');c.fillStyle=g;c.fillRect(t.cx-R_,t.cy-R_,2*R_,2*R_)}
    if(LIGHTS.road&&s>.08){const rr_=Math.max(9,5/s)*2.6,sp=glowSprite();c.globalAlpha=.9*night;for(let i=0;i<LIGHTS.road.length;i+=2)c.drawImage(sp,LIGHTS.road[i]-rr_,LIGHTS.road[i+1]-rr_,rr_*2,rr_*2);c.globalAlpha=1}c.restore()
    if(MASTS.length){c.save();c.clip(P.apron);c.globalCompositeOperation='lighter';for(const m of MASTS){const g=c.createRadialGradient(m[0],m[1],0,m[0],m[1],62);g.addColorStop(0,`rgba(255,184,104,${.3*night})`);g.addColorStop(.55,`rgba(255,170,90,${.1*night})`);g.addColorStop(1,'rgba(255,170,90,0)');c.fillStyle=g;c.fillRect(m[0]-62,m[1]-62,124,124)}c.restore()}}
  if(night>.05){c.save();c.globalAlpha=night;const dot=(arr,col,r)=>{c.fillStyle=col;const R=Math.max(r,1.1/s);for(let i=0;i<arr.length;i+=2)c.fillRect(arr[i]-R/2,arr[i+1]-R/2,R,R)};
    dot(LIGHTS.twy,'#39e07a',1.2);dot(LIGHTS.edge,'#fff6d8',1.6);dot(LIGHTS.ctr,'#ffffff',1);dot(LIGHTS.thr,'#3dff6e',1.6);dot(LIGHTS.end,'#ff3b30',1.6);c.restore()}
  if(night>.3){c.save();c.globalCompositeOperation='screen';c.fillStyle=`rgba(70,88,128,${.22*night})`;c.fillRect(-9e4,-9e4,1.8e5,1.8e5);c.restore()}
  c.restore();LV=lv;LU=lu}
const v3=(x,y,h)=>[x,h,y];
function init3D(){const T=T3;G3.T=T;const R=new T.WebGLRenderer({antialias:!WEAK3,powerPreference:'high-performance'});
  R.setPixelRatio(Math.min(window.devicePixelRatio||1,WEAK3?1.5:2));R.setSize(innerWidth,innerHeight);R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=.92;
  R.shadowMap.enabled=!WEAK3;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;
  Object.assign(R.domElement.style,{position:'fixed',left:'0',top:'0',width:'100%',height:'100%',zIndex:'0',pointerEvents:'none'});R.domElement.id='gl';cv.before(R.domElement);
  const S=new T.Scene(),cam=new T.PerspectiveCamera(34,1,1,1e5);cam.matrixAutoUpdate=false;cam.matrixWorldAutoUpdate=false;
  {const pm=new T.PMREMGenerator(R);G3.ENV=pm.fromScene(new G3.ADD.Room(),.04).texture;S.environment=G3.ENV;S.environmentIntensity=.35}
  const hemi=new T.HemisphereLight(0xfff6ea,0x8f8a7a,.5);S.add(hemi);const flood=new T.DirectionalLight(0xffc98a,0);flood.position.set(0,600,-1400);S.add(flood);G3.flood=flood;const sun=new T.DirectionalLight(0xffeed6,1.55);sun.castShadow=!WEAK3;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.6;sun.shadow.radius=3;S.add(sun);S.add(sun.target);
  S.fog=new T.Fog(0xffffff,1000,9000);Object.assign(G3,{R,S,cam,hemi,sun});
  const bb=P.boardBox,mk=(g,m)=>{const o=new T.Mesh(g,m);S.add(o);return o};
  const quad=(x0,y0,x1,y1)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([x0,0,y0,x1,0,y0,x0,0,y1,x1,0,y1],3));g.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,0,0,1,0],2));g.setAttribute('normal',new T.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0],3));g.setIndex([0,2,1,1,2,3]);return g};G3.quad=quad;
  // stůl a podstavec
  G3.table=mk(new T.PlaneGeometry(4e5,4e5).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0xffffff,roughness:.9,envMapIntensity:0}));G3.table.receiveShadow=true;G3.table.position.y=-ART.thick-.5;
  {const sh=new T.Shape(),[x0,y0,x1,y1]=bb,r=520;sh.moveTo(x0+r,-y0);sh.lineTo(x1-r,-y0);sh.quadraticCurveTo(x1,-y0,x1,-y0-r);sh.lineTo(x1,-y1+r);sh.quadraticCurveTo(x1,-y1,x1-r,-y1);sh.lineTo(x0+r,-y1);sh.quadraticCurveTo(x0,-y1,x0,-y1+r);sh.lineTo(x0,-y0-r);sh.quadraticCurveTo(x0,-y0,x0+r,-y0);
    const g=new T.ExtrudeGeometry(sh,{depth:ART.thick-8,bevelEnabled:true,bevelThickness:4,bevelSize:4,bevelSegments:3,curveSegments:12});g.rotateX(-Math.PI/2);g.translate(0,-ART.thick+3.5,0);G3.plinth=mk(g,new T.MeshStandardMaterial({color:0xcfae86,roughness:.5,envMapIntensity:.3}));G3.plinth.receiveShadow=true}
  // země: celá deska + ostrý výřez
  const bw=bb[2]-bb[0],bh=bb[3]-bb[1],MX=WEAK3?2048:4096,p0=Math.min(MX/bw,MX/bh);G3.base={c:document.createElement('canvas'),ppm:p0};G3.base.c.width=Math.ceil(bw*p0);G3.base.c.height=Math.ceil(bh*p0);
  G3.base.tex=new T.CanvasTexture(G3.base.c);G3.base.tex.colorSpace=T.SRGBColorSpace;G3.base.tex.anisotropy=R.capabilities.getMaxAnisotropy();
  G3.baseM=mk(quad(bb[0],bb[1],bb[2],bb[3]),new T.MeshStandardMaterial({map:G3.base.tex,alphaTest:.5,roughness:.95,envMapIntensity:0}));G3.baseM.receiveShadow=true;
  const DS=WEAK3?1536:innerWidth>900?4096:2048;G3.det={c:document.createElement('canvas'),S:0,x0:0,y0:0,ppm:0,key:'',t:0};G3.det.c.width=G3.det.c.height=DS;G3.det.tex=new T.CanvasTexture(G3.det.c);G3.det.tex.colorSpace=T.SRGBColorSpace;G3.det.tex.anisotropy=R.capabilities.getMaxAnisotropy();
  G3.detM=mk(quad(0,0,1,1),new T.MeshStandardMaterial({map:G3.det.tex,transparent:true,depthWrite:false,roughness:.95,envMapIntensity:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));G3.detM.receiveShadow=true;G3.detM.visible=false;G3.detM.renderOrder=1;
  G3.shM=mk(quad(bb[0],bb[1],bb[2],bb[3]),new T.ShadowMaterial({opacity:.2,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));G3.shM.receiveShadow=true;G3.shM.renderOrder=2;G3.shM.visible=false;
  buildBuildings3();buildProps3();G3.planes=new Map();G3.texC=new Map();G3.veh=new Map();G3.gse=new Map();G3.trails=new Map();
  G3.ring=mk(new T.RingGeometry(.86,1,48).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xffd21f,transparent:true,opacity:.9,depthTest:false}));G3.ring.renderOrder=5;G3.ring.visible=false;
  if(!userTouched){view.tilt=.86;view.rot=-.42}
  G3.ready=true;G3on=true;G3.theme='';stDirty=true}
// budovy: vrstvená tělesa se zaoblenými hranami, střechy a stěny podle palety, pás skla jako svítící (neosvětlený) materiál
function buildBuildings3(){const T=G3.T,solid=[],glass=[];
  const shapeOf=b=>{const a=b.pts,sh=new T.Shape();sh.moveTo(a[0],-a[1]);for(let i=2;i<a.length;i+=2)sh.lineTo(a[i],-a[i+1]);return sh};
  const ext=(b,z0,z1,bev)=>{bev=Math.min(bev,(z1-z0)*.3);let g;try{g=new T.ExtrudeGeometry(shapeOf(b),{depth:Math.max(.1,z1-z0-2*bev),bevelEnabled:bev>0,bevelThickness:bev,bevelSize:bev,bevelOffset:-bev,bevelSegments:bev>0?2:0,curveSegments:1})}catch(e){return null}g.rotateX(-Math.PI/2);g.translate(0,z0+bev,0);return g.index?g.toNonIndexed():g};
  // zaoblená deska: bs = poloměr hrany, grow = přesah půdorysu (střecha přečnívá, sklo je zapuštěné)
  const ext2=(b,z0,z1,bs,grow)=>{bs=Math.max(.01,Math.min(bs,(z1-z0)*.45));let g;try{g=new T.ExtrudeGeometry(shapeOf(b),{depth:Math.max(.05,z1-z0-2*bs),bevelEnabled:true,bevelThickness:bs,bevelSize:bs,bevelOffset:grow-bs,bevelSegments:2,curveSegments:1})}catch(e){return null}g.rotateX(-Math.PI/2);g.translate(0,z0+bs,0);return g.index?g.toNonIndexed():g};
  const MULL=[];
  for(const b of BLD){if(b.kind==='twr'||!scr.isPointInPath(P.board,b.cx,b.cy))continue;const h=b.h,big=b.kind==='t'||b.kind==='h',bev=b.kind==='b'?Math.min(1.2,h*.15):b.st==='T2'?3:2.2;
    if(big&&(b.kind==='t'||h>12)){const gt=b.kind==='t'?.83:.7,g1=ext2(b,0,h*.28,.45,-.45),g2=ext2(b,h*.28,h*gt,.01,-.35),g4=ext2(b,h*gt-.3,h*gt+.35,.25,.6),g3=ext2(b,h*gt+.35,h,Math.min(1.2,h*.06),b.kind==='t'?1.3:.6);
      if(g1)solid.push([g1,b,5]);if(g2)glass.push([g2,b]);if(g4)solid.push([g4,b,4]);if(g3)solid.push([g3,b,1]);if(b.kind==='t')MULL.push(b);if(b.st==='T2')solid.push([vaultGeo(b),b,3]);if(b.kind==='h'&&b.area>2500)solid.push([vaultGeo(b,h+Math.min(9,Math.min(b.w,b.d)*.12)),b,3])}
    else{const g=ext(b,0,h,b.st==='T2'?1:bev);if(g)solid.push([g,b,2]);if(b.st==='T2')solid.push([vaultGeo(b),b,3]);if(b.kind==='h'&&b.area>2500)solid.push([vaultGeo(b,h+Math.min(9,Math.min(b.w,b.d)*.12)),b,3])}}
  const merge=(list,withB)=>{let n=0;for(const [g] of list)n+=g.attributes.position.count;const pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Float32Array(n*3),meta=[];let o=0;
    for(const it of list){const g=it[0],p=g.attributes.position.array,q=g.attributes.normal.array;pos.set(p,o*3);nor.set(q,o*3);meta.push([o,g.attributes.position.count,it[1],it[2]]);o+=g.attributes.position.count;g.dispose()}
    const G_=new T.BufferGeometry();G_.setAttribute('position',new T.BufferAttribute(pos,3));G_.setAttribute('normal',new T.BufferAttribute(nor,3));G_.setAttribute('color',new T.BufferAttribute(col,3));G_.computeBoundingSphere();return{g:G_,meta}};
  G3.bS=merge(solid);G3.bG=merge(glass);
  // svislé příčky prosklení terminálů (instancované), jako v hero scéně
  {let n=0;for(const b of MULL)for(const w of b.walls)n+=Math.floor(w[6]/4.5);const im=new T.InstancedMesh(new T.BoxGeometry(.4,1,.45),new T.MeshStandardMaterial({color:0xbfc6cc,roughness:.5}),Math.max(1,n)),m4=new T.Matrix4(),q=new T.Quaternion(),p=new T.Vector3(),sc=new T.Vector3(),Y=new T.Vector3(0,1,0);let k=0;
    for(const b of MULL){const h=b.h,gh=h*(.83-.28);for(const w of b.walls){const c=Math.floor(w[6]/4.5);for(let i=1;i<=c;i++){const f=i/(c+1),x=w[0]+(w[2]-w[0])*f+w[4]*.25,y=w[1]+(w[3]-w[1])*f+w[5]*.25;p.set(x,h*.28+gh/2,y);q.setFromAxisAngle(Y,-Math.atan2(w[3]-w[1],w[2]-w[0]));sc.set(1,gh,1);m4.compose(p,q,sc);im.setMatrixAt(k++,m4)}}}
    im.count=k;im.castShadow=true;G3.S.add(im);G3.mull=im}
  G3.bSm=new T.Mesh(G3.bS.g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.58,envMapIntensity:.4}));G3.bSm.castShadow=G3.bSm.receiveShadow=true;G3.S.add(G3.bSm);
  G3.glD=new T.MeshStandardMaterial({vertexColors:true,roughness:.12,metalness:.25,envMapIntensity:1.1});G3.glN=new T.MeshBasicMaterial({vertexColors:true});G3.bGm=new T.Mesh(G3.bG.g,G3.glD);G3.bGm.castShadow=true;G3.S.add(G3.bGm)}
function colorBuildings3(){const T=G3.T,col=new T.Color(),c2=new T.Color();
  const paint=(M,fn)=>{const pos=M.g.attributes.position.array,nor=M.g.attributes.normal.array,cl=M.g.attributes.color.array;for(const [o,n,b,part] of M.meta){for(let i=o;i<o+n;i++){fn(b,part,nor[i*3+1]>.55,pos[i*3+1]/Math.max(1,b.h),col);cl[i*3]=col.r;cl[i*3+1]=col.g;cl[i*3+2]=col.b}}M.g.attributes.color.needsUpdate=true};
  const STW={T1:['#55707f','#1f2a35'],T4:['#f2f0ea','#3a3d40'],T2p:['#86a9c2','#24303e']};
  paint(G3.bS,(b,part,up,f,out)=>{const rb=b.kind==='t'?ART.term[0]:ART.roofs[b.seed%ART.roofs.length];let roof=mixH(rb,ROOF[b.kind][1],night);if(b.st==='T4')roof=mixH('#f4f2ec','#3c4046',night);if(b.st==='T2')roof=mixH('#eceeee','#3f4249',night);if(WX.snow)roof=mixH(roof,night>.5?'#5a6470':SNOW,.8);
    let wall=b.kind==='t'?mixH(b.st&&STW[b.st]?STW[b.st][0]:'#eef1f2',WALL.t[1],night):mixH(mixH(rb,'#f4efe6',.55),WALL[b.kind][1],night);
    if(part===3){out.setStyle(up?roof:mixH(roof,'#2b3440',.25));return}if(part===5){out.setStyle(mixH('#d9d5cc','#3a4048',night));return}if(part===4){out.setStyle(mixH('#bfc6cc','#2a3038',night));return}if(part===1&&b.kind==='t'){const rc=b.st==='T1'?'#e8e3d8':b.name==='Terminál 3'?'#efe0c2':'#f7f4ed';out.setStyle(mixH(up?rc:mixH(rc,'#000000',.04),'#3c4148',night));return}out.setStyle(up?roof:mixH(wall,'#2a3440',.18*(1-f)))});
  paint(G3.bG,(b,part,up,f,out)=>{const lit=night>.35;out.setStyle(up?(b.kind==='t'?mixH(ART.term[0],ROOF.t[1],night):mixH(ART.roofs[b.seed%ART.roofs.length],ROOF[b.kind][1],night)):lit?mixH(GLASS[1],'#ffefc8',.15):mixH(b.st==='T1'?'#4f7685':b.name==='Terminál 3'?'#8fb7c9':GLASS[0],'#2c4a5c',.25*(1-f)))})}
// stromy, střešní technika, stožáry, věž, mosty
function buildProps3(){const T=G3.T,S=G3.S,m4=new T.Matrix4(),q=new T.Quaternion(),Y=new T.Vector3(0,1,0),sc=new T.Vector3(),ps=new T.Vector3(),col=new T.Color(),bb=P.boardBox;
  {const pos=TREES.pos||[],cap=WEAK3?5000:13000,idx=[];for(let i=0;i<pos.length;i+=3){const x=pos[i],y=pos[i+1];if(x>bb[0]&&x<bb[2]&&y>bb[1]&&y<bb[3])idx.push(i)}const step=Math.max(1,idx.length/cap),N=Math.min(idx.length,cap);
    const im=new T.InstancedMesh(new T.IcosahedronGeometry(1,2),new T.MeshStandardMaterial({color:0xffffff,roughness:.75,envMapIntensity:.3}),N),tr=new T.InstancedMesh(new T.CylinderGeometry(.28,.38,1,6),new T.MeshStandardMaterial({color:0x8a6040,roughness:.8}),N);rs=313;const pal=['#4f8a3c','#6fa84a','#3f7a3a','#8bbf5a','#5d9a45','#a8c95a'];
    for(let k=0;k<N;k++){const i=idx[Math.floor(k*step)],x=pos[i],y=pos[i+1],r=pos[i+2],hed=r<0,a=Math.abs(r)*.75,h=hed?a*.85:a*1.9;ps.set(x,h,y);sc.set(a,(hed?.85:1.15)*a,a);q.setFromAxisAngle(Y,rnd()*6);m4.compose(ps,q,sc);im.setMatrixAt(k,m4);im.setColorAt(k,col.setStyle(pal[(k*7+Math.floor(rnd()*3))%pal.length]));
      ps.set(x,hed?0:h*.42,y);sc.set(1,hed?.01:h*.84,1);m4.compose(ps,q,sc);tr.setMatrixAt(k,m4)}
    im.castShadow=true;im.receiveShadow=true;tr.castShadow=true;S.add(im,tr);G3.trees=im}
  {const U=[],K=[];for(const b of BLD){if(!scr.isPointInPath(P.board,b.cx,b.cy))continue;if(b.units)for(const u of b.units)U.push([u,b]);if(b.sky)for(const s_ of b.sky)K.push([s_,b])}
    const iu=new T.InstancedMesh(new G3.ADD.RB(1,1,1,2,.12),new T.MeshStandardMaterial({color:0xffffff,roughness:.5,envMapIntensity:.3}),Math.max(1,U.length));U.forEach(([u,b],k)=>{const uh=b.kind==='b'?1.6:2.6;ps.set(u[0],b.h+uh/2,u[1]);q.setFromAxisAngle(Y,-u[4]);sc.set(u[2],uh,u[3]);m4.compose(ps,q,sc);iu.setMatrixAt(k,m4)});iu.castShadow=true;S.add(iu);G3.units=iu;
    const ik=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({color:0xffffff}),Math.max(1,K.length));K.forEach(([p,b],k)=>{ps.set(p[0],b.h+.25,p[1]);q.setFromAxisAngle(Y,-b.ang);sc.set(10,.5,3.6);m4.compose(ps,q,sc);ik.setMatrixAt(k,m4)});S.add(ik);G3.sky=ik}
  {const im=new T.InstancedMesh(new T.CylinderGeometry(.3,.4,24,6),new T.MeshLambertMaterial({color:0x8a939c}),Math.max(1,MASTS.length)),il=new T.InstancedMesh(new T.BoxGeometry(3.4,.9,1.6),new T.MeshBasicMaterial({color:0xffffff}),Math.max(1,MASTS.length));
    MASTS.forEach((m,k)=>{ps.set(m[0],12,m[1]);q.identity();sc.set(1,1,1);m4.compose(ps,q,sc);im.setMatrixAt(k,m4);ps.set(m[0],24.3,m[1]);m4.compose(ps,q,sc);il.setMatrixAt(k,m4)});im.castShadow=true;S.add(im);S.add(il);G3.lamps=il;
    {const g=new T.BufferGeometry(),p=[];for(const m of MASTS)p.push(m[0],24.6,m[1]);g.setAttribute('position',new T.Float32BufferAttribute(p,3));G3.glow=new T.Points(g,new T.PointsMaterial({map:glowTex(),color:0xffe0a8,size:26,sizeAttenuation:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));G3.glow.visible=false;S.add(G3.glow)}}
  {const b=BLD.find(q_=>q_.kind==='twr');if(b){const g=new T.Group(),cy=(r0,r1,h,y,mat,n=20)=>{const m=new T.Mesh(new T.CylinderGeometry(r0,r1,h,n),mat);m.position.y=y+h/2;m.castShadow=true;m.receiveShadow=true;g.add(m);return m};
    G3.twMat={sh:new T.MeshStandardMaterial({color:0xe3e1db,roughness:.55,envMapIntensity:.3}),ring:new T.MeshStandardMaterial({color:0xe9e7e1,roughness:.5}),gl:new T.MeshStandardMaterial({color:0x6fa9bd,roughness:.12,metalness:.25,envMapIntensity:1.1,emissive:0xb9fae4,emissiveIntensity:0}),cap:new T.MeshStandardMaterial({color:0x46525e,roughness:.5}),wh:new T.MeshStandardMaterial({color:0xf6f4ef,roughness:.45})};
    cy(3,4.2,44,0,G3.twMat.sh);cy(5.8,3.2,3.6,44,G3.twMat.ring);cy(7,6.5,1.2,47.6,G3.twMat.wh,24);cy(7.9,6.6,6.4,48.8,G3.twMat.gl,12);cy(8.5,8.5,1.1,55.2,G3.twMat.cap,24);cy(.35,.35,6,56.3,G3.twMat.sh,8);
    const rad=new T.Mesh(new G3.ADD.RB(7.4,.6,1.2,2,.25),G3.twMat.wh);rad.position.y=59.6;rad.castShadow=true;g.add(rad);G3.radar=rad;
    const ao=new T.Mesh(new T.PlaneGeometry(26,26).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:blobTex(),transparent:true,opacity:.5,depthWrite:false}));ao.position.y=.15;g.add(ao);g.position.set(b.cx,0,b.cy);S.add(g)}}
  G3.br=[];const RB=G3.ADD.RB,bm={t:new T.MeshStandardMaterial({color:0xeef0f2,roughness:.42,envMapIntensity:.4}),d:new T.MeshStandardMaterial({color:0xa9b2bb,roughness:.5}),g:new T.MeshStandardMaterial({color:0x6fa9bd,roughness:.12,metalness:.25,envMapIntensity:1.1,emissive:0xffcf8a,emissiveIntensity:0}),k:new T.MeshStandardMaterial({color:0x3a4048,roughness:.7}),b:new T.MeshStandardMaterial({color:0x2e3338,roughness:.8})};G3.brM=bm;
  const gT1=new RB(1,3.1,3.8,2,.5),gT2=new RB(1,2.8,3.4,2,.45),gG1=new RB(1,.9,3.86,2,.3),gG2=new RB(1,.8,3.46,2,.3),gCab=new RB(3.4,3.6,4.4,2,.6),gBel=new RB(1.2,3.2,3.6,2,.5),gAx=new RB(3.2,.8,1.2,2,.3),gW=new T.CylinderGeometry(.55,.55,.5,16).rotateZ(Math.PI/2);
  for(const b of BRIDGES){const rot=new T.Mesh(new T.CylinderGeometry(3.3,3.3,6.4,24),bm.t);rot.position.set(b.g[0],3.6,b.g[1]);const o={b,rot,t1:new T.Mesh(gT1,bm.t),t2:new T.Mesh(gT2,bm.t),g1:new T.Mesh(gG1,bm.g),g2:new T.Mesh(gG2,bm.g),cab:new T.Mesh(gCab,bm.d),bel:new T.Mesh(gBel,bm.b),leg:new T.Mesh(new T.CylinderGeometry(.3,.3,3.2,8),bm.k),ax:new T.Mesh(gAx,bm.k),w1:new T.Mesh(gW,bm.b),w2:new T.Mesh(gW,bm.b)};
    for(const k of['rot','t1','t2','cab','bel','leg','ax','w1','w2']){o[k].castShadow=true;o[k].receiveShadow=true;S.add(o[k])}S.add(o.g1,o.g2);G3.br.push(o)}}
function place3Bridges(){for(const x of G3.br){const b=x.b,dx=b.cur[0]-b.g[0],dy=b.cur[1]-b.g[1],L=Math.max(4,Math.hypot(dx,dy)),ux=dx/L,uy=dy/L,a=-Math.atan2(dy,dx),H=4.4,L1=Math.min(L-3,L*.56),L2=Math.max(1,L-L1-1);
  const seg=(m,gm,s0,len)=>{const cx=b.g[0]+ux*(s0+len/2),cz=b.g[1]+uy*(s0+len/2);m.position.set(cx,H,cz);m.rotation.set(0,a,0);m.scale.set(len,1,1);gm.position.set(cx,H+.55,cz);gm.rotation.set(0,a,0);gm.scale.set(len*.98,1,1)};
  seg(x.t1,x.g1,2.8,L1);seg(x.t2,x.g2,2.8+L1-.6,L2+.6);x.cab.position.set(b.cur[0],H,b.cur[1]);x.cab.rotation.y=a;x.bel.position.set(b.cur[0]+ux*2.1,H,b.cur[1]+uy*2.1);x.bel.rotation.y=a;
  const lx=b.g[0]+ux*L*.72,lz=b.g[1]+uy*L*.72;x.leg.position.set(lx,2.2,lz);x.ax.position.set(lx,.7,lz);x.ax.rotation.y=a+Math.PI/2;const px=-uy*1.3,pz=ux*1.3;x.w1.position.set(lx+px,.55,lz+pz);x.w2.position.set(lx-px,.55,lz-pz);x.w1.rotation.y=x.w2.rotation.y=a+Math.PI/2}}
function theme3(){const T=G3.T,n=night,nl=n>.5,lit=n>.35,ovc=WX.cover>=4||WX.fog,bg=mixH(ovc?'#dfdcd6':'#e9e1d3','#0f1522',n);G3.S.background=new T.Color(bg);G3.S.fog.color.setStyle(bg);G3.table.material.color.setStyle(mixH('#e4dccd','#1b2230',n));G3.plinth.material.color.setStyle(mixH('#cfae86','#3a3226',n));
  // světlo podle počasí: zataženo = měkké, téměř bez stínů; jasno = slunce; noc = měsíc a světla plochy
  const sunK=clamp(sunS.el/10,0,1)*(1-n)*(ovc?.35:1);G3.hemi.intensity=(ovc?.85:.5)*(1-n)+.5*n;G3.hemi.color.setStyle(mixH('#fff6ea','#9fb4ff',n));G3.hemi.groundColor.setStyle(mixH('#8f8a7a','#202838',n));
  G3.sun.intensity=1.55*sunK+.22*n;G3.sun.color.setStyle(n>.5?'#a9bfff':golden>.2?'#ffcf98':'#ffeed6');G3.flood.intensity=.55*n;G3.R.toneMappingExposure=.92+.33*n;G3.S.environment=nl?null:G3.ENV;
  G3.bGm.material=lit?G3.glN:G3.glD;{const wet=WX.rain||WX.ts;for(const m of[G3.baseM.material,G3.detM.material]){m.roughness=wet?.55:.95;m.envMapIntensity=wet?.35:0}}if(G3.glow)G3.glow.visible=lit;
  G3.trees.material.color.setStyle(WX.snow?'#dfe6ea':'#ffffff');G3.units.material.color.setStyle(nl?'#3a4048':'#e8ebee');if(G3.mull)G3.mull.material.color.setStyle(nl?'#2a3038':'#bfc6cc');G3.sky.material.color.setStyle(lit?'#ffcf8a':'#bcd9e4');G3.lamps.material.color.setStyle(lit?'#fff1cf':'#6f777f');
  if(G3.twMat){G3.twMat.gl.emissiveIntensity=lit?1.2:0;G3.twMat.gl.color.setStyle(lit?'#1e3a35':'#6fa9bd');G3.twMat.sh.color.setStyle(nl?'#3b4450':'#e3e1db')}
  G3.brM.t.color.setStyle(nl?'#4d5560':'#eef0f2');G3.brM.d.color.setStyle(nl?'#3b434d':'#a9b2bb');G3.brM.g.emissiveIntensity=lit?1.1:0;G3.brM.g.color.setStyle(lit?'#3b2a18':'#6fa9bd');
  colorBuildings3();G3.R.shadowMap.needsUpdate=true}
function paintBase3(){const B=G3.base,c=B.c.getContext('2d'),bb=P.boardBox;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,B.c.width,B.c.height);c.setTransform(B.ppm,0,0,B.ppm,-bb[0]*B.ppm,-bb[1]*B.ppm);drawGroundPlan(c,B.ppm);B.tex.needsUpdate=true}
function paintDetail3(cx,cy,S_){const D_=G3.det,c=D_.c.getContext('2d'),ppm=D_.c.width/S_,x0=cx-S_/2,y0=cy-S_/2;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,D_.c.width,D_.c.height);c.setTransform(ppm,0,0,ppm,-x0*ppm,-y0*ppm);drawGroundPlan(c,ppm);
  D_.tex.needsUpdate=true;Object.assign(D_,{S:S_,x0,y0,ppm,cx,cy});G3.detM.position.set(x0,0,y0);G3.detM.scale.set(S_,1,S_);G3.detM.visible=true}
function texFor(cnv){let t=G3.texC.get(cnv);if(t){G3.texC.delete(cnv);G3.texC.set(cnv,t);return t}t=new G3.T.CanvasTexture(cnv);t.colorSpace=G3.T.SRGBColorSpace;t.anisotropy=4;G3.texC.set(cnv,t);if(G3.texC.size>200){const [k,v]=G3.texC.entries().next().value;v.dispose();G3.texC.delete(k)}return t}
let flatQ=null;function flatQuad(){if(flatQ)return flatQ;const T=G3.T,g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.5,0,-.5,.5,0,-.5,-.5,0,.5,.5,0,.5],3));g.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,0,0,1,0],2));g.setIndex([0,2,1,1,2,3]);return flatQ=g}
/* ---------- 5.0: letadla jako skutečné 3D modely (FR24/FlightGear GPLv2, Draco), skutečné livreje FlightGear ----------
   Šablona na typ: normalizace os (příď -z, podvozek y=0), sloučení do pár dávek podle materiálu; varianta na livrej; instance sdílí geometrii. */
const atStand=o=>{if(o.atSt!==undefined&&o.atStT>performance.now()-3000)return o.atSt;o.atStT=performance.now();return o.atSt=STANDS.some(st=>Math.hypot(st.p[0]-o.dx,st.p[1]-o.dy)<32)};
const LIV3={a320:['WZZ','EZY','AFR','VLG','DLH','AUA','CSA','SWR','BAW','EIN','FIN','IBE','AEE'],a319:['EZY','AFR','AUA','DLH','TAP'],a321:['WZZ','AEE'],b738:['RYR','KLM','THY','TRA','EXS'],cs300:['BTI','SWR'],cs100:['SWR'],e170:['LOT'],e190:['KLM','CLH','HOP','KLC','LOT'],b773:['UAE','QTR','THY']};
const ENG3=new Set(['cs300|BTI','cs300|SWR','cs100|SWR']);
const LAL3={WMT:'WZZ',WUK:'WZZ',WAZ:'WZZ',EJU:'EZY',EZS:'EZY',RUK:'RYR',LDM:'AUA',TVF:'TRA',KLC:'KLM',CLH:'DLH',DLA:'DLH',SWU:'SWR',EDW:'SWR'};
function livFor(code,p3){const L=LIV3[code];if(!L)return null;if(L.includes(p3))return p3;const a=LAL3[p3];if(a&&L.includes(a))return a;if(p3==='CLH'&&L.includes('DLH'))return'DLH';return null}
// stylizované livreje (dočasné, dokud nejsou skutečné): barvy ocasu, břicha, znak na ocasu, nápis na trupu; bez cizích log
const PL3={TVS:{t:['#1b2a5c','#1b2a5c','#f58220','#1b2a5c'],s:[.38,.58,.7],n:'smartwings',c:'#1b2a5c',e:'#00a3ad',w:'#00a3ad',wl:'#f58220'},QS:{t:['#1b2a5c','#1b2a5c','#f58220','#1b2a5c'],s:[.38,.58,.7],n:'smartwings',c:'#1b2a5c',e:'#00a3ad',w:'#00a3ad',wl:'#f58220'},CSA:{t:['#1d3f8f','#d6202f'],s:[.55,1],n:'CZECH AIRLINES',c:'#1d3f8f'},EWG:{t:['#7a0e3a'],n:'eurowings',c:'#7a0e3a'},EWL:{t:['#7a0e3a'],n:'eurowings',c:'#7a0e3a'},
  DLH:{t:['#0a1d3d'],m:1,mc:'#f9b000',n:'Lufthansa',c:'#0a1d3d'},CLH:{t:['#0a1d3d'],m:1,mc:'#f9b000',n:'Lufthansa',c:'#0a1d3d'},SWR:{t:['#e2001a'],m:2,mc:'#ffffff',n:'SWISS',c:'#e2001a'},AUA:{t:['#e2001a','#ffffff','#e2001a'],s:[.42,.62],n:'Austrian',c:'#e2001a'},
  SAS:{t:['#000f3c'],n:'SAS',c:'#000f3c'},PGT:{t:['#ffd200','#e5007d'],s:[.6,1],n:'Pegasus',c:'#58595b'},WZZ:{t:['#2a2a6c','#c6007e'],s:[.45,1],n:'wizzair.com',c:'#2a2a6c',b:'#c6007e'},WMT:{t:['#2a2a6c','#c6007e'],s:[.45,1],n:'wizzair.com',c:'#2a2a6c'},
  RYR:{t:['#073590'],n:'RYANAIR',c:'#073590',b:'#073590'},EZY:{t:['#ff6600'],n:'easyJet',c:'#ff6600'},KLM:{t:['#00a1de'],n:'KLM',c:'#00a1de',b:'#00a1de'},THY:{t:['#c8102e'],m:1,mc:'#ffffff',n:'TURKISH AIRLINES',c:'#0a1d3d'},
  QTR:{t:['#5c0632'],n:'QATAR',c:'#5c0632'},UAE:{t:['#2a7d2e','#ffffff','#1b1b1b','#d71921'],s:[.25,.5,.75],n:'Emirates',c:'#a37b2c'},BTI:{t:['#c4d600'],n:'airBaltic',c:'#3b3f44'},LOT:{t:['#11397e'],n:'LOT',c:'#11397e'},
  ENT:{t:['#e95d0f'],n:'Enter Air',c:'#3b3f44'},BAW:{t:['#0b2a5b','#d40e14','#ffffff'],s:[.35,.6],n:'BRITISH AIRWAYS',c:'#0b2a5b'},AFR:{t:['#ffffff','#002157','#ffffff','#e1001a'],s:[.12,.26,.4],n:'AIRFRANCE',c:'#002157'},
  TRA:{t:['#00d66c'],n:'transavia',c:'#00a35a'},VLG:{t:['#ffc800'],n:'vueling',c:'#58595b'},FIN:{t:['#0b1560'],n:'FINNAIR',c:'#0b1560'},AEE:{t:['#1c2f6b'],n:'AEGEAN',c:'#1c2f6b'},ELY:{t:['#0b2a5b'],n:'EL AL',c:'#0b2a5b'},
  ETD:{t:['#c6a062'],n:'ETIHAD',c:'#8c6a3a'},KAL:{t:['#1f63b6'],n:'KOREAN AIR',c:'#1f63b6'},TAP:{t:['#00a0de','#e4002b'],s:[.55,1],n:'TAP',c:'#00a0de'},IBE:{t:['#d7192d','#ffcc00'],s:[.55,1],n:'IBERIA',c:'#d7192d'},EIN:{t:['#00805a'],n:'Aer Lingus',c:'#00805a'},
  VOE:{t:['#e4003a'],n:'volotea',c:'#e4003a'},TOM:{t:['#00a0df'],n:'TUI',c:'#d2001e'},SXS:{t:['#f5a623','#d0021b'],s:[.5,1],n:'SunExpress',c:'#d0021b'},ICE:{t:['#00205b'],n:'ICELANDAIR',c:'#00205b'},MSR:{t:['#00265d'],n:'EGYPTAIR',c:'#00265d'}};
const TTX={};function titleTex(txt,col){const k=txt+col;if(TTX[k])return TTX[k];const c=document.createElement('canvas');c.width=1024;c.height=128;const q=c.getContext('2d');let f=96;q.font=`800 ${f}px 'Katagami Sans',system-ui,sans-serif`;
  while(q.measureText(txt).width>980&&f>30){f-=4;q.font=`800 ${f}px 'Katagami Sans',system-ui,sans-serif`}q.fillStyle=col;q.textAlign='center';q.textBaseline='middle';q.fillText(txt,512,66);const t=new G3.T.CanvasTexture(c);t.colorSpace=G3.T.SRGBColorSpace;t.anisotropy=4;return TTX[k]=t}
PL3.TVP=PL3.TVQ=PL3.TVL=PL3.TVS;
function schemeFor(o){const p3=(o.f||'').slice(0,3);if(p3==='CSA'&&/^B(7|3)/.test(o.ty||''))return PL3.TVS;if(PL3[p3])return PL3[p3];const l=scheme(o);const nm=o.rt&&o.rt.al&&o.rt.al.length<=16?o.rt.al:(typeof alName==='function'?alName(o):'')||'';if(!l)return nm?{t:['#c9d0d6'],n:nm,c:'#3b4652'}:null;
  const t=l.tail.map(b=>b[1]),s=l.tail.slice(1).map(b=>b[0]);return{t,s,n:nm&&nm.length<=18?nm:'',c:t.find(c=>c.toLowerCase()!=='#ffffff')||'#3b4652',b:l.belly}}
function paintMat(mat,tpl,sc){const T=G3.T,V=c=>new T.Color(c);const t=sc.t.map(V);while(t.length<4)t.push(t[t.length-1]);const s=(sc.s||[]).slice();while(s.length<3)s.push(2);
  const U={uL:{value:tpl.L},uFT:{value:tpl.FT},uFB:{value:tpl.FB},uHH:{value:tpl.HH},uFZ:{value:tpl.finZ},uFY:{value:tpl.finY},uFR:{value:tpl.finR},uT0:{value:t[0]},uT1:{value:t[1]},uT2:{value:t[2]},uT3:{value:t[3]},uS:{value:new T.Vector3(s[0],s[1],s[2])},
    uB:{value:V(sc.b||'#ffffff')},uBO:{value:sc.b?1:0},uE:{value:V(sc.e||'#ffffff')},uEO:{value:sc.e?1:0},uW:{value:V(sc.w||'#ffffff')},uWO:{value:sc.w?1:0},uWL:{value:V(sc.wl||'#ffffff')},uWLO:{value:sc.wl?1:0},uSP:{value:tpl.SP},uM:{value:sc.m||0},uMC:{value:V(sc.mc||'#ffffff')},uTi:{value:sc.n?titleTex(sc.n,sc.c||'#333'):null},uTO:{value:sc.n?1:0}};
  mat.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);sh.vertexShader='varying vec3 vOP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvOP=position;');
    sh.fragmentShader='varying vec3 vOP;uniform float uL,uFT,uFB,uHH,uFZ,uFY,uFR,uBO,uM,uTO,uEO,uWO,uWLO,uSP;uniform vec3 uT0,uT1,uT2,uT3,uB,uMC,uS,uE,uW,uWL;uniform sampler2D uTi;\n'+sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      {float D=uFT-uFB,zf=(vOP.z+uL*.5)/uL;
       if(uBO>.5&&vOP.y<uFB+D*.3&&abs(vOP.x)<D*.62&&zf>.06&&zf<.9)diffuseColor.rgb=uB;
       if(uEO>.5&&abs(vOP.x)>D*.75&&abs(vOP.x)<uSP*.4&&vOP.y<uFB+D*.55&&zf<.5)diffuseColor.rgb=uE;
       if(uWO>.5&&abs(vOP.x)>D*.2&&abs(vOP.x)<D*.62&&zf>.1&&zf<.86&&abs(vOP.y-(uFB+D*.6))<D*.045)diffuseColor.rgb=uW;
       if(uWLO>.5&&abs(vOP.x)>uSP*.47)diffuseColor.rgb=uWL;
       if(vOP.y>uFT-D*.05&&zf>.58&&abs(vOP.x)<D*.45){float f=clamp((vOP.y-uFT)/max(.1,uHH-uFT),0.,1.);vec3 c=f<uS.x?uT0:f<uS.y?uT1:f<uS.z?uT2:uT3;
         vec2 d=vec2(vOP.z-uFZ,vOP.y-uFY);if(uM>.5&&uM<1.5&&length(d)<uFR)c=uMC;if(uM>1.5&&((abs(d.x)<uFR*.95&&abs(d.y)<uFR*.32)||(abs(d.x)<uFR*.32&&abs(d.y)<uFR*.95)))c=uMC;diffuseColor.rgb=c;}
       if(uTO>.5&&abs(vOP.x)>D*.22&&zf>.2&&zf<.6){float v=(vOP.y-(uFB+D*.55))/(D*.3);if(v>0.&&v<1.){float u=(zf-.2)/.4;if(vOP.x>0.)u=1.-u;vec4 tc=texture2D(uTi,vec2(1.-u,v));diffuseColor.rgb=mix(diffuseColor.rgb,tc.rgb,tc.a);}}}`)};
  mat.customProgramCacheKey=()=>'liv3';return mat}
const MT={},MV={};let GLL=null;
function gltfL(){if(GLL)return GLL;const d=new G3.ADD.DRACOLoader().setDecoderPath('/vendor/jsm/libs/draco/');return GLL=new G3.ADD.GLTFLoader().setDRACOLoader(d)}
function modelTpl(code){const m=MT[code];if(m)return m.ok?m:null;MT[code]={ok:false};gltfL().loadAsync('/m3/'+code+'.glb').then(g=>{try{MT[code]=normTpl(g.scene)}catch(e){console.warn('model',code,e);MT[code]={ok:false,err:1}}}).catch(()=>{MT[code]={ok:false,err:1}});return null}
function normTpl(raw){const T=G3.T,v=new T.Vector3();raw.updateMatrixWorld(true);const box=new T.Box3().setFromObject(raw),sz=box.getSize(new T.Vector3()),c=box.getCenter(new T.Vector3());
  const dims=[sz.x,sz.y,sz.z],up=dims.indexOf(Math.min(...dims)),piv=new T.Group();piv.add(raw);raw.position.set(-c.x,-box.min.y,-c.z);const rot=new T.Group();rot.add(piv);if(up===2)piv.rotation.x=-Math.PI/2;else if(up===0)piv.rotation.z=Math.PI/2;rot.updateMatrixWorld(true);
  const each=(st,fn)=>rot.traverse(n=>{if(n.isMesh){const p=n.geometry.attributes.position;for(let i=0;i<p.count;i+=st){v.fromBufferAttribute(p,i).applyMatrix4(n.matrixWorld);fn(v.x,v.y,v.z)}}});
  let hm=-1e9;each(3,(x,y)=>{if(y>hm)hm=y});let fx=0,fz=0,fn=0;each(3,(x,y,z)=>{if(y>hm*.78){fx+=x;fz+=z;fn++}});fx/=fn;fz/=fn;
  if(Math.abs(fx)>Math.abs(fz))rot.rotation.y=fx>0?Math.PI/2:-Math.PI/2;else rot.rotation.y=fz>0?0:Math.PI;rot.updateMatrixWorld(true);
  const X=[],Y=[],Z=[];each(1,(x,y,z)=>{X.push(x);Y.push(y);Z.push(z)});const pct=(a,p)=>{a.sort((x,y)=>x-y);return a[Math.min(a.length-1,Math.max(0,Math.floor(a.length*p)))]};
  const bx=[pct(X,.001),pct(X,.999)],by=[pct(Y,.001),pct(Y,.999)],bz=[pct(Z,.001),pct(Z,.999)];const root=new T.Group();root.add(rot);rot.position.set(-(bx[0]+bx[1])/2,-by[0],-(bz[0]+bz[1])/2);root.updateMatrixWorld(true);
  const groups=new Map();let maxW=0;root.traverse(n=>{if(!n.isMesh)return;const b=new T.Box3().setFromObject(n);if(b.min.y>by[1]-by[0]+1||b.max.y<-1||b.min.x>bx[1]-(bx[0]+bx[1])/2+1||b.max.x<bx[0]-(bx[0]+bx[1])/2-1)return;
    for(const [gi,mat] of (Array.isArray(n.material)?n.material:[n.material]).entries()){let g=n.geometry.clone();if(Array.isArray(n.material)){const gr=n.geometry.groups[gi];if(!gr)continue;g=g.index?g.toNonIndexed():g;const sub=new T.BufferGeometry();for(const k of['position','normal','uv']){const a=g.attributes[k];if(a)sub.setAttribute(k,new T.BufferAttribute(a.array.slice(gr.start*a.itemSize,(gr.start+gr.count)*a.itemSize),a.itemSize))}g=sub}
      g.applyMatrix4(n.matrixWorld);if(g.index)g=g.toNonIndexed();if(!g.attributes.normal)g.computeVertexNormals();const tw=(mat.userData&&mat.userData.texW)||0,tex=!!mat.map&&tw>0&&g.attributes.uv;for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal'&&!(tex&&k==='uv'))g.deleteAttribute(k);
      const col=mat.color?mat.color.getHex():0xffffff,key=tex?'t'+tw:'c'+col;if(tex)maxW=Math.max(maxW,tw);if(!groups.has(key))groups.set(key,{tw:tex?tw:0,col,geos:[]});groups.get(key).geos.push(g)}});
  const parts=[];for(const [k,gr] of groups){const geo=G3.ADD.merge(gr.geos,false);if(geo){geo.computeBoundingSphere();parts.push({geo,tw:gr.tw,col:gr.col})}}
  const L=bz[1]-bz[0],HH=by[1]-by[0];let FT=-1e9,FB=1e9;for(const p of parts){const a=p.geo.attributes.position.array;for(let i=0;i<a.length;i+=3){if(Math.abs(a[i+2])<L*.3&&Math.abs(a[i])<.6){if(a[i+2]<L*.22&&a[i+1]>FT)FT=a[i+1];if(a[i+1]<FB)FB=a[i+1]}}}
  if(FT<0){FT=HH*.45;FB=HH*.2}let qz=0,qy=0,qn=0;for(const p of parts){const a=p.geo.attributes.position.array;for(let i=0;i<a.length;i+=3)if(a[i+1]>FT+.5&&a[i+2]>0){qz+=a[i+2];qy+=a[i+1];qn++}}
  return{ok:true,parts,maxW,L,SP:bx[1]-bx[0],HH,FT,FB,finZ:qn?qz/qn:L*.4,finY:qn?qy/qn:(FT+HH)/2,finR:Math.max(.6,(HH-FT)*.28)}}
const LTX={};function livTex(code,al){const k=code+'-'+al;if(LTX[k])return LTX[k];const t=new G3.T.TextureLoader().load('/m3/'+k+'.webp');t.flipY=false;t.colorSpace=G3.T.SRGBColorSpace;t.anisotropy=8;return LTX[k]=t}
function variant(code,tpl,al,sk,sc){const k=code+'|'+(al||'-')+'|'+(al?'':sk||'');if(MV[k])return MV[k];const T=G3.T,mats=tpl.parts.map(p=>{if(p.tw&&al){const t=p.tw===tpl.maxW?livTex(code,al):(ENG3.has(code+'|'+al)&&p.tw===1024?livTex(code,al+'-eng'):null);if(t)return new T.MeshStandardMaterial({map:t,roughness:.4,metalness:.05,envMapIntensity:.45})}
    const c=new T.Color(p.tw?0xf4f3ef:p.col),hsl={};c.getHSL(hsl);if(hsl.l<.12)c.setHSL(hsl.h,hsl.s,.14);const m=new T.MeshStandardMaterial({color:c,roughness:.42,metalness:.05,envMapIntensity:.45});if(!al&&sc&&hsl.l>.7)paintMat(m,tpl,sc);return m});return MV[k]=mats}
function model3(o,code,P_){const tpl=modelTpl(code);if(!tpl)return null;const mkk=code+'|'+(o.rt?1:0);if(P_.m&&P_.mk===mkk)return P_.m;const T=G3.T,p3=(o.f||'').slice(0,3),al=ACM[o.ty]?livFor(code,p3):null,sc=al?null:schemeFor(o),sk=sc?(sc===PL3.TVS?'TVS':PL3[p3]?p3:JSON.stringify(sc)):'',mats=variant(code,tpl,al,sk,sc);
  if(P_.m)G3.S.remove(P_.m);const root=new T.Group(),body=new T.Group();body.rotation.order='YXZ';root.add(body);tpl.parts.forEach((p,i)=>{const m=new T.Mesh(p.geo,mats[i]);m.castShadow=true;m.receiveShadow=true;body.add(m)});
  const bl=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:blobTex(),transparent:true,opacity:.55,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));bl.position.y=.12;root.add(bl);
  root.userData={body,bl,tpl};G3.S.add(root);P_.m=root;P_.mk=mkk;o.liv3=!!al;return root}
function plane3(o,t,k,seen){const T=G3.T,code=ACM[o.ty]?ACM[o.ty][0]:(o.k==='ga'||o.k==='heli'?'pa28':'a320');if(!SPM||!SPM[code])return;const a=sprAsset(code);if(!a)return;const me=SPM[code];
  const hop=o.pop&&(o.rgnd??o.gnd)&&!RM.matches&&t-o.pop<650?Math.sin((t-o.pop)/650*Math.PI)*3:0,h=LIFT(o.dagl)+hop;o.h3=h;
  const p=proj3(o.dx,o.dy,h);if(p[2]<1||p[0]<-200||p[0]>W+200||p[1]<-200||p[1]>H+200)return;const sL=view.s*k.D/p[2];
  const L0=lenOf(o),len=Math.max(L0*exag(sL),(o.k==='ga'||o.k==='heli'?15:22)/sL)*(1+.25*Math.log1p(o.dagl/400));
  let P_=G3.planes.get(o);if(!P_){P_={sp:new T.Sprite(new T.SpriteMaterial({depthTest:false,transparent:true})),fl:new T.Mesh(flatQuad(),new T.MeshBasicMaterial({transparent:true,depthWrite:false})),sh:new T.Mesh(flatQuad(),new T.MeshBasicMaterial({transparent:true,depthWrite:false,color:0xffffff}))};P_.sp.renderOrder=10;P_.fl.renderOrder=9;P_.sh.renderOrder=3;G3.S.add(P_.sp,P_.fl,P_.sh);G3.planes.set(o,P_)}
  seen.add(o);const nb=night<.25?0:night<.5?1:night<.8?2:3,p3=(o.f||'').slice(0,3),al=LALIAS[p3]||p3,lv=me.liv&&me.liv.includes(al)&&ACM[o.ty]?sprLiv(code,al):null,ac=lv?code+'-'+al:code,A_=lv?{...a,base:lv.base,top:lv.top}:a,sch0=lv?null:scheme(o),sch=sch0?Object.assign({id:p3},sch0):null;
  const hd=o.dhd*Math.PI/180,top=k.el>60*Math.PI/180,fa=(staleS()>60?.42:1)*(o.fade?Math.min(1,(t-o.fade)/700):1),gnd=(o.rgnd??o.gnd);
  {const mdl=sL>.28?model3(o,code,P_):null;if(mdl){const st=o.p3||(o.p3={pitch:0,bank:0,ph:hd,t:t}),dtt=Math.max(1,t-st.t)/1000;let rate=((hd-st.ph+Math.PI*3)%(Math.PI*2)-Math.PI)/dtt;st.ph=hd;st.t=t;
      // výraz modelu (odhad, ne telemetrie): zvednutí přídě při vzletu a dosednutí, náklon v zatáčce ve vzduchu
      const vr=o.vr||0,tgtP=gnd?((o.phase==='takeoff'&&o.gs>125)||(o.phase==='landroll'&&o.gs>110)?.1:0):clamp(.05+vr/2200*.12,-.04,.2),tgtB=gnd?0:clamp(-rate*1.1,-.45,.45),kk=1-Math.exp(-dtt/.9);st.pitch+=(tgtP-st.pitch)*kk;st.bank+=(tgtB-st.bank)*kk;
      const sc=len/mdl.userData.tpl.L;o.hw3=(mdl.userData.tpl.FT-mdl.userData.tpl.FB)*.5*sc+1.9;mdl.position.set(o.dx,h,o.dy);mdl.rotation.y=-hd;mdl.scale.setScalar(sc);mdl.userData.body.rotation.x=st.pitch;mdl.userData.body.rotation.z=st.bank;mdl.visible=fa>.02;
      const bl=mdl.userData.bl,tp=mdl.userData.tpl;bl.visible=h<25;bl.scale.set(tp.SP*.45,1,tp.L*.95);bl.material.opacity=.55*fa*Math.max(0,1-h/25)*(night>.6?.5:1);bl.position.y=(.12-h)/sc;
      P_.sp.visible=P_.fl.visible=P_.sh.visible=false;
      {const pb=o.phase==='push'&&sL>.3;if(pb&&!P_.tug){P_.tug=toyProto('tug');G3.S.add(P_.tug)}if(P_.tug){P_.tug.visible=pb;if(pb){const k_=Math.min(2.2,exag(sL)*1.25),fx=Math.sin(hd),fz=-Math.cos(hd),d=len*.5+2.6*k_;P_.tug.position.set(o.dx+fx*d,0,o.dy+fz*d);P_.tug.rotation.y=-hd+Math.PI;P_.tug.scale.setScalar(k_)}}}
      gse3(o,t,sL,sL>.35&&o.k!=='heli'&&o.k!=='ga'&&(ENGINE==='new'?o.phase==='stand':gnd&&o.gs<1)&&atStand(o));navLights3(P_,o,t,{SP:tp.SP,L:tp.L,HH:tp.HH,fC:tp.HH*.32},len,h,sL);
      if(o===sel){G3.ring.visible=true;G3.ring.position.set(o.dx,h+.5,o.dy);const r=len*.72*(1+.07*Math.sin(t/220));G3.ring.scale.set(r,1,r)}
      LBL.push([o,o.dx,o.dy,len,h+tp.HH*sc*1.1]);return}else if(P_.m)P_.m.visible=false}
  if(top){const cnv=sprFrame(ac,A_,'top',A_.top,a.topMask,0,0,me.TF,sch,nb),sz=me.TF*len/(me.L*me.tppm);P_.fl.material.map=texFor(cnv);P_.fl.material.opacity=fa;P_.fl.position.set(o.dx,h+.35,o.dy);P_.fl.rotation.y=-hd;P_.fl.scale.set(sz,1,sz);P_.fl.visible=true;P_.sp.visible=false}
  else{let F=me.F;const dx=o.dx-k.C[0],dy=o.dy-k.C[1],nx=Math.sin(hd),ny=-Math.cos(hd),rel=Math.atan2(dx*ny-dy*nx,dx*nx+dy*ny),fr=((Math.round(rel/(2*Math.PI)*me.N)%me.N)+me.N)%me.N,wsz=F*len/(me.L*me.ppm);let cnv;
    const hi=wsz*sL>230?(lv?sprHiL(code,al):sprHi(code)):null;if(hi){F*=2;cnv=sprFrame(ac,hi,'h'+fr,hi.hibase,hi.himask,(fr%6)*F,Math.floor(fr/6)*F,F,sch,nb)}else cnv=sprFrame(ac,A_,'f'+fr,A_.base,a.mask,(fr%6)*F,Math.floor(fr/6)*F,F,sch,nb);
    P_.sp.material.map=texFor(cnv);P_.sp.material.opacity=fa;P_.sp.position.set(o.dx,h,o.dy);P_.sp.scale.set(wsz,wsz,1);P_.sp.visible=true;P_.fl.visible=false}
  {const so=night>.6?[0,0]:shadowOff(),hh=gnd?1.2:Math.min(h,80)*.55,sz=me.TF*len/(me.L*me.tppm);P_.sh.material.map=texFor(silOf(code,a.top));P_.sh.material.opacity=fa*(night>.6?.18:.3*grade().sh+.08)*Math.max(.2,1-h/200);
    P_.sh.position.set(o.dx+so[0]*hh,.3,o.dy+so[1]*hh);P_.sh.rotation.y=-hd;P_.sh.scale.set(sz*(gnd?1.03:1),1,sz*(gnd?1.03:1));P_.sh.visible=true}
  gse3(o,t,sL,sL>.35&&o.k!=='heli'&&o.k!=='ga'&&(ENGINE==='new'?o.phase==='stand':gnd&&o.gs<1));navLights3(P_,o,t,me,len,h,sL);
  if(o===sel){G3.ring.visible=true;G3.ring.position.set(o.dx,h+.5,o.dy);const r=len*.72*(1+.07*Math.sin(t/220));G3.ring.scale.set(r,1,r)}
  LBL.push([o,o.dx,o.dy,len,h+len*.18])}
function veh3(o,seen){const T=G3.T;let m=G3.veh.get(o);const fm=/^FOLLOW/.test(o.f||'');if(!m){m=new T.Mesh(new T.BoxGeometry(5,2.2,2.4),new T.MeshLambertMaterial({color:fm?0xffd21f:0xff8a1f}));m.castShadow=true;G3.S.add(m);G3.veh.set(o,m)}
  seen.add(o);m.visible=true;m.position.set(o.dx,1.3,o.dy);m.rotation.y=-o.dhd*Math.PI/180+Math.PI/2;if(view.s>.15)LBL.push([o,o.dx,o.dy,8,3])}
function tugs3(dt){const T=G3.T;if(!G3.tug){G3.tug=TUGS.map(k=>{const m=new T.Mesh(new T.BoxGeometry(k.bus?12:3.2,k.bus?3:1.6,k.bus?2.6:1.8),new T.MeshLambertMaterial({color:k.bus?0x9fc3da:0xffffff}));m.castShadow=true;G3.S.add(m);return m})}
  TUGS.forEach((k,i)=>{k.d+=k.v*dt/1000;const [x,y,a]=roadPt(k.r,k.d),m=G3.tug[i];m.visible=view.s>.2;m.position.set(x,k.bus?1.6:.9,y);m.rotation.y=-(a+(k.v<0?Math.PI:0))+Math.PI/2})}
function render3(t,dt){const T=G3.T,k=cam3(view),W_=innerWidth,H_=innerHeight;
  const th=[Math.round(night*20),Math.round(golden*5),WX.snow?1:0,WX.cover>=4?1:0,ART.name||''].join('|');if(th!==G3.theme){G3.theme=th;theme3();paintBase3();G3.det.key=''}
  // kamera přesně podle cam3 (stejné jako dotyky a popisky)
  const cam=G3.cam;cam.fov=34;cam.aspect=W_/H_;cam.near=Math.max(.5,k.D*.02);cam.setViewOffset(W_,H_,0,H_/2-CY0*H_/H,W_,H_);cam.far=k.D*40+30000;cam.updateProjectionMatrix();
  const Rv=new T.Vector3(k.R[0],0,k.R[1]),Uv=new T.Vector3(k.U[0],k.U[2],k.U[1]),Bv=new T.Vector3(-k.F[0],-k.F[2],-k.F[1]);cam.matrixWorld.makeBasis(Rv,Uv,Bv).setPosition(k.C[0],k.C[2],k.C[1]);cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
  G3.S.fog.near=WX.fog?k.D*.35:WX.rain||WX.ts?k.D*1.1+200:k.D*1.5+400;G3.S.fog.far=WX.fog?k.D*2.4+500:WX.rain||WX.ts?k.D*5+1500:k.D*7+3000;
  // ostrý výřez země kolem místa, kam se díváš
  {const fx=-Math.sin(view.rot),fy=-Math.cos(view.rot),Sd=clamp(1.15*Math.max(W_,H_*.8)/view.s*(1+.9*view.tilt),120,7000),cx=view.cx+fx*Sd*.18*view.tilt,cy=view.cy+fy*Sd*.18*view.tilt,D_=G3.det;
    const need=!D_.key||D_.key!==G3.theme||Math.hypot(cx-D_.cx,cy-D_.cy)>D_.S*.16||Sd/D_.S>1.35||Sd/D_.S<.6;const busy=drag||pinch||anim||inertia;
    if(need&&t-D_.t>(busy?280:120)){D_.t=t;D_.key=G3.theme;paintDetail3(cx,cy,Sd);G3.R.shadowMap.needsUpdate=true;G3.shC=[cx,cy,Sd]}}
  // slunce a stíny kolem výřezu
  {const az=sunS.az*Math.PI/180,el=Math.max(8,sunS.el)*Math.PI/180,sc_=G3.shC||[view.cx,view.cy,800],half=Math.min(1600,sc_[2]*.55),dir=[Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el)];
    G3.sun.position.set(sc_[0]+dir[0]*1500,dir[1]*1500,sc_[1]+dir[2]*1500);G3.sun.target.position.set(sc_[0],0,sc_[1]);G3.sun.target.updateMatrixWorld();const sc2=G3.sun.shadow.camera;
    if(sc2.right!==half){sc2.left=-half;sc2.right=half;sc2.top=half;sc2.bottom=-half;sc2.near=10;sc2.far=4000;sc2.updateProjectionMatrix();G3.R.shadowMap.needsUpdate=true}}
  if(BRIDGES.some(b=>b.anim))G3.R.shadowMap.needsUpdate=true;place3Bridges();if(G3.radar)G3.radar.rotation.y=RM.matches?.6:-t/1400;tugs3(dt);
  cars3(dt);socks3(t);clouds3(dt,k.C[2]);xmas3(t);
  const seen=new Set();G3.ring.visible=false;for(const o of AC.values()){if(o.hidden)continue;if(o.veh)veh3(o,seen);else{plane3(o,t,k,seen);trail3(o,!(o.rgnd??o.gnd))}}
  for(const [o,P_] of G3.planes)if(!seen.has(o)){const gone=!AC.has(o.h)||AC.get(o.h)!==o;P_.sp.visible=P_.fl.visible=P_.sh.visible=false;if(P_.m){P_.m.visible=false;if(gone)G3.S.remove(P_.m)}if(P_.tug){P_.tug.visible=false;if(gone)G3.S.remove(P_.tug)}if(P_.nl)for(const x of P_.nl)x.visible=false;gse3(o,t,1,false);
    if(gone){G3.S.remove(P_.sp,P_.fl,P_.sh);P_.sp.material.dispose();P_.fl.material.dispose();P_.sh.material.dispose();if(P_.nl)for(const x of P_.nl){G3.S.remove(x);x.material.dispose()}G3.planes.delete(o);const A=G3.gse.get(o);if(A){for(const g_ of A)if(g_)G3.S.remove(g_);G3.gse.delete(o)}}}
  for(const [o,L_] of G3.trails)if(!AC.has(o.h)||AC.get(o.h)!==o){G3.S.remove(L_);L_.geometry.dispose();L_.material.dispose();G3.trails.delete(o)}
  for(const [o,m] of G3.veh)if(!seen.has(o)){m.visible=false;if(!AC.has(o.h)){G3.S.remove(m);m.geometry.dispose();m.material.dispose();G3.veh.delete(o)}}
  G3.R.render(G3.S,cam)}
/* ---------- 6.1: život ve 3D: pozemní technika, auta, stopy, rukávy, mraky, světla letadel, klenba T2, vánoce ---------- */
const GSEC={y:'#ffd21f',w:'#f4f4f0',o:'#ff8a1f',g:'#3a4048',b:'#2f6fb5',r:'#d8362c'};
function toyProto(kind){const T=G3.T,RB=G3.ADD.RB,g=new T.Group(),MM=G3.gm||(G3.gm={}),mat=c=>MM[c]||(MM[c]=c===0x8fc6d8?new T.MeshStandardMaterial({color:0x6fa9bd,roughness:.12,metalness:.25,envMapIntensity:1.1}):new T.MeshStandardMaterial({color:c,roughness:.5,envMapIntensity:.4}));
  const box=(w,h,d,c,x,y,z,rx=0,r=.35)=>{const m=new T.Mesh(new RB(w,h,d,2,Math.min(r,w/2-.01,h/2-.01,d/2-.01)),mat(c));m.position.set(x,y,z);m.rotation.x=rx;m.castShadow=true;g.add(m);return m};
  const wh=(x,z,r=.42)=>{const m=new T.Mesh(new T.CylinderGeometry(r,r,.36,12),mat(0x262a30));m.rotation.z=Math.PI/2;m.position.set(x,r,z);g.add(m)};const C_={y:0xffcf1f,w:0xf4f3ee,o:0xff8a1f,g:0x3a4048,b:0x2f6fb5,r:0xd8362c,gl:0x8fc6d8};
  if(kind==='tug'){box(2.4,1,4.2,C_.y,0,.95,0);box(1.7,1,1.4,C_.gl,0,1.9,.9,0,.25);for(const x of[-1.15,1.15])for(const z of[-1.4,1.4])wh(x,z,.5)}
  else if(kind==='belt'){box(2.2,.9,5.6,C_.w,0,.8,0);box(1.1,.28,7.2,C_.g,0,2.1,-.8,-.34,.12);box(1.3,1.1,1.3,C_.y,0,1.6,2.2);for(const x of[-1,1])for(const z of[-1.8,1.8])wh(x,z)}
  else if(kind==='cater'){box(2.4,1,7.4,C_.w,0,.85,0);box(2.5,2.8,4.8,C_.w,0,3.1,.9);box(2.6,.3,4.9,C_.r,0,2.4,.9);box(2.2,1.7,1.9,C_.gl,0,2,-2.8,0,.3);for(const x of[-1.1,1.1])for(const z of[-2.6,2.6])wh(x,z)}
  else if(kind==='fuel'){box(2.4,1,8.2,C_.w,0,.85,0);const t=new T.Mesh(new T.CapsuleGeometry(1.15,4.6,4,12),new T.MeshStandardMaterial({color:0xeef0f2,roughness:.3,metalness:.2}));t.rotation.x=Math.PI/2;t.position.set(0,2.4,.9);t.castShadow=true;g.add(t);box(2.3,.35,.35,C_.r,0,2.4,-1.8);box(2.2,1.8,1.9,C_.y,0,1.95,-3.1);for(const x of[-1.1,1.1])for(const z of[-2.8,2.8])wh(x,z)}
  else if(kind==='stairs'){box(2.2,.9,5,C_.w,0,.8,0);box(1.6,.35,6.4,0xd5dade,0,2.5,-.5,.45,.12);box(.12,1.1,6.4,C_.y,-.85,3.1,-.5,.45,.05);box(.12,1.1,6.4,C_.y,.85,3.1,-.5,.45,.05);for(const x of[-1,1])for(const z of[-1.7,1.7])wh(x,z)}
  else if(kind==='bag'){box(2,1,3.4,C_.y,0,.95,-4.2);for(let i=0;i<3;i++){box(1.7,.25,2.5,C_.g,0,.55,i*3.1,0,.1);box(1.6,1.1,2.3,[C_.b,0x5a8fc4,C_.o][i],0,1.25,i*3.1,0,.3)}}
  const sh=new T.Mesh(new T.PlaneGeometry(4,kind==='bag'?13:8).rotateX(-Math.PI/2),G3.blobM||(G3.blobM=new T.MeshBasicMaterial({map:blobTex(),transparent:true,opacity:.45,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})));sh.position.y=.1;g.add(sh);return g}
let BLOBT=null;function blobTex(){if(BLOBT)return BLOBT;const c=document.createElement('canvas');c.width=c.height=128;const q=c.getContext('2d'),gr=q.createRadialGradient(64,64,4,64,64,64);gr.addColorStop(0,'rgba(20,24,30,.75)');gr.addColorStop(.55,'rgba(20,24,30,.35)');gr.addColorStop(1,'rgba(20,24,30,0)');q.fillStyle=gr;q.fillRect(0,0,128,128);return BLOBT=new G3.T.CanvasTexture(c)}
function gse3(o,t,sL,on){let A=G3.gse.get(o);if(!on){if(A)for(const g of A)if(g)g.visible=false;return}
  if(!A){A=[];for(let i=0;i<GSE.length;i++){if((o.seed>>i)%3===0){A.push(null);continue}const g=toyProto(GSE[i][3]);G3.S.add(g);A.push(g)}G3.gse.set(o,A)}
  const L=lenOf(o)*exag(sL),hd=o.dhd*Math.PI/180,ch=Math.cos(hd),sh=Math.sin(hd),k=Math.min(2.2,exag(sL)*1.25);
  A.forEach((g,i)=>{if(!g)return;const q=GSE[i],x=o.dx+ch*q[0]*L-sh*q[1]*L,y=o.dy+sh*q[0]*L+ch*q[1]*L;g.visible=true;g.position.set(x,0,y);g.rotation.y=-(hd+q[2]);g.scale.setScalar(k)})}
function cars3(dt){const T=G3.T;if(!G3.cars){const n=CARS.length,b=new T.InstancedMesh(new T.BoxGeometry(2,1,4.4),new T.MeshLambertMaterial({color:0xffffff}),n),r=new T.InstancedMesh(new T.BoxGeometry(1.7,.8,2.3),new T.MeshLambertMaterial({color:0xffffff}),n),col=new T.Color();
    CARS.forEach((k,i)=>{b.setColorAt(i,col.setStyle(k.col));r.setColorAt(i,col.setStyle(mixH(k.col,'#ffffff',.3)))});b.castShadow=r.castShadow=true;G3.S.add(b,r);G3.cars={b,r,m:new T.Matrix4(),q:new T.Quaternion(),p:new T.Vector3(),s:new T.Vector3(1,1,1),Y:new T.Vector3(0,1,0)}}
  const C_=G3.cars,on=view.s>.12;C_.b.visible=C_.r.visible=on;CARS.forEach((k,i)=>{k.d+=k.v*dt/1000;if(!on)return;const [x,y,a]=roadPt(k.r,k.d),d=a+(k.v<0?Math.PI:0),ox=Math.cos(d)*2.6,oy=Math.sin(d)*2.6;
    C_.q.setFromAxisAngle(C_.Y,-d);C_.p.set(x+ox,.7,y+oy);C_.m.compose(C_.p,C_.q,C_.s);C_.b.setMatrixAt(i,C_.m);C_.p.y=1.55;C_.p.x+=Math.sin(d)*.3;C_.p.z-=-Math.cos(d)*.3;C_.m.compose(C_.p,C_.q,C_.s);C_.r.setMatrixAt(i,C_.m)});
  C_.b.instanceMatrix.needsUpdate=C_.r.instanceMatrix.needsUpdate=true}
function trail3(o,on){const T=G3.T;let L_=G3.trails.get(o);if(!on||!o.tl||o.tl.length<6){if(L_)L_.visible=false;return}
  if(!L_){L_=new T.Line(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.5,depthWrite:false}));L_.frustumCulled=false;G3.S.add(L_);G3.trails.set(o,L_)}
  const a=o.tl;if(L_.n!==a.length){L_.n=a.length;const p=[];for(let i=0;i<a.length;i+=3)p.push(a[i],LIFT(a[i+2]),a[i+1]);p.push(o.dx,o.h3||0,o.dy);L_.geometry.dispose();L_.geometry=new T.BufferGeometry();L_.geometry.setAttribute('position',new T.Float32BufferAttribute(p,3))}
  else{const pa=L_.geometry.attributes.position;pa.setXYZ(pa.count-1,o.dx,o.h3||0,o.dy);pa.needsUpdate=true}L_.material.color.setStyle(night>.5?'#c8d7ff':'#ffffff');L_.visible=true}
let GLOW=null;function glowTex(){if(GLOW)return GLOW;const c=document.createElement('canvas');c.width=c.height=64;const q=c.getContext('2d'),g=q.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.8)');g.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=g;q.fillRect(0,0,64,64);GLOW=new G3.T.CanvasTexture(c);return GLOW}
function navLights3(P_,o,t,me,len,h,sL){const T=G3.T;if(!P_.nl){P_.nl=['#ff3030','#30ff70','#ff2a2a','#ffffff','#fff6dc'].map(c=>{const s=new T.Sprite(new T.SpriteMaterial({map:glowTex(),color:new T.Color(c),blending:T.AdditiveBlending,depthTest:false,transparent:true}));s.renderOrder=11;G3.S.add(s);return s})}
  const hd=o.dhd*Math.PI/180,rx=Math.cos(hd),ry=Math.sin(hd),sp=me.SP/2*len/me.L,wh=h+me.fC*.55*len/me.L,sz=Math.max(1.6,3.2/sL)*(night>.5?1.5:.8),gnd=(o.rgnd??o.gnd),ph=(t+o.seed%997)%1200,bea=(!gnd||o.gs>1)&&(ph<80||(ph>600&&ph<680)),str=(!gnd)&&ph>300&&ph<340;
  const [l,r,b,s,ll]=P_.nl;{const on=night>.35&&(!gnd||/takeoff|landroll|flare/.test(o.phase||''));ll.visible=on;if(on){const z=Math.max(3,9/sL);ll.position.set(o.dx+Math.sin(hd)*len*.52,h+1.2,o.dy-Math.cos(hd)*len*.52);ll.scale.set(z,z,1)}}l.position.set(o.dx-rx*sp,wh,o.dy-ry*sp);r.position.set(o.dx+rx*sp,wh,o.dy+ry*sp);b.position.set(o.dx,h+(me.fC+3.2*me.HH/12)*len/me.L,o.dy);s.position.set(o.dx-Math.sin(hd)*len*.48,h+me.HH*.8*len/me.L,o.dy+Math.cos(hd)*len*.48);
  for(const x of P_.nl.slice(0,4)){x.scale.set(sz,sz,1);x.visible=true}b.visible=bea;s.visible=str;b.scale.set(sz*1.5,sz*1.5,1);s.scale.set(sz*1.8,sz*1.8,1)}
function socks3(t){const T=G3.T;if(!G.sock)return;if(!G3.socks){G3.socks=G.sock.map(p=>{const g=new T.Group(),pole=new T.Mesh(new T.CylinderGeometry(.15,.15,6,6),new T.MeshLambertMaterial({color:0x777c82}));pole.position.y=3;pole.castShadow=true;g.add(pole);
    const arm=new T.Group();arm.position.y=6;g.add(arm);const sock=new T.Mesh(new T.CylinderGeometry(.55,.3,3.4,10,1,true),[new T.MeshLambertMaterial({color:0xff6a00,side:T.DoubleSide})][0]);sock.rotation.z=Math.PI/2;sock.position.x=1.7;sock.castShadow=true;arm.add(sock);
    for(const f of[.3,.7]){const st=new T.Mesh(new T.CylinderGeometry(.5-.2*f+.02,.5-.2*f+.02,.5,10,1,true),new T.MeshLambertMaterial({color:0xffffff,side:T.DoubleSide}));st.rotation.z=Math.PI/2;st.position.x=3.4*f;arm.add(st)}
    g.position.set(p[0],0,p[1]);g.scale.setScalar(2.2);G3.S.add(g);return{g,arm,p}})}
  const ws=WX.vrb?3:WX.ws||0,to=((WX.vrb?t/80:WX.wd||0)+180)*Math.PI/180,f=Math.min(1,ws/15);for(const s of G3.socks){const wob=Math.sin(t/180+s.p[0])*(.25-.15*f);s.arm.rotation.set(0,-(to+wob)+Math.PI/2,-(1-f)*1.1)}}
function clouds3(dt,camH){const T=G3.T;if(!G3.cl){let c=document.createElement('canvas');c.width=c.height=128;const q=c.getContext('2d');for(const [x,y,r] of[[64,74,34],[40,80,24],[88,80,26],[58,56,26],[78,60,20]]){const g=q.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.7,'rgba(255,255,255,.85)');g.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=g;q.beginPath();q.arc(x,y,r,0,7);q.fill()}
    const tex=new T.CanvasTexture(c),stex=new T.CanvasTexture(cloudSpr);G3.cl=clouds.map(k=>{const s=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false,fog:true}));const sh=new T.Mesh(flatQuad(),new T.MeshBasicMaterial({map:stex,transparent:true,depthWrite:false}));sh.renderOrder=2;G3.S.add(s,sh);return{s,sh,k}})}
  const n=!W_||night>.6||WX.fog?0:[0,2,4,8,12][WX.cover||0],a=(WX.wd+180)*Math.PI/180,v=Math.max(2,WX.ws||0)*.5144*14,so=shadowOff(),alt=520;
  G3.cl.forEach((c,i)=>{const k=c.k;k.x+=Math.sin(a)*v*dt/1000;k.y-=Math.cos(a)*v*dt/1000;if(k.x>7000)k.x-=14000;if(k.x<-7000)k.x+=14000;if(k.y>5000)k.y-=10000;if(k.y<-5000)k.y+=10000;const on=i<n;c.s.visible=c.sh.visible=on;if(!on)return;
    c.s.position.set(k.x,alt,k.y);c.s.scale.set(k.r*.9,k.r*.55,1);c.s.material.opacity=.75*(1-night)*clamp((camH-alt-150)/500,0,1);c.s.visible=c.s.material.opacity>.01;c.sh.position.set(k.x+so[0]*alt*.5,.4,k.y+so[1]*alt*.5);c.sh.scale.set(k.r*1.6,1,k.r*1.1);c.sh.material.opacity=(.1+.03*(WX.cover||0))*(1-night)})}
function xmas3(t){const T=G3.T,on=advent()&&view.s>.15;if(!G3.xm){if(!XMAS){const t2=TERMS.find(q=>q.name==='Terminál 2');if(!t2)return;XMAS=[t2.cx+175,t2.cy+65]}const g=new T.Group();
    const tr=new T.Mesh(new T.CylinderGeometry(.6,.7,2,8),new T.MeshLambertMaterial({color:0x5a3b22}));tr.position.y=1;g.add(tr);G3.xmM=new T.MeshLambertMaterial({color:0x1f5c3a,flatShading:true});
    for(let i=0;i<3;i++){const c=new T.Mesh(new T.ConeGeometry(6.5-i*1.8,6,10),G3.xmM);c.position.y=4.5+i*3.6;c.castShadow=true;g.add(c)}
    G3.xmL=[];const cols=[0xffd21f,0xff4b4b,0x7ad7ff,0xffffff];for(let i=0;i<16;i++){const u=i*2.4,v=((i*61)%100)/100,y=3+v*11,r=(6.5-v*5)*.95,s=new T.Mesh(new T.SphereGeometry(.45,8,6),new T.MeshBasicMaterial({color:cols[i%4]}));s.position.set(Math.cos(u)*r,y,Math.sin(u)*r);g.add(s);G3.xmL.push(s)}
    const star=new T.Mesh(new T.OctahedronGeometry(1.2),new T.MeshBasicMaterial({color:0xffd21f}));star.position.y=16.4;g.add(star);
    const sm=new T.Group(),sw=new T.MeshLambertMaterial({color:0xfbfdff});[[.9,1.05],[2.3,.78],[3.4,.55]].forEach(([h,r])=>{const b=new T.Mesh(new T.SphereGeometry(r,14,10),sw);b.position.y=h;b.castShadow=true;sm.add(b)});const nose=new T.Mesh(new T.ConeGeometry(.12,.6,8),new T.MeshLambertMaterial({color:0xf07c19}));nose.rotation.x=Math.PI/2;nose.position.set(0,3.4,.6);sm.add(nose);const hat=new T.Mesh(new T.CylinderGeometry(.35,.35,.5,10),new T.MeshLambertMaterial({color:0x1d232b}));hat.position.y=4.1;sm.add(hat);
    sm.position.set(-26,0,8);sm.scale.setScalar(2.2);g.add(sm);G3.snowman=sm;g.position.set(XMAS[0],0,XMAS[1]);G3.S.add(g);G3.xm=g}
  G3.xm.visible=on;if(!on)return;G3.snowman.visible=!!WX.snow;G3.xmM.color.setStyle(night>.6?'#163a26':'#1f5c3a');G3.xmL.forEach((s,i)=>s.visible=RM.matches||(t/400+i)%3<2)}
// klenba Terminálu 2: ocelové obloukové vazníky jako skutečná zakřivená střecha
function vaultGeo(b,hc=24){const T=G3.T,ca=Math.cos(b.ang),sa=Math.sin(b.ang),a=b.pts,he=b.h;let w0=1e9,w1=-1e9,u0=1e9,u1=-1e9;
  for(let i=0;i<a.length;i+=2){const u=a[i]*ca+a[i+1]*sa,w=-a[i]*sa+a[i+1]*ca;u0=Math.min(u0,u);u1=Math.max(u1,u);w0=Math.min(w0,w);w1=Math.max(w1,w)}u0+=3;u1-=3;w0+=3;w1-=3;
  const N=20,pts=[],pt=(u,w,h)=>[u*ca-w*sa,h,u*sa+w*ca];for(let i=0;i<N;i++){const f0=i/N,f1=(i+1)/N,H0=he+(hc-he)*Math.sin(Math.PI*f0),H1=he+(hc-he)*Math.sin(Math.PI*f1),wa=w0+(w1-w0)*f0,wb=w0+(w1-w0)*f1;
    const A=pt(u0,wa,H0),B=pt(u1,wa,H0),C_=pt(u1,wb,H1),D=pt(u0,wb,H1);pts.push(...A,...C_,...B,...A,...D,...C_)}
  for(const [u,s_] of[[u0,1],[u1,-1]])for(let i=0;i<N;i++){const f0=i/N,f1=(i+1)/N,H0=he+(hc-he)*Math.sin(Math.PI*f0),H1=he+(hc-he)*Math.sin(Math.PI*f1),A=pt(u,w0+(w1-w0)*f0,he-.1),B=pt(u,w0+(w1-w0)*f1,he-.1),C_=pt(u,w0+(w1-w0)*f1,H1),D=pt(u,w0+(w1-w0)*f0,H0);if(s_>0)pts.push(...A,...C_,...B,...A,...D,...C_);else pts.push(...A,...B,...C_,...A,...C_,...D)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.computeVertexNormals();
  {const p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++)if(n.getY(i)<0)n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i))}return g}

G3.render=(t)=>render3(t,0);

globalThis.__mr={apm:APM,st:STANDS,br:BRIDGES,perf:PERF,scr:(x,y)=>fwdP(...proj(x,y)),AC,eng:()=>({ENGINE,DELAY,srvOff}),ac:h=>{const o=AC.get(h);return o?{dx:o.dx,dy:o.dy,dhd:o.dhd,phase:o.phase,B:(o.B||[]).length,hidden:o.hidden,nOut:o.nOut,nJump:o.nJump,phN:o.phN}:null},fit:()=>fit(10),sheet:v=>openSheet(v),sel:h=>{const o=AC.get(h);if(o)select(o)},get:()=>({...view,fit:fitS()}),view:(x,y,s)=>{userTouched=true;Object.assign(view,{cx:x,cy:y,s});stDirty=true},zoomSel:s=>{if(sel){view.s=s;const q=lifted(sel),v=visOff();view.cx=q[0]+v[0];view.cy=q[1]+v[1];stDirty=true}},cam:(r,t)=>{view.rot=r;view.tilt=t;stDirty=true;updCompass()}};
}
