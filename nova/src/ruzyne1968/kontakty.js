// Místa na letadle, kterých se dotýká pozemní obsluha: a doprava od osy, b od přídě k ocasu, prah nad zemí, metry.
// Změřila je LETADLA na svých modelech (data/letadla68.json, pole kontakt). Co je v listu odhad, je odhad i tady.
import LISTY from './data/letadla68.json'
const K={};for(const k in LISTY)if(LISTY[k].kontakt)K[LISTY[k].kontakt.typ]=LISTY[k].kontakt
export const kontakt=typ=>K[typ]||null
export function nastavKontakt(typ,o){K[typ]=o}
