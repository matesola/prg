import * as T from 'three'
import {V,Kit,stinidlo,zblizka,MAT as M,G,skin,glass,lit,mistnost,room,mix,reseed,rnd} from './kit.js'
import {TM,DECK} from './terminal.js'
import {Plochy,stena,OKNA,napis} from './plochy.js'
// Hotel Courtyard (Europort, 2007) před Terminálem 1. Rozměry: půdorys z OpenStreetMap, výšky z výškového modelu ČÚZK (střecha 27 m),
// členění odečtené z fotografií hotelu a z panoramat Mapy.com: sklo k terminálu po 2,71 m, pokoje po 3,79 m, patra po 3,14 m, na zadní straně patrová garáž.
const U0=421.7,U1=501.7,W0=-295.9,W1=-230.9,H=27.6,P=3.14,TOP=23.35,KR=2.75,MOD=(W1-W0)/24,OK=3.787
const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1),mX=V(-1,0,0),mZ=V(0,0,-1),std=(c,r,m=0,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o})
const spary=(ax,at)=>[{axis:'y',pitch:.785,width:.022,depth:.55,bump:.35,at:.31},{axis:ax,pitch:OK,width:.02,depth:.42,bump:.2,at}]
const OBX=skin(std(0xb3babd,.44,.15),{dirt:.035,streak:.03,rough:.06,ribs:spary('x',U0+KR+1.84+OK/2)}),OBZ=skin(std(0xb3babd,.44,.15),{dirt:.035,streak:.03,rough:.06,ribs:spary('z',W0+KR+1.84+OK/2)})
const ram=std(0x27323a,.42,.35),osteni=std(0x4c565c,.5,.3),sterk=skin(std(0x9a8f82,.95),{dirt:.22}),asf=skin(std(0x55585a,.93),{dirt:.20}),bila=skin(std(0xd9dcdc,.5,.15),{dirt:.05,ribs:[{axis:'x',pitch:1.05,width:.05,depth:.12,bump:.25}]}),vzt=std(0xb4b8b8,.55,.25)
const sviti=lit(0xffe7b4,2.3,.55),SK=glass(0x2a5a5c,.26,{cell:[MOD,P],shine:1.5,celne:4.6,vlna:.010,posun:W0}),SKs=glass(0x2a5a5c,.45,{cell:[MOD,MOD],shine:1.3,celne:3})
// chodba za sklem: svítí se v ní pořád, ve dne do ní jde světlo celou stěnou
const CH=(c,r,k,st=1)=>mistnost(c,r,{svit:'float y=fract((p.y-4.51)/3.14);return (.20+.16*smoothstep(.1,.95,y))*(.78+.35*sin(p.z*1.16+floor((p.y-4.51)/3.14)*2.1)*sin(p.z*.37));',den:'return 1.2;',klic:'hotel'+k,strop:st})
const chS=CH(0xc9c6b7,.8,'s'),chP=CH(0x8a8b84,.7,'p'),chD=CH(0x9c8f7c,.55,'d')
// patrová garáž: světlo z rohu ubývá do hloubky
const GA=(c,r,k,st=1)=>mistnost(c,r,{svit:'return .13+.13*exp(-abs(fract(p.z/8.1)-.5)*3.);',den:`return .20+.75*exp(-max(${U1.toFixed(1)}-p.x,0.)/5.5);`,klic:'europort'+k,strop:st})
const gaB=GA(0x9b9a92,.9,'b'),gaS=GA(0xb3b2aa,.9,'s',1.2),gaO=std(0x33404b,.5,.35),zar=lit(0xfff0cf,2.4,.35)
export function buildHotel(scene){
 const k=new Kit(),J=new Kit(),St=new Kit(),g=new T.Group(),okna=new Plochy(),auta=[],LV=[];for(let i=0;i<5;i++)LV.push(TOP-P*i) // podlahy pater 7 až 3
 let c=0;const okno=(a,x,y,w,h,d=0)=>okna.kus(a,x,Y,w,h,c++,d)
 // ---- bílé strany: severní (k parkovacímu domu) a jižní (k Terminálu 2). Otvory mají ostění hluboké 18 cm.
 const bila2=(sev)=>{const w=sev?W0:W1,n=sev?-1:1,x=sev?mX:X,L=U1-U0-KR,od=sev?V(U1,0,w):V(U0+KR,0,w),s=v=>sev?L-v:v,rady=[],hl=.18
  const rada=(y0,y1,l,d)=>{const o=l.map(([a,b])=>sev?[s(b),s(a)]:[a,b]).sort((p,q)=>p[0]-q[0]);rady.push({y0,y1,otvory:o});for(const [a,b] of o){okno(V().copy(od).addScaledVector(x,a).setY(y0).add(V(0,0,-n*hl)),x,y0,b-a,y1-y0,d)
    const ua=od.x+x.x*a,ub=od.x+x.x*b,m=(ua+ub)/2,z=w-n*hl/2;J.box(osteni,m,y0+.015,z,b-a,.03,hl);J.box(osteni,m,y1-.015,z,b-a,.03,hl);for(const q of [ua,ub])J.box(osteni,q,(y0+y1)/2,z,.03,y1-y0,hl)}}
  const pok=[];for(let i=0;i<12;i++){const m=1.84+i*OK;pok.push([m-.86,m+.86])}
  if(sev){ // přízemí je plné, nad nápisem okna druhého patra
   rada(7.04,9.28,pok,0);for(let i=4;i>=0;i--){const st=[];for(let j=0;j<8;j++){const m=49.25+j*OK;st.push([m-.33,m+.33])}
    // štěrbiny garáže leží mezi řadami oken; v nejvyšším patře jsou přes celou výšku
    rada(LV[i]+1.02-(i?.0:.0),LV[i]+2.53,pok,0);if(i===0)continue}
  }else{const vel=[];for(let i=0;i<4;i++){const m=1.84+(2*i+.5)*OK;vel.push([m-2.8,m+2.8])}
   const por=[4,5].map(i=>{const m=1.84+(2*i+.5)*OK;return[m-2.9,m+2.9]});rada(.05,4.7,por,3);rada(5.65,9.3,[...vel,...por],2);for(let i=4;i>=0;i--)rada(LV[i]+1.02,LV[i]+2.53,pok,0)}
  k.add(OBX,stena({a:od,smer:x,L,y0:0,y1:H,rady}));
  if(sev)for(let j=0;j<8;j++){const u=U0+KR+49.25+j*OK;for(const [y,h] of [[24.98,2.2],[20.9,.66],[17.76,.66],[14.62,.66],[11.48,.66],[8.34,.66]]){k.box(M.black,u,y,w+.0,.66,h,.05);J.box(osteni,u,y-h/2,w-.01,.7,.04,.06)}}
  else for(let j=0;j<5;j++){const u=U0+KR+1.84+11*OK+6.2+j*2.2;k.box(M.black,u,24.75,w,.8,.8,.05);J.box(osteni,u,24.33,w+.01,.84,.04,.06)}
  for(let i=0;i<10;i++)J.box(M.black,U0+KR+4.6+i*OK*2,27.02,w+n*.005,.2,.24,.04) // chrliče u atiky
  k.box(OBX,(U0+KR+U1)/2,(27+H)/2,w-n*.22,L,H-27,.4);k.box(vzt,(U0+U1)/2,H+.02,w-n*.2,U1-U0,.05,.46)}
 bila2(true);bila2(false)
 // ---- prosklená strana k terminálu: chodba po celé výšce, 24 polí
 const z=i=>W0+MOD*i,xi=U0+KR
 k.box(chS,xi+.1,(H+5.3)/2,(W0+W1)/2,.2,H-5.3,W1-W0-.4);k.box(chS,xi+.1,2.65,W0+MOD*2,.2,5.3,MOD*4-.4)
 for(const [i,y] of [...LV,TOP-P*4-.0].entries())if(i<5){k.box(chP,U0+KR/2+.05,y+.02,(W0+W1)/2,KR-.25,.06,W1-W0-.3);k.box(chS,U0+KR/2+.05,y-.2,(W0+W1)/2,KR-.25,.36,W1-W0-.3)}
 for(const y of [7.3,4.0]){k.box(chP,U0+KR/2+.05,y+.02,W0+MOD*2,KR-.25,.06,MOD*4-.3);k.box(chS,U0+KR/2+.05,y-.2,W0+MOD*2,KR-.25,.36,MOD*4-.3)}
 k.box(chP,U0+KR/2,.05,W0+MOD*2,KR-.2,.1,MOD*4-.2)
 const ukryt=[TOP,...LV.slice(1),7.3,4.0]
 // rošt: tmavé pásy v úrovni stropů, svislé příčky po 2,71 m, nahoře nízká atika se skleněnou stříškou chodby
 const pas=(y,h,a,b)=>k.box(ram,U0-.02,y,(a+b)/2,.16,h,b-a);for(const y of LV)pas(y-.18,.46,W0,W1);for(const y of [7.3,4.0])pas(y-.18,.4,W0,z(4));pas(H-.06,.16,W0,W1);pas(5.1,.5,z(4),W1);pas(8.95,.12,z(4),W1)
 for(let i=0;i<=24;i++)k.box(ram,U0-.03,(H+(i<=4?0:5.1))/2,z(i),i%24?.17:.3,H-(i<=4?0:5.1),i%24?.075:.26)
 for(const [w,n] of [[W0,-1],[W1,1]]){k.box(SK,U0+KR/2,H/2,w,KR-.2,H,.03);for(const y of [...LV,7.3,4.0])k.box(ram,U0+KR/2,y-.18,w+n*.02,KR,.42,.14);k.box(ram,U0+KR/2,H-.06,w,KR,.16,.14);k.box(ram,xi,H/2,w+n*.01,.12,H,.14)}
 k.box(SK,U0,(H+4)/2,W0+MOD*2,.03,H-4,MOD*4);k.box(SK,U0,2,W0+MOD*2,.03,4,MOD*4);k.box(SK,U0,(H+5.35)/2,(z(4)+W1)/2,.03,H-5.35,W1-z(4))
 k.box(SKs,U0+KR/2,H-.02,(W0+W1)/2,KR,.05,W1-W0);for(let i=0;i<=24;i+=2)k.box(ram,U0+KR/2,H-.1,z(i),KR,.12,.07)
 // vybavení chodby: zářivky, zábradlí, sloupy, dveře a schodiště na obou koncích
 for(const y of [H-.75,...LV.slice(1).map(q=>q+P-.42),LV[4]-.42]){const dol=y<10.5;k.box(sviti,U0+1.5,y,dol?W0+MOD*2:(W0+W1)/2,.07,.05,dol?MOD*3.6:W1-W0-2)}
 for(const y of LV){J.box(M.steel,U0+.24,y+1.05,(W0+W1)/2,.045,.045,W1-W0-.4);J.box(M.steel,U0+.24,y+.55,(W0+W1)/2,.02,.02,W1-W0-.4)}for(const y of [7.3,4.0])J.box(M.steel,U0+.24,y+1.05,W0+MOD*2,.045,.045,MOD*4)
 for(let i=6;i<24;i+=3)k.cyl(chS,U0+1.9,(H+5.3)/2,z(i),.24,.24,H-5.3,12)
 for(const y of LV)for(let i=4.6;i<21;i+=2.98)J.box(chD,xi-.02,y+1.1,z(i),.06,2.12,.95)
 const beh=(y0,y1,a,b,x=U0+1.05)=>{const p=V(x,y0,a),q=V(x,y1,b);k.bar(ram,p,q,.95,.16);const d=V(0,.95,0);for(const o of [-.46,.46])J.bar(M.steel,p.clone().add(d).setX(x+o),q.clone().add(d).setX(x+o),.04)}
 for(let i=1;i<5;i++)beh(LV[i],LV[i-1]-.1,z(.35),z(2.35));beh(7.3,LV[4]-.1,z(.35),z(2.35));beh(4,7.2,z(2.35),z(.35));beh(.1,3.9,z(.35),z(2.35));for(let i=1;i<5;i++)beh(LV[i],LV[i-1]-.1,z(23.6),z(21.6))
 // vysoká hala druhého patra za závěsy, vstup z lávky
 const HA=(a,b)=>{const P0=V(U0+.55,5.36,z(a));okna.kus(P0,Z,Y,z(b)-z(a),10.1-5.36,c++,2)};HA(4,15.9);HA(18.3,24);k.box(chS,U0+KR,8,(z(15.9)+z(18.3))/2,.2,5.2,z(18.3)-z(15.9));k.box(chP,U0+KR/2,5.42,(z(15.9)+z(18.3))/2,KR,.08,z(18.3)-z(15.9));k.box(sviti,U0+1.4,10.2,z(17.1),.1,.06,5)
 k.box(TM.deck,U0-.6,DECK-.3,-248.9,2.4,.55,5.8)
 // bílá tabule s nápisem v rohu, bílá pole na druhém konci a jedno zelené sklo, které tam opravdu je
 const tabule=std(0xcfd2d2,.40,.05);k.box(tabule,U0-.28,25.15,W0+MOD*2+.02,.4,5.1,MOD*4+.1);k.box(tabule,U0-.05,(H+TOP)/2,z(22),.09,H-TOP-.3,MOD*4-.1);for(let i=21;i<24;i++)k.box(osteni,U0-.1,(H+TOP)/2,z(i),.03,H-TOP-.3,.03)
 const zel=room(0x14702c,.25,.16);k.box(zel,U0-.04,LV[2]+P/2-.12,z(20.5),.05,P-.55,MOD-.12)
 // ---- přízemí pod přesahem: výkladce, vstup, stříška z mléčného skla
 const xp=U0+1.5;okna.kus(V(xp,.06,z(4)),Z,Y,W1-z(4),4.86,c++,3);k.box(M.soffit,(U0+xp)/2,4.98,(z(4)+W1)/2,xp-U0+.2,.1,W1-z(4));k.box(chP,xp-.7,.04,(z(4)+W1)/2,1.7,.08,W1-z(4));for(let i=4;i<=24;i+=3)k.cyl(TM.column,U0+.35,2.5,z(i),.28,.28,5,16)
 {const mlec=room(0xc4d3d2,.35,.26),a=415.2,b=U0,w0=-281.2,w1=-252,m=(w0+w1)/2;k.box(mlec,(a+b)/2,5.12,m,b-a,.05,w1-w0);k.box(TM.canopy,(a+b)/2,5.86,m,b-a,.05,w1-w0+.2);k.box(mlec,a,5.5,m,.05,.72,w1-w0);for(const q of [w0,w1])k.box(mlec,(a+b)/2,5.5,q,b-a,.72,.05)
  for(let q=w0;q<=w1+.01;q+=(w1-w0)/11)k.box(ram,(a+b)/2-.02,5.09,q,b-a+.06,.09,.06);for(let u=a;u<=b;u+=(b-a)/4)k.box(ram,u,5.09,m,.05,.08,w1-w0);k.box(ram,a-.03,5.12,m,.08,.12,w1-w0);k.box(ram,a-.03,5.88,m,.08,.08,w1-w0);for(let q=-281;q<=-252;q+=7.25)k.cyl(TM.navy,a+.35,2.52,q,.09,.09,5.04,12)}
 // ---- zadní strana: otevřená patrová garáž za ocelovým roštem
 const GP=[24.2,21.06,17.92,14.78,11.64,8.5,5.36],zs=(W0+W1)/2,dz=W1-W0,hl=16
 k.box(gaB,U1-hl,14.8,zs,.3,24,dz-.8);for(const [w,n] of [[W0,1],[W1,-1]])k.box(gaB,U1-hl/2,14.8,w+n*.22,hl,24,.1);k.box(gaS,U1-hl/2,26.85,zs,hl,.2,dz-.8);
 for(const y of GP){k.box(gaS,U1-hl/2-.2,y-.16,zs,hl-.4,.3,dz-.8);k.box(gaO,U1-.05,y-.16,zs,.22,.42,dz);k.box(gaO,U1-.05,y+.95,zs,.07,.07,dz);k.box(gaO,U1-.05,y+.5,zs,.04,.04,dz)}
 k.box(gaO,U1-.05,H-.2,zs,.3,.42,dz);k.box(gaO,U1-.05,26.6,zs,.06,.06,dz)
 for(let i=0;i<=24;i++){const t=i%3===0;k.box(gaO,U1-(t?.02:.06),(H+(t?0:5.2))/2,z(i),t?.3:.12,H-(t?0:5.2),t?.3:.09)}
 for(let i=0;i<=8;i++)for(const u of [U1-5.4,U1-11])k.cyl(gaB,u,15.6,Math.min(W1-.7,Math.max(W0+.7,W0+dz*i/8)),.28,.28,22,10)
 for(const y of GP)for(const u of [U1-2.6,U1-8]){k.box(zar,u,y+2.7,zs,.1,.05,dz-3)}
 for(const y of GP.slice(1))k.bar(gaS,V(U1-7,y,W1-1),V(U1-7,y+P,W1-24.3),3.2,.22) // šikmé rampy v jižní třetině
 reseed(31);for(const y of GP)for(let i=0;i<24;i++)if(rnd()<.62&&i%8!==7)auta.push([U1-3.1,y,z(i)+MOD/2,-Math.PI/2+(rnd()<.35?Math.PI:0),Math.floor(rnd(0,97)),1,0])
 okna.kus(V(U1-.5,.06,W1),mZ,Y,dz,4.95,c++,3)
 // ---- střecha: pilové atrium se světlíky k severu, strojovny a hlavy šachet podle ortofota a výškového modelu
 k.box(sterk,(xi+466)/2,26.9,zs,466-xi,.2,dz-.6);k.box(asf,(466+U1)/2,26.8,zs,U1-466,.2,dz-.6);k.box(OBZ,U1-.2,27.2,zs,.3,.8,dz)
 {const a0=-279.5,a1=-245.5,s0=-273.7,s1=-251.3,R=428.8,q=7.82,sv=room(0x9fb3b6,.3,.35),tv=(m,p,r,w0,w1)=>k.bar(m,V((p[0]+r[0])/2,(p[1]+r[1])/2,w0),V((p[0]+r[0])/2,(p[1]+r[1])/2,w1),.1,.1)
  const plat=(m,x0,y0,x1,y1,w0,w1,t=.12)=>{const d=Math.hypot(x1-x0,y1-y0);k.box(m,(x0+x1)/2,(y0+y1)/2,(w0+w1)/2,d,t,w1-w0,0,0,Math.atan2(y1-y0,x1-x0))}
  k.box(OBZ,R-.1,28.1,(a0+a1)/2,.3,2.4,a1-a0);for(const w of [a0,a1])k.box(OBX,(R+468)/2,27.9,w,468-R,2,.25)
  for(let i=0;i<5;i++){const x0=R+q*i,x1=x0+q-1.5,x2=x0+q,y0=30.35,y1=29.05;plat(bila,x0,y0,x1,y1,s0,s1);plat(sv,x1,y1,x2,i<4?y0:29.9,a0,a1,.08);for(const [w0,w1] of [[a0,s0],[s1,a1]]){plat(SKs,x0,y0,x1,y1,w0,w1,.06);plat(M.dark,x0,y0-.35,x1,y1-.35,w0,w1,.05);for(let j=1;j<5;j++){const t=j/5;tv(vzt,[mix(x0,x1,t),mix(y0,y1,t)],[mix(x0,x1,t),mix(y0,y1,t)],w0,w1)}for(const w of [w0,(w0+w1)/2,w1])J.bar(vzt,V(x0,y0+.02,w),V(x1,y1+.02,w),.09)}k.bar(vzt,V(x0,y0+.03,a0),V(x0,y0+.03,a1),.16)}
  k.box(sterk,471.4,28.4,(a0+a1)/2,6.8,2.9,a1-a0+2.4);plat(bila,474.2,29.95,486.7,27.95,a0+.4,a1-.2,.16);k.box(OBX,480.4,27.9,a0+.4,12.4,1.9,.12);k.box(OBX,480.4,27.9,a1-.2,12.4,1.9,.12)}
 for(const [w0,w1] of [[-290.2,-284.6],[-240.8,-235.4]]){k.box(vzt,447.6,27.16,(w0+w1)/2,41.6,.3,w1-w0);k.box(sterk,447.6,27.3,(w0+w1)/2,41.2,.06,w1-w0-.4);for(let i=0;i<5;i++)for(const w of [w0+.9,w1-1])k.box(M.hvac,429.4+7.9*i,28.1,w,2.1,1.6,1.7)}
 const chlad=(u,w,su,sw)=>{k.box(M.hvac,u,28.15,w,su,2.1,sw);k.box(vzt,u,29.24,w,su,.08,sw);for(let a=-1;a<=1;a+=2)for(let q=-sw/2+.75;q<sw/2;q+=1.5)k.cyl(M.black,u+a*su*.24,29.3,w+q,.48,.48,.06,14)}
 chlad(476.8,-289,2.3,8.8);chlad(476.8,-236.2,2.3,9.2);chlad(480.8,-242.4,5.6,3);k.box(vzt,472.4,28.5,-287.8,3.6,3,7);k.box(vzt,472.4,28.4,-237,3.4,2.8,7);k.box(vzt,487.6,28,-289.6,4,2.2,3.6);k.box(vzt,487.6,28,-237.6,4,2.2,3.6);k.box(vzt,482.6,27.6,-283.8,5.6,1.4,2.4);for(let i=0;i<5;i++)k.box(M.hvac,425.6,27.9,-279+6.2*i,1.7,1.6,2.4)
 // stín vrhá jen hrubá hmota domu; chodba za sklem zůstává otevřená, ať do ní večer svítí slunce
 const s=(x0,x1,y0,y1,z0,z1)=>St.box(M.white,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0);s(xi,U1-3.4,0,27.2,W0+.1,W1-.1);s(U0+1.6,xi,0,5,z(4),W1);s(428.8,486.6,27,29.4,-279.4,-245.6);s(U0-.45,U0-.1,22.7,27.6,W0,z(4));s(415.3,U0,5.1,5.8,-281,-252);for(const y of LV)s(U0,xi,y-.36,y,W0,W1);for(const y of GP)s(U1-3.6,U1,y-.3,y,W0+.1,W1-.1);s(U1-3.6,U1,26.8,27.4,W0,W1);for(const w of [W0+.2,W1-.2])s(U1-3.6,U1,0,27.4,w-.15,w+.15);s(475.6,478,27,29.2,-293.4,-284.6);s(475.6,478,27,29.2,-240.8,-231.6)
 k.build(g,{cast:false});stinidlo(St,g);zblizka(J,g,[461,14,-263],300);g.add(okna.mesh(OKNA))
 // ---- nápisy: obyčejné písmo, ne grafika hotelu
 const cedule=(tex,a,x,w,h,{noc=.9,den=0,barva=0xffffff}={})=>{const m=new T.MeshStandardMaterial({map:tex,color:barva,transparent:true,roughness:.5,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});m.emissiveMap=tex;m.emissive=new T.Color(0xffffff);m.onBeforeCompile=s=>{s.uniforms.night=G.night;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float night;').replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\ntotalEmissiveRadiance*=mix(${den.toFixed(2)},${noc.toFixed(2)},night);`)};m.customProgramCacheKey=()=>'cedule'+noc+den;const p=new T.Mesh(new T.PlaneGeometry(w,h),m);p.position.copy(a).addScaledVector(x,w/2);p.lookAt(p.position.clone().add(V().crossVectors(x,Y)));p.renderOrder=2;g.add(p)}
 cedule(napis([['COURTYARD',512,150]],{w:1024,h:300,tah:3,pismo:'700 132px Arial, Helvetica, sans-serif',mezery:14}),V(U0-.49,25.3,z(.25)),Z,MOD*3.6,MOD*3.6*300/1024,{noc:1.5,barva:0x3a2b27})
 {const L=OK*8,t=napis([...'EUROPORT'].map((q,i)=>[q,(i+.5)*256,68]),{w:2048,h:136,barva:'#15369c',tah:7,pismo:'700 124px Arial, Helvetica, sans-serif'});cedule(t,V(U0+KR+1.84-OK/2+L,5.04,W0-.05),mX,L,L*136/2048*1.05,{noc:.8})}
 cedule(napis([['EUROPORT',512,68]],{w:1024,h:136,barva:'#3f5fa8',tah:4,pismo:'700 118px Arial, Helvetica, sans-serif',mezery:22}),V(U1-17.3,24.9,W1+.05),X,15.6,15.6*136/1024,{noc:.8})
 scene.add(g);return{auta}
}
