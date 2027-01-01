# Letadla

Soupis modelů s kostmi (`public/m4`), odkud jsou a co je změřené a co odhad. Výroba je v `nova/tools/letadla`.

## Stav rodin
- **Hotové (klapky, sloty, spoilery, kormidla, podvozek s dvířky, obraceče, větráky, nátěr na jednom archu):** A319, A320, A321 i neo, 737-700, 800, 900 i MAX, A220-100 a 300, E170, E175, E190, E195, E190-E2, E195-E2.
- **Zatím starší modely (`public/m3`):** 787, 777, A330, A350, A380, ATR 42, Q400, CRJ900, Citation.
- **Známé chyby starších:** 787-9 má 65,7 m místo 62,8 m a půjčuje se i 787-10 a 767, ATR 72 chybí, ATR 42 nemá skla kabiny.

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

## Smysl pohybů
Kormidlo +1 znamená odtokovou hranu nahoru, klapky a sloty 0 až 1 ven, spoilery 0 až 1 nahoru. Platí vlevo i vpravo. U 737 bylo pravé křídlo a pravá výškovka do ledna 2027 opačně (pravá klapka jela nahoru), opravuje to `zrcadli()` ve `stavba.py`.

## Po změně modelu
1. `npm run nova`
2. `PORT=3111 node dev.mjs`, pak `python3 nova/tools/dalka/export.py` a `node nova/tools/dalka/dalka.mjs` (tvar do dálky sedí jen na přesně tentýž střední tvar)
3. `python3 nova/tools/dotyk/podhled.py` a `python3 nova/tools/dotyk/dotyk.py` (stín pod letadlem)
