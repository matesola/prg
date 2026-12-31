import {V,Kit,MAT as M,zblizka} from './kit.js'
import {povrch} from './nadjezd.js'
// Pouliční lampy za Aviatickou: paty z OpenStreetMap, směr vyložení k nejbližší vozovce. Obloukové rameno a kapkovité svítidlo podle panoramat, výška 10 a 7,5 m je odhad.
// lampy = [u, w, směr, 1 ulice nebo .7 parkoviště, délka ramene]; po pásech, ať se nekreslí ty za zády
export function buildLampy(scene,lampy){const pasy=new Map();for(const l of lampy){const n=Math.floor(l[1]/240);if(!pasy.has(n))pasy.set(n,[]);pasy.get(n).push(l)}
 for(const L of pasy.values()){const k=new Kit();let a=0,b=0;for(const[u,w,f,s,r]of L){a+=u/L.length;b+=w/L.length;const H=s===1?10.2:7.6,z=povrch(u,w),x=Math.sin(f),y=Math.cos(f),v=(o,h)=>V(u+x*o,z+h,w+y*o),n=s===1?4:2
  k.cyl(M.galv,u,z+.7,w,.15,.12,1.5,10);k.cyl(M.galv,u,z+(H-1.3)/2+.6,w,.10,.06,H-1.3-.6,8);let p=v(0,H-1.35);for(let i=1;i<=n;i++){const e=i/n*Math.PI/2,q=v((1-Math.cos(e))*r,H-1.35+Math.sin(e)*1.3);k.bar(M.galv,p,q,.075);p=q}
  k.soft(M.dark,u+x*(r+.35),z+H-.03,w+y*(r+.35),.26,.13,.75,.05,f);k.box(M.lampLow,u+x*(r+.38),z+H-.11,w+y*(r+.38),.2,.03,.5,f)}
  zblizka(k,scene,[a,8,b],560)}}
