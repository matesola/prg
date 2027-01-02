// Květen 1968, KULISY: kde co na staré Ruzyni stojí. Čistá data v osách scény (x, z v metrech), bez three.js.
// Půdorys je změřený na ortofotomapě 1966 (IPR Praha, krok 0,3 m), srovnané s dnešní mapou ČÚZK: viz docs/1968-kulisy.md.
// Jistota: 'mapa' = poloha a půdorys z ortofota 1966 a 1975, 'foto' = tvar podle dobové fotografie (P1, P3, P4, P5, F1),
// 'odhad' = výška nebo detail dopočítaný, 'hmota' = jen obrys a hrubá výška, podrobnosti neznáme.
import zem from './data/zem68.json'
import DOMY68 from './data/domy68.json'
import OKRUH68 from './data/okruh68.json'
// Osa výpraven: s běží podél průčelí k jihovýchodu, q kolmo od budov na plochu. Počátek je roh budovy z roku 1937 u haly.
export const O=[1990,-202],T=[.7759,.6309],N=[-.6309,.7759]
export const bod=(s,q)=>[O[0]+s*T[0]+q*N[0],O[1]+s*T[1]+q*N[1]]
export const sq=(x,z)=>[(x-O[0])*T[0]+(z-O[1])*T[1],(x-O[0])*N[0]+(z-O[1])*N[1]]
export const OTOC=Math.atan2(-T[1],T[0]) // otočení skupiny kolem svislé osy, aby její osa x mířila podél průčelí
export const ZEM=zem
// ---- stavby: s0..s1 podél průčelí, q0..q1 od plochy (záporné = k městu), v = výška
// Půdorysy z ortofotomapy 1966 (čtení ±1,5 m, opraveno o náklon snímku: střecha 9 m vysoké budovy je na mapě posunutá o 2,3 m od paty).
// Výšky z poměrů na P1, P3 a P4. Kamera P3 dopočítaná ze čtyř bodů (stojí 52 m před vstupem), z ní poloha sloupů, dveří a nápisů.
export const STAVBY={
 patra:[[1.0,3.0],[4.7,6.7]],   // spodní a horní hrana oken přízemí a patra
 budova1937:{s:[-4,40.6],q:[-17.7,0],v:8.8,jistota:'mapa 1966 + P1, P3, P4',pozn:'dvě podlaží, světlý obklad, 13 oken v řadě (P1 14, P5 15)'},
 spoj:{s:[40.6,46],q:[-17.7,-.6],v:8.8,jistota:'mapa + P4',pozn:'vstup k ploše se skleněnými tvárnicemi, nad ním balkon'},
 balkon:{s:[34,46],q:2.2,v:3.7,jistota:'P4, rozměr odhad'},
 kridlo:{s:[46,64],q:[-12,3.3],v:8.8,nastavba:{s:[46.6,62.4],q:[-10.6,1.9],terasa:1.2,sokl:1.0,sklo:1.75,strecha:1.1,presah:1.15},jistota:'mapa + P1, P4',pozn:'jihovýchodní blok vystupuje před líc budovy, nahoře ustoupené prosklené patro (nástavba řízení letového provozu)'},
 zadni:{s:[50,64],q:[-47.3,-12],v:8.8,jistota:'mapa, vzhled odhad podle P1 a P5',pozn:'křídlo do města'},
 vez:{s:2.5,q:-4.5,strana:6.4,v:20.5,stozar:27,jistota:'mapa 1966 a kamera P3 (obojí ±3 m), výšky ochozů z P3'},
 stozary:[[-10,-10,4.4,15.4],[11,-9,8.9,17],[39,-9,8.9,16.5]],
 zahranicni:{s:[-36,-8],q:[-19,-1],bok:4.2,vrchol:8.8,lode:[[-40,-36],[-8,-4]],zebra:[-2.2,-9.8,-15.6],jistota:'mapa 1966 (žebra klenby), výška a čelo P3',pozn:'zahraniční výpravna, přístavba 1957 a 1958'},
 striska:{s:[-35,2.8],q:[-29,-24],v:4.5,sloupy:[-1,-8.7,-16.3,-24,-31.7],zavetri:[-23.6,-18.5],napis:{s:-18.25,sirka:13.1,vyska:1.05},jistota:'mapa + P3'},
 predsin:{s:[-36,.5],q:[-24,-19],v:4.75,jistota:'mapa + P3'},
 svetlomety:[[-21.5,-19.2,8.6],[-3,-16.5,8.9]],
 halaPlocha:{s:[-39,-1],q:[-1,9.5],v:3.7,jistota:'mapa (půdorys), P4 (tmavá deska na sloupcích), prosklení odhad'},
 dvere:[-16.2,-11.8],
 paticka:{s:[0,5],q:[0,9],v:3.3,jistota:'mapa, hmota'},
 plot:[[70,16],[119,-19],[120,-75]],   // plot kolem trávníku s malými letadly jihovýchodně od budov (mapa 1966), výška odhad
 provizoria:[[-59.5,-36.2,-20,-5,4.2,0],[-70,-60,-25.3,-10.5,4.6,1],[-60,-36.2,-25.3,-20,3.8,1]],
}
// okolní hangáry a dílny: [střed x, z, délka podél průčelí, šířka kolmo, výška]. Jen hmota podle mapy 1966.
// hangáry, dílny a domy kolem: půdorysy z mapy 1966 v souřadnicích výpraven [s0,s1,q0,q1,výška,…], výšky a střechy odhad (data/domy68.json)
export const HANGARY=DOMY68.hangary,DOMY=DOMY68.domy,SILNICE=DOMY68.silnice
// ---- Sever na dohled (květen 1968: skoro hotový, bez provozu). Hmoty podle mapy 1966, kde se teprve stavěl.
// Půdorysy z ortofotomapy 1966 v kroku 0,4 m (čtení ±1,5 m; mapa 1975 ukazuje totéž, jen posunuté). Podoba ze tří snímků ČTK z 19. 6. a 4. 7. 1968 (G4).
// Výšky jsou odhad z poměrů na snímcích. Technický blok je bez věže (ta je z roku 1972), prsty a pozdější přístavby chybí záměrně.
export const SEVER={
 hala:{u:[223.5,310],w:[-345,-232],v:15,presah:3,svetlik:{u:[243,275],w:[-295,-262],v:3},jistota:'mapa 1966 a 1975, plášť a střecha ze snímku z haly 4. 7. 1968'},
 galerie:{u:[205,223.5],w:[-345,-232],v:7.6,jistota:'snímky 4. 7. 1968 (dvě prosklená podlaží, terasa), hloubka odhad'},
 kridla:[[222,231,-441,-345,7.6],[223.5,231,-232,-180,7.6],[309,315,-441,-345,4]],
 technika:[[253,300,-160,-115,9],[301,350,-141,-115,7]],
 sikma:{c:[347,-185],d:[42,12],uhel:28,v:6},
 hangar:{hala:{u:[895,975],w:[-692,-472],v:19},dilny:{u:[850,895],w:[-690,-480],v:9},jistota:'mapa 1966, vrata a prosklení ze snímku z 19. 6. 1968'},
 stozary:{vysoke:[-560,-490,-420,-350,-280,-210,-140,-70].map(w=>[196,w]),v:30,stredni:[-520,-380,-240,-100].map(w=>[85,w]),vs:17,jistota:'počet a výšky ze snímku 4. 7. 1968, místa odhad'},
}
// dva stožáry vpravo na F1: směr z fotografie, vzdálenost odhad (místo stavby uprostřed letiště na mapě 1966)
export const STOZARY=[[1267,-130,20],[1267,-160,20]]
// lampy se dvěma rameny před vstupem (P3): jen že tam stály, místa jsou odhad
export const LAMPY=[bod(-24,-36),bod(-2,-36),bod(20,-36),bod(-13,-58),bod(9,-58)]
// ---- stání: N příď, f kam příď míří, rozpeti největší rozpětí. Dvě řady rovnoběžné s výpravnou.
// A1 a B1 jsou z fotografie F1 (Caravelle a Tu-104A), ostatní podle letadel stojících na mapě 1966. Čísla stání neznáme, značky A, B jsou pracovní.
const st=(id,s,q,rozpeti,jistota)=>({id,N:bod(s,q),f:[...T],rozpeti,jistota})
export const STANI=[st('A1',-20,75.7,35,'F1'),st('B1',-.2,114.3,35,'F1'),st('A2',61,78,38,'mapa 1966'),st('B2',75,119,44,'mapa 1966, posunuté kvůli délce Il-62'),st('A3',140,68,35,'mapa 1966')]
// odstavná plocha: kde na mapě 1966 stojí letadla mimo řady (jihozápadní část plochy)
export const ODSTAV=[{N:[1888,62],f:[...T]},{N:[1935,100],f:[...T]}]
// ---- zábrana pro veřejnost: rovnoběžně s průčelím, 28 m před budovou (8 m před kamerou F1, odečteno z příček zábrany na snímku), s průchodem k letadlům
// dílce po 2,41 m; spoj dílců u s = −4,65 odpovídá pravému oblouku zábrany na F1
export const ZABRANA={q:28.6,dilec:2.41,useky:[[-57.66,-17.9],[-11.88,29.09]],pruchod:[-17.9,-11.88],vyska:1.05,jistota:'F1, délka odhad'}
export const zabrana=()=>ZABRANA.useky.map(([a,b])=>[bod(a,ZABRANA.q),bod(b,ZABRANA.q)])
// pěší cesta od dveří haly průchodem v zábraně k oběma řadám
export const CESTA=[bod(-14,9.6),bod(-14.9,ZABRANA.q),bod(-14,62),bod(-14,104)]
// ---- dráhy a pojezdy roku 1968 (osy z mapy 1966). Hlavní 07/25: 3 115 × 45 m (G1), jihozápadní konec leží za okrajem mapy.
export const DRAHY={'07/25':{osa:[[80,-1280],[-1465,1424]],sirka:45,jistota:'mapa, jihozápadní konec dopočítaný z délky 3 115 m'},'13/31':{osa:[[-1050,655],[2240,655]],sirka:50,jistota:'mapa, šířka odhad'},'04/22':{osa:[[1558,-690],[1503,1600]],sirka:48,jistota:'mapa, použitelnost v roce 1968 neověřená'}}
// okruh, po kterém letadla opravdu jezdí (data/okruh68.json): kPlose od dráhy 04/22 přes 13/31 k ploše, naDrahu od plochy na sever k prahu 22, linka najetí na dráhu.
// Kresba země (zem68.py) pod ním vždy drží zpevněný pás, takže trasa a zem se nemůžou rozejít.
export const OKRUH=OKRUH68
export const POJEZDY=[[[1850,-172],[1700,-164],[1570,-160]],[[1868,-215],[1818,-300],[1816,-420],[1700,-600],[1560,-660]],[[1880,140],[1800,420],[1850,395],[2230,480],[2262,640]]]
// ---- pohledy: p kde stojí oko, t kam se dívá, fov svislý zorný úhel
// F1: ohnisko 40 mm na kinofilm, oko 3,55 m nad plochou, tedy z vyvýšeného místa (na čem fotograf stál, nevíme, nic tam nestavíme).
// Výpočet nova/tools/ruzyne1968/f1_kamera.py, střední odchylka 9 bodů obrazu. Vzdálenost od budovy (20 m) je odhad podle řad stání na mapě 1966.
const F1={c:bod(6,20),h:3.548,smer:[-.9157,.4019]}
export const POHLEDY={
 f1:{p:[F1.c[0],F1.h,F1.c[1]],t:[F1.c[0]+F1.smer[0]*100,F1.h-.3,F1.c[1]+F1.smer[1]*100],fov:33.35,pomer:1024/683,
  // den a hodinu F1 neurčuje: dopolední světlo a oblačno jsou režijní volba podle vzhledu snímku
  utc:Date.UTC(1968,4,15,10,10),pocasi:{cover:3,vis:25000,temp:14,wind:4,smer:250,n:'oblačno'}},
 zabrana:{p:[bod(-2,25.2)[0],1.65,bod(-2,25.2)[1]],t:[bod(-12,70)[0],.6,bod(-12,70)[1]],fov:46},
 vypravny:{p:[...bod(8,96).slice(0,1),5.5,bod(8,96)[1]],t:[bod(2,-4)[0],7,bod(2,-4)[1]],fov:38},
 letiste:{p:[bod(-60,330)[0],190,bod(-60,330)[1]],t:[bod(10,50)[0],0,bod(10,50)[1]],fov:42},
 sever:{p:[560,38,-150],t:[265,8,-290],fov:34},
 hangar:{p:[1130,24,-420],t:[935,8,-590],fov:40},
 verejna:{p:[bod(-22,-62)[0],1.7,bod(-22,-62)[1]],t:[bod(-8,-16)[0],6.5,bod(-8,-16)[1]],fov:44},
}
// ---- světlo a počasí: nejbližší měření ČHMÚ (data/pocasi.json dodá ROZHRANÍ), tady jen výchozí okamžik prvního vstupu
export const VYCHOZI={den:'1968-05-02',cas:'17:28',utc:Date.UTC(1968,4,2,16,28)}
