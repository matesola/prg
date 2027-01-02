# Květen 1968: letadla (vlákno LETADLA)

Vlastní modely, vlastní seznam, vlastní soubory v `public/m68`. Dnešní stránka z nich nenačítá nic: modul je součástí balíku epochy `r68.js`, modely se stahují po jednom, až když mají být vidět.

## Co je kde
| Soubor | K čemu je |
|---|---|
| `nova/src/ruzyne1968/letadla.js` | `LETADLA68` (seznam strojů), `letadlo68(klíč)`, `klicPro(typ, společnost, značka)`, `vyrobniList(id)`, `kontakty68()`, `Letadla68` (kdo stojí na ploše) |
| `nova/src/ruzyne1968/data/letadla68.json` | výrobní listy: míry, podvozek, dveře, motory, pramen, co je odhad |
| `nova/src/ruzyne1968/data/f1.json` | kamera a polohy obou letadel z fotografie F1 |
| `public/m68/` | tvary (podrobný a střední), povrchy, kosti, nátěry |
| `nova/tools/letadla68/` | výroba: `tvar.py` a `casti.py` stavebnice, `malba.py` nátěry, jeden soubor na typ, `f1.py` výpočet záběru, `nahled.sh` zkušební plac |

## Jak letadlo použít
```js
import {letadlo68} from './letadla.js'
const p = await letadlo68('Tu-104A|ČSA|OK-LDC')   // skupina jako z makePlane: kola na y = 0, příď míří do −z
p.position.set(x,0,z); p.rotation.y = hd; scene.add(p)
p.userData.krok(dt, {y,gnd,v,vr,hd,drah,stoji,motory,couva,pitch,klon}, C.position, C.fov, H)
p.userData.dvere(0, 1)        // přední dveře 0 zavřeno, 1 otevřeno (číslo podle pořadí ve výrobním listu)
p.userData.schody(1)          // Caravelle: vlastní schody pod ocasem
```
`userData` má stejná pole jako dnešní letadla (`krok`, `blink`, `shine`, `door`, `L`, `SP`, `stroj`, `chovani`) a navíc `zaznam`, `list`, `dvere`, `schody`, `kryty`, `epocha:'1968'`.
Stroboskopy tehdy nebyly, záblesky na koncích křídel jsou proto vypnuté.

## Záběr F1
`data/f1.json`: kamera stojí v počátku, plocha je y = 0, `sklon` a `naklon` jsou v radiánech (`lookAt` do sklonu, potom `rotateZ(naklon)`). Měřítko letadel se neladilo, jen kamera a polohy.
Naměřené body fotografie sedí v průměru na 2 px, nejvíc o 5 px z 1024 (dovolená odchylka je 2 %, tedy 20 px). Obzor při rovné ploše vychází asi o 20 px níž než na snímku:
KULISY později našly řešení, které obzor vysvětlí i s rovnou plochou (oko 3,55 m, ohnisko 40 mm, `docs/1968-kulisy.md`). V epoše platí jejich kamera, `f1.json` zůstává jako nezávislá kontrola.

## Letadla v epoše
Žádné přehrávání řádu. Po ploše jede nekonečná smyčka všeho, co sem na jaře 1968 doloženě létalo (řád nebo snímek z Ruzyně): přiblížení, přistání, pojíždění, stání, rolování, vzlet. Řád (`data/pohyby.json`) dokládá jen to, kdo a na čem přilétal, snímky navíc konkrétní stroj.
- `provoz68.js` je čistý výpočet bez three.js: `stav(j, t, L)` vrátí polohu letu `j` v čase `t`. Co 150 s jeden přistane a mezi dvěma přistáními jeden odletí. Kdo kde stojí, určuje `KDO`, odstavené stroje u hangárů `ODSTAVENE`.
- `letadla.js`, třída `Letadla68`, podle toho posílá modely, vrtule, podvozek, světla i zvuk. Nátěry a tvary, které nikdo na ploše nemá, pouští z paměti. Na telefonu mají nátěry poloviční hranu.
- Pro ostatní: `E.letadla.seznam()` vrací, co je právě vidět, kde a co to dělá (`misto`, `co`, `stav`, `stoji`, `odjezd`). `stav` je věta pro lidi: stojí, čeká na odlet, pojíždí na stání, pojíždí ke startu, přistává, vzlétá, odstavené.
- Cena: po vstupu se stáhne deset letadel ve střední podrobnosti, dohromady 2,35 MB i se všemi odstavenými stroji (měřeno 2. 1. 2027 na šířku telefonu). Podrobný tvar (asi 120 až 170 kB) se stahuje až zblízka. Čas `E.cas` řídí už jen světlo.
- Kontrola rozestupů: `node nova/tools/letadla68/provoz.mjs`. Nejtěsnější je dvojice A1 a B1 (3,5 m), ta je daná záběrem F1.

**Režie, ne doklad:** používá se dráha 04/22 směrem 22, pořadí strojů, doby stání a dvě stání posunutá o 45 m k jihovýchodu. Která dráha byla kdy v provozu, nevíme.

## Výrobní listy (metry, s od přídě; celé v `data/letadla68.json`)
| Typ | Délka × rozpětí × výška | Kola: příď, hlavní, rozchod | Dveře (práh nad zemí) | Motory od osy |
|---|---|---|---|---|
| Tu-104A | 38,85 × 34,54 × 11,90 | 4,20 / 18,20 / 11,60 | 6,00 a 27,40 (4,36) | 2,36 |
| Caravelle III | 32,01 × 34,30 × 8,65 | 5,21 / 16,16 / 6,04 | 5,59 (2,15), ocasní schody 24,55 | 2,70 |
| Il-62 | 53,12 × 43,20 × 12,35 | 5,05 / 29,69 / 6,76 | 6,56 a 19,52 (3,85) | 3,30 a 5,28 |
| Il-18D | 35,90 × 37,42 × 10,17 | 3,54 / 16,54 / 8,98 | 9,27 a 24,58 (3,1) | 4,49 a 9,09 |
| Tu-124V | 30,58 × 25,55 × 8,08 | 3,91 / 14,50 / 9,00 | 5,88 a 20,24 (2,5) | 1,97 |
| Comet 4C | 35,97 × 35,00 × 8,84 | 2,44 / 18,71 / 8,56 | 25,47 (2,81) | 2,12 a 3,54 |
| Boeing 707-437 a 707-321 | 46,61 × 43,41 × 12,93 | 5,74 / 23,72 / 6,73 | 5,71 a 34,58 (3,2 a 3,4) | 9,25 a 15,55 |
| DC-8-62 | 47,98 × 45,24 × 12,92 | 4,70 / 23,17 / 6,34 | 6,04 a 37,15 (2,8 a 2,9) | 8,10 a 14,40 |
| DC-9-15 | 31,82 × 27,25 × 8,38 | 2,42 / 15,71 / 4,98 | 4,85 (2,3) | 2,58 |
| Il-14P | 21,31 × 31,70 × 7,90 | 2,88 / 8,28 / 7,70 | 13,75 vpravo (2,9) | 3,85 |
| Boeing 727-30C | 40,59 × 32,92 × 10,36 | 4,07 / 20,35 / 5,72 | 4,86 (2,8) | 2,72 a v ose |
| Trident 1C | 34,98 × 27,38 × 8,23 | 6,34 (mimo osu) / 19,87 / 5,74 | 6,05 a 12,51 (2,6) | 2,45 a v ose |
| Britannia 318 | 37,87 × 43,36 × 11,43 | 4,15 / 16,61 / 9,48 | 6,41 a 22,47 (3,2) | 4,81 (vnitřní) |
| An-24B | 23,53 × 29,20 × 8,32 | 2,42 / 10,13 / 7,94 | 16,35 (1,5) | 3,90 |
| DC-6B | 32,18 × 35,81 × 8,74 | 2,58 / 13,45 / 7,71 | 18,55 (2,7) | 3,86 (vnitřní) |
| L-60 Brigadýr | 8,54 × 13,96 × 2,70 | ostruhový: hlavní 1,94 / ostruha 7,32 / rozchod 2,98, stojí s přídí o 10,2° nahoru | 2,55 (obě strany) | v ose |
| L-200A Morava | 8,61 × 12,31 × 2,25 | 0,10 / 2,93 / 3,46 | 2,52 (obě strany) | 1,70 |

**Rozpor v podkladech: Il-18D.** `data/rozmery.csv` má délku 37,40 a rozpětí 35,90, tedy prohozené. Výkres, airwar.ru i další prameny uvádějí délku 35,90 a rozpětí 37,42. Model drží správné hodnoty.

Prameny tvarů: třípohledové výkresy na airwar.ru (`tu104-1`, Caravelle 3, Il-62, `il18-3`, `tu124-1`, `comet-3`). Comet je nakreslený jako 4B, verze 4C má stejný trup, konce křídla jsou o 1,07 m delší a na náběžné hraně jsou nádrže. Boeing 707 podle výkresu `b707-1`, Il-14 podle `il14-1` (kreslí verzi M, verze P je o metr kratší). DC-8 a DC-9 použitelný výkres nemají, jejich bokorys je z téměř kolmých snímků SE-DBA (1966) a PH-DNN (26. 6. 1968), převedený na doložené řady: DC-8-62 má proti řadě 33 vložky 1,02 a 1,09 m, DC-9-15 je proti řadě 32 kratší o 2,90 a 1,65 m. 727, Trident, Britannia, An-24 a DC-6B jsou podle výkresů na airwar.ru, polohy 727, An-24 a DC-6 ověřené proti mírám modelů FlightGear. Půdorys křídla a ocasních ploch u 707, DC-8 a DC-9 je změřený na otevřených modelech FlightGear 707, DC-8-63 a 717-200 (po odečtení vložek trupu); převzaté jsou jen míry, ne sítě. Cizí modely v letadlech nejsou, geometrie i nátěry jsou vlastní.

**Caravelle VI-N (oprava 2. 1. 2027):** dřív tu stálo, že tvar verze III je pro JAT a Sabenu chyba. Není. VI-N měla silnější motory a vyšší hmotnost, zvenku byla stejná jako III (aircraftrecognitionguide.com). Viditelně jiná je až VI-R: větší skla kabiny a obraceče tahu.
**Verze, které řád neuvádí (odhad):** 707 Air-India je verze 437 (měla i 337), Il-14 verze P.

## Kdo je doložený snímkem z Ruzyně
Všechno Míla Daniel na planes.cz, místo Praha-Ruzyně. Snímky jsou jen předloha k pohledu, v nátěrech žádný není.
| Stroj | Datum snímku | planes.cz |
|---|---|---|
| Boeing 727-30C Lufthansa D-ABIO | květen 1968 | 1001937 |
| Trident 1C BEA G-ARPU | květen 1968 | 1008447 |
| Britannia 318 Cubana CU-T668 | květen 1968 | 1008622 |
| An-24B LOT SP-LTB | květen 1968 | 1007177 |
| DC-6B Aéromaritime F-BGOB | květen 1968 | 1007248 |
| Boeing 707-321 Pan Am N759PA | květen 1968 | 1007504 |
| DC-9-15 KLM PH-DNA „Amsterdam“ | květen 1968 | 1002697 |
| Il-18V Bulgarian Air Transport LZ-BEL | květen 1968 | 1007221 |
| DC-8-62 SAS SE-DBE „Anund Viking“ | duben 1968 | 1007149 |

**Hledané, ale pro jaro 1968 nedoložené, proto v provozu chybí:** Interflug (snímek jen z května 1965), Swissair (květen 1965), Iraqi Airways (1966), Austrian a Alitalia (snímek z doby kolem května 1968 jsme nenašli). KLM Viscount PH-VIB je doložený až v srpnu 1968. Neznamená to, že nelétali, jen to nemáme čím doložit.

## Stroje ČSA ze seznamu flotily
V květnu 1968 je ČSA prokazatelně měla. **Že stály v Ruzyni zrovna v květnu 1968, doložené není** a karta to říká (pole `flotila` místo `doklad`).
| Stroj | Kde je | Pramen |
|---|---|---|
| Tu-104A OK-LDA „Praha“ | provoz, B1 | planes.cz článek 100026, valka.cz (do 14. 9. 1973) |
| Tu-104A OK-NDF „České Budějovice“ | odstavený u hangárů, kryty vstupů | totéž |
| Il-18 OK-WAJ | provoz, A2 | planes.cz článek 100026 (u ČSA od 21. 7. 1967) |
| Il-18 OK-PAE „Karlovy Vary“, OK-OAC „Sliač“ | provoz, A2 | planes.cz článek 100026, cs.wikipedia Iljušin Il-18 |
| Il-18 OK-PAG | odstavený u hangárů | totéž |
| Tu-124 OK-TEA „Mělník“ | provoz, A1 | planes.cz článek 100026, snímky z července 1967 a 1968 mimo Prahu |
| Tu-124 OK-TEB | odstavený u hangárů | planes.cz článek 100026 a 1266977 |
| Avia 14 OK-MCI | provoz, A1 | planes.cz článek 100026 a snímek 1183732 |
| Avia 14 OK-MCU, OK-MCX, OK-MCY | na trávě jihozápadně od plochy | planes.cz článek 100026 (1958 až 1974/75) |

Klíč typu je `Il-14`, Avia 14 je licenční stavba téhož stroje a tvar sdílí s Il-14 Malév. Místa a natočení tří strojů na trávě jsou odečtené z mapy 1966, že tam stávaly i na jaře 1968, ukazuje pozadí snímku LZ-BEL (planes.cz 1007221). **Které to byly, nevíme, značky na těch místech jsou volba.** OK-LCD vypadla, byla to nákladní přestavba.

## Malá letadla na trávě
Mapa 1966 (krok 0,3 m) ukazuje jihozápadně od plochy pod třemi Il-14 **řadu devíti letadel**. Čekali jsme Moravy, ale nejsou to ony: křídlo je rovné, stejně hluboké po celé délce, má rozpětí asi 14 m, stín leží kus za křídlem (hornoplošník) a vepředu je jediný motor. To sedí na **L-60 Brigadýr** (13,96 m). Místa a natočení všech devíti jsou z mapy.
Za plotem u hangáru stojí na mapě dvoumotorové letadlo, rozpětí asi 12 m, dvojitý ocas široký asi 3,8 m: **L-200 Morava** (12,31 m, ocas 3,84 m). Dvě menší letadla vedle ní (rozpětí asi 10,5 m) jsme neurčili, proto v modelu nejsou.

| Co | Pramen |
|---|---|
| Brigadýr OK-MIB na staré ploše, 1965, barevně; v pozadí u plotu dvoumotorové letadlo | planes.cz 1067065 (archiv Petra Popeláře) |
| Morava oddílu Aerotaxi ČSA na staré ploše, bez data | leteckabadatelna.cz, detail 1067 |
| Agrolet (součást ČSA) měl Brigadýry v letech 1955 až 1969 | airhistory.net, článek o L-60 |
| Tvary | výkresy na airwar.ru: `l60-1`, `l200-1`, `l200-2` |

**Odhad:** že tam stály i v květnu 1968 a kolik jich bylo (na jaře se práškovalo, část mohla být pryč); které místo patřilo OK-MIB; levý bok Brigadýru podle pravého; odstín křídla; rozvržení barev na přídi Moravy. Ostatní stroje nemají značku. Stojí, nelétají.

## Nátěry
Předlohou k pohledu byly dobové snímky na Wikimedia Commons, žádný z nich v nátěru není.
| Stroj | Předloha | Co je odhad nebo chybí |
|---|---|---|
| Tu-104A ČSA OK-LDC, Caravelle F-BHRN | F1 | znak na gondole Caravelly je tmavý kruh |
| Tu-104A ČSA OK-LDA, OK-NDF | stejný nátěr jako OK-LDC | jen jiná značka |
| Il-62 CCCP-86666 | H1, P11 | pravý bok |
| Il-18 ČSA | Robbins-1, značka na kýlu podle planes.cz 1242217 (na kýlu se čte OK-PAE, 60. léta) | pravý bok; stejný nátěr na všech čtyřech strojích |
| Il-14 ČSA (Avia 14) | OK-MCI, planes.cz 1183732, Ruzyně 1969 | stejný nátěr na všech čtyřech strojích, pravý bok |
| Il-18 LOT | SP-LSB, Frankfurt 8. 12. 1967 | kruh na kýlu je bez znaku |
| Il-18 TAROM | YR-IME (Manteufel) | pták na přídi zjednodušený, rok snímku neznáme |
| Il-18 Bulgarian Air Transport LZ-BEL | značka a rozvržení LZ-BEL v Ruzyni, barvy LZ-BEK (Manchester 10. 6. 1968) | pták zjednodušený |
| Il-18 Aeroflot | CCCP-75880, černobílý | odstín modré podle barevného Tu-104A |
| Tu-104A Aeroflot | CCCP-42463, Stockholm, červenec 1966 | kulatý znak Tu a okřídlený znak chybí |
| Tu-124 ČSA | OK-TEA, OK-TEB, značka před kormidlem podle planes.cz 1266977 | |
| Comet 4C UAA | SU-ALC, Londýn, květen 1963, a SU-ALL | |
| Caravelle JAT YU-AHB „Bled“ | levý bok: YU-AHB, 1966, planes.cz 1068621; pravý bok, značka a vlajka: YU-AHA a YU-AHD (Commons). Uniforma platila od roku 1963 do roku 1985 (exyuaviation.com), pro rok 1968 tedy sedí | ovál na kýlu bez nápisu, znak pod dveřmi chybí, písmo nápisů není originál |
| Boeing 707 Air-India | 707-400 (Manteufel) | lučištník na kýlu chybí, rok snímku neznáme |
| DC-8 SAS SE-DBE | planes.cz 1007149 (černobílý), barvy SE-DBA a SE-DBB, 1966 až 1967 | nápisy jiným písmem než originál, pravý bok |
| DC-9 KLM PH-DNA | planes.cz 1002697, barvy PH-DNN | koruna v kruhu na kýlu chybí |
| 727, Trident, Britannia, An-24, DC-6B, 707 Pan Am | tabulka výš | pravé boky podle levých, znaky na kýlu zjednodušené, písma nejsou originál |
| L-60 Brigadýr Agrolet | OK-MIB, planes.cz 1067065 | levý bok, odstín křídla |
| L-200 Morava Aerotaxi | snímek ze staré Ruzyně (leteckabadatelna.cz, černobílý), barvy podle kresleného profilu OK-OFE | značka prázdná, linky na přídi zjednodušené |
| Il-14 Malév | HA-MAD, Liverpool 9. 3. 1966 | znak na kýlu nahrazuje jednoduchý klín |
| Il-18 Malév | HA-MOC a HA-MOA (1965) | totéž |
| Caravelle Sabena OO-SRF | OO-SRC, Liverpool 26. 11. 1964; OO-SRF v dubnu 1969 pořád v prvním nátěru, druhý přišel v roce 1973 (skystef.be) | S na kýlu a znak na gondole chybí |

Imatrikulaci nese dvanáct strojů doložených snímkem nebo pramenem, dvanáct strojů ČSA ze seznamu flotily, Caravelle YU-AHB (JAT) a OO-SRF (Sabena), které v květnu 1968 prokazatelně létaly, a Brigadýr OK-MIB (v Ruzyni 1965). Ostatní ji mají prázdnou.

Písma nápisů (Marcellus, Damion, Bio Rhyme, Archivo, Roboto Flex, Yellowtail, Josefin Sans, Aref Ruqaa, Krona One, Noto Sans Devanagari) jsou pod licencí OFL, FreeSerif pod GPL s výjimkou pro vložení. Ve stránce jsou jen jako obraz v nátěru.
