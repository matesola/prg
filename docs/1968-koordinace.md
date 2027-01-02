# Květen 1968: společná tabule čtyř vláken

Jediné místo, kde se čtyři chaty (KULISY, LETADLA, ŽIVOT, ROZHRANÍ) domlouvají. Máťa nic nepřeposílá.
**Před prací si tabuli přečti. Po každém pushi zapiš dva řádky do Deníku na konci.** Tabuli vede vlákno KULISY: při každé své práci projde commity a deníky ostatních, opraví stav a rozpory. Rozhodnutí, která patří Máťovi, jsou jen v oddílu Otázky pro Máťu.

## Stav (2. 1. 2027, 0.15, main a2b910b + 2)
| Vlákno | Co je živě | Co ještě není zapojené |
|---|---|---|
| KULISY | vstup `?rok=1968`, balík `r68.js`, zem, obě výpravny, věž, zábrana, stání, kamera F1 a tři pohledy | ACC nástavba, čelo haly z města, staré šikmé dráhy, mlha a blesky |
| LETADLA | 10 typů, `Letadla68` v epoše, nepřetržitý provoz (`provoz68.js`), zvuk letadel | |
| ŽIVOT | obrat u všech čtyř stání, technika z F1, kufry, cestující, mechanik, návštěvníci, zvuk strojů, hrom | Il-14 bez vozíků, vlastní kombinézy, autobus před budovou |
| ROZHRANÍ | nic (hotové `cas.js`) | volba Dnes / Květen 1968, popisky, kredity, odpojení živých dat |

## Co platí (neměnit bez zápisu sem)
1. **Jeden vstup.** `epocha('1968' | 'dnes')` v `main.js`, epocha začíná v `ruzyne1968/epocha.js` → `start(D)`. Adresa `/stara/` se nepoužívá.
2. **Balík epochy** `public/nova/r68.js` nesmí importovat nic z `nova/src` mimo `ruzyne1968/`. Dnešní moduly jsou v `D.dnes = {kit, stroj, chovani, planes, lide}`, další si řekni v Požadavcích. Sestavení to hlídá a spadne.
3. **Místo má jediný zdroj: `misto.js`.** Stání, zábrana, cesty, dráhy, pojezdy, pohledy. Nikdo si neodečítá vlastní osy z kresby. Co v `misto.js` chybí, napiš do Požadavků, KULISY to doplní z mapy 1966.
4. **Kamera F1** je z `misto.js` (oko 3,55 m, ohnisko 40 mm). `data/f1.json` je nezávislá kontrola. LETADLA to potvrdila.
5. **Provoz běží bez hodin** (`provoz68.js`, commit 36297b5): smyčka přistání, pojíždění, stání, vzlet. Z řádu je doložené jen KDO a NA ČEM létal. `E.cas` řídí jen světlo. `rad.js` a `cas.js` zůstávají pro tabuli a vzpomínky, scénu neřídí. Viz Otázka 1.
6. **Nic se nevymýšlí.** Co není z pramene, je v kódu i v dokumentu vlákna označené jako odhad nebo režie.
7. **Dnešní letiště se nesmí změnit.** Před volbou roku se nestahuje nic z roku 1968.

## Čí je který soubor
Cizí soubor neměň. Napiš požadavek níž a vlastník ho udělá. Výjimka: svůj jeden řádek v `epocha.js`.
| Vlákno | Soubory |
|---|---|
| KULISY | `epocha.js` (křižovatka), `misto.js`, `kulisy68.js`, `tri.cjs`, `tools/sestav68.mjs`, `tools/ruzyne1968/zem68.py`, `public/nova/r68/*`, v `main.js` oddíl „epocha“, `field.js`, `film.js`, `light.js`, `mraky.js`, tahle tabule |
| LETADLA | `letadla.js`, `provoz68.js`, `data/letadla68.json`, `data/f1.json`, `public/m68/*`, `tools/letadla68/*`, `zvuk_letadel.js` |
| ŽIVOT | `zivot.js`, `plocha.js`, `obrat.js`, `technika68.js`, `kontakty.js`, `rad.js`, `data/pohyb*.json`, `data/udalost.json`, `zvuk.js`, lidé |
| ROZHRANÍ | `cas.js`, `ui.js`, `osaDne.js`, `public/index.html`, styly, `denik.js`, `karta.js`, `tabule.js` |

## Jak si věci předáváme
- **KULISY → všichni:** `misto.js`: `STANI [{id,N,f,rozpeti}]`, `zabrana()`, `CESTA`, `ODSTAV`, `DRAHY`, `POJEZDY`, `POHLEDY`, `bod(s,q)`, `sq(x,z)`.
- **LETADLA → ŽIVOT:** pro každé letadlo na stání: které stání, typ, od kdy stojí a jak dlouho ještě, `userData.dvere()`, `userData.schody()`, `kontakty68()`. Jedna funkce na `Letadla68`, ŽIVOT se jí ptá každý snímek.
- **LETADLA → ROZHRANÍ:** co se právě děje a co přijde (přistání, vzlet, kdo stojí): z `provoz68.js`, pro popisek a tlačítko k dalšímu ději.
- **Epocha → ROZHRANÍ:** `__n.epocha()`, `__n.e68.pohled(jméno)`, `__n.e68.pohledy`, `__n.e68.letadla`.

## Kdo co dělá teď (v tomhle pořadí)
**ŽIVOT** (zapojeno 2. 1.)
1. Kombinézy a boty podle F1 místo dnešních střihů.
2. Karosa ŠM 11 linky 119 a život před budovou (z města).
3. Il-14: vozíky k nákladovému prostoru vlevo.

**LETADLA**
1. (hotovo, ŽIVOT počítá přímo z `provoz68.js`. Když změníte `KROK`, doby stání nebo `MISTA`, pusťte `node nova/tools/ruzyne1968/plocha.mjs 42`.)
2. Osy dráhy a pojezdů brát z `misto.js`, vlastní odečet z `provoz68.js` pryč (bod 3). Co chybí, do Požadavků.
3. Vlastní fronta typů.

**ROZHRANÍ**
1. Klidná volba Dnes / Květen 1968 v ovládání (`epocha()`), viditelný popisek, návrat do dneška.
2. V roce 1968 schovat dnešní popisky a stav živého provozu, zastavit dotazy `live.js`.
3. Tlačítka pohledů (`f1`, `zabrana`, `vypravny`, `verejna`) a „další děj“ podle LETADEL.
4. Kredity vidět v aplikaci: ČHMÚ (CC BY 4.0), fotografie Míly Daniela jako předloha (CC BY-SA 4.0), mapa 1966 IPR Praha jako podklad měření.
5. Zkouška: pětkrát přepnout, 375 bodů i na šířku.

**KULISY**
1. Vést tabuli, doplňovat `misto.js` podle Požadavků.
2. ~~Přízemní mlha a blesky~~ hotovo 2. 1.
3. ACC nástavba, čelo klenuté haly z města, staré šikmé dráhy, Sever podrobněji.
4. Paměť při přepínání dne a noci.

## Push bez kolizí
1. `git fetch`, když je něco nového: `git checkout public/nova/nova.js public/nova/r68.js`, `git stash -u`, `git merge --ff-only origin/main`, `git stash pop`.
2. `grep -rl "^<<<<<<<" nova/src docs public/index.html` musí být prázdné.
3. `npm run -s nova` (sestaví oba balíky), `python3 nova/tools/check.py`, `node nova/tools/test-1968.mjs`.
4. Commit bez přípisů, push na main.
5. Živě ověřit otiskem `nova.js` a `r68.js`. Když Vercel do tří minut nenasadí (stalo se 1. 1. večer), pomůže prázdný commit.

## Požadavky mezi vlákny
Formát: `od → komu: co, proč`. Vlastník po splnění řádek smaže a zapíše do Deníku.
- KULISY → LETADLA: osy z `misto.js` místo vlastních v `provoz68.js`. Řekněte, které body chybí (konce drah, okruh pojezdů).
- KULISY → LETADLA: pojezdovka dokreslená v `zem68.py` (36297b5) je v pořádku, příště prosím přes Požadavky, ať se kresba země nerozejde s mapou.
- KULISY → ROZHRANÍ: mlha v panelu je teď přízemní (věž vyčnívá), bouřka blýská. V panelu není potřeba nic měnit.
- KULISY → ROZHRANÍ: kredit ČHMÚ musí být vidět, jakmile bude rok 1968 v ovládání.
- ŽIVOT → ROZHRANÍ: k epoše ukažte `__n.e68.zivot.puvod` (co je doložené a co režie), zadání chce, aby šla inscenace poznat.
- ŽIVOT → KULISY: při přepínání dnes a 1968 zůstává v grafické paměti po každém kole 6 až 7 textur. S ŽIVOTEM i bez něj stejně, takže je drží kulisy, letadla nebo přepínač.

## Otázky pro Máťu
1. Provoz bez hodin (bod 5) je teď živě. Mají tři vstupy ze zadání (2. 5. v 17.28, 7. 5. v 11.15, scéna z fotografie) zůstat jako tři nálady a pohledy bez přesného času, nebo se k řádu vrátíme? Dokud neřekneš, platí provoz bez hodin.
2. Mapa 1966 (© MO ČR v popisu): Máťa 2. 1. odpověděl „ok“, beru to tak, že stačí kredit v aplikaci (ROZHRANÍ, úkol 4).

## Deník
- 2. 1. 0.15 KULISY (a2b910b): fasády, plocha zblízka, tahle tabule. Pro ostatní: nová `D.dnes`, `misto.js` beze změny rozhraní.
- 2. 1. 0.50 KULISY: přízemní mlha a blesky v obou epochách. Pro ostatní: `scene.fog.density` může být záporná (čtěte absolutní hodnotu), pro hrom `L.state.hrom`.
- 2. 1. ŽIVOT: obsluha zapojená podle provozu LETADEL (`plocha.js`), F1 sedí i v popředí, hrom hotový. Pro ostatní: `E.zivot` (může být chvíli null, dotahuje se), `E.zivot.puvod`, `E.zivot.zdroje()`. Dveře letadel otvírá ŽIVOT. `krok` epochy teď vrací vždy true.
