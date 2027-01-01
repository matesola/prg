import {clamp} from './kit.js'
import {minut,hodiny,vychody} from './slunce.js'
// Kolečko voleb: jeden prstenec dole, na širokém displeji u pravého palce. Otáčí tím, co je nad ním vybrané, tahem k okraji se zasune a ťuknutím se vrátí.
// Kreslí se na vlastní malé plátno a jen když se něco změní, scénu nezdržuje.
const KLID=matchMedia('(prefers-reduced-motion: reduce)').matches,RAD=Math.PI/180,MM=[24,28,35,50,75,90,135,200],INK='#15171a',mix=(a,b,k)=>a+(b-a)*k
const hex=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(mix(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),k)).toString(16).padStart(2,'0')).join('')
// barva pásu podle výšky slunce nad obzorem: [stupně, barva]
const TON=[[-9,'#3c4050'],[-5,'#c3bbce'],[-2,'#ecd2cf'],[2,'#f8dfd3'],[9,'#fdf3e8'],[20,'#ffffff']]
const ton=(a,mrak)=>{let i=0;while(i<TON.length-2&&a>TON[i+1][0])i++;const c=hex(TON[i][1],TON[i+1][1],clamp((a-TON[i][0])/(TON[i+1][0]-TON[i][0])));return mrak&&a>-4?hex(c,'#e3e8ed',.6):c}
const skl=(n,a,b,c)=>n+' '+(n===1?a:n>1&&n<5?b:c),doba=m=>m<90?skl(Math.max(5,Math.round(m/5)*5),'minutu','minuty','minut'):skl(Math.round(m/60),'hodinu','hodiny','hodin')
export class Kolo{
 constructor(w){this.w=w;this.r='svetlo';this.t=minut();this.z=Math.log2(50);this.d=0;this.zas=false
  const e=this.el=document.createElement('section');e.id='kolo';e.setAttribute('aria-label','Ovládání');e.innerHTML=`<div class="kl-hod"><b></b><span></span></div><div class="kl-tel"><div class="kl-rez" role="group" aria-label="Čím kolečko otáčí"><button data-r="zoom" aria-pressed="false">Přiblížení</button><button data-r="svetlo" aria-pressed="true">Světlo</button><button data-r="zpet" hidden></button></div><canvas aria-hidden="true"></canvas><div class="kl-hit"></div><input type="range" aria-label="Kolečko"><button class="kl-l" data-panel="letadla" aria-expanded="false">Letadla</button><button class="kl-s" aria-label="Fotit"></button><button class="kl-p" data-panel="mista" aria-expanded="false">Místa</button></div>`
  const p=this.pop=document.createElement('button');p.id='popisek';p.innerHTML='<b></b><span></span><small></small>';document.querySelector('#dok').before(e,p);p.onclick=()=>w.popisek()
  const $=q=>e.querySelector(q);this.tel=$('.kl-tel');this.cv=$('canvas');this.q=this.cv.getContext('2d');this.hit=$('.kl-hit');this.hod=$('.kl-hod');this.inp=$('input');this.rez=$('.kl-rez')
  $('.kl-s').onclick=()=>w.fotit();this.rez.onclick=q=>{const b=q.target.closest('button');if(!b)return;cancelAnimationFrame(this.raf);if(b.dataset.r==='zpet'){this.r==='svetlo'?w.ted():w.nastavMm(null)}else this.r=b.dataset.r;this.obnov();this.ukaz()}
  const h=this.hit;h.addEventListener('pointerdown',q=>this.chyt(q));h.addEventListener('pointermove',q=>this.tah(q));for(const n of['pointerup','pointercancel'])h.addEventListener(n,()=>this.pust())
  h.addEventListener('wheel',q=>{q.preventDefault();this.posun(-(q.deltaY+q.deltaX)*.05,true)},{passive:false})
  this.inp.addEventListener('input',()=>{const v=+this.inp.value;if(this.r==='svetlo'){this.t=v;w.svetlo(v,true)}else{this.z=v;w.nastavMm(2**v)}this.po()})
  addEventListener('resize',()=>this.zmer());}
 // spouští se, až když je rozhraní celé
 start(){document.fonts?.load('600 17px Familjen').then(()=>this.kresli()).catch(()=>{});this.zmer();this.obnov()}
 get zap(){return document.body.classList.contains('kolo')}
 // plátno přesahuje okraj o PR bodů, aby pod ním při pružném dojezdu nebyla mezera
 // rozměry: na telefonu na výšku dole uprostřed, jinak u pravého okraje
 zmer(){const W=innerWidth,H=innerHeight,cs=getComputedStyle(this.el),b=parseFloat(cs.paddingBottom)||0,r=parseFloat(cs.paddingRight)||0,bokem=this.bokem=W>=760||H<=480,s=this.s=bokem?clamp(H/700,.84,1.04):clamp(W/390,.82,1.12),o=(bokem?r:b)*.5;this.V=Math.round((bokem?160:171)*s+o+14);const PR=30,cw=bokem?this.V+PR:W,ch=bokem?Math.min(H,Math.round(606*s)):this.V+PR,dp=Math.min(3,devicePixelRatio||1);this.cw=cw;this.ch=ch;this.dp=dp;this.cv.width=cw*dp;this.cv.height=ch*dp;this.el.classList.toggle('bokem',bokem)
  const px=(e,o)=>{for(const k in o)e.style[k]=typeof o[k]==='number'?o[k].toFixed(1)+'px':o[k]},B=this.cv.style;px(this.cv,{width:cw,height:ch});px(this.hit,{width:bokem?this.V:W,height:bokem?ch:this.V});const[l,sp,p]=['.kl-l','.kl-s','.kl-p'].map(q=>this.el.querySelector(q)),d=62*s
  if(bokem){const y=H/2;for(const e of[this.cv,this.hit])px(e,{left:'auto',right:0,top:y-ch/2,bottom:'auto'});B.right=-PR+'px';px(sp,{width:d,height:d,left:'auto',right:56*s+o-d/2,top:y-d/2,bottom:'auto'});px(l,{left:'auto',right:37*s+o-46,top:y-94*s-22,bottom:'auto'});px(p,{left:'auto',right:37*s+o-46,top:y+94*s-22,bottom:'auto'});px(this.rez,{left:'auto',right:this.V+2,top:Math.min(H*.63+62,H-52),bottom:'auto'});px(this.hod,{left:'auto',right:this.V+14,top:Math.min(H*.63-18,H-132),bottom:'auto'})}
  else{for(const e of[this.cv,this.hit])px(e,{left:0,right:'auto',top:'auto',bottom:0});B.bottom=-PR+'px';px(sp,{width:d,height:d,left:W/2-d/2,right:'auto',top:'auto',bottom:61*s+o-d/2});px(l,{left:W/2-123*s-46,right:'auto',top:'auto',bottom:39*s+o-22});px(p,{left:W/2+123*s-46,right:'auto',top:'auto',bottom:39*s+o-22});px(this.rez,{left:0,right:0,top:'auto',bottom:this.V-2});px(this.hod,{left:0,right:0,top:'auto',bottom:this.V+44})}
  document.documentElement.style.setProperty('--kl-v',this.V+'px');this.posad();this.kresli()}
 // kolik místa zabírá, aby cedule a střed záběru uhnuly
 get dol(){return this.zap&&!this.bokem&&!this.zas?this.V+46:0}get bok(){return this.zap&&this.bokem&&!this.zas?this.V:0}
 posad(){const k=(this.V-14-23)*this.d;this.tel.style.transform=this.bokem?`translate3d(${k.toFixed(1)}px,0,0)`:`translate3d(0,${k.toFixed(1)}px,0)`;const o=clamp(1-this.d*1.7);this.rez.style.opacity=o.toFixed(2);this.rez.style.visibility=o?'':'hidden';this.hod.style.setProperty('--d',o.toFixed(2))}
 zasun(b){const c=b?1:0;this.zas=b;document.body.classList.toggle('zas',b);this.inp.disabled=b;for(const q of['.kl-l','.kl-s','.kl-p'])this.el.querySelector(q).tabIndex=b?-1:0;cancelAnimationFrame(this.dAn);if(KLID){this.d=c;this.posad();return}let v=0,t0=0;const k=t=>{const n=t0?Math.min(4,Math.max(1,Math.round((t-t0)/16.7))):1;t0=t;for(let i=0;i<n;i++){v=(v+(c-this.d)*.115)*.73;this.d+=v}if(Math.abs(c-this.d)<.002&&Math.abs(v)<.002){this.d=c;this.posad();return}this.posad();this.dAn=requestAnimationFrame(k)};this.dAn=requestAnimationFrame(k)}
 vysun(){if(this.zas){this.zasun(false);return true}return false}
 // první pohyb rozhodne: po obvodu se otáčí, k okraji se zasouvá
 chyt(e){if(!e.isPrimary)return;cancelAnimationFrame(this.raf);cancelAnimationFrame(this.dAn);this.hit.setPointerCapture(e.pointerId);this.m={x:e.clientX,y:e.clientY,d:this.d,osa:'',v:0,n:0,t:performance.now()}}
 tah(e){const m=this.m;if(!m||!e.isPrimary)return;const B=this.bokem,x=e.clientX,y=e.clientY;if(!m.osa){const a=Math.abs(x-m.x),b=Math.abs(y-m.y);if(a<6&&b<6)return;m.osa=(a>b)===B?'kraj':'obvod';m.x=x;m.y=y;m.l=B?x:y;return}
  if(m.osa==='kraj'){const p=B?x:y;m.n=p-m.l;m.l=p;this.d=clamp(m.d+(p-(B?m.x:m.y))/(this.V-37),-.06,1.04);this.posad();return}
  const t=performance.now(),st=(B?m.y-y:x-m.x)/(313*this.s*RAD),dt=Math.max(1,t-m.t);m.x=x;m.y=y;m.t=t;m.v=mix(m.v,st/dt*16,.5);this.posun(st)}
 pust(){const m=this.m;this.m=null;if(!m)return;if(!m.osa){if(this.zas)this.zasun(false);else this.zasun(false);return}if(m.osa==='kraj'){this.zasun(m.n>1.5?true:m.n<-1.5?false:this.d>.38);return}
  let v=performance.now()-m.t>90?0:m.v;const k=()=>{v*=.945;if(Math.abs(v)>.04&&!KLID){this.posun(v);this.raf=requestAnimationFrame(k)}else this.konec()};k()}
 posun(st,hned){if(this.r==='svetlo'){this.t=((this.t-st*6)%1440+1440)%1440;this.w.svetlo(this.t,false)}else{this.z=clamp(this.z-st/42,Math.log2(MM[0]),Math.log2(MM.at(-1)));this.w.nastavMm(2**this.z)}if(hned){clearTimeout(this.kT);this.kT=setTimeout(()=>this.konec(),160)}this.po()}
 konec(){if(this.r==='svetlo')this.w.svetlo(this.t,true);this.obnov();this.ukaz()}
 po(){this.ukaz();this.napis();this.kresli()}
 ukaz(ms=2600){this.el.classList.add('cte');clearTimeout(this.uT);this.uT=setTimeout(()=>this.el.classList.remove('cte'),ms)}
 // přečte skutečný stav: hodiny běží, světlo se dá změnit i v panelu
 obnov(){if(!this.zap)return;const w=this.w,z=w.mm();if(!this.m){if(w.jeTed())this.t=minut();else if(w.minuta()!=null&&!this.raf)this.t=w.minuta();this.z=Math.log2(clamp(z.ted||z.zaklad,MM[0],MM.at(-1)))}this.napis();this.kresli()}
 napis(){const w=this.w,[b,s]=this.hod.children;let a,c;if(this.r==='svetlo'){const[v,z]=vychody(w.sezona()),t=this.t,den=t>=v&&t<z,k=(((den?z:v)-t)%1440+1440)%1440;a=hodiny(Math.floor(t));c=k<4?(den?'právě zapadá slunce':'právě vychází slunce'):(den?'do západu ':'do východu ')+doba(k)}else{const m=2**this.z,q=m/w.mm().zaklad;a=Math.round(m)+' mm';c=q<.85?'široký záběr':q<1.15?'tak, jak to je':q<2?'o krok blíž':'dlouhé sklo'}
  if(b.textContent!==a)b.textContent=a;if(s.textContent!==c)s.textContent=c;for(const q of this.rez.children)if(q.dataset.r!=='zpet')q.setAttribute('aria-pressed',q.dataset.r===this.r);const zp=this.rez.lastChild;zp.hidden=this.r==='svetlo'?w.jeTed():!w.mm().ted;zp.textContent=this.r==='svetlo'?'Teď':'Celý záběr'
  const i=this.inp;if(this.r==='svetlo'){i.min=0;i.max=1439;i.step=5;i.value=this.t}else{i.min=Math.log2(MM[0]);i.max=Math.log2(MM.at(-1));i.step=.1;i.value=this.z}i.setAttribute('aria-valuetext',a+', '+c)}
 kresli(){if(!this.zap)return;const{q,dp,s,bokem:B,cw,ch}=this,pas=ton(this.w.vyska(),this.w.mrak()),noc=parseInt(pas.slice(3,5),16)<140,ink=noc?'#f6f2ea':INK,cx=B?14+341*s:cw/2,cy=B?ch/2:14+341*s,o=B?180:-90;q.setTransform(dp,0,0,dp,0,0);q.clearRect(0,0,cw,ch)
  q.lineCap='round';q.strokeStyle='rgba(0,0,0,.14)';q.lineWidth=3*s;q.beginPath();q.arc(cx,cy,342*s,0,7);q.stroke();q.fillStyle=pas;q.beginPath();q.arc(cx,cy,341*s,0,7);q.fill();q.fillStyle='#16181d';q.beginPath();q.arc(cx,cy,286*s,0,7);q.fill()
  const car=(u,l,c,w)=>{const a=(o+u)*RAD,x=Math.cos(a),y=Math.sin(a);q.strokeStyle=c;q.lineWidth=w*s;q.beginPath();q.moveTo(cx+x*338*s,cy+y*338*s);q.lineTo(cx+x*(338-l)*s,cy+y*(338-l)*s);q.stroke()}
  q.textAlign='center';q.textBaseline='middle';q.font=`600 ${(17*s).toFixed(1)}px Familjen,"Helvetica Neue",Arial,sans-serif`;const cis=(u,t)=>{const a=(o+u)*RAD;q.save();q.translate(cx+Math.cos(a)*311*s,cy+Math.sin(a)*311*s);if(!B)q.rotate(u*RAD);q.fillStyle=ink;q.fillText(t,0,s);q.restore()}
  const M=62;if(this.r==='svetlo'){const t=this.t,[v,z]=vychody(this.w.sezona());for(let m=Math.ceil((t-M*6)/10)*10;m<t+M*6;m+=10){const u=(m-t)/6;car(u,m%60===0?10:m%30===0?6.5:4,ink,1.4);if(m%60===0)cis(u,String(((m/60)%24+24)%24))}for(const m of[v,z])if(m!=null)for(const k of[-1440,0,1440])if(Math.abs(m+k-t)<M*6)car((m+k-t)/6,10,'#e1251b',4)}
  else{const z=this.z,a=Math.log2(MM[0]),b=Math.log2(MM.at(-1)),n=Math.round((b-a)*12);for(let i=0;i<=n;i++){const u=(a+(b-a)*i/n-z)*42;if(Math.abs(u)<M)car(u,4,ink,1.4)}for(const m of MM){const u=(Math.log2(m)-z)*42;if(Math.abs(u)<M){car(u,10,ink,1.4);cis(u,String(m))}}}
  q.fillStyle=q.strokeStyle='#e1251b';q.lineWidth=2;q.lineJoin='round';const r=338*s;q.beginPath();if(B){q.moveTo(cx-r+1,cy);q.lineTo(cx-r-9,cy-6);q.lineTo(cx-r-9,cy+6)}else{q.moveTo(cx,cy-r+1);q.lineTo(cx-6,cy-r-9);q.lineTo(cx+6,cy-r-9)}q.closePath();q.fill();q.stroke()}
 popis(a,b,c,d){const k=[a,b,c,d].join('|');if(k===this.pK)return;this.pK=k;const[x,y,z]=this.pop.children;x.textContent=a;y.textContent=b;z.textContent=c;this.pop.setAttribute('aria-label',[a,b,c].filter(Boolean).join(', ')+'. '+d)}
}
