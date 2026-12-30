# Nová Ruzyně: prst C (`/nova/`)

Samostatná stránka vedle dnešní aplikace a `/hero/`. Zdroj je v `nova/src`, balík `public/nova/nova.js` se sestavuje příkazem `npm run nova` a commituje se. Vercel nic nestaví.

## Osy
x = u po délce prstu od severozápadního čela k Terminálu 2, z = w kolmo, y nahoru, metry. Počátek (158, −683) v metrech mapy, osa pootočená o 34,8°. Stání 17 až 20 mají záporné w.

## Co je naměřené
- výšky střech (prst C, spojovací hala, Terminál 2, věž, prst B): DMP a DMR ČÚZK
- půdorys, pevné krčky mostů, stožáry, povrchy: Ortofoto ČR (ČÚZK)
- osy stání 17 až 20, červené linie a šrafy: plán nového uspořádání (Letiště Praha), stání 18 ověřené proti nahrávce provozu z 30. 11. 2026 (HB-JCJ)
- fasáda, střecha, přízemí, stožáry: fotografie zdopravy.cz (články 266914, 264252, 272388) a Hochtief
- ostatní budovy, lesy, dráhy: OpenStreetMap

## Co je naše
- vzhled čtyř nových mostů a betonových schodišť: fotku hotových jsme nenašli, tvar je podle mostů před přestavbou
- vnitřek čekáren, technika a její rozestavění, kaluže, rozsvícená okna
- podvozky letadel: modely FlightGear/FR24 jsou bez nich, rozvory jsou přibližné podle typu
- terén je rovný, ve skutečnosti stoupá zhruba o metr k Terminálu 2
- strana C2 (stání 22 až 24) nese staré značení, staveniště od října 2026 nemodelujeme
- imatrikulace na trupu patří textuře

## Provoz
- `Živě`: jen letadla z `/api/traffic`, zpoždění 15 s, jádro převzaté z `public/app.js`. Most přijíždí po 25 s stání, to je odhad.
- `Ukázka`: smyčka 7 minut v `nova/src/demo.js`, na stránce vždy označená. Otevře se sama, když u prstu C nikdo nevysílá.

## Světlo
Laboratoř `nova/src/film.js` je z MOVIERAMA, slunce se počítá pro daný čas, počasí je METAR LKPR. Odraz mokré plochy se kreslí jen za deště a mlhy.

## Nástroje
`nova/tools`: `fetch.py` stáhne podklady ČÚZK do `ref/` (není v repu), `ground.py` maluje zem, `around.py` připraví okolí.
Adresa bere pro zkoušky `?mod=zivo|ukazka&svetlo=ted|rano|vecer|noc&alt=&az=&cover=0..4&vis=&dest&snih&kam=x,y,z,cx,cy,cz&stuj`.
