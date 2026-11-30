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
