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
Žádné přehrávání řádu. Po ploše jede nekonečná smyčka všeho, co sem na jaře 1968 doloženě létalo: přiblížení, přistání, pojíždění, stání, rolování, vzlet. Řád (`data/pohyby.json`) dokládá jen to, kdo a na čem přilétal.
- `provoz68.js` je čistý výpočet bez three.js: `stav(j, t, L)` vrátí polohu letu `j` v čase `t`. Co 150 s jeden přistane a mezi dvěma přistáními jeden odletí. Kdo kde stojí, určuje `KDO`, odstavené stroje u hangárů `ODSTAVENE`.
- `letadla.js`, třída `Letadla68`, podle toho posílá modely, vrtule, podvozek, světla i zvuk. Nátěry a tvary, které nikdo na ploše nemá, pouští z paměti. Na telefonu mají nátěry poloviční hranu.
- Pro ostatní: `E.letadla.seznam()` vrací, co je právě vidět, kde a co to dělá (`misto`, `co`, `stoji`, `odjezd`). Čas `E.cas` řídí už jen světlo.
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
| Boeing 707-437 | 46,61 × 43,41 × 12,93 | 5,74 / 23,72 / 6,73 | 5,71 a 34,58 (3,2 a 3,4) | 9,25 a 15,55 |
| DC-8-33 | 45,87 × 43,41 × 12,91 | 4,70 / 22,15 / 6,34 | 8,25 a 32,05 (2,8) | 8,10 a 14,40 |
| DC-9-32 | 36,37 × 28,47 × 8,38 | 2,42 / 18,61 / 4,98 | 4,85 (2,3) | 2,58 |
| Il-14P | 21,31 × 31,70 × 7,90 | 2,88 / 8,28 / 7,70 | 13,75 vpravo (2,9) | 3,85 |

**Rozpor v podkladech: Il-18D.** `data/rozmery.csv` má délku 37,40 a rozpětí 35,90, tedy prohozené. Výkres, airwar.ru i další prameny uvádějí délku 35,90 a rozpětí 37,42. Model drží správné hodnoty.

Prameny tvarů: třípohledové výkresy na airwar.ru (`tu104-1`, Caravelle 3, Il-62, `il18-3`, `tu124-1`, `comet-3`). Comet je nakreslený jako 4B, verze 4C má stejný trup, konce křídla jsou o 1,07 m delší a na náběžné hraně jsou nádrže. Boeing 707 podle výkresu `b707-1`, Il-14 podle `il14-1` (kreslí verzi M, verze P je o metr kratší). DC-8 a DC-9 použitelný výkres nemají, jejich bokorys je z téměř kolmých snímků SE-DBA (1966) a PH-DNN (26. 6. 1968). Půdorys křídla a ocasních ploch u 707, DC-8 a DC-9 je změřený na otevřených modelech FlightGear 707, DC-8-63 a 717-200 (po odečtení vložek trupu); převzaté jsou jen míry, ne sítě. Cizí modely v letadlech nejsou, geometrie i nátěry jsou vlastní.

**Verze, které řád neuvádí (odhad):** DC-8 je řada 33 (SAS měla i 55 a 62), DC-9 řada 30 (KLM měla i 15), 707 je verze 437 (Air-India měla i 337), Il-14 verze P.

## Nátěry
Předlohou k pohledu byly dobové snímky na Wikimedia Commons, žádný z nich v nátěru není.
| Stroj | Předloha | Co je odhad nebo chybí |
|---|---|---|
| Tu-104A ČSA OK-LDC, Caravelle F-BHRN | F1 | znak na gondole Caravelly je tmavý kruh |
| Tu-104A ČSA bez značky | stejný nátěr | značka prázdná, pro lety z řádu |
| Il-62 CCCP-86666 | H1, P11 | pravý bok |
| Il-18 ČSA | Robbins-1 | pravý bok |
| Il-18 LOT | SP-LSB, Frankfurt 8. 12. 1967 | kruh na kýlu je bez znaku |
| Il-18 TAROM | YR-IME (Manteufel) | pták na přídi zjednodušený, rok snímku neznáme |
| Il-18 Balkan | LZ-BEK, Manchester 10. 6. 1968 | ještě s nápisem BULGARIAN AIR TRANSPORT, pták zjednodušený |
| Il-18 Aeroflot | CCCP-75880, černobílý | odstín modré podle barevného Tu-104A |
| Tu-104A Aeroflot | CCCP-42463, Stockholm, červenec 1966 | kulatý znak Tu a okřídlený znak chybí |
| Tu-124 ČSA | OK-TEA, OK-TEB | |
| Comet 4C UAA | SU-ALC, Londýn, květen 1963, a SU-ALL | |
| Caravelle JAT | YU-AHA, YU-AHD (1972 až 1973) | snímek z roku 1968 nemáme, celý nátěr je odhad; ovál na kýlu bez nápisu. Tvar je verze III, JAT létala VI-N |
| Boeing 707 Air-India | 707-400 (Manteufel) | lučištník na kýlu chybí, rok snímku neznáme |
| DC-8 SAS | SE-DBA a SE-DBB, 1966 až 1967 | nápisy jiným písmem než originál |
| DC-9 KLM | PH-DNN, Liverpool 26. 6. 1968 | bílý kruh na kýlu je bez znaku |
| Il-14 Malév | HA-MAD, Liverpool 9. 3. 1966 | znak na kýlu nahrazuje jednoduchý klín |
| Il-18 Malév | HA-MOC a HA-MOA (1965) | totéž |
| Caravelle Sabena | OO-SRC, Liverpool 26. 11. 1964 | S na kýlu a znak na gondole chybí; tvar je verze III, Sabena létala VI-N |

Imatrikulaci nesou jen tři doložené stroje. Ostatní ji mají prázdnou.

Písma nápisů (Bio Rhyme, Archivo, Roboto Flex, Yellowtail, Josefin Sans, Aref Ruqaa, Krona One, Noto Sans Devanagari) jsou pod licencí OFL, FreeSerif pod GPL s výjimkou pro vložení. Ve stránce jsou jen jako obraz v nátěru.
