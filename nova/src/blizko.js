import * as T from 'three'
import {V,clamp} from './kit.js'
import {teren,naZem} from './teren.js'
// Dvojí klepnutí: přiletí k místu pod prstem. Když už je kamera u něj, vrátí se tam, odkud přiblížení začalo.
const R=new T.Raycaster(),stred=V(),NEJ=8
// co je pod prstem: letadlo, vůz, stavba, nebo holá zem
export function podPrstem({S,C,planes,vozy},x,y){R.setFromCamera(new T.Vector2(x,y),C);R.far=6000;const r=R.ray;let d=1e9,k=null,b=null
 const l=[...planes.values()].filter(p=>p?.visible),h=R.intersectObjects(l,true).find(h=>h.object.isMesh&&h.object.visible);if(h){d=h.distance;b=h.point.clone();k=h.object.userData.key}
 for(const v of vozy()){const n=v.delka,t=stred.set(v.x,v.y+1.1,v.z).sub(r.origin).dot(r.direction);if(t<0||t>d)continue;if(r.at(t,stred).distanceTo(V(v.x,v.y+1.1,v.z))<Math.max(1.5,n*.36)){d=t;b=V(v.x,v.y+1.1,v.z);k=null}}
 if(!podPrstem.l){const u=new Set(planes.values());podPrstem.l=[];(function jdi(o){if(u.has(o))return;if(o.isMesh&&!o.isInstancedMesh&&!o.isBatchedMesh&&(o.castShadow||o.receiveShadow))podPrstem.l.push(o);o.children.forEach(jdi)})(S)}
 R.far=d;const s=R.intersectObjects(podPrstem.l,false)[0];if(s&&s.distance<d){d=s.distance;b=s.point.clone();k=null}
 {const t=naZem(r.origin,r.direction);if(t!=null&&t<d){d=t;b=r.at(t,V());k=null}}
 return b&&{b,k,d}}
// kam doletět: na 38 % vzdálenosti, nejblíž 8 m; záběr zůstává ve stejném směru, takže cestou nic nestojí
export function priblizeni(c,{b,d}){const n=Math.max(NEJ,d*.38),p=c.clone().sub(b).multiplyScalar(n/d).add(b);p.y=Math.max(p.y,teren(p.x,p.z)+1.6);return{p,q:b.clone().setY(Math.max(b.y,teren(b.x,b.z)+.4))}}
export const uz=d=>d<NEJ*1.5
