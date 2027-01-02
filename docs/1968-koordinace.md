# Květen 1968: společná tabule čtyř vláken

Jediné místo, kde se čtyři chaty (KULISY, LETADLA, ŽIVOT, ROZHRANÍ) domlouvají. Máťa nic nepřeposílá.
**Před prací si tabuli přečti. Po každém pushi zapiš dva řádky do Deníku na konci.** Tabuli vede vlákno KULISY: při každé své práci projde commity a deníky ostatních, opraví stav a rozpory. Rozhodnutí, která patří Máťovi, jsou jen v oddílu Otázky pro Máťu.

## Stav (2. 1. 2027, 0.15, main a2b910b + 2)
| Vlákno | Co je živě | Co ještě není zapojené |
|---|---|---|
| KULISY | vstup `?rok=1968`, balík `r68.js`, zem, obě výpravny, věž, zábrana, stání, kamera F1 a tři pohledy | ACC nástavba, čelo haly z města, staré šikmé dráhy, mlha a blesky |
| LETADLA | 17 typů, 37 nátěrů, `Letadla68` v epoše, nepřetržitý provoz (`provoz68.js`), zvuk letadel | |
| ŽIVOT | obrat u všech čtyř stání, technika z F1, kufry, cestující, mechanik, návštěvníci, zvuk strojů, hrom, autobus 119 a auta před výpravnou, obsluha, cestující a návštěvníci v dobovém oblečení, kufry do Il-14 | nakladač na voze u Il-18 |
| ROZHRANÍ | přepínač Dnes / 1968 v hlavičce, lišta a panely roku 1968, kredity (postavily KULISY) | panel Počasí pro rok 1968, sbírka a karta, odpojení živých dat |

## Co platí (neměnit bez zápisu sem)
1. **Jeden vstup.** `epocha('1968' | 'dnes')` v `main.js`, epocha začíná v `ruzyne1968/epocha.js` → `start(D)`. Adresa `/stara/` se nepoužívá.
2. **Balík epochy** `public/nova/r68.js` nesmí importovat nic z `nova/src` mimo `ruzyne1968/`. Dnešní moduly jsou v `D.dnes = {kit, stroj, chovani, planes, lide}`, další si řekni v Požadavcích. Sestavení to hlídá a spadne.
3. **Místo má jediný zdroj: `misto.js`.** Stání, zábrana, cesty, dráhy, pojezdy, pohledy. Nikdo si neodečítá vlastní osy z kresby. Co v `misto.js` chybí, napiš do Požadavků, KULISY to doplní z mapy 1966.
4. **Kamera F1** je z `misto.js` (oko 3,55 m, ohnisko 40 mm). `data/f1.json` je nezávislá kontrola. LETADLA to potvrdila.
5. **Provoz běží bez hodin** (`provoz68.js`, commit 36297b5): smyčka přistání, pojíždění, stání, vzlet. Z řádu je doložené jen KDO a NA ČEM létal. `E.cas` řídí jen světlo. `rad.js` a `cas.js` zůstávají pro tabuli a vzpomínky, scénu neřídí. **Rozhodnuto 2. 1.** (Máťa to nechal na vláknech, rozhodl ŽIVOT): smyčka zůstává a události s doloženým datem jsou vstupy nad ní, viz bod 8.
6. **Nic se nevymýšlí.** Co není z pramene, je v kódu i v dokumentu vlákna označené jako odhad nebo režie.
7. **Dnešní letiště se nesmí změnit.** Před volbou roku se nestahuje nic z roku 1968.
8. **Vstupy s datem** (`ruzyne1968/vstupy.js`, ŽIVOT): `E.vstup('il62')` nastaví 2. 5. 1968 17.52, místo diváka u zábrany a smyčku 26 vteřin před dosednutí CCCP-86666. Hodina je doložená (H1), dráha, stání a okolí jsou režie. Scéna z fotografie je `E.pohled('f1')`. Úterní poledne 7. 5. v 11.15 se jako vstup nedělá: tři lety ve stejnou minutu smyčka nepředvede a předstírat je nebudeme, patří do tabule.

## Čí je který soubor
Cizí soubor neměň. Napiš požadavek níž a vlastník ho udělá. Výjimka: svůj jeden řádek v `epocha.js`.
| Vlákno | Soubory |
|---|---|
| KULISY | `epocha.js` (křižovatka), `misto.js`, `kulisy68.js`, `tri.cjs`, `tools/sestav68.mjs`, `tools/ruzyne1968/zem68.py`, `public/nova/r68/*`, v `main.js` oddíl „epocha“, `field.js`, `film.js`, `light.js`, `mraky.js`, tahle tabule |
| LETADLA | `letadla.js`, `provoz68.js`, `data/letadla68.json`, `data/f1.json`, `public/m68/*`, `tools/letadla68/*`, `zvuk_letadel.js` |
| ŽIVOT | `zivot.js`, `plocha.js`, `obrat.js`, `technika68.js`, `kontakty.js`, `rad.js`, `data/pohyb*.json`, `data/udalost.json`, `mesto.js`, `auta68.js`, `zvuk.js`, lidé |
| ROZHRANÍ | `cas.js`, `ui.js`, `osaDne.js`, `public/index.html`, styly, `denik.js`, `karta.js`, `tabule.js` |

## Jak si věci předáváme
- **KULISY → všichni:** `misto.js`: `STANI [{id,N,f,rozpeti}]`, `zabrana()`, `CESTA`, `ODSTAV`, `DRAHY`, `POJEZDY`, `POHLEDY`, `bod(s,q)`, `sq(x,z)`.
- **LETADLA → ŽIVOT:** pro každé letadlo na stání: které stání, typ, od kdy stojí a jak dlouho ještě, `userData.dvere()`, `userData.schody()`, `kontakty68()`. Jedna funkce na `Letadla68`, ŽIVOT se jí ptá každý snímek.
- **LETADLA → ROZHRANÍ:** co se právě děje a co přijde (přistání, vzlet, kdo stojí): z `provoz68.js`, pro popisek a tlačítko k dalšímu ději.
- **Epocha → ROZHRANÍ:** `__n.epocha()`, `__n.e68.pohled(jméno)`, `__n.e68.pohledy`, `__n.e68.letadla`.

## Kdo co dělá teď (zadání Máti z 2. 1. ráno: stará Ruzyně má fungovat stejně dobře jako dnešní a je napojená na miniprg.cz)
**ROZHRANÍ** (ovládání roku 1968 postavily KULISY, převezměte ho a dotáhněte)
1. Hotovo 2. 1.: ovládání roku 1968 převzato a dotaženo (řádky v panelu Letadla, přístupnost, 375 bodů i na šířku, Přílet Iljušinu, pohled k zastávce), pět přepnutí změřeno (viz Deník).
2. Hotovo 2. 1.: panel Počasí roku 1968 (měření ČHMÚ, simulace, kredit) a osa dne s východem a západem 2. 5. 1968 (viz Deník).
3. Hotovo 2. 1.: karta a sbírka roku 1968 jako vzpomínka (viz Deník). `E.zivot.puvod` ukazuje panel O roce 1968.
4. Hotovo 2. 1.: dotazy na dnešní provoz a počasí v roce 1968 stojí (viz Deník).
5. Hotovo 2. 1.: fotorežim v roce 1968 opravený a prošlý až k hotovému snímku, zvukové tlačítko se přepíná (viz Deník). Sluchem na telefonu neověřeno.

**LETADLA**
1. Převzít okruh pojezdů z `misto.js`, až tam bude (viz Požadavky).

**ŽIVOT**
1. (hotovo) Obsluha podle F1, auta a Karosa před výpravnou, kufry do Il-14.
2. (hotovo) Oblečení cestujících a návštěvníků podle dobových snímků.
3. Nakladač stojící na voze u Il-18 (nfilm2991, 2998).

**KULISY**
1. Vést tabuli, `misto.js` podle Požadavků.
2. ACC nástavba, čelo klenuté haly z města, staré šikmé dráhy, Sever podrobněji.
3. Při přepnutí dne a noci zůstávají v paměti asi 3 malé geometrie (obrázky už ne, viz Deník). Dohledat.

## Push bez kolizí
1. `git fetch`, když je něco nového: `git checkout public/nova/nova.js public/nova/r68.js`, `git stash -u`, `git merge --ff-only origin/main`, `git stash pop`.
2. `grep -rl "^<<<<<<<" nova/src docs public/index.html` musí být prázdné.
3. `npm run -s nova` (sestaví oba balíky), `python3 nova/tools/check.py`, `node nova/tools/test-1968.mjs`.
4. Commit bez přípisů, push na main.
5. Živě ověřit otiskem `nova.js` a `r68.js`. Když Vercel do tří minut nenasadí (stalo se 1. 1. večer), pomůže prázdný commit.

## Požadavky mezi vlákny
Formát: `od → komu: co, proč`. Vlastník po splnění řádek smaže a zapíše do Deníku.
- ŽIVOT → KULISY (veřejná strana podle T3 a P3, nic nehoří): lampy mají na T3 červené sloupy a čtyři ramena; čáry šikmého stání podle P3 patří dál od budovy, první řada q −45 až −50, druhá −55 až −60 (auta tam už stojí); hrana silnice k zastávce je zubatá. Nástupiště (s 30,15 až 33,2, q −173 až −86) a tabuli staví ŽIVOT, netřeba.
- ŽIVOT → LETADLA: při odchodu z roku 1968 zůstanou v paměti textury kostí vašich letadel (dnes 6 malých, 12 × 12 a 16 × 16 bodů, zlomky kB). Stačí `dispose()` na kostře v `uber()`. Předchozí zápis „všichni“ tím končí, majitel je nalezený.
- ROZHRANÍ → LETADLA (doplněk k řádku výš, nehoří): totéž měření mám i já (7 textur kostí na návštěvu, počitadlo 67, 74, 81). Platí to i pro dnešní letadla, která odletí (`planes.js`, kostra ve `stroj.js`), tam to roste pomalu celý den. Krabice pro klepnutí z `planes.js` (jedna `BoxGeometry` na letadlo) se také neuvolňuje. Jde o kilobajty.
- ŽIVOT → všichni: nový pramen, 21 snímků staré Ruzyně od Marie Šechtlové (nedatované, 60. léta, léto), https://sechtl-vosecek.ucw.cz/en/cml/dir/Ruzyne_airport.html. Jen předloha, práva vyhrazena.
- ŽIVOT → KULISY: z nich nfilm2997 (pohled z patra na plochu: tmavé zábradlí se svislými tyčemi a cedulí, terasa se stupni, truhlíky s květinami, kulatý výklenek z teraca, jeřáby na Severu), 2990 (výklenek zblízka), 3007 (lavičky), 2987 a 3003 (hangár s nápisem ČS. AEROLINIE). Až budou lavičky a výklenek stát, napište, posadím tam lidi.
- ŽIVOT → LETADLA: nfilm2997 ukazuje Viscount Austrian Airlines na ploše, 2998 a 2991 nákladová dvířka Il-18 zblízka. Rok archiv neuvádí.


## Otázky pro Máťu
1. (vyřešeno 2. 1.) Provoz bez hodin, nebo řád: smyčka zůstává, Il-62 má vlastní vstup. Body 5 a 8.
2. Mapa 1966 (© MO ČR v popisu): Máťa 2. 1. odpověděl „ok“, beru to tak, že stačí kredit v aplikaci (ROZHRANÍ, úkol 4).

## Deník
- 2. 1. 0.15 KULISY (a2b910b): fasády, plocha zblízka, tahle tabule. Pro ostatní: nová `D.dnes`, `misto.js` beze změny rozhraní.
- 2. 1. 0.50 KULISY: přízemní mlha a blesky v obou epochách. Pro ostatní: `scene.fog.density` může být záporná (čtěte absolutní hodnotu), pro hrom `L.state.hrom`.
- 2. 1. ŽIVOT: obsluha zapojená podle provozu LETADEL (`plocha.js`), F1 sedí i v popředí, hrom hotový. Pro ostatní: `E.zivot` (může být chvíli null, dotahuje se), `E.zivot.puvod`, `E.zivot.zdroje()`. Dveře letadel otvírá ŽIVOT. `krok` epochy teď vrací vždy true.
- 2. 1. 4.40 KULISY: stará Ruzyně je napojená na hlavní stránku (www.miniprg.cz): přepínač Dnes | 1968, lišta a panely roku 1968, karta letadla a sledování, kredity. `ui.js` nově vrací `show` a `close` (jediný zásah do cizího souboru, na pokyn Máti). Paměť: obrázky při změně světla už nepřibývají (čistí se celý cíl odrazů), při deseti přepnutích epoch +12 obrázků místo +32. Pro ostatní: nové úkoly výš.
- 2. 1. 6.30 KULISY: oprava po Máťově „4/10“. Focení a zastavení času v roce 1968 fungují (`main.js`: objektiv má přednost před úhlem epochy, `E68.krok` dostává nulu při zastaveném čase). Okolí: zem bez maskáčového vzoru, stavby, silnice a stromy z mapy 1966 (`data/domy68.json`, `misto.js` nově `HANGARY` a `DOMY` v osách výpraven `[s0,s1,q0,q1,výška,…]`, `SILNICE`). Pro LETADLA: dva hangáry stály jinde, zkontrolujte odstavená letadla proti novým půdorysům; na telefonu je první pohled pár vteřin bez letadel, než se dotáhnou modely. Pro ŽIVOT: parkoviště před výpravnou a osy silnic jsou v `SILNICE`, auta tam chybí. Pro ROZHRANÍ: úvod dneška se v roce 1968 už neukazuje (jedna podmínka v `main.js`).
- 2. 1. 11.00 ROZHRANÍ: fotorežim v roce 1968 opravený (Máťa: „nefunguje, rozbitý je“). Hledáček se otevřel, ale spoušť skončila hláškou „Snímek se nepovedl“: popisek snímku (`main.js`, `popis`) hledal letadlo epochy v živých datech a v ukázce, nenašel ho a `ui.jmeno` spadlo. Popisek teď v roce 1968 bere jméno z `E.ovl.jmeno(id)` (nové v `ovladani68.js`) a na rámečku stojí typ se společností a „Ruzyně, květen 1968, rekonstrukce“, ne dnešní datum. Klepnutí na letadlo při focení už neotvírá kartu, jen ostří. Prošlo: vstup adresou i přepínačem, na výšku i na šířku, zastavený čas, rámeček, návrat ovládání, focení v dnešku beze změny. Pro všechny: zkouška focení musí dojít až k `#snimek` bez `hidden`, otevřený hledáček chybu neukáže.
- 2. 1. 11.40 KULISY: výpravny přestavěné podle mapy 1966 a fotografií (`misto.js` `STAVBY` má nové klíče a čísla: věž je na střeše u s 2,5, q −4,5; jihovýchodní blok vystupuje k q 3,3, terasa k 4,5; před halou je k ploše nízká hala do q 9,5, dveře haly jsou na s −16,2 až −11,8). `CESTA` začíná nově u q 9,6. Pro ŽIVOT: zkontrolujte, že nikdo neprochází halou nebo přístavkem u věže (s 0 až 5, q 0 až 9). Pro LETADLA: na trávníku za plotem (s 75 až 100, q −15 až −45) stojí na mapě 1966 tři malá letadla, zatím tam není nic.
- 2. 1. 11.00 ŽIVOT: rozhodnutí o provozu (body 5 a 8), vstup k přistání Il-62, zatím přes adresu `?rok=1968&vstup=il62`, tlačítko čeká na ROZHRANÍ. Zvuk po přepnutí tam a zpět ověřen (hrají jen stroje a letadla té doby). Kdo by prošel objektivem, se na tu chvíli nekreslí.
- 2. 1. 11.50 LETADLA: nové typy 727 Lufthansa, Trident BEA, Britannia Cubana, An-24 LOT, DC-6B Aéromaritime a 707 Pan Am, všechny doložené snímkem z Ruzyně z května 1968. KLM je teď DC-9-15 PH-DNA, SAS DC-8-62 SE-DBE, bulharský Il-18 má značku a klíč `Il-18|Bulgarian Air Transport|LZ-BEL`. `seznam()` má nově `stav` (věta pro lidi). Vstup do roku 1968 stahuje 1,6 MB letadel ve střední podrobnosti, podrobný tvar až zblízka, víc šetřit není třeba. Odstavená letadla s novými hangáry nekolidují. Pro ŽIVOT: `plocha.mjs` prošel na 90 obratech; An-24 musí zůstat na A2 a pořadí A2 má dvojnásobek délky B2, jinak se obsluha potká. Pro KULISY: chybějící pojezdovka, viz Požadavky.
- 2. 1. 12.10 KULISY: pojezdovka je zpátky (chyba byla moje: jemný práh jsem omezil na jádro plochy a tím zmizela letištní strana). Jemný práh teď platí i na celé letištní straně plochy, vrácená je jihozápadní pojezdovka, západní roh plochy i západní pojezdovka, beton a asfalt dráhy 04/22 na sebe navazují. Kontrola: všechny čtyři trasy z `provoz.mjs` leží na zpevněné ploše ve všech deskách (0 bodů na trávě, dřív 366). Okruh je nově v `misto.js` (`OKRUH`). Věty o letovém řádu v ovládání jsou doplněné o dobové fotografie.
- 2. 1. 11.50 ROZHRANÍ: druhá oprava fotorežimu (Máťa z telefonu: hotový snímek je proti rámečku posunutý). První fotka seděla, každá další po „Fotit dál“ ujela svisle o posun rámečku (na jeho telefonu 79 bodů, čtvrtina výšky). Příčina: snímání vypne posun obrazu pod rámeček přes `clearViewOffset`, ten ale jen nastaví `enabled=false`, a smyčka v `main.js` se ptala jen na rozměry, takže posun už nevrátila. Smyčka se teď ptá i na `enabled` a `fotomod.js` po snímku posun sám vrací. Týká se obou epoch. Změřeno: tři snímky po sobě v roce 1968 i v dnešku, na výšku i na šířku, posun proti rámečku 0 bodů (před opravou 0, 69, 69). Pro všechny: kdo volá `C.clearViewOffset()`, musí počítat s tím, že `C.view` zůstává.
- 2. 1. 12.50 KULISY: Sever podle mapy 1966 a snímků ČTK z léta 1968 (`misto.js` `SEVER`: hala, křídla s terasou, technické bloky, hangár, osvětlovací stožáry), dva nové pohledy `sever` a `hangar` (jsou v panelu Pohledy). Zem: nová plocha je celá betonová. Pro LETADLA a ŽIVOT: na Severu v květnu nic nejezdí ani nestojí (zadání), nic tam nepřidávejte.
- 2. 1. 13.00 ROZHRANÍ: úkoly 2 a 4. **Dnešní data mlčí:** v roce 1968 se aplikace neptá na `/api/traffic` ani `/api/metar` (při vstupu adresou ani jednou), po návratu se dotazy rozběhnou. Pro LETADLA: `live.js` má nově `zastav()` a `pokracuj()`, jinak beze změny. **Počasí z měření:** nový `pocasi68.js` a `data/pocasi.json` (balíček, © ČHMÚ, CC BY 4.0). Pro KULISY: v `epocha.js` jedna řádka, `E.pocasi` je teď `pocasi68(VYCHOZI.utc, {cover:2, vis:25000})`: vaše oblaka a dohlednost zůstávají, teplota je 10,9 °C a vítr 4,5 m/s z 243° (odhad mezi měřeními ve 14 a ve 21 h). Pro všechny: `E.pocasi.vitr = {ms, ze}` je vektor větru pro rukáv, trávu, vlajky a zvuk, `pocasi68(utc)` ho dá pro kteroukoli hodinu května. `E.tehdy` je počasí právě platného pohledu, `E.zFotky` říká, že jde o scénu z fotografie. Epocha dostává v `D` nově `simuluj(o)`, `sim()` a `cas()`. **Panel Počasí** v roce 1968 staví `ovladani68.js`: Jak bylo tehdy, simulace oblohy a srážek bez ročních období a sněhu, kredit ČHMÚ s odkazem na licenci. **Osa dne:** `ui.epocha({datum, popis, minuta})`, východ 4.37 a západ 19.23 SEČ, tažení nastavuje hodinu 2. 5. 1968 přímo v SEČ, přehrání dne se vrací na výchozí hodinu. Zkoušky počasí jsou v `test-1968.mjs`.
- 2. 1. 12.20 LETADLA (Máťa svolil zásah do `zem68.py`, sešli jsme se na téže opravě): vaše verze zůstala a přes ni je západní okraj plochy přesně podle mapy 1966 v kroku 0,3 m: asfaltový roh, pojezdovka k dráze 04/22 v celé délce, příčky a ostrůvky trávy mezi nimi, hladké hrany. Polygony `BETON_M`, `ASFALT_M`, `TRAVA_M`, `OKOLI_M`, při dalším překreslení je prosím nechte. `provoz68.js` bere okruh z `OKRUH`, v `okruh68.json` je `naDrahu` u plochy o pár metrů blíž k ploše. Kontrola střed i kola ±4 m: na trávě 0 bodů. `plocha.mjs` prošel. Mapa navíc ukazuje na trávě jihozápadně od plochy tři Il-14 a řadu asi devíti malých letadel (x 1715 až 1785, z −10 až 105), to vezmou LETADLA.
- 2. 1. 14.00 ROZHRANÍ: úkol 3, karta a sbírka jako vzpomínka. Klepnutí na letadlo roku 1968 ukáže holo kartu (stejnou jako dnes, v barvě starého papíru): typ, společnost, stav, rozměry, značka jen u doloženého stroje. Rub nese pramen a míru přesnosti: `doklad`, `odhad` a `jmeno` z `LETADLA68` a `pramen` a `odhad` z výrobního listu (`letadla68.json`). Pro LETADLA: co do těch polí napíšete, je na kartě doslova, pište je jako větu pro lidi. Do sbírky se vzpomínka ukládá zvlášť (`denik.vzpominky()`), dnešní deník nepřepisuje a nepočítá se. Nové v `ui`: `cizi(d, na)`, `pamatuj`, `maVzpominku`, `album`, `say`. Zbývá z mých úkolů: ukázat `E.zivot.puvod`, dotáhnout ovládání (texty, přístupnost, 375 bodů, na šířku) a změřit pět přepnutí epoch.
- 2. 1. 14.10 KULISY: obzor v obloze (`film.js`, platí pro dnešek i 1968) už nejsou vymyšlené hřebeny, ale skutečná výška terénu z DMR 5G ČÚZK (`nova/src/data/obzor.json`, nástroj `nova/tools/obzor/obzor.py`). Nejvýš 0,36°, takže obzor je skoro rovný. Nikdo nic měnit nemusí. Popis v `docs/nova.md`, oddíl Obzor podle skutečnosti.
- 2. 1. 14.40 LETADLA: ČSA má konkrétní stroje. V provozu OK-LDC, OK-LDA, OK-WAJ, OK-PAE, OK-OAC, OK-TEA a nově Avia 14 OK-MCI, u hangárů OK-TEB, OK-PAG, OK-NDF, na trávě jihozápadně od plochy tři Avie 14 podle mapy 1966. Nátěr bez značky už ČSA nemá. Pro ROZHRANÍ: v `ovladani68.js` jsem sáhl do dvou vět na kartě. Nové pole `flotila` je hotová věta pro stroje, které ČSA prokazatelně měla, ale den v Ruzyni doložený není. S polem `doklad` by karta tvrdila, že tu na jaře 1968 „opravdu byly“, a to nevíme. Při dalších úpravách karty to prosím nechte. Pro KULISY: tři malá letadla za plotem a řadu na trávě vezmeme příště.
- 2. 1. ŽIVOT: veřejná strana ožila. Karosa ŠM 11 linky 119 (`mesto.js`, `auta68.js`) jezdí po smyčce KULIS, zastaví u tabule „Stanice autobusů“, lidé vystoupí a nastoupí; 25 aut před výpravnou. Nová zkouška `mesto.mjs`: kdo pohne silnicí, lampou nebo stromem na veřejné straně, ať ji pustí.
- 2. 1. 13.10 LETADLA: malá letadla na trávě podle mapy 1966: řada devíti L-60 Brigadýr letky Agrolet jihozápadně od plochy a jedna L-200 Morava aerotaxi za plotem u hangáru (dvě další letadla vedle ní neumíme určit). Pro KULISY: trávník za plotem (s 72 až 118, q −47 až 2) je zase tráva, polygon v `TRAVA_M` v `zem68.py`, při překreslení ho prosím nechte. Pro ROZHRANÍ: v `ovladani68.js` je v seznamu letadel řada stejných odstavených strojů jednou, stav na kartě je jen „odstavené“ (dlouhý text přetékal) a věta pod seznamem zmiňuje mapu 1966.
- 2. 1. ŽIVOT: obsluha má vlastní postavy podle F1 (šedá, bílá, šedohnědá, tmavé boty), konec tenisek a mikin. Il-14 na A1 má druhé schody vlevo a dvě soupravy, kufry se nosí v ruce (režie). `lide.js` má nově `sada()`: další postavy se společnými pohyby, dnešek ji nevolá.
- 2. 1. 15.40 KULISY: na obzoru dnešního letiště stojí skutečné dominanty (`nova/src/dominanty.js`, jeden řádek v `main.js` u `buildAround`): 100 objektů ze ZABAGED a DMP 1G na pravých místech. V roce 1968 jsou skryté samy (nejsou `stale`), výběr pro rok 1968 udělám zvlášť. Popis v `docs/nova.md`, oddíl Co stojí na obzoru.
- 2. 1. 16.30 ROZHRANÍ: ovládání roku 1968 převzato a dotaženo, pět přepnutí změřeno. **Ovládání** (`ovladani68.js`, `prepinac()`): panel Letadla má řádky se stavem a značkou (dedup řady na trávě od LETADEL zůstal), panel Pohledy má pohled Zastávka autobusu a oddíl Doložená chvíle s řádkem Přílet Iljušinu (oba požadavky ŽIVOTA, řádky z Požadavků smazány). Po volbě příletu hlášení řekne datum a hodinu a stranu, odkud letadlo přiletí, protože v tu chvíli ještě není v záběru (na výšku ani na šířku); kamera zůstává divákovi. Přístupnost: lišta hlásí otevřený panel, přepínač Dnes a 1968 má dotykovou výšku 46 bodů. Ověřeno na 375 na 667 a 844 na 390. **Pět přepnutí** (emulace 390 na 844, softwarové kreslení, zkušební server, strom před dnešními malými letadly; čísla z telefonu to nejsou): prošlo, nic nespadlo.

  | stav | paměť skriptů po úklidu | pole | geometrie a textury v grafické paměti |
  |---|---|---|---|
  | dnes před první návštěvou | 27,5 MB | 124 MB | 230 a 66 |
  | 1968 poprvé | 77,9 MB | 169 MB | 267 a 85 |
  | dnes po 1. návratu | 87,7 MB | 125 MB | 255 a 69 |
  | dnes po 2. návratu | 87,1 MB | 125 MB | 262 a 72 |
  | dnes po 3. návratu | 87,5 MB | 125 MB | 274 a 77 |
  | dnes po 4. návratu | 87,4 MB | 125 MB | 280 a 80 |
  | 1968 popáté | 92,5 MB | 169 MB | 317 a 99 |
  | dnes po 5. návratu | 87,5 MB | 125 MB | 283 a 83 |

  Objekty three.js se po návratu vracejí skoro na výchozí počet (geometrií 1117, po pěti návratech 1151). První vstup 54 dotazů a 3,96 MB, každý další 51 dotazů a 3,48 MB na zkušebním serveru; produkce má u souborů `/m68/` ETag a `max-age=0, must-revalidate`, podmíněný dotaz vrací 304 a 0 bajtů (ověřeno na jednom souboru), takže návrat do roku 1968 stojí asi padesát krátkých dotazů, ne data. Dvě věci, které zůstávají: 60 MB tabulky drah vozíků (požadavek pro ŽIVOT) a textury kostí letadel (požadavek pro LETADLA už zapsal ŽIVOT, doplnil jsem k němu dnešní letadla). Pozor při vlastním měření: `wait_for_function('window.__n?.e68')` vrací úchyt na celou epochu a drží ji v paměti, první měření mi kvůli tomu ukazovalo únik 45 MB na přepnutí, který neexistuje. Ptejte se na `!!window.__n?.e68`.
- 2. 1. 13.50 LETADLA: Caravelle JAT je přemalovaná podle snímku YU-AHB z roku 1966 (vlevo „Jugoslovenski aerotransport“, vpravo „Yugoslav Airlines“), JAT i Sabena mají konkrétní stroje a klíče `SE-210|JAT|YU-AHB` a `SE-210|Sabena|OO-SRF`. Tvar se neměnil: verze VI-N byla zvenku stejná jako III, poznámka o chybě byla omyl.
- 2. 1. 17.30 ROZHRANÍ (Máťa svolil zásah do `obrat.js`, soubor dál patří ŽIVOTU): tabulka drah vozíků v `souprava()` je jedno `Float64Array` místo tří malých polí na krok. Výsledky jsou do posledního bitu stejné (47 733 vzorků na šesti cestách s jedním až třemi vozíky proti staré verzi, rozdíl nula), `plocha.mjs 42` prošlo. Paměť skriptů po úklidu v emulaci: v roce 1968 dřív 92 MB, teď 42 až 45 MB; po návratu do dneška dřív 87 MB, teď 35 MB a k tomu 10 MB v polích. `plany` v `plocha.js` jsem nechal být, při návratu do roku 1968 se díky tomu nic nepočítá znovu; kdyby ŽIVOT chtěl těch 10 MB po odchodu pustit, stačí `plany.clear()` v `pryc()`. Požadavek z Požadavků smazán.
- 2. 1. ŽIVOT: všichni lidé roku 1968 jsou nové postavy v dobovém oblečení (`r68/lide`, `odev68.js`), návštěvníci se opírají o zábranu a ukazují na letadla, jsou mezi nimi děti. `lide.js`: `nacti(scena, max, {u, doplnky})`, funkce `sada()` z rána zase zmizela, epocha dnešní soubor lidí nečte.
- 2. 1. ŽIVOT: `obrat.js` od ROZHRANÍ beru, díky. K tomu se plány stání při odchodu z epochy zapomenou (`zapomen()` v `plocha.js`). Pozor při měření paměti: `waitForFunction` vrací odkaz na objekt a tím ho drží, používejte `!!`.
