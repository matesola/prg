import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {daylight,film} from './film.js'
import {V,G,clamp,mix,ease,toScene,toMap,turn,skin,MAT,lit,shadows,dalka,STIN} from './kit.js'
import {buildPier,STANDS} from './pier.js'
import {buildFront} from './front.js'
import {Bridges} from './bridges.js'
import {ground,buildField,buildMasts,buildSmall,rozsvit} from './field.js'
import {buildAviaticka} from './aviaticka.js'
import {buildVyhlidky} from './vyhlidky.js'
import {buildDomky} from './domky.js'
import {buildSever} from './sever.js'
import {Plot} from './plot.js'
import {Vybava} from './vybava.js'
import {buildPozorovatel,VYHLIDKY} from './pozorovatel.js'
import {buildLampy} from './lampy.js'
import {buildRunways,buildLights,run,off} from './runway.js'
import {buildAround} from './around.js'
import {buildDominanty} from './dominanty.js'
import {buildHotel} from './hotel.js'
import {buildParkdum} from './parkdum.js'
import {buildTerminal,DSTANDS,DNOSE} from './terminal.js'
import {buildT1,T1STANDS,FA,FB} from './t1.js'
import {buildMarks} from './marks.js'
import {buildGreen} from './green.js'
import {park} from './technika.js'
import {Provoz} from './provoz.js'
import {rytmus,DEN} from './rytmus.js'
import {Drobnosti} from './drobnosti.js'
import {minut} from './slunce.js'
import {miry,FAZE,svet} from './obsluha.js'
import {dopravce} from './livery.js'
import {nacti} from './lide.js'
import {nactiDotyk} from './dotyk.js'
import {OHNISKO} from './davka.js'
import {Personal} from './personal.js'
import {makePlane,facing} from './planes.js'
import {buildLight,sunAt} from './light.js'
import {Live,index,weather} from './live.js'
import {Mirror,WET,precipitation} from './wet.js'
import {buildUI} from './ui.js'
import {Fotograf,UHLU} from './foto.js'
import {plan} from './karta.js'
import {okna,protoc} from './tabule.js'
import {MISTA} from './mista.js'
import {podPrstem,priblizeni,uz} from './blizko.js'
import {buildRezie} from './rezie.js'
import {Fotomod} from './fotomod.js'
import {Zvuk} from './zvuk.js'
import {teren,MESTO} from './teren.js'
import {CAST as FIRST,CASTD,CASTT,LOOP,KOLA,PERIODA,NOSE,ready,pose,vlecna,odmCas,zMapy,uStani,cas as casLetu,deje} from './demo.js'
// celé moduly pro epochu 1968: její balík je nesmí přibalit podruhé, dostane je v D.dnes
import * as kitM from './kit.js'
import * as strojM from './stroj.js'
import * as chovaniM from './chovani.js'
import * as planesM from './planes.js'
import * as lideM from './lide.js'
// ?mereni: skrytá stránka na změření telefonu (public/nova/mereni.js), běží v ní vždycky ukázka
const mer={};{const q=new URLSearchParams(location.search);if(q.has('mereni')){q.set('stuj','');q.set('mod','ukazka')}mer.Q=q}
mer.kroky=[];const krok=n=>mer.kroky.push([n,performance.now()]);krok('skript')
const $=s=>document.querySelector(s),Q=mer.Q,still=matchMedia('(prefers-reduced-motion: reduce)').matches
const canvas=$('canvas')
let R;try{R=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'})}catch{window.__chyba?.('webgl');throw Error('WebGL')}
// telefon umí aplikaci na pozadí grafiku sebrat; když ji do dvou vteřin nevrátí, řekneme to a nabídneme nové načtení
{let t=0;canvas.addEventListener('webglcontextlost',()=>{clearTimeout(t);t=setTimeout(()=>window.__chyba?.('grafika'),2000)});canvas.addEventListener('webglcontextrestored',()=>{clearTimeout(t);document.body.classList.remove('chyba')})}
shadows(R);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.shadowMap.autoUpdate=false;R.toneMapping=T.NoToneMapping;R.outputColorSpace=T.LinearSRGBColorSpace
const S=new T.Scene(),C=new T.PerspectiveCamera(34,1,.4,16000),start=V(.3,.4,-.8);daylight(start,{glow:1,taps:16,search:8})
const lab=film(R,S,C,{sun:start,ao:.95,reach:.06,near:.25,wide:2.6,bloom:[.30,.55,1.15]})
const orbit=new OrbitControls(C,canvas);Object.assign(orbit,{enableDamping:true,dampingFactor:.07,minDistance:5,maxDistance:2600,maxPolarAngle:1.555,rotateSpeed:.55,zoomSpeed:.8,screenSpacePanning:false})
// ---- velikost obrazu
let W=0,H=0,px1=1,foto=null;let E68=null;const base=()=>foto?.on?foto.fov:E68?.fov||(W<H?46:34);const body=(h,f)=>{const p=h/(2*Math.tan(f*Math.PI/360));for(const o of points)o.material.uniforms.px.value=p};function fov(f){if(Math.abs(C.fov-f)<.001&&fov.h===H)return;C.fov=f;fov.h=H;C.updateProjectionMatrix();body(H*px1,f)}
// velikost se bere z plátna, ne z okna: na ploše iPhonu okno hlásí méně, než kolik displej opravdu má, a dole by zůstal pruh
function size(){W=canvas.clientWidth||innerWidth;H=canvas.clientHeight||innerHeight;const px=Math.min(devicePixelRatio||1,2,Math.sqrt(+(Q.get('mp')||2.9)*1e6/(W*H)))*(lab?.meritko||1);R.setPixelRatio(px);R.setSize(W,H,false);C.aspect=W/H;px1=px;fov.h=0;fov(base())}
const points=[]
// ---- stavba
const load=u=>new T.TextureLoader(mgr).load(u,t=>t.image?.decode?.().catch(()=>{})),mgr=new T.LoadingManager();mgr.onProgress=(u,n,m)=>{const e=$('#nacitam i');if(e)e.style.transform=`scaleX(${(.04+.9*n/Math.max(m,18)).toFixed(3)})`};const field=buildField(S,load,R.capabilities.getMaxAnisotropy());buildPier(S);buildTerminal(S,{ground,tex:field.deck,lit});buildFront(S,{ground,tex:field.pred1});const t1=buildT1(S,{lit}),bridges=new Bridges(S,0,new Map([[FA,t1.gA],[FB,t1.gB]])),heads=buildMasts(S);buildSmall(S);buildVyhlidky(S);buildDomky(S);buildSever(S)
const [around,geo,lot,lot1,lot2,lot3,cary,drahy,pasy,plotData,lot4,lot5,lot6]=await Promise.all(['/nova/t/okoli.json','/geo.json','/nova/t/parkoviste.json','/nova/t/predt1.json','/nova/t/predt2.json','/nova/t/vychod.json','/nova/t/cary.json','/nova/t/drahy.json','/nova/t/pasy.json','/nova/t/plot.json','/nova/t/jih.json','/nova/t/cargo.json','/nova/t/hf.json'].map(u=>fetch(u).then(r=>r.json())));for(const l of [lot1,lot2,lot3,lot4,lot5,lot6]){lot.auta.push(...l.auta);lot.stromy.push(...l.stromy)}const plot=new Plot(S,plotData);const avi=buildAviaticka(S,field),lampy=lot3.lampy;rozsvit(lampy);buildLampy(S,lampy);const MS=new T.Group();MS.position.y=MESTO;S.add(MS);const hotel=buildHotel(MS),dum=buildParkdum(MS,field.roofM);lot.auta.patra=[...[...hotel.auta,...dum.auta].map(([x,y,...z])=>[x,y+MESTO,...z]),...avi.auta];for(let i=0;i<lot3.smart.length;i+=4){const[u,w,r,k]=lot3.smart.slice(i,i+4);lot.auta.patra.push([u,w<-170?avi.pat.N:avi.pat.S,w,r,k])};const extra=buildAround(S,around,field),dominanty=buildDominanty(S,lab.air),greens=buildGreen(S,lot.stromy),strips=buildRunways(S,load,R.capabilities.getMaxAnisotropy(),pasy),lines=cary.c.concat(drahy.c),marks=buildMarks(S,{...cary,c:lines},load,R.capabilities.getMaxAnisotropy());points.push(buildLights(S,geo,lines,lampy));const vybava=new Vybava(S);zMapy(geo);field.plates.push(...strips);for(const o of S.children)if(!o.name&&(o.isMesh||o.isGroup||o.isLOD)&&!o.isInstancedMesh)o.name=field.plates.includes(o)||marks.includes(o)?'zem':'stavby';index(geo)
const L=buildLight(S,R,lab,heads);lab.velikost=()=>foto?.on||size();lab.pred=(C,h)=>{if(E68){E68.pred(C,h);return}dalka(C,h);greens.step(C);plot.step(C);vybava.step(C,light==='ted'?WX:{});provoz?.stojici.step(C,h);provoz?.P.davka.step(C,h);lide?.D.davka.step(C,h)};points.push(L.halo);const mirror=new Mirror(R,S,[...field.plates,...marks]),sky=precipitation(S);let dotyk=null;nactiDotyk(S,load).then(d=>{mirror.plane.push(d.m);dotyk=d}).catch(e=>console.warn('stíny dotyku',e));size();addEventListener('resize',size)
// ---- pozemní technika a silnice, stejné v obou režimech; dotáhne se hned po prvním snímku
let provoz=null;const technika=park(S,1900).then(P=>{provoz=new Provoz(P,lot.auta);R.shadowMap.needsUpdate=true}).catch(e=>console.warn('technika',e))
// ---- lidé: dotáhnou se až po technice
let lide=null,drob=null;technika.then(()=>nacti(S)).then(D=>{lide=new Personal(D,bridges,S);drob=new Drobnosti(S,D,provoz);R.shadowMap.needsUpdate=true}).catch(e=>console.warn('lidé',e))
// ---- režimy
const now=()=>new Date(),live=new Live();let mode='zivo',light=Q.get('svetlo')||'ted',WX={cover:1,vis:9999},wxOk=false,sim=null/* počasí nastavené v panelu, null = skutečné */,vlastni=0,popis='',clock0=performance.now()-(+(Q.get('cas')??205))*1000,sel=null
let mesic=11;const planes=new Map(),add=async(key,type,air,reg)=>{if(planes.has(key))return;planes.set(key,null);try{if(!air&&/^[0-9a-f]{6}$/.test(key))try{air=(await(await fetch('/api/ac?hex='+key+'&o=1')).json())?.op||''}catch(e){}   // letadlo bez volacího znaku (stojí, posádka ho ještě nezadala): dopravce z rejstříku
 const p=await makePlane(type,air,reg);if(!p){return}p.visible=false;p.traverse(o=>o.userData.key=key);S.add(p);planes.set(key,p)}catch(e){console.warn('model',type,e)}}
const CAST=[...FIRST],cast=async c=>{await add('u'+c.id,c.type,c.air);const p=planes.get('u'+c.id);if(!p)return;ready(c,p.userData.L);c.gear={visible:false}}
for(const c of FIRST)await cast(c)
let RYT=DEN;function lightNow(){const y=now().getUTCFullYear(),d={rano:Date.UTC(y,5,21,6,0),vecer:Date.UTC(y,5,21,18,25),noc:Date.UTC(y,11,21,21,0),cas:vlastni}[light],s=sunAt(d||+now()),real=light==='ted';mesic=new Date(d||+now()).getUTCMonth();G.season.value=[1,1,.85,.4,.1,0,0,.15,.25,.45,.85,1][new Date(d||+now()).getUTCMonth()];G.snow.value=(sim||(real?WX:{})).snow?1:0;G.jaro.value=[0,0,.5,1,.7,.1,0,0,0,0,0,0][mesic];G.podzim.value=[0,0,0,0,0,0,0,.1,.5,1,.8,.2][mesic];{const ob=G.jaro.value>.5?'j':G.podzim.value>.5?'p':G.season.value>.5?'z':'l';if(extra.trees.userData.w!==ob){extra.trees.userData.w=ob;extra.trees.userData.paint(ob);greens(G.season.value,ob)}};{const m=minut(new Date(d||+now())),s=light+(light==='cas'?m/30|0:'');RYT={...rytmus(m,sim||(real?WX:{})),kl:s,skok:RYT.skok+(s!==RYT.kl?1:0)}}L.set({alt:Q.has('alt')?+Q.get('alt'):s.alt,az:Q.has('az')?+Q.get('az'):s.az,wx:sim||(real?WX:{cover:1,vis:9999})});points[0].material.uniforms.haze.value=Math.abs(S.fog.density);sky.set(sim||(real?WX:{}),L.mood.low,L.mood.night);hud()}
// ---- pohledy
const views={letadlo:()=>W<H?[[90,3,-100],[112,7,-62]]:[[92,3.2,-96],[124,5,-50]],prst:()=>W<H?[[214,38,-150],[86,3,-42]]:[[216,21,-113],[88,3,-44]],t1:()=>W<H?[[414,30,-318],[285,13,-286]]:[[370,22.2,-206],[262,14.5,-318]],terminal:()=>W<H?[[640,46.8,-131],[404,17.8,-87]]:[[548,27.8,-138],[404,11.8,-62]],letiste:()=>[[760,330,-760],[150,0,-40]],draha:()=>{const a=run(0,W<H?-44:-52,W<H?-7:-11),b=run(0,W<H?170:290,W<H?1:-1);return[[a[0],W<H?12.5:11,a[1]],[b[0],1,b[1]]]},draha30:()=>{const a=run(1,3241+(W<H?46:54),W<H?8:12),b=run(1,3241-(W<H?170:290),0);return[[a[0],W<H?13:11,a[1]],[b[0],1,b[1]]]}}
// na výšku kamera couvne, ať se do záběru vejde totéž co na šířku
const wide=([p,t])=>W<H?[p.map((v,i)=>t[i]+(v-t[i])*1.28),t]:[p,t]
let lift=0,bok=0,fly=null,follow=null,touched=0,drift=0;function go(name,cut){follow=null;odkud=null;const [p,t]=(Array.isArray(name)?wide(name):views[name]()).map(q=>V(...q));if(cut||still){C.position.copy(p);orbit.target.copy(t);fly=null}else fly={t:0,p0:C.position.clone(),t0:orbit.target.clone(),p,q:t,d:mix(2.2,4.2,clamp(C.position.distanceTo(p)/900))}}
go.stop=()=>{fly=null;follow=null}
// v Tower Mode převezme kameru až tažení nebo kolečko, pouhé klepnutí jen ukáže ovládání
let tah=null;canvas.addEventListener('pointerdown',e=>tah=[e.clientX,e.clientY]);canvas.addEventListener('pointermove',e=>{if(rezie.on&&tah&&e.buttons&&Math.hypot(e.clientX-tah[0],e.clientY-tah[1])>8)rezie.touch()});canvas.addEventListener('wheel',()=>rezie.on&&rezie.touch(),{passive:true})
for(const e of ['pointerdown','wheel'])canvas.addEventListener(e,()=>{touched=performance.now();if(!fly?.keep)fly=null},{passive:true})
// ---- výběr letadla
const ray=new T.Raycaster();let down=null;// když je ovládání schované, první klepnutí ho jen ukáže
canvas.addEventListener('pointerdown',e=>{if(!e.isPrimary){down=klep=null;clearTimeout(ceka);return}down=[e.clientX,e.clientY,rezie.on||document.body.classList.contains('klid')]})
// klepnutí počká čtvrt vteřiny, jestli z něj nebude dvojí
let klep=null,ceka=0,odkud=null,byl=null;canvas.addEventListener('pointerup',e=>{if(!down||!e.isPrimary||e.button||Math.hypot(e.clientX-down[0],e.clientY-down[1])>9){klep=null;return}const x=e.clientX,y=e.clientY,t=performance.now(),jen=down[2];down=null;clearTimeout(ceka)
 if(klep&&t-klep[2]<330&&Math.hypot(x-klep[0],y-klep[1])<34){klep=null;kMistu(x,y);return}klep=[x,y,t];if(!jen&&!foto?.on)ceka=setTimeout(vyber,250,x,y)})
function vyber(x,y){if(vyh.on){let k=null,bd=64;const v=V();for(const[q,p]of planes)if(p?.visible){v.copy(p.position);v.y+=3;v.project(C);if(v.z>1)continue;const d=Math.hypot((v.x*.5+.5)*W-x,(.5-v.y*.5)*H-y);if(d<bd){bd=d;k=q}}vyh.sleduj(k);return}ray.setFromCamera(new T.Vector2(x/W*2-1,1-y/H*2),C);let best=null,bd=46;const v=V();for(const [k,p] of planes)if(p?.visible){v.copy(p.position);v.y+=3;v.project(C);if(v.z>1)continue;const d=Math.hypot((v.x*.5+.5)*W-x,(.5-v.y*.5)*H-y);if(d<bd){bd=d;best=k}}const hit=ray.intersectObjects([...planes.values()].filter(p=>p?.visible),true)[0];const k=hit?hit.object.userData.key:best;if(k!==sel)follow=null;sel=k;show()}
function kMistu(x,y){if(vyh.on){vyh.lupa0();return}const c=C.position,vozy=()=>provoz?[...provoz.P.vozy.filter(v=>v.on&&!v.parkuje),...provoz.park].map(v=>({x:v.x,y:v.y,z:v.z,delka:v.D?.L||4.4})):[],h=podPrstem({S,C,planes,vozy},x/W*2-1,1-y/H*2);if(!h)return;if(rezie.on)rezie.touch()
 // kdo si mezitím odjel jinam, začíná přiblížení znovu odsud
 if(byl&&c.distanceTo(byl)>Math.max(25,h.d*1.5))odkud=null;let o;if(uz(h.d)){o=odkud||{p:c.clone().sub(h.b).multiplyScalar(4).add(h.b),q:h.b};odkud=null}else{if(!odkud)odkud={p:c.clone(),q:orbit.target.clone()};o=priblizeni(c,h);if(h.k&&jede(h.k)){const p=planes.get(h.k);o.q=p.position.clone().add(V(0,3.4,0));o.p=c.clone().sub(o.q);o.p.multiplyScalar(Math.max(26,o.p.length()*.45)/o.p.length()).add(o.q);o.p.y=Math.max(o.p.y,1.6);sel=h.k;o.keep=h.k}}
 byl=o.p.clone();follow=null;touched=performance.now();show();if(still){c.copy(o.p);orbit.target.copy(o.q);if(o.keep)follow=o.keep;return}fly={t:0,p0:c.clone(),t0:orbit.target.clone(),p:o.p,q:o.q.clone(),d:clamp(.55+c.distanceTo(o.p)/900,.55,1.3)};if(o.keep)fly.keep=o.keep}
const jede=k=>k[0]==='u'?(planes.get(k)?.userData.v||0)>.4:(live.ac.get(k)?.v||0)>.4
const card=()=>{if(!sel||!planes.get(sel))return false;const c=sel[0]==='u'&&CAST.find(q=>'u'+q.id===sel),o=c||live.ac.get(sel);if(!o)return false;ui.card(o,c||null,follow===sel||fly?.keep===sel);return true};function show(){if(!sel){if(ui.open==='let')ui.close(false);return}if(!card()){sel=null;if(ui.open==='let')ui.close(false)}}
function chase(key){const p=planes.get(key);if(!p)return;sel=key;const L=p.userData.L||38;let k=L/38*(W<H?1.6:1.1),f=V(0,0,-1).applyQuaternion(p.quaternion),s=V(-f.z,0,f.x),t=p.position.clone().add(V(0,3.4,0)),near=p.position.y<5;const c=key[0]==='u'?CAST.find(q=>'u'+q.id===key):live.ac.get(key),stoji=near&&(key[0]==='u'?c?.stand&&c.gear?.visible:(c?.v||0)<1);if(stoji){f.multiplyScalar(-1.15);k=Math.min(k,W<H?1.6:1.3)} // u stání se kouká od ocasu a zprava, vlevo stojí most

 fly={t:0,p0:C.position.clone(),t0:orbit.target.clone(),p:t.clone().addScaledVector(f,34*k).addScaledVector(s,26*k).add(V(0,near?1.5+Math.max(0,k-1.2)*5:4*k,0)),q:t,d:clamp(C.position.distanceTo(t)/500,2.4,5),keep:key};show()}
// ---- popisky
const near=()=>[...live.ac.values()].filter(o=>{if(o.hidden)return false;const [x,z]=toScene(o.x,o.y);return o.agl<5&&(x>-30&&x<235&&z>-130&&z<-30||x>225&&x<540&&z>60&&z<135||x>-30&&x<205&&z>-410&&z<-185||x>40&&x<300&&z>-690&&z<-410)}).length
function hud(){queueMicrotask(()=>ui.osa.obnov());const n=near();$('#stav').textContent=E68?'Rekonstrukce, ne živý provoz':mode==='ukazka'?'Ukázka, ne živý provoz':live.ok&&!live.count?'V okolí teď žádné letadlo nevysílá':live.ok?`${live.count} ${live.count===1?'letadlo':live.count<5?'letadla':'letadel'} živě${n?`, ${n} u terminálů`:''}`:'Živá data teď nejdou';document.body.dataset.mod=mode;document.body.classList.toggle('bezdat',mode==='zivo'&&!live.ok)
 const t=now().toLocaleTimeString('cs-CZ',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Prague'}),w=['jasno','skoro jasno','polojasno','oblačno','zataženo'][WX.cover];$('#cas').textContent=light==='ted'?t+(wxOk?', '+(WX.rain?'prší':WX.snow?'sněží':WX.vis<1500?'mlha':WX.vis<5000?'opar':w)+(WX.temp!=null?', '+String(Math.round(WX.temp)).replace('-','−')+' °C':''):''):({rano:'Letní ráno, jasno',vecer:'Letní večer, jasno',noc:'Zimní noc, jasno',cas:popis+', jasno'})[light];const h=$('#hod');if(h){const x=light==='ted'?t:light==='cas'?popis.split(' ').pop():'';if(h._x!==x){const b=h._x||'';h._x=x;h.hidden=!x;hodinky(h,x,b)}if(x)$('#cas').textContent=light==='ted'?$('#cas').textContent.slice(t.length+2):'jasno'}simHud()}
function simHud(){const c=$('#cas'),h=$('#hod');if(light==='cas'&&h&&!h.hidden){const o=popis.split(' ')[0];c.textContent=(o==='Dnes'?'':o+', ')+(sim?sim.n:'jasno');return}if(!sim)return;c.textContent=light==='ted'?(h&&!h.hidden?'':now().toLocaleTimeString('cs-CZ',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Prague'})+', ')+sim.n:c.textContent.replace(/jasno$/,sim.n)}
function hodinky(h,x,b){const p=x.padStart(5,'0');h.innerHTML=okna(p,5);h.setAttribute('aria-label',x);protoc(h.firstChild,b&&b.padStart(5,'0'))}
function setMode(m){mode=m;sel=null;show();for(const [k,p] of planes)if(p)p.visible=false;for(const b of bridges.list)if(b.s){docks[b.s]='';bridges.aim(b.s,null)}R.shadowMap.needsUpdate=true;hud()}
const setLight=(n,d,p)=>{if(E68){/* v roce 1968 zůstává den 2. 5. 1968, z dneška se bere jen hodina */const t=new Date(n==='ted'||!d?Date.now():d);if(n==='ted'||n==='cas'&&t.getUTCFullYear()!==1968){n='cas';d=Date.UTC(1968,4,2,t.getUTCHours(),t.getUTCMinutes());p=p68(d)}}light=n;if(d){vlastni=d;popis=p}lightNow()}
const fotograf=new Fotograf(R,S,L,lab);
// dodatečná fotka pro sbírku: model stojí stranou ve vrstvě, kterou vidí jen fotograf
async function dofot(typ,linka,reg){const p=await makePlane(typ,linka,reg);if(!p)return null;p.position.set(3400,0,3400);const u=p.userData;for(let i=0;i<30;i++)u.krok?.(.1,{y:0,hd:0,gnd:true,v:0,vr:0,couva:false,drah:false,stoji:200,motory:0,pitch:0},p.position,34,1600);p.traverse(o=>{o.layers.set(1)});p.visible=true;S.add(p);const l=[];let n=0
 await new Promise(r=>{const c=document.createElement.bind(document);fotograf.fot(p,(i,d)=>{const k=c('canvas');k.width=d.width;k.height=d.height;k.getContext('2d').putImageData(d,0,0);l[i]=k;if(++n>=UHLU)r()});const h=setInterval(()=>{if(n>=UHLU||fotograf.fronta?.p!==p){clearInterval(h);setTimeout(r,120)}},300)});S.remove(p);return n?l:null}
const ui=buildUI({geo:()=>geo,qnh:()=>live.qnh||1013.25,kde:()=>C.position,cil:()=>orbit.target,polohy:()=>{const l=[];for(const[k,p]of planes)if(p?.visible){const f=V(0,0,-1).applyQuaternion(p.quaternion);l.push({x:p.position.x,z:p.position.z,dx:f.x*50,dz:f.z*50,tu:k===sel})}return l},miry:k=>{const u=planes.get(k)?.userData;return u&&[u.L,u.SP]},plan:()=>plan(geo),foto:(k,done)=>{const p=k&&planes.get(k);if(p)fotograf.fot(p,done);else fotograf.zrus()},shora:async(k,z,done)=>{let p=planes.get(k);if(!p&&z?.t){p=await makePlane(z.t,(z.f||'').slice(0,3),z.r).catch(()=>null);if(!p)return done(null);p.position.set(3400,0,3400);S.add(p);fotograf.shora(p,done);S.remove(p);return}if(p)fotograf.shora(p,done);else done(null)},sim:()=>sim,setSim:o=>{sim=o||(E68?E68.tehdy||E68.pocasi:null);lightNow()},wxE:()=>sim||(light==='ted'?WX:{cover:1,vis:9999}),skutecne:()=>wxOk?[['jasno','skoro jasno','polojasno','oblačno','zataženo'][WX.cover]||'',WX.rain?'prší':WX.snow?'sněží':WX.vis<1500?'mlha':'',WX.temp!=null?String(Math.round(WX.temp)).replace('-','−')+' °C':''].filter(Boolean).join(', '):'počasí teď nejde zjistit',sel:()=>sel,pick:k=>{sel=k;if(!k)follow=null},go:n=>{touched=performance.now();go(n)},live:()=>[...live.ac.values()].filter(o=>!o.hidden),ok:()=>live.ok,pocet:()=>live.count,cast:()=>CAST,mode:()=>mode,light:()=>light,setLight,setMode:m=>{chosen=true;setMode(m)},has:k=>!!planes.get(k)?.visible,follow:k=>{touched=performance.now();if(planes.get(k)?.visible)chase(k);else{sel=null;go('letiste')}},toggleFollow:()=>{if(follow===sel||fly?.keep===sel){follow=null;fly=null}else chase(sel);show()},refresh:()=>show(),far:()=>live.far,sleduje:()=>follow===sel||fly?.keep===sel,dofot,vyhlidky:VYHLIDKY,vyhlidka:(id,k)=>vyhlidka(id,k),vyhKonec:()=>vyh.konec(),odVyhlidky:k=>odVyhlidky(k),tower:()=>tower(),konec:()=>tower(false),fotit:()=>foto.prepni(true),cas:()=>[$('#hod')?._x,$('#cas').textContent].filter(Boolean).join(', ')})
const rezie=buildRezie({C,S,R,planes,orbit,fov,base,still,sun:()=>L.state.dir,trend:k=>{const o=live.ac.get(k);return o?live.trend(o):null},vr:k=>live.ac.get(k)?.vr||0,stand:k=>k[0]==='u'?(c=>c?.gear?.visible?c.stand:0)(CAST.find(q=>'u'+q.id===k)):live.ac.get(k)?.st18||0,places:()=>MISTA.filter(m=>m.id!=='007'&&!m.vy).map(m=>({...m,v:typeof m.v==='string'?views[m.v==='30'?'draha30':m.v]():wide(m.v)})).concat({n:'Celé letiště',v:views.letiste()}),deje:()=>[...drob?.deje()||[],...lide?.deje()||[]],cap:o=>ui.cap(o,o.k&&CAST.find(q=>'u'+q.id===o.k),o.k&&live.ac.get(o.k)),fade:b=>document.body.classList.toggle('strih',b)})
// ---- vyhlídky u drah: pohled z valu, kamera se otáčí za letadlem
const vyh=buildPozorovatel({C,orbit,planes,base,fov,still,kdo:dt=>rezie.kdo(dt),fade:b=>document.body.classList.toggle('strih',b),zmena:m=>{orbit.enabled=!m;if(m&&prichod)prichod();prichod=null;ui.vyhlidka(m);if(!m)fov.h=0},stav:o=>{const c=o.k&&CAST.find(q=>'u'+q.id===o.k),l=o.k&&live.ac.get(o.k),e=mode==='ukazka'&&!o.k?dalsiDej(casSmycky()):null;const pr=o.dalsi&&(CAST.find(q=>'u'+q.id===o.dalsi.k)||live.ac.get(o.dalsi.k));ui.vyStav(o,c,l,pr?{o:pr,tt:o.dalsi.q.tt}:e?`Další ${e[2]} ${e[0]-casSmycky()>75?'asi za '+Math.round((e[0]-casSmycky())/60)+' min':'za '+Math.max(5,Math.round((e[0]-casSmycky())/5)*5)+' s'}`:'')}});let prichod=null
// co se v ukázce na dráze děje: [kdy to začne být vidět, kdo, co]
const DEJE=()=>deje(RYT.mraz),casSmycky=()=>((performance.now()-clock0)/1000)%PERIODA,dalsiDej=(t,co)=>{const l=DEJE().filter(e=>!co||e[2]===co),e=l.find(e=>e[0]>t);return e||l[0]&&[l[0][0]+PERIODA,l[0][1],l[0][2]]}
// letadlo na přistání nebo u dráhy se dá sledovat z valu
function odVyhlidky(k){if(k[0]==='u'){const c=CAST.find(q=>'u'+q.id===k);return c?.co==='vzlet'||c?.co==='ven'?'H':c?.co==='pristani'?'K':''}const o=live.ac.get(k),p=planes.get(k);if(!o||!p?.visible)return'';const d=Math.hypot(p.position.x+400,p.position.z);if(o.rw)return(o.v||0)>2?'H':'';if(o.gnd||p.position.y>1500||d>14000)return'';if((o.vr||0)>300)return d<6000?'H':'';const[a,b]=off(0,p.position.x,p.position.z);return Math.abs(b)<400+Math.max(0,-a)*.06&&a<400?'K':'H'}
function vyhlidka(id,k){if(foto.on)foto.prepni(false);if(rezie.on)tower(false);go.stop();sel=null;show();id=id||k&&odVyhlidky(k)||'K'
 // ukázka je naše hra: když by se dlouho nic nedělo, posune se k nejbližšímu přistání nebo vzletu
 prichod=()=>{if(mode!=='ukazka')return;const t=casSmycky(),D=DEJE(),c=k&&(D.find(e=>'u'+e[1]===k&&e[0]>t-50)||D.find(e=>'u'+e[1]===k)),e=c||dalsiDej(t,id==='P'&&'přistání');if(!e)return;const bezi=!c&&D.some(e=>t>e[0]&&t<e[0]+(e[2]==='vzlet'?45:38)&&(id!=='P'||e[2]==='přistání'));if(!bezi&&(c?!(t>c[0]&&t<c[0]+50):e[0]-t>7)){clock0-=(e[0]-t)*1000;settle();for(const[q,p]of planes)if(p&&q[0]==='u')p.userData.pauza=1}}
 vyh.zacni(id).then(()=>k&&vyh.sleduj(k));touched=performance.now()}
{const prsty=new Map();let roz=0;canvas.addEventListener('pointerdown',e=>{if(vyh.on)prsty.set(e.pointerId,[e.clientX,e.clientY]);roz=0});for(const n of['pointerup','pointercancel','pointerleave'])canvas.addEventListener(n,e=>{prsty.delete(e.pointerId);roz=0})
 canvas.addEventListener('pointermove',e=>{const a=prsty.get(e.pointerId);if(!vyh.on||!a||foto?.on)return;const dx=e.clientX-a[0],dy=e.clientY-a[1];a[0]=e.clientX;a[1]=e.clientY;if(prsty.size===1){if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>7)vyh.tah(dx,dy,H)}else if(prsty.size===2){const[p,q]=[...prsty.values()],d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(roz)vyh.lupa(d/roz);roz=d}})
 canvas.addEventListener('wheel',e=>{if(vyh.on)vyh.lupa(Math.exp(-e.deltaY*.0016))},{passive:true})}
// Tower Mode: dá přednost skutečnému provozu; do ukázky sám nepřepne, a když v ní běží a naživo se něco pohne, vrátí se k živému
async function tower(b=!rezie.on){if(b===rezie.on)return;if(b){vyh.konec();foto.prepni(false);sel=null;show();ui.close();go.stop();if(!chosen&&mode==='ukazka'&&zivne())setMode('zivo');ui.tower(true);if(await rezie.start()===false&&rezie.on)ui.say('Displej si hlídá telefon sám, může zhasnout')}else{rezie.stop();ui.tower(false)}}
// ---- zvuk: zapíná se tlačítkem nebo klávesou M, po každém otevření stránky je vypnutý
const mistaStani=()=>mistaStani.l||(provoz?mistaStani.l=Object.values(provoz.STANI).map(s=>svet(s,0,15)):[[86,-60]]),zvuk=new Zvuk({C,planes,stani:mistaStani,mesic:()=>mesic,slunce:()=>Math.asin(L.state.dir.y)*57.3,prsi:()=>light==='ted'&&!!((sim||WX).rain||(sim||WX).snow),ztlum:()=>zmrazeno!=null?0:ui.open==='album'?.25:1,vozy:()=>provoz?provoz.P.vozy:[],epocha:()=>E68?E68.zivot?.zdroje()||[]:null,hrom:()=>L.state.hrom,
 pas:p=>{let b=null,bd=80;if(provoz)for(const[,o]of provoz.st){const k=o.kufry;if(!k||!k.okna.some(q=>o.tau%420>q[0]&&o.tau%420<q[1]))continue;const d=Math.hypot(k.pv.x-p.x,k.pv.z-p.z);if(d<bd){bd=d;b=k.pv}}return b},haly:()=>[[404,10.8,-62],[262,14,-318]]})
const zvukBt=$('#zvuk'),zvukem=async()=>{const b=await zvuk.prepni();zvukBt.setAttribute('aria-pressed',b);zvukBt.setAttribute('aria-label',b?'Vypnout zvuk':'Zapnout zvuk')};zvukBt.onclick=zvukem;addEventListener('keydown',e=>{if((e.key==='m'||e.key==='M')&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.target.closest?.('input,dialog[open]'))zvukem()})
// ---- foto mód
let zmrazeno=null,zVyh=null;const cas=t=>zmrazeno??t
foto=new Fotomod({canvas,R,S,C,lab,planes,vozy:()=>provoz?provoz.P.vozy.filter(v=>v.on&&!v.parkuje).map(v=>({x:v.x,y:v.y,z:v.z,delka:v.D?.L||4.4})):[],rozmer:()=>[W,H],body:h=>body(h,C.fov),zpetVelikost:()=>{size();draw(0,performance.now())},say:t=>ui.say(t),
 vstup:()=>{zVyh=vyh.on?vyh.misto.id:null;if(zVyh){const d=V().copy(orbit.target).sub(C.position).normalize();foto.chci=C.fov;vyh.konec();orbit.minDistance=.4;orbit.maxPolarAngle=2.5;orbit.rotateSpeed=.55*Math.min(1,C.fov/40);orbit.target.copy(C.position).addScaledVector(d,1.1)}if(rezie.on)tower(false);if(!follow)go.stop();ui.close(false);sel=null;show();$('#cil').hidden=true},vystup:()=>{fov.h=0;if(zVyh){orbit.minDistance=5;orbit.maxPolarAngle=1.555;orbit.rotateSpeed=.55;const z=zVyh;zVyh=null;vyhlidka(z);prichod=null}},
 zmraz:(b,d)=>{if(b){const n=live.now();zmrazeno=performance.now();live.now=()=>n}else{zmrazeno=null;delete live.now;clock0+=d}},
 // popisek pod fotku: letadlo nejblíž středu rámečku; v ukázce se přizná, že let není skutečný
 popis:([cx,cy,w,h])=>{let best=null,bd=1e9;const v=V();for(const[k,p]of planes)if(p?.visible){v.copy(p.position);v.y+=3;const m=v.distanceTo(C.position);v.project(C);if(v.z>1||m>1500)continue;const x=(v.x*.5+.5)*W-cx,y=(.5-v.y*.5)*H-cy;if(Math.abs(x)>w*.56||Math.abs(y)>h*.56)continue;const d=Math.hypot(x,y)/w+m/400;if(d<bd){bd=d;best=k}}
  /* rok 1968: letadla epochy nejsou v živých datech ani v ukázce, jméno dává ovládání epochy. Na snímku stojí, že jde o rekonstrukci, ne dnešní datum */
  if(E68){const j=best&&E68.ovl?.jmeno?.(best);return{a:j?[j.t,j.s].filter(Boolean).join(' '):'',b:'Ruzyně, květen 1968',svetlo:'rekonstrukce'}}
  const svetlo=light==='ted'?'':$('#cas').textContent.split(',')[0]+(light==='cas'?' '+popis:''),nic={a:'',b:mode==='ukazka'?'Ukázka':'Letiště Praha',svetlo};if(!best)return nic;const c=best[0]==='u'&&CAST.find(q=>'u'+q.id===best),o=c||live.ac.get(best);return o?{...ui.jmeno(o,!!c),svetlo}:nic}})
const zivne=()=>live.ok&&[...live.ac.values()].some(o=>{const b=o.B[o.B.length-1];return b&&(b.gnd?b.gs>2&&b.rw!=null:b.agl<900&&Math.hypot(b.x,b.y)<8000)})
let chosen=Q.has('mod')
live.onGone=o=>{const p=planes.get(o.h);if(p){S.remove(p);planes.delete(o.h)}if(sel===o.h){sel=null;show()}}
// ---- krok světa
const box=o=>{const c=L.state.c,h=L.state.half+40;return c&&Math.abs(o.position.x-c.x)<h&&Math.abs(o.position.z-c.z)<h&&o.position.y<200}
function place(p,x,y,z,dx,dz){const r=facing(dx,dz),ch=Math.abs(p.position.x-x)+Math.abs(p.position.z-z)+Math.abs(p.rotation.y-r)>.004||!p.visible;p.position.set(x,y,z);p.rotation.y=r;p.visible=true;return ch&&box(p)}
// pohyblivé části: u ukázky se rychlost a stoupání spočítají z polohy, u živých letadel je posílá vysílač
function ozij(p,dt,o){const u=p.userData;if(!u.krok)return;if(!o.ziv){const a=u.byl||(u.byl=p.position.clone()),d=a.distanceTo(p.position);if(d>400||u.pauza){u.chovani.prvni=true;u.v=0;u.vy=0;u.stal=0;u.pauza=0}else if(dt>0){const g=1-Math.exp(-dt/.25);u.v=(u.v||0)+(Math.hypot(p.position.x-a.x,p.position.z-a.z)/dt-(u.v||0))*g;u.vy=(u.vy||0)+((p.position.y-a.y)/dt-(u.vy||0))*g}a.copy(p.position);u.stal=u.v<.15?(u.stal||0)+dt:0;Object.assign(o,{v:u.v,vr:u.vy*196.85,stoji:u.stal})}
 u.krok(dt,{y:p.position.y,hd:p.rotation.y,...o},C.position,C.fov,H)}
const docks={};function dock(stand,p,on){on=on&&p.userData.door.z<0&&p.userData.door.y>1.5;const key=on?p.uuid:'';if(docks[stand]===key)return;docks[stand]=key;p.updateMatrixWorld(true);bridges.aim(stand,on?p.userData.door.clone().applyMatrix4(p.matrixWorld):null)}
// které stání je pod letadlem a kde na něm přesně stojí: vysílač má krok metrů, na čáru ho srovná osa stání
function staniKde(L,x,z,dx,dz){if(dz>.7&&z>-84&&z<-46){for(const[n,u]of Object.entries(STANDS))if(Math.abs(x-u)<9)return{n,x:u,z:NOSE-L/2,dx:0,dz:1}}if(dz<-.7&&z>74&&z<118){for(const[n,u]of Object.entries(DSTANDS))if(Math.abs(x-u)<9)return{n,x:u,z:DNOSE+L/2,dx:0,dz:-1}}
 for(const[n,q]of Object.entries(T1STANDS)){const a=x-q.x,b=z-q.z,f=-(a*q.dx+b*q.dz);if(dx*q.dx+dz*q.dz>.7&&Math.abs(a*q.dz-b*q.dx)<9&&f>-10&&f<75)return{n,x:q.x-q.dx*L/2,z:q.z-q.dz*L/2,dx:q.dx,dz:q.dz}}return null}
const smerScena=h=>turn(Math.sin(h),-Math.cos(h))
// pohyb letadel počítá pilot.js; odsud se dozví, kde přesně u stání skončí
live.stani=(mx,my,tr,o)=>{const L=planes.get(o.h)?.userData.L,s=L&&staniKde(L,...toScene(mx,my),...smerScena(tr??o.hd*Math.PI/180));if(!s)return null;const[x,y]=toMap(s.x,s.z),[x1,y1]=toMap(s.x+s.dx,s.z+s.dz);return{x,y,hd:Math.atan2(x1-x,-(y1-y))}}
// co se má dít u kterého stání: letadlo, vteřiny od zastavení a případné vytlačování
let stani={};const tlaky=[]
function obsluz(c,p,s,T){const u=p.userData,r={klic:'u'+c.id,typ:c.type,L:u.L,SP:u.SP,letadlo:p};if(!c.out){stani[c.stand]={...r,cyklus:true,trvale:true,tau:T+(FAZE[c.stand]||0),kuzely:true};return}
 if(!uStani(c,T))return;let t=casLetu(c,T);const[a,b]=c.out,g=c.in,tau=t>PERIODA/2?t-(KOLA-1)*LOOP-g:t+LOOP-g;r.odlet=a+LOOP-g;const o=stani[c.stand]={...r,cyklus:false,tau,kuzely:s.gear&&tau>14};if(t>PERIODA/2)t-=PERIODA;if(t>a-100&&t<b+95){const n=u.L/2-miry(c.type,u.L).pn;o.tlak={t:t-a,T:b-a,poloha:q=>vlecna(c,q,n),konec:vlecna(c,b-a,n)}}}
function naStani(o,p,n){const u=p.userData;stani[n]={klic:o.h,typ:o.type,L:u.L,SP:u.SP,letadlo:p,ziv:1,cyklus:true,trvale:!o.jel,tau:o.jel?o.still-22:performance.now()/1000%42000+(FAZE[n]||0),kuzely:o.still>14||!o.jel}}
// kam živé letadlo teprve zajede: plán je o půl minuty napřed, takže navigátor může čekat na místě
function pristi(o,p){const c=live.cil(o);if(!c||!(c.za>0))return;const s=staniKde(p.userData.L,...toScene(c.x,c.y),...smerScena(c.hd));
 if(s&&!stani[s.n])stani[s.n]={klic:o.h,typ:o.type,L:p.userData.L,SP:p.userData.SP,letadlo:p,ziv:1,cyklus:true,trvale:false,tau:-22-c.za,kuzely:false}}
function world(dt,t){
 let moved=bridges.step(dt),odm=null;const night=G.night.value;stani={};tlaky.length=0
 for(const c of CAST){const p=planes.get('u'+c.id),on=mode==='ukazka';if(!p||!c.gear)continue;if(!on){p.visible=c.gear.visible=false;continue}
  const Tu=((t-clock0)/1000)%PERIODA,s=pose(c,Tu,RYT.mraz);c.co=s.co;if(c.odmraz&&RYT.mraz){const T=casLetu(c,Tu)-odmCas(c)[0];if(T>=0&&T<150){const k=c.pTaxi.c,a=k.getPointAt(c.kOdm),b=k.getTangentAt(c.kOdm),l=p.userData.L/2;odm={tau:T,N:[a.x+b.x*l,a.z+b.z*l],f:[b.x,b.z],L:p.userData.L,SP:p.userData.SP}}}if(c.gear.visible!==s.gear){c.gear.visible=s.gear;moved=true}if(!s.shown){p.visible=false;p.userData.pauza=1}else{moved=place(p,s.x,s.y,s.z,s.dx,s.dz)||moved;ozij(p,dt,{gnd:s.y<.05,drah:!!s.strobe,motory:s.beacon?1:0,pitch:s.pitch,couva:s.push!=null,vlek:s.push!=null})}if(uStani(c,Tu))dock(c.stand,p,s.dock);p.userData.blink(t/1000,{nav:night>.3||s.beacon,beacon:s.beacon,strobe:!!s.strobe});p.userData.shine(s.strobe?2:s.lamp?1:0,C.position,night,C.fov)
  obsluz(c,p,s,Tu)}
 if(mode==='zivo'){const taken={};for(const o of live.step(dt)){const p=planes.get(o.h);if(!p){/* než se stáhne model, letadlo se nekreslí, takže se na něj nemá co navazovat */o.bez=true;if(!planes.has(o.h))add(o.h,o.type,dopravce(o.f,o.r),o.r);continue}if(o.bez){o.bez=false;o.pl=null;o.novy=true;continue}
   const[x,z]=toScene(o.x,o.y),[dx,dz]=smerScena(o.hd*Math.PI/180);o.st18=0;if((o.v||0)>2)o.jel=true;if(o.gnd&&(o.v||0)>=.6&&!o.heli)pristi(o,p)
   if(o.gnd&&(o.v||0)<.6&&!o.heli){const s=staniKde(p.userData.L,x,z,dx,dz);if(s){o.st18=s.n;taken[s.n]=[p,o]}}
   if(o.back&&o.gnd){const u=p.userData,n=u.L/2-miry(o.type,u.L).pn;tlaky.push({klic:o.h,x:x+dx*n,z:z+dz*n,ry:Math.atan2(dx,dz),velky:u.SP>45})}
   moved=place(p,x,o.z,z,dx,dz)||moved;if(p.userData.krok)ozij(p,dt,{ziv:1,gnd:o.gnd,v:o.v||0,vr:o.vr||0,drah:!!o.rw,chce:o.rw&&o.v<25?live.trend(o):0,stoji:o.still||0,couva:!!o.back,vlek:!!o.back,pitch:o.pitch,klon:o.ba,za:o.za});else{p.userData.body.rotation.x=o.pitch;p.userData.body.rotation.z=-o.ba}p.userData.blink(t/1000+parseInt(o.h,16)%7,{nav:night>.3||!o.gnd,beacon:o.v>.5||!o.gnd,strobe:!o.gnd||o.rw});p.userData.shine(!o.gnd||o.rw&&o.v>1?2:o.v>1&&!o.back?1:0,C.position,night,C.fov)}
  for(const n in taken)naStani(taken[n][1],taken[n][0],n)
  for(const {s:n} of bridges.list){if(!n)continue;const q=taken[n];if(q)dock(n,q[0],q[1].still>25);else if(docks[n]){docks[n]='';bridges.aim(n,null)}}}
 if(provoz){provoz.ryt=RYT;provoz.odm=odm}if(provoz)moved=provoz.step(dt,stani,tlaky,C.position,C.fov,H,night,L.state,mode==='ukazka'?((t-clock0)/1000)%LOOP:cas(performance.now())/1000,mode==='ukazka')||moved
 if(drob)drob.step(dt,(t-clock0)/1000,{ryt:RYT,night,ukazka:mode==='ukazka',planes,C,fov:C.fov,H});if(lide&&provoz){lide.step(dt,mode==='ukazka'?(t-clock0)/1000:cas(performance.now())/1000,provoz,stani,C.position,C.fov,H,tlaky);if(lide.hybe)moved=true}
 return moved
}
// ---- smyčka
let last=performance.now(),tick=0;const floor=()=>{const y=teren(C.position.x,C.position.z)+1.25;if(C.position.y<y)C.position.y=y}
function frame(t){requestAnimationFrame(frame);if(document.hidden||mer.stop)return;if(rezie.calm&&t-last<30)return;/* klidný záběr stačí třicetkrát za vteřinu, telefon se tolik nehřeje */const dt=Math.min(.1,(t-last)/1000);last=t;lab.hlidej=mer.vse>0&&performance.now()-mer.vse>2500&&!rezie.calm&&!foto?.on;if(mer.po){mer.pred?.(t);const a=performance.now();draw(dt,t);mer.po(t,performance.now()-a)}else draw(dt,t)}
// Stíny zblízka se kreslí každý druhý snímek, z výšky jen občas. Jakmile by se letadlo nebo vůz od svého stínu vzdálil na obrazovce o bod či dva, překreslí se hned.
const utika=()=>{const p=C.position,m=H/2/Math.tan(C.fov*Math.PI/360),c=L.state.c,r=L.state.half+60,v_=(x,z)=>c&&Math.abs(x-c.x)<r&&Math.abs(z-c.z)<r;for(const[,q]of planes){const s=q?.visible&&q.userData.stin;if(s&&v_(s.x,s.z)&&s.distanceTo(q.position)*m>.8*s.distanceTo(p))return true}if(provoz)for(const v of provoz.P.vozy){if(!v.on||v.parkuje||v.sx==null||!v_(v.x,v.z))continue;const d=Math.hypot(v.x-p.x,v.y-p.y,v.z-p.z);if(Math.hypot(v.x-v.sx,v.z-v.sz)*m>1.5*d)return true}return false}
function draw(dt,t){
 foto?.krok(dt,t);L.boure(zmrazeno!=null?0:dt,still);if(zmrazeno==null)G.time.value+=dt;const moved=E68?E68.krok(zmrazeno!=null?0:dt,t):world(zmrazeno!=null?0:dt,cas(t));if(E68&&S.children.length!==E68.deti)E68.skryj();dotyk?.step({planes,provoz,lide,bridges,cam:C.position,nalada:L.mood,mlha:Math.abs(S.fog.density),mokro:G.wet.value});zvuk?.krok(dt,t);
 const vede=foto?.on?rezie.step(dt):vyh.step(dt)||rezie.step(dt);if(!vede&&C.fov!==base())fov(Math.abs(C.fov-base())<.05||still?base():C.fov+(base()-C.fov)*(1-Math.exp(-dt*5)))
 if(vede){if(C.view)C.clearViewOffset();lift=bok=0}else{
 if(fly?.keep){const p=planes.get(fly.keep);if(p?.visible){const g=p.position.clone().add(V(0,3.4,0)).sub(fly.q);fly.q.add(g);fly.p.add(g)}}
 if(fly){fly.t=Math.min(1,fly.t+dt/fly.d);const k=ease(fly.t),a=fly.p0.clone().sub(fly.t0),b=fly.p.clone().sub(fly.q),r=mix(a.length(),b.length(),k);orbit.target.lerpVectors(fly.t0,fly.q,k);C.position.copy(a.normalize().lerp(b.normalize(),k).normalize().multiplyScalar(r).add(orbit.target));if(fly.t>=1){if(fly.keep){follow=fly.keep;fly=null;if(ui.open==='let')show()}else fly=null}}
 else if(follow){const p=planes.get(follow);if(!p?.visible||sel!==follow){follow=null;show()}else{const g=p.position.clone().add(V(0,3.4,0)).sub(orbit.target);orbit.target.add(g);C.position.add(g)}}
 else if(!still&&!Q.has('stuj')&&!rezie.on&&!foto?.on&&!E68&&t-touched>9000){drift+=dt;const a=Math.sin(drift*.11)*.011*dt;C.position.sub(orbit.target).applyAxisAngle(V(0,1,0),a).add(orbit.target)}
 orbit.target.y=clamp(orbit.target.y,teren(orbit.target.x,orbit.target.z),4000);orbit.update();floor();C.lookAt(orbit.target)
 // otevřený panel zakrývá kus obrazu, střed záběru se proto zvedne nad něj, na širokém displeji uhne vedle
 {const a=foto?.on?foto.posun:ui.lift(),b=lift;lift=still||Math.abs(a-lift)<.6?a:lift+(a-lift)*(1-Math.exp(-dt*7));const e=foto?.on?0:-ui.bok(),d=bok;bok=still||Math.abs(e-bok)<.6?e:bok+(e-bok)*(1-Math.exp(-dt*7));/* clearViewOffset posun jen vypne (enabled=false) a rozměry nechá: bez dotazu na enabled se po první fotce posun nevrátil a další snímky ujely o výšku rámečku */if(lift!==b||bok!==d||(lift||bok)&&(!C.view?.enabled||C.view.fullHeight!==H||C.view.fullWidth!==W)){if(lift||bok)C.setViewOffset(W,H,bok,lift,W,H);else C.clearViewOffset()}}
 }
 const d=C.position.distanceTo(orbit.target)*(vede?Math.tan(C.fov*Math.PI/360)/Math.tan(base()*Math.PI/360):1);if(L.shade({x:orbit.target.x,y:orbit.target.y,z:orbit.target.z,d}))0;else if(moved&&(++tick>=(L.state.half<100?2:L.state.half<200?4:12)||utika()))R.shadowMap.needsUpdate=true;if(R.shadowMap.needsUpdate){tick=0;OHNISKO.x=L.state.c?.x??100;OHNISKO.z=L.state.c?.z??-40;OHNISKO.r=L.state.half*1.5+60;OHNISKO.lide=L.state.half<200;STIN.hrube=L.state.half>100;for(const[,p]of planes)if(p?.visible)(p.userData.stin||(p.userData.stin=V())).copy(p.position);if(provoz)for(const v of provoz.P.vozy)if(v.on){v.sx=v.x;v.sz=v.z}}
 if(G.wet.value>.01){sky.hide(true);mirror.render(C,canvas.width,canvas.height,clamp((230-C.position.y)/90));sky.hide(false)}else mirror.render(C,0,0,0)
 // zem končí ve třech kilometrech, kopce na obloze proto klesají s výškou kamery tak, aby seděly na její hraně
 {const[e,n]=toMap(C.position.x,C.position.z),[e1,n1]=toMap(orbit.target.x,orbit.target.z),l=Math.hypot(e1-e,n1-n)||1,a=(e1-e)/l,b=(n1-n)/l,far=Math.max(300,Math.min(a>0?(3000-e)/a:a<0?(-3000-e)/a:1e9,b>0?(2400-n)/b:b<0?(-3000-n)/b:1e9)),h=C.position.y;lab.set({dip:Math.min(.5,h/Math.hypot(h,far)+(h>25?.004:0))})}
 if(ui.open!=='album')lab.render()
 if(fotograf.fronta)fotograf.krok()
 ui.step(C,W,H,planes)
}
async function wx(){if(ticho){clearTimeout(wxT);return}try{const w=await weather();live.qnh=w.qnh||1013;WX=w;wxOk=true}catch{wxOk=false}if(Q.has('cover'))WX={cover:+Q.get('cover'),vis:+(Q.get('vis')||9999),rain:Q.has('dest'),snow:Q.has('snih'),wind:6};lightNow();clearTimeout(wxT);wxT=setTimeout(wx,6e5)}
// Světlo se řídí skutečným sluncem. Telefon ale časovače na pozadí uspí, takže po návratu na kartu mohlo zůstat světlo z doby, kdy byla otevřená naposled (třeba svítání v poledne). Proto se přepočítá hned při návratu a pak každou minutu.
/* ticho: rok 1968 se na dnešní provoz ani počasí neptá */let wxT=0,ticho=Q.get('rok')==='1968';document.addEventListener('visibilitychange',()=>{if(!document.hidden){lightNow();wx()}});setInterval(()=>{if(light==='ted'&&!document.hidden)lightNow()},6e4)
krok('stavba');lightNow();const programy=Promise.race([lab.priprav(),new Promise(r=>setTimeout(r,9000))]).catch(e=>console.warn('programy',e)).then(()=>krok('programy'));if(ticho)live.zastav();await Promise.race([Promise.all([wx(),live.poll()]),new Promise(r=>setTimeout(r,3500))]);krok('počasí a provoz');await programy;mgr.onLoad=()=>{};setInterval(()=>{if(light==='ted')lightNow();hud()},20000);setInterval(()=>{hud();if(ui.open==='let'&&sel&&sel[0]!=='u')show();ui.tick();if(rezie.on&&!chosen&&mode==='ukazka'&&zivne())setMode('zivo')},2500)
go('letadlo',true);if(Q.has('kam')){const a=Q.get('kam').split(',').map(Number);C.position.set(a[0],a[1],a[2]);orbit.target.set(a[3],a[4],a[5])}
// když u prstu C zrovna nikdo nevysílá, otevře se ukázka a řekne to o sobě
lightNow();setMode(Q.get('mod')||'zivo');live.step(.01)
if(!chosen){const quiet=()=>[...live.ac.values()].filter(o=>{const b=o.B[o.B.length-1];if(!b||!b.gnd)return false;const [x,z]=toScene(b.x,b.y);return x>-30&&x<235&&z>-130&&z<-30||x>225&&x<540&&z>60&&z<135}).length===0;if(quiet())setMode('ukazka')}
const settle=()=>{if(mode==='ukazka')for(const b of bridges.list){if(b.k||b.want)continue;const Tu=((performance.now()-clock0)/1000)%PERIODA,c=CAST.find(c=>c.stand&&String(c.stand)===String(b.s)&&c.home&&uStani(c,Tu)),p=c&&planes.get('u'+c.id);if(p&&c.home){const s=pose(c,Tu,RYT.mraz);if(s.dock&&s.shown){place(p,s.x,0,s.z,s.dx,s.dz);dock(c.stand,p,true);b.k=b.want;bridges.pose(b)}}}};settle()
// ---- epocha Květen 1968: balík /nova/r68.js (nova/src/ruzyne1968/epocha.js) se stáhne až po volbě roku. Dnešní scéna se jen schová, nic se nebourá.
const p68=u=>'Květen 1968 '+new Date(u).toLocaleTimeString('cs-CZ',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Prague'});/* popisek světla: hlavička z něj bere hodinu */
let e68=null;const skryte=[];async function epocha(rok){const chci=String(rok)==='1968';if(chci===!!E68)return E68
 if(!chci){const E=E68;E68=null;E.pryc();document.body.classList.remove('r68');$('header h1').textContent='Malá Ruzyně';prepinac();for(const o of skryte)o.visible=true;skryte.length=0;for(const o of S.children)if(o.userData.stale===2)o.position.y+=8;sim=null;ticho=false;ui.epocha(null);setLight('ted');live.pokracuj();wx();orbit.minDistance=5;orbit.maxPolarAngle=1.555;go('letadlo',true);R.shadowMap.needsUpdate=true;hud();setTimeout(()=>{if(!E68)ui.welcome()},900);return null}
 try{return await do68()}catch(e){/* rok 1968 se nenačetl: dnešní data se zase rozběhnou */if(ticho&&!E68){ticho=false;live.pokracuj();wx()}throw e}}
const osa68=E=>ui.epocha({datum:new Date(E.vychozi.utc),popis:'Květen 1968',minuta:((Math.floor(E.cas/6e4)+60)%1440+1440)%1440});/* osa dne: 2. 5. 1968 v SEČ a hodina scény */
async function do68(){globalThis.__T=T;const u='/nova/r68.js';const m=await(e68||(e68=import(u)));go.stop();if(rezie.on)await tower(false);if(vyh.on)vyh.konec();if(foto?.on)foto.prepni(false);sel=null;show()
 const E=await m.start({T,S,C,R,L,lab,ground,load,G,skin,MAT,lit,planes,orbit,ui,fov,/* simuluj(o): počasí z panelu roku 1968, bez o se vrátí počasí toho dne */simuluj:o=>{sim=o||E68?.tehdy||E68?.pocasi||null;lightNow();hud()},sim:()=>sim,/* okamžik, podle kterého se právě svítí */cas:()=>vlastni,zpet:()=>epocha('dnes'),dnes:{kit:kitM,stroj:strojM,chovani:chovaniM,planes:planesM,lide:lideM}});for(const o of S.children)if(o.userData.stale===2)o.position.y-=8
 E.skryj=()=>{for(const o of S.children)if(o.visible&&!o.userData.stale&&!o.isLight&&o!==E.group&&!(o.parent===S&&o.type==='Object3D'&&!o.children.length)){o.visible=false;skryte.push(o)}E.deti=S.children.length};E.skryj()
 E.pohled=n=>{const v=E.pohledy[n];if(!v)return;go.stop();E.ovl?.pust();/* na výšku se záběr rozšíří, ať je vidět totéž co na šířku */const pm=v.pomer||1.5,ar=W/H;E.fov=ar<pm?Math.min(70,2*Math.atan(Math.tan(v.fov*Math.PI/360)*pm/ar)*180/Math.PI):v.fov;orbit.minDistance=.5;orbit.maxPolarAngle=2.5;/* oko může stát níž než cíl pohledu */if(v.utc||E.cas!==E.vychozi.utc){E.cas=v.utc||E.vychozi.utc;E.tehdy=sim=v.pocasi||E.pocasi;E.zFotky=!!v.pocasi;setLight('cas',E.cas,p68(E.cas))}C.position.set(...v.p);orbit.target.set(...v.t);fov(E.fov);touched=performance.now();if(E68===E)osa68(E)}
 E68=E;E.cas=E.vychozi.utc;E.tehdy=sim=E.pocasi;setLight('cas',E.cas,p68(E.cas));E.pohled(Q.get('pohled')||'f1');osa68(E);ticho=true;live.zastav();clearTimeout(wxT);R.shadowMap.needsUpdate=true;document.body.classList.add('r68');$('header h1').textContent='Stará Ruzyně';prepinac();hud();return E}
// přepínač epoch v hlavičce: Dnes a 1968. Rok 1968 se stahuje až po klepnutí.
function prepinac(ceka){let p=$('#epochy');if(!p){p=document.createElement('p');p.id='epochy';p.setAttribute('role','group');p.setAttribute('aria-label','Období');p.innerHTML='<button data-r="dnes">Dnes</button><button data-r="1968">1968</button>';$('header>div').appendChild(p);const st=document.createElement('style');st.textContent='#epochy{display:flex;gap:4px;margin:7px 0 1px}#epochy button{font:inherit;font-size:.82em;line-height:1;width:auto;min-width:0;height:32px;min-height:0;padding:1px 14px 0;border:0;border-radius:99px;background:#ffffff1f;color:inherit;cursor:pointer;touch-action:manipulation;-webkit-user-select:none;user-select:none;transition:transform .16s cubic-bezier(.23,1,.32,1)}#epochy button{position:relative}#epochy button::after{content:"";position:absolute;inset:-7px -1px}/* prst má 46 bodů na výšku, i když je tlačítko nízké */#epochy button:active{transform:scale(.97)}#epochy button[aria-pressed=true]{background:#f4ead7;color:#1d1a1a}#epochy button[disabled]{opacity:.6}';document.head.appendChild(st);p.addEventListener('click',e=>{const r=e.target.closest('button')?.dataset.r;if(!r||(r==='1968')===!!E68)return;prepinac(r);epocha(r).catch(x=>{console.warn('epocha',x);prepinac()})})}
 for(const b of p.children){const ja=b.dataset.r==='1968';b.setAttribute('aria-pressed',ceka?ceka===b.dataset.r:ja===!!E68);b.disabled=!!ceka;b.textContent=ja?(ceka==='1968'?'Načítám 1968':'1968'):'Dnes'}}
R.info.autoReset=false;window.__n={mer,epocha,get e68(){return E68},get drob(){return drob},get dotyk(){return dotyk},pocasi:w=>{WX=w;lightNow()},pod:(x,y)=>podPrstem({S,C,planes,vozy:()=>[]},x,y),kMistu,cost(){R.info.reset();R.shadowMap.needsUpdate=true;draw(.016,performance.now());return JSON.stringify([R.info.render.calls,R.info.render.triangles])},mk:makePlane,S,C,orbit,R,lab,L,live,bridges,planes,draw,setLight,setMode,go,ui,chase,T,CAST,rezie,tower,vyh,vyhlidka,foto,zvuk,seek:s=>{clock0=performance.now()-s*1000}}
R.shadowMap.needsUpdate=true;draw(.016,performance.now());document.body.classList.add('hotovo');mer.prvni=performance.now();krok('první kreslení');requestAnimationFrame(frame);prepinac(Q.get('rok')==='1968'?'1968':null);if(Q.get('rok')==='1968')epocha('1968').catch(e=>console.warn('1968',e));setTimeout(()=>lab.dopriprav(),2500);if(!Q.has('stuj'))setTimeout(()=>Q.has('tower')?tower(true):E68||Q.get('rok')==='1968'?0:ui.welcome(),1500)/* úvod dneška se do roku 1968 neplete, ukáže se až při prvním návratu */
// letadla u prstu D se dotáhnou až po prvním snímku
for(const c of CASTD){await cast(c);CAST.push(c)}for(const c of CASTT){await cast(c);CAST.push(c)}for(const c of CAST)if(c.poradi)await cast(c);settle();R.shadowMap.needsUpdate=true;await technika;window.__n.provoz=provoz;window.__n.plno=true;for(let i=0;i<200&&!lide;i++)await new Promise(r=>setTimeout(r,100));window.__n.lide=lide;mer.vse=performance.now();if(Q.has('mereni')){const u='/nova/mereni.js';import(u).then(m=>m.default(window.__n))}
