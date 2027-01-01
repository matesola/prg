import {VALY,sirsi} from './teren.js'
// Vyhlídkové valy u drah. Poloha, natočení a rozměr plošin i schodišť odečtené z ortofota ČÚZK po 6 cm, výška valu u Kněževsi 4,5 m podle Letiště Praha (735 m³ zeminy,
// z toho vychází svah), u křížení drah 2,6 m podle výškového modelu a počtu schodů na fotografii.
// c: střed plošiny, n: směr k dráze, hl × hw: polovina délky a šířky, h: výška, beh, zad, bok: vodorovná délka svahu k dráze, od dráhy a do stran, p: prohnutí svahu
export const VAL={
 K:{c:[-371.77,-891.51],n:[.8633,.5046],hl:4.97,hw:1.15,h:4.5,beh:7.3,p:1},
 H:{c:[-471.8,833.48],n:[-.3289,-.9444],hl:5.1,hw:1.15,h:2.6,beh:8,zad:3.95,bok:7.2,p:1.2}}
// ostrá zem kolem vyhlídek, 192 × 192 m (nova/tools/vyhlidky.py)
export const DILY_V=[['K',-440,-987],['H',-572,720],['P',340,-1530]].map(([k,u,w])=>({k,r:[u,u+192,w,w+192]}))
for(const v of Object.values(VAL)){const[u0,w0]=v.c,[a,b]=v.n,z=sirsi(u0,w0);v.y=z+v.h;v.ry=Math.atan2(a,b)
 // místní osy: x podél plošiny, z k dráze
 v.sv=(x,q)=>[u0+x*b+q*a,w0-x*a+q*b];v.mi=(u,w)=>[(u-u0)*b-(w-w0)*a,(u-u0)*a+(w-w0)*b]
 v.h_=(u,w)=>{const[x,q]=v.mi(u,w),d=Math.hypot(Math.max(Math.abs(x)-v.hl,0)/(v.bok||v.beh),Math.max(Math.abs(q)-v.hw,0)/(q<0&&v.zad||v.beh));if(d>1.2)return 0;const k=.18,s=z+(v.h-.07)*Math.max(0,1-d)**v.p-sirsi(u,w),m=s<=-k?0:s>=k?s:(s+k)**2/4/k,f=Math.max(0,Math.min(1,(1.2-d)/.2));return m*f*f*(3-2*f)}
 VALY.push({u:u0,w:w0,r:Math.ceil(v.hl+v.beh+2),h:v.h_})}
