# Nová Ruzyně: prst C a Terminál 2 (`/nova/`)

Samostatná stránka vedle dnešní aplikace a `/hero/`. Zdroj je v `nova/src`, balík `public/nova/nova.js` se sestavuje příkazem `npm run nova` a commituje se. Vercel nic nestaví.

## Osy
x = u po délce prstu od severozápadního čela k Terminálu 2, z = w kolmo, y nahoru, metry. Počátek (158, −683) v metrech mapy, osa pootočená o 34,8°. Stání 17 až 20 mají záporné w.

## Co je naměřené
- výšky střech (prst C, spojovací hala, Terminál 2, věž, prst B): DMP a DMR ČÚZK
- půdorys, pevné krčky mostů, stožáry, povrchy: Ortofoto ČR (ČÚZK)
- osy stání 17 až 20, červené linie a šrafy: plán nového uspořádání (Letiště Praha), stání 18 ověřené proti nahrávce provozu z 30. 11. 2026 (HB-JCJ)
- fasáda, střecha, přízemí, stožáry: fotografie zdopravy.cz (články 266914, 264252, 272388) a Hochtief
- ostatní budovy, lesy, dráhy: OpenStreetMap
- značení ploch a pojezdových drah (u −520 až 560, w −700 až 330): osy, barevné trasy J, hranice stání, obslužné silnice, směrová pole, čísla stání a vyčkávací místa vytažené z ortofota 12,5 cm jako křivky (`cary.json`) a nápisy (`napisy.webp`), kreslí je `src/marks.js`. Poloha je kontrolovaná překrytím přes snímek, číselně změřená není
- server ČÚZK vrací výřezy o 0,7 % širší, než se žádá (dorovnává body v Mercatoru). `tools/frame.py` to od 30. 12. 2026 opravuje; Terminál 2 a prst C vznikly před opravou, jejich poloha je proto s chybou do jednoho metru
- vysoké stožáry: paty odečtené z ortofota podle stínů (čtyři u nových stání prstu C podle fotek po přestavbě). `python3 nova/tools/check.py` hlídá, že žádný nestojí v cestě letadlům: vzdálenost od os pojezdových drah a od konců křídel ve skutečné nahrávce provozu
- Terminál 2: profil střechy odbavovací haly, prst D, spojovací hala, estakáda a věž z DMP ČÚZK. Celý komplex je proti ose prstu C pootočený asi o 0,4°, model to zanedbává (na délce haly zhruba metr)
- stání 26 až 31: osy a značení z ortofota, osy 26, 28, 29 a 30 ověřené do metru proti nahrávce provozu z 30. 11. 2026 (DLH3LX, NOZ52Z, BTI8MT, A319 bez volačky)
- příjezd a parkoviště: rozvržení pruhů, ostrůvků, stromů a řad podle ortofota, plocha je přemalovaná načisto (ortofoto má zapečené stíny a auta)
- fasády Terminálu 2 a věže: fotografie z Wikimedia Commons, jen jako předloha, na stránce ani v repu nejsou

## Co je naše
- vzhled čtyř nových mostů a betonových schodišť: fotku hotových jsme nenašli, tvar je podle mostů před přestavbou
- vnitřek čekáren, technika a její rozestavění, kaluže, rozsvícená okna
- podvozky letadel: modely FlightGear/FR24 jsou bez nich, rozvory jsou přibližné podle typu
- terén je rovný, ve skutečnosti stoupá zhruba o metr k Terminálu 2
- strana C2 (stání 22 až 24) nese staré značení, staveniště od října 2026 nemodelujeme
- imatrikulace na trupu patří textuře
- Terminál 2: vnitřek haly a prstu D, rozsvícená okna věže, technika na stáních 26 až 31
- zaparkovaná auta (tvar bez značky, barvy a obsazenost míst), výška a tvar stromů; počet a poloha stromů vychází z ortofota
- výška stožárů (25 m, dva nižší) je odhad podle délky stínu; stožáry západně od u = −125 a na sever od prstu B chybí
- ukazatele stání 17 až 20 u trasy J jsou posunuté k novým osám podle vzoru ostatních, snímek je starší než přestavba; stav uzavřených úseků (žluté kříže, zábrany) odpovídá datu snímku
- mimo namalovanou plochu (u 304 až 541, w −200 až −60) je na příjezdu dál jen rozmazané ortofoto

## Provoz
- `Živě`: jen letadla z `/api/traffic`, zpoždění 15 s, jádro převzaté z `public/app.js`. Most přijíždí po 25 s stání, to je odhad.
- `Ukázka`: smyčka 7 minut v `nova/src/demo.js`, na stránce vždy označená. Otevře se sama, když u prstu C nikdo nevysílá.

## Světlo
Laboratoř `nova/src/film.js` je z MOVIERAMA, slunce se počítá pro daný čas, počasí je METAR LKPR. Odraz mokré plochy se kreslí jen za deště a mlhy.

## Nástroje
`nova/tools`: `fetch.py` stáhne podklady ČÚZK do `ref/` (není v repu), `ground.py` maluje zem u prstu C, `fetch_op.py`, `lines.py`, `trace.py` a `ground3.py` vytahují značení (ručně přečtené nápisy jsou v `napisy.json`), `ground2.py` u Terminálu 2 (stání, estakáda, příjezd, `parkoviste.json`), `around.py` připraví okolí.
Adresa bere pro zkoušky `?mod=zivo|ukazka&svetlo=ted|rano|vecer|noc&alt=&az=&cover=0..4&vis=&dest&snih&kam=x,y,z,cx,cy,cz&stuj`.
