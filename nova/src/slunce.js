import {sunAt} from './light.js'
// Pražský čas a skutečné slunce nad Ruzyní pro osu dne.
// posun pražského času proti UTC pro daný den
const posun=d=>{const p=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Prague',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(d).split(':');let m=+p[0]*60+ +p[1]-d.getUTCHours()*60-d.getUTCMinutes();if(m<-720)m+=1440;return m}
export function den(sez,ted=new Date()){const y=ted.getUTCFullYear(),pul=sez==='leto'?Date.UTC(y,5,21):sez==='zima'?Date.UTC(y,11,21):sez==='jaro'?Date.UTC(y,3,20):sez==='podzim'?Date.UTC(y,9,10):Date.UTC(y,ted.getUTCMonth(),ted.getUTCDate()),o=posun(new Date(pul+432e5));return{od:pul-o*6e4}}
export const okamzik=(sez,min,ted)=>den(sez,ted).od+min*6e4
export const minut=(d=new Date())=>{const p=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Prague',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(d).split(':');return+p[0]*60+ +p[1]}
export const hodiny=m=>`${Math.floor(m/60)%24}:${String(Math.round(m)%60).padStart(2,'0')}`
const mich=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-k)+parseInt(b.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('')
const VZ=new Map()
// východ a západ v minutách pražského dne
export function vychody(sez,ted){const q=den(sez,ted).od,k=sez+q;let r=VZ.get(k);if(r)return r;const h=m=>sunAt(q+m*6e4).alt+.83;let a=h(0),vy=0,za=1440;for(let m=5;m<=1440;m+=5){const b=h(m);if(a<0&&b>=0)vy=m-5*b/(b-a);if(a>=0&&b<0)za=m-5*b/(b-a);a=b}VZ.set(k,r=[vy,za]);return r}
// pruh oblohy přes celý den, barvy podle skutečné výšky slunce
const PRUH=[[-14,'#222c4d'],[-7,'#54508a'],[-2,'#c9788a'],[3,'#f6b077'],[11,'#f7dfb0'],[24,'#a9d3f0'],[60,'#8cc4ee']]
export function nebeDne(sez,ted){const q=den(sez,ted).od,l=[];for(let m=0;m<=1440;m+=24){const a=sunAt(q+m*6e4).alt;let i=0;while(i<PRUH.length-2&&a>PRUH[i+1][0])i++;const p=PRUH[i],n=PRUH[i+1];l.push(mich(p[1],n[1],Math.max(0,Math.min(1,(a-p[0])/(n[0]-p[0]))))+' '+(m/14.4).toFixed(1)+'%')}return`linear-gradient(90deg,${l})`}
