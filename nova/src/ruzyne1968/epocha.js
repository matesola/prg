// Květen 1968: vstup do epochy. Samostatný balík public/nova/r68.js (sestavuje nova/tools/sestav68.mjs), stahuje se až po volbě roku.
// three.js se nepřibaluje podruhé: bere se z dnešní stránky přes globalThis.__T (tri.cjs). Sdílené věci z dneška (materiál země, načítání obrázků)
// přicházejí v D, celé dnešní moduly v D.dnes = {kit, stroj, chovani, planes, lide} (místo importu '../kit.js' se píše const {V,clamp}=D.dnes.kit). Moduly epochy proto NESMĚJÍ importovat soubory z nova/src mimo tuhle složku, jinak by se jejich stav zdvojil.
//   start(D) → {group, misto, pohledy, fov, krok(dt,t), pred(C,h), pryc()}
// KULISY staví místo. ŽIVOT (Zivot68), LETADLA a ROZHRANÍ se připojují tady, na označených místech.
import {postav} from './kulisy68.js'
import * as misto from './misto.js'
import {ovladani68} from './ovladani68.js'
import {pocasi68} from './pocasi68.js'
import {Letadla68} from './letadla.js'
import {zivot68} from './zivot.js'
import {vstupy} from './vstupy.js'
export {misto}
export async function start(D){
 const kulisy=postav(D);D.S.add(kulisy.group)
 const letadla=new Letadla68(D,kulisy.group)
 let pryc=false;const E={group:kulisy.group,letadla,zivot:null,misto,pohledy:misto.POHLEDY,fov:misto.POHLEDY.f1.fov,vychozi:misto.VYCHOZI,
  // počasí prvního vstupu: 2. 5. 1968 odpoledne, ČHMÚ hlásí ve 14 h 12 °C a vítr 250° 6 m/s, 5,5 h slunce za den. Oblačnost je režijní volba.
  /* teplota a vítr z měření ČHMÚ pro výchozí okamžik (ROZHRANÍ, pocasi68.js), oblaka a dohlednost jsou režijní volba KULIS */
  pocasi:pocasi68(misto.VYCHOZI.utc,{cover:2,vis:25000})||{cover:2,vis:25000,temp:12,wind:6,smer:250,n:'polojasno'},
  // ŽIVOT: obsluha, kufry, cestující a návštěvníci (zivot.js) podle letadel, která zrovna stojí; dotáhne se až po prvním záběru
  // LETADLA: nepřetržitý provoz bez řádu (provoz68.js); E.cas řídí jen světlo, pohled F1 srovná dvojici z fotografie
  krok(dt,t){const z=letadla.krok(dt,E.cas);E.ovl?.krok();if(!E.zivot)return z;E.zivot.krok(dt);return true},
  pred(C,h){E.zivot?.pred(C,h)},
  pryc(){pryc=true;E.ovl?.pryc();E.zivot?.pryc();letadla.pryc();kulisy.pryc()}}
 // ovládání na hlavní stránce (lišta, panely, klepnutí na letadlo); bez D.ui (zkoušky) se nestaví
 if(D.ui)E.ovl=ovladani68(D,E)
 zivot68(D,kulisy.group,letadla,misto).then(z=>{if(pryc)z.pryc();else{E.zivot=z;vstupy(E,D)}},e=>console.warn('život 1968',e))
 return E
}
