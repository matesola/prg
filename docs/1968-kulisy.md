# Květen 1968: kulisy (vlákno KULISY)

Společná tabule všech čtyř vláken: `docs/1968-koordinace.md`.

Stav 1. 1. 2027: **kostra epochy a hrubá stavba Jihu**. Vstup je zatím jen adresou `?rok=1968` nebo `__n.epocha('1968')`, v ovládání není. Dnešní letiště se nemění: bez volby roku se nestahuje nic navíc (balík dnešní stránky narostl o 1,5 kB kvůli přepínači).

## Jak je epocha zapojená
- `nova/src/ruzyne1968/epocha.js` je vstup samostatného balíku `public/nova/r68.js`. Sestavuje ho `nova/tools/sestav68.mjs`, volá se z `npm run nova` hned po dnešním balíku.
- three.js se nepřibaluje podruhé. Importy `three` v epoše míří na `tri.cjs`, ten bere knihovnu z dnešní stránky (`globalThis.__T`). **Moduly epochy nesmějí importovat nic z `nova/src` mimo svou složku**, stav by se zdvojil. Sestavení to hlídá a spadne. Co je potřeba z dneška, přijde v `D` (`T,S,C,R,L,lab,ground,load,G,skin,MAT,lit,planes`). Celé dnešní moduly jsou v `D.dnes = {kit, stroj, chovani, planes, lide}`: `letadla.js` a `zivot.js` si je vezmou odtud, ne importem.
- `main.js`: `epocha('1968')` stáhne balík, zavolá `start(D)`, schová dnešní scénu (nic se nebourá) a místo `world()` volá `E.krok(dt,t)`. `epocha('dnes')` zavolá `E.pryc()`, vrátí viditelnost, světlo a pohled. Zůstává obloha, slunce, déšť a zem v dálce (značka `userData.stale`).
- `start(D)` vrací `{group, misto, pohledy, fov, vychozi, pocasi, krok, pred, pryc}`. ŽIVOT se připojuje v `krok`, místo je v souboru označené.
- Pohledy: `__n.e68.pohled('f1' | 'zabrana' | 'vypravny' | 'verejna')`, v adrese `&pohled=`.

## Ovládání na hlavní stránce (2. 1. 2027)
- V hlavičce je přepínač **Dnes | 1968** (`main.js`, `prepinac()`). Rok 1968 se stahuje až po klepnutí. Adresa `?rok=1968` dál funguje.
- V roce 1968 má lišta Pohledy, Letadla, Počasí (dnešní panel) a O roce 1968 (co je doložené, prameny a licence). Staví ji `ruzyne1968/ovladani68.js` přes `ui.show()` a `ui.close()`, které `ui.js` nově vrací. Vzhled je dnešní panel a dnešní lišta.
- Klepnutí na letadlo ukáže kartu (typ, společnost, značka, jestli je stroj doložený) a tlačítko Sledovat: kamera se veze s letadlem.
- Na výšku se záběr rozšíří tak, aby ukázal totéž co na šířku (nejvýš 70°).
- Změna hodiny nebo počasí v panelu drží den 2. 5. 1968, z dneška se bere jen hodina. Volba skutečného počasí vrátí výchozí počasí epochy.
- V roce 1968 se kamera při nečinnosti sama neotáčí (stála by v zábraně).
- Adresy v `index.html`, `sitemap.xml` a `robots.txt` vedou na `https://www.miniprg.cz`.

## Geometrie (zadání: nejbližší snímky před a po květnu 1968)
| Snímek | Rok | Krok | Pramen | K čemu |
|---|---|---|---|---|
| ortofotomapa `ort_hist_1966` | 1966 | 0,3 m | IPR Praha, letecké snímky VGHMÚř Dobruška, © MO ČR | hlavní podklad, stav před květnem 1968 |
| ortofotomapa `ort_hist_1975` | 1974 až 1975 | 0,5 m | IPR Praha | kontrola po květnu 1968: výpravny na Jihu stojí stejně |
| ortofoto ČÚZK | dnes | 0,125 m | ČÚZK | vztažná mapa, v ní je postavená dnešní scéna |

Stažení do os scény: `nova/tools/ruzyne1968/fetch_jih_hist.py 1966 | 1975 | dnes` (starý areál) a `1966 cele` (celé letiště, 1 m). Mapa 1966 končí na hranici Prahy, západní cíp letiště v ní není, tam zůstává dnešní zem.

Shodné body (korelace hran v okně kolem stavby, posun dnes − historická mapa):
| Bod | 1966 du, dw (m) | 1975 du, dw (m) |
|---|---|---|
| budova 1937, dlouhý trakt | −0,1, +2,0 | +1,4, +11,0 |
| hangár J1 | +0,8, +0,8 | +1,1, +10,1 |
| hangár J2 | +0,2, +1,1 | +1,1, +10,7 |
| křížení 13/31 × 04/22 | −0,7, +1,1 | +1,1, +11,0 |
| průměr čtyř | 0,0, +1,25 | +1,2, +10,7 |
| **pátý, kontrolní: východní pojezd** | −0,1, +1,4, zbytek **0,2 m** | +1,4, +10,7, zbytek **0,2 m** |

Mapa 1966 sedí na dnešní do 1,3 m bez opravy, rozptyl bodů do 1 m. Mapa 1975 je celá posunutá o 10,7 m, po odečtení sedí stejně. Konec dráhy 31 se mezi lety liší o 9 m (přestavba), do shody se nepočítá.

## Co kde stojí (`misto.js`)
Osa výpraven: `s` podél průčelí k jihovýchodu, `q` od budov na plochu, počátek v rohu budovy 1937 u haly.
- **Budova 1937** (55 × 16,4 m, dvě podlaží): půdorys z mapy, vzhled podle P3, P4, P5.
- **Jihovýchodní díl** (tři podlaží, prosklená nástavba): půdorys z mapy, výška a nástavba odhad z P1, P4, P5.
- **Věž**: tvar podle P3 a P4 (dřík, ochoz se zděným patrem a hodinami k městu, prosklená kabina, střecha se zábradlím, stožáry). Poloha v půdorysu ±4 m, výška 20,5 m je odhad z poměru k budově.
- **Zahraniční výpravna**: klenutá hala severozápadně od budovy 1937 (přístavba 1957 a 1958 podle G2), z města stříška s nápisem LETIŠTĚ PRAHA, ODLET, PŘÍLET a Pošta podle P3. Žádná druhá věž.
- **Provizoria** dál na severozápad a **hangáry**: jen hmota z mapy.
- **Plocha**: tmavý beton, desky 5 × 5 m (rozměr desek je odhad), opravená spára, bílá a okrová čára přesně tam, kde jsou na F1 (za okrajem snímku prodloužené rovně, to je odhad). Žádná čísla stání.
- **Zábrana**: červená trubková s příčkami, 28,6 m před budovou, dílce 2,41 m, spoj dílců sedí na pravý oblouk z F1. Délka a průchod jsou odhad.
- **Stání**: A1 a B1 z F1, A2, B2, A3 podle letadel stojících na mapě 1966. Dvě řady rovnoběžné s výpravnou, přídě k jihovýchodu. Značky A, B jsou pracovní.
- **Sever**: budova a dílenský hangár jako hmoty podle mapy 1966 (tehdy rozestavěné). Bez T2, prstů, mostů, nové věže a hangáru F.
- **Dráhy**: 07/25, 13/31, 04/22 podle mapy. Zem celého letiště je kresba: z mapy 1966 se bere jen to, kde je beton a jak světlá jsou pole (`nova/tools/ruzyne1968/zem68.py`), fotografie se nezapéká.

## Druhé kolo (1. 1. 2027 večer): fasády a plocha zblízka
- Obklad z drobných dlaždic (kresba po metru), okna s rámy a příčkou, sokl a římsa budovy 1937.
- K ploše přízemní prosklený přístavek s terasou (P4) a nízká stříška před halou (P4, P5), dveře haly k letadlům. Rozměry obou jsou odhad.
- Vstup z města: dělené prosklení pod stříškou, pět lamp se dvěma rameny (P3, místa odhad), šikmá stání na parkovišti (P3, rozteč odhad).
- Třetí deska země `plocha.webp`: 123 × 123 m kolem zábrany a stání z F1 v kroku 6 cm. Ostré spáry, ošoupané čáry, zrno betonu, bez opakovaného vzoru (základ je zvětšený z hrubé desky, spáry a čáry se kreslí znovu v jemném kroku).
- Letadla v záběru F1 dodává vlákno LETADLA, stojí na stáních A1 a B1 z `misto.js`.

## Kamera F1 (`nova/tools/ruzyne1968/f1_kamera.py`)
Z devíti bodů odečtených na obou letadlech a z jejich skutečných rozměrů: ohnisko 40 mm na kinofilm, **oko 3,55 m nad plochou** (fotograf stál na něčem vyvýšeném, na čem, nevíme, nic tam nestavíme), obě letadla rovnoběžně, 28° od kolmého pohledu, Tu-104A 87 m a Caravelle 61 m od kamery. Střední odchylka 9 bodů obrazu. Směr pohledu vychází 282° (západ), což potvrzují dva stožáry u pravého okraje snímku. Vzdálenost kamery od budovy (20 m) je odhad podle řad stání na mapě 1966.
Kontrola zadání: příď a vrchol ocasu obou strojů postavených na A1 a B1 vycházejí do 1,1 % šířky obrazu (mez 2 %).

## Výška oka na F1 (uzavřeno)
LETADLA přijala kameru z `misto.js`, `data/f1.json` zůstává jako nezávislá kontrola. Původní rozdíl: LETADLA (`data/f1.json`) vyšla na oko 1,86 m, ohnisko 50 mm a kameru zvednutou o 0,9°. Tady vychází oko 3,55 m a ohnisko 40 mm s kamerou vodorovně. Obě řešení dávají stejná místa letadel v obraze. Liší se obzorem: při zvednuté kameře by měl být o 25 bodů níž, než je na snímku vidět, a příčky zábrany by vycházely po 6 cm místo 12. Proto platí 3,55 m.

## Třetí kolo (2. 1. 2027 ráno): okolí a funkce dneška
Máťa: „Nefunguje focení, zastavení času etc. okolí plochý a hnusný 4/10“.

**Funkce.** V `main.js` měl zorný úhel epochy přednost před objektivem foto módu a krok epochy neposlouchal zastavený čas. Obojí opravené. Úvod dneška („Teď běží ukázka“) se už do roku 1968 neplete, ukáže se až při prvním návratu do dneška. Ověřeno v okně telefonu: dvojí klepnutí přiblíží, zvuk se zapne, foto mód má všechny prvky, zastavený čas zastaví letadla.

**Zem.** Maskáčový vzor dělal přechod shaderu mezi zelení a hlínou, který šel po vrstevnicích jasu fotografie. Teď má krajina dvě třídy (zeleň, holá půda): třídu určuje jas pole na mapě 1966 vyhlazený mediánem přes 40 m, hranice se rovnají do mnohoúhelníků (meze polí), uvnitř třídy se mění jen světlost. Všechny desky čtou barvu z jednoho pole v souřadnicích scény (krok 2 m), takže na sebe navazují beze švu. Desky areálu jsou nově v souřadnicích scény (dřív posunutá síť: šum a stíny oblaků na hraně skákaly). Hrany zpevněných ploch jsou zarovnané (`uhlad`), ostrůvky trávy v betonu zmizely. Přibyla deska `okoli.webp` (2,46 × 2,46 km, krok 1,2 m).

**Stavby kolem** (`data/domy68.json`, čtení z mapy 1966 v osách výpraven, ±3 m): šest hangárů, dílna s pilovou střechou, 21 menších staveb, devět os silnic a dvě parkoviště. Při překreslování se ukázalo, že dva z pěti dosavadních hangárů stály jinde, než jsme je měli. **Odhad:** výšky, tvary střech, dělení vrat (strana vrat je ta, před kterou je na mapě zpevněná plocha), okna, barvy (z černobílé mapy je znát jen tmavá nebo světlá krytina).

**Stromy.** Polohy z mapy 1966: hrubě z celé mapy (krok 1 m), kolem výpraven jemně (0,3 m, tmavé skvrnité ostrůvky mimo půdorysy staveb a jejich stíny). Zhruba 1 150 stromů, z toho 300 u výpraven. Druh, výška a tvar koruny jsou obecné. Detektor najde asi dvě třetiny alejí, zbytek chybí.

**Cena** (okno telefonu, pohled F1): 43 → 51 kreslení, 100 → 177 tisíc trojúhelníků. Dnešní letiště má ve výchozím pohledu 296 kreslení a 1,28 milionu trojúhelníků.

## Čtvrté kolo (2. 1. 2027 dopoledne): výpravny znovu podle mapy a fotografií
Máťa: „Pusť se plnou parou do toho“. Půdorysy přečtené z mapy 1966 v mřížce po 5 m (`/tmp` řezy, čtení ±1,5 m) a opravené o náklon snímku: střecha devítimetrové budovy je na mapě o 2,3 m jinde než pata. Kamera P3 dopočítaná ze čtyř bodů (stojí 52 m před vstupem, odchylka do 5 bodů obrazu), z ní sloupy stříšky, dveře a nápisy.

**Co bylo špatně a je opravené**
- **Věž** stála před průčelím na ploše. Ve skutečnosti stojí na střeše u severozápadního konce budovy (mapa, P1, P3, P4): posun o 13 m podél průčelí a 6 m do hloubky.
- **Budova 1937** je kratší (44,6 m místo 55) a hlubší (17,7 m), 8,8 m vysoká (z P3 a P1, dřív 9,4).
- **Jihovýchodní blok** měl tři podlaží a byl 16 m vysoký. Má dvě obložená podlaží, vyloženou terasu se zábradlím a ustoupené prosklené patro s tmavou střechou s přesahem (nástavba řízení letového provozu, P1 a P4), dohromady asi 13 m. Vystupuje 3,3 m před líc budovy.
- **Chybělo:** spojovací díl se vstupem k ploše (skleněné tvárnice, balkon, P4), zadní křídlo do města (mapa, stěna na P1 a P5), ploché boční lodi haly, nízká hala před klenbou k ploše, přístavek u paty věže, plot u trávníku.
- **Hala:** klenba leží jinde a je širší (rozpětí 28 m, osa kolmo k průčelí, tři žebra z mapy), vrchol 8,8 m (z P3), krytina tmavá. Čela jsou hustá světlá mříž příček jako na P3, ne černé sklo. Nad čelem drobné zábradlí.
- **Veřejná strana:** stříška 5 m hluboká na pěti sloupech (rozteč 7,7 m z P3), za ní prosklená předsíň, závětří s dveřmi, písmena LETIŠTĚ PRAHA tmavá, 13,1 × 1,05 m.
- Okna mají rám, příčle a parapet, obklad jsou obdélné dlaždice 60 × 30 cm (P4).

**Odhad:** přesné počty oken (P1 má v řadě 14, P5 15, máme 13), dveře budovy 1937 k ploše, prosklení nízké haly, výšky příhradových stožárů a jejich přesná místa, vzhled zadního křídla, barvy. Klenba: mapa a P3 se v poloze vrcholu rozcházejí asi o 3 až 5 m, platí mapa.

**Cena:** pohled F1 v okně telefonu 177 → 187 tisíc trojúhelníků, kreslení stejně (51).

## Páté kolo (2. 1. 2027 poledne): pojezdovky a Sever
**Pojezdovky.** Chyba z třetího kola: jemný práh zpevněných ploch jsem omezil na jádro plochy a tím zmizela jihozápadní a západní pojezdovka a západní roh plochy (nahlásila LETADLA, letadla jela 190 m po trávě). Jemný práh teď platí na celé letištní straně plochy. Okruh, po kterém letadla jezdí, je ve společných datech (`data/okruh68.json`, `misto.js` `OKRUH`) a `zem68.py` pod ním vždy kreslí zpevněný pás 20 m. Kontrola `/tmp/k/trasy.py` proti `nova/tools/letadla68/provoz.mjs`: 366 bodů tras na trávě → 0.

**Sever** (`misto.js` `SEVER`, stavba v souřadnicích scény). Podklady: ortofotomapa 1966 a 1975 v kroku 0,4 m (`fetch_jih_hist.py ROK sever` → `ref/severROK.npy`), tři snímky ČTK z článku G4.
- **Odbavovací hala** 86,5 × 113 m: skleněný plášť se štíhlými sloupy a vyložená střešní deska (snímek z haly 4. 7. 1968), uprostřed střechy světlík (mapa 1966 i 1975). Výška 15 m je odhad.
- **Nízká prosklená křídla** k ploše se střešní terasou (snímky 4. 7. 1968), severní a jižní křídlo a krytá chodba (mapa 1966). Výšky a hloubka galerie odhad.
- **Technické budovy** jižně od haly jako nízké bloky bez věže (věž je až z roku 1972, zadání ji zakazuje).
- **Hangár**: hala 80 × 220 m s posuvnými vraty k východu (dole plná, nahoře prosklená) a prosklenými čely, na západě nižší dílny se čtyřmi pásy světlíků. Na mapě 1966 už stojí celý, snímek z 19. 6. 1968 je z jeho vnitřku. Výšky odhad.
- **Osvětlovací stožáry plochy**: osm vysokých v řadě u budovy a čtyři nižší s širokou hlavou na druhé straně. Počet a výšky ze snímku 4. 7. 1968, **místa jsou odhad**.
- **Zem**: mapa 1966 zastihla Sever jako staveniště. Plocha je proto celá betonová s asfaltovým pruhem u budovy (snímky 1968), před halou zpevněný pás a smyčka příjezdu (osa z mapy 1966), jinde tráva. Jak vypadalo okolí budovy v květnu 1968, nevíme.
- Chybí záměrně: prsty, T2, mosty, věž. Chybí z nedostatku podkladů: sklady severovýchodně od haly (na mapě řady dlouhých hal), pruhovaná kopule za plochou ze snímku 4. 7. 1968, letadla a provoz (v květnu žádný nebyl).
- Dva stožáry vpravo na F1 zůstávají, kde byly: podle úhlové výšky stojí blíž než Sever (asi 0,9 až 1,2 km), nejsou to stožáry nové plochy.

## Neověřené a slabiny
- Za hranicí mapy 1966 (západ, okraje) zůstává dnešní zem včetně dnešní zástavby v dálce.
- Domy kolem jsou hmoty s obecnými okny, ne portréty.
- Výpravny: vnitřky nejsou, malá letadla na trávníku za plotem chybí (LETADLA), dva vysoké osvětlovací stožáry na ploše (P6) nemají doloženou polohu, proto nestojí.
- Auta na parkovišti a provoz na silnicích nejsou (patří ŽIVOTU, osy jsou v `misto.js` jako `SILNICE`).
- Fasády: chybí ACC nástavba (G10 se nepodařilo otevřít), přesné dělení oken a vstupy budovy 1937 k ploše. Čelo klenuté haly z města je jen sklo, na P3 je vidět světlá příhrada.
- Která část provizorií je původní dřevěná budova z roku 1949, z mapy nepoznám.
- Tmavý objekt na obzoru mezi letadly na F1 není určený, v modelu chybí.
- Staré šikmé dráhy uprostřed letiště (na mapě 1966 tmavé pásy) nejsou nakreslené.
- Na telefonu neměřeno. Scéna má 16 dílů nejvyšší úrovně, zábrana je jedno kreslení.
- Práva: ortofotomapa 1966 slouží jen k měření, ve stránce není. Fotografie F1 ve stránce není. Hodnoty počasí prvního vstupu jsou z ČHMÚ (CC BY 4.0), kredit musí být vidět, až bude epocha v ovládání.
