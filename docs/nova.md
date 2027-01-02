# Malá Ruzyně: Terminál 1, Terminál 2 a prsty A až D

Od 31. 12. 2026 běží na hlavní adrese. Stránka je `public/index.html`, podklady a skript zůstaly v `public/nova/`. Adresa `/nova/` ukazuje totéž (`vercel.json`), kvůli ikonám uloženým na ploše telefonu. Starší verze je na `/stara/`, v hledání se neukazuje.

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
- dráhy 06/24 a 12/30: polohy prahových, dotykových, zaměřovacích a osových pruhů odečtené z ortofota a složené jako čisté obdélníky (`tools/runway_marks.py`), protože fotka je má rozrušené gumou z pneumatik. Žluté čáry pojezdovek jsou vytažené z ortofota a každá prověřená barvou, šířkou a povrchem po stranách. Dvanáct vyčkávacích míst s RWY AHEAD a značky D a F přečtené ručně
- světla drah: rozestupy, barvy a délky podle AIP ČR, LKPR AD 2.14 (podzim 2026). Směrová světla svítí jen do svého směru, sestupová soustava PAPI mění bílou a červenou podle skutečného úhlu pohledu (3°)
- kontrola provozem: NOZ52Z a CYF462 z nahrávky 30. 11. 2026 jedou na dráze 24 do pěti metrů od modelové osy, NOZ52Z odbočuje na modelovou D; všech 16 pohybů v nahrávce používá 06/24
- server ČÚZK vrací výřezy o 0,7 % širší, než se žádá (dorovnává body v Mercatoru). `tools/frame.py` to od 30. 12. 2026 opravuje; Terminál 2 a prst C vznikly před opravou, jejich poloha je proto s chybou do jednoho metru
- vysoké stožáry: paty odečtené z ortofota podle stínů (čtyři u nových stání prstu C podle fotek po přestavbě). `python3 nova/tools/check.py` hlídá, že žádný nestojí v cestě letadlům: vzdálenost od os pojezdových drah a od konců křídel ve skutečné nahrávce provozu
- Terminál 2: profil střechy odbavovací haly, prst D, spojovací hala, estakáda a věž z DMP ČÚZK. Celý komplex je proti ose prstu C pootočený asi o 0,4°, model to zanedbává (na délce haly zhruba metr)
- stání 26 až 31: osy a značení z ortofota, osy 26, 28, 29 a 30 ověřené do metru proti nahrávce provozu z 30. 11. 2026 (DLH3LX, NOZ52Z, BTI8MT, A319 bez volačky)
- příjezd a parkoviště: rozvržení pruhů, ostrůvků, stromů a řad podle ortofota, plocha je přemalovaná načisto (ortofoto má zapečené stíny a auta)
- fasády Terminálu 2 a věže: fotografie z Wikimedia Commons, jen jako předloha, na stránce ani v repu nejsou

- prst A, prst B, odletová hala, stará hala a budova Panorama: půdorysy z ortofota, výšky z DMP. Výška stěn nad střechami prstů (asi 4,5 m) vychází z délky stínů a sedí s DMP na konci prstu B. Od 31. 12. 2026 jsou výšky střech skutečné nad letištní plochou, viz Terén na straně města
- stání 9 až 16 u prstu B a 3 až 7 a 1B u prstu A: osy, rotundy a odstavené mosty z ortofota. Zaparkované letadlo na nich v nahrávce z 30. 11. 2026 nebylo, osy tedy provozem ověřené nejsou
- nápis PRAHA na východní římse: poloha dopočítaná z fotografie z roku 2008 přes zaměření kamery. Budova Panorama: fotografie zhotovitelů po rekonstrukci (předání konec října 2025)

- příjezd před Terminálem 1 (u 300 až 470, w −470 až −200): silnice, zastávky, přechody, stání, zeleň a stromy podle ortofota, nájezd na estakádu z DMP (klesá od w −409 k w −511), čtyřramenné lampy a lampy na okraji estakády podle pat na snímku. Kreslí `ground4.py`
- hotel a parkovací dům C mají vlastní modely (`hotel.js`, `parkdum.js`), viz Kulisy před Terminálem 1 níž

## Co je naše
- příjezd před Terminálem 1: jižní polovina autobusového nástupiště je na snímku staveniště s jeřábem, dokreslená je podle hotové severní. Naše je i obsazenost a barvy aut, výška lávek k hotelu a garážím nad terénem, stříška hotelu a krytý přechod u haly (na snímku je jen jejich střecha), část šipek a vozovka estakády (vzor po 60 m). Fasády hotelu a garáží jsou obecné, autobusy chybí
- mosty prstů A a B mají tvar mostů od prstu C, vzhled krčků, vnitřky a světla uvnitř obou prstů, haly i Panoramy jsou odhad. Místo nápisů TERMINAL 1 a VÁCLAV HAVEL AIRPORT PRAGUE pod římsou je přibližné, stejně tak lampy před halou
- ortofoto u Terminálu 1 je starší než snímek drah (Panorama je na něm v lešení). Letadla, mosty a jejich stíny jsme ze země u prstů A a B smazali a obslužné silnice přemalovali
- povrch úseků B, C, J a L a tráva kolem: ortofoto je z jara 2026, z výluky 06/24, a je na něm staveniště. Dostavěné jsou podle os OpenStreetMap s šířkou 23 až 24 m a krajnicí, skutečný tvar napojení může být jiný. Kříže zavřené dráhy, zábrany a techniku jsme vymazali
- tvar přibližovacích soustav (příručka uvádí jen typ a délku, rozestupy jsou z předpisu L14), poloha PAPI je od 1. 1. 2027 odečtená z ortofota a OpenStreetMap (oddíl Okolí drah). Záblesková světla nesvítí
- přistání a vzlety na dráze 24 v ukázce
- vzhled čtyř nových mostů a betonových schodišť: fotku hotových jsme nenašli, tvar je podle mostů před přestavbou
- vnitřek čekáren, technika a její rozestavění, kaluže, rozsvícená okna
- podvozky letadel: modely FlightGear/FR24 jsou bez nich, rozvory jsou přibližné podle typu
- letištní plocha a dráhy jsou rovné (y = 0), krajina za nimi má od 1. 1. 2027 skutečný tvar vztažený k nejbližší zpevněné ploše (oddíl Okolí drah). Ve skutečnosti plocha od Terminálu 1 k prstu D stoupá o 2 až 4 m, strana města má terén podle výškového modelu
- strana C2 (stání 22 až 24) nese staré značení, staveniště od října 2026 nemodelujeme
- imatrikulace na trupu patří textuře
- Terminál 2: vnitřek haly a prstu D, rozsvícená okna věže
- zaparkovaná auta (tvar bez značky, barvy a obsazenost míst), výška a tvar stromů; počet a poloha stromů vychází z ortofota
- výška stožárů (25 m, dva nižší) je odhad podle délky stínu; stožáry západně od u = −125 chybí
- ukazatele stání 17 až 20 u trasy J jsou posunuté k novým osám podle vzoru ostatních, snímek je starší než přestavba; stav uzavřených úseků (žluté kříže, zábrany) odpovídá datu snímku
- mimo namalovanou plochu (u 304 až 541, w −200 až −60) je na příjezdu dál jen rozmazané ortofoto

## Provoz
- `Živě`: jen letadla z `/api/traffic`, zpoždění 30 s, pohyb počítá `nova/src/pilot.js` (viz letadla.md). Most přijíždí po 25 s stání, to je odhad.
- `Ukázka`: smyčka 21 minut (tři kola po 7 minutách) v `nova/src/demo.js`, na stránce vždy označená. Otevře se sama, když u prstu C nikdo nevysílá.
- Letadla v ukázce nejezdí po trávě (oprava 1. 1. 2027, udělalo ROZHRANÍ na Máťův pokyn): pojíždění v `demo.js` jde po osách pojezdových drah z `geo.json` (J BLUE, spojka, prostřední pruh J, G), oblouk z G na A také. Odmrazovací vozy v `odmraz.js` čekají 25 m po stranách pruhu J, oba na betonu. Dřív trasa mizela a začínala v trávě mezi J a dráhou 06/24. Po každé změně tras nebo časů pusťte `node nova/tools/po-betonu.mjs`. Hlídá beton, mizení na zemi, skoky, rozestupy a obsazení dráhy, normálně i v mrazu.
- Co v ukázce pojíždí ke dráze, to z ní odstartuje, a co přistane, dojede na stání (1. 1. 2027, vlákno LETADLA). Jízdní řád je popsaný v `docs/letadla.md`, oddíl Ukázka.

## Tvář a ovládání
Předloha je letištní značení: žlutá cedule ukazuje směr, černá se žlutým rámem místo, kde právě jsi, červená dráhu. Písmo Overpass (SIL OFL 1.1, `public/nova/overpass-*.woff2`). `src/ui.js` kreslí cedule ve scéně, dok, panel a kartu letu, `src/mista.js` nese texty. Pravidla rozložení, cedulí a výsledky auditu jsou v `docs/design.md`. Po osmi vteřinách klidu se ovládání schová, v Ukázce zůstane jen nápis, že nejde o živý provoz.

Trasa letu je z `/api/route`. U letadla na zemi a pod 3 000 m se ukáže jen tehdy, když jeden její konec je Praha, jinak karta přizná, že ji neznáme.

Zdroje textů u míst (ověřeno 30. 12. 2026): historie a prst B prg.aero/en/history-vaclav-havel-airport-prague; Terminál 2 prg.aero (tisková zpráva k 20 letům) a blesk.cz/clanek/831253; stará hala denik.cz/ekonomika/ruzyne_letiste_vyroci20070403.html a heslo Letiště Václava Havla Praha na české Wikipedii; věž sipral.cz (plášť 1997 až 1998) a ct24.ceskatelevize.cz (nová věž 80 m); dráhy prg.aero/node/76884, výluka VFR příručka SUP 1/26; výměna mostů tn.nova.cz/zpravodajstvi/clanek/635243; Casino Royale novinky.cz/clanek/kultura-jmenuji-se-bond-james-bond-40139741, honička na ploše Dunsfold podle Filmsquare. Umístění cedule 007 je naše.

Dvojí klepnutí (`src/blizko.js`) přiletí k místu pod prstem na 38 % vzdálenosti, nejblíž na 8 m. U místa samého další dvojí klepnutí vrátí pohled, ze kterého přiblížení začalo. Jedoucí letadlo se rovnou začne sledovat, v Tower Mode převezme kameru ruka. Jedno klepnutí proto čeká 250 ms.

## Tower Mode
`src/rezie.js`. Režie čte jen polohy ve scéně, takže platí pro živý provoz i pro Ukázku. Zapíná se v doku nebo adresou `/?tower` (tablet na poličce). Displej drží rozsvícený přes Screen Wake Lock, když to telefon odmítne, řekne to.

- Přistání: 36 vteřin před dosednutím se střihne na spottera 92 m od osy dráhy s dlouhým sklem, na sluneční straně dráhy. Po dojezdu doprovod v osmi úhlech a pohled z kabiny věže (44 m), nakonec stání.
- Přednost má přistání a rozjezd, pak letadlo, které už režie sleduje, pak ostatní pojíždění. Když je klid, projíždí místa a občas ukáže stojící letadlo.
- Jestli něco nestojí ve výhledu, se pozná z výškové mapy, která se jednou vykreslí shora.
- Tažení předá kameru člověku na 15 vteřin, klepnutí jen ukáže tlačítka.
- Rozjezd od dojezdu rozliší hlášená rychlost z vysílače, ne rychlost dopočtená z polohy.

Výška letiště 1 234 ft a prahů (06 1 202,1; 24 1 157,5; 12 1 160,1; 30 1 231,9 ft): AIP ČR, LKPR AD 2.2 a 2.12 (ověřeno 30. 12. 2026). Model je rovný a tlakový výškoměr u země chybuje, proto se živé letadlo na finále drží u roviny 3° a po odlepení se výška počítá od země (`src/pilot.js`, popis v letadla.md).

Přistávací a pojezdová světla svítí podle zvyklosti (pod 3 000 m a na dráze, při pojíždění jen přední), vysílač jejich stav nehlásí.

## Letadla
Rodiny A320 (A319, A320, A321, ceo i neo) a 737 (700, 800, 900, MAX) mají kosti: podvozek s dvířky a vzpěrami, klapky, sloty, brzdicí štíty, obraceče, kormidla, větráky, kola, tlumiče, řízení přídě. Osy závěsů jsou z animačních souborů předloh, ne od oka. `src/stroj.js` kosti a materiály, `src/letadlo.js` typ, motor, nátěr a imatrikulace, `src/chovani.js` co letadlo zrovna dělá. Tři volání na letadlo; podrobný model (40 až 90 tisíc trojúhelníků) se stáhne, až když je letadlo na obrazovce velké, jinak stačí 7 až 9 tisíc.

- **Co ví vysílač a co je naše:** vysílač posílá polohu, rychlost, výšku, stoupání a imatrikulaci. Podvozek, klapky, štíty, obraceče ani otáčky nehlásí, řídí je `chovani.js` podle běžných postupů (podvozek dolů pod 620 m, nahoru 2,6 s po odlepení, celý chod 9 s).
- Imatrikulace na zádi je skutečná, v Ukázce tam není žádná.
- Motor (CFM, LEAP, V2500, PW1100G) a konec křídla se volí podle typu a dopravce, ne podle konkrétního stroje.
- A319, A321, 737-700 a 737-900 vznikají posunem úseků trupu, texturu na jejich délku přeskládá plátno v `letadlo.js`. A321 proto nemá vlastní dveře 2 a 3.
- **A220** (100 i 300) má od 31. 12. 2026 stejné kosti jako A320: `a220.py` a `a220.sh`, předloha GodBoyBr/CSeries. Sloty předloha nemá. Model 300 je o půl metru kratší než skutečných 38,71 m. Vlastní nátěr má Swiss a airBaltic, ostatní čistý trup, kýl ze svého A320 nebo 737 a jméno. Barva krytů motorů a rámečky východů jednotlivých strojů ověřené nejsou.
- Ostatní typy zůstávají z FR24: podvozek je zjednodušený, ale zatahuje se, E-Jety, 787 a A330 mají běžící větráky. Okénka mají buď vymodelovaná (`OKNA` v `planes.js`), nebo dokreslená, nikdy obojí. Kýl si berou ze skutečného nátěru téže linky na A320 nebo 737 (`kyl`).
- Výroba: `vyroba.py <a320|b738> <motor>`, `glb.mjs`, `pec.py <a320|b738>`, `ven.py` v `nova/tools/letadla` (předlohy naklonovat do `/tmp/fg/a320` a `/tmp/fg/yv`).

## Pozemní technika
Kreslí ji `src/technika.js` jedním voláním (BatchedMesh): tělo, kola a pohyblivé díly každého vozu na vlastních osách. `src/cesty.js` jsou trasy se zaoblenými rohy a jízda po dvou nápravách (zadek nadjíždí, vozíky jdou za ojí), `src/obsluha.js` program u letadla, `src/provoz.js` cesty po ploše, veřejné silnice, vytlačování, parkoviště a odstavené vozy.

- **Podle fotek z Ruzyně:** Cobus 3000, tahač Douglas TBL 180 číslo 1208 (příď letadla drží v kolébce, kabina je od letadla), klecové vozíky, trolejbus Škoda-Solaris 24 m linky 59, žlutooranžové dodávky, červený Panther, bílé tahače a pásy. Zdroje: Wikimedia Commons (Exkurze Ruzyně, OK-LEF a OK-XGD při vytlačování), prg.aero, czechairlineshandling.com, auto.cz, novinky.cz, smlouvy.gov.cz.
- **Modely:** catering, velký odmrazovač, sypač s pluhem, tahač F160, pás, vozíkový tahač, plošinka s kontejnerem, agregát, Panther, schody a nakladač jsou převedené z FlightGearu (GPL v2), zbytek je vlastní (`nova/tools/technika/vozy.mjs`).
- **Víme, že nesedí:** SCHOPF je F160, letiště má podle smlouvy i menší F70. Délka TBL 180 (7,6 m) je odhad z fotky. Nátěry cateringu a cisteren, Transporter T5 a menší odmrazovač: co je doložené a co odhad, je v `zivot.md`.
- **Naše režie, i naživo:** vozy polohu nevysílají. Kdo kdy přijede, kudy jede a kde stojí, je podle běžných postupů, celé odbavení je zhuštěné do sedmi minut a u stojícího letadla se opakuje. Jízdní řád linky 59 ani jízdy autobusů nejsou skutečné. Podle letadla se naživo řídí jen to, že stojí (technika přijede), couvá (tlačí ho tahač) nebo odjelo (technika zmizí).
- **Rytmus:** `rytmus.js` určuje z pražského času a hlášení počasí, kolik toho jezdí; `odmraz.js` odmrazování, `sprej.js` mlhu z trysek a sníh od radlice (jedno volání, jen když něco stříká). Podrobnosti v `zivot.md`.
- Zadní nákladový prostor se otevře výřezem sejmutým z trupu (`luk` v `obsluha.js`), předloha ho otevřít neumí.
- Aby se vozy nepotkaly: `faze.py` a `sloty.py` najdou posuny programů a odjezdy průjezdných vozů, `srazky.py 0 840 .15` projede dvě smyčky a hlásí vůz ve voze nebo v letadle, `sloupy.py` vůz ve sloupu nebo ve zdi (vrata hlásí taky, ta jsou v pořádku). Naživo stojí letadla jinak než v Ukázce, tam průjezdný vůz před překážkou zastaví.
- Výroba: `predlohy.py`, `napisy.py`, `sestav.mjs` v `nova/tools/technika` (předloha `FGMEMBERS-TERRAGIT/terragit` do `/tmp/gse/tg`).

## Deník pozorování
`src/denik.js`, klíč `spot1` v localStorage, stejný tvar jako stará verze. Zapsat jde jen živé letadlo, Ukázka ne. Totéž letadlo se znovu počítá až po šesti hodinách.

## iPhone a sdílení
`public/manifest.webmanifest`, v `public/nova/` ikony `ikona-*.png` a obrázek pro sdílení `og.jpg` (1200 × 630, záběr z modelu). Velikost obrazu se bere z plátna (`100lvh`), ne z okna, jinak na ploše iPhonu zůstane dole pruh. Kdyby přišla vlastní doména, adresa je v hlavičce `public/index.html`, v `robots.txt` a v `sitemap.xml`. Patička „Matesola, Břevnov, 2027“ je v panelu Více a na konci dialogu.

## Barva země
Ze snímku zůstává jas a kresba, zeleň dostává barvu podle roční doby (`ground` v `src/field.js`). Hnědá a suchá místa na letištní ploše se v létě zazelenají, takže odstín trávníku není otisk snímku.

Podklad země končí asi tři kilometry od letiště. Kopce na obloze se proto s výškou kamery sklánějí (`dip` v `src/main.js`), aby seděly na jeho hraně.

## Světlo
Laboratoř `nova/src/film.js` je z MOVIERAMA, slunce se počítá pro daný čas, počasí je METAR LKPR. Odraz mokré plochy se kreslí jen za deště a mlhy.

## Výkon
Vzdálené mosty mají materiály sloučené do barev vrcholů (`Kit.fuse`), stín celé skupiny se kreslí jedním voláním (`stin` v `Kit.build`).

## Nástroje
`nova/tools`: `fetch.py` stáhne podklady ČÚZK do `ref/` (není v repu), `ground.py` maluje zem u prstu C, `fetch_op.py`, `lines.py`, `trace.py` a `ground3.py` vytahují značení (ručně přečtené nápisy jsou v `napisy.json`), `ground2.py` u Terminálu 2 (stání, estakáda, příjezd, `parkoviste.json`), `ground4.py` příjezd před Terminálem 1 (`pred1.webp`, `predt1.json`, `strechy.webp`), `around.py` připraví okolí. Dráhy: `runway_fetch.py tiles` a `mosaic`, `runway_trace.py`, pak pořadí `ground3.py`, `ground.py`, `ground2.py yard`, `runway_marks.py` (čáry a doplnění `napisy.json`), znovu `ground3.py` a nakonec `runway_base.py` (podklad `drahy.webp` 0,35 m, `pojezd.webp` 0,5 m, rozvržení `pasy.json`; výjimky k úklidu jsou v `uklid.json`). Kreslí je `src/runway.js`.
Adresa bere pro zkoušky `?mod=zivo|ukazka&svetlo=ted|rano|vecer|noc&alt=&az=&cover=0..4&vis=&dest&snih&kam=x,y,z,cx,cy,cz&stuj`.

## Lidé

- `nova/src/lide.js`: vykreslení. Všichni jedním voláním (BatchedMesh), kosti počítá grafická karta z textury pohybů (řádek = snímek, sloupec = osoba a kost). Tři úrovně podrobnosti: 3600, 950 a 200 trojúhelníků. Věci do rukou (tyčky, sluchátka, kufry, batohy) jsou další instance téhož.
- `nova/src/personal.js`: režie. Každý člověk má rozvrh v čase obsluhy svého stání (`Role`), takže je s vozy ve stejném okamžiku. Navigátor, handler se špalky a kužely, vedoucí, dva bagážníci v řetězu, obsluha pásu, tankista, křídlaři a technik u vytlačování, řidiči, cestující v mostech, lidé před Terminálem 2 a na zastávce u Terminálu 1.
- Výroba (`nova/tools/lide`): `postavy.mjs` obleče postavy (vstup je klon humanforge), `arch.py` složí jednu síť a namaluje pracovní oděv podle tvaru těla, `pohyb.py` převede nahrávky CMU na naši kostru a přidá signály ICAO, `lod.mjs` zjednoduší a zapíše `public/m4/lide.bin` (gzip) a `lide.webp`. Nad hotovým souborem nakonec `klid.py` složí klidné postoje a opraví vlasy, oděv a boty.
- Figuríny řidičů z `technika.glb` jsou pryč, `ridic` ve voze je jen místo za volantem.
- Souprava s klecemi zastavuje o 4,4 m dál, aby první klec stála u paty pásu. Kvůli tomu mají jiný slot vlak A (246,8) a dodávka B (126,8).
- Naše rozhodnutí bez zdroje: kroje, počet lidí, kdo kde čeká. Navigátor je i u stání s mostem, kde ho ve skutečnosti často nahrazuje naváděcí panel.

## Holo karta letadla

- `nova/src/foto.js` vyfotí model letadla v jeho nátěru a v aktuálním světle z 21 úhlů (vrstva 1, jeden úhel za snímek, 640 × 430), v noci si přisvítí. `nova/src/karta.js` úhly střídá podle náklonu jako lentikulární obrázek. Fólie je maska z plánu drah (`geo.json`), barva karty je z tabulky aerolinek ztmavená kvůli čitelnosti.
- Náklon: prst, myš, na telefonu gyroskop. iPhone ho pustí jen po klepnutí na „Naklánět telefonem“.
- Odkaz: let ve vzduchu nebo v pohybu vede na `flightradar24.com/{volací znak}`, ten umí otevřít aplikace. Stojící letadlo a karta ve sbírce vedou na `flightradar24.com/data/aircraft/{imatrikulace}`. Tu stránku má jen web, aplikace ale na iPhonu přebírá všechny odkazy na doménu a hned je vrací do prohlížeče, proto se otevírá skriptem (`data-web` v `karta.js`). Ukázkové lety odkaz nemají.
- Deník se jmenuje Sbírka. Záznamy zůstávají pod klíčem `spot1`, obrázky karet jsou zvlášť pod `karty1` (posledních 80).

## Ovládání

- `dok.js`: dok je pojezdová dráha, letadélko dojede k otevřenému panelu a rozsvítí před sebou zelená světla.
- `tabule.js`: překlápěcí okénka (seznam letadel, hodiny v hlavičce, počet v úvodu). Protáčí se jen to, co se změnilo.
- `mapka.js`: mapa míst se živými letadly a výsečí kamery, sever nahoře.
- `slunce.js`: čas se volí tažením po skutečném oblouku slunce pro dnešek, 21. 6. nebo 21. 12. Mimo „Teď“ je vždy jasno.

## Karta dole a sbírka
- Karta jde stáhnout tahem dolů (nebo ťuknutím na úchyt): zastrčí se za dok, kouká jen hlavička s živou výškou a rychlostí a letadlo se sleduje dál. Ťuknutí nebo tah nahoru ji vrátí, další tah dolů ji zavře. Na telefonu se po Sledovat zastrčí sama.
- Sbírka (`nova/src/album.js`, `public/nova/sbirka.css`) jsou desky s kapsami: telefon jeden list 2 × 3, iPad a počítač rozevřené desky 3 × 3, naležato 2 × 1. List se obrací tažením, šipkami nebo klávesami.
- Celá karta (údaje, prostřední snímek a 11 úhlů) je v IndexedDB `ruzyne`, seznam zůstává v localStorage `spot1` kvůli staré verzi. Průhlednost je druhý JPEG pás, protože Safari neumí zapsat WebP. Jedna karta má zhruba 200 kB.
- Zápis bez snímků (starší verze) se dofotí z modelu mimo scénu (`dofot` v `main.js`), karta pak nese „foceno dodatečně“.
- Když je sbírka otevřená, scéna se nevykresluje.

## Foto mód
`nova/src/fotomod.js`, tlačítko Foto v doku nebo klávesa F. Hledáček dálkoměru: světelný rámeček ukazuje výřez, okolí zůstává vidět.

- Ohniska 21 až 200 mm jsou přepočtená na kinofilm přes úhlopříčku rámečku, formáty 3:2, 16:9, 1:1, 4:5, 2:3 a 9:16.
- Ostrost: Vše, Portrét, Model. Rozostření počítá `film.js` z hloubky scény a je zesílené, skutečný objektiv by na takovou dálku rozostřil sotva znatelně. Ostří samo na letadlo nejblíž středu rámečku, ťuknutí ostření zamkne.
- Zastavit čas zmrazí živý provoz i Ukázku. Živá letadla po puštění skočí tam, kde právě jsou.
- Snímek se vykreslí znovu ve vyšším rozlišení (5 Mpx na dotykovém zařízení, 8,3 Mpx jinde, při nedostatku paměti 60 %). Rámeček nese typ, imatrikulaci, let a datum; v Ukázce přizná, že let není skutečný. Nikam se neposílá, na telefonu se nabídne systémové sdílení.

## Kulisy stání 18 (31. 12. 2026)
Podle obrazového auditu, kroky K00 až K02.

- **Odraz za deště** (`wet.js`): dokud se kreslí odraz, všechny materiály čtou prázdnou náhradní texturu, jinak by četly tu, do které se právě kreslí (WebGL chyba 1282). Střechy už odraz země nepočítají (`high` v `ground`), čáry a nápisy se do odrazu nekreslí. Nad 140 m odraz slábne a od 230 m se nekreslí.
- **Nákladový prostor** (`luk` v `obsluha.js`): tvar otvoru se bere ze skutečného trupu, hloubku dopočítá shader, trup se neřeže. Kufrů uvnitř ubývá a přibývá podle toho, jestli se vykládá, nebo nakládá. Víko má barvu trupu v místě dveří. Práh se zvedne tam, kde se bok trupu ještě nestáčí pod břicho. Pás dojíždí o 0,5 až 0,9 m blíž (`VN`), jeho jízdní řád zůstal.
- **Lak v noci** (`STLAC` ve `stroj.js` a `kit.js`): nejsvětlejší místa pod reflektory se stlačí, ve dne se nic nemění.
- **Stíny reflektorů**: záporný `shadow.radius` je šířka polostínu v bodech mapy, mříže klecí se v něm slijí.
- **Prst C** (`pier.js`): modul oken 3,75 m se třemi řadami a spáry plechu podle fotografií HOCHTIEF CZ z roku 2005 (vnější pohled na konec prstu, čekárna u východu C8). Poměr stran tabule 3 : 1 vychází z obou, 3,75 m je polovina rozteče sloupů v modelu, ne změřená hodnota. Dřívější modul 1,5 m neodpovídal.
- **Vnitřek prstu C**: chodba s pojízdným pásem, modrý obklad, sedadla kolmo k oknu a vínové pulty jsou podle týchž fotografií, rozmístění bloků, úseků a sedadel je naše. Světlo řídí `mistnost` v `kit.js`: umělé podle úseků (`USEKY`), denní ubývá od oken. Za číslem 18 je zhasnuto.
- Podoba kabin nových mostů dál čeká na fotografii hotové stavby.

## Stíny za pohybu
- Stínová mapa se kreslí každý druhý snímek. Jakmile by se letadlo v jejím dosahu posunulo od svého stínu o víc než půl bodu na obrazovce (vůz do 70 m o víc než bod a půl), kreslí se každý (`utika` v `main.js`). Bez toho stín sledovaného letadla při přistání uskakoval o 1,2 m.
- Střed mapy se posouvá po celých bodech (`shine` ve `film.js`) a drží se letadla i ve vzduchu. Přepínání rozsahů má rezervu, aby na hranici nepřeskakovalo.

## Zvuk
`nova/src/zvuk.js`, tlačítko vpravo nahoře nebo klávesa M. Po otevření stránky je vždy vypnutý, soubory (1,2 MB) se stahují až po zapnutí.

- Letadla mají zvuk počítaný za běhu (`zvuk_letadel.js`, popis v letadla.md). Smyčky: motor u tří nejbližších vozů, které jely v posledních 14 s, pípání při couvání, pás u trupu, ruch plochy, skřivani od března do července ve dne bez deště.
- Hlášení z haly hraje do 170 m od terminálu zhruba jednou za minutu a půl.
- Zvuk ke kameře letí 340 m/s, s dálkou ztrácí výšky, letadla mají Dopplerův posun.
- Zastavený čas ve foto módu zvuk umlčí, otevřená sbírka ho ztlumí.
- Nahrávky a licence: `public/ac/LICENSE.md`, střih `nova/tools/zvuk/strih.py`. Vozy jsou nahrané jinde než v Praze.

## Terén na straně města (31. 12. 2026)

Příjezd před Terminálem 1 leží podle DMR 5G (© ČÚZK) 5,2 m nad letištní plochou, před Terminálem 2 zhruba 2,8 m. Schod je schovaný pod budovami, na sever od Terminálu 1 a na východ od prstu D je vidět jako travnatý svah.

- `nova/tools/teren.py` → `nova/src/teren_data.js`: mřížka po 4 m (u 276 až 980, w −960 až 340), je součástí skriptu, nic se nestahuje. Od výšky terénu se odečítá výška plochy, ke které místo přiléhá, nerovnosti do půl metru se srovnají a na okrajích se terén vytratí do roviny. Vyžaduje `nova/tools/ref` (mimo repo).
- `teren.js`: `teren(u,w)` vrací výšku nad plochou, mimo mřížku nulu. `naTeren` zvedne plochý plech a zahustí ho tam, kde se zem láme (odchylka do 5 cm), `naDily` ho rozdělí po 240 m, `naZem` hledá průsečík paprsku se zemí.
- Kdo se terénem řídí: všechny plechy země a značení, stromy, okolní domy (pata podle nejnižšího rohu), zaparkovaná auta, trasy (`cesty.js`, výška bodu na trase se přičítá k terénu), lidé před terminály, svítící body lamp, kamera a dvojí klepnutí. `Kit.zem` zvedne díly o číslo, nebo je ohne podle funkce (estakáda, lávky). Hotel a parkovací dům C stojí ve skupině posunuté o `MESTO`.
- Terminál 1 a spojka mají vodorovné střechy ve skutečných výškách: stará hala 15,9 m nad plochou, Panorama 30,2 m, odletová hala 20,5 m, spojka 15 až 16 m. Dřív měly spád, který nahrazoval chybějící schod v terénu. Odletová hala Terminálu 2 má nový profil střechy z DMP.
- Kloubový trolejbus jezdí po svahu, díly drží v kloubech.
- Odrazy za deště počítají zem v její výšce. Zrcadlo je pořád jedno, pro rovinu y = 0, takže vysoko nad zvednutou zemí je odraz posunutý; u paty sedí.

Zjednodušení: zahloubený dvůr před spojkou (u 308 až 345, w −205 až −85) je srovnaný s příjezdem, řídicí věž proto stojí na nízkém soklu. Louka mezi prstem D a dráhou 04/22 se k dráze plynule srovná s plochou. Dál než zhruba 600 m od Terminálu 1 je kraj rovný.

## Kulisy před Terminálem 1: hotel a parkovací dům C (31. 12. 2026)

Oba domy byly do té doby krabice s fasádou hangáru. V `okoli.json` zůstávají beze změny (index 53 a 22), `around.js` je přeskočí podle prvního bodu půdorysu (`K`, `ma()`), takže přegenerování dat starou fasádu nevrátí. Ostatní haly se nemění.

- `plochy.js`: čtyřúhelníky s vlastními souřadnicemi v metrech. Materiály `OKNA` (pokoj se závěsem, vysoká hala, výkladec s hloubkou, portál), `PANELY` (tyrkysové stínicí panely) a `LAMELY` (bílé v přízemí, tmavé pod solární střechou). Číslo kusu se v shaderu zaokrouhluje, jinak v oknech zrní.
- `hotel.js`: Courtyard / Europort. Půdorys OSM, střecha 27 m z DMP ČÚZK, členění z fotografií v galerii hotelu (skleněný modul 2,71 m = 24 polí, pokoje po 3,79 m, patro 3,14 m) a z panoramat Mapy.com (jižní a východní strana). Zadní strana je opravdu otevřená patrová garáž. Atrium má pilovou střechu, chodba za sklem je skutečný prostor se schodišti.
- `parkdum.js`: Parking C podle fotografií zhotovitele (HOCHTIEF, 2001) a panoramat. Horní parkovací plocha 16,8 m a věže 20,3 m z DMP, patra po 3,17 m, rampy jsou šroubovice o stejném stoupání.
- `nova/tools/garaz.py` → `garaz.webp`: rozložení solárních panelů z ortofota, překreslené načisto.
- `nova/tools/ground6.py` → `pred2.webp`, `predt2.json`: zem u 404 až 560, w −516 až −200 (Aviatická, stání, zeleň, auta, stromy). Ve snímku tu ležely stíny obou domů. Trasy `E` a `T` v `provoz.js` jsou posunuté do skutečných pruhů.

Odhad, ne měření: výška solární střechy 19,9 m (DMP je starší než ona), zaskladnění aut, šikmé rampy uvnitř garáže za hotelem, zařízení za výkladci, počet malých okének na jihu. Reklamy na jižní stěně nejsou, nápisy jsou obyčejným písmem.

Zátěž: domy vrhají stín zjednodušenou hmotou (`stinidlo`), zábradlí a táhla se kreslí do 300 m (`zblizka`), auta v patrech jen z viditelné strany a bez stínu. Stromy (`green.js`) jsou po políčkách 90 m a mají řidší korunu do dálky a do stínů; to je největší úspora v celé scéně.

## Kulisy za Aviatickou a přechody povrchů (31. 12. 2026, krok K04)

- **Zem** (`nova/tools/ground7.py` → `vychod.webp`, `vychod.json`): u 541 až 852, w −756 až −60, 20 cm na bod. Hrany zeleně a cest, lampy a přechody jsou z OpenStreetMap (ODbL), povrchy, stání, čáry a obsazenost stání podle ortofota (© ČÚZK), koruny stromů z rozdílu DMP a DMR. Okraje a louka jsou přímo ortofoto. Podklady stahují `fetch_vy.py` a `fetch_osm.py`.
- **Domy** (`nova/src/aviaticka.js`): Airport Business Centre, APC, PA Smart, garáže zaměstnanců, policie, rozvodna PRE, catering. Půdorysy OSM a ortofoto, výšky DMP minus DMR, průčelí podle panoramat Mapy.com. `around.js` je přeskočí podle čísel `DOMY`. Skla, pásy a rámy kreslí materiál `SKLA` v `plochy.js`.
- **Co na podkladech nebylo vidět a je odhad**: východní průčelí ABC je zrcadlem západního, východní stěna a podnož APC, severní strana PA Smart, východ a sever garáží zaměstnanců, zadní strana policie, celý plášť rozvodny a cateringu, rozsvícená okna, výška lamp (10 m u ulic, 7,5 m na parkovištích). Firemní cedule na ABC jsou jen barevné pruhy bez nápisů.
- **Lampy** (`lampy.js`): 90 kusů, paty z OSM, rameno k nejbližší vozovce. Jejich světlo na zemi je předpočítané do obrázku 2 m na bod (`rozsvit` ve `field.js`).
- **Nadjezd** (`nadjezd.js`, `ground9.py` → `nadjezd.webp`): dvě mostovky Aviatické přes ulici K Letišti. Do té doby auta sjížděla do zářezu, protože DMR mosty nemá. `povrch(u,w)` je terén, nebo mostovka nad ním, řídí se jím trasy a lampy. Mostovka leží zhruba o metr níž než ve skutečnosti (terén města je v modelu snížený). Tloušťka desky, sloupy, zábradlí a dlažba pod mostem jsou odhad. Severní konce tras `C`, `E` a `T` jedou po osách z OSM, předtím byly až 10 m vedle.
- **Spáry betonu** (`nova/tools/spary.py` → `spary.png`): skutečný rastr desek 5 × 5 m změřený z ortofota po polích 10 m, včetně pootočení o 0,3° a posunů mezi bloky. Kreslí ho shader `ground` (`spary`), takže je ostrý v každé vzdálenosti. Odstín desek a tmavší zálivka některých spár jsou náhodné v rozsahu, jaký má malovaný beton u prstu C. Kde na snímku spára vidět není, nekreslí se.
- **Vyfocené stíny**: `ground3.py` maže stíny stožárů ve skutečném směru (dřív mířil o pár stupňů vedle, zbytky byly vidět vedle živých stínů) a bere modrý nádech z vyjasněného stínu prstu A.
- **Prstenec** (`fetch_kolem.py` → `kolem.webp`, 0,75 m na bod, u −900 až 1300, w −1150 až 650) leží mezi podrobnou plochou a krajinou. `far.webp` je za to zmenšený na 2 m na bod, k telefonu jde stejně dat jako předtím.
- **Stromy**: vzdálené koruny (`around.js`) jsou z listových karet místo hladkých koulí. Listí nemá rub (`bezRubu`), jinak byly koruny flekaté.
- `ground7.py` zapisuje do `okoli.json` změřené výšky malých domů v téhle oblasti (jen `h`).

Zátěž: přímý pohled za Aviatickou stojí asi o 80 % víc než předtím, kdy tam byly krabice, pořád je ale levnější než pohled na celé letiště. Jinde +2 až +12 % (softwarové vykreslování, ne telefon). Textury v paměti +40 MB.

## Měření na telefonu (K07)

Adresa `/?mereni`, skript `public/nova/mereni.js` (nebalí se, načte se jen s tímhle parametrem). Trvá asi pět minut, nic nikam neposílá.

- **Plynulost**: šest scén po 20 s běžného chodu po zahřátí 25 s, na konci první scéna znovu kvůli zpomalení teplem. `95 % ms` je doba, do které se vejde 95 % snímků, `sekne` podíl snímků delších než 1,7násobek mediánu, `kval.` stupeň kvality, na který si `film.js` sám ubral (2 plná, 1 bez stínění v koutech, 0 i bez záře).
- **Cena**: snímky se kreslí bez čekání na displej v plné kvalitě, po každém se čeká na grafiku (`readPixels`). Stíny se v ceně překreslují pokaždé, v běžném chodu ob snímek.
- **Co stojí co**: jednotlivé věci se střídavě vypínají a zapínají, uvedený je medián rozdílu a rozptyl.
- **Co drží plynulost**: celé letiště na nejnižším stupni při běžném chodu, postupně bez stínů, bez stromů, vozů a lidí a nakonec prázdná scéna. Ukáže, kolik snímku spolkne samotný prohlížeč a závěrečné úpravy obrazu.
- `?mereni=.05` je zkrácená zkouška, `mp=` mění rozlišení.
- Od 1. 1. 2027 (třetí kolo): v ceně jednotlivých věcí přibyla **Letadla**, **Haly na severu**, **Plot** a **Ostatní beze jména** (okolí, hotel, parkovací dům, vyhlídky). Dřív se vypínalo jen to, co mělo jméno, a 248 sítí beze jména v měření chybělo, takže položky vysvětlily jen asi 19 ze 44 ms. Žebřík Co drží plynulost má po krocích navíc: bez letadel, bez okolí a hal, bez staveb letiště, bez země. U každého kroku je i cena snímku bez čekání na displej (stíny se v ní překreslují každý snímek), protože plynulost je na 59 snímcích zaříznutá a rezervu neukáže. Měření je asi o minutu delší.
- Zkouška bez telefonu: stránka čeká na tlačítko Spustit měření, v softwarovém vykreslování potřebuje malé okno (360 × 220) a `?mereni=.05` trvá kolem osmi minut. Čísla z něj nic neříkají, jde jen o to, že doběhne.

## Stíny dotyku (vše na ploše sedí na zemi)

Podnět: v noci u stání 17 vypadalo všechno, jako by to levitovalo. Kola a podvozky na zemi stály, chyběl ale stín: stín vrhají jen dva reflektory z osmi a ty mířily ke stáním 18 a 19, stínění v koutech navíc telefon při poklesu výkonu vypíná.

- `nova/src/dotyk.js`: pod každým letadlem (celek a zvlášť každé kolo), vozem, zaparkovaným autem, kuželem, klínem, člověkem (zvlášť každá bota podle zdvihu v kroku), kolem mostu, patkou rotundy, stožárem, svodidlem a sloupkem leží ztmavení země. Jedno volání, asi 1450 pevných a 340 pohyblivých dlaždic, 0,07 ms na snímek, nezávisí na stupni kvality.
- Tvar není odhad: `nova/tools/dotyk/podhled.py` změří u každého modelu výšku spodku a vršku nad zemí, `dotyk.py` z ní ve 32 směrech spočítá, jakou část oblohy zakrývá (váha kosinu). Výstup `public/nova/t/dotyk.webp` (21 kB) a `dotyk.json`. Po změně modelu letadla nebo vozu se musí obojí spustit znovu.
- Tvary člověka, boty, patky mostu, bloku a svodidla jsou zjednodušené (složené z kvádrů a elips). Síla (0,94 v noci, 0,9 pod mrakem, 0,52 v plném slunci, za mokra o 15 % míň) je nastavená okem, ne změřená.
- `light.js`: dvojice reflektorů se stínem se vybírá podle toho, které v místě pohledu svítí nejvíc; vymění se, až když je jiný o třetinu silnější.
- Při měření vyšlo, že rodina 737 stála koly 4 až 5 cm nad zemí a A320 s A220 do 3 cm. Opraveno posunem dosednutí (`sed` v `letadlo.js`), kola jsou teď do centimetru.

## Zrychlení podle měření na iPhonu (1. 1. 2027)

Naměřeno na rozloženém iPhonu Duo (1902 × 1230 bodů, Safari 27.4): 13 až 25 snímků za vteřinu i na nejnižší kvalitě, snímek celého letiště 88 ms. Z rozdílu scén vyšlo zhruba 19 µs na jedno kreslení a 10 µs na každý kus v BatchedMesh, překreslení stínů 18 ms. Zásah proto míří na počet kreslení, stíny a zbytečné body.

| pohled z `/?mereni` | kreslení před (obraz + stíny, v závorce kusy BatchedMesh) | teď |
|---|---|---|
| noc u stání 18 | 389 + 130 (112 + 216) | 119 + 169 |
| celé letiště | 1001 + 204 (671 + 578) | 227 + 114 |
| za Aviatickou | 219 + 106 (507 + 869) | 64 + 72 |

Čistý čas skriptu na snímek (serverový procesor): celé letiště 9,0 → 3,4 ms, noc 5,1 → 3,2 ms, Aviatická 3,5 → 2,0 ms.

- `zdivo.js`: všechny neprůhledné povrchy staveb a obyčejná skla mají jeden materiál, vlastnosti povrchu (barva, lesk, špína, spáry, svit) jsou v tabulce a vrchol zná své číslo. Počítá se stejně jako `skin()` a `glass()` v `kit.js`; změna tam se musí udělat i ve `zdivo.js`.
- Mosty: každý prst dvě kreslení, poloha dílů je v textuře (paleta).
- `davka.js`: vozy a lidé se kreslí po druzích instancemi, zvlášť pro obraz a zvlášť pro stíny (jen do dosahu stínové mapy).
- `zaparkovana.js`: zaparkovaná auta jako instance; pod 40 bodů na obraze hrubý tvar (`public/m4/dalka.bin`, viz druhé kolo), stín vrhá vždycky hrubý tvar.
- Stromy čtyři kreslení místo desítek, zem se už nedělí na díly.
- Obloha se počítá jen tam, kde ji nic nezakrývá, a hory jen u obzoru. Světlo, které na bod nedopadá, se nepočítá. Kdo je celý ve stínu, nehledá jeho okraj.
- Stíny: zblízka každý druhý snímek, ze střední výšky každý čtvrtý, z výšky každý dvanáctý, a hned, když by se vůz nebo letadlo od svého stínu vzdálil o víc než bod či dva. Letadla do nich jdou hrubším tvarem, hloubka mapy se po nakreslení zahodí.
- Kvalita se řídí mediánem 60 snímků až po načtení, má pět stupňů (stínění v koutech a záře, záře, bez nich, rozlišení 85 %, 72 %) a umí se vrátit nahoru. Poslední stupeň si telefon pamatuje týden (`localStorage.kvalita`).

Vzhled se porovnával bod po bodu proti předchozí verzi v 17 záběrech: liší se jen to, co se hýbe, obrysy stínů zaparkovaných aut a drobnosti na vzdálených autech a stromech.

### Druhé kolo

Po prvním kole iPhone naměřil 35 až 57 snímků za vteřinu, snímek celého letiště 51 ms. Nejdražší zbyla záře (10 ms), stavby (10 ms), stíny (8 ms), stromy, vozy a stínění v koutech (po 6 ms). První obraz naskočil až za 10,5 s.

- Záře se počítá ve čtvrtinovém rozlišení, rozmazání stínění v koutech v polovičním a přes celý obraz jde jediný průchod (`print`). Dřív jich bylo několik. Záře proto zůstává zapnutá na všech stupních kvality. Průchody `develop` a `mix` běží už jen ve fotorežimu kvůli hloubce ostrosti.
- Stavby (`spoj` v `zdivo.js`): sousední trojúhelníky sdílejí vrcholy a velká stavba je rozdělená na kusy do 48 tisíc vrcholů. Části tenčí než 16 cm leží na konci indexu: pod 0,6 bodu na obraze (na telefonu zhruba od 540 m) se nekreslí a do stínů z výšky nejdou vůbec. Stejně zmizí z dálky sedačky a drobné kovy v čekárně prstu C (`userData.drobne`).
- `public/m4/dalka.bin`: nejhrubší tvary 22 druhů vozů (120 trojúhelníků, do stínu 36) a 8 letadel (2 až 4 tisíce). Vyrábí je `nova/tools/dalka/export.py` a `dalka.mjs`, soubor nese jen seznamy trojúhelníků nad vrcholy středních tvarů. **Po každé změně `technika.glb` nebo `*-1.glb` se musí vyrobit znovu**; když počet vrcholů nesedí, použije se střední tvar.
- Start: programy pro okolí prstu C se překládají předem a souběžně, zatímco se čeká na počasí a provoz. Zbytek (hotel, parkovací dům, Aviatická) až po prvním obraze, po pěti. `/?mereni` nově vypisuje, kdy který krok startu skončil.

| pohled z `/?mereni` | trojúhelníky po prvním kole (obraz + stíny) | teď |
|---|---|---|
| noc u stání 18 | 481 + 1088 tisíc | 382 + 948 tisíc |
| celé letiště | 951 + 742 tisíc | 681 + 460 tisíc |
| za Aviatickou | 418 + 554 tisíc | 307 + 334 tisíc |

Kreslení přibylo o 10 až 20 %, protože velké stavby jsou na kusy. Vzhled porovnán bod po bodu v 11 záběrech na plné kvalitě: liší se jen to, co se hýbe, hrany vzdálených fasád a obrysy stínů vozů.

## Okolí drah a vyhlídky (1. 1. 2027)
Zadání: precizní okolí obou drah (vyhlídkové plošiny, plot a další) a možnost dívat se na vzlety a přistání z vyhlídek.

### Co je podle čeho
- **Krajina** (`nova/tools/krajina.py` → `nova/src/krajina_data.js`, `teren.js` `sirsi`): DMR 5G po 25 m, 5,8 × 5,3 km. Od terénu se odečítá výška nejbližší zpevněné plochy, protože dráhy zůstávají v modelu rovné (ve skutečnosti se konce 06/24 liší o 14 m, 12/30 o 23 m). Posledních 600 m u kraje se výška vrací k nule.
- **Val u Kněževsi** (`valy.js` `VAL.K`, `vyhlidky.js`): výška 4,5 m a leden 2019 podle Letiště Praha, podoba (beton se zídkou, pozinkované zábradlí, dvě ramena schodů, dva koše) podle fotek z otevření (Letiště Praha, airways.cz, Český rozhlas). Poloha, rozměr a natočení z ortofota po 6 cm. Osa dráhy je 207 m daleko, pata valu leží asi 4,7 m pod dráhou.
- **Val u křížení drah** (`VAL.H`): otevřený 2012, fotky Kudy z nudy, výška 2,6 m z výškového modelu a počtu schodů. Letiště ho chce kvůli novému oplocení zrušit, podle zpráv z dubna 2026 (zdopravy.cz, trendysvet.cz) se práce posunuly na jaro 2027. Až zmizí, smazat i tady.
- **Louka u prahu 24**: neoficiální místo fotografů z OpenStreetMap, 224 m od osy.
- **Plot** (`nova/tools/plot.py` → `t/plot.json`, `plot.js`): trasa 27,3 km a 22 bran z OpenStreetMap, podoba (modré sloupky po 3 m, pletivo, sokl, véčko se žiletkovým drátem) podle fotek.
- **Vybavení drah** (`vybava.js`): směrové a sestupové majáky, PAPI, měřiče dohlednosti, stojany přibližovacích světel, návěstidla, 17 značek u vyčkávacích míst a pět větrných rukávů. Polohy z ortofota a OpenStreetMap. Rukávy se točí podle větru z METAR.
- **Domy a stromy** (`nova/tools/domy.py` → `t/okoli.json`): výšky 349 domů opravené podle DMP 1G a novějšího DMP ze snímků (medián chyby byl 1,3 m, 118 domů bylo mimo o víc než 2 m), 10 domů, které už nestojí, zmizelo, 109 staveb přibylo (106 z OpenStreetMap, tři haly za D7 z ortofota) a podél drah stojí 505 stromů tam, kde je vidí výškový model.
- **Dva technické objekty** u stojánky 64 (`domky.js`): hmoty a výšky z ortofota a DMP 1G (dřív byly o polovinu vyšší a měly vymyšlená okna).
- **Ostrá zem** kolem vyhlídek (`nova/tools/vyhlidky.py`): tři dlaždice 192 × 192 m z ortofota, vyčištěné od aut a balíků slámy.

### Co je naše
Obsah informačních tabulí a cedulí na plotě, výšky plotu a zařízení (odhad proti lidem na fotce a obvyklým rozměrům) a dveře a plechy technických objektů. Lidé na valech nejsou (1. 1. 2027 tam pár hodin stáli, chovali se divně, šli pryč). Lampy podél obslužných cest u drah zmizely, žádné tam nejsou.

### Pohled z vyhlídky
`pozorovatel.js`: kamera stojí ve výšce očí u zábradlí a otáčí se za letadlem. Vybírá podle fáze (rozjezd a finále mají přednost před pojížděním), ohnisko drží letadlo v záběru, v malé výšce nechá v obraze i horizont. Když je klid, couvne o metr a půl, aby byla vidět plošina. Tažení rozhlédne (po 6 s se vrátí k letadlu), štípnutí a dvojí klepnutí přiblíží, klepnutí na letadlo ho zamkne. Vstupy: Místa (tlačítko „Z vyhlídky“ a tři řádky v seznamu), karta letadla na přistání nebo při startu („Z vyhlídky“), místa 24 a 30. V ukázce se čas posune k nejbližšímu přistání nebo vzletu, smyčka má nově pět dějů (přibyl vzlet B77W a přistání A220).
„Vyfotit“ zastaví čas a zvolí ohnisko nejbližší tomu, jak byl záběr přiblížený (přibylo 400 mm). V dlouhém skle se plot těsně před kamerou rozpustí jako ve skutečném teleobjektivu.

### Výkon
Ušetřené volání grafiky: vlastní geometrie pro každou skupinu instancí (`sama`), seznamy instancí se nahrávají jen při změně, v noci u stání 18 proto 1600 příkazů místo 1912. Okolí přidalo 45 až 70 tisíc trojúhelníků a 7 až 12 kreslení. Záře má kulaté jádro a hladké zvětšení (dřív byl kolem bodových světel čtverec). Měřicí stránka má navíc scénu z valu a zkoušku „Co drží plynulost“.

## Haly na severu (1. 1. 2027)
`sever.js` staví čtyři domy, které jsou vidět za dojezdem po přistání na dráhu 24: nákladní terminály Menzies Aviation a Skyport, Hangár F a lakovnu Czech Airlines Technics. V `okoli.json` mají čísla 65, 63, 3 a 10 a obecná vrstva (`around.js`) je přeskakuje. Menzies a Skyport stojí rovnoběžně s dráhou 06/24, proto se staví ve vlastních osách ve skupině otočené o 59,6°; hangáry jsou v osách scény.

### Zdroje
- Půdorysy: OpenStreetMap (ODbL) a ortofoto ČÚZK 2026. Výšky: DMP 1G a DMP minus DMR 5G (ČÚZK, CC BY 4.0), čtené po půl metru.
- Průčelí Menzies k ulici: panorama Mapy.com z 4. 5. 2023 (tabule nájemců, pás oken v modrých rámech, vrata expedice, modré tabule Menzies Aviation, šestiboké hlavice větrání, fotovoltaika).
- Strana k ploše, střechy a Hangár F: 3D pohled Mapy.com (starší snímkování, ještě bez fotovoltaiky a bez lakovny).
- Lakovna: tiskové zprávy CSAT (Hangár S 2018, přestavba na lakovnu 2024, provoz od jara 2025) a jejich snímek štítu s vraty. Že vrata míří na západ, je vidět na ortofotu: naváděcí čára vede do středu západního štítu.
- Že „Cargo Terminal 1“ z mapy je Menzies a severní hala Skyport: nápisy na panoramatu a adresy na prg.aero.

### Co je odhad nebo naše
- Menzies: počet a poloha vrat pod přístřeškem k ploše; sklon fotovoltaiky (13°, odvozený z panoramatu); nápisy „MENZIES AVIATION“ na horní stěně haly jsou ze staršího 3D pohledu, jejich přesná poloha a barva jsou přibližné; tabule nájemců mají skutečná jména z roku 2023, ale prostý text místo log a jejich pořadí je přibližné.
- Skyport: rozvržení oken kanceláří a vrat k ulici; uvítací nápis na modrém pásu je ze staršího 3D pohledu, neověřili jsme, že tam visí dodnes.
- Hangár F: barva a dělení vrat (na 3D pohledu jsou ve stínu), výška stožárů se závěsy (podle stínů), okna kanceláří.
- Lakovna: vzduchotechnika u východní stěny je jen kvádr podle ortofota.
- Dvůr Skyportu a Menzies je ve skutečnosti u ramp o 0,8 m níž, tady je rovný.

### Menší sousedé (doplněno 1. 1. 2027)
Čísla 62 (dům západně od Menzies se střechou plnou fotovoltaiky a vyšším jádrem), 208, 64 a 395 (tři stavby západně od Skyportu) mají tvar, výšky a střechy z ortofota a výškového modelu. Stěny jsme neviděli, světlý plášť a modrá atika u čísla 208 (modrý lem je na snímku) jsou odhad. Číslo 421 byl přístavek Menzies, který se kreslil dvakrát: jednou obecně, jednou s halou. Teď jen s halou.

### Stromy
Výškový model bral za stromy i návěsy na dvoře Skyportu a vozíky pod přístřeškem Menzies. `bezStromu()` je tam vynechá (7 falešných stromů).

### Výkon
Každá hala je jedno kreslení zdiva, jedno skel, světlíky a pár nápisů; tabulky nájemců a drobnosti se kreslí jen do 420 m. Pohled od Aviatické k severu: +13 kreslení a +6 tisíc trojúhelníků, z valu u Kněževsi +2 kreslení, u stání beze změny.

## K05: terminály proti panoramatům a tři domy za prahem 24 (1. 1. 2027)
Terminál 1, Terminál 2, věž a estakádu jsme porovnali s panoramaty Mapy.com ze 4. 5. a 4. 6. 2023 (stanoviště před starou halou, na estakádě a na parkovišti pod ní).

### Co sedí a zůstalo
- Terminál 1: výška bílé kazetové římsy (2,4 m na panoramatu, 2,5 m v modelu), tmavé sklo pod konzolou, nápisy pod římsou, klenutý skleněný chodník, poloha písmen PRAHA vůči nápisu pod nimi.
- Terminál 2: příhradové konzoly pod okrajem střechy, šedé vstupní bloky s nápisem, kulaté pilíře estakády, modré zábradlí.

### Co se změnilo
- Písmena PRAHA směrem k městu mají zezadu podpěry jako ta na Panoramě (dřív stála jen na liště).
- Pilíře estakády mají průměr 1,6 m (dřív 1,24 m; podle panoramatu jsou zhruba třetinou své výšky).
- Krychle pod věží: zatažené žaluzie jen na 7 % oken místo 16 %, světlá šachovnice zmizela.
- Tři domy za prahem dráhy 24 (čísla 390, 391, 392 v `okoli.json`) mají vlastní model v `sever.js` (`zaPrahem`): hala z roku 2018 se světlými stěnami, antracitovou atikou a vraty podle panoramatu z 30. 4. 2023 (viděné jsou dvě stěny, zbylé dvě jsou odhad), třípatrový modrošedý dům s vyšším jádrem (okna jsou odhad) a nízká sedlová hala (stěny neznáme). K čemu domy slouží, jsme nezjistili. Dřív měly kreslenou fasádu s okny, která byla vymyšlená.

### Co jsme neověřili
- Vstupy Terminálu 1 pod chodníkem (žluté pruhy nad vstupy): z ulice je zakrývá chodník.
- Prst D zblízka a průčelí prstů A a B k ploše: panoramata tam nejsou.
- Pozor pro příští měření: `Lok.orto` a `Lok.vys` v pomocném skriptu si pamatují výřez podle jména, pro nový výřez je potřeba nové jméno.

## K06: proporce a dráhy (1. 1. 2027)
### Měření
Konce betonu obou drah jsme odečetli z ortofota ČÚZK (jaro 2026) v osách drah a vzdálenost mezi nimi přepočítali na elipsoid WGS 84. Srovnání s mapou VFR-AD-LKPR-ADC-1 z 1. 10. 2026:

| Dráha | Beton v modelu (jednotky) | Totéž na elipsoidu | Mapa | Rozdíl |
|---|---:|---:|---:|---:|
| 06/24 | 3 708,6 | 3 718,2 m | 3 715 m | +3,2 m |
| 12/30 | 3 239,5 | 3 251,0 m | 3 250 m | +1,0 m |

Šířka mezi postranními čarami vychází na 44 až 45 m. Konce drah tedy sedí na jednotky metrů, což je na hranici toho, co se dá z ortofota odečíst.

### Proč to vypadalo jako pět a devět metrů
Jednotka modelu není přesně metr. Celá aplikace převádí zeměpisné souřadnice konstantami `KX = 111320·cos 50,1008°` a `KY = 110540` (`public/app.js`, `nova/tools/geo.py`). Skutečné hodnoty na 50,1° s. š. jsou 71 546 m a 111 231 m na stupeň, takže jednotka je ve směru východ–západ 1,0020 m a ve směru sever–jih 1,0063 m. Podél 06/24 to dělá 1,0026 m, podél 12/30 1,0036 m. Čísla 3 710 a 3 241 v `runway.js` byla v těchto jednotkách, proto vypadala kratší než mapa.

Důsledek: letadla jsou v přesných metrech, letiště je o 0,2 až 0,6 % menší. U A320 to dělá 8 až 24 cm na délku trupu, okem nepoznatelné. Konstanty neměníme: posunuly by všechny ručně zaměřené souřadnice i polohu živého provozu.

### Změna
`LEN` v `runway.js` je teď [3709, 3240], tedy přesně konce betonu. Světla prahu a konce dráhy 06 a 30 se posunula o jeden metr dovnitř, na 06 stála dva metry za betonem. Směrovost světel ani PAPI se neměnily.

### Stav v čase
Beze změny, popsáno výš: ortofoto je z jara 2026 z výluky 06/24 (úseky B, C, J a L dostavěné podle os OpenStreetMap), strana C2 se stáními 22 až 24 nese starší značení, staveniště od října 2026 nemodelujeme.

### Mimo kulisy
Délka A220-300 (38,17 m v modelu proti 38,70 m podle Airbusu) patří k letadlům, tady se neřešila.

## Vizuální perimetr (1. 1. 2027)
Domy a stromy stojí ve 3D jen do 900 m od os drah a od jádra letiště (obdélník u −300 až 1150, w −1500 až 350: terminály, plochy, cargo, hangáry, Aviatická). Dál je jen krajina se snímkem, opar a obzor. Pravidlo je v `around.js` (`PERIMETR`, `odLetiste`), data v `okoli.json` zůstala celá, aby šla hranice posunout.

Proč 900 m: dřív stály ve 3D i vsi dva až tři kilometry daleko (Hostivice, Přední Kopanina, okraj Prahy). Z běžných pohledů jsou to tečky v oparu, z vyhlídek s dlouhým sklem byl jediný rozdíl řada hal a stromů u Hostivic nad valem u křížení drah. Kněževes, domy za prahem 24 a všechno u plotu uvnitř hranice zůstává.

Čísla: z 553 domů zůstává 388, z 1 740 stromů 1 344.

Vyzkoušení jiné hranice: `?perim=600` nebo `?perim=99999` (vše jako dřív).

## Povrchy jižně od Terminálu 1 (1. 1. 2027)
Deska `jih.webp` (u 296 až 541, w −756 až −470, 12,5 cm na bod) nahrazuje v tomhle místě snímek `sever.webp` (30 cm na bod) a okraj prstence `kolem.webp`. Maluje ji `nova/tools/ground10.py`, podklad stahuje `fetch_jih.py`.

- **Co je namalované**: vozovky, chodníky, parkoviště u příjezdu, stání autobusů za plotem a tráva. Hrany jsou z OpenStreetMap (ODbL), šířka vozovky z počtu pruhů. Parkoviště u příjezdu, trávník vedle něj a stání autobusů v mapě chybí, ty jsou obkreslené ze snímku.
- **Čáry** nejsou kreslené ručně: ze snímku se bere jen to, co je úzké a světlé (rozdíl proti okolí po odečtení širokých tvarů), a přenese se ostře na malovaný asfalt. Jsou tedy tam, kde doopravdy jsou, ale žluté čáry a šrafy se nepřenesly a místy zbyl drobný šum.
- **Co zůstalo snímek**: beton letištní plochy (barvy srovnané se sousední deskou) a pruh 8 m u hran, kde deska sousedí se snímkem, aby nebyl vidět šev.
- **Co zmizelo**: vyfocené autobusy na stáních, auta na parkovišti, stíny stromů a nájezdu. Stíny teď vrhá jen model.
- **Auta**: 14 obsazených stání přečtených ze snímku (`jih.json`), většina skutečných aut stála ve stínu parkovacího domu a nepoznala se.
- **Odhad**: šířky vozovek bez údaje o pruzích (4,2 m jednosměrná obslužná, 5,8 m obousměrná), barvy asfaltu a trávy stejné jako za Aviatickou.
- **Co chybí**: autobusy na stáních (patří do života letiště), žluté značení, obrubníky.

## Povrchy nákladní zóny (1. 1. 2027)
Deska `cargo.webp` (u 300 až 760, w −1336 až −756, 20 cm na bod) nahrazuje okolo Menzies a Skyportu prstenec `kolem.webp` (75 cm na bod) a kus krajiny za ním. Maluje ji tentýž `ground10.py` (`python3 ground10.py cargo`), podklady stahují `fetch_cargo.py` a `fetch_osm_cargo.py`. Prstenec i krajina mají pro ni ve `field.js` výřez.

- Namalované jsou ulice, chodníky, parkoviště z mapy a tři dvory u ramp (Menzies k ulici, Skyport k ulici a na západě), které v mapě nejsou a jsou zadané obdélníkem v osách hal. Zapečené kamiony a auta jsou pryč, čáry stání přenesené ze snímku.
- Beton letištní plochy zůstal snímek, i s vozíky a kontejnery před Menzies (jsou ploché).
- 17 aut na parkovištích přečtených ze snímku (`cargo.json`).
- Šířky ulic bez údaje o pruzích jsou odhad jako u desky `jih`.

## Plocha před Hangárem F a světlo po návratu na kartu (1. 1. 2027)
- Deska `hangar.webp` (u 976 až 1100, w −700 až −462, 12,5 cm na bod): beton stání a tmavý asfalt mezi Hangárem F, lakovnou a pojezdovou dráhou jsou obkreslené ze snímku a namalované v barvách ze snímku (`python3 ground10.py hangar`, podklad `fetch_hangar.py`). Pět vyfocených letadel je pryč. Rastr desek betonu 7,5 m je odhad, na snímku spáry vidět nejsou. Na východním okraji zbyly ve snímku konce dvou letadel.
- `ground10.py` nově zatírá velké bílé věci, které zůstaly ve snímku mimo malbu (dodávky, konce letadel), a nepřenáší krátké útržky čar.
- **Světlo**: `lightNow()` se dřív volalo jen jednou za deset minut časovačem. Telefon časovače na pozadí uspí, takže po návratu na kartu zůstalo světlo z doby, kdy byla otevřená naposled (svítání v poledne, rozsvícené haly). Teď se světlo přepočítá při návratu na kartu (`visibilitychange`) a každou minutu. Ověřeno posunem hodin: po návratu má scéna stejný jas jako po čerstvém načtení.

## Zapečená letecká mapa do dálky (1. 1. 2027)
Za krajinou `far.webp` (6 × 5,4 km, 2 m na bod) dřív začínala jednobarevná země. Teď ji do 10 km na každou stranu pokrývá `dalka.webp`: Ortofoto ČR (© ČÚZK, CC BY 4.0), 20 × 20 km, 12,5 m na bod, barvy srovnané s `far.webp`. Je to jen plochý obraz na zemi, žádné domy ani stromy; 3D dál končí na vizuálním perimetru 900 m. Za 10 km pokračuje jednobarevný kruh do 15 km, ten už je v oparu. Výška terénu je za hranicí výškového modelu nulová.
Podklad se stahuje jedním dotazem (pomocný skript v sezení, ne v repu): čtverec u, w −10 000 až 10 000 v osách scény.

## Okolí Hangáru F a pás severně od plochy u prstu A (1. 1. 2027)
Dvě nové desky země, obě vyříznuté z desky okolí (`kolem.webp`, 75 cm na bod). Díra v desce okolí je teď jeden obrys `KOD` (provozní plochy + `SAO` + `HFO`), desky se jí dotýkají jen přes 2 cm mezeru u nákladní zóny.
- `hf.webp` (u 760 až 1230, w −836 až −320, 25 cm na bod, `ground10.py hf`): ulice a parkoviště severozápadně od hangáru, silnice podél plotu, dvůr hasičské stanice a pruh u jižní stěny hangáru jsou malované (hrany z OpenStreetMap, dvůr a pruh obkreslené ze snímku, čáry stání přenesené ze snímku). Sklad zábran, vozíků a materiálu na starém betonu východně od plochy hangáru je vyčištěný: barva betonu se bere z čistých míst uvnitř a rozlije se přes věci a stíny, spáry tam proto nejsou. Velké louky mezi pojezdovými drahami, pojezdové dráhy a staveniště na severu zůstávají snímek, jen ostřejší. Trávník se stromy u jižní stěny hangáru je pod korunami odhad.
- Hasičská auta ze snímku zmizela (patří do Života), na dvoře zůstaly čáry stání. `hf.json` nese 19 aut na parkovištích, místa před vraty hasičů a u kontejnerů se vynechávají (`bez_car`).
- `hangar.webp` už do snímku nepřechází (kolem leží `hf`), pruh betonu na východě a pás severně od nové plochy jsou vyčištěné stejně, takže zmizely konce vyfocených letadel.
- `sa.webp` (u −120 až 300, w −1000 až −700, 30 cm na bod, `ground10.py sa`): nic se nemaluje, je to jen snímek 12,5 cm místo 75 cm. Plocha u prstu A (`sever.webp`) měla letadla vymazaná už dřív, rozmazaný byl pás pojezdových drah a trávy nad ní.
- Podklady: `fetch_hf.py`, `fetch_osm_hf.py`, `fetch_sa.py`. Cena: 0,49 MB ke stažení, asi 21 MB paměti grafiky, dvě kreslení navíc.
- Zbývá: drobné bílé útržky na parkovišti severně od ulice (auta přečtená jako čáry), vyfocený stan a auta v trávě jihovýchodně od hasičů, střechy domů z okolí berou dál rozmazaný snímek.

## Přístřešek před Terminálem 1 (1. 1. 2027)
Znovu proti panoramatům Mapy.com (30. 4. a 4. 6. 2023, stanoviště na parkovišti před halou, přiblížené na vstupy).
- Klenba přístřešku je mléčný komůrkový plast v žebrech po metru, ne čiré sklo; sloupky stojí po šesti žebrech (6,06 m, dřív 4,9 m).
- Na straně k terminálu má přístřešek skleněnou stěnu s bílým potiskem teček, před ní stojí modré lavičky (`stena()` v `t1.js`, jedno kreslení navíc). Průchod je zatím jeden u přechodu, jeho přesná šířka a poloha (w −258 až −252) je odhad z jednoho šikmého záběru.
- Žluté pruhy, které jsou z ulice vidět za sklem haly, nejsou na fasádě: jsou to naše tabule uvnitř haly (vnitřek je náš odhad, viz Co je naše). Na fasádě je podle panoramatu nad přístřeškem tmavý pás s menším nápisem TERMINAL 1 a VÁCLAV HAVEL AIRPORT PRAGUE. Od 1. 1. 2027 ho model má: světlá písmena na skle haly přímo za velkými nápisy, střed 6,0 m nad příjezdem, výška písma 0,84 m (spočteno z úhlů a srovnáno s polohou mezi velkým nápisem a přístřeškem na panoramatu ze 4. 6. 2023 pro sklo v u 299,5; jestli písmena sedí na skle, nebo kus za ním, z panoramatu poznat nejde). Náš žlutý pás uvnitř haly ve stejné výšce je pryč, ve dne byl skrz sklo vidět tam, kde panorama ukazuje tmavý pás. Jestli nápisy v noci svítí, nevíme; v modelu svítí stejně jako velké.
- Chybí a je vidět na panoramatech: vyšší příčná klenba nad přechodem k hlavnímu vstupu, sloupky s řetězy mezi parkovištěm a silnicí, žluté platební automaty, reklamní panely a označník zastávky pod přístřeškem. Polohy z jednoho šikmého záběru nejdou určit spolehlivě, proto zatím nestojí.
- Samotné dveře z ulice vidět nejsou ani po přiblížení (auta, lavičky, potisk skla).
- Prst D zblízka a průčelí prstů A a B k ploše zůstávají neověřené: panoramata tam nevidí (od severu kryje prst A zeď, plot a stromy) a Wikimedia Commons z pracovního prostředí odmítla dotazy. Potřebujeme fotky z plochy.

## Střechy domů v okolí (1. 1. 2027)
Střechy obecných domů (víka v `around.js`) braly barvu ze země pod sebou: z desky okolí (75 cm na bod) nebo z krajiny (2 m na bod). Vedle ostré země byly rozmazané.
- `nova/tools/strechy.py` vyřízne pro 346 domů střechu z Ortofota ČR 12,5 cm (© ČÚZK, CC BY 4.0), srovná barvy s deskou okolí a složí výřezy do `public/nova/t/strechy.webp` (2048 × 1913, 30 cm na bod, 0,47 MB). Do `okoli.json` zapíše u domu `s=[x,y,u0,w0]` a nahoře `sR`, `sW`, `sH`.
- `around.js`: dům se `s` má víko ve vlastní síti s materiálem `field.strM`, ostatní jako dřív. Domy u terminálů a za Aviatickou (ostrá deska) a domy s vlastním modelem se neberou, domy nad 6000 m² taky ne.
- Po novém běhu `around.py` nebo `domy.py` je potřeba `strechy.py` pustit znovu, jinak se domy vrátí k rozmazané střeše (nic se nerozbije).
- Cena: 0,47 MB ke stažení, asi 16 MB paměti grafiky, jedno kreslení navíc.
- Slabina: snímek není překreslený na výšku střechy, u vysokých domů je střecha proti půdorysu o metr až dva posunutá a na kraji víka je vidět proužek fasády nebo stínu. Šikmé střechy jsou dál ploché víko s vyfocenou střechou.

## Počasí a období podle lanovky, krok 1: druhy oblaků (1. 1. 2027)
Zadání od ROZHRANÍ: převzít z lanovka.app simulaci oblohy, sněhu a období. Předloha `matesola/lanovka`, `src/page.html`, oddíl MRAKY (29. 12. 2026). Přebírá se postup, barvy a měřítka jsou naše.
- `nova/src/mraky.js`: vzor 256 × 256 ve třech kanálech (kupy, beránci, řasy), hodnoty srovnané podle pořadí, takže práh je pokrytí v procentech. Od večera 1. 1. 2027 je to obrázek `public/nova/t/mraky.png` (0,2 MB) z `nova/tools/mraky.mjs`: počítání při startu stálo na telefonu zhruba vteřinu a měření ukázalo první obraz za 6,1 s místo 2,5 s. Než se obrázek načte, je obloha bez kup.
- `film.js`, obloha: místo jedné šumové vrstvy tři vrstvy ze vzoru. Nízká = kupy, od pokrytí asi 70 % souvislá deka, střední = beránci, vysoká = řasy. Za deště, sněžení a bouřky je deka tmavá. Na nejnižším stupni kvality jen nízká vrstva. Žádné kreslení navíc, dřívější tři výpočty šumu na bod oblohy nahradilo nejvýš dvanáct čtení textury.
- `field.js`, zem: stín kup bere tentýž vzor posunutý ke slunci (jedno čtení textury na bod), takže sedí s oblohou. Stavby, letadla, vozy a stromy stín kup nemají, stejně jako na lanovce padá jen na terén; na světlých střechách ve stínu je to znát.
- `light.js`, `mood()`: `mraky=[nízká, střední, vysoká, mokro]`. Když počasí nese `vrstvy` (tři pokrytí 0 až 4), berou se ty, jinak odhad z celkového pokrytí: skoro jasno a polojasno kupy s trochou řas, oblačno kupy a beránci, zataženo deka.
- `live.js`: `vrstvy` z METARu podle výšky základny nad letištěm: do 6 500 stop nízká, do 20 000 střední, výš vysoká. **Druh oblaků je odhad podle výšky, ne pozorování** (je to i v textu Co je skutečné a co ne).
- Panel Počasí posílá jen celkové pokrytí. Kdyby měl umět vrstvy zvlášť, stačí do objektu `sim` přidat `vrstvy:[n,s,v]`.
- Zkoušení: `__n.pocasi({cover:2,vis:9999})`, slunce napevno `?alt=42&az=200`. Světlo `svetlo=rano` simulované počasí nebere.
- Zbývá z krok 2 až 5 zadání: ležící sníh, jaro a podzim, přízemní mlha, blesky.

## Počasí a období podle lanovky, krok 2: ležící sníh (1. 1. 2027)
Když počasí (skutečné nebo z panelu) hlásí sněžení, `G.snow` je 1 a sníh leží. Jen barva v materiálu, geometrie ani kreslení se nemění.
- Zem (`ground()` ve `field.js`): sníh na zeleni; v deskách okolí i na holé půdě a suché trávě (poznají se podle sytosti barvy snímku). Zpevněné plochy zůstávají odklizené: dráhy a pojezdové dráhy mají vlastní povrch, beton a asfalt se podle šedé barvy nezasněží. Krajina v dálce (`far.webp`, `dalka.webp`, kruh za nimi) je bílá celá. Volba `snih` u materiálu: 1 všude, 0 jen zeleň; střechy z víka mají 1, horní deska nadjezdu 0.
- **Žádný vzor navrch** (Máťova podmínka, na lanovce vadil): jas sněhu jde měkce za jasem snímku, takže zůstanou pruhy po sekání, meze a hřebeny střech, ale nic se neopakuje.
- Stavby (`zdivo.js`): sníh na plochách otočených nahoru (střechy, římsy). Zasněží se i vodorovné plochy pod přístřešky, to zatím neřeším.
- Stromy se nemění (v zimě jsou tmavé), letadla a vozy taky ne.
- Zkoušení: `__n.pocasi({cover:3,vis:9999,snow:true})`.

## Počasí a období podle lanovky, krok 3: jaro a podzim (1. 1. 2027)
Dřív měly stromy a tráva jen dva stavy (léto a zima podle `G.season`). Přibyly `G.jaro` a `G.podzim` (0 až 1 podle měsíce, nastavuje `lightNow()` v `main.js`), takže jdou od sebe poznat čtyři období.
- Stromy s listím (`green.js`, `obarvi(w, ob)`): jaro světlá zeleň a asi desetina stromů kvete, podzim žlutá, oranžová a rezavá a zhruba třetina ještě zelená, léto a zima jako dřív (léto má stejné barvy strom od stromu jako před změnou).
- Stromy v dálce (`around.js`, `paint(ob)`): stejné čtyři stavy.
- Tráva (`ground()` ve `field.js`): jaro světlejší svěží zeleň skoro bez suché trávy, podzim víc suché trávy a hnědší tón. Jen posun barvy nad snímkem, žádný vzor navrch.
- Podíly kvetoucích a zbarvených stromů jsou odhad, ne sčítání. Který strom kvete, je náhodné, druhy stromů neznáme.
- Zkoušení bez panelu: v testu se posune hodiny stránky o počet dní (jaro 109, léto 171, podzim 282 od 1. 1.).

## Třetí kolo zrychlení: zem a obloha (1. 1. 2027 večer)
Podle měření v 18:18 (celé letiště na nejnižším stupni 30,9 ms: země a obloha 7,9, prázdný snímek 7,5, stavby letiště 7,0, okolí a haly 2,9, stíny 2,4, stromy, vozy a lidé 2,0, letadla 1,2).
- Zem (`ground()`): jemná kresba (`jem`, šum v měřítku 7,3) se čte jen do 140 m a drobné zvlnění normály (`gN`, dvě čtení) jen do 220 m. Dál se jejich příspěvek stejně násobil nulou nebo splýval pod velikost bodu. Čte se přes `textureGrad`, protože čtení textury uvnitř podmínky nemá jinak určenou úroveň zmenšení. Z výšky tak ubyla tři čtení textury na každý bod země. Vzhled beze změny: proti snímkům před změnou je rozdíl stejný jako mezi dvěma běhy téhož sestavení.
- Obloha: pod obzorem (v.y < −0,02) se nepočítají čtyři vrstvy hor se šumem, jen jejich výplň. V běžném záběru tam leží zem, ale v měření (prázdná scéna, krok bez země) to dělalo 24 ms a zkreslovalo řádky Prázdná scéna, a bez země i zápornou cenu země. Další měření už bude v těchhle řádcích pravdivé.
- Neměřeno na telefonu. Očekávaný zisk na zemi je malý (desetiny až jedna ms), hlavní přínos je, že další měření ukáže skutečný základ.


## Květen 1968: kostra epochy a stará Ruzyně (1. 1. 2027)
Vstup `?rok=1968` a `__n.epocha('1968' | 'dnes')`, vlastní balík `public/nova/r68.js` bez druhé kopie three.js, dnešní scéna se jen schovává. Půdorys Jihu z ortofotomapy 1966 (shoda s dnešní mapou do 1,3 m), zem jako kresba, obě výpravny s věží, zábrana, pět stání, kamera podle fotografie F1. Podrobnosti, prameny a míra jistoty: `docs/1968-kulisy.md`. Materiál země má novou volbu `kresba` (zeleň jen podle jasně zelené barvy), dnešních desek se netýká.


## Počasí 4 a 5: přízemní mlha a blesky (2. 1. 2027)
- **Přízemní mlha:** při dohlednosti pod 1 500 m bez srážek je hustota mlhy záporná (`light.js`, `state.nizka`) a `film.js` počítá cestu paprsku vrstvou, která řídne s výškou (měřítko 14 m, čtvrtina hustoty zůstává i nahoře). U země je o 45 % hustší než dřív, věž, střechy a ocasy letadel vyčnívají. S deštěm nebo sněhem zůstává mlha stejnoměrná. Kdo čte `scene.fog.density`, bere absolutní hodnotu.
- **Blesky:** při bouřce (`raw` obsahuje TS) `L.boure(dt, klid)` jednou za 5 až 18 s rozsvítí oblaka ve směru výboje (`MRAK.bl`, obloha) a krátce přisvětlí zem. Nejvýš tři záblesky na výboj. Při omezeném pohybu v systému se neblýská vůbec. Pro hrom je v `L.state.hrom` čas, směr a odhad vzdálenosti výboje (zvuk patří vláknu ŽIVOT).
- Platí pro dnešek i pro rok 1968. Cena: pár operací navíc ve výpočtu mlhy jen při mlze, záblesk jedno přičtení v obloze.

## Obzor podle skutečnosti (2. 1. 2027)
Máťa se ptal na vrstvy kopců v pozadí. Byly to čtyři vymyšlené hřebeny z šumu, zděděné z diorámat: všemi směry stejně vysoké, až 1,5°, dlouhým sklem vypadaly jako pohoří.
- **Teď:** výška obzoru je spočítaná z výškového modelu ČÚZK DMR 5G (`nova/tools/obzor/obzor.py` → `nova/src/data/obzor.json`): 720 směrů po půl stupni, čtyři pásma vzdálenosti (3 až 8, 8 až 20, 20 až 45, 45 až 90 km), stanoviště uprostřed letiště, oko 3 m nad terénem, se zakřivením Země a lomem 0,13. Nejvýš vychází 0,36° (směr scény 75 až 90° a 150°), na severu a západě obzor leží pod vodorovnou rovinou. Ruzyně je na náhorní rovině, takže obzor je skoro rovný, a tak je teď i v modelu.
- `film.js`: data jdou do oblohy jako textura 720 × 1 (`tObzor`), jedno čtení na bod u obzoru místo čtyř výpočtů šumu. Opar pásem odpovídá vzdálenosti (nejbližší zřetelné, nejvzdálenější skoro splývá s nebem), žlaby a žebra se u nízkých kopců nekreslí.
- **Odhad:** barva kopců a síla oparu (není to měřená dohlednost). Výškový model je převzorkovaný na 183 m, takže chybí drobné tvary, stavby a lesy na obzoru (komíny, věže, Praha). Obzor je počítaný z jednoho místa, z jiných konců letiště se nejbližší pásmo ve skutečnosti mírně liší.
- Platí pro dnešek i pro rok 1968 (terén je stejný). Cena: menší než dřív.

## Co stojí na obzoru (2. 1. 2027 odpoledne)
Na rovný obzor přibylo to, co z letiště opravdu vyčnívá: 100 objektů na skutečných místech a ve skutečné výšce (`nova/src/dominanty.js`, data `nova/src/data/dominanty.json`).
- **Odkud to je** (`nova/tools/obzor/stahni.py`, `dominanty.py`): věže, komíny, chladicí věže, vodojemy a stožáry ze ZABAGED (ČÚZK), výšky z atributu `vyska_obj` (většinou VGHMÚř). Vysoké domy z modelu povrchu DMP 1G (ČÚZK): výška a půdorys vysoké části, a jen tam, kde RÚIAN eviduje stavební objekt (stromy, jeřáby a haldy tím vypadnou). U každého objektu je spočítaná přímá viditelnost ze středu letiště (oko 3 m) proti modelu povrchu dál než 3 km, se zakřivením Země a lomem 0,13. Staví se jen to, co vyčnívá aspoň o 0,1° (stožáry 0,15°), a jen ta část, která je vidět.
- **Co vyšlo:** 39 domů (sídliště Řepy, Petřiny, Stodůlky, hotel ve Veleslavíně), 24 komínů (Kladno 149 a 145 m, Malešice 178 m, Řepy), 27 stožárů, 4 vodojemy, 2 chladicí věže v Kladně, Žižkovský vysílač a Cukrák. Z Žižkovského vysílače je ze středu letiště vidět jen horních zhruba 140 m, kabiny v 66 a 93 m jsou pod obzorem.
- **Dvě věže z českých pramenů:** Žižkovský vysílač 216 m, pata 258,4 m n. m., hlavní tubus 6,4 m přechází v anténní nástavec, dva vedlejší 4,8 m do 134 m (prague.eu, tzb-info.cz; ZABAGED uvádí 222 m). Cukrák 193,5 m (ZABAGED uvádí 196 m).
- **Odhad:** tvary (průměr komínů podle výšky, stožár jako tenký hranol, vodojem, rozteč tubusů a horní kabiny Žižkova, členění Cukráku), barvy, síla oparu (za jasna 1 − exp(−d / 8 km), jinak podle dohlednosti).
- **Obzor oblohy:** dvě bližší pásma (3 až 8 a 8 až 20 km) jsou teď z modelu povrchu, tedy i s lesy a zástavbou (medián po půlstupni), ne z holého terénu.
- **Jak se to kreslí:** jeden díl, jedno kreslení, 3 014 trojúhelníků, bez stínů. Objekty klesají s obzorem oblohy (`dip`), dálka nad 12 km je stažená pod zadní rovinu kamery (směr i úhlová velikost zůstávají), spodek sahá k nejnižšímu obzoru v okolí ±6°, aby nic neviselo ve vzduchu.
- **Slabiny:** viditelnost je počítaná z jednoho místa. Z krajů letiště by bylo vidět jinak vysoké části (z východu víc Prahy). Obzor oblohy je nekonečně daleko, objekty ne, takže se vůči němu při pohybu kamery posouvají. U hrany země a z výšky obzor i s objekty klesá za hranu. Řešením je hrubý terén se snímkem do 20 km.
- V roce 1968 se nekreslí (Žižkov, sídliště ani většina komínů tehdy nestála). Vlastní výběr pro rok 1968 je úkol na později.
