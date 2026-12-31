import {V,clamp,toScene} from './kit.js'
import {MISTA,mesto} from './mista.js'
import {run} from './runway.js'
import * as denik from './denik.js'
// Ovládání: cedule ve scéně, dok, panel a kartička letu. Svět o tom neví, dostává jen povely přes `w`.
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]),num=n=>Math.round(n).toLocaleString('cs-CZ')
const keep=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch{return null}}
const PRG=[50.1008,14.26],km=(a,o,b,p)=>{const r=Math.PI/180,x=Math.sin((b-a)*r/2)**2+Math.cos(a*r)*Math.cos(b*r)*Math.sin((p-o)*r/2)**2;return 12742*Math.asin(Math.sqrt(x))}
const TYP={A319:'Airbus A319',A320:'Airbus A320',E190:'Embraer 190',BCS3:'Airbus A220-300',B738:'Boeing 737-800',B77W:'Boeing 777-300ER'}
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
 const panel=$('#panel'),H=$('#panelH'),T=panel.querySelector('.t'),box=$('#znacky'),mark=$('#cil');let open=null,touched=performance.now()
 const say=t=>{const z=$('#zprava');z.textContent=t;z.classList.add('je');clearTimeout(say.t);say.t=setTimeout(()=>z.classList.remove('je'),2200)}
 // ---- cedule
 const signs=MISTA.map(m=>{const b=document.createElement('button');b.innerHTML=`<span class="cedule ${m.run?'draha':''}">${m.run?(m.id==='24'?'06 · 24':'12 · 30'):m.id}</span>`;b.setAttribute('aria-label',m.n);b.onclick=()=>place(m);box.append(b)
  const a=m.at==='24'?[...run(0,60)]:m.at==='30'?[...run(1,3190)]:null;return{m,b,p:a?V(a[0],4,a[1]):V(...m.at),on:false}})
 const v=V();let here=null
 function step(C,W,Hh,planes){
  if(vez){const tise=performance.now()-touched>6000;if(tise!==step.tise){step.tise=tise;document.body.classList.toggle('vez-klid',tise)}mark.hidden=true;return}
  const idle=!open&&performance.now()-touched>8000;if(idle!==step.idle){step.idle=idle;document.body.classList.toggle('klid',idle)}
  const used=[];for(const s of signs){const d=C.position.distanceTo(s.p);v.copy(s.p).project(C);const x=(v.x*.5+.5)*W,y=(.5-v.y*.5)*Hh;let ok=v.z<1&&d>70&&(C.position.y>12||s.m===here||d<500)&&d<(s.m.far||(s.m.run?3600:1500))&&x>26&&x<W-26&&y>150&&y<Hh-(open&&W<760?Math.min(Hh*.58,540)+100:120)
   if(ok&&s.m!==here)for(const q of used)if(Math.abs(q[0]-x)<(q[2]+s.m.id.length)*6+22&&Math.abs(q[1]-y)<38){ok=false;break}
   if(ok)used.push([x,y,s.m.id.length]);if(ok!==s.on){s.on=ok;s.b.classList.toggle('je',ok);s.b.tabIndex=ok?0:-1}if(ok)s.b.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`}
  const p=w.sel()&&planes.get(w.sel());if(p?.visible){v.copy(p.position);v.y+=p.userData.tpl.HH+1.2;v.project(C);const on=v.z<1;mark.hidden=!on;if(on)mark.style.transform=`translate(${((v.x*.5+.5)*W).toFixed(1)}px,${((.5-v.y*.5)*Hh).toFixed(1)}px)`}else mark.hidden=true
 }
 const light=()=>{for(const s of signs)if(!s.m.run)s.b.firstChild.classList.toggle('tady',s.m===here)}
 // ---- panel
 // pod prstem se obsah nepřekresluje, jinak by se klepnutí ztratilo
 let prst=false;T.addEventListener('pointerdown',()=>prst=true,{passive:true});for(const n of ['pointerup','pointercancel'])addEventListener(n,()=>setTimeout(()=>prst=false,320),{passive:true})
 function show(name,title,html){const zije=open===name;open=name;if(!zije||show.h!==html||H.textContent!==title){H.textContent=title;show.h=html;if(zije){const n=document.createElement('div');n.innerHTML=html;morph(T,n,true)}else T.innerHTML=html}T.scrollTop=0;panel.hidden=false;for(const b of document.querySelectorAll('[data-panel]'))b.setAttribute('aria-expanded',b.dataset.panel===name);touched=performance.now()}
 function close(all=true){if(!open)return;if(open==='let'&&all)w.pick(null);open=null;here=null;light();panel.hidden=true;for(const b of document.querySelectorAll('[data-panel]'))b.setAttribute('aria-expanded',false);touched=performance.now()}
 function place(m){w.pick(null);here=m;light();w.go(m.v==='30'?'draha30':m.v);show('misto',m.n,`<p>${esc(m.t)}</p>${m.r?`<small>${m.id==='VĚŽ'?'Plášť dokončený':m.id==='007'?'Film z roku':m.id==='BONBON'?'Nový plášť':'V provozu od roku'} ${m.r}</small>`:''}`)}
 const places=()=>show('mista','Kam se podívat',[['letiste','PRG','Celé letiště','tady'],['letadlo','18','Zblízka u letadla','']].map(q=>`<button class="rada" data-go="${q[0]}"><span class="cedule ${q[3]}">${q[1]}</span><b>${q[2]}</b><i></i></button>`).join('')+MISTA.map((m,i)=>`<button class="rada" data-i="${i}"><span class="cedule ${m.run?'draha':''}">${m.id==='BONBON'?'T1':m.id}</span><b>${esc(m.n)}</b><i>${m.r}</i></button>`).join(''))
 const heads=m=>`<div class="volba" role="group" aria-label="Letadla"><button data-mod="zivo" aria-pressed="${m==='zivo'}">Živě</button><button data-mod="ukazka" aria-pressed="${m==='ukazka'}">Ukázka</button><button data-a="denik" aria-pressed="${m==='denik'}">Deník</button></div>`
 // ---- deník pozorování
 let smazat=0
 function log(){const l=denik.all(),live=new Set(w.live().map(o=>o.h)),n=k=>new Set(l.map(e=>e[k]).filter(Boolean)).size,kus=(n,a,b,c)=>`<div><b>${n}</b>${n===1?a:n>1&&n<5?b:c}</div>`
  const rows=l.slice(0,80).map(e=>{const d=new Date(e.last||0),t=d.toLocaleDateString('cs-CZ',{day:'numeric',month:'numeric',...(d.getFullYear()!==new Date().getFullYear()?{year:'numeric'}:{})}),on=live.has(e.h);return`<${on?`button data-h="${esc(e.h)}"`:'div'} class="rada"><span class="cedule ${on?'':'tady'}">${esc((e.r||e.f||'?').slice(0,7))}</span><span><b>${esc(e.d||e.t||'Letadlo')}</b><small>${esc([e.al,e.f].filter(Boolean).join(', '))}</small></span><i>${on?'Teď tady':t}${(e.n||1)>1?`<br>${e.n}×`:''}</i></${on?'button':'div'}>`}).join('')
  show('letadla','Letadla',heads('denik')+(l.length?`<div class="udaje">${kus(l.length,'letadlo','letadla','letadel')}${kus(n('t'),'typ','typy','typů')}${kus(n('al'),'aerolinka','aerolinky','aerolinek')}</div>${rows}<div class="akce" style="margin-top:12px"><button data-a="kopie">Zkopírovat</button><button data-a="smazat">${smazat?'Opravdu smazat?':'Smazat deník'}</button></div><small style="margin-top:10px">Zápisy jsou jen v tomhle prohlížeči.</small>`:'<p>Zatím prázdno. Klepni na živé letadlo a zapiš si ho, deník pak počítá letadla, typy a aerolinky.</p>'))}
 const zapis=o=>{const r=route(o);say(denik.spot(o,kind(o),r?.al||''))}
 function flights(soft){if(soft&&(prst||open!=='letadla'||T.querySelector('[data-a=denik][aria-pressed=true]')))return;const top=soft?T.scrollTop:0,m=w.mode(),head=heads(m);let rows=''
  if(m==='zivo'){const l=w.live().sort((a,b)=>rank(a)-rank(b)||a.agl-b.agl);rows=l.map(o=>{const r=route(o,()=>open==='letadla'&&flights(true)),to=r&&(r.d.ic==='LKPR'?mesto(r.o)+' → Praha':r.o.ic==='LKPR'?'Praha → '+mesto(r.d):mesto(r.o)+' → '+mesto(r.d));return`<button class="rada" data-h="${esc(o.h)}"><span class="cedule">${esc((r?.iata||o.f||o.r||'?').slice(0,7))}</span><span><b>${esc(to||o.r||'Trasu neznáme')}</b><small>${esc(kind(o))}</small></span><i>${phase(o,r)}</i></button>`}).join('')||`<p>${w.ok()?'V okolí teď nikdo nevysílá.':'Živá data teď nejdou, zkouším je znovu.'} Mezitím funguje Ukázka.</p>`}
  else rows='<small style="margin:-4px 0 6px">Skutečné typy a barvy, ale lety jsme si zrežírovali.</small>'+w.cast().map(c=>`<button class="rada" data-h="u${esc(c.id)}"><span class="cedule">${c.run?'24':c.stand}</span><span><b>${esc(c.flight)}</b><small>${TYP[c.type]||c.type}</small></span><i>${c.run?(c.run==='vzlet'?'Vzlétá':'Přistává'):''}</i></button>`).join('')
  show('letadla','Letadla',head+rows);T.scrollTop=top}
 const lights=()=>show('svetlo','Světlo',`<div class="volba" role="group" aria-label="Světlo">${[['ted','Teď'],['rano','Ráno'],['vecer','Večer'],['noc','Noc']].map(([k,n])=>`<button data-svetlo="${k}" aria-pressed="${w.light()===k}">${n}</button>`).join('')}</div><small>${w.light()==='ted'?'Slunce stojí tam, kde právě je, a počasí hlásí ruzyňská meteostanice.':'Tohle světlo je vybrané, venku teď může být jinak.'}</small>`)
 const more=()=>show('vice','Malá Ruzyně',`<button class="rada" data-a="o"><span class="cedule">i</span><b>Co je skutečné a co ne</b><i></i></button><button class="rada" data-a="sdilet"><span class="cedule">↑</span><b>Poslat odkaz</b><i></i></button><button class="rada" data-a="uvod"><span class="cedule">?</span><b>Úvod znovu</b><i></i></button><p class="pata"><a href="https://www.matesola.com" target="_blank" rel="noopener">Matesola, Břevnov, 2026</a></p>`)
 function welcome(){const n=w.mode()==='zivo'?w.live().length:0;show('uvod','Praha právě létá',`<p>${n?`V okolí teď ${n===1?'letí nebo stojí jedno letadlo':n<5?`jsou ${n} letadla`:`je ${n} letadel`}, která opravdu vysílají svou polohu.`:'Letadla tu jezdí a létají podle skutečných vysílačů. Když je klid, pustíme ti ukázku.'} Slunce i počasí jsou taky skutečné.</p><p>Tažením se rozhlédneš, dvojím klepnutím přiblížíš. Klepni na letadlo a zjistíš, kam letí.</p><div class="akce"><button class="hl1" data-a="letadlo">Ukaž mi letadlo</button><button data-a="sam">Rozhlédnu se sám</button></div>`)}
 // ---- kartička letu
 function card(o,c,follow){if(prst&&open==='let'&&card.k===(c?.id||o?.h)+follow)return;card.k=(c?.id||o?.h)+follow;let h,t='';if(c){h=c.flight;t=`<div class="udaje"><div><b>${TYP[c.type]||c.type}</b>letadlo</div>${c.stand?`<div><b>${c.stand}</b>stání</div>`:'<div><b>24</b>dráha</div>'}</div><small>${c.id==='HB-JCJ'?'Na stání 18 opravdu stál 30. listopadu 2026, máme ho v nahrávce provozu.':'Účinkuje v ukázce, není to živý let.'}</small>`}
  else{const r=route(o,()=>w.sel()===o.h&&w.refresh());h=r?.iata||o.f||o.r||'Bez volacího znaku'
   if(r){const la=PRG[0]-o.y/110540,lo=PRG[1]+o.x/(111320*Math.cos(PRG[0]*Math.PI/180)),a=r.o.la!=null?km(r.o.la,r.o.lo,la,lo):0,b=r.d.la!=null?km(la,lo,r.d.la,r.d.lo):0,k=o.gnd?(r.d.ic==='LKPR'&&a>b?1:0):a+b?a/(a+b):0;t+=`<p class="trasa">${esc(mesto(r.o))} <span>→</span> ${esc(mesto(r.d))}</p><div class="cesta"><i style="width:${(3+94*clamp(k)).toFixed(1)}%"></i></div><small>${esc(r.al||'')}${!o.gnd&&b>15?`${r.al?', ':''}do cíle ${num(b)} km`:''}</small>`}
   else t+=`<p class="trasa">${phase(o)}</p><small>${routes.get(o.f)===null&&wait.length?'Hledám trasu letu':'Trasu letu neznáme'}</small>`
   t+=`<div class="udaje">${r?`<div><b>${phase(o,r)}</b>${o.gnd?'na zemi':'ve vzduchu'}</div>`:''}${o.gnd?'':`<div><b>${num(Math.round((o.vys??o.agl)/10)*10)} m</b>nad letištěm</div>`}${o.gnd&&o.v<1?'':`<div><b>${num((o.gnd?o.v*3.6:(o.gs||0)*1.852))} km/h</b>rychlost</div>`}<div><b>${esc(kind(o))}</b>${esc(o.r||'letadlo')}</div></div>`}
  const keepTop=open==='let'?T.scrollTop:0;show('let',h,t+`<div class="akce" style="margin-top:12px"><button class="hl1" data-a="sledovat">${follow?'Přestat sledovat':'Sledovat letadlo'}</button>${o&&!c?(d=>`<button data-a="zapsat">${d?.fresh?'V deníku':'Zapsat do deníku'}</button>`)(denik.seen(o)):''}</div>`);T.scrollTop=keepTop;for(const b of document.querySelectorAll('[data-panel]'))b.setAttribute('aria-expanded',b.dataset.panel==='letadla')}
 // ---- povely
 const PAN={mista:places,letadla:()=>flights(),svetlo:lights,vice:more}
 for(const b of document.querySelectorAll('[data-panel]'))b.onclick=()=>{if(open===b.dataset.panel)close();else{here=null;light();PAN[b.dataset.panel]()}}
 panel.querySelector('.x').onclick=()=>close()
 T.onclick=async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;touched=performance.now()
  if(d.i)place(MISTA[d.i]);else if(d.go){close();w.go(d.go)}else if(d.h)w.follow(d.h);else if(d.mod){w.setMode(d.mod);flights()}else if(d.svetlo){w.setLight(d.svetlo);lights()}
  else if(d.a==='sledovat')w.toggleFollow();else if(d.a==='o'){close();const g=$('dialog');g.showModal();g.scrollTop=0}else if(d.a==='uvod')welcome();else if(d.a==='sam')close();else if(d.a==='denik'){smazat=0;log()}else if(d.a==='zapsat'){const o=w.live().find(o=>o.h===w.sel());if(o){if(denik.seen(o)?.fresh){smazat=0;close();log()}else{zapis(o);card.k='';w.refresh()}}}
  else if(d.a==='smazat'){if(smazat){denik.clear();smazat=0}else{smazat=1;setTimeout(()=>{if(smazat){smazat=0;if(T.querySelector('[data-a=smazat]'))log()}},4000)}const y=T.scrollTop;log();T.scrollTop=y}
  else if(d.a==='kopie'){try{await navigator.clipboard.writeText(denik.text());say('Deník je ve schránce')}catch{say('Schránka není dostupná')}}
  else if(d.a==='letadlo'){close();const l=w.live().filter(o=>w.has(o.h)).sort((a,b)=>rank(a)-rank(b)||a.agl-b.agl);if(w.mode()==='zivo'&&l.length)w.follow(l[0].h);else{w.setMode('ukazka');w.follow('uHB-JCJ')}}
  else if(d.a==='sdilet'){const u=location.origin+location.pathname;if(navigator.share)navigator.share({title:'Malá Ruzyně',url:u}).catch(()=>{});else try{await navigator.clipboard.writeText(u);say('Odkaz je ve schránce')}catch{say(u)}}}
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
  const z=rez.querySelector('[data-r=zapsat]'),d=ted&&denik.seen(ted);z.hidden=!ted;z.textContent=d?.fresh?'V deníku':'Zapsat';z.disabled=!!d?.fresh}
 function tower(b){vez=b;document.body.classList.toggle('vez',b);rez.hidden=!b;touched=performance.now();step.tise=null;cap.h='';document.body.classList.remove('klid','vez-klid');step.idle=null;if(b&&matchMedia('(pointer:fine)').matches)document.documentElement.requestFullscreen?.().catch(()=>{});else if(!b&&document.fullscreenElement)document.exitFullscreen().catch(()=>{})}
 document.addEventListener('fullscreenchange',()=>{if(vez&&!document.fullscreenElement)w.konec()});$('#tower').onclick=()=>w.tower()
 rez.onclick=e=>{const b=e.target.closest('button');if(!b)return;touched=performance.now();if(b.dataset.r==='konec')w.konec();else if(b.dataset.r==='zapsat'&&ted)zapis(ted);else if(b===co&&ted){const h=ted.h;w.konec();w.follow(h)}}
 // tažení panelu dolů ho zavře
 const hl=panel.querySelector('.hl');let y0=null;hl.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;y0=e.clientY;hl.setPointerCapture(e.pointerId);panel.style.transition='none'});hl.addEventListener('pointermove',e=>{if(y0!=null)panel.style.translate=`0 ${Math.max(0,e.clientY-y0)}px`})
 for(const n of ['pointerup','pointercancel'])hl.addEventListener(n,e=>{if(y0==null)return;const d=e.clientY-y0;y0=null;panel.style.transition='';panel.style.translate='';if(d>70)close()})
 for(const n of ['pointerdown','pointermove','keydown','wheel'])addEventListener(n,()=>{touched=performance.now();if(step.tise||step.idle){step.tise=step.idle=false;document.body.classList.remove('vez-klid','klid')}},{passive:true});addEventListener('keydown',e=>{if(e.key==='Escape'){if(vez)w.konec();else close()}})
 $('dialog').onclick=e=>{if(e.target===$('dialog')||e.target.tagName==='BUTTON')$('dialog').close()}
 return{step,card,lift:()=>open&&innerWidth<760&&innerHeight>480?panel.offsetHeight*.5+30:0,close,welcome:()=>{if(!keep('ruzyne-uvod')){keep('ruzyne-uvod','1');welcome()}},tick:()=>{if(open==='letadla'&&w.mode()==='zivo')flights(true)},say,cap,tower,get open(){return open},prefetch:l=>{for(const o of l)route(o)}}
}
