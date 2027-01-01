# Květen 1968: letadla (vlákno LETADLA)

Vlastní modely, vlastní seznam, vlastní soubory v `public/m68`. Dnešní stránka z nich nenačítá nic, modul se připojí teprve ke kostře epochy.

## Co je kde
| Soubor | K čemu je |
|---|---|
| `nova/src/ruzyne1968/letadla.js` | `LETADLA68` (seznam strojů), `letadlo68(klíč)`, `vyrobniList(id)`, `kontakty68()` |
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
lépe sedne, když Tu-104A stojí zhruba o metr níž než Caravelle (`f1.py -svah`), plocha tedy nejspíš nebyla vodorovná.
