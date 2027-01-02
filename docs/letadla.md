# Letadla

Soupis modelů s kostmi (`public/m4`), odkud jsou a co je změřené a co odhad. Výroba je v `nova/tools/letadla`.

## Stav rodin
- **Hotové (klapky, sloty, spoilery, kormidla, podvozek s dvířky, obraceče, větráky, nátěr na jednom archu):** A319, A320, A321 i neo, 737-700, 800, 900 i MAX, A220-100 a 300, E170, E175, E190, E195, E190-E2, E195-E2, 787-8, 787-9, 787-10, A330-200, A330-300, A350-900, A350-1000, A380, 777-200ER, 777-300ER, 767-300 (i nákladní bez oken), ATR 72, ATR 42, Dash 8-400 (Q400), CRJ900, Beechcraft 1900D, Dornier 328-110.
- **Zatím starší modely (`public/m3`):** Citation, Piper PA-28.
- **Půjčují si jiný tvar:** 767-200 a 767-400 mají tvar 767-300, A330neo tvar A330 se staršími motory, 777-200LR tvar 200ER, 777-300 tvar 300ER, CRJ700 a CRJ1000 tvar CRJ900.

## E-Jety (leden 2027)
Předloha: YV3399/E-jet-family-YV (FlightGear, GPL v2). Stavba: `sh nova/tools/letadla/ejet.sh` (potřebuje předlohy v `/tmp/fg`, viz hlavička).

| typ | délka | rozpětí | rozvor | rozchod |
|---|---|---|---|---|
| E170 | 29,90 | 26,00 | 10,60 * | 5,20 * |
| E175 | 31,68 | 26,00 (28,65 dlouhé konce) | 11,40 | 5,20 * |
| E190 | 36,24 | 28,72 | 13,83 | 5,94 |
| E195 | 38,65 | 28,72 | 14,64 * | 5,94 |
| E190-E2 | 36,33 | 33,72 | 12,77 | 6,73 |
| E195-E2 | 41,60 | 35,12 | 15,71 | 6,73 |

Rozměry jsou z příruček výrobce (Airport Planning Manual APM-1901, 2259 a 5824). Hvězdička: číslo, které jsme v příručce přímo neviděli.

**Odhad, ne měření:** poloha hlavního podvozku vůči křídlu, velikost a poloha motorů E2 (podle fotografií), tvar dlouhých konců křídel E175, poloha nouzových východů, přední dveře (asi o 0,3 až 0,45 m více vzadu než ve skutečnosti), tvar krytu hlavní nohy.

**Nátěry:** KLM Cityhopper (PH-EXB, PH-NXH), LOT (SP-LNQ, SP-LEA, SP-LIC), Helvetic (HB-AZD), Air Dolomiti (I-ADJS, I-JENK), Austrian (OE-LWD), Finnair, BA Cityflyer, SAS. V závorce letadla, podle jejichž fotografií se kontrolovalo. Air France a Lufthansa mají jen kýl a jméno, ostatní bílý trup s imatrikulací.

## Širokotrupá letadla (leden 2027)
Předlohy FlightGear, všechny GPL v2, seznam v hlavičce `nova/tools/letadla/siroke.sh`, kterým se vše vyrobí. Nastavení typů je v `siroke_cfg.py`. Závěsy klapek, spoilerů, kormidel a podvozku se čtou přímo z animačních souborů předloh a smysl pohybu se kontroluje na geometrii.

Naměřeno na hotovém modelu, v závorce příručka výrobce:

| typ | délka | rozpětí | rozvor | rozchod |
|---|---|---|---|---|
| 787-8 | 56,97 (56,72) | 59,54 (60,12) | 22,72 (22,78) | 9,66 (9,80) |
| 787-9 | 62,75 (62,81) | 59,54 (60,12) | 25,96 (25,83) | 9,66 (9,80) |
| 787-10 | 68,30 (68,28) | 59,54 (60,12) | 28,98 (28,88) | 9,66 (9,80) |
| A330-200 | 58,82 (58,82) | 59,91 (60,30) | 22,26 (22,18) | 10,01 (10,68) |
| A330-300 | 63,66 (63,66) | 59,91 (60,30) | 25,15 (25,38) | 10,01 (10,68) |
| A350-900 | 67,02 (66,80) | 64,75 (64,75) | 28,80 (28,66) | 10,80 (10,60) |
| A350-1000 | 73,80 (73,79) | 64,75 (64,75) | 32,48 (32,48) | 10,80 (10,73) |
| A380-800 | 72,68 (72,72) | 79,78 (79,75) | 29,88 (31,88 (trupové nohy)) | 7,63 (14,34 (vnější kola)) |
| 777-200ER | 63,73 (63,73) | 60,72 (60,93) | 25,83 (25,88) | 11,24 (10,97) |
| 777-300ER | 73,86 (73,86) | 64,80 (64,80) | 31,13 (31,22) | 11,24 (10,97) |
| 767-300 | 54,94 (54,94) | 47,57 (47,57) | 22,73 (22,76) | 9,30 (9,30) |

U A380 se rozvor a rozchod měří jinak: model průměruje všechny čtyři hlavní nohy.

**Výška nad zemí:** kola každé nohy jsou srovnaná tak, že ocas má výšku z typového listu. Předlohy A330 a A350 měly špatně vysoký kýl (poznalo se podle motorů 1,7 m a 0,4 m nad zemí), kýl je proto upravený a motory mají pod sebou asi 0,8 m.

**Odhad, ne měření:** A350-1000 je prodloužený A350-900 a má jen dvě osy na hlavní noze (skutečný má tři), výška prahů dveří, světla na křídle, motor u A330 je vždy Trent 700, u 787 GEnx, u A380 Trent 900.

**767-300:** předloha měla kratší rozpětí, užší rozchod a příďovou nohu asi o metr moc vpředu, vše je posunuté na míry výrobce. Řada oken je vyrobená znovu (předloha ji měla neúplnou a vedle malovaných oken). Nákladní verze `76F` má okna zaslepená; poznává se podle dopravce a gruzínské značky, protože data z vysílače obě verze nerozlišují. Nátěry: Delta, Austrian a DHL z předlohy, Geosky a Georgian Airlines bílé s nápisem podle fotek 4L-GED a 4L-MLG (bez znaku na kýlu). Odhad: vzdálenost příďové nohy od špičky, výška prahu dveří, dveře šachty příďové nohy. Nákladní vrata vpředu vlevo se neotvírají.

**Nátěry:** na vlastní délce mají nátěr z předlohy: TUI, LOT, KLM, British Airways, Lufthansa, Turkish, Virgin, American, Air Canada (787), Etihad a EVA (787-10), Korean, Delta, Asiana, China Eastern, Qatar, China Airlines, Air China, Air Transat, Hainan, Egyptair, Turkish (A330), Qatar, China Airlines, Delta, Finnair, Air France, Turkish, Singapore (A350), Emirates a Lufthansa (A380), Emirates, KLM, British Airways, Air France (777). Ostatní kombinace jsou přenesené z jiné délky nebo typu (`siroke_prenos.py`), třeba Korean na 787 a 777, Qatar na 787, Etihad na 787-9, Hainan na 787-9. Korean má starší nátěr s taegukem na kýlu. VietJet a Starlux mají jen barvy a jméno bez loga.

## ATR 72 a ATR 42 (leden 2027)
Předloha: FGMEMBERS/ATR72 (FlightGear, GPL v2), v `/tmp/wb/atr72b`. Staví se stejnou dílnou jako širokotrupá letadla (`siroke.py AT7 AT4`, nátěry `siroke_pec/patr.py` a `patr42.py`).

| typ | délka | rozpětí | rozvor | rozchod |
|---|---|---|---|---|
| ATR 72 | 27,17 (27,166) | 27,05 (27,05) | 10,77 (10,77) | 4,10 (4,10) |
| ATR 42 | 22,67 (22,67) | 24,57 (24,57) | 8,78 (8,78) | 4,10 (4,10) |

V závorce list výrobce (ATR 72-600 Factsheet, ATR 42-600 na skybrary.aero). Vrtule má průměr 3,93 m a motory jsou 8,10 m od sebe, i to sedí.

**Vrtule:** šest skutečných listů, v provozních otáčkách je vystřídá průsvitný kotouč (čtvrtá geometrie `vrtule`, materiál ve `stroj.js`). **Podvozek** se sklápí do boků trupu a vnější kolo zůstává zespodu vidět jako na skutečném letadle.

**ATR 42** je ATR 72 bez dvou kusů trupu (1,99 m před křídlem, 2,506 m za ním) a s kratším křídlem; nátěr se stříhá mezi okny, aby zůstala stejně velká.

**Odhad, ne měření:** vzdálenost příďového kola od špičky (1,70 m), výška prahu dveří, tlumiče hlavní nohy jdou svisle místo po oblouku. Dveře pro cestující jsou vzadu, proto k ATR nepřijíždí nástupní most. Řady 300, 500 a 600 se nerozlišují.

**Nátěry:** Air Serbia, Danish Air Transport a FedEx Feeder (i pro ASL Airlines Ireland) z předlohy, ostatní bílý trup s kýlem a jménem.

## Pohyb živých letadel (leden 2027)
Hlášení z vysílače říkají jen **kde a kdy** letadlo bylo. **Jak** se mezi tím pohybuje, počítá `nova/src/pilot.js`. Dřív se poloha mezi hlášeními dopočítávala přímo z nich, takže letadlo trhalo, skákalo a klouzalo bokem.

1. **Cesta.** Na zemi vede po síti os pojezdových drah (`public/geo.json`) a po ose dráhy, mezi hlášeními se hledá nejpravděpodobnější trasa. Kde čára chybí (vytlačení, najetí na dráhu), vede vyrovnaná křivka. Ve vzduchu je to hladká křivka, na finále a těsně po vzletu osa dráhy. U stání končí přesně na jeho ose (`live.stani` v `main.js`).
2. **Průběh.** Kdy je letadlo ve kterém místě cesty, určuje kubický splajn, který sedí na polohy i rychlosti a má co nejmenší trhnutí. Do zatáček se zpomaluje.
3. **Výška, příď a náklon.** Sestup 3°, podrovnání od 14 m, dosednutí asi 0,6 m/s, položení přídě za čtyři vteřiny; při vzletu rotace asi tři vteřiny před odlepením a plynulý přechod do stoupání. Náklon odpovídá rychlosti a poloměru zatáčky. Výška v posledních kilometrech před dráhou a prvních vteřinách po vzletu je naše, dál platí hlášená.
4. **Navázání.** S každým hlášením vznikne nový plán. Rozdíl proti tomu, co je vidět, se rozpustí polynomem, který drží polohu, rychlost i zrychlení. Čím větší rozdíl, tím déle to trvá.

Obraz běží **30 vteřin** pozadu (`ZPOZDENI` v `live.js`, dřív 15), aby plán věděl, kde letadlo dosedne a kam odbočí.

**Co hlášení umí za vylomeniny:** při rozjezdu a dojezdu nad 80 uzlů tvrdí vysílač, že letí (pozná se podle výšky, která se nemění; ta je zároveň chyba tlakoměru). Směr i rychlost bývají starší než poloha. Poloha na zemi chodí po 2 až 50 vteřinách. Zdroj adsb.fi občas 20 až 50 vteřin odmítá dotazy (429). Proxy (`api/traffic.js`) proto sáhne po adsb.lol, které ukazuje stejná letadla (odpověď má v poli `z` jméno zdroje). Kdyby mlčely oba: pojíždějící letadlo pak jede dál po čarách a zpomalí, rozjíždějící se letadlo dokončí vzlet, a až data přijdou, plynule se srovná.

**Zkouška:** `python3 nova/tools/pohyb/nahraj.py zaznam.jsonl 60`, pak `sh nova/tools/pohyb/zkouska.sh zaznam.jsonl 20 1001`. Na půlhodinové nahrávce z 1. 1. 2027 (18 letadel, 6 přistání, 10 vzletů): žádný skok, střední odchylka od hlášení 0,5 až 3,5 m, zrychlení při rozjezdu kolem 2,5 m/s², po výpadku dat nejvýš 5.

**Pro ostatní moduly:** živé letadlo má `o.z` (výška kol), `o.pitch`, `o.ba` (náklon, rad), `o.v`, `o.vr`, `o.gs`, `o.alt`, `o.gnd`, `o.rw`, `o.back`, `o.still`; `live.cil(o)` řekne, kam letadlo dojede a za jak dlouho; `live.trend(o)` zrychlení. `o.B` jsou surová hlášení, na kreslení se nehodí.

## Smysl pohybů
Kormidlo +1 znamená odtokovou hranu nahoru, klapky a sloty 0 až 1 ven, spoilery 0 až 1 nahoru. Platí vlevo i vpravo. U 737 bylo pravé křídlo a pravá výškovka do ledna 2027 opačně (pravá klapka jela nahoru), opravuje to `zrcadli()` ve `stavba.py`.

## Po změně modelu
1. `npm run nova`
2. `PORT=3111 node dev.mjs`, pak `python3 nova/tools/dalka/export.py` a `node nova/tools/dalka/dalka.mjs` (tvar do dálky sedí jen na přesně tentýž střední tvar)
3. `python3 nova/tools/dotyk/podhled.py` a `python3 nova/tools/dotyk/dotyk.py` (stín pod letadlem)

## Zvuk letadel
`nova/src/zvuk_letadel.js`. Od ledna 2027 bez nahrávek: zvuk se počítá ve Web Audio za běhu. Dřívější smyčky a střihy z terénních nahrávek byly tupé (nic nad 4 kHz), opakovaly se a neseděly na pohyb.

- **Zdroje:** šum proudu podle tahu, spalování, šum větráku, tón lopatek a jeho násobky, zubatý bzukot při vzletovém tahu (nadzvukové špičky lopatek), kompresor na volnoběh, drak s klapkami a podvozkem, obraceč, gumy při dosednutí, pomocná jednotka po zastavení. Každý motor je o půl procenta rozladěný. Vrtule mají tón listů a sekaný šum.
- **Typ motoru** (tabulka `E`): počet lopatek a otáčky dávají skutečný kmitočet tónu. LEAP-1A (3 856/min), LEAP-1B (4 397/min) a CFM56-7B (5 175/min) jsou z typových listů EASA a CAA, PW1100G je dopočtený z převodovky 1 : 3,0625. Ostatní otáčky, počty lopatek a všechny hlasitosti jsou zaokrouhlené obvyklé hodnoty, ne ověřené.
- **Cesta ke kameře:** zpoždění o vzdálenost (340 m/s) udělá Dopplerův posun samo. Druhý paprsek odražený od země vytváří klouzavé pruhy, vzduch ubírá výšky a poryvy čechrají hlasitost. Vpředu je víc slyšet větrák, vzadu proud.
- **Tah** řídí `chovani.js`: plný už před rozjezdem (z plánu letu), ve stoupání o něco menší, na sestupu kolísá jako s automatem, v podrovnání volnoběh, po dosednutí obraceč.
- Hrají tři nejhlasitější letadla. Nic se nestahuje (dřív asi 2,8 MB).
- **Vzor a zkouška:** `nova/tools/zvuk/letadla/zkouska.js` vykreslí zvuk do souboru přes skutečné `chovani.js`. Spektrum po oktávách a v čase je srovnané se skutečnými přelety (Minneapolis a Taoyuan, archive.org `aporee_55938_68200`, `aporee_37365_42790`, `aporee_37614_43061`). Rozdíl v pásmech 250 Hz až 4 kHz je při nejbližším průletu zhruba do 7 dB. Poslechem to ověřit umí jen člověk.

## Rodina A320 a 737: rozvinutí trupu (oprava 1. 1. 2027)
Výroba jedním příkazem: `nova/tools/letadla/a320.sh`.

- **Co bylo špatně:** osa trupu se počítala jen z pláště. Ten má v přídi díru na podvozek, osa v ní uskočila o 2,6 m nahoru a bok kolem předních dveří se na archu zmáčkl. Proto byl roztrhaný znak British Airways a chyběli jeřábi na Lufthanse. Teď se počítá i s dvířky podvozku (`R.plast` ve `vyroba.py`).
- **Střih na A319 a A321** (`preskladej` v `letadlo.js`) nesmí vést nápisem: `PAS` je výška spodního pásu podle dopravce, `REZ` místo střihu. easyJet má nápis na každém boku jinde, proto má tři čísla (levý bok, pravý před nápisem, pravý za ním).
- **Neutrální trup** je medián nátěrů, z nichž většina má logo Star Alliance. Maže ho `bezhvezdy` v `nater.py`.

## Dash 8-400 (leden 2027)
Předloha: FGMEMBERS/Q400 (FlightGear, GPL v2), v `/tmp/wb/Q400`. Staví se jako ATR (`siroke.py DH4`, nátěry `siroke_pec/pq400.py`).

| | model | list výrobce (dehavillandfield.com) |
|---|---|---|
| délka | 32,83 | 32,83 |
| rozpětí | 28,42 | 28,42 |
| výška | 8,34 | 8,34 |

Vrtule má průměr 4,11 m (skybrary.aero). Rozvor 13,75 m a rozchod 8,72 m jsou z předlohy, zdroj k nim nemáme.

- **Nátěry:** SkyAlps (SWU) je vlastní kresba podle fotek 9H-SOP na jetphotos.com (12274591, 12313399): poloha nápisů, barvy, tmavá záď a smrky sedí podle fotky, kulatý znak na kýlu schválně chybí a písmo je jen podobné. Luxair (LGL) je z předlohy. Ostatní dopravci mají bílý trup s názvem a barevným kýlem.
- **Bílé desky pod zadní částí trupu** nejsou chyba, skutečné letadlo je má také.
- **Most** se k Q400 nepřisune, práh dveří je moc nízko (`dock` v `main.js`: práh pod 1,5 m).

## Ukázka: jedna cesta od stání po stání

Změněno 1. 1. 2027 na zadání ROZHRANÍ. Dřív jezdily dvě nezávislé sady letadel, jedna od stání a druhá jen na dráze, a na křižovatkách mizely.

- **Perioda** je 21 minut, tedy tři kola po 420 s (`LOOP`, `KOLA`, `PERIODA` v `demo.js`). Obsluha, technika a lidé dál žijí v kole po 420 s, jejich časy se nezměnily.
- **Obsazení:** na stání 19 se střídá airBaltic, easyJet a Lufthansa, na stání 20 KLM, Ryanair a Smartwings. Pořadí je `poradi` v `CAST`. Letadlo odletí ve svém kole a vrátí se na konci druhého dalšího, mezitím na stání stojí ostatní dvě. Kdo je u stání na řadě, říká `uStani(c,T)`.
- **Čas letadla:** `cas(c,T)` je čas od začátku kola, ve kterém letadlo odlétá. Stání 19: vytlačení 150 s, start 401 s, dosednutí 987 s, zastavení 1252 s. Stání 20: 62, 306, 913 a 1182 s.
- **Jízda** (`jizda`): z trasy se spočítá rychlost podle oblouků, rozjezd nejvýš 0,8 m/s², brzdění 0,7 m/s², po dosednutí 1,85 m/s². Pojíždí se nejvýš 13 m/s, na stání 19 po D 14,5 m/s. Jsou to naše volby, ne naměřené hodnoty.
- **Trasa na stání:** z dráhy výjezdem D, po D kolem dráhy 06/24 k terminálu, obloukem na J a spojkou na J BLUE. Osy jsou z `geo.json`. Skutečné pojíždění se může řídit jinak, tahle cesta jen nikde nekřižuje dráhu a vede celá po betonu.
- **Mraz:** ze stání 20 se jede přes odmrazení (`odmCas`), takže teď mrznou všechna tři letadla z tohoto stání, ne jen KLM. Letadlo ze stání 19 počká u dráhy, dokud to před ním neodstartuje (`VOLNO`).
- **Mizí a objevuje se** pět kilometrů od terminálu ve vzduchu.
- Emirates a Lufthansa, které v ukázce dřív létaly jen na dráze: Lufthansa teď jezdí na stání 19, Emirates stojí u Terminálu 1 a nelétá.
- `runway.js` už žádná letadla neřídí, jen dráhu a světla.
- **Tahač na stání 19** je u letadla o 9 s dřív (`ck` v `provoz.js`), jinak se u A320 potkal s odjíždějícím pásem na kufry. `srazky.py 0 1260 .25` normálně i v mrazu (`snih&cover=4`, bez `svetlo`, to mráz vypne): 0 střetů.
- Otevřený seznam Letadla se v Ukázce obnoví, když se některému letadlu změní stav.

## Nátěry podle letového řádu (2. 1. 2027)
Porovnání s tabulí letiště (přílety 2. až 31. 1. 2027, typ letadla z detailu letu). Kreslí `malba.py` a `malba_si.py`, výsledek popisují `nova/src/natery_mal.js` a `natery_mal_si.js`. Zkušební snímky: `python3 nova/tools/letadla/plac.py ven.png A21N-THY B789-NOS ...`.

- **Přesměrované kódy** (`LALIAS`): TVF na Transavii, NOZ a NSZ na Norwegian (NAX), RYS na Ryanair. A220 Smartwings létá v barvách ČSA.
- **Přenesené z našich 737 (FlightGear, GPL v2):** Turkish, Pegasus, Jet2, KLM a kýl Transavie a Egyptairu na A320 a A321. Kýl Air Serbia na E190 je z ATR 72.
- **Vlastní kresba podle fotek na Wikimedia Commons:** SKY express (SX-TEC, SX-WEB), AJet (TC-LUR), Air Arabia (A6-ANR), Electra (LZ-EAH), Israir (4X-ABI), TUS (5B-DDO), HelloJets (YR-BMQ, A320 YR-HAB je celý bílý), Arkia (4X-AGK), Air Cairo (SU-BUQ), KM Malta (9H-NEH), Jazeera (9K-CBB), Volotea (EC-OEI), AZAL (4K-AZ141), Bulgaria Air (LZ-FBB), Brussels (OO-SBE), Eurowings (D-AEWS), SCAT (UP-B3727), Bluebird, Icelandair, Neos (EI-NEW), Starlux (B-58501), VietJet (VN-A810).
- **Co v nich schválně chybí:** znaky na kýlech vlastních kreseb. Písma jsou jen podobná. Zvláštní nátěry jednotlivých letadel neřešíme.
- **777F:** vysílá stejný kód jako 777-200LR (B77L), proto se B77L bere jako nákladní kromě dopravců v `OSOBNI77L`. Bez okének, jen přední dveře, poloha velkých vrat je odhad. Central Airlines (HLF): B-227H a B-227W jsou skutečně bílé s nápisem.
- **Bez nátěru:** dopravce PAP (Z9 z Kišiněva), fotku jsme nenašli.

## Regionální typy (2. 1. 2027)
CRJ900 (SAS z Kodaně), Beechcraft 1900D a Dornier 328 (Private Wings z Braunschweigu). Výroba jedním příkazem `nova/tools/letadla/regio.sh`, nastavení v `regio_cfg.py`, předlohy FlightGear (GPL v2): FGMEMBERS/CRJ700-family, b1900d, do328.

| typ | délka | rozpětí | výška | rozvor | rozchod |
|---|---|---|---|---|---|
| CRJ900 | 36,19 (36,24) | 24,75 (24,85) | 7,49 | 17,45 | 4,11 |
| Beechcraft 1900D | 17,54 (17,62) | 17,64 (17,64) | 4,72 | 7,39 | 5,27 |
| Dornier 328-110 | 21,10 (21,11) | 20,96 (20,98) | 7,24 | 7,31 | 3,27 |

V závorce obecně uváděné typové rozměry, v této várce jsme je proti příručce výrobce znovu neotevírali. Výška je na ně nastavená, rozvor a rozchod jsou z předlohy.

- **CRJ900:** předloha měla o 0,38 m nižší ocas, je natažený; příďová noha při vysouvání sjede o 0,35 m, aby trup stál vodorovně. Nůžky tlumičů se neohýbají. Nátěr SAS je starší stříbrný s modrým kýlem (EI-FPV).
- **Beechcraft:** okénka jsou nově oválná (předloha měla obdélníky). Čistá textura je z devíti nátěrů předlohy (pro každý bod druhý nejsvětlejší). Nátěr podle D-COCA.
- **Dornier:** nátěr podle D-CLAY a D-CREW.
- Zvuk: PT6 (čtyři listy, 1 700/min) a PW119 (šest listů, 1 300/min) jsou zaokrouhlené obvyklé hodnoty.
- Obsluhu u stání dostane jen CRJ900, malá letadla (do 27 m) ne. Most se k Beechcraftu a Dornieru nepřisune.

## Celý zimní řád (2. 1. 2027)
Prošli jsme všech 12 188 příletů z tabule letiště od 2. 1. do 27. 3. 2027 (`api.prg.aero/arrivals`, typ z detailu letu). Typ má uvedený 7 041 letů, 5 147 ho zatím nemá (dopravci ho u vzdálenějších letů ještě nenahlásili). Všech 30 typů z řádu má tvar, z 75 dopravců má každý aspoň jméno a barvy.

- **737-300 (B733):** 11 letů Jet2 z Leedsu. Vlastní tvar nemá, bere se tvar 737-700 (délka 33,4 proti 33,6 m), motory a křídlo tedy neodpovídají.
- **Polaris (PAP, Z9, Kišiněv):** nový moldavský dopravce, létá s A321 ER-PAG a pronajatým A320. Jak letadla vypadají, jsme neověřili, proto jsou bílá a jméno je jen na kartě.
- **Bul Air (BVL), Aeroitalia (AEZ), SkyUp (SEU):** jeden až dva lety na konci března, barvy jen podle loga na webu letiště, skutečný nátěr to není. Typ u Aeroitalie a SkyUp řád neuvádí.
- **Mimo tabuli:** nákladní lety (letiště uvádí pět pravidelných dopravců: Central Airlines, FedEx, Qatar Airways Cargo, Turkish Cargo, UPS), soukromé, vládní a vojenské. Ty jsme proti skutečnému provozu neporovnávali. Typ bez tvaru (například 757, A300, 747 nebo většina soukromých tryskáčů) se v modelu neukáže.

## Měření skutečného provozu (od 2. 1. 2027, na týden)
Tabule letiště nezná nákladní, soukromé, vládní a vojenské lety. Proto si web sám zapisuje, co u Ruzyně opravdu přistává a odlétá: časovaná úloha `provoz-zapis` (`vercel.json`, každé dvě minuty, `api/provoz-zapis.js`) vezme letadla z adsb.fi, která jsou na zemi do 3,5 km od středu letiště nebo ve vzduchu do 9 km a pod 3300 stop, a uloží je po dnech (`lib/provoz.js`). Výsledek je na `/api/provoz`.

- Ukládá se do Runtime Cache Vercelu, což není trvalé úložiště. Na týden to stačí, na stálý provoz by patřil Blob.
- Letadla bez vysílání polohy (část malých soukromých) vidět nejsou. Co přiletí a odletí mezi dvěma měřeními bez pojíždění, může utéct.
- „Návštěva“ je výskyt oddělený aspoň hodinou a půl ticha, letadlo stojící přes půlnoc se počítá v obou dnech.
- Po vyhodnocení úlohu z `vercel.json` zase vyndat.

## A220 Air France a ČSA (2. 1. 2027)
Dvě největší skupiny letů, které jely jen na bílém trupu s kýlem z A320 (Air France 227 letů za zimu, Smartwings v barvách ČSA 196). Oba nátěry jsou vlastní kresba v `malba.py` (`bcs-300-AFR`, `bcs-300-CSA`), Smartwings na A220 se dál převádí na ČSA.

- **Air France** podle F-HZUS (Commons: „Air France, F-HZUS, Airbus A220-300 (53210658583)“ a „Air France Airbus A220-300 (F-HZUS) @ HEL, September 2025“): tři modré pruhy a červený souběžně s náběžnou hranou kýlu, nápis vcelku s červenou čárkou (na pravém boku směrem k přídi), tmavomodré konce křídel. Chybí okřídlený koník u přídě a na motorech a kroužek hvězd na kýlu.
- **ČSA** podle OK-FYC (Commons: „SMARTWINGS CZECH AIRLINES AIRBUS A220-300 OK-FYC“, snímky 54531385434 a 54530322802): červený kýl s bílým zalomeným pásem, tmavomodrý nápis, červené konce křídel. Červený znak ČSA mezi dveřmi a nápisem schválně chybí.
- Šířky pruhů a tvar pásu jsou odměřené ze snímků, ne z výkresu, takže sedí na decimetry, ne na centimetry. Písmo je jen podobné.
- Konce křídel A220 nejsou zvláštní díl modelu, barví se podle vzdálenosti od osy (`detail(..., wx)` ve `stroj.js`), zatím jen u těchto dvou nátěrů. Swiss a airBaltic zůstávají, jak byly.

## Co ukázal skutečný provoz (2. 1. 2027, první půlhodina měření)
- **Condor létá do Prahy letadly Marabu** (ES-MBF pod znakem CFG7UV). Ta mají vlastní nátěr: celá bílá, přes okna velký tmavě zelený nápis. Nový nátěr `a320-MBU` je podle snímků ES-MBF a ES-MBB na Commons („Marabu, ES-MBF, Airbus A320-271N (54238356341)“, „Hamburg Airport Marabu Airlines Airbus A320-271N ES-MBB (DSC08908)“). Vlnka na kýlu a vlnky na zádi schválně chybí, písmo je jen podobné.
- **Dopravce podle imatrikulace** (`dopravce()` v `livery.js`): letadla, která létají pod cizím volacím znakem ve vlastních barvách. Zatím Marabu (ES-MB.) a Air Dolomiti (I-ADJ., dnes letěl za Austrian). Pravidlo se přidává jen tam, kde nátěr letadla známe.
- **Letadlo bez volacího znaku** (stojí a posádka ho ještě nezadala, dnes 2 z 23) bylo bílé beze jména. Teď se dopravce dohledá v rejstříku (`/api/ac`, pole `op`, zdroj adsbdb.com). Když ho rejstřík nezná, zůstane bílé.
- Bez tvaru zůstal Beechjet 400 (OK-ESC) a vrtulník EC135. Počkají na týdenní žebříček.
**2. 1. 2027, A380 Emirates v Ukázce:** Emirates létá do Prahy od 1. 10. 2026 zase s A380 (EK139 a EK140, regionpraha.cz, aeroroutes.com), proto v Ukázce na stání 16 stojí A380 místo 777. Cisterna stojí u A380 mezi vnitřním a vnějším motorem. Při přepnutí živě a Ukázka se zapomene, který most je u dveří, takže mosty zase přijedou. Číslo stání je naše volba, skutečné stání pro A380 jsme nedohledali.

## Vrtulník EC135, Kryštof 01 (2. 1. 2027)
První vrtulník. Měření provozu ho zachytilo hned první den: OK-BYA, volací znak KR01, typ `EC35`. Letecká služba Policie ČR má základnu přímo v Ruzyni (AIP: 50 05 37 N, 014 17 09 E) a sídlí na ní středisko letecké záchranné služby Kryštof 01 se stroji EC 135 T2 a Bell 412 (zdroj: policie.gov.cz).
- **Tvar**: model EC135 pro FlightGear (FGMEMBERS/ec135, autor Heiko Schulz, GPL v2). `nova/tools/letadla/vrtulnik.py` z něj vybere trup, sklo, kovové díly, hlavní rotor a zadní rotor v prstenci, posune ho na lyžiny a zapíše tvar, míry (`public/m4/vrt-ec135.json`) a nátěr. `vrt_glb.mjs` z toho udělá dva tvary, zblízka 93 kB a z dálky 43 kB. Vysoké lyžiny jsou z předlohy, policejní stroje je mají.
- **Nátěr** (`public/m4/vrt-ec135.webp`, 2048×1024, 55 kB) je namalovaný podle snímků na Commons „K01 duben 2008.jpg“ (OK-BYA) a „Eurocopter EC135 T2+ (Policie ČR OK-BYD).jpg“: modrý trup, stříbrný pás po boku, bílá špička kýlu a koncové desky, bílé POLICIE nad zadními dveřmi, znak letectva na ocasním nosníku, šedé lyžiny. Imatrikulace se píše až v aplikaci (červená s bílým obrysem na kýlu), takže každý stroj nese tu svou.
- **Rotor** se točí proti směru hodin při pohledu shora (Airbus Helicopters, Information Notice 3540 pro EC135). V otáčkách se kreslí jako na filmu: listy zprůsvitní a přes ně leží šedý kotouč.
- **Pohyb** (`vrtulnik()` v `live.js`): vrtulník nejezdí po pojezdech a nepotřebuje dráhu, takže ho neplánuje `pilot.js`. Letí rovnou mezi hlášenými polohami, vyhlazenými pružinou. Umí viset, stoupat svisle a otočit se na místě; náklon bere ze zatáčení, sklon ze zrychlení (při rozletu skloní příď, při dobrzdění ji zvedne). Rotor se roztočí čtvrt minuty před vzletem, protože obraz běží o půl minuty pozadu a vzlet je vidět dopředu. Po dosednutí běží ještě asi minutu a pak dobíhá.
- **Zvuk** jde přes stejnou cestu jako vrtulová letadla (`userData.motor`, listová frekvence 26,3 Hz, tedy 4 listy při zhruba 395 otáčkách za minutu; otáčky jsou z hlavy, neověřené). Je to odhad poskládaný z toho, co aplikace umí, ne nahrávka EC135.
- **Co je odhad nebo chybí**: výška 15 m a rychlost 1,5 m/s, pod kterými se stroj bere jako stojící na zemi (tlaková výška chodí po 25 stopách, přesněji to nejde); šířky pruhů a místo nápisu jsou odměřené ze snímků; písmo je jen podobné; policejní znak na dveřích, reflektor, naviják a kamera pod přídí chybí. Stín dotyku je obyčejná měkká skvrna, ne spočítaný z tvaru. Na stání ani k mostu se vrtulník neřadí a obsluha k němu nejezdí. Ostatní typy vrtulníků (Bell 412, EC145, AW139) zatím tvar nemají a nekreslí se.
- Zkouška: `python3 nova/tools/letadla/plac.py ven.png EC35-LSP`.
