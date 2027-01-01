# Sprity letadel: původ a licence

Sprity v této složce jsou předrenderované pohledy (36 natočení v pohledu 35°, pohled shora, masky ocasu, motorů a břicha) z 3D modelů
z repozitáře https://github.com/Flightradar24/fr24-3d-models (licence GNU GPL v2), které jsou odvozené z modelů projektu FlightGear
(https://github.com/FGMEMBERS).

Úpravy: převod glTF 1.0 na 2.0 (gltf-pipeline), normalizace orientace, u některých modelů odstraněny textury s logy výrobců
(A321, A220, Q400, 787, A350, A380, Citation, PA-28), vlastní studiové osvětlení, render v Three.js.

Tyto sprity jsou šířeny pod licencí GNU GPL v2. Zdrojová data (modely) jsou dostupná v uvedeném repozitáři,
skript pro předrenderování je v docs/4.0-letadla.md.

Livreje kreslené aplikací jsou stylizované barvy aerolinek (bez log a nápisů). Nejde o skutečné livreje a nejsou spojené s aerolinkami.

## Skutečné livreje (4.1)
Soubory `<model>-<ICAO aerolinky>.*.webp` jsou rendery s texturami livrejí z projektu FlightGear (FGMEMBERS/A320-family,
FGMEMBERS/737-800, FGMEMBERS/E-jet-family), licence GNU GPL v2. Autorská práva k texturám pokrývá GPL v2.
Loga, názvy a ochranné známky aerolinek zůstávají majetkem jejich vlastníků. Malá Ruzyně není s aerolinkami spojena,
livreje slouží jen k zobrazení skutečných letadel těchto aerolinek podle živých dat.
Použité textury: A319-111/EZY, A319-111/AFR, A320-231/WZZ, A320-211/VLG (A320 rodina), RYR-800, KLM-800 (737-800),
ERJ190/KLC, ERJ170/LOT (E-jety).

## Pohyblivé modely (nová verze, public/m4)
Rodiny A320, 737, A220 a E-Jet jsou převedené z modelů FlightGear, licence GNU GPL v2:
- https://github.com/legoboyvdlp/A320-family (draci, podvozek, motory CFM56, LEAP-1A, V2500, PW1100G, nátěry AUA, BAW, DLH, QTR, SAS, SWR)
- https://github.com/YV3399/737-800YV (737-800 a nátěry 737)
- https://github.com/GodBoyBr/CSeries (A220-100 a A220-300, nátěry Swiss a airBaltic)
- https://github.com/YV3399/E-jet-family-YV (E170, E175, E190, E195 a E2, nátěry KLM Cityhopper, LOT, Helvetic, Finnair, British Airways, SAS)
Zdrojová data jsou v uvedených repozitářích, převodní skripty v `nova/tools/letadla`, výsledek je šířen pod GNU GPL v2.
Úpravy: osy závěsů přepsané z animačních souborů, sloučení a zjednodušení geometrie, nátěr na jednom archu, délky A319, A321, 737-700
a 737-900 odvozené posunem úseků trupu, motor a spodní winglet 737 MAX odvozené z 737-800, imatrikulace z předloh vymazané, u easyJetu
odstraněné „.com“, nálepky výrobců motorů přemalované. A220-300 má trup z vlastní předlohy a křídla, podvozek, motory a ocas z A220-100,
u Swiss je odstraněný nápis CSeries a jméno SWISS přepsané čistým písmem na stejném místě (`nova/tools/letadla/swiss_napis.py`), u ostatních jsou červené rámečky východů přebarvené na šedo.
Širokotrupá letadla (`public/m4/si-*`, `public/m4/l/si-*`), vše GNU GPL v2: 787 z github.com/IskenderWang/787-family, 777 z github.com/franck-vmd/Boeing-777-Flightgear, A330 z github.com/JMaverick16/Airbus_A330,
A350 z github.com/FGMEMBERS/A350XWB, A380 z github.com/FGMEMBERS/A380-omega, nátěry A350 z github.com/naviat-dev/FG-Liveries. Úpravy: rozměry podle výrobce, podvozek srovnaný k zemi, nátěry přenesené na jeden arch, smazané imatrikulace, zjednodušená síť (`nova/tools/letadla/siroke*.py`).
E-Jety: délky, rozvory a rozchody srovnané na rozměry výrobce, okna a podvozek znovu rozestavěné, kryt hlavní nohy vlastní, nápisy LOT přeměřené podle fotografií,
nápis Austrian pochází z textury v legoboyvdlp/A320-family, nátěr Air Dolomiti je vlastní kresba podle fotografií. Fotografie samy v aplikaci nejsou.
Nátěry AEE, AFR, CSA, EIN, EZY, FIN, IBE, TAP, VLG a WZZ jsou přenesené z textur v public/m3 (stejná licence).
Condor, Air Arabia, Eurowings, ASL Airlines a další bez předlohy mají jen barvy a jméno obyčejným písmem, bez loga.

## Pozemní technika (nová verze, public/m4/technika.*)
Cisterna, catering, odmrazovač, sypač s pluhem, tahač Schopf, pásový nakladač, vozíkový tahač, plošinka s kontejnerem, agregát, Transporter,
Panther, schody a nakladač kontejnerů jsou převedené z modelů FlightGear, licence GNU GPL v2:
https://github.com/FGMEMBERS-TERRAGIT/terragit (Models/Airport, Models/Transport).
Úpravy: rozdělení na díly s osami, sloučení a zjednodušení geometrie, jeden společný atlas, přebarvení podle fotek z Ruzyně, cizí loga
a nápisy přemalované, Panther zkrácený na tři nápravy, světla a řidiči dodělaní. Převodní skripty jsou v `nova/tools/technika`,
výsledek je šířen pod GNU GPL v2.
Cobus 3000, Douglas TBL 180, klecové vozíky, trolejbus, osobní auta, dodávka, kužely a zavazadla jsou vlastní modely podle fotografií,
fotografie samy v aplikaci nejsou.

## Lidé (public/m4/lide.bin, public/m4/lide.webp)

- Těla, oblečení, vlasy a textury: MakeHuman / MPFB, CC0 1.0, převzaté přes projekt humanforge (github.com/abdulrehman043/humanforge, kód MIT, data CC0). Pracovní oděvy jsou přemalované (nova/tools/lide/arch.py).
- Chůze a postoje: CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu), volně k jakémukoli použití. Vznikla s podporou NSF EIA-0196217. Převod do BVH: github.com/una-dinosauria/cmu-mocap.
- Signály navigátora, překládání zavazadel a sed řidiče jsou vlastní, signály podle ICAO Annex 2, dodatek 1.

## Zvuky (public/zvuk)

Terénní nahrávky z mapy radio aporee, stažené z archive.org. Úpravy: výřezy, smyčky, vyrovnání hlasitosti, převod na mono nebo menší datový tok (`nova/tools/zvuk/strih.py` a `letadla.py`).

- plocha.mp3: odbavovací plocha, letiště Porto, maciej janasik, volné dílo, https://archive.org/details/aporee_20036_23331
- svist.mp3: letištní plocha, Poznań Ławica, maciej janasik, volné dílo, https://archive.org/details/aporee_64532_74475
- tah.mp3, start1.mp3: konec dráhy, letiště Mnichov, Jan Krtička, volné dílo, https://archive.org/details/aporee_70347_82011
- prelet1.mp3, prelet2.mp3: pod sestupovou rovinou dráhy 12R, Minneapolis, Matt Todd, volné dílo, https://archive.org/details/aporee_57444_65740
- piskot.mp3, vrtule.mp3, start2.mp3, start3.mp3, preletV.mp3: Spotter Park u dráhy 30L, Minneapolis, 7. 2. 2023, Matt Todd, volné dílo, https://archive.org/details/aporee_55938_68200
- startT.mp3: vzlet u letiště Taoyuan, Wu Tsan-Cheng, CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/), výřez, filtr proti cikádám, https://archive.org/details/aporee_37365_42790
- preletT.mp3: přistání u letiště Taoyuan, Wu Tsan-Cheng, CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/), výřez, https://archive.org/details/aporee_37614_43061
- startC.mp3: vzlet nákladního Boeingu 747, Liège Bierset, fotoralf, CC BY-SA 3.0 (https://creativecommons.org/licenses/by-sa/3.0/), výřez, soubor je dál pod stejnou licencí, https://archive.org/details/aporee_4239_5604
- motor.mp3: autobus, Poznań Górczyn, maciej janasik, volné dílo, https://archive.org/details/aporee_19056_22101
- pas.mp3: zavazadla na pásu, Letiště Praha, 3. 5. 2023, Piotrek Zyla, volné dílo, https://archive.org/details/aporee_63549_73140
- hlaseni1.mp3, hlaseni2.mp3: hlášení odletů, Letiště Praha, 3. 5. 2023, Piotrek Zyla, volné dílo, https://archive.org/details/aporee_63549_73139
- skrivan.mp3: skřivani v Praze, Miloš Vojtěchovský, volné dílo, https://archive.org/details/aporee_53813_61519
- pipa.mp3: couvající traktor z nahrávky „chiffchaff and tractor“, Malton, Velká Británie, david m, CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/), vystřižené tři tóny a filtr, https://archive.org/details/aporee_52541_60038
