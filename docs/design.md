# Design aplikace

Jazyk vychází z letištních cedulí: žlutá je směr, černá se žlutým rámem místo, kde právě jsi, červená dráha. Písmo Overpass. Každý prvek musí mít důvod, jinak jde pryč. Ovládání nikdy nepřebije scénu. Laťka je lanovka.app.

## Audit 1. 1. 2027
22 stavů, 390 × 844 a 1369 × 885 (rozložený iPhone Duo), 12:20 a 21:30, živá data z nahrávky 30. 11. 2026. Emulace v Chromiu se softwarovým vykreslováním: platí pro rozložení a texty, ne pro rychlost a ne pro skutečné výřezy displeje rozloženého telefonu.

Podle důležitosti:
1. **Hotovo.** Panel narážel do doku. Na 1369 × 885 se kryly o 3 body (všech pět měřených panelů), spodní hrany panelu, karty a doku byly každá jinde a panel zakrýval letadlo.
2. **Hotovo.** Aplikace si protiřečila, co je živé: „Praha právě létá“ nad ukázkou, v hlavičce 8 letadel a v úvodu 3.
3. **Hotovo.** Cedule: 14 kusů bez pořadí, dvakrát VAL, Panorama měla tři jména (BONBON, P, Panorama).
4. Chyba je prázdná černá obrazovka a skript po ní spadne. Načítání má dvakrát PRG a tečku bez textu.
5. Chybí společná sada: 19 velikostí písma v bodech, přes 15 rádiusů, 17 různých délek animací, přes tucet skoro stejných tmavých.
6. Karta letadla zabere na telefonu půl obrazu, žluté hlavní tlačítko je „Nesledovat“, „Naklánět telefonem“ má trvalý řádek.
7. „Co je skutečné a co ne“ je osm odstavců bez opory pro oko.
8. Místa na telefonu: pod mapkou je vidět jediný řádek, cedule T2 a D se na mapce kryjí (25 × 28 bodů).
9. Popisky v Tower Mode a na vyhlídce jsou na světlém pozadí málo čitelné. V klidu zůstávají v ukázce hodiny bez dvojtečky.
10. Drobnosti: „Voyager Kc2 (a330-243mrtt)“, šipky u „List 1 z 1“, Smartwings a Smart Wings, pata odkazu 42 bodů.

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
