import {UHLU,FW,FH} from './foto.js'
// Holo karta letadla: lentikulární obrázek ze skutečného 3D modelu a fólie s plánem ruzyňských drah. Naklání se prstem, myší nebo telefonem.
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]),clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
const KLID=matchMedia('(prefers-reduced-motion: reduce)').matches
// ---- barva karty podle aerolinky, ztmavená tak, aby na ní byl čitelný bílý text
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),jas=c=>{const l=c.map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return l[0]*.2126+l[1]*.7152+l[2]*.0722}
export function barva(l=[]){let c=l.map(rgb).find(c=>jas(c)<.72)||[.10,.14,.20];for(let i=0;i<30&&jas(c)>.105;i++)c=c.map(v=>v*.93);const sed=Math.max(...c)-Math.min(...c);if(jas(c)<.012)c=c.map((v,i)=>v+[.02,.03,.05][i]);return{c:'#'+c.map(v=>Math.round(clamp(v,0,1)*255).toString(16).padStart(2,'0')).join(''),sed}}
// ---- vzor fólie: plán drah a pojezdových drah
export function plan(geo){const W=640,H=900,c=document.createElement('canvas');c.width=W;c.height=H;const q=c.getContext('2d'),a=-.62,s=.238,cs=Math.cos(a)*s,sn=Math.sin(a)*s;q.fillStyle='rgba(255,255,255,.24)';q.fillRect(0,0,W,H);q.setTransform(cs,sn,-sn,cs,W/2+120*s,H*.40+560*s);q.lineCap=q.lineJoin='round'
 const cara=(p,w,o)=>{q.beginPath();for(let i=0;i<p.length;i+=2)i?q.lineTo(p[i],p[i+1]):q.moveTo(p[0],p[1]);q.lineWidth=w;q.strokeStyle=`rgba(255,255,255,${o})`;q.stroke()},plo=(p,o)=>{q.beginPath();for(let i=0;i<p.length;i+=2)i?q.lineTo(p[i],p[i+1]):q.moveTo(p[0],p[1]);q.closePath();q.fillStyle=`rgba(255,255,255,${o})`;q.fill()}
 for(const g of geo.apron||[])plo(g.p,.10);for(const g of geo.taxiway||[])cara(g.p,13,.42);for(const g of geo.runway||[])cara(g.p,46,.95);for(const g of [...geo.terminal||[],...geo.hangar||[]])plo(g.p,.55);q.globalCompositeOperation='destination-out';for(const g of geo.runway||[]){q.setLineDash([60,46]);cara(g.p,5,.9)}
 return c.toDataURL('image/png')}
export class Karta{
 constructor(w,povel){this.w=w;this.el=$('#karta');this.k=this.el.querySelector('.k');this.cv=this.el.querySelector('canvas');this.q=this.cv.getContext('2d');this.cv.width=FW;this.cv.height=FH;this.x=this.y=this.cx=this.cy=this.vx=this.vy=0;this.snimky=[];this.on=false;this.byl=-1
  const el=this.el,k=this.k;let d=null
  k.addEventListener('pointerdown',e=>{if(e.target.closest('a,button'))return;d=[e.clientX,e.clientY,performance.now()];k.setPointerCapture(e.pointerId);this.drzi=true;this.mir(e);this.gyro()})
  k.addEventListener('pointermove',e=>{if(d||e.pointerType==='mouse')this.mir(e)})
  for(const n of['pointerup','pointercancel'])k.addEventListener(n,e=>{if(!d)return;const dy=e.clientY-d[1],dt=performance.now()-d[2],v=dy/dt;d=null;this.drzi=false;this.cx=this.cy=0;this.rozjed();if(n==='pointerup'&&dy>70&&v>.45)povel('zavrit')})
  k.addEventListener('pointerleave',()=>{if(!d){this.cx=this.cy=0;this.rozjed()}})
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(b)povel(b.dataset.a)})
  this.gyr=e=>{if(!this.on||this.drzi||e.gamma==null)return;const g=clamp(e.gamma,-70,70),b=clamp(e.beta,-80,80);if(!this.g0)this.g0=[g,b];this.g0[0]+=(g-this.g0[0])*.012;this.g0[1]+=(b-this.g0[1])*.012;this.cx=clamp((g-this.g0[0])/20,-1,1);this.cy=clamp((b-this.g0[1])/24,-1,1);this.rozjed()}
  if(typeof DeviceOrientationEvent!=='undefined'&&!DeviceOrientationEvent.requestPermission&&matchMedia('(pointer:coarse)').matches)addEventListener('deviceorientation',this.gyr)
 }
 // iPhone pouští náklon jen po svolení; zeptá se jen tehdy, když si o to člověk řekne tlačítkem
 get umiNaklon(){return typeof DeviceOrientationEvent!=='undefined'&&!!DeviceOrientationEvent.requestPermission&&!this.naklon&&matchMedia('(pointer:coarse)').matches}
 gyro(){}
 async povolNaklon(){try{if(await DeviceOrientationEvent.requestPermission()==='granted'){this.naklon=1;addEventListener('deviceorientation',this.gyr)}else this.naklon=2}catch{this.naklon=2}return this.naklon===1}
 mir(e){const r=this.k.parentElement.getBoundingClientRect();this.cx=clamp((e.clientX-r.left)/r.width*2-1,-1,1);this.cy=clamp((e.clientY-r.top)/r.height*2-1,-1,1);this.rozjed()}
 rozjed(){if(this.raf||!this.on)return;let t0=performance.now();const krok=t=>{const dt=Math.min(.04,(t-t0)/1000);t0=t;if(this.houpni>0&&!this.drzi){this.houpni-=dt;const z=this.houpni/2.6;this.cx=Math.sin((1-z)*Math.PI*2.5)*.85*z}const f=(p,v,c)=>{v+=((c-p)*150-v*17)*dt;return[p+v*dt,v]};[this.x,this.vx]=f(this.x,this.vx,this.cx);[this.y,this.vy]=f(this.y,this.vy,this.cy);this.kresli();if(this.on&&(this.houpni>0||Math.abs(this.x-this.cx)+Math.abs(this.y-this.cy)+(Math.abs(this.vx)+Math.abs(this.vy))*.1>.002))this.raf=requestAnimationFrame(krok);else this.raf=0};this.raf=requestAnimationFrame(krok)}
 kresli(){const{x,y,k}=this,s=k.style;if(!KLID)s.transform=`rotateY(${(x*15).toFixed(2)}deg) rotateX(${(-y*11).toFixed(2)}deg)`;s.setProperty('--x',x.toFixed(3));s.setProperty('--y',y.toFixed(3));this.obraz()}
 obraz(){const u=(UHLU-1)*(.5-this.x*.5);let b=-1,bd=99;for(let i=0;i<UHLU;i++)if(this.snimky[i]&&Math.abs(i-u)<bd){bd=Math.abs(i-u);b=i}if(b<0||b===this.byl)return;this.byl=b;this.q.clearRect(0,0,FW,FH);this.q.drawImage(this.snimky[b],0,0)}
 snimek(i,d){const c=document.createElement('canvas');c.width=FW;c.height=FH;c.getContext('2d').putImageData(d,0,0);this.snimky[i]=c;this.byl=-1;this.obraz();this.k.classList.add('ma')}
 miniatura(){const s=this.snimky[(UHLU-1)/2];if(!s)return'';const c=document.createElement('canvas');c.width=216;c.height=145;const q=c.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(s,0,0,216,145);try{const d=c.toDataURL('image/webp',.72);return d.startsWith('data:image/webp')?d:c.toDataURL('image/png')}catch{return''}}
 // d: {klic, kod, spol, barva, trasa, nazev, cisla, pata, akce}
 ukaz(d){const nova=this.klic!==d.klic||!this.on,k=this.k;
  if(!this.vzor){this.vzor=1;const p=this.w.plan?.();if(p)k.style.setProperty('--plan',`url(${p})`)}
  if(nova){this.klic=d.klic;this.snimky=[];this.byl=-1;this.q.clearRect(0,0,FW,FH);k.classList.remove('ma');this.x=.9;this.y=0;this.vx=this.vy=0;this.g0=null;this.houpni=KLID?0:2.6;k.style.setProperty('--c',d.barva)}
  const T=this.el.querySelector('.k-t'),A=this.el.querySelector('.k-akce'),t=d.trasa,h=`<div class="k-hl"><span class="cedule" id="kNaz">${esc(d.kod)}</span><span>${esc(d.spol)}</span></div><div class="k-dole">${t?`<div class="k-tr"><b>${esc(t.o)}</b><i><em style="transform:translateX(${(t.k*100).toFixed(1)}%)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.500 12c0 1-1.200 1.500-2.600 1.500H15L10.500 21h-2l2.300-7.500h-4L5 15.500H3.500L4.600 12 3.500 8.500H5l1.800 2h4L8.500 3h2l4.500 7.500h3.900c1.400 0 2.600.5 2.600 1.500z"/></svg></em></i><b>${esc(t.d)}</b></div><div class="k-me"><span>${esc(t.om)}</span><span>${esc(t.dm)}</span></div>`:`<div class="k-nz">${esc(d.nazev)}</div>${d.pod?`<div class="k-me"><span>${esc(d.pod)}</span></div>`:''}`}<dl>${d.cisla.map(([a,b])=>`<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl><small>${esc(d.pata)}</small></div>`,ak=d.akce.map(a=>a.href?`<a href="${esc(a.href)}" target="_blank" rel="noopener">${esc(a.t)}</a>`:`<button data-a="${a.a}" class="${a.c||''}"${a.c==='kr'?' aria-label="Zavřít kartu"':''}>${esc(a.t)}</button>`).join('')
  if(T._h!==h){T._h=h;if(nova)T.innerHTML=h;else this.w.morph(T,h)}if(A._h!==ak){A._h=ak;if(nova)A.innerHTML=ak;else this.w.morph(A,ak)}
  if(!this.on){this.on=true;this.el.hidden=false;document.body.classList.add('s-kartou')}if(nova){this.kresli();this.rozjed();this.w.foto?.(d.klic,(i,o)=>{if(this.klic===d.klic)this.snimek(i,o)})}}
 zavri(){if(!this.on)return;this.on=false;this.el.hidden=true;this.drzi=false;this.klic=null;document.body.classList.remove('s-kartou');this.w.foto?.(null)}
}
