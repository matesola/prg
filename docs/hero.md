# Malá Ruzyně: Three.js hero scéna (krok 2 ze zadání „The Three.js Rebuild“)

Adresa: /hero/ (samostatná stránka, produkční aplikace se nemění). Parametry: ?day, ?night, ?fps, ?hq.

Obsah: pir C Terminálu 2 se třemi stáními, klenutá odletová hala, věž, landside s parkovištěm, odbavovací plocha, pojezdová dráha, úsek dráhy 24, vegetace, stožáry, světla drah.
Letadla: skutečné 3D modely (FR24 / FlightGear, GPLv2, komprimované Draco) se skutečnými livrejemi FlightGear: A320 Wizz Air, 737-800 Ryanair, A220-300 airBaltic.
Choreografie (90 s, označená jako testovací): Ryanair přijíždí za follow-me na C5 a most se přisune; airBaltic: most odjede, pushback s tahačem, pojíždění, vzlet z dráhy 24 s rotací přídě; u Wizz Air pracuje technika.
Světlo: slunce s mapou stínů, hemisférické světlo, IBL (RoomEnvironment), kontaktní stíny pod letadly a technikou, AO namalované do země, Neutral tone mapping. Noc: svítící sklo, stožáry s kaužemi světla, světla drah, navigační světla a majáky.
Výkon: adaptivní rozlišení podle doby snímku, pauza na pozadí, instancování (stromy, tráva, auta, světla), slabá zařízení: menší textura země a mapa stínů.
Další kroky podle zadání: výtvarné schválení mustru, pak rozšíření na celé letiště a napojení živých dat a pohybového enginu.
