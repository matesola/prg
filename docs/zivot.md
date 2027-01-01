# Život letiště

Technika, lidé a provoz na ploše. Jak to běží uvnitř, popisuje `nova.md` (Pozemní technika). Tady je, co je doložené, co je odhad a co se změnilo.

## Kolo 1: technika (1. 1. 2027)

### Doložené
| Co | Z čeho to víme |
|---|---|
| Catering: bílá skříň, modrý nápis dnata, tmavé nůžky, na jednom voze červenobílá šachovnice | fotky dnata z odbavení China Airlines a Asiany v Praze (content.presspage.com). V Praze jezdí Alpha Flight a.s. ze skupiny dnata. |
| Do letadel tankují Czech Airlines Handling a L.M. Czech Republic | seznam dodavatelů na prg.aero a Letecká informační příručka |
| Cisterna je tahač s návěsem. Jedna bílá s červenou linkou | czechairlineshandling.com, Plnění letadel |
| Druhá bílá s pruhem oblohy a tabulkou JET A-1 | fotka v článku novinky.cz 40573253. Provozovatele fotka neuvádí, proto na voze žádné jméno není. |
| Menší odmrazovač je Safeaero 220 | Czech Airlines Handling, tisková zpráva z 22. 6. 2016 (kabina do 16 m, tryska do 22 m). Stav 2020: čtyři Safeaero a dva Vestergaard Elephant Beta u Czech Airlines Handling, sedm Elephant Beta u Menzies (S. Straková, drepo.uniza.sk). |
| Transporter je T5 | fotky z ruzyňské plochy |
| Vozidlo v jiné barvě než žluté, oranžové, červené nebo žlutozelené musí mít šachovnici nebo šikmé pruhy | SafetyBrief 90 (2021), prg.aero |

### Odhad
- Rozměry cisteren (souprava 16 m, rozvor tahače 5,2 m) jsou odečtené z fotek podle velikosti kol. Skutečná souprava Czech Airlines Handling je nejspíš delší.
- Tvar Safeaera je z fotek a z udané výšky, ne z výkresu. Nátěr a nápis na něm jsou podle ostatních vozů firmy.
- Nápisy jsou obyčejným písmem. Loga firem nekreslíme.
- Šachovnice je na všech vozech cateringu, na fotkách ji s jistotou vidíme jen na jednom.

### Naše režie
- Která cisterna přijede ke kterému stání: lichá stání vůz s oblohou, sudá Czech Airlines Handling.
- Safeaero stojí odstavené západně od stání 20 místo druhého velkého odmrazovače. Skutečné místo neznáme.

### Jak to funguje
- Návěs jede za tahačem přes točnu (`souprava` v `cesty.js`: vůz bez oje). Otočí se před křídlem a stojí přídí k silnici, aby mohl odjet popředu. Hadice vede od zádi návěsu k plnicímu hrdlu v křídle.
- Kdo u letadla stojí déle než 20 vteřin, zhasne reflektory a nechá maják.
- U širokotrupých stála cisterna v řadě plošinek s kontejnery. Posunula se za ně.
- Delší souprava si vyžádala nové posuny programů: `FAZE` a `POSUN` z `faze.py`, odjezdy průjezdných vozů ze `sloty.py`.

### Výroba
`predlohy.py`, `napisy.py`, `sestav.mjs`, pak vždy `nova/tools/dalka` (tvary do dálky) a `nova/tools/dotyk` (stíny). `podhled.py` od přechodu na kreslení po dávkách vozy neviděl a stíny vozů se jen opisovaly ze starého archu. Opraveno, teď je změří znovu.

### Co zbývá
- SCHOPF v modelu je F160, letiště má i menší F70.
- Nakladač neodpovídá doloženému TREPEL Champ 140.

## Kolo 2: rytmus, počasí a chování lidí (1. 1. 2027)

### Doložené
| Co | Z čeho to víme |
|---|---|
| V noci (22 až 6) je na hodinu asi čtvrtina denních pohybů: 341,8 za den, 41,8 za noc | Zpráva o hlukové situaci za rok 2025, caa.gov.cz |
| Při bouřce do pěti kilometrů se odbavení hned přeruší a lidé se schovají | časopis oddělení bezpečnosti Letiště Praha, uzpln.cz (23. 1. 2023) |
| Když sněží, jezdí technika na úklid nepřetržitě | TN.cz, manažer údržby ploch |
| Odmrazuje se na místech 1 až 6 (pojezdovky Z a AA, stání 50 a 51, 58, 62 a 63); na pojezdovce J u stání 53 a 54 jen výjimečně | Letecká informační příručka, LKPR AD 2.20.8 |
| Odmrazuje se s běžícími motory těsně před vzletem, tři až pět minut, nejčastěji mezi 0 a −5 °C; kapalina má aspoň 60 °C | S. Straková, A. Kazda (Žilinská univerzita, 2020); Novinky.cz 40058578 |
| Poslední trolejbus 59 z letiště 23.32, první z Veleslavína 5.13 | cestujlevne.com, jízdní řád se může změnit |

### Odhad
- Rozložení provozu uvnitř noci (`HODINY` v `rytmus.js`). Doložený je jen průměr osmi nočních hodin, který z něj vychází.
- Mráz pro odmrazování: od 0 do −12 °C nebo když sněží.
- Dveře haly Terminálu 2 na estakádě a dveře pro personál v přízemí prstů.
- Barva a hustota mlhy z trysek.

### Naše režie
- **Noc:** část letadel stojí bez obsluhy, po ploše jede jen pár vozů, na silnicích je méně aut, trolejbus po půl dvanácté nejezdí. Ráno od páté se to rozjíždí.
- **Naživo** se program u letadla, které už jednou obsloužené stojí dál, rozjede jen občas. Dřív se opakoval každých sedm minut celou noc.
- **Bouřka** (v hlášení TS, ne VCTS): nový program se nerozjede, rozjetý doběhne. Ve skutečnosti se odchází hned.
- **Sníh:** dva vozy na ploše vystřídá sypač s pluhem. Pod střechou budov od radlice nic nelítá. Auta jedou pomaleji.
- **Déšť:** část lidí na zastávce má deštník.
- **Odmrazování v Ukázce:** odlétající 737 zastaví na pojezdovce J u stání 53 a 54, dva vozy ošetří ocas a křídla. Trvá 72 vteřin. Místo jsme vybrali, protože je na dohled. Naživo vozy jen čekají, skutečná odmrazovací místa jsou zatím mimo naši techniku.

### Co se opravilo na lidech
- Cestující v mostech měnili za chůze oblečení a skákali: postavy se přidělovaly podle pořadí, ne podle člověka.
- Parta u letadla se zjevovala na ploše a mizela. Teď přichází a odchází dveřmi v přízemí, na služební silnici dává přednost vozům.
- Kužely po pravé straně se objevovaly samy. Teď je rozmístí navigátor a před odletem je oba zase sesbírají.
- Tankista vystoupí z kabiny, dojde k hrdlu a teprve pak je natažená hadice. Řidič mezitím za volantem nesedí.
- Lidé před terminály chodili sem a tam přes čekající. U Terminálu 1 teď nastupují do trolejbusu, vystupují z něj a jdou k hale; u Terminálu 2 chodí mezi auty a halou.

### Kontrola
`nova/tools/lide/chovani.py OD DO KROK [parametry] [změny ruchu]` projede smyčku a hlásí člověka ve voze, dva lidi v sobě, zmizení na ploše a příliš rychlý přesun. Výsledek po tomhle kole: ve voze 0. Zůstává pár okamžiků, kdy se dva lidé těsně minou, a technik u vytlačovaného letadla jde až 4 m/s, protože vytlačování je zhuštěné.
`srazky.py` bere parametry adresy, třeba `"cover=4&snih"`.

## Kolo 3: drobná překvapení (1. 1. 2027)
Nikde se neohlašují a nic se za ně nesbírá. Tower Mode si na ně přejede, když nic nelétá (každý druhý klidný záběr).

| Co | Kdy | Co je doložené | Co je naše |
|---|---|---|---|
| Sokolník s dravcem na ostrůvku mezi pojezdovkami G a J | ve dne za sucha; v Ukázce vždy, naživo jen některé půlhodiny | letiště hlídají sokolníci přes 40 let, jezdí autem s dravcem na ruce, loví ptáky a hlavně zajíce (TN.cz, 8. 12. 2019) | místo, vzhled auta a druh dravce |
| Tři zajíci na stejném ostrůvku, utíkají před hlukem | když tam není sokolník | zajíci na letišti jsou, viz výš | místo a chování |
| Psovod s ovčákem v košíku před Terminálem 2 | pořád, kromě bouřky | 13 psovodů, belgičtí a němečtí ovčáci, chodí veřejnými i neveřejnými prostory, mají košík (Novinky.cz 40004648) | trasa, barva vesty |
| Fotografové na obou valech, dítě zamává | ve dne, za deště jen někdo | valy pro fotografy u Kněževsi a Hostivice (prg.aero, planes.cz) | kdo tam zrovna stojí |
| Vodní slavobrána | jen Ukázka, při každém příletu airBalticu (jednou za 21 minut), v mrazu a v noci ne | v Praze vítala například A380 Emirates a první let z Filadelfie (ct24.cz, eurozpravy.cz) | že ji dostane airBaltic, a že zrovna na pojezdovce J |
| Pilot obejde před odletem letadlo | asi u poloviny stojících letadel v Ukázce a naživo u těch, co stály už při načtení | běžný postup, pražský zdroj k tomu nemáme | trasa jen po levé straně, vpravo se nakládá |

`drobnosti.js` řídí všechno, `zvirata.js` má vlastní tvary psa, zajíce a dravce (každé zvíře jedno volání, dál než pár bodů na obraze se nekreslí). Slavobrána používá stejnou mlhu jako odmrazování (`sprej.js`), obojí naráz nikdy neběží.

## Kolo 4: život v terminálech a pořadí výstupu a nástupu (1. 1. 2027)
Uvnitř budov jsou lidé. Zdálky se nekreslí ani nepočítají, objeví se, až když má člověk na obraze aspoň 30 bodů, tedy asi z 90 metrů. Modul `haly.js`, cesta mostem zůstala v `personal.js` (`Most`).

### Oprava: lidé vystupovali a nastupovali zároveň (našel Máťa)
- U krátkého odbavení (stání 19 a 20 v Ukázce) začínal nástup v 62. vteřině, ale poslední vystupující v tu chvíli teprve vyšel z letadla a most je dlouhý 30 až 50 vteřin chůze. Totéž dělal trolejbus 59: vystupovalo se i nastupovalo naráz.
- Teď čas nástupu počítá `poradi()` z délky mostu: nástup začne, až když poslední vystupující z mostu odešel. U krátkého odbavení jsou to dvě malé skupiny, na víc není čas. U trolejbusu se nastupuje, až když všichni vystoupili.
- `haly.py` to hlídá v každém snímku (řádek `NARÁZ`).

### Co je uvnitř
| Kde | Co se děje |
|---|---|
| Odletová hala Terminálu 2 a 1 | otevřené přepážky s obsluhou a frontou, příchod od dveří, odchod průchody v zadní stěně |
| Čekárny prstů A, B, C a D | lidé na sedačkách, před nástupem se zvednou, postaví do fronty, projdou kolem obsluhy a **ten samý člověk** jde mostem do letadla; vystupující odcházejí chodbou do terminálu |
| Spojovací hala | pár lidí u velkého skla se dívá na plochu |
| Stará hala Terminálu 1 | čekající a proud od průchodů k východům |
| Kryté chodby k mostům (prsty A, B a D) | lidé v nich dřív chyběli, objevovali se až u rotundy |

V noci je skoro prázdno (`ryt.p`), za bouřky a v klidu na stání se nenastupuje. V úseku prstu C, kde ikarie zhasla světla, nikdo nesedí.

### Doložené
- Terminál 2 má společnou bezpečnostní kontrolu v odletové hale, Terminál 1 až u jednotlivých východů (prg.aero; Letiště do kapsy, červen 2026).

### Naše režie a odhad
- Které přepážky mají otevřeno, délka front, trasy, kde kdo sedí, stejnokroj obsluhy. Rozmístění pultů, sedaček a průchodů je z vnitřků v `terminal.js`, `pier.js` a `t1.js`, ty jsou samy odhad.
- Tmavé průchody na koncích chodeb jsme přidali, aby lidé neodcházeli do zdi.
- Skutečná čísla východů neznáme, proto je Tower Mode neuvádí.

### Jak to drží pohromadě
- Každý člověk je funkce času, nic se neukládá. Sedačky prstu C počítá `haly.js` stejným losem jako `pier.js` (semínko 5). **Kdo změní sedačky, pulty nebo sloupy ve vnitřcích, musí změnit i souřadnice v `haly.js`** a pustit `haly.py`.
- Postavy pro mosty a haly se půjčují ze společné zásoby 200 lidí (`Zasoba`). Posledních 330 míst v dávce lidí je jen pro ně, party u letadel je nesní.
- Sedící jsou složení z nahraných póz (`sedici()` v `lide.js`): nohy a trup řidiče, ruce v klíně nebo telefon.
- Světlo haly dostávají lidé číslem `sv` (`lide.js`), jinak by v rozsvícené čekárně byli černí.

### Kontrola
`nova/tools/lide/haly.py OD DO KROK [parametry]` projede smyčku z dvanácti míst: výstup a nástup naráz, člověk v nábytku, skok, zjevení a zmizení uprostřed místnosti. Výsledek: naráz 0, v nábytku 0, skok 0.

### Co zbývá
- V chodbě se dva lidé občas na okamžik prolnou, když jeden druhého předchází.
- Když naživo letadlo odjede, čekající u jeho východu zmizí naráz s ním.
- Při největším náporu (kamera přímo mezi dvěma nastupujícími lety) zásoba postav krátce dojde a někdo se objeví až kousek za průchodem.
- Dětí je málo a nikdo netlačí vozík.

### Měření na iPhonu a co z něj vzešlo (1. 1. 2027, otisk 75946eb)
Rozložený iPhone Duo, 951 × 537 bodů: noc 56, déšť 56, Aviatická 42, val 44, přelet 35, celé letiště shora 32 snímků za vteřinu. Lidé 1,2 ± 1,1 ms, vozy 1,8 ± 0,4 ms, mosty 1,5 ± 0,6 ms ze 44 ms.
- Celé letiště shora je nejhorší záběr, ale život za to nemůže: kreslení 270 před ním (b3899d1), 279 dnes, trojúhelníků méně (emulace, stejný záběr). Z tohohle pohledu se žádný člověk nekreslí.
- Měření tehdy nemělo záběr zblízka u terminálu. Přibyly scény `U skla` a `Hala T2` a cena lidí za sklem.
- Lidé pod střechou nevrhají stín (`bez` v `davka.js`) a za sklem mají hrubší tvar. U skla čekárny 0,88 M trojúhelníků → 0,67 M (před životem v terminálech 0,65 M), kreslení 200 → 178.
- `volno()` v `provoz.js` se ptá jen na okolí vozu, předpověď poloh se v Ukázce nepočítá a naživo jen každý třetí snímek. Výpočet provozu na zemi klesl zhruba o 40 %.

### Druhé měření na iPhonu (1. 1. 2027 v 15.55, otisk 0a3f806, na výšku 669 × 819)
- U skla 44, hala Terminálu 2 40, celé letiště shora 38 snímků za vteřinu. Lidé za sklem 0,2 ± 1,7 ms, tedy pod hranicí měření. Vozy 1,7 ± 0,7 ms, mosty 0,7 ± 0,3 ms.
- S prvním měřením se dá srovnat jen cena při pevné kvalitě: celé letiště 44,3 → 42,1 ms. Snímky za vteřinu srovnat nejdou: poprvé běželo celé letiště na stupni 2, teď na stupni 4 (nejnižší), a displej byl otočený jinak.
- Úspora ve výpočtu provozu se na telefonu neprojevila čitelně: měří se po celých milisekundách.
- Řádek `a bez země, zbývá obloha` (24,5 ms) není skutečná cena oblohy. Když zmizí zem, počítají se kopce na obzoru i pod ním, kde je jinak zakrývá zem. Skutečná cena oblohy je 1,3 ms.

## Kolo 5: klidné chování na ploše (1. 1. 2027)
Podnět: vedoucí odbavení u zdroje v pětivteřinové smyčce vytahovala telefon, mrskla s ním a zase ho schovala.

- **Příčina:** pohyby `telefon`, `ceka` a `ceka2` byly nahrávky herců, kteří přehrávali (zvedání pevné linky ze stolu, vyhlížení autobusu s předklonem a rukou nad očima). Dělal to každý, kdo zrovna nepracoval.
- **Nové postoje** (`nova/tools/lide/klid.py`): čtení telefonu, hovor u ucha, ruce složené před sebou, ruce podél těla s rukou v bok, prohlížení letadla, focení (spotteři) a klidná obsluha panelu. Základ je nahraný klidný stoj, hlava a paže jsou složené ručně. Smyčky mají 11 až 16 vteřin (focení 4).
- **Střídání:** kdo čeká, postoje střídá (`stridej()` v `personal.js`), každý s jiným posunem. Bagážníci stojí k sobě, ne zády. Pilot při obchůzce kouká na letadlo.
- **Vedoucí odbavení** stojí před přídí s výhledem na letadlo a dál od zdroje. U odlétajících letadel zůstává vlevo, kde nepřekáží tahači.
- **Postavy zblízka:** kůže pod vlasy ustoupila dovnitř, takže neprosvítá v plackách. Pracovní oděv je volnější a boty mají objem.
- **Kontrola:** `postoje.mjs` hlásí, kdo kouká do zdi. Zůstávají bagážníci, kteří chvíli stojí u soupravy, se kterou pracují. `chovani.py`: na ploše ve voze 0, dva lidi v sobě 0.

`klid.py` potřebuje jako vstup soubor z `lod.mjs`, poslední je v gitu: `git show 4bb7b49:public/m4/lide.bin > /tmp/lide0.bin`, potom `python3 -I nova/tools/lide/klid.py /tmp/lide0.bin public/m4/lide.bin public/m4/lide.webp`.
