# Květen 1968: život (vlákno ŽIVOT)

Stav 1. 1. 2027: připravené díly, **do stránky nejsou zapojené**. Čekají na kostru epochy a půdorys (KULISY) a na Máťovo schválení. Zdrojem je balíček PRG-1968 vydání 1.0. Dnešní letiště z nich nenačítá nic.

## Co je v `nova/src/ruzyne1968/`
| Soubor | K čemu je |
|---|---|
| `data/pohyby.json`, `data/udalost.json` | beze změny z balíčku |
| `data/pohyb68.json` | tři pohyby podání kufru do výšky, vyrábí `nova/tools/ruzyne1968/kufr.py` |
| `rad.js` | řád na jeden den, pobyty na stání, pořadí na dráze a party. Bez three.js a bez systémových hodin |
| `kontakty.js` | dveře, prahy, podvozek a zakázané zóny letadel |
| `obrat.js` | obrat u letadla v čase: schody, souprava, kufry, lidé. Stav závisí jen na čase |
| `technika68.js` | modely podle F1 |
| `zivot.js` | `Zivot68`: spojuje předchozí se scénou a lidmi |

## Co potřebuje od ostatních
- **KULISY:** seznam stání `[{id, N:[x,z] příď, f:[x,z] kam hledí, rozpeti}]`, lomenou čáru zábrany, pěší cestu k výpravně, odstavnou plochu, síť pojezdů a dráhu. V A stojí najednou nejvýš 5 letadel, v A+B také 5 (s osmi minutami mezi pobyty).
- **KULISY, načítání:** balík stránky se sestavuje bez dělení, `import()` by modely 1968 přibalil k dnešku. Epocha musí mít vlastní výstup z esbuildu.
- **LETADLA:** po načtení modelu zavolat `nastavKontakt(typ, {...})` s mírami změřenými na modelu. Dveře otvírat podle `stav(...).dvere`.
- **Zapojení:** lidé zvlášť pro epochu: `nacti(scene,400,pohyby(json))` z `lide.js`, potom `new Zivot68({...})`, `den(...)`, každý snímek `krok(...)` a před kreslením `D.davka.step(C,H)`, při odchodu `pryc()`.

- **ROZHRANÍ:** čas epochy a tabuli drží `cas.js`, sem se převádí přes `vterin(t)` v `rad.js`. Stroj dosedá zhruba 6 minut před časem příletu v tisku a vzlétá 7 minut po odletu, skok „k dalšímu ději“ by měl mířit o chvíli dřív, ne přesně na čas v tisku. Přesné časy jsou v `pobyty(...)` (`dotyk`, `vzlet`).

## Co je doložené, co odhad a co režie
- **Z řádu:** spoje, časy, typy a společnosti. Čas v tisku se nikdy nemění.
- **Z H1:** přistání Il-62 2. 5. v 17.52. Čte se zvlášť a bez čísla letu.
- **Z fotky F1:** tvar a barvy techniky. Ve zvětšení je GSE06 zřetelně vysokozdvižný vozík (stožár s pruhy). Stroje u zavazadel jsou plošinové vozíky se stojícím řidičem. Skříně GSE07 a GSE08 vypadají na jeden typ, liší se délkou.
- **Odhad:** rozměry techniky, všechny hodnoty v `kontakty.js` kromě délky a rozpětí. Čas v řádu bereme jako příjezd na stání a odjezd z něj, pojíždění 6 a 7 minut, na dráze nejméně 150 vteřin mezi pohyby.
- **Režie:** lidé, jejich počty, pořadí a minuty obsluhy, návštěvníci, poloha zavazadlového prostoru.
- **Přílet bez doloženého odletu** zajede po 55 minutách na odstavnou plochu, **odlet bez příletu** z ní 65 minut předem přijede. Dvojice typu SU05 a SU06 vypíše `hypotezy()`, do děje nevstupují.
- **Bez obsluhy** zatím stojí Boeing 707, DC-8, DC-9 a Il-14, v balíčku k nim nejsou míry. Týká se to i SK955.

## Zkoušky
- `node nova/tools/ruzyne1968/rad.mjs`: zkoušky řádu ze zadání a celý měsíc na dráhu, stání a party. Spustit i s `TZ=America/New_York`.
- `node nova/tools/ruzyne1968/obrat.mjs 2,7,31`: vozík proti podvozku a schodům, lícování schodů, skoky kufru, lidé v technice, opakovatelnost.
- `nova/tools/ruzyne1968/plac.html` a `plac.js`: zkušební plac se šedými tělesy místo letadel. Na webu není.

## Otevřené
- Zvuk: začne, až budou mít zdroje své místo (letadla, reproduktor, autobus).
- Pohyb po dráze a pojezdech: čeká na síť od KULIS.
- Oblečení obsluhy je z dnešních střihů obarvených do šeda. Na F1 mají šedé a bílé kombinézy, chce to vlastní střih a boty.
- Karosa ŠM 11, Škoda a široké schody pro Il-62 podle P11 ještě nejsou podle předlohy.
