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
`epocha.js` vytvoří `Letadla68` a v každém kroku mu předá okamžik epochy `E.cas`. Co je na ploše, se počítá z řádu vrstvy A (`rad.js`) a volných stání (`misto.js`). Záběr F1 má vlastní doloženou dvojici. Ručně: `__n.e68.letadla.nastav([['Il-62|ČSA|CCCP-86666','B2']])`.
Ze 335 pobytů v květnu má model 322. Chybí DC-8 SAS (9) a Il-14 Malév (4): `klicPro` pro ně vrací null a stroj zůstane jen na tabuli.
Zatím se jen stojí. Přistání, pojíždění a vzlety čekají, až v epoše poběží čas.
`kontakty68()` se při vstupu do epochy předá do `nastavKontakt`, obsluha tedy počítá se změřenými dveřmi, koly a motory.

## Výrobní listy (metry, s od přídě; celé v `data/letadla68.json`)
| Typ | Délka × rozpětí × výška | Kola: příď, hlavní, rozchod | Dveře (práh nad zemí) | Motory od osy |
|---|---|---|---|---|
| Tu-104A | 38,85 × 34,54 × 11,90 | 4,20 / 18,20 / 11,60 | 6,00 a 27,40 (4,36) | 2,36 |
| Caravelle III | 32,01 × 34,30 × 8,65 | 5,21 / 16,16 / 6,04 | 5,59 (2,15), ocasní schody 24,55 | 2,70 |
| Il-62 | 53,12 × 43,20 × 12,35 | 5,05 / 29,69 / 6,76 | 6,56 a 19,52 (3,85) | 3,30 a 5,28 |
| Il-18D | 35,90 × 37,42 × 10,17 | 3,54 / 16,54 / 8,98 | 9,27 a 24,58 (3,1) | 4,49 a 9,09 |
| Tu-124V | 30,58 × 25,55 × 8,08 | 3,91 / 14,50 / 9,00 | 5,88 a 20,24 (2,5) | 1,97 |
| Comet 4C | 35,97 × 35,00 × 8,84 | 2,44 / 18,71 / 8,56 | 25,47 (2,81) | 2,12 a 3,54 |

**Rozpor v podkladech: Il-18D.** `data/rozmery.csv` má délku 37,40 a rozpětí 35,90, tedy prohozené. Výkres, airwar.ru i další prameny uvádějí délku 35,90 a rozpětí 37,42. Model drží správné hodnoty.

Prameny tvarů: třípohledové výkresy na airwar.ru (`tu104-1`, Caravelle 3, Il-62, `il18-3`, `tu124-1`, `comet-3`). Comet je nakreslený jako 4B, verze 4C má stejný trup, konce křídla jsou o 1,07 m delší a na náběžné hraně jsou nádrže. Cizí modely v letadlech nejsou, geometrie i nátěry jsou vlastní.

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

Imatrikulaci nesou jen tři doložené stroje. Ostatní ji mají prázdnou.

Písma nápisů (Bio Rhyme, Archivo, Roboto Flex, Yellowtail, Josefin Sans, Aref Ruqaa) jsou pod licencí OFL, FreeSerif pod GPL s výjimkou pro vložení. Ve stránce jsou jen jako obraz v nátěru.
