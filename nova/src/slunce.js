import {sunAt} from './light.js'
// Světlo se vybírá posunem slunce po jeho skutečném oblouku nad Ruzyní. Vodorovně je čas, svisle výška nad obzorem.
const W=340,H=168,Y0=112,K=1.28,X=m=>14+m/1440*(W-28),Y=a=>Y0-Math.max(-26,a)*K
// posun pražského času proti UTC pro daný den
const posun=d=>{const p=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Prague',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(d).split(':');let m=+p[0]*60+ +p[1]-d.getUTCHours()*60-d.getUTCMinutes();if(m<-720)m+=1440;return m}
export function den(sez,ted=new Date()){const y=ted.getUTCFullYear(),pul=sez==='leto'?Date.UTC(y,5,21):sez==='zima'?Date.UTC(y,11,21):Date.UTC(y,ted.getUTCMonth(),ted.getUTCDate()),o=posun(new Date(pul+432e5));return{od:pul-o*6e4}}
export const okamzik=(sez,min,ted)=>den(sez,ted).od+min*6e4
export const minut=(d=new Date())=>{const p=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Prague',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(d).split(':');return+p[0]*60+ +p[1]}
export const hodiny=m=>`${Math.floor(m/60)%24}:${String(Math.round(m)%60).padStart(2,'0')}`
// barvy nebe v okénku podle výšky slunce
const NEBE=[[-12,'#060a14','#0d1626','#1a2740'],[-3,'#101d3a','#3c4470','#b9654a'],[3,'#2b4f80','#8b8fa6','#f0a45c'],[16,'#2c68a8','#6fa3cf','#c9dbe6'],[50,'#1f6fc0','#5fa6dc','#bfe0f2']],mich=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-k)+parseInt(b.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('')
const nebe=a=>{let i=0;while(i<NEBE.length-2&&a>NEBE[i+1][0])i++;const p=NEBE[i],q=NEBE[i+1],k=Math.max(0,Math.min(1,(a-p[0])/(q[0]-p[0])));return[1,2,3].map(j=>mich(p[j],q[j],k))}
export function oblouk(sez,min){const q=den(sez).od,A=[];let vy=null,za=null,b=null;for(let m=0;m<=1440;m+=12){const a=sunAt(q+m*6e4).alt;A.push([X(m),Y(a)]);if(b!=null&&b<-.83&&a>=-.83)vy=m-12*(a+.83)/(a-b);if(b!=null&&b>=-.83&&a<-.83)za=m-12*(-.83-a)/(b-a)*1;b=a}const d='M'+A.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join('L'),a=sunAt(q+min*6e4).alt,n=nebe(a)
 return`<div class="slunce" style="--n1:${n[0]};--n2:${n[1]};--n3:${n[2]}" role="slider" tabindex="0" aria-label="Čas dne" aria-valuemin="0" aria-valuemax="1439" aria-valuenow="${Math.round(min)}" aria-valuetext="${hodiny(min)}"><svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs><clipPath id="nad"><rect width="${W}" height="${Y0}"/></clipPath><clipPath id="pod"><rect y="${Y0}" width="${W}" height="${H-Y0}"/></clipPath></defs><path class="noc" d="${d}" clip-path="url(#pod)"/><path class="den" d="${d}" clip-path="url(#nad)"/><path class="obzor" d="M0 ${Y0}H${W}"/>${vy!=null?`<text class="v" x="${(X(vy)-5).toFixed(0)}" y="${Y0+15}">${hodiny(vy)}</text>`:''}${za!=null?`<text class="p" x="${(X(za)+5).toFixed(0)}" y="${Y0+15}">${hodiny(za)}</text>`:''}<g class="s ${a<-.83?'dole':''}" transform="translate(${X(min).toFixed(1)} ${Y(a).toFixed(1)})"><circle r="21" class="z"/><circle r="10.500"/></g></svg><output>${hodiny(min)}</output></div>`}
// z vodorovné polohy prstu na minuty
export const zPolohy=(el,x)=>{const r=el.getBoundingClientRect();return Math.max(0,Math.min(1439,((x-r.left)/r.width*W-14)/(W-28)*1440))}
// východ a západ v minutách pražského dne; počítá se jednou za den a období
const VZ=new Map()
export function vychody(sez){const q=den(sez).od,k=sez+q;let r=VZ.get(k);if(r)return r;const h=m=>sunAt(q+m*6e4).alt+.83;let a=h(0),vy=null,za=null;for(let m=5;m<=1440;m+=5){const b=h(m);if(a<0&&b>=0)vy=m-5*b/(b-a);if(a>=0&&b<0)za=m-5*b/(b-a);a=b}r=[vy,za];VZ.clear();VZ.set(k,r);return r}
