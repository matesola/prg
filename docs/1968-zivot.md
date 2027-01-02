# Květen 1968: život (vlákno ŽIVOT)

Stav 2. 1. 2027: **zapojené v epoše**. U každého ze čtyř stání probíhá obrat: schody, skříň, zavazadla, cestující, mechanik. Za zábranou stojí návštěvníci. Dnešní letiště z toho nenačítá nic.

## Jak to funguje
Pobyty se neberou z řádu, ale z nepřetržitého provozu LETADEL (`provoz68.js`): letadlo stojí 341 až 364 vteřin a za tu dobu se stihne celý obrat. Je to zhuštěné, skutečný obrat trval desítky minut (režie).

Každý stroj i člověk má svoje odstavné místo a po práci se tam vrátí, na ploše se nic neobjevuje ani nemizí. Výjimky: cestující vcházejí do budovy a do letadla, a kufry se u budovy po jednom skládají a nakládají (třídírnu nevidíme).

| Soubor v `nova/src/ruzyne1968/` | K čemu je |
|---|---|
| `plocha.js` | kdo kdy kam jede. Čistý výpočet, `plocha(t)` vrátí stroje, lidi, kufry a dveře v čase `t` |
| `obrat.js` | stavebnice: schody, cesty, souprava za plošinou, podávání kufru z ruky do ruky |
| `technika68.js` | modely podle F1 a `Park` (všechny kusy jednoho druhu jedním voláním) |
| `zivot.js` | `zivot68(D, group, letadla, misto)`: kreslení, lidé, návštěvníci, dveře letadel, zdroje zvuku, `PUVOD` |
| `vstupy.js` | vybraný okamžik s datem nad smyčkou: přistání Il-62 2. 5. 1968 v 17.52, adresa `?rok=1968&vstup=il62` |
| `kontakty.js` | dveře, prahy a podvozek z výrobních listů LETADEL |
| `rad.js`, `data/pohyby.json`, `data/udalost.json` | řád pro tabuli a vzpomínky, scénu neřídí |

## Pro ostatní
- **ROZHRANÍ:** `__n.e68.zivot.puvod` má dvě věty, co je doložené a co je režie. Patří k popiskům epochy.
- **LETADLA:** dveře otvírá ŽIVOT přes `userData.dvere(i, 0 až 1)`, číslo podle pořadí v poli `kontakt.dvere`.
- **KULISY:** obsluha počítá s volným pásem mezi zábranou a 57 m od průčelí, s odstavnými místy u s 12 až 50 a 149 až 185 a s místy pro soupravy u budovy (s −76, 44 a 91, q 11 až 22). Když tam něco přibude, napište.

## Obrat (vteřiny od zastavení)
| Kdy | Co |
|---|---|
| 8 až 30 | skříň, schody k dveřím, otevřou se dveře |
| 34 | výstup předními dveřmi |
| 52 | vykládka 12 kufrů, souprava k nim couvá rovně zepředu |
| 143 | nástup zadními dveřmi (kde jsou jen jedny, těmi samými), vždy až po výstupu |
| asi 185 | druhá souprava, nakládka 12 kufrů (Caravelle a spol. na A1 jen 8). Jeden je červenohnědý, ten se dá sledovat celou cestu |
| 90 před odjezdem | zavřou se dveře, odjedou schody, soupravy a skříň, mechanik vezme klíny |

Na A1 a B1 k tomu patří dvojice souprav z fotografie: jedna odváží kufry z Caravelly, druhá čeká naložená na Tupolev. U Tu-104 na B1 je i vysokozdvižný vozík a světlý vůz.

## Veřejná strana (`mesto.js` výpočet, `auta68.js` modely)
Autobus linky 119 objede každých 7 minut: přijede od města, vystoupí z něj 8 lidí, nastoupí 9 předními dveřmi po jednom, odjede. Před výpravnou stojí 25 aut, další občas přijede nebo projede, u vchodu čeká tmavý sedan.

- **Doložené:** linka 119 tu měla v květnu 1968 konečnou (na novou odbavovací budovu jezdí až od 4. 7. 1968, dopravniwebovka.cz). Karosa ŠM 11 č. 5035, tabule „Stanice autobusů“ na červeném sloupku, široké dlážděné nástupiště a vůz čelem k městu: snímek z Archivu DP, asi 1966. Na něm jsou i rozmístění dveří, trojdílný transparent a dělené čelní sklo. Rozměry vozu 10 985 × 2 500 × 2 985 mm (imhd.sk). Auta a jejich šikmé stání: snímek výpravny ze 60. let (Škoda 1000 MB, Octavia, Tatra 603, malý Fiat nebo Zastava, tmavý velký sedan u vchodu).
- **Odhad:** rozvor autobusu 5,55 m, přesná poloha zastávky, tmavý sedan jako Volha, rozměry Tatry 603, Fiatu a Volhy (katalogové, neověřené), barvy aut (snímek je černobílý), druhá řada stání. Tvary aut jsou zjednodušené, poznat má být typ na dálku, ne detail zblízka.
- **Režie:** interval 7 minut (jízdní řád z května 1968 nemáme), počty lidí a aut, jejich cesty a časy. Značky aut z fotografií nepřenášíme. Nákladní Praga ze snímku chybí.

## Co je doložené, co odhad a co režie
- **Z fotky F1:** co u letadel stálo, kde zhruba, tvar a barvy. GSE06 je zřetelně vysokozdvižný vozík. Stroje u zavazadel jsou plošinové vozíky se stojícím řidičem. Skříně GSE07 a GSE08 vypadají na jeden typ, maják na střeše ukazuje na vlastní pojezd.
- **Odhad:** rozměry techniky, vlastní pojezd schodů a skříně, zvedání ramene schodů.
- **Režie:** trasy, pořadí, minuty, počty lidí, návštěvníci a to, odkud kdo vychází.
- Tahač, cisterna a autobus na ploše nejsou, podklad k nim pro tuhle plochu nemáme.

## Lidé a oblečení
**Prameny.** F1 (Míla Daniel, květen 1968) pro barvy obsluhy. Pro zbytek 21 snímků Marie Šechtlové z letiště Ruzyně v archivu Šechtl a Voseček: https://sechtl-vosecek.ucw.cz/en/cml/dir/Ruzyne_airport.html. Archiv u nich nemá rok. Jsou z let, kdy létal Il-18 OK-PAE a v pozadí stály jeřáby, počasí je letní. Všechna práva vyhrazena, slouží jen jako předloha, do stránky nepatří.

| Co | Odkud | Jistota |
|---|---|---|
| obsluha u vozíků šedá, u schodů bílá, u podvozku šedohnědá, tmavé boty | F1 | barvy doložené, přiřazení k profesím je výklad jedné fotografie, střih odhad |
| čepice se štítkem (řidiči, nakladači, muž v bílém u zdroje) | nfilm2991, 2998, 3004 | doložené, jen ne pro květen 1968; kolik mužů ji má, je režie |
| část nakladačů ve světlé košili a tmavých kalhotách | nfilm2991, 2998 | doložené (tam kostkovaná košile) |
| návštěvníci v košilích, šatech po kolena, bekovka, kluk v pruhovaném tričku | nfilm2997, 3006, 3007 | doložené, léto |
| opření o zábradlí, ukazování na letadlo | nfilm2990, 2997 | doložené postoje |
| obleky s kravatou, aktovky, podíl mužů a žen, počty | nic | odhad a režie |

Prvních deset dní května 1968 měla Praha ve 14 hodin 12 až 22 °C (ČHMÚ), snímky jsou z teplejšího dne. Kabáty a klobouky na nich nejsou, proto nejsou ani u nás.

**Soubor.** `public/nova/r68/lide.{bin,webp}` (1,0 MB, stahuje se až s rokem 1968): 7 postav ve třech úrovních podrobnosti, 12 společných pohybů, podávání kufru a dva nové postoje. Epocha už dnešní `/m4/lide` nečte. Čepice, bekovka, kabelka a fotoaparát jsou v `odev68.js`. Kluk je zmenšený dospělý s poměrně větší hlavou, dětská postava ve stavebnici není.

**Výroba.** V `/tmp/lide`: stavebnice humanforge do `hfr`, `npm i three@0.180 esbuild meshoptimizer sharp fflate`, `esbuild hfr/src/human/index.ts --bundle --format=esm --platform=node --external:three --outfile=hf.mjs`, `tools/lide/postavy.mjs` a soubory z `tools/ruzyne1968/lide`, pak `bash vse.sh`. Oblečení MakeHuman a komunitní balíky, vše CC0.

## Il-14: kufry po schodech
Nákladová dvířka jsou vlevo za křídlem, práh 2,92 m (míra LETADEL z modelu). Ze země se tam kufr nepodá. Dva muži proto nosí po jednom kufru v ruce po druhých nízkých schodech: 6 ven, 6 dovnitř, pro každý směr jedna souprava u paty schodů. **Celé je to režie**, doklad o nakládání Il-14 v Ruzyni nemáme. Kód: `nosici` a `nosic` v `plocha.js`.

## Zvuk
V epoše je slyšet jen to, co je vidět: letadla (LETADLA) a stroje, které jedou. Žádný dnešní ruch, hlášení ani pípání při couvání. Plošinové vozíky mají spočítaný elektrický hukot, ostatní dnešní nahrávku motoru. Schody motor slyšet nemají, pohon z fotky nepoznáme. Autobus a projíždějící auta mají dnešní nahrávku motoru, dobovou nemáme. Hrom k bleskům platí pro obě epochy (`zvuk.js`, `hrom`).

## Zkoušky
- `node nova/tools/ruzyne1968/plocha.mjs 42`: dvakrát všechny kombinace typů (7 hodin provozu po půl vteřině). Hlídá srážky strojů mezi sebou, s lidmi, s podvozkem, s vrtulemi a s jedoucími letadly, lícování schodů, skoky, otočky na místě a nástup až po výstupu. S druhým číslem jde krok zjemnit: `21 .25`.
- `node nova/tools/ruzyne1968/mesto.mjs`: veřejná strana, srážky autobusu a aut mezi sebou, se stojícími auty, lampami, stromy a lidmi, skoky a otočky na místě, lidé v sobě.
- `node nova/tools/ruzyne1968/rad.mjs`: zkoušky řádu ze zadání.

## Otevřené
- Na snímcích nfilm2991 a 2998 stojí u Il-18 jeden nakladač na voze a podává kufr rovnou do dvířek. U nás stojí oba na zemi. Kufry tam jdou i ve velké dřevěné bedně na kolech.
- Lavičky, truhlíky s květinami a kulatý výklenek terasy, odkud lidé koukali, zatím chybí (KULISY).
- Široké schody pro Il-62 podle P11 jsou zjednodušené.
- Na telefonu neměřeno.
