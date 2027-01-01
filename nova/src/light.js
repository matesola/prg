import * as T from 'three'
import {MRAK} from './mraky.js'
import {surroundings,shine} from './film.js'
import {V,G,LIT,INSIDE,clamp,mix,turn} from './kit.js'
import {MASTS,POOLS} from './field.js'
// Skutečná poloha slunce nad Ruzyní pro daný čas, od ní barva oblohy, síla světla i to, kdy se rozsvítí stožáry.
export function sunAt(date,lat=50.1008,lon=14.26){const r=Math.PI/180,n=date/864e5+2440587.5-2451545,L=(280.46+.9856474*n)%360,g=(357.528+.9856003*n)*r,l=(L+1.915*Math.sin(g)+.02*Math.sin(2*g))*r,e=(23.439-4e-7*n)*r,dec=Math.asin(Math.sin(e)*Math.sin(l)),ra=Math.atan2(Math.cos(e)*Math.sin(l),Math.cos(l)),h=((18.697374558+24.06570982441908*n)%24*15+lon)*r-ra,alt=Math.asin(Math.sin(lat*r)*Math.sin(dec)+Math.cos(lat*r)*Math.cos(dec)*Math.cos(h)),az=Math.atan2(-Math.sin(h),Math.tan(dec)*Math.cos(lat*r)-Math.sin(lat*r)*Math.cos(h));return{alt:alt/r,az:(az/r+360)%360}}
// výška slunce: dole, nahoře, záře, slunce, síla, expozice, okolí
const K=[
 [-14,[.020,.024,.036],[.004,.007,.017],[0,0,0],[1,.5,.3],0,1.0,1],
 [-7,[.075,.085,.135],[.016,.032,.090],[.16,.07,.05],[1,.5,.3],0,1.0,1],
 [-3,[.36,.27,.29],[.055,.11,.25],[.80,.30,.14],[1,.5,.3],0,.92,1],
 [1,[.72,.50,.38],[.10,.20,.42],[1.1,.52,.22],[1,.46,.18],2.6,.80,1],
 [8,[.84,.72,.60],[.14,.30,.60],[1,.64,.34],[1,.70,.42],5.4,.64,1],
 [18,[.74,.82,.90],[.12,.32,.70],[.9,.72,.5],[1,.86,.68],6.8,.60,1],
 [40,[.66,.82,.99],[.10,.30,.70],[.8,.72,.6],[1,.93,.82],7.6,.56,1]]
const lerp=(a,b,k)=>Array.isArray(a)?a.map((v,i)=>mix(v,b[i],k)):mix(a,b,k)
export function mood(alt,wx={}){
 let i=0;while(i<K.length-2&&alt>K[i+1][0])i++;const k=clamp((alt-K[i][0])/(K[i+1][0]-K[i][0])),[,low,high,flare,sun,power,exposure]=K[i].map((v,j)=>lerp(v,K[i+1][j],k))
 const veil=[0,.05,.18,.55,1][wx.cover??1]??0,fog=clamp(1-(wx.vis??9999)/8000),grey=c=>{const l=c[0]*.3+c[1]*.59+c[2]*.11;return[l*.97,l,l*1.04]},o=Math.max(veil,fog),lo=lerp(low,grey(low).map(v=>v*.80),o*.9),hi=lerp(high,grey(low).map(v=>v*.62),o*.92)
 const nn=clamp((3.5-alt)/7.5)*fog*.075;[1,.88,.70].forEach((c,i)=>{lo[i]+=nn*c;hi[i]+=nn*c*.45});return{low:lo,high:hi,flare:flare.map(v=>v*(1-.92*o)),sun,power:power*(1-.955*o),exposure:exposure*(1+.22*o*(alt>0?1:0)),clouds:[.12,.35,.62,.9,1][wx.cover??1]??.3,mraky:(()=>{const kr=[0,.18,.42,.68,1],c=wx.cover??1,v=wx.vrstvy,mo=wx.rain||wx.snow||/TS/.test(wx.raw||'')?1:0;return v?[kr[v[0]]??0,(kr[v[1]]??0)*.9,(kr[v[2]]??0)*.8,mo]:[kr[c]??.3,[0,0,0,.35,0][c]??0,[0,.15,.2,0,0][c]??0,mo]})(),night:clamp((3.5-alt)/7.5),fog,veil:o}
}
export function buildLight(scene,renderer,lab,mastHeads){
 const sun=new T.DirectionalLight(0xffffff,0);scene.add(sun,sun.target);scene.fog=new T.FogExp2(0x9aa3aa,.0002);const hemi=new T.HemisphereLight(0xffffff,0x6b665c,0);scene.add(hemi)
 // osm skutečných reflektorů se přesouvá k místu, kam se kouká; ostatní stožáry svítí jen zapečeně na zem
 const at=(i,du=i<4?(MASTS[i][0]<110?6:-6):0,dw=i<4?-21:18)=>({i,p:mastHeads[i],t:[MASTS[i][0]+du,MASTS[i][1]+dw]}),land=(x,z,y=14)=>({i:-1,p:V(x,y,z),t:[x,z+1]})
 let last=null
 // u prstu D stojí ve skutečnosti jen tři stožáry, každý proto svítí na obě strany
 const SETS={C:[at(1),at(2),at(0),at(3),at(4),at(5,-10),at(5,14),at(6)],D:[at(8,-14),at(7,14),at(7,-20),at(8,20),at(9,-16),at(9,4),at(3),at(6)],L:[land(350,-84,17),land(405,-84,17),land(460,-84,17),land(440,-126),land(500,-126),land(380,-146),at(8),at(7)],P:[at(18,0,16),at(19,8,14),at(20,6,16),at(21,-4,-20),at(22,-14,-20),at(17,18,-20),at(19,-8,-14),at(20,-10,-12)],Q:[at(26,-10,18),at(27,-8,18),at(26,14,14),at(24,-14,-18),at(25,-18,-18),at(23,-8,-20),at(25,14,-16),at(21,0,-20)],F:[land(326,-250,15),land(326,-318,15),land(364,-240,15),land(364,-290,15),land(362,-346,15),land(343,-392,15),land(356,-430,15),land(396,-300,15)],A:[at(1),at(2),at(5),at(6),at(7),at(8),at(9),land(400,-86,20)]}
 const spots=SETS.C.map((q,i)=>{const s=new T.SpotLight(0xffe4c4,0,120,1.18,.75,1.7);if(i<2){s.castShadow=true;s.shadow.mapSize.set(2048,2048);s.shadow.camera.near=2;s.shadow.camera.far=110;s.shadow.bias=-.0006;s.shadow.normalBias=.05;s.shadow.radius=-3.2}/* záporný poloměr: šíře polostínu reflektoru v bodech mapy */s.visible=false;scene.add(s,s.target);return s});let set='',poradi=null
 // Stín vrhají jen první dva reflektory. Do čela se proto řadí ty, které v místě pohledu svítí nejvíc; vymění se, až když je jiný o třetinu silnější.
 const prinos=(q,x,z)=>{const dx=q.p.x-x,dz=q.p.z-z,d2=dx*dx+dz*dz+q.p.y*q.p.y,d=Math.sqrt(d2),tx=q.t[0]-q.p.x,tz=q.t[1]-q.p.z,l=Math.hypot(tx,q.p.y,tz),c=(-dx*tx+q.p.y*q.p.y-dz*tz)/(d*l);return clamp((c-Math.cos(1.18))/(Math.cos(1.18*.25)-Math.cos(1.18)))*(q.p.y<21?620:1750)*q.p.y/d/d**1.7*clamp(1-(d/120)**4)**2}
 const move=(n,x,z)=>{const jina=n!==set;if(jina){set=n;poradi=[...SETS[n]]}if(x!=null){const o=new Map(poradi.map((q,i)=>[q,prinos(q,x,z)*(!jina&&i<2?1.33:1)])),p=[...poradi].sort((a,b)=>o.get(b)-o.get(a)),v=p.slice(0,2);if(jina||v.some(q=>poradi.indexOf(q)>1)){const drzi=poradi.slice(0,2).map(q=>!jina&&v.includes(q)?q:null),nove=v.filter(q=>!drzi.includes(q));poradi=[...drzi.map(q=>q||nove.shift()),...poradi.filter(q=>!v.includes(q))]}else if(!jina)return}else if(!jina)return
  poradi.forEach((q,i)=>{spots[i].position.copy(q.p);spots[i].target.position.set(q.t[0],0,q.t[1]);spots[i].target.updateMatrixWorld();if(spots[i].castShadow)spots[i].shadow.needsUpdate=true});const used=new Set(poradi.map(q=>q.i));MASTS.forEach((m,i)=>POOLS[i].z=used.has(i)?0:1);for(const s of spots)s.intensity=(last?.night||0)*(s.position.y<21?620:1750);renderer.shadowMap.needsUpdate=true};move('C')
 // záře kolem hlavic stožárů; v mlze a vlhku se rozlije do kužele
 const g=new T.BufferGeometry(),P=[];for(const h of mastHeads)P.push(h.x,h.y,h.z);g.setAttribute('position',new T.Float32BufferAttribute(P,3))
 const halo=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,premultipliedAlpha:true,blending:T.AdditiveBlending,uniforms:{night:G.night,px:{value:900},haze:{value:.3}},vertexShader:'uniform float px,haze;varying float f;void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min((9.+26.*haze)*px/-p.z,900.);f=exp(-p.z*p.z*.0000004*(1.+30.*haze));}',fragmentShader:'uniform float night,haze;varying float f;void main(){float d=length(gl_PointCoord-.5)*2.;float a=max(0.,1.-d);gl_FragColor=vec4(vec3(1.,.86,.66)*night*f*(pow(a,7.)*.9+a*a*(.05+.12*haze)),0.);}'}));halo.frustumCulled=false;halo.renderOrder=5;halo.userData.stale=1;scene.add(halo)
 const vec=c=>V(...c),state={dir:V(0,1,0),key:'',env:null,half:0}
 const api={sun,spots,halo,state,
  set({alt,az,wx={}}){
   const m=mood(alt,wx),a=az*Math.PI/180,h=Math.max(alt,-4)*Math.PI/180,[x,z]=turn(Math.sin(a),-Math.cos(a));state.dir.set(x*Math.cos(h),Math.sin(h),z*Math.cos(h)).normalize();lab.sun.copy(state.dir);api.mood=last=m
   const n=m.night;G.night.value=n;G.wet.value=wx.rain?1:(wx.vis??9999)<3000&&!wx.snow?.55:0;lab.set({low:vec(m.low),high:vec(m.high),flare:vec(m.flare),sunD:state.dir,ground:vec(m.low.map(v=>v*.5)),clouds:(MRAK.mk.set(...m.mraky),MRAK.mz.set(state.dir.x/Math.max(state.dir.y,.12),state.dir.z/Math.max(state.dir.y,.12),.42*Math.min(1,Math.max(0,state.dir.y*6))*(1-Math.min(1,Math.max(0,(m.mraky[0]-.7)/.25)))*(1-m.mraky[3]*.6)),m.clouds),starry:alt<-6?(1-m.veil)*.5:0,exposure:m.exposure*(1+.12*n),disk:alt>-1&&m.veil<.5?1:0,rays:.22*(1-m.veil),
    warm:V(.014,.004,-.014),cool:n>.5?V(-.002,.003,.010):V(.0,.002,.004),contrast:mix(.30,.22,n),saturation:mix(1.14,1.05,n),vignette:.34,grain:.022,lift:.0,fringe:.0012,ridges:(wx.vis??9999)<6000?0:.16,summit:0,hill:V(.10,.12,.10).multiplyScalar(clamp((m.low[1]-.01)*1.5))})
   sun.visible=m.power>.05;sun.color.setRGB(...m.sun);sun.intensity=m.power;hemi.color.setRGB(...m.high);hemi.intensity=mix(.35,.62,clamp((alt-6)/14))*(1-n*.6)
   if(n>.15){hemi.color.setRGB(1,.80,.56);hemi.groundColor.setRGB(.9,.74,.55);hemi.intensity=.10*n}else hemi.groundColor.setRGB(.42,.40,.36)
   for(const s of spots){s.visible=n>.05;s.intensity=n*(s.position.y<21?620:1750)}
   const f=scene.fog;f.color.setRGB(...m.low).multiplyScalar(.96);const vis=wx.vis??9999;f.density=vis>=9000?mix(.00011,.00016,m.veil):1.9/Math.max(vis,120);/* mlha bez srážek je přízemní: záporná hustota přepne výpočet ve film.js */state.nizka=vis<1500&&!wx.rain&&!wx.snow;if(state.nizka)f.density*=-1.45;/* u země hustší, nahoře řidší než stejnoměrná mlha */state.boure=/TS/.test(wx.raw||'');halo.material.uniforms.haze.value=clamp(.12+m.fog*1.1+(wx.rain?.4:0))
   for(const m of INSIDE)m.emissiveIntensity=m.userData.glow*mix(.05,2.6,n);scene.environmentIntensity=mix(.66,1,Math.max(n,m.veil*.8));for(const l of LIT){const u=l.userData;l.color.copy(u.base).multiplyScalar(mix(u.day,u.power,n))}
   const key=[alt.toFixed(0),Math.round(az/4),wx.cover,wx.vis,n.toFixed(2)].join();if(key!==state.key){state.key=key;state.env?.dispose();const g=m.low.map(v=>v*.42),lamp=n*.22;state.env=surroundings(renderer,state.dir,{low:vec(m.low.map(v=>v+lamp*.10)),high:vec(m.high),flare:vec(m.flare),ground:V(g[0]+lamp*.9,g[1]+lamp*.72,g[2]+lamp*.5),band:new T.Color(m.low[0]*.30+lamp*.25,m.low[1]*.31+lamp*.2,m.low[2]*.31+lamp*.14),height:.05,ragged:.35,sunPower:m.power>.3?m.power*5:0,strips:n>.4?.9*n:0});scene.environment=state.env}
   lab.bloom.strength=mix(.17,.34,n);api.shade(null,true)
  },
  // stínová mapa sleduje místo, kam se kouká
  // U hranice dvou rozsahů se drží ten poslední, jinak by při sledování letadla přeskakovala ostrost.
  shade(focus,force){const f=focus||state.at||V(100,0,-40),d=focus?focus.d:state.d||200,near=d<(state.half===72?104:95),half=near?72:d<(state.half===175?350:330)?175:290,c=V(clamp(f.x,-20,520),0,clamp(f.z,-140,120));if(!near)c.set(d<330?clamp(f.x,100,400):250,0,d<330?clamp(f.z,-60,40):-10);if(f.x<-90||f.x>620||f.z<-230||f.z>240)c.set(f.x,0,f.z);if(near)c.y=Math.max(0,(f.y||0)-8);/* letadlo ve vzduchu a jeho stín na zemi leží na stejném paprsku */move(d>330?'A':f.z<-470||f.x<250&&f.z<-410?'Q':f.x>280&&f.z<-200?'F':f.z<-215?'P':f.z<-78&&f.x>290?'L':f.x>225&&f.z>10?'D':f.x>300?'L':'C',f.x,f.z);if(!force&&state.half===half&&state.at&&c.distanceTo(state.c||V(1e6))<half*.18)return false;state.half=half;state.at=V(f.x,f.y||0,f.z);state.d=focus?focus.d:state.d;state.c=c
   shine(sun,state.dir,half,{size:4096,far:760,bias:-.0006,normal:near?.11:.22,at:c,soft:.26});sun.shadow.needsUpdate=true;renderer.shadowMap.needsUpdate=true;return true}
 };
 // ---- blesky v bouřce: záblesk v oblacích (MRAK.bl čte obloha) a krátké přisvětlení země. Nejvýš tři záblesky na jeden výboj, výboje nejméně 5 s od sebe.
 // Hrom patří zvuku: state.hrom = {t: performance.now() výboje, a: směr v radiánech, dal: vzdálenost v km (odhad pro zpoždění)}.
 const B={za:4,od:9,p:[],z:0};api.boure=(dt,klid)=>{let s=0;if(state.boure&&!klid){B.za-=dt;if(B.za<0){B.za=5+Math.random()*13;B.od=0;B.p=[0,.11+Math.random()*.08,.27+Math.random()*.12].slice(0,1+(Math.random()*3|0));const a=Math.random()*6.283;MRAK.bl.y=Math.cos(a);MRAK.bl.z=Math.sin(a);state.hrom={t:performance.now(),a,dal:1+Math.random()*7}}B.od+=dt;for(const p of B.p)if(B.od>=p)s+=Math.exp(-(B.od-p)/.075);s=Math.min(1,s)}
  if(s<.004&&B.z<.004)return 0;if(B.z<.004)B.h=[hemi.intensity,hemi.color.clone()];MRAK.bl.x=s;hemi.intensity=B.h[0]+s*.9;hemi.color.copy(B.h[1]).lerp(new T.Color(.78,.85,1),s*.7);B.z=s;if(s<.004){hemi.intensity=B.h[0];hemi.color.copy(B.h[1]);MRAK.bl.x=0}return s}
 return api
}
