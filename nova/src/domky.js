import * as T from 'three'
import {V,Kit,MAT as M} from './kit.js'
import {teren} from './teren.js'
// Dva technické objekty mezi odbavovací plochou a křížením drah, první, co je vidět z vyhlídkového valu. Půdorysy částí z ortofota, výšky z výškového modelu povrchu (© ČÚZK, CC BY 4.0).
// Fotku zblízka nemáme, proto jsou stěny jen z plechu a dveře jsou odhad. Červenobílý pruh u země je na snímku vidět.
export const TECH=[35,81,379] // jejich čísla v okoli.json
export function buildDomky(scene){
 const k=new Kit(),box=(m,u0,u1,w0,w1,y0,y1)=>k.box(m,(u0+u1)/2,(y0+y1)/2,(w0+w1)/2,u1-u0,y1-y0,w1-w0),y=teren(-278,205),z=teren(-268,363)
 const hmota=(u0,u1,w0,w1,Y,h,zed=M.panel,at=.28)=>{box(zed,u0,u1,w0,w1,Y-.3,Y+h-at);box(M.membrane,u0+.3,u1-.3,w0+.3,w1-.3,Y+h-at-.1,Y+h-at+.06);for(const[a,b,c,d]of[[u0-.06,u1+.06,w0-.06,w0+.24],[u0-.06,u1+.06,w1-.24,w1+.06],[u0-.06,u0+.24,w0,w1],[u1-.24,u1+.06,w0,w1]])box(M.white,a,b,c,d,Y+h-at-.12,Y+h)}
 hmota(-286.2,-268,184.4,204.9,y,4.4);hmota(-268.4,-261.6,181.4,205.1,y,6.75);hmota(-300.1,-285.5,198.5,224,y,6.3);hmota(-285.4,-268.7,205,223.3,y,5.3);hmota(-255.3,-246.8,205.2,217.4,y,3.8);hmota(-268.7,-255.3,205.3,208.4,y,3.6)
 // chlazení na střeše a nádrže ve dvoře
 for(let i=0;i<9;i++){const w=207.1+i*1.72+(i>4?1.6:0);box(M.hvac,-284.1,-281.9,w,w+1.5,y+5.1,y+6.15);k.cyl(M.dark,-283,y+6.17,w+.75,.58,.58,.06,14)}
 for(const[u,w]of[[-261.9,214],[-259.8,213.8],[-257.8,216.6]]){k.soft(M.white,u,y+1.1,w,1.8,2,2.3,.12);box(M.concrete,u-1.1,u+1.1,w-1.3,w+1.3,y-.1,y+.14)}
 // výstražný pruh na stěnách k stojánkám a k pojezdovce
 for(let i=0;i<20;i++)box(i%2?M.white:M.red,-300.16,-300.08,199+i*1.24,200.24+i*1.24,y+.05,y+1.1);for(let i=0;i<25;i++){const u=-300+i*1.245,s=u<-285.9?224.04:223.34;box(i%2?M.white:M.red,u,u+1.245,s,s+.05,y+.05,y+1.1)}
 for(const[u,w,a,b,h]of[[-277,223.36,3.2,.08,3.2],[-272,223.36,1,.08,2.1],[-292.8,224.06,1.1,.08,2.1],[-261.56,193,.08,4,4.2],[-261.56,199.5,.08,1.1,2.1],[-250.8,217.46,2.2,.08,2.3]])k.box(M.steel,u,y+h/2,w,a,h,b)
 // jižní objekt: nižší část k ploše, vyšší za ní, obě s bílou atikou
 hmota(-277.9,-259,353.6,360.6,z,3.55,M.panel);hmota(-277.9,-259,360.2,372.8,z,5.05,M.panel)
 for(const u of[-273.6,-268.4,-263.2])k.box(M.steel,u,z+1.45,353.52,3.6,2.9,.08);k.box(M.steel,-258.94,z+1.05,365,.08,2.1,1.1);k.cyl(M.white,-268,z+5.3,368.6,.55,.55,.7,14);k.cyl(M.galv,-269.6,z+5.9,364.5,.05,.05,1.9,6)
 // dvě závory přes příjezd
 for(const[u,a,b]of[[-300.6,348.9,360.2],[-247.3,348.5,372.9]]){const n=Math.round((b-a)/1.1);for(const w of[a,b])k.box(M.yellow,u,teren(u,w)+.55,w,.4,1.1,.4);for(let i=0;i<n;i++)k.box(i%2?M.white:M.red,u,teren(u,a)+.95,a+(b-a)*(i+.5)/n,.07,.11,(b-a)/n)}
 const g=new T.Group();k.build(g);scene.add(g)}
