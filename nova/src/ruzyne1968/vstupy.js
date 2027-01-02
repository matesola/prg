// Vstupy do května 1968: vybraný okamžik s datem a hodinou nad smyčkou provozu. Provoz dál běží dokola, vstup jen nastaví světlo, místo diváka a chvíli ve smyčce.
//   E.vstupy = [{id,nazev,pod,text,pramen,url}]   E.vstup('il62')   adresa ?rok=1968&vstup=il62
// DOLOŽENÉ (H1): den, hodina přistání, typ a označení letadla. REŽIE: dráha, směr, stání, kdo stojí kolem a odkud se díváme.
// Kamera se po nastavení sama nehýbe, divák se rozhlíží, jak chce.
import UDALOST from './data/udalost.json'
import * as Pr from './provoz68.js'
import {typ,DELKA} from './plocha.js'
const PREDEM=26 // kolik vteřin před dosednutím se začíná
const u=UDALOST[0],[y,m,d]=u.day.split('-').map(Number),[h,mi]=u.prg_time.split(':').map(Number),dotyk=Date.UTC(y,m-1,d,h-1,mi)/* SEČ */
export const VSTUPY=[{id:'il62',nazev:`${d}. května ${y}, ${h}.${mi}`,pod:'Přílet Iljušinu',text:`První pronajatý ${u.equipment} pro ČSA, ${u.registration}. Den, hodina přistání a označení jsou z písemného záznamu, ten ale neuvádí časové pásmo. Dráha, stání a okolní letadla jsou režie.`,pramen:u.ref,url:u.url}]
// první let smyčky, ve kterém přilétá tohle letadlo
export const let_=(reg=u.registration)=>{for(let j=0;j<400;j++)if(Pr.kdo(j).endsWith(reg))return j;return-1}
export function vstupy(E,D){const j=let_(),b=E.misto.bod,oko=b(-47.5,24.4),cil=Pr.draha(232)
 E.pohledy.il62={p:[oko[0],1.68,oko[1]],t:[cil[0],9,cil[1]],fov:42,utc:dotyk-PREDEM*1000,pocasi:E.pocasi}
 E.vstupy=VSTUPY;E.vstup=id=>{if(id!=='il62'||j<0)return false;D.ui?.close();E.pohled('il62');E.letadla.t=Pr.let68(j,DELKA[typ(Pr.kdo(j))]).dos-PREDEM;return true}
 const q=new URLSearchParams(location.search).get('vstup');if(q&&!vstupy.byl){vstupy.byl=1;E.vstup(q)}}
