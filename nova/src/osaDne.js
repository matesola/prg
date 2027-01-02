import {minut,hodiny,vychody,nebeDne} from './slunce.js'
// Osa dne: totéž, co je na lanovce osa let. Letadlo na ní stojí v čase, který je ve scéně, tažením se posune světlo, tlačítko přehraje celý den.
const KLID=matchMedia('(prefers-reduced-motion: reduce)').matches,$=(e,q)=>e.querySelector(q),OBD={dnes:'Dnes',jaro:'Jaro',leto:'Léto',podzim:'Podzim',zima:'Zima'}
const SIP='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>'
export class OsaDne{
 // w: svetlo(minuta, hned), ted(odkud se hrálo), jeTed(), minuta(), sezona(), volitelně datum() a obdobi() pro pevný den
 constructor(el,w){this.w=w;this.el=el;el.innerHTML=`<button class="od-kdy" data-panel="svetlo" aria-expanded="false"><span></span>${SIP}</button><button class="od-skryj">${SIP}</button><button class="od-hraj"></button><div class="od-osa" role="slider" tabindex="0" aria-label="Čas dne" aria-valuemin="0" aria-valuemax="1439"><div class="od-cis">${[0,6,12,18,24].map(h=>`<span style="left:${h/.24}%">${h}</span>`).join('')}</div><i class="od-pas"></i><i class="od-uz v"></i><i class="od-uz z"></i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.5 12c0 1-1.200 1.500-2.600 1.500H15L10.500 21h-2l2.300-7.500h-4L5 15.500H3.500L4.600 12 3.500 8.500H5l1.800 2h4L8.500 3h2l4.500 7.500h3.900c1.400 0 2.600.5 2.600 1.500z"/></svg></div>`
  this.o=$(el,'.od-osa');this.l=this.o.querySelector('svg');this.h=$(el,'.od-hraj');const o=this.o
  const naM=e=>{const r=o.getBoundingClientRect();return Math.max(0,Math.min(1439,(e.clientX-r.left)/r.width*1440))}
  o.addEventListener('pointerdown',e=>{if(!e.isPrimary)return;this.stop();this.d=true;o.setPointerCapture(e.pointerId);this.na(naM(e),false)});o.addEventListener('pointermove',e=>{if(this.d)this.na(naM(e),false)})
  for(const n of['pointerup','pointercancel'])o.addEventListener(n,()=>{if(!this.d)return;this.d=false;w.svetlo(this.t,true);this.obnov()})
  o.addEventListener('keydown',e=>{const d={ArrowLeft:-15,ArrowDown:-15,ArrowRight:15,ArrowUp:15,PageUp:60,PageDown:-60}[e.key];if(!d)return;e.preventDefault();this.stop();this.na((this.t+d+1440)%1440,true)})
  this.h.onclick=()=>this.hra?this.stop(true):this.hraj();$(el,'.od-skryj').onclick=()=>this.skryj(!document.body.classList.contains('bez-osy'));this.t=minut();this.ikona()}
 ikona(){this.h.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${this.hra?'M8 6v12M16 6v12':'M8.500 5.500v13l10-6.500z'}"/></svg>`;this.h.classList.toggle('hraje',!!this.hra);this.h.setAttribute('aria-label',this.hra?'Zastavit':'Přehrát celý den')}
 skryj(b){document.body.classList.toggle('bez-osy',b);$(this.el,'.od-skryj').setAttribute('aria-label',b?'Ukázat osu dne':'Skrýt osu dne');this.w.skryto(b)}
 na(m,hned){this.t=m;this.w.svetlo(m,hned);this.kresli()}
 // den od přítomnosti do přítomnosti za 36 vteřin, pak se vrátí živé světlo
 hraj(){const od=this.t;let t0=0,b=0;this.hra=true;this.ikona();const k=t=>{if(!this.hra)return;t0=t0||t;const q=(t-t0)/36e3;if(q>=1){this.stop();this.w.ted(od);this.obnov();return}if(t-b>(KLID?900:60)){b=t;this.w.zije();this.na((od+q*1440)%1440,false)}requestAnimationFrame(k)};requestAnimationFrame(k)}
 stop(dej){if(!this.hra)return;this.hra=false;this.ikona();if(dej)this.w.svetlo(this.t,true)}
 obnov(){if(!this.d&&!this.hra)this.t=this.w.jeTed()?minut():this.w.minuta()??this.t;this.kresli()}
 kresli(){const w=this.w,t=this.t,s=w.sezona(),ted=w.jeTed()&&!this.d&&!this.hra,x=ted?'Teď':`${w.obdobi?.()||OBD[s]} ${hodiny(Math.floor(t))}`,f=$(this.el,'.od-kdy span');if(f.textContent!==x)f.textContent=x
  this.l.style.left=(t/14.4).toFixed(2)+'%';this.o.setAttribute('aria-valuenow',Math.round(t));this.o.setAttribute('aria-valuetext',hodiny(Math.floor(t)))
  /* w.datum: pevný den (rok 1968), jinak dnešek nebo zvolené období */const d=w.datum?.(),k=d?'d'+ +d:s+new Date().getDate();if(k!==this.k){this.k=k;const[v,z]=d?vychody('dnes',d):vychody(s);$(this.o,'.od-pas').style.background=d?nebeDne('dnes',d):nebeDne(s);$(this.o,'.v').style.left=v/14.4+'%';$(this.o,'.z').style.left=z/14.4+'%'}}
}
