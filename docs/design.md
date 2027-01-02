# Design aplikace

Jazyk od 1. 1. 2027: porcelán na teplé tmavé (`--yel` je dnes porcelánová `#f4ecd8`), barvu nese obloha a aerolinky. Světlá cedule je směr, tmavá místo, kde právě jsi, červená dráha. Tmavě modré, žluté a krabičce PRG se vyhýbáme kvůli koluje.pl a map.flights. Písmo Overpass. Každý prvek musí mít důvod, jinak jde pryč. Ovládání nikdy nepřebije scénu. Laťka je lanovka.app.

## Audit 1. 1. 2027
22 stavů, 390 × 844 a 1369 × 885 (rozložený iPhone Duo), 12:20 a 21:30, živá data z nahrávky 30. 11. 2026. Emulace v Chromiu se softwarovým vykreslováním: platí pro rozložení a texty, ne pro rychlost a ne pro skutečné výřezy displeje rozloženého telefonu.

Podle důležitosti:
1. **Hotovo.** Panel narážel do doku. Na 1369 × 885 se kryly o 3 body (všech pět měřených panelů), spodní hrany panelu, karty a doku byly každá jinde a panel zakrýval letadlo.
2. **Hotovo.** Aplikace si protiřečila, co je živé: „Praha právě létá“ nad ukázkou, v hlavičce 8 letadel a v úvodu 3.
3. **Hotovo.** Cedule: 14 kusů bez pořadí, dvakrát VAL, Panorama měla tři jména (BONBON, P, Panorama).
4. **Hotovo.** Chyba byla prázdná černá obrazovka a skript po ní spadl. Načítání mělo dvakrát PRG a tečku bez textu.
5. **Hotovo.** Chyběla společná sada: 19 velikostí písma v bodech, přes 15 rádiusů, 17 různých délek animací.
6. **Hotovo.** Karta letadla: žluté tlačítko bylo „Nesledovat“, „Naklánět telefonem“ mělo trvalý řádek.
7. **Hotovo.** „Co je skutečné a co ne“ byla stěna textu.
8. **Hotovo.** Místa na telefonu: pod mapkou byl vidět jediný řádek, T2 a D se na mapce kryly.
9. **Hotovo.** Popisky v Tower Mode a na vyhlídce byly na světlém pozadí málo čitelné, v klidu zůstávaly hodiny bez dvojtečky.
10. **Hotovo.** Jména typů z vysílače, jednotné jméno aerolinky, šipky u jediného listu sbírky.

## Společná sada
Proměnné jsou nahoře ve stylech `public/index.html`, `sbirka.css` si je bere odtud. Nové pravidlo nemá mít vlastní číslo.
- Písmo `--f1` až `--f7`: 13 drobné, 15 ovládání, 16 text, 18 název, 23 nadpis, 30 číslo, 44 velké číslo.
- Rádius: `--r1` 5 cedule, `--r2` 12 tlačítko a plovoucí štítek, `--r3` 20 panel, dok, dialog.
- Plochy: `--plocha` s `--hrana` (panel, dok), `--pan` (štítek nad scénou), `--tl` (tlačítko na panelu), `--dno` (zahloubení).
- Pohyb: `--c1` stisk, `--c2` drobnost, `--c3` panel, `--c4` scéna, křivky `--ven` a `--ease`.
- Ikony: čára 1,8 v poli 24, i křížek.
- Vlastní míry mají jen předměty: holo karta, desky sbírky, překlápěcí tabule, hledáček, osa dne.

## Barva tečky
Zelená je skutečné, šedomodrá odhad, oranžová (`--rez`) naše režie. Platí v hlavičce i v dialogu. Dialog má nahoře tři věty a pod nimi rozkliky: kdo přidává odstavec, přidá nové `<details>`.

## Načítání a chyba
`#nacitam` v `index.html`, hlásí ji `window.__chyba(druh)` v malém skriptu před modelem, takže funguje, i když se model vůbec nestáhne. Druhy: `webgl`, `sit`, `grafika` (telefon aplikaci na pozadí sebral grafiku a do dvou vteřin ji nevrátil), `jine`. Pozadí `pozadi.jpg` (10 kB) se stahuje jen při chybě.

## Karta letadla
- Hlavní tlačítko je vždy jedno: Sledovat, a když už se sleduje, Do sbírky. Náklon telefonem je ikona přímo na kartě a po povolení zmizí.
- Fotí se jen vybrané letadlo: po každém úhlu se odhlásí z vrstvy 1 (`foto.js`). Dřív v ní zůstávalo a lezlo do karet sousedům.
- Expozice se neměří z prázdného záběru. Dřív z něj vyšla bílá karta.

## Rozložení
- **Dok** (osa dne a pod ní pět tlačítek) stojí vždy dole uprostřed, na telefonu naležato vpravo. Foťák a zvuk jsou vpravo nahoře.
- **Úvod** stojí uprostřed nad dokem a je stejně široký jako on, na všech displejích na výšku i na širokých. Záběr se nad něj zvedne.
- **Panel a karta** stojí od 760 bodů vlevo: okraj 12 bodů, panel 400, karta 372. Spodní hranu mají společnou s dokem, pod 1320 bodů dok uhne doprava. Na telefonu na výšku stojí panel nad tlačítky a osa se schová, kromě panelu Světlo.
- **Střed záběru** se při otevřeném panelu posune doprostřed volného místa vedle něj (`misto` a `bok` v `ui.js`, `setViewOffset` v `main.js`). Platí i pro sledované letadlo.
- Nízký displej na šířku (do 480 bodů): panel vlevo, dok vpravo, mezi nimi 12 bodů.

## Živě a ukázka
- Počet letadel v úvodu je stejné číslo jako v hlavičce (`live.count`) a mění se s ním.
- Nad ukázkou se nikdy nepíše nic, co zní jako živý provoz. Když nad Prahou zrovna někdo vysílá, úvod to řekne a nabídne „Pustit živě“.
- „Ukaž mi letadlo“ naživo počká na první letadlo (data jsou o půl minuty pozadu, modely se stahují). Dřív v té chvíli samo přepnulo do ukázky.

## Cedule ve scéně
- Jedno místo má jedno jméno: ve scéně, na mapce i v seznamu (`ced` a `id` v `mista.js`).
- Pořadí `pri`: 1 terminály, věž a dráhy (do 1500 m, dráhy do 3600 m), 2 prsty a vyhlídky (do 620 m), 3 Panorama a 007 (do 400 m). Nejvýš tři na telefonu, pět na širokém displeji, místo, kde právě jsi, se ukáže vždy.
- Vyhlídka má na ceduli oko.
- Cedule svítí jen bez panelu, nebo s Místy. U karty letadla, Světla, Letadel a úvodu zmizí.

## Osa dne
Vzor je osa let z lanovka.app (`nova/src/osaDne.js`, `public/nova/osa-dne.css`). Letadlo stojí v čase, který je ve scéně, tažením se posune světlo, přehrání projede 24 hodin za 36 vteřin a skončí v přítomnosti. Barvy pruhu se počítají z výšky slunce (`nebeDne`), body jsou východ a západ (`vychody`). Levé ouško říká Teď nebo období a čas a otevře volbu Teď, Dnes, Léto, Zima. Pravé osu sklopí, prohlížeč si to pamatuje.

Zavržené 1. 1. 2027: kruhové kolečko voleb dole (`fce482f`). Zabíralo pětinu displeje a nahrazovalo to, co lidé hledají nejčastěji.

## Holo karta: rohy, rub, stažení
- **Rohy.** Fólie a lesk se posouvají pozadím (`background-position`), ne vlastní vrstvou. Posouvanou vrstvu uvnitř zaoblené karty iPhone v rohu neořízl, a vzniknul barevný čtvereček. Zaoblení má každá vrstva sama (`clip-path`) a je zapečené i do vzoru fólie.
- **Rub** (`nova/src/rub.js`, `public/nova/karta-rub.css`, skládá `rub()` v `ui.js`): ťuknutí kartu otočí. Líc je pro každého (metry, km/h), rub mluví řečí věže a je pro spottery. Nadpis je imatrikulace, pod ní typ a země registrace, pečeť nese adresu ICAO (hex). Pod tím letový proužek: volací znak, kód typu ICAO, squawk (na zemi nebo v ukázce stání), u letícího druhý řádek s letovou hladinou (od 5 000 ft tlakové výšky `FL`, níž stopy nad mořem), rychlostí v uzlech a kurzem. Volání na frekvenci s přečtením počítačovým hlasem zůstává. U letu se známou trasou mapa (do asi 2 500 km rovná, dál koule) se stínem skutečné noci a pod ní vzdálenost, jinak půdorys modelu s délkou a rozpětím. Tramvaj T3 a rok prvního letu typu 1. 1. 2027 zmizely, Máťa: nic pro spottery. Co zdroje nedávají (výrobní číslo, stáří stroje, motory), tam není a nevymýšlí se. Squawk bere `live.js` z `/api/traffic` (pole `sq`). Karta uložená do sbírky si proužek nechává tak, jak byl při zápisu. Starší uložené karty převádí `novyRub` v `karta.js`. Mapa se stahuje až při prvním otočení (`public/nova/svet.json`, 14 kB, Natural Earth přes world-atlas, volné dílo).
- **Zdroje údajů:** volací znaky Wikipedia List of airline codes a FlightAware; roky prvních letů Airbus, Embraer, Wikipedia, Flightglobal, AIN; T3 14 × 2,5 m. Co zdroj nemá, rub neukáže. Hlas je počítačový, ne nahrávka.
- **Stažení:** tah dolů kartu schová celou, na liště zůstane ouško s číslem letu v barvě aerolinky.
- **Foto:** střed záběru se zvedá na střed rámečku (`foto.posun`), do 1. 1. 2027 se posouval na opačnou stranu a fotka byla o dvojnásobek vedle.
- **Osa dne** je ve výchozím stavu sklopená (`ruzyne-osa2`).

## Počasí a období
Vzor je panel Vzhled z lanovka.app. Tlačítko Počasí na liště (i ouško osy dne) otevře volby: Teď podle skutečnosti, Roční období (Dnes, Jaro 20. 4., Léto 21. 6., Podzim 10. 10., Zima 21. 12.), Obloha (čtyři stupně oblačnosti) a Počasí (Sucho, Mlha, Déšť, Sníh, Bouřka). Déšť a sníh si samy přitáhnou oblačnost.

Volba vyrobí stejný objekt, jaký jinak přijde z meteostanice (`sim` v `main.js`, skládá ho `simuluj` v `ui.js`), takže na ni reaguje všechno, co reaguje na skutečné počasí: světlo, obloha, srážky, mokrá plocha, zvuk i život letiště (pluhy, odmrazování, přerušené odbavení za bouřky). Hlavička říká, co běží, například „Zima, sněží“. Dokud je zvoleno cokoli jiného než Teď, je to simulace a panel to píše.

Co model proti lanovce zatím neumí vykreslit (soubory KULIS): druhy oblaků ve vrstvách, ležící sníh, barvy podzimu a jarní květy, přízemní mlhu a blesky.

## Květen 1968, část ROZHRANÍ

Zadání je v balíčku PRG-1968-Cowork (vydání 1.0, 1. 1. 2027). Domluva čtyř chatů, stav a deník jsou v `docs/1968-koordinace.md`, tady je jen to, co ROZHRANÍ postavilo.

- **Dnešní data v roce 1968 mlčí** (2. 1. 2027): `live.zastav()` a `live.pokracuj()` (`live.js`), v `main.js` proměnná `ticho`. Při vstupu adresou `?rok=1968` se na provoz ani počasí nezeptá ani jednou, po návratu do dneška se dotazy rozběhnou. Když se rok 1968 nenačte, rozběhnou se taky.
- **Počasí roku 1968** (`ruzyne1968/pocasi68.js`, `data/pocasi.json`): teplota a vítr z měření stanice Praha Ruzyně v 7, 14 a 21 hodin SEČ. Mezi termíny se interpoluje teplota a složky vektoru větru a stav se označí „odhad mezi měřeními“, před sedmou a po jednadvacáté platí nejbližší měření. O dešti v určitou hodinu se nic netvrdí, oblaka a dohlednost jsou režijní volba KULIS. Výchozí `E.pocasi` epochy je z těchto dat (jedna řádka v `epocha.js`), `E.pocasi.vitr = {ms, ze}` je vektor pro rukáv, trávu, vlajky a zvuk.
- **Panel Počasí v roce 1968** staví `ovladani68.js` (klepnutí na Počasí i na štítek osy dne zachytí dřív než dnešní panel): řádek Jak bylo tehdy s měřením pro hodinu, která je právě ve scéně, u záběru z fotografie „Podle fotografie“ bez teploty; simulace oblohy a srážek bez ročních období a bez sněhu; pod tím pramen a kredit © ČHMÚ, CC BY 4.0 s odkazem na licenci. Do scény jde simulace přes `D.simuluj(o)`, dnešní podobu dat dává `ui.simPoc({o,p})`.
- **Osa dne v roce 1968** (`ui.epocha({datum, popis, minuta})`, `osaDne.js`, `slunce.js`): východ a západ slunce 2. 5. 1968 (4.37 a 19.23 SEČ), štítek „Květen 1968 17:28“, tažení nastavuje hodinu toho dne v SEČ (ne přes dnešní datum, v létě by se lišila o hodinu) a přehrání dne se vrátí na hodinu, ze které se hrálo. `ui.epocha(null)` vrací dnešek.
- **Karta a sbírka jako vzpomínka** (2. 1. 2027): klepnutí na letadlo roku 1968 ukáže holo kartu v barvě starého papíru (`#7a5230`, třída `hist`), ne dnešní barvu aerolinky. Líc: typ, společnost, stav, rozměry, značka jen u doloženého stroje, jinak „Bez doložené značky“. Rub: místo mapy text o prameni a míře přesnosti (doklad stroje, odhady nátěru a modelu, pramen rozměrů) a patička „Pohyb na ploše je rekonstrukce“. Kartu staví `ovladani68.js` a ukazuje ji přes `ui.cizi(d, na)`; akce s `a:'x:…'` se vracejí do epochy. Do sbírky jde přes `ui.pamatuj` do vlastního seznamu `denik.vzpominky()` (localStorage `ruzyne-vzpominky`, klíč `v68:typ|společnost|značka`): dnešní deník se nepřepisuje, vzpomínky nemají počty ani body a na deskách se nepočítají mezi letadla, typy a aerolinky. V albu leží za dnešními kartami, kapsa má štítek 1968. Smazat sbírku maže i vzpomínky, zkopírovaný seznam je má na konci.
- **Fotorežim v roce 1968**: popisek snímku bere jméno z `E.ovl.jmeno(id)`, na rámečku je „Ruzyně, květen 1968, rekonstrukce“. Posun obrazu pod rámeček se po snímku vrací (`main.js` se ptá i na `C.view.enabled`).
- `nova/src/ruzyne1968/cas.js`: čisté funkce bez scény, sítě a DOM. Nic je zatím nenačítá, dnešní balík `nova.js` se nezměnil.
  - Čas je vždy pražský SEČ (UTC+1, v květnu 1968 bez letního času) a počítá se aritmetikou, ne pásmem zařízení: `okamzik`, `rozloz`, `hodiny`, `datum`.
  - `VSTUPY`: 2. května 17.28, 7. května 11.15 a scéna z fotografie (bez dne, `t:null`).
  - `posledni` a `zapamatuj` (localStorage `ruzyne-1968`): první zapnutí 2. 5. 17.28, příště poslední vybraný okamžik.
  - `polozky(pohyby, udalosti, den, {b})`: řád úrovně A, B jen na požádání, X nikdy, přistání Il-62 jen 2. 5. a právě jednou. Každá položka nese pramen, odkaz a míru přesnosti pro kartu a tabuli.
  - `dalsiDej(polozky, t)`: nejbližší děj téhož dne a `posunMin`, o kolik se posunou hodiny. Rozhraní ten posun vždy ukáže. Přes půlnoc se samo nejde, `jinyDen` mění den jen na pokyn člověka a po 31. 5. nabízí začátek měsíce.
- `nova/src/ruzyne1968/data/pohyby.json`, `udalost.json` a `pocasi.json`: beze změny z balíčku.
- `node nova/tools/test-1968.mjs`: povinné počty ze zadání (2. 5. 11 a 25 položek, 7. 5. tři v 11.25, JU360 40 minut, SK955, LZ101, OK561 a OK562, SU095 a SU096, žádný LO261) a pražské datum při pásmu New Yorku, Tokia a UTC.
- **Ovládání roku 1968 po převzetí** (2. 1. 2027, `ovladani68.js`, `prepinac()` v `main.js`): panel Letadla má řádky (typ a společnost, stav, vpravo značka, odstavené stroje na konci, řada stejných na trávě jednou). Panel Pohledy má navíc pohled Zastávka autobusu (místo fotografa snímku z Archivu DP) a oddíl Doložená chvíle s řádkem Přílet Iljušinu (`E.vstup('il62')`, popis a odkaz na pramen z `E.vstupy`). Po jeho volbě hlášení řekne datum a hodinu, a když letadlo ještě není v záběru, ze které strany přiletí (počítá se z kamery). Kameru to divákovi nebere. Tlačítka lišty hlásí otevřený panel (`aria-expanded`), přepínač Dnes a 1968 je skupina Období s dotykovou výškou 46 bodů, čipy pohledů se zalamují a mají 44 bodů.
- **Pět přepnutí epoch** (2. 1. 2027, emulace 390 na 844, softwarové kreslení, ne telefon): prošlo. Paměť skriptů po úklidu 27 MB před první návštěvou, 92 MB v roce 1968, 87 MB po návratu a dál neroste. Těch 60 MB navíc byla tabulka drah vozíků (`souprava()` v `obrat.js`); od 2. 1. večer je to jedno pole čísel a paměť skriptů je 42 až 45 MB v roce 1968 a 35 MB po návratu. Grafická paměť: po každé návštěvě zůstane 7 malých textur kostí letadel (nejvýš 16 na 16 bodů), předáno LETADLŮM. Při návratu do roku 1968 se soubory znovu čtou, produkce na ně odpovídá 304 bez dat. Tabulka je v deníku `docs/1968-koordinace.md`.
- Zbývá: jen to, co je potřeba ověřit na telefonu (zvuk sluchem, uložení a sdílení snímku, plynulost).
