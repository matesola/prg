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
- Safeaero stojí odstavené západně od stání 20 místo druhého velkého odmrazovače. Skutečné místo neznáme. Letadla zatím neodmrazuje.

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
- Odmrazování letadel v zimě.
