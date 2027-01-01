import {V,clamp,toScene} from './kit.js'
import {MISTA,mesto} from './mista.js'
import {run} from './runway.js'
import * as denik from './denik.js'
import {Karta,barva} from './karta.js'
import {Album,zabal} from './album.js'
import {PL3,LIV,LALIAS} from './livery.js'
import {Dok} from './dok.js'
import {okna,protoc,text} from './tabule.js'
import {mapka,ozivmapku} from './mapka.js'
import {oblouk,okamzik,minut,hodiny,zPolohy} from './slunce.js'
// Ovládání: cedule ve scéně, dok, panel a kartička letu. Svět o tom neví, dostává jen povely přes `w`.
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]),num=n=>Math.round(n).toLocaleString('cs-CZ')
const keep=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch{return null}}
const PRG=[50.1008,14.26],km=(a,o,b,p)=>{const r=Math.PI/180,x=Math.sin((b-a)*r/2)**2+Math.cos(a*r)*Math.cos(b*r)*Math.sin((p-o)*r/2)**2;return 12742*Math.asin(Math.sqrt(x))}
const TYPY={A319:'Airbus A319',A320:'Airbus A320',E190:'Embraer 190',BCS3:'Airbus A220-300',B738:'Boeing 737-800',B77W:'Boeing 777-300ER'},TYP={A319:'Airbus A319',A320:'Airbus A320',E190:'Embraer 190',BCS3:'Airbus A220-300',B738:'Boeing 737-800',B77W:'Boeing 777-300ER'}
// ---- trasy letů z /api/route; databáze se plete, proto se trasa u letadla na zemi a nízko ukáže jen tehdy, když jeden konec je Praha
const routes=new Map();let wait=[]
export function route(o,done){if(!o.f)return null;if(routes.has(o.f)){const r=routes.get(o.f);if(!r||!r.o||!r.d||r.o.ic===r.d.ic)return null;const pr=r.o.ic==='LKPR'||r.d.ic==='LKPR';return pr||!(o.gnd||o.agl<3000)?r:null}
 routes.set(o.f,null);wait.push([o.f,done]);if(wait.length===1)next();return null}
async function next(){const [f,done]=wait[0];try{const r=await fetch('/api/route?cs='+encodeURIComponent(f));if(r.ok)routes.set(f,await r.json());done?.()}catch{routes.delete(f)}setTimeout(()=>{wait.shift();if(wait.length)next()},260)}
// překreslí jen to, co se změnilo: tlačítka zůstanou na místě, i když se kolem nich mění čísla
function morph(a,b,top){if(a.nodeType===3){if(a.data!==b.data)a.data=b.data;return}if(!top){for(const t of [...a.attributes])if(!b.hasAttribute(t.name))a.removeAttribute(t.name);for(const t of b.attributes)if(a.getAttribute(t.name)!==t.value)a.setAttribute(t.name,t.value)}const x=[...a.childNodes],y=[...b.childNodes];for(let i=0;i<Math.max(x.length,y.length);i++)if(!x[i])a.append(y[i]);else if(!y[i])x[i].remove();else if(x[i].nodeName!==y[i].nodeName)x[i].replaceWith(y[i]);else morph(x[i],y[i])}
export const phase=(o,r)=>{if(o.gnd)return o.v>30?'Na dráze':o.v>1?'Pojíždí':o.st18?'Stání '+o.st18:'Stojí';if(o.agl<1500&&o.vr<-150)return'Přistává';if(o.agl<1500&&o.vr>150)return'Vzlétá';return r?.d.ic==='LKPR'?'Letí do Prahy':r?.o.ic==='LKPR'?'Letí z Prahy':'Letí kolem'}
const kind=o=>{const d=o.desc?o.desc.toLowerCase().replace(/(^|[\s-])\w/g,m=>m.toUpperCase()).replace(/Neo\b/,'neo').replace(/A-(\d)/,'A$1'):o.type;return d==='Airbus A220-300'||o.type==='BCS3'?'Airbus A220-300':d}
const rank=o=>{if(!o.gnd&&o.agl<1500)return o.vr<0?0:1;if(o.gnd)return o.v>1?2:4;return 3}
export function buildUI(w){
 const panel=$('#panel'),H=$('#panelH'),T=panel.querySelector('.t'),box=$('#znacky'),mark=$('#cil');let open=null,touched=performance.now();const dok=new Dok($('#dok')),jed=()=>dok.jed(vez?$('#tower'):document.querySelector('#dok [aria-expanded=true]'))
 const say=t=>{const z=$('#zprava');z.textContent=t;z.classList.add('je');clearTimeout(say.t);say.t=setTimeout(()=>z.classList.remove('je'),2200)}
 // ---- cedule
 const signs=MISTA.map(m=>{const b=document.createElement('button');b.innerHTML=`<span class="cedule ${m.run?'draha':''}">${m.run?(m.id==='24'?'06 · 24':'12 · 30'):m.id}</span>`;b.setAttribute('aria-label',m.n);b.onclick=()=>place(m);box.append(b)
  const a=m.at==='24'?[...run(0,60)]:m.at==='30'?[...run(1,3190)]:null;return{m,b,p:a?V(a[0],4,a[1]):V(...m.at),on:false}})
 const v=V();let here=null,mapT=0
 function step(C,W,Hh,planes){if(open==='mista'&&performance.now()-mapT>240){mapT=performance.now();zivamapa()}
  if(vy){const t=performance.now()-touched>7000;if(t!==step.vt){step.vt=t;document.body.classList.toggle('vy-klid',t)}mark.hidden=true;return}
  if(vez){const tise=performance.now()-touched>6000;if(tise!==step.tise){step.tise=tise;document.body.classList.toggle('vez-klid',tise)}mark.hidden=true;return}
  const idle=(!open||open==='let'&&K.dole)&&performance.now()-touched>8000;if(idle!==step.idle){step.idle=idle;document.body.classList.toggle('klid',idle);K.usad()}
  const used=[];for(const s of signs){const d=C.position.distanceTo(s.p);v.copy(s.p).project(C);const x=(v.x*.5+.5)*W,y=(.5-v.y*.5)*Hh;let ok=v.z<1&&d>70&&(C.position.y>12||s.m===here||d<500)&&d<(s.m.far||(s.m.run?3600:1500))&&x>26&&x<W-26&&y>150&&y<Hh-(open&&W<760?(open==='let'?(K.dole?150:K.el.offsetHeight+20):Math.min(Hh*.58,540)+100):120)
   if(ok&&s.m!==here)for(const q of used)if(Math.abs(q[0]-x)<(q[2]+s.m.id.length)*6+22&&Math.abs(q[1]-y)<38){ok=false;break}
   if(ok)used.push([x,y,s.m.id.length]);if(ok!==s.on){s.on=ok;s.b.classList.toggle('je',ok);s.b.tabIndex=ok?0:-1}if(ok)s.b.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`}
  const p=w.sel()&&planes.get(w.sel());if(p?.visible){v.copy(p.position);v.y+=p.userData.tpl.HH+1.2;v.project(C);const on=v.z<1;mark.hidden=!on;if(on)mark.style.transform=`translate(${((v.x*.5+.5)*W).toFixed(1)}px,${((.5-v.y*.5)*Hh).toFixed(1)}px)`}else mark.hidden=true
 }
 const light=()=>{for(const s of signs)if(!s.m.run)s.b.firstChild.classList.toggle('tady',s.m===here)}
 // ---- panel
 // pod prstem se obsah nepřekresluje, jinak by se klepnutí ztratilo
 let prst=false;T.addEventListener('pointerdown',()=>prst=true,{passive:true});for(const n of ['pointerup','pointercancel'])addEventListener(n,()=>setTimeout(()=>prst=false,320),{passive:true})
 function show(name,title,html){if(open==='let'){K.zavri();w.pick(null)}const zije=open===name;open=name;if(!zije||show.h!==html||H.textContent!==title){H.textContent=title;show.h=html;if(zije){const n=document.createElement('div');n.innerHTML=html;morph(T,n,true)}else T.innerHTML=html}T.scrollTop=0;panel.hidden=false;for(const b of document.querySelectorAll('[data-panel]'))b.setAttribute('aria-expanded',b.dataset.panel===(name==='misto'?'mista':name));jed();touched=performance.now()}
 function close(all=true){if(!open)return;const byl=open;open=null;if(byl==='album')A.zavri();if(byl==='let'){K.zavri();if(all)w.pick(null)}here=null;light();panel.hidden=true;for(const b of document.querySelectorAll('[data-panel]'))b.setAttribute('aria-expanded',false);jed();touched=performance.now()}
 function place(m){if(m.vy){close();w.vyhlidka(m.vy);return}w.pick(null);here=m;light();w.go(m.v==='30'?'draha30':m.v);show('misto',m.n,`<p>${esc(m.t)}</p>${m.r?`<small>${m.id==='VĚŽ'?'Plášť dokončený':m.id==='007'?'Film z roku':m.id==='BONBON'?'Nový plášť':'V provozu od roku'} ${m.r}</small>`:''}${m.run?`<div class="cipy"><button data-vy="${m.id==='24'?'K':'H'}">Dívat se z valu</button></div>`:''}<div class="akce" style="margin-top:14px"><button data-a="mapa">Mapa</button><button class="hl1" data-a="dalsi">Další místo</button></div>`)}
 let mapH='';const places=()=>{mapH=mapH||mapka(w.geo(),MISTA);show('mista','Kam se podívat',mapH+`<div class="cipy"><button data-go="letiste">Celé letiště</button><button data-go="letadlo">U letadla</button><button data-vy="K">Z vyhlídky</button></div>`+MISTA.map((m,i)=>`<button class="rada" data-i="${i}"><span class="cedule ${m.run?'draha':''}">${m.id==='BONBON'?'P':m.id}</span><b>${esc(m.n)}</b><i>${m.r}</i></button>`).join(''));zivamapa()}
 const zivamapa=()=>{if(open==='mista')ozivmapku(T,w.kde(),w.cil(),w.polohy())}
 const heads=m=>`<div class="volba" role="group" aria-label="Letadla"><button data-mod="zivo" aria-pressed="${m==='zivo'}">Živě</button><button data-mod="ukazka" aria-pressed="${m==='ukazka'}">Ukázka</button><button data-a="denik" aria-haspopup="dialog">Sbírka</button></div>`
 const barvaO=o=>{const k=(o.f||'').slice(0,3),z=LALIAS[k]||k;return barva([...(PL3[z]?.t||[]),...(LIV[k]||LIV[z]||[]).slice(0,2)].filter(h=>/^#[0-9a-f]{6}$/i.test(h))).c}
 // ---- sbírka: desky s holo kartami
 const log=k=>{close();open='album';A.otevri(k)}
 const zapis=o=>{const r=route(o);say(denik.spot(o,kind(o),r?.al||''))}
 const SIP={d:'<svg class="sm d" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l11 11M15 6v9H6"/></svg>',v:'<svg class="sm" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 16L15 5M6 5h9v9"/></svg>',s:'<svg class="sm s" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 10h10"/></svg>'}
 const radek=(h,kod,kam,typ,stav,sm)=>`<button class="tab" data-h="${esc(h)}" aria-label="${esc([kod,kam,typ,stav].filter(Boolean).join(', '))}">${okna(kod,7,'k')}${okna(kam,12)}${SIP[sm]}<small>${esc(typ)}</small><small>${esc(stav)}</small></button>`
 let minule=new Map();function flights(soft){if(soft&&(prst||open!=='letadla'))return;const top=soft?T.scrollTop:0,m=w.mode(),head=heads(m);let rows=''
  if(m==='zivo'){const l=w.live().sort((a,b)=>rank(a)-rank(b)||a.agl-b.agl);rows=l.map(o=>{const r=route(o,()=>open==='letadla'&&flights(true)),sem=r?.d.ic==='LKPR',ven=r?.o.ic==='LKPR';return radek(o.h,r?.iata||o.f||o.r||'?',r?(sem?mesto(r.o):mesto(r.d)):o.r||'',kind(o)+(r&&!sem&&!ven?', z '+mesto(r.o):''),phase(o,r),sem?'d':ven?'v':!o.gnd&&o.vr<-150?'d':!o.gnd&&o.vr>150?'v':'s')}).join('')||`<p>${w.ok()?'V okolí teď nikdo nevysílá.':'Živá data teď nejdou, zkouším je znovu.'} Mezitím funguje Ukázka.</p>`}
  else rows='<small style="margin:-2px 0 8px">Skutečné typy a barvy, ale lety jsme si zrežírovali.</small>'+w.cast().map(c=>radek('u'+c.id,c.air||c.id,(LIV[c.air]?.[2]||c.flight),TYPY[c.type]||c.type,c.run?(c.run==='vzlet'?'Vzlétá z dráhy 24':'Přistává na 24'):'Stání '+c.stand,c.run?(c.run==='vzlet'?'v':'d'):'s')).join('')
  const drive=open==='letadla'?minule:new Map();show('letadla','Letadla',head+(rows.startsWith('<p')?rows:`<div class="tabule">${rows}</div>`));T.scrollTop=top;minule=new Map();T.querySelectorAll('.tab').forEach((b,i)=>{const o=drive.get(b.dataset.h),n=[];b.querySelectorAll('.fl').forEach((f,j)=>{n.push(text(f));if(i<14&&(!o||o[j]!==n[j]))protoc(f,o?.[j]||'',o?0:i*38)});minule.set(b.dataset.h,n)})}
 let sez='dnes',cas0=null;const lights=()=>{const l=w.light(),ted=l==='ted',m=ted?minut():cas0??minut();show('svetlo','Světlo',`<div class="volba" role="group" aria-label="Den">${[['ted','Teď'],['dnes','Dnes'],['leto','Léto'],['zima','Zima']].map(([k,n])=>`<button data-den="${k}" aria-pressed="${ted?k==='ted':k===sez}">${n}</button>`).join('')}</div>${oblouk(ted?'dnes':sez,m)}<small>${ted?'Slunce je tam, kde právě stojí, a počasí hlásí ruzyňská meteostanice. Potáhni ho a posuneš čas.':'Čas máš posunutý a je jasno. Zpátky do skutečnosti tě vrátí Teď.'}</small>`)}
 let svT=0,svP=null;const osvit=(m,hned)=>{cas0=m;const g=()=>{svT=performance.now();svP=null;w.setLight('cas',okamzik(sez,m),{leto:'Léto',zima:'Zima',dnes:'Dnes'}[sez]+' '+hodiny(m))};clearTimeout(svP);if(hned||performance.now()-svT>140)g();else svP=setTimeout(g,140);lights()}
 let tahne=false;T.addEventListener('pointerdown',e=>{const s=e.target.closest('.slunce');if(!s)return;tahne=true;T.setPointerCapture(e.pointerId);osvit(zPolohy(s,e.clientX))});T.addEventListener('pointermove',e=>{if(tahne)osvit(zPolohy(T.querySelector('.slunce'),e.clientX))});for(const n of['pointerup','pointercancel'])T.addEventListener(n,()=>{if(tahne){tahne=false;osvit(cas0,true)}})
 T.addEventListener('keydown',e=>{if(!e.target.closest('.slunce'))return;const d={ArrowLeft:-15,ArrowDown:-15,ArrowRight:15,ArrowUp:15,PageUp:60,PageDown:-60}[e.key];if(!d)return;e.preventDefault();osvit(((cas0??minut())+d+1440)%1440,true)})
 const ik=p=>`<svg class="ik" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`,more=()=>show('vice','Malá Ruzyně',`<button class="rada" data-a="o">${ik('<path d="M12 11v6M12 7.200v.1"/><circle cx="12" cy="12" r="9"/>')}<b>Co je skutečné a co ne</b><i></i></button><button class="rada" data-a="sdilet">${ik('<path d="M12 15V4M8 7.500 12 3.500l4 4M5 13v6h14v-6"/>')}<b>Poslat odkaz</b><i></i></button><button class="rada" data-a="uvod">${ik('<path d="M4 7h16v4a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4zM14 7v11"/>')}<b>Úvod znovu</b><i></i></button><p class="pata"><a href="https://www.matesola.com" target="_blank" rel="noopener">Matesola, Břevnov, ${new Date().getFullYear()}</a></p>`)
 function welcome(){const n=w.mode()==='zivo'?w.live().length:0;show('uvod','Praha právě létá',`${n?`<div class="pocet">${okna(String(n).padStart(2,'0'),2,'v')}<span>${n===1?'letadlo v okolí teď vysílá':n<5?'letadla v okolí teď vysílají':'letadel v okolí teď vysílá'} svou polohu. Vidíš je tady tam, kde opravdu jsou.</span></div>`:'<p>Letadla tu jezdí a létají podle skutečných vysílačů. Když je klid, pustíme ti ukázku.</p>'}<p>Tažením se rozhlédneš, dvojím klepnutím přiblížíš. Klepni na letadlo a dostaneš jeho kartu.</p><div class="akce"><button class="hl1" data-a="letadlo">Ukaž mi letadlo</button><button data-a="sam">Rozhlédnu se sám</button></div>`);const f=T.querySelector('.pocet .fl');if(f)protoc(f,'',240)}
 // ---- holo karta letadla
 const K=new Karta({plan:w.plan,foto:w.foto,morph:(el,h)=>{const n=document.createElement('div');n.innerHTML=h;morph(el,n,true)}},async a=>{touched=performance.now();if(a==='zavrit')close();else if(a==='spusteno'||a==='zvednuto')jed();else if(a==='album-zpet')A.vrat();else if(a==='album-najdi'){const h=A.venku?.e.h;close();if(h)w.follow(h)}else if(a==='naklon'){await K.povolNaklon();w.refresh()}else if(a==='sbirka'){const o=w.live().find(o=>o.h===w.sel());log(o&&(o.r||o.h))}else{povel(a);if(a==='sledovat'&&innerWidth<760&&w.sleduje())K.spust()}})
 const A=new Album({K,live:w.live,dofot:w.dofot,zavri:()=>close(),kopie:()=>povel('kopie')})
 const cas=()=>new Date().toLocaleTimeString('cs-CZ',{hour:'numeric',minute:'2-digit',timeZone:'Europe/Prague'});let vyf='',posl=null
 function card(o,c,follow){const kl=c?'u'+c.id:o.h;if(prst&&open==='let'&&card.k===kl+follow)return;card.k=kl+follow;const kod3=c?c.air:(o.f||'').slice(0,3),z=LALIAS[kod3]||kod3,bar=barva([...(PL3[z]?.t||[]),...(LIV[kod3]||LIV[z]||[]).slice(0,2)].filter(h=>/^#[0-9a-f]{6}$/i.test(h)));if(K.klic!==kl)vyf=cas()
  const d=posl={klic:kl,barva:bar.c,akce:[]},sled={a:'sledovat',t:follow?'Nesledovat':'Sledovat',c:'hl1'}
  if(c)Object.assign(d,{kod:c.flight,spol:(s=>s.toLowerCase()===c.flight.toLowerCase()?'':s)((LIV[c.air]||LIV[z])?.[2]||''),nazev:TYP[c.type]||c.type,cisla:[[c.run?'Dráha':'Stání',c.run?'24':c.stand],...(m=>m?[['Délka',m[0].toFixed(1).replace('.',',')+' m'],['Rozpětí',m[1].toFixed(1).replace('.',',')+' m']]:[])(w.miry?.(kl))],mini:c.run?'Dráha 24':'Stání '+c.stand,pata:c.id==='HB-JCJ'?'Na stání 18 opravdu stál 30. listopadu 2026. Teď účinkuje v ukázce.':'Účinkuje v ukázce, není to živý let.',akce:[sled]})
  else{const r=route(o,()=>w.sel()===o.h&&w.refresh()),dn=denik.seen(o),let_=!o.gnd;d.kod=r?.iata||o.f||o.r||'Bez znaku';d.spol=r?.al||(LIV[kod3]||LIV[z])?.[2]||''
   if(r){const la=PRG[0]-o.y/110540,lo=PRG[1]+o.x/(111320*Math.cos(PRG[0]*Math.PI/180)),a=r.o.la!=null?km(r.o.la,r.o.lo,la,lo):0,b=r.d.la!=null?km(la,lo,r.d.la,r.d.lo):0;d.trasa={o:r.o.i||r.o.ic||'?',d:r.d.i||r.d.ic||'?',om:mesto(r.o),dm:mesto(r.d),k:clamp(o.gnd?(r.d.ic==='LKPR'&&a>b?1:0):a+b?a/(a+b):0)};d.dal=let_&&b>15?num(b):''}
   else{d.nazev=kind(o);d.pod=routes.get(o.f)===null&&wait.length?'Hledám trasu letu':'Trasu letu neznáme'}
   const ms=(o.vr||0)*.00508;d.cisla=[...(let_?[['Výška',num(Math.round((o.vys??o.agl)/10)*10)+' m'],['Rychlost',num((o.gs||0)*1.852)+' km/h'],['Stoupání',(Math.abs(ms)<.3?'0':(ms>0?'+':'\u2212')+Math.abs(ms).toFixed(1).replace('.',','))+' m/s']]:[['Stav',phase(o,r)],...(o.v>1?[['Rychlost',num(o.v*3.6)+' km/h']]:[]),...(o.st18&&phase(o,r)!=='Stání '+o.st18?[['Stání',o.st18]]:[])]),...(d.dal?[['Do cíle',d.dal+' km']]:[]),['Typ',r?kind(o):o.type||'?'],['Imatrikulace',o.r||'neznámá']].slice(0,6)
   d.mini=let_?`${num(Math.round((o.vys??o.agl)/10)*10)} m, ${num((o.gs||0)*1.852)} km/h`:phase(o,r)+(o.v>1?`, ${num(o.v*3.6)} km/h`:'')
   d.pata=`Vyfoceno v ${vyf}${dn?`, ve sbírce ${dn.n>1?dn.n+'×':'poprvé'}`:''}`;/* let, který právě vysílá, umí otevřít aplikace; stránku stroje má jen web */const zivy=o.f&&(let_||o.v>1),f=zivy?'https://www.flightradar24.com/'+encodeURIComponent(o.f):o.r?'https://www.flightradar24.com/data/aircraft/'+encodeURIComponent(o.r.toLowerCase()):''
   d.akce=[sled,dn?.fresh?{a:'sbirka',t:'Ve sbírce'}:{a:'zapsat',t:'Do sbírky'},...(f?[{href:f,web:!zivy,t:'Flightradar24'}]:[])]}
  if(w.odVyhlidky(kl))d.akce.splice(1,0,{a:'vyhlidka',t:'Z vyhlídky'});d.akce.push({a:'zavrit',t:'×',c:'kr'});if(K.umiNaklon)d.akce.push({a:'naklon',t:'Naklánět telefonem',c:'sir'})
  if(open!=='let'){close(false);panel.hidden=true;open='let'}K.ukaz(d);for(const b of document.querySelectorAll('[data-panel]'))b.setAttribute('aria-expanded',b.dataset.panel==='letadla');jed()}
 // ---- povely
 const PAN={mista:places,letadla:()=>flights(),svetlo:lights,vice:more}
 for(const b of document.querySelectorAll('[data-panel]'))b.onclick=()=>{if(open===b.dataset.panel)close();else{here=null;light();PAN[b.dataset.panel]()}}
 panel.querySelector('.x').onclick=()=>close()
 T.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;touched=performance.now()
  if(d.vy){close();w.vyhlidka(d.vy)}else if(d.i)place(MISTA[d.i]);else if(d.go){close();w.go(d.go)}else if(d.h)w.follow(d.h);else if(d.mod){w.setMode(d.mod);flights()}else if(d.den){if(d.den==='ted'){w.setLight('ted');cas0=null;lights()}else{sez=d.den;osvit(cas0??minut(),true)}}
  else if(d.a)povel(d.a)}
 // karta do sbírky: údaje hned, snímky až se dofotí všechny úhly (nebo co z nich je, když kartu někdo zavře)
 async function schovej(o,d,l){const k=o.r||o.h,{kod,spol,barva,trasa,nazev,pod,cisla}=d;await denik.ulozKartu(k,{d:{kod,spol,barva,trasa,nazev,pod,cisla}});let n=-1;for(let i=0;i<40;i++){const m=l.filter(Boolean).length;if(m>=21||m===n&&i>12)break;n=m;await new Promise(r=>setTimeout(r,250))}const z=await zabal(l).catch(()=>null);if(z)await denik.ulozKartu(k,{...z,dod:0})}
 async function povel(a){const d={a};if(a==='sledovat')w.toggleFollow();else if(d.a==='o'){close();const g=$('dialog');g.showModal();g.scrollTop=0}else if(a==='mapa')places();else if(a==='vyhlidka'){const k=w.sel();close();w.vyhlidka(null,k)}else if(a==='dalsi'){const l=MISTA.filter(m=>!m.vy);place(l[(l.indexOf(here)+1)%l.length])}else if(d.a==='uvod')welcome();else if(d.a==='sam')close();else if(d.a==='denik')log();else if(d.a==='zapsat'){const o=w.live().find(o=>o.h===w.sel());if(o){if(denik.seen(o)?.fresh)log(o.r||o.h);else{zapis(o);denik.fotka(o,K.miniatura(),barvaO(o));schovej(o,posl,K.snimky);card.k='';w.refresh()}}}
  else if(d.a==='kopie'){try{await navigator.clipboard.writeText(denik.text());say('Seznam je ve schránce')}catch{say('Schránka není dostupná')}}
  else if(d.a==='letadlo'){close();const l=w.live().filter(o=>w.has(o.h)).sort((a,b)=>rank(a)-rank(b)||a.agl-b.agl);if(w.mode()==='zivo'&&l.length)w.follow(l[0].h);else{w.setMode('ukazka');w.follow('uHB-JCJ')}}
  else if(d.a==='sdilet'){const u=location.origin+'/';if(navigator.share)navigator.share({title:'Malá Ruzyně',url:u}).catch(()=>{});else try{await navigator.clipboard.writeText(u);say('Odkaz je ve schránce')}catch{say(u)}}}
 // ---- Tower Mode: titulek záběru a tři tlačítka
 const rez=$('#rezie'),co=rez.querySelector('.co');let vez=false,ted=null
 const FAZE={finale:'Přistává',dojezd:'Dosedlo',start:'Startuje',stoupa:'Vzlétá',ceka:'Čeká na dráze',couva:'Couvá od stání',jede:'Pojíždí',stoji:'Stojí'}
 // nejbližší let, který má podle databáze tras přistát v Praze
 const blizi=()=>{for(const o of w.far().filter(o=>o.vr<200).sort((a,b)=>a.km-b.km).slice(0,5)){const r=route(o,()=>{});if(r?.d.ic==='LKPR')return`Míří sem ${r.iata||o.f}, ${mesto(r.o)}, ${num(o.km)} km od letiště`}return''}
 function cap(o,c,l){if(!vez)return;let a='',b='',s='';ted=null
  if(o.rucne){a='';b='Ruční kamera';s='Za chvíli převezme režie'}
  else if(o.m){a=o.m.id&&!o.m.run?(o.m.id==='BONBON'?'T1':o.m.id):'PRG';b=o.m.n;s=w.mode()==='zivo'?blizi()||w.cas():''}
  else{const f=o.st&&o.ph==='stoji'?'Stání '+o.st:o.ph==='jede'&&o.arr?'Jede na stání':FAZE[o.ph]||'';if(c){a=c.flight;b=f;s=TYP[c.type]||c.type}
   else if(l){ted=l;const r=route(l,()=>{});a=r?.iata||l.f||l.r||'?';b=f;s=[r?mesto(r.o)+' → '+mesto(r.d):'',kind(l),(o.ph==='finale'||o.ph==='stoupa')&&(l.vys??l.agl)>5?num(Math.round((l.vys??l.agl)/10)*10)+' m':'',l.v>3&&o.ph!=='stoji'?num(l.v*3.6)+' km/h':''].filter(Boolean).join(', ')}
   if(o.ph==='finale'&&o.tt>4)b+=`, dosedne asi za ${Math.max(5,Math.round(o.tt/5)*5)} s`}
  const h=`${a?`<span class="cedule">${esc(a)}</span>`:''}<b>${esc(b)}</b><small>${esc(s)}</small>${w.mode()==='ukazka'?'<small class="uk">Ukázka, ne živý provoz</small>':''}`;if(cap.h!==h){cap.h=h;co.innerHTML=h}
  const z=rez.querySelector('[data-r=zapsat]'),d=ted&&denik.seen(ted);z.hidden=!ted;z.textContent=d?.fresh?'Ve sbírce':'Do sbírky';z.disabled=!!d?.fresh}
 function tower(b){vez=b;document.body.classList.toggle('vez',b);rez.hidden=!b;jed();touched=performance.now();step.tise=null;cap.h='';document.body.classList.remove('klid','vez-klid');step.idle=null;if(b&&matchMedia('(pointer:fine)').matches)document.documentElement.requestFullscreen?.().catch(()=>{});else if(!b&&document.fullscreenElement)document.exitFullscreen().catch(()=>{})}
 // ---- vyhlídka: titulek a výběr místa
 const vyEl=$('#vyh'),vyCo=vyEl.querySelector('.co'),vyM=vyEl.querySelector('.vy-m');let vy=null,vyT=0;vyM.innerHTML=w.vyhlidky.map(v=>`<button data-v="${v.id}" aria-pressed="false">${esc(v.kr)}</button>`).join('')
 function vyhlidka(m){if(!m){vy=null;vyEl.hidden=true;document.body.classList.remove('vy-klid');jed();return}vy=m;vyT=performance.now();touched=performance.now();vyEl.hidden=false;for(const b of vyM.children)b.setAttribute('aria-pressed',b.dataset.v===m.id);vyStav({m})}
 const kdy=s=>s>75?`asi za ${Math.round(s/60)} min`:`za ${Math.max(5,Math.round(s/5)*5)} s`
 function vyStav(o,c,l,dal){if(!vy)return;let a='',b='',s='';const uvod=performance.now()-vyT<9000
  if(uvod&&!(o.k&&o.d<1500&&o.ph!=='jede')||!o.k){b=vy.n;const pr=dal?.o&&`Přilétá ${dal.o.flight||route(dal.o,()=>{})?.iata||dal.o.f||dal.o.r||'letadlo'}${(r=>r?.o?`, ${mesto(r.o)}`:'')(!dal.o.flight&&route(dal.o,()=>{}))}, dosedne ${kdy(dal.tt)}`;s=uvod&&!pr?vy.t:pr||dal||(w.mode()==='zivo'?blizi()||'Až se na dráze něco pohne, kamera se sama otočí.':'Za chvíli přiletí další.')}
  else{const r=l&&route(l,()=>{});a=c?c.flight:r?.iata||l?.f||l?.r||'?';b=FAZE[o.ph]||'Letí';if(o.ph==='finale'&&o.tt>4)b+=', dosedne '+kdy(o.tt);s=[c?TYP[c.type]||c.type:l?kind(l):'',r?mesto(r.o)+' → '+mesto(r.d):'',o.d>1950?(o.d/1000).toFixed(1).replace('.',',')+' km od tebe':num(Math.round(o.d/10)*10)+' m od tebe',o.y>8?num(Math.round(o.y/10)*10)+' m nad zemí':''].filter(Boolean).join(', ')}
  const h=`${a?`<span class="cedule">${esc(a)}</span>`:''}<b>${esc(b)}</b><small>${esc(s)}</small>${w.mode()==='ukazka'?'<small class="uk">Ukázka, ne živý provoz</small>':''}`;if(vyStav.h!==h){vyStav.h=h;vyCo.innerHTML=h;vyCo.classList.toggle('let',!!a)}}
 vyEl.onclick=e=>{const b=e.target.closest('button');if(!b)return;touched=performance.now();if(b.dataset.v)w.vyhlidka(b.dataset.v);else if(b.dataset.y==='konec')w.vyhKonec();else w.fotit()}
 document.addEventListener('fullscreenchange',()=>{if(vez&&!document.fullscreenElement)w.konec()});$('#tower').onclick=()=>w.tower();$('#fotit').onclick=()=>w.fotit()
 rez.onclick=e=>{const b=e.target.closest('button');if(!b)return;touched=performance.now();if(b.dataset.r==='konec')w.konec();else if(b.dataset.r==='zapsat'&&ted)zapis(ted);else if(b===co&&ted){const h=ted.h;w.konec();w.follow(h)}}
 // tažení panelu dolů ho zavře
 const hl=panel.querySelector('.hl');let y0=null;hl.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;y0=e.clientY;hl.setPointerCapture(e.pointerId);panel.style.transition='none'});hl.addEventListener('pointermove',e=>{if(y0!=null)panel.style.translate=`0 ${Math.max(0,e.clientY-y0)}px`})
 for(const n of ['pointerup','pointercancel'])hl.addEventListener(n,e=>{if(y0==null)return;const d=e.clientY-y0;y0=null;panel.style.transition='';panel.style.translate='';if(d>70)close()})
 for(const n of ['pointerdown','pointermove','keydown','wheel'])addEventListener(n,()=>{touched=performance.now();if(step.tise||step.idle){step.tise=step.idle=false;document.body.classList.remove('vez-klid','klid')}if(step.vt){step.vt=false;document.body.classList.remove('vy-klid')}},{passive:true});addEventListener('keydown',e=>{if(e.key==='Escape'){if(vy)w.vyhKonec();else if(vez)w.konec();else close()}})
 $('dialog').onclick=e=>{if(e.target===$('dialog')||e.target.tagName==='BUTTON')$('dialog').close()}
 return{step,card,jmeno:(o,uk)=>{const t=TYP[o.type]||TYPY[o.type]||kind({desc:'',...o});return uk?{a:t,b:'Ukázka, není skutečný let'}:{a:[o.r,t].filter(Boolean).join(', '),b:[route(o,()=>{})?.iata||o.f,phase(o,route(o,()=>{}))].filter(Boolean).join(', ')}},lift:()=>open==='album'||open==='let'&&K.dole?0:open==='let'?(innerWidth<760&&innerHeight>480?K.el.offsetHeight*.5-6:0):open&&innerWidth<760&&innerHeight>480?panel.offsetHeight*.5+30:0,close,welcome:()=>{if(!keep('ruzyne-uvod')){keep('ruzyne-uvod','1');welcome()}},tick:()=>{if(open==='letadla'&&w.mode()==='zivo')flights(true);if(open==='svetlo'&&w.light()==='ted'&&!tahne)lights()},say,cap,tower,vyhlidka,vyStav,get open(){return open},prefetch:l=>{for(const o of l)route(o)}}
}
