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

## Co je doložené, co odhad a co režie
- **Z fotky F1:** co u letadel stálo, kde zhruba, tvar a barvy. GSE06 je zřetelně vysokozdvižný vozík. Stroje u zavazadel jsou plošinové vozíky se stojícím řidičem. Skříně GSE07 a GSE08 vypadají na jeden typ, maják na střeše ukazuje na vlastní pojezd.
- **Odhad:** rozměry techniky, vlastní pojezd schodů a skříně, zvedání ramene schodů.
- **Režie:** trasy, pořadí, minuty, počty lidí, oblečení, návštěvníci a to, odkud kdo vychází.
- Tahač, cisterna a autobus na ploše nejsou, podklad k nim pro tuhle plochu nemáme.

## Zvuk
V epoše je slyšet jen to, co je vidět: letadla (LETADLA) a stroje, které jedou. Žádný dnešní ruch, hlášení ani pípání při couvání. Plošinové vozíky mají spočítaný elektrický hukot, ostatní dnešní nahrávku motoru. Schody motor slyšet nemají, pohon z fotky nepoznáme. Hrom k bleskům platí pro obě epochy (`zvuk.js`, `hrom`).

## Zkoušky
- `node nova/tools/ruzyne1968/plocha.mjs 42`: dvakrát všechny kombinace typů (7 hodin provozu po půl vteřině). Hlídá srážky strojů mezi sebou, s lidmi, s podvozkem, s vrtulemi a s jedoucími letadly, lícování schodů, skoky, otočky na místě a nástup až po výstupu. S druhým číslem jde krok zjemnit: `21 .25`.
- `node nova/tools/ruzyne1968/rad.mjs`: zkoušky řádu ze zadání.

## Otevřené
- Il-14 má nákladový prostor vlevo, zatím stojí bez vozíků.
- Oblečení obsluhy je z dnešních střihů obarvených do šeda a bíla, chce to vlastní kombinézu a boty.
- Karosa ŠM 11 patří před budovu (T2, T3), chybí. Široké schody pro Il-62 podle P11 jsou zjednodušené.
- Na telefonu neměřeno.
