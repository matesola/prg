# Design aplikace

Jazyk vychází z letištních cedulí: žlutá je směr, černá se žlutým rámem místo, kde právě jsi, červená dráha. Písmo Overpass. Každý prvek musí mít důvod, jinak jde pryč. Ovládání nikdy nepřebije scénu. Laťka je lanovka.app.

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
- Vlastní míry mají jen předměty: holo karta, desky sbírky, překlápěcí tabule, hledáček, světla v doku.

## Barva tečky
Zelená je skutečné, šedomodrá odhad, žlutá naše režie. Platí v hlavičce i v dialogu. Dialog má nahoře tři věty a pod nimi rozkliky: kdo přidává odstavec, přidá nové `<details>`.

## Načítání a chyba
`#nacitam` v `index.html`, hlásí ji `window.__chyba(druh)` v malém skriptu před modelem, takže funguje, i když se model vůbec nestáhne. Druhy: `webgl`, `sit`, `grafika` (telefon aplikaci na pozadí sebral grafiku a do dvou vteřin ji nevrátil), `jine`. Pozadí `pozadi.jpg` (10 kB) se stahuje jen při chybě.

## Karta letadla
- Hlavní tlačítko je vždy jedno: Sledovat, a když už se sleduje, Do sbírky. Náklon telefonem je ikona přímo na kartě a po povolení zmizí.
- Fotí se jen vybrané letadlo: po každém úhlu se odhlásí z vrstvy 1 (`foto.js`). Dřív v ní zůstávalo a lezlo do karet sousedům.
- Expozice se neměří z prázdného záběru. Dřív z něj vyšla bílá karta.

## Rozložení
- **Dok** stojí vždy dole uprostřed.
- **Úvod** stojí uprostřed nad dokem a je stejně široký jako on, na všech displejích na výšku i na širokých. Záběr se nad něj zvedne.
- **Panel a karta** stojí od 760 bodů vlevo: okraj 12 bodů, panel 400, karta 372. Od 1320 bodů mají společnou spodní hranu s dokem, pod 1320 stojí panel nad ním.
- **Střed záběru** se při otevřeném panelu posune doprostřed volného místa vedle něj (`misto` a `bok` v `ui.js`, `setViewOffset` v `main.js`). Platí i pro sledované letadlo.
- Nízký displej na šířku (do 480 bodů): panel vlevo, dok vpravo, mezi nimi 12 bodů.

## Živě a ukázka
- Počet letadel v úvodu je stejné číslo jako v hlavičce (`live.count`) a mění se s ním.
- Nad ukázkou se nikdy nepíše nic, co zní jako živý provoz. Když nad Prahou zrovna někdo vysílá, úvod to řekne a nabídne „Pustit živě“.
- „Ukaž mi letadlo“ naživo počká na první letadlo (data jsou o 15 vteřin pozadu, modely se stahují). Dřív v té chvíli samo přepnulo do ukázky.

## Cedule ve scéně
- Jedno místo má jedno jméno: ve scéně, na mapce i v seznamu (`ced` a `id` v `mista.js`).
- Pořadí `pri`: 1 terminály, věž a dráhy (do 1500 m, dráhy do 3600 m), 2 prsty a vyhlídky (do 620 m), 3 Panorama a 007 (do 400 m). Nejvýš tři na telefonu, pět na širokém displeji, místo, kde právě jsi, se ukáže vždy.
- Vyhlídka má na ceduli oko.
- Cedule svítí jen bez panelu, nebo s Místy. U karty letadla, Světla, Letadel a úvodu zmizí.

## Kolečko voleb

Od 1. 1. 2027 je hlavní ovládání jeden prstenec místo spodní lišty (`nova/src/kolo.js`, `public/nova/kolo.css`, vše jen s třídou `body.kolo`).

Otáčení mění to, co je nad ním vybrané: Světlo (hodiny dne, červené dílky jsou skutečný východ a západ) nebo Přiblížení (ohnisko v mm, přepočtené přes úhlopříčku obrazu na kinofilm). Podtržená volba vedle nich vrací na Teď, případně na celý záběr. Bílá spoušť otevře fotomód s nejbližším ohniskem. Letadla a Místa otevírají dosavadní panely, název vlevo nahoře otevře Více, u vybraného letadla jeho kartu.

Tah k okraji kolečko zasune a nechá tenký lem, ťuknutí kamkoli do scény nebo na lem ho vrátí. Zmizí i cedule a název, zůstává jen věta o tom, že běží ukázka. Na výšku je dole, od 760 bodů šířky a na telefonu naležato u pravého okraje.

Barva pásu jde podle výšky slunce nad obzorem, pod mrakem zešedne. Plochý tvar bez lesku a rýhování. Písmo Familjen Grotesk (SIL OFL 1.1), zatím jen u kolečka a názvu. Plátno se kreslí jen při změně, zasouvání je posun hotového obrázku.

Cesta zpátky: Více, Vrátit původní ovládání (pamatuje si volbu v prohlížeči), jednorázově `?stare`. V gitu je poslední stav bez kolečka `e1d9e71`, samotné kolečko `fce482f`.
