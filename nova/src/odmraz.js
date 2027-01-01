import {cesta} from './cesty.js'
import {Akce,svet} from './obsluha.js'
import {SV,konecRamene} from './technika.js'
import {clamp,ease,mix} from './kit.js'
// Odmrazování letadla dvěma vozy Safeaero. V Praze se dělá na vyhrazených místech těsně před vzletem, s běžícími motory (Letecká informační příručka AD 2.20.8,
// S. Straková, A. Kazda: Žilinská univerzita 2020). Tohle místo, pojezdovka J u stání 53 a 54, příručka připouští jen výjimečně; je ale na dohled od terminálu.
// Ve skutečnosti trvá tři až pět minut, tady asi minutu. Kudy vozy jedou, je naše režie.
export const MISTO=-104,STANI_T=72
const CEKA=[[-66,-159,-Math.PI/2],[-66,-108,-Math.PI/2]] // kde vozy čekají; 25 m vpravo a vlevo od osy prostředního pruhu J, po kterém letadlo jede, oba na betonu (dřív stál levý vůz na kraji trávy)
export class Odmraz{
 constructor(P,sprej){this.P=P;this.sprej=sprej;this.voz=[P.novy('safeaero'),P.novy('safeaero')]}
 zavri(i){this.sprej.dej(i);this.sprej.dej(i+4)}
 ceka(){let ch=false;this.voz.forEach((v,i)=>{ch=v.poloz(...CEKA[i])||ch;v.nastav({vy:0,vo:0});v.sviti(0)});this.a=null;return ch}
 // o: {tau: vteřiny od zastavení letadla, N: příď, f: směr, L, SP}; bez něj vozy jen čekají
 krok(mraz,o){if(!mraz){if(this.on){this.on=false;for(const v of this.voz)v.ukaz(false);this.zavri(0);this.zavri(1)}return false}
  let ch=false;if(!this.on){this.on=true;for(const v of this.voz)v.ukaz(true);ch=this.ceka()}
  if(!o||o.tau<0||o.tau>150){if(this.a||o==null&&this.a!==null)ch=this.ceka()||ch;this.zavri(0);this.zavri(1);return ch}
  if(!this.a)this.a=this.voz.map((v,i)=>this.program(v,i,o));
  this.a.forEach(({A,s,c},i)=>{const t=o.tau;if(t<A.t0||t>=A.t){this.zavri(i);if(t>=A.t){ch=this.voz[i].poloz(...CEKA[i])||ch;this.voz[i].sviti(0)}return}
   ch=A.krok(t)||ch;const v=this.voz[i],q=c.find(q=>t>q.a&&t<q.b);if(!q){this.zavri(i);return}const k=clamp((t-q.a)/(q.b-q.a));
   // tryska na střeše kabinky míří na pás, po kterém se pomalu přejíždí
   const e=konecRamene(v),w=Math.sin(v.ry),z=Math.cos(v.ry),l=e[2]+1.1,x=e[0]+.4,ust=[v.x+w*l+z*x,v.y+e[1]+.62,v.z+z*l-w*x],cil=q.cil(.5-.5*Math.cos(k*Math.PI*3)),[cx,cz]=svet(s,cil[0],cil[1]),d=[cx-ust[0],cil[2]-ust[1],cz-ust[2]],D=Math.hypot(...d)||1,zi=Math.max(.45,D/15);
   this.sprej.dej(i,{o:ust,d:[d[0]/zi,d[1]/zi+1.6*zi,d[2]/zi],pad:1.6,zivot:zi*1.18,rozptyl:1.2+D*.05,velikost:1.15,barva:.35,sila:.62*Math.min(1,k*12,(1-k)*12)})
   // kapalina má přes 60 stupňů, z ošetřené plochy stoupá pára
   this.sprej.dej(i+4,{o:[cx,cil[2]-.2,cz],d:[.5,.9,.3],pad:-.1,zivot:2.6,rozptyl:3.4,velikost:1.9,barva:0,sila:.36*clamp(k*5)})});return ch}
 program(v,i,o){const st=i?-1:1,S={N:o.N,f:o.f},kl=o.SP/2,W=(...p)=>p.map(([a,b,r])=>[...svet(S,a*st,b),r]),D=v.D,
   // od ocasu dopředu: výškovka a záď trupu, pak křídlo zvenku
   zpet=([x,z])=>{const q=x-o.N[0],r=z-o.N[1];return[st*(-q*o.f[1]+r*o.f[0]),-(q*o.f[0]+r*o.f[1])]},c0=zpet(CEKA[i]),L=o.L,a1=10.6,a2=kl+4.2,c=cesta(W([c0[0],c0[1]],[c0[0],L+9,9],[a1,L+4,8],[a1,L-4,9],[a2,L*.70,8],[a2,L*.38]),8),z1=cesta(W([c0[0],c0[1]],[c0[0],L+9,9],[a1,L+4,8],[a1,L-1]),8).L,
   dom=cesta(W([a2,L*.70],[a2,-3,9],[a2+9,-9,8],[c0[0]+9,-3,8],[c0[0]+9,c0[1]+7,4.4],[c0[0],c0[1]+7,4.4],[c0[0],c0[1]]),8)
  const A=new Akce([v],2+i*1.3),hore=(y,w)=>k=>v.nastav({vy:y*ease(k),vo:w*ease(k)}),meni=(y0,w0,y1,w1)=>k=>v.nastav({vy:mix(y0,y1,ease(k)),vo:mix(w0,w1,ease(k))}),w=st*.42 // kladné natočení míří vlevo, k letadlu
  A.jed(c,D.zz+.1,z1+D.zz,{v:6,a:1.2});A.stuj(4.5,hore(.50,w));const s1=A.t;A.stuj(11);const e1=A.t;A.jed(c,z1+D.zz,c.L+D.zz,{v:3,a:.8});const s2=A.t;A.stuj(13,meni(.50,w,.34,w));const e2=A.t;A.stuj(4.5,meni(.34,w,0,0));A.jed(dom,L*.32+D.zz,dom.L+D.zz,{v:6,a:1.1})
  return{A,s:S,c:[{a:s1-1.5,b:e1,cil:k=>[st*mix(1.2,7,k),L*.955,5.3]},{a:s2+1,b:e2,cil:k=>[st*mix(kl*.86,3.2,k),L*mix(.56,.44,k),3.6]}]}}
}
