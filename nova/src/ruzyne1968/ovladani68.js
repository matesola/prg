// Květen 1968: ovládání epochy na hlavní stránce. Stejná lišta a stejný panel jako dnešek (D.ui.show), jen s obsahem roku 1968:
// Pohledy, Letadla, Počasí (dnešní panel) a O roce 1968 s prameny a licencemi. Klepnutí na letadlo ukáže jeho kartu a jde ho sledovat.
// Postavily KULISY, aby stará Ruzyně šla ovládat z miniprg.cz. ROZHRANÍ si soubor může převzít (docs/1968-koordinace.md).
import * as T from 'three'
import {pocasi68} from './pocasi68.js'
import {vyrobniList} from './letadla.js'
const ik=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`
const POHLEDY=[['f1','Jako na fotografii'],['zabrana','Za zábranou'],['vypravny','Obě výpravny'],['verejna','Od města'],['letiste','Celé staré letiště'],['sever','Nové letiště na severu'],['hangar','Nový hangár']]
const CO={stojí:'stojí',pojíždí:'pojíždí',přistává:'přistává',vzlétá:'vzlétá'}
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
export function ovladani68(D,E){
 const ui=D.ui,nav=document.querySelector('#dok nav.lista'),poc=nav?.querySelector('[data-panel=svetlo]'),platno=D.R.domElement,panel=document.querySelector('#panel'),pridane=[]
 const tl=(txt,d,co,pred)=>{const b=document.createElement('button');b.className='k68';b.dataset.r68=co;b.innerHTML=ik(d)+txt;nav.insertBefore(b,pred);pridane.push(b);return b}
 if(nav){tl('Pohledy','M3 12s3.500-6 9-6 9 6 9 6-3.500 6-9 6-9-6-9-6zM12 9.500a2.500 2.500 0 100 5 2.500 2.500 0 000-5z','pohledy',poc);tl('Letadla','M12 3c1 0 1.500 1.200 1.500 2.600V9.500L21 14v2l-7.500-2.300v4L16 19.500V21l-4-1.100L8 21v-1.500l2.500-1.800v-4L3 16v-2l7.500-4.500V5.600C10.500 4.200 11 3 12 3z','letadla',poc);tl('O roce 1968','M12 21a9 9 0 100-18 9 9 0 000 18zM12 11v6M12 7.500v.500','o',poc?.nextSibling||null)}
 const st=document.createElement('style');st.textContent='body.r68 #dok .lista>button:not(.k68):not([data-panel=svetlo]){display:none}body.r68 #znacky{display:none}body.r68 #panel a{color:inherit;text-underline-offset:2px}';document.head.appendChild(st);pridane.push(st)
 // ---- sledování letadla: kamera se veze s ním, otáčení a přiblížení zůstává na divákovi
 let sled=null;const byl=new T.Vector3(),d=new T.Vector3()
 const sleduj=o=>{const g=o.g,f=new T.Vector3(0,0,-1).applyQuaternion(g.quaternion),L=g.userData.L||35;sled=o;byl.copy(g.position);E.fov=40;D.orbit.minDistance=8;D.orbit.target.copy(g.position).add(d.set(0,3.5,0));const k=innerWidth<innerHeight?2.1:1.25;/* na výšku dál, ať se vejde celé letadlo */D.C.position.copy(g.position).addScaledVector(f,L*.5*k).add(d.set(-f.z*L*k,L*.2*k+4,f.x*L*k));D.fov(40)}
 // ---- obsah panelů
 const jmeno=o=>{const[t,s,z]=o.klic.split('|');return{t,s,z:z||o.zaznam?.znacka||''}}
 const kde=o=>o.misto==='odstavené'?'odstavené stranou':`${CO[o.co]||o.co||''}${o.co==='stojí'&&o.misto?`, stání ${o.misto}`:''}`
 const pohledy=()=>ui.show('p68','Kam se podívat',`<div class="cipy">${POHLEDY.filter(([k])=>E.pohledy[k]).map(([k,n])=>`<button style="white-space:nowrap" data-r68="pohled:${k}">${n}</button>`).join('')}</div><p>Tažením se rozhlédneš, dvojím klepnutím přiblížíš. Záběr Jako na fotografii stojí tam, kde v květnu 1968 fotil Míla Daniel.</p>`)
 const letadla=()=>{const L=E.letadla.seznam();ui.show('l68','Letadla na ploše',L.length?`<div class="cipy">${L.map(o=>{const j=jmeno(o);return`<button style="white-space:nowrap" data-r68="let:${esc(o.id)}">${esc(j.t)} ${esc(j.s)}${o.co&&o.co!=='stojí'?`, ${esc(CO[o.co]||o.co)}`:''}</button>`}).join('')}</div><p>Typy a společnosti jsou z letového řádu léta 1968. Provoz běží ve smyčce, časy neodpovídají hodinám.</p>`:'<p>Letadla se ještě načítají.</p>')}
 // ---- karta letadla jako vzpomínka: typ, společnost, pramen a míra přesnosti. Značka jen u doloženého stroje, žádné body ani odemykání.
 // Jde do stejných desek jako dnešní letadla, ale do vlastního seznamu (denik.js, vzpominky), dnešní pozorování nepřepisuje.
 const ARCH='#7a5230',m1=x=>x?x.toFixed(1).replace('.',',')+' m':'',odkud=d=>d==='F1'?'fotografie Míly Daniela z května 1968':/^planes\.cz/.test(d)?'snímek z Ruzyně z jara 1968, '+d:'písemné prameny '+d
 const panelKarta=o=>{const j=jmeno(o),dok=o.zaznam?.doklad;ui.show('k68',`${j.t}, ${j.s}`,`<p>${j.z?`${esc(j.z)}${o.zaznam?.jmeno?` „${esc(o.zaznam.jmeno)}“`:''}, `:''}${esc(kde(o))}.</p><small>${dok?`Tenhle stroj je doložený (pramen ${esc(dok)}).`:o.zaznam?.flotila?esc(o.zaznam.flotila):'Typ a společnost jsou z letového řádu a dobových fotografií, konkrétní stroj doložený není.'}</small><div class="akce" style="margin-top:14px"><button data-r68="zavri">Zavřít</button><button class="hl1" data-r68="sleduj:${esc(o.id)}">Sledovat</button></div>`)}
 const vzpominka=o=>{const j=jmeno(o),z=o.zaznam||{},L=vyrobniList(z.tvar)||{},ma=ui.maVzpominku(o.klic),stav=kde(o)
  const text=[z.doklad?`Tenhle stroj v Ruzyni na jaře 1968 opravdu byl. Doklad: ${odkud(z.doklad)}.`:z.flotila?z.flotila:'Typ a společnost jsou z letového řádu léta 1968. Který stroj přiletěl, doložené není, značka proto chybí.',z.odhad?`Odhad: ${z.odhad}.`:'',L.pramen||'',Array.isArray(L.odhad)&&L.odhad.length?`Na modelu je odhad: ${L.odhad.join(', ')}.`:''].filter(Boolean)
  return{klic:o.id,hist:true,barva:ARCH,kod:j.t,spol:j.s,nazev:j.z?j.z+(z.jmeno?` „${z.jmeno}“`:''):'Bez doložené značky',pod:'Vzpomínka na květen 1968',mini:stav,cisla:[['Typ',j.t],['Společnost',j.s],...(j.z?[['Značka',j.z]]:[]),['Stav',stav],...(L.delka?[['Délka',m1(L.delka)],['Rozpětí',m1(L.rozpeti)]]:[])].slice(0,6),
   pata:ma?'Vzpomínka, máš ji ve sbírce':'Vzpomínka, ne dnešní pozorování',akce:[{a:'x:sleduj',t:'Sledovat',c:'hl1'},ma?{a:'x:sbirka',t:'Ve sbírce'}:{a:'x:zapsat',t:'Do sbírky'},{a:'zavrit',t:'×',c:'kr'}],
   rub:{v:2,hl:j.z||j.t,pod:[z.jmeno?`„${z.jmeno}“`:'',j.z?j.t:'',j.s].filter(Boolean).join(', '),hex:'',str:[[['Typ',j.t],['Společnost',j.s]],L.delka?[['Délka',m1(L.delka)],['Rozpětí',m1(L.rozpeti)],['Výška',m1(L.vyska)]]:[]].filter(r=>r.length),jak:'',trasa:null,bezKresby:true,text,popis:'',pata:'Pohyb na ploše je rekonstrukce.'}}}
 const karta=o=>{if(!ui.cizi){panelKarta(o);return}const d=vzpominka(o);ui.cizi(d,a=>{if(a==='sleduj'){ui.close();const q=najdi(o.id);if(q)sleduj(q)}else if(a==='sbirka')ui.album('v68:'+o.klic);else if(a==='zapsat'){const j=jmeno(o);ui.pamatuj(o.klic,{t:j.t,al:j.s,z:j.z||''},d).then(ok=>{ui.say(ok?'Vzpomínka je ve sbírce':'Už ji ve sbírce máš');const q=najdi(o.id);if(q&&document.body.classList.contains('s-kartou'))karta(q)})}})}
 const oRoce=()=>ui.show('o68','Ruzyně, květen 1968',`<p>Starý areál na jihu letiště pár týdnů předtím, než provoz přešel do nové budovy na severu. Je to rekonstrukce, ne záznam.</p>
<p><b>Doložené:</b> půdorys a dráhy z letecké mapy 1966, podoba výpraven a věže z dobových fotografií, nové letiště na severu z mapy a ze snímků z června a července 1968, typy letadel a společnosti z letového řádu a dobových fotografií, záběr Jako na fotografii.</p>
<p><b>Odhad nebo režie:</b> výšky a detaily budov, místa osvětlovacích stožárů na severu, pohyb letadel, lidí a techniky, hodina a počasí.</p>${E.zivot?.puvod?.dolozene?`<p><b>Obsluha na ploše:</b> ${esc(E.zivot.puvod.dolozene)} ${esc(E.zivot.puvod.rezie||'')}</p>`:''}
<small>Předloha záběru: Míla Daniel, Tu-104 ČSA a Caravelle Air France, Praha, květen 1968, <a href="https://commons.wikimedia.org/wiki/File:CSA_Tupolev_Tu-104_and_Air_France_Caravelle_at_Prague_Airport.jpg" target="_blank" rel="noopener">Wikimedia Commons</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>. Podklad měření: ortofotomapa 1966, IPR Praha, letecké snímky VGHMÚř Dobruška. Počasí: zdroj dat ČHMÚ, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>, výběr a převod jsou naše úpravy.</small>
<div class="akce" style="margin-top:14px"><button data-r68="dnes">Zpět do dneška</button><button class="hl1" data-r68="pohled:f1">Jako na fotografii</button></div>`)
 const uvod=()=>ui.show('u68','Ruzyně, květen 1968',`<p>Stojíš na starém letišti, jak vypadalo před přestěhováním na sever. Budovy a plocha jsou podle mapy z roku 1966 a dobových fotografií, letadla podle letového řádu a dobových fotografií.</p><p>Tažením se rozhlédneš. Klepni na letadlo a dozvíš se, které je doložené.</p><div class="akce"><button data-r68="o">Co je doložené</button><button class="hl1" data-r68="zavri">Rozhlédnu se</button></div>`)
 // ---- počasí: co se ten den naměřilo, a simulace oblohy a srážek. Dnešní panel Počasí se v roce 1968 neukazuje
 const OBL=[[0,'Jasno'],[2,'Polojasno'],[3,'Oblačno'],[4,'Zataženo']],POC=[['sucho','Sucho'],['mlha','Mlha'],['dest','Déšť'],['bourka','Bouřka']]
 let simV=null,simO=null;const seg=(k,l,a,n)=>`<p class="vz">${n}</p><div class="volba" role="group" aria-label="${n}">${l.map(([v,t])=>`<button data-r68="${k}:${v}" aria-pressed="${v===a}">${t}</button>`).join('')}</div>`
 /* mimo scénu z fotografie se počasí čte pro hodinu, která je právě ve scéně (osa dne ji umí posunout) */const tehdy=()=>{const t=E.tehdy||E.pocasi;return E.zFotky?t:pocasi68(D.cas?.()??E.cas,t)||t},plati=()=>{if(simV&&D.sim?.()!==simO)simV=simO=null;return simV}/* pohled s vlastním časem simulaci zruší */
 const pocasi=()=>{const t=tehdy(),v=plati()||{o:[0,0,2,3,4][t.cover??1]??0,p:'sucho'},o=simV&&v.p!=='sucho'&&v.p!=='mlha'?Math.max(v.o,v.p==='bourka'?4:3):v.o,foto=E.zFotky||!t.slovy
  ui.show('w68','Počasí, květen 1968',`<button class="rada ted" data-r68="tehdy" aria-pressed="${!simV}"><b>Jak bylo tehdy</b><i>${esc(foto?'Podle fotografie: '+t.n:t.slovy)}</i></button>${seg('obl',OBL,o,'Obloha')}${seg('poc',POC,v.p,'Počasí')}<small>${simV?'Tohle je simulace. Počasí toho dne vrátí tlačítko nahoře.':foto?'Den snímku neznáme. Obloha je podle fotografie, teplota a vítr v této scéně doložené nejsou.':t.pramen}</small>`)}
 const zmen=(k,a)=>{if(k==='tehdy'){simV=simO=null;D.simuluj?.(null)}else{const t=tehdy(),v=plati()||{o:[0,0,2,3,4][t.cover??1]??0,p:'sucho'};simV=k==='obl'?{o:+a,p:v.p}:{o:v.o,p:a};simO=ui.simPoc(simV);D.simuluj?.(simO)}pocasi()}
 const najdi=id=>E.letadla.seznam().find(o=>o.id===id)
 const klik=e=>{if(e.target.closest?.('[data-panel=svetlo]')){e.stopPropagation();e.preventDefault();pocasi();return}const b=e.target.closest?.('[data-r68]');if(!b)return;const[co,arg]=b.dataset.r68.split(':');e.stopPropagation()
  if(co==='tehdy'||co==='obl'||co==='poc'){zmen(co,arg);return}
  if(co==='pohledy')pohledy();else if(co==='letadla')letadla();else if(co==='o')oRoce();else if(co==='zavri')ui.close();else if(co==='dnes'){ui.close();D.zpet()}
  else if(co==='pohled'){sled=null;ui.close();E.pohled(arg)}else if(co==='let'){const o=najdi(arg);if(o)karta(o)}else if(co==='sleduj'){const o=najdi(arg);ui.close();if(o)sleduj(o)}}
 document.addEventListener('click',klik,true)
 // ---- klepnutí na letadlo ve scéně
 let dol=null;const dolu=e=>{dol={x:e.clientX,y:e.clientY,t:performance.now()}},nahoru=e=>{if(document.body.classList.contains('foto')){dol=null;return}/* při focení klepnutí ostří, kartu neotvírá */if(!dol||performance.now()-dol.t>380||Math.hypot(e.clientX-dol.x,e.clientY-dol.y)>9){dol=null;return}dol=null
  const r=platno.getBoundingClientRect(),v=new T.Vector3(),f=r.height/2/Math.tan(D.C.fov*Math.PI/360);let nej=null,nd=1e9
  for(const o of E.letadla.seznam()){v.copy(o.g.position);v.y+=3;const dal=v.distanceTo(D.C.position);v.project(D.C);if(v.z>1)continue;const x=r.left+(v.x*.5+.5)*r.width,y=r.top+(.5-v.y*.5)*r.height,q=Math.hypot(e.clientX-x,e.clientY-y),R=Math.max(30,(o.g.userData.L||30)*.5*f/dal);if(q<R&&q<nd){nd=q;nej=o}}
  if(nej)karta(nej)}
 platno.addEventListener('pointerdown',dolu);platno.addEventListener('pointerup',nahoru)
 uvod()
 return{sleduj,jmeno:id=>{const o=najdi(id);return o?jmeno(o):null},/* pro popisek snímku z fotorežimu (main.js) */krok(){if(!sled)return;const g=sled.g;if(!g.parent||!g.visible){sled=null;return}d.copy(g.position).sub(byl);if(d.lengthSq()>0){D.C.position.add(d);D.orbit.target.add(d);byl.copy(g.position)}},
  pust(){sled=null},pryc(){document.removeEventListener('click',klik,true);platno.removeEventListener('pointerdown',dolu);platno.removeEventListener('pointerup',nahoru);for(const p of pridane)p.remove();ui.close()}}
}
