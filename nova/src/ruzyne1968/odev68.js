// Čepice, bekovka, kabelka a fotoaparát lidí roku 1968. Počátek čepic a fotoaparátu je v kloubu hlavy, kabelka visí z dlaně. Barva 0 s látkou 1 se barví podle kusu.
// Předloha: snímky Marie Šechtlové z Ruzyně (archiv Šechtl a Voseček): obsluha v čepicích se štítkem, návštěvník v bekovce, ženy s taškami.
export function doplnky(g,sl,T){const el=(x,z,q)=>q.scale(x,1,z),cyl=(r2,r,h,y,n=12)=>new T.CylinderGeometry(r2,r,h,n).translate(0,y,0),box=(x,y,z,a,b,c)=>new T.BoxGeometry(a,b,c).translate(x,y,z),Z=.016
 const stit=(r,y,z,sklon)=>new T.CylinderGeometry(r,r,.008,10,1,false,-Math.PI/2,Math.PI).scale(1,1,.62).rotateX(sklon).translate(0,y,z)
 g.cepice=sl([[el(.90,1.10,cyl(.116,.113,.036,.172)).translate(0,0,Z),0,1],[el(.94,1.10,cyl(.142,.117,.040,.209)).rotateX(-.10).translate(0,-.002,Z+.012),0,1],[el(.94,1.10,cyl(.03,.142,.012,.234)).rotateX(-.10).translate(0,-.002,Z+.012),0,1],[stit(.100,.156,Z+.098,.42),3],[box(0,.186,Z+.131,.026,.022,.008),9]])
 g.bekovka=sl([[new T.SphereGeometry(.128,12,6,0,Math.PI*2,0,Math.PI*.5).scale(.90,.50,1.10).rotateX(.10).translate(0,.172,Z+.012),0,1],[el(.90,1.08,cyl(.114,.111,.022,.168)).translate(0,0,Z),0,1],[stit(.088,.166,Z+.098,.34),0,1]])
 g.fotak68=sl([[box(0,.045,.155,.135,.070,.045),3],[box(0,.086,.155,.135,.018,.045),11],[new T.CylinderGeometry(.026,.028,.055,10).rotateX(Math.PI/2).translate(0,.045,.20),11],[box(0,.100,.155,.04,.016,.03),11]])
 g.kabelka=sl([[box(0,-.27,0,.27,.18,.085),0,1],[box(0,-.185,.0,.275,.02,.09),11],[box(-.08,-.10,0,.014,.16,.014),0,1],[box(.08,-.10,0,.014,.16,.014),0,1],[box(0,-.03,0,.17,.014,.016),0,1]])}
