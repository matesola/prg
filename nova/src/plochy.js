import * as T from 'three'
import {G,V} from './kit.js'
// Čtyřúhelníky s vlastními souřadnicemi: o = [x, y, šířka, výška] v metrech uvnitř kusu, k = [číslo kusu, druh].
// Slouží oknům, žaluziím a stínicím panelům, které se kreslí jedním voláním a zblízka mají rám, dělení i závěsy.
export class Plochy{
 constructor(){this.p=[];this.n=[];this.o=[];this.k=[]}
 // a = levý spodní roh při pohledu zvenku, x = směr doprava, y = směr nahoru, w × h metrů
 kus(a,x,y,w,h,c=0,d=0){const n=V().crossVectors(x,y).normalize(),q=(s,t)=>V().copy(a).addScaledVector(x,s*w).addScaledVector(y,t*h);
  for(const [s,t] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){const r=q(s,t);this.p.push(r.x,r.y,r.z);this.n.push(n.x,n.y,n.z);this.o.push(s*w,t*h,w,h);this.k.push(c,d)}return this}
 geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('okraj',new T.Float32BufferAttribute(this.o,4));g.setAttribute('kus',new T.Float32BufferAttribute(this.k,2));g.computeBoundingSphere();return g}
 mesh(m,{cast=false,receive=true}={}){const o=new T.Mesh(this.geo(),m);o.castShadow=cast;o.receiveShadow=receive;return o}
}
// Stěna s otvory: rady = [{y0,y1,otvory:[[a,b],…]}] odspodu nahoru, a a b po délce stěny. Vrací čistou geometrii pro Kit.
export function stena({a,smer,L,y0,y1,rady=[]}){const P=new Plochy(),Y=V(0,1,0),k=(s,t,u,v)=>{if(t-s>1e-3&&v-u>1e-3)P.kus(V().copy(a).addScaledVector(smer,s).setY(u),smer,Y,t-s,v-u)};let y=y0
 for(const r of rady){k(0,L,y,r.y0);let x=0;for(const [s,t] of r.otvory){k(x,s,r.y0,r.y1);x=t}k(x,L,r.y0,r.y1);y=r.y1}k(0,L,y,y1)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(P.n,3));return g}
export const zaklad=(m,klic,barva,emise,hrubost)=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,{night:G.night});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 okraj;attribute vec2 kus;varying vec4 vO4;varying vec2 vK;varying vec3 vSv,vNs;varying float vY;').replace('#include <begin_vertex>','#include <begin_vertex>\nvO4=okraj;vK=kus;vSv=(modelMatrix*vec4(position,1.)).xyz;vY=position.y;vNs=normal;')
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vO4;varying vec2 vK;varying vec3 vSv,vNs;varying float vY;uniform float night;vec3 emise=vec3(0.);float hrub=.5,kov=-1.;\nfloat car(float d,float w,float f){return clamp((w-abs(d))/f+.5,0.,1.)*clamp(2.*w/f,0.,1.);}\nfloat ha(float n){return fract(sin(n*78.233+3.1)*43758.5453);}\n/* bod na zadní stěně místnosti hluboké h, na který je za sklem vidět */ vec2 vzadu(vec2 q,float h){vec3 d=vSv-cameraPosition,x=cross(vec3(0.,1.,0.),vNs);return q+h*vec2(dot(d,x),d.y)/max(-dot(d,vNs),.05*length(d));}')
  .replace('#include <color_fragment>',`#include <color_fragment>\n{vec2 q=vO4.xy,s=vO4.zw,f=max(fwidth(q),vec2(1e-4));float ram=min(min(q.x,s.x-q.x)/f.x,min(q.y,s.y-q.y)/f.y);${barva}}`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=hrub;').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nif(kov>=0.)metalnessFactor=kov;').replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\ntotalEmissiveRadiance+=emise;${emise}`)};m.customProgramCacheKey=()=>'plochy'+klic;return m}
// Okna: druh 0 hotelový pokoj, 1 štěrbina garáže, 2 vysoké zasklení haly se závěsem, 3 výkladec v přízemí, 4 modře zasklený portál
export const OKNA=zaklad(new T.MeshStandardMaterial({roughness:.07,metalness:0}),'okna',`
  float c=floor(vK.x+.5),d=vK.y,h=ha(c),h2=ha(c+17.3),e=clamp(ram*.5,0.,1.),o=smoothstep(.055-.5*max(f.x,f.y),.055+.5*max(f.x,f.y),min(min(q.x,s.x-q.x),min(q.y,s.y-q.y)));
  float hust=d<1.5?34.:26.,zav=mix(.5,.5+.5*sin(q.x*hust+3.*sin(q.x*3.1+h*9.)),clamp(1.5-f.x*hust*1.1,0.,1.));vec3 g=vec3(.020,.034,.044),r=vec3(.018,.021,.025);hrub=.07;
  if(d<.5){float t=step(.12,h2);g=mix(g,mix(vec3(.060,.085,.100),vec3(.135,.170,.185),zav*.8),.35+.65*t*step(h*.45,q.x/s.x));float sv=step(.84,h);emise=vec3(1.,.70,.40)*(sv*(.34+.30*zav)*(.65+.35*q.y/s.y)+.006)*night*o;}
  else if(d<1.5)g=vec3(.012,.014,.016);
  else if(d<2.5){float m=1.-car(mod(q.x+1.354,2.708)-1.354,.045,f.x),z=1.-car(q.y-s.y*.66,.05,f.y);g=mix(vec3(.11,.135,.135),vec3(.30,.325,.315),zav*.8);g=mix(r,g,m*z);emise=vec3(1.,.78,.50)*(.34+.34*zav)*(.55+.45*smoothstep(0.,s.y,q.y))*m*z*o*(night+.05);}
  else if(d<3.5){float m=1.-car(mod(q.x+1.354,2.708)-1.354,.04,f.x),z=1.-car(q.y-2.7,.05,f.y),n=floor(q.x/2.708),v=car(mod(q.x,2.708)-1.354,.03,f.x)*step(q.y,2.7)*step(.62,ha(n+c));
   // za výkladcem je mělký prostor: podlaha, pulty a regály, svítící strop
   vec2 b=vzadu(q,4.),t=vzadu(q,2.2);float zed=.45+.4*ha(floor(b.x/5.4)+c),reg=step(b.y,.9+1.5*ha(floor(b.x/1.8)+c*3.))*step(.35,ha(floor(b.x/1.8)+c)),pult=step(t.y,1.05)*step(.55,ha(floor(t.x/2.6)+c*7.)),
   st=smoothstep(s.y-1.5,s.y-.2,b.y),bod=exp(-pow((fract(b.x/1.35)-.5)*5.,2.))*smoothstep(s.y-.7,s.y-.35,b.y);float sv=zed*(1.-.62*reg)*(1.-.72*pult)*mix(1.,.6,step(b.y,0.))+.35*st+.9*bod;
   g=mix(vec3(.030,.052,.050),vec3(.060,.115,.100),step(2.7,q.y))*(.75+.5*sv);g=mix(r,g,m*z*(1.-v));emise=vec3(1.,.80,.55)*sv*(.42*night+.035)*m*z*(1.-v)*o;}
  else{float m=1.-car(mod(q.x+s.x/8.,s.x/4.)-s.x/8.,.045,f.x),z=1.-car(q.y-s.y*.5,.05,f.y);g=mix(r,vec3(.020,.075,.21),clamp(m,0.,1.)*z);emise=vec3(.10,.30,.85)*.10*night*o;}
  diffuseColor.rgb=mix(r,g,o);hrub=mix(.45,hrub,o);`,'')
// Stínicí panely parkovacího domu: tyrkysová výplň v bílém rámu, dělená na čtyři pole. Prosvítají: ve dne oblohou, v noci zářivkami z pater.
export const PANELY=zaklad(new T.MeshStandardMaterial({roughness:.2,metalness:.05,side:T.DoubleSide}),'panely',`
  float w=.05,l=max(max(car(q.x,w,f.x),car(q.x-s.x,w,f.x)),max(car(q.y,w,f.y),car(q.y-s.y,w,f.y)));l=max(l,max(car(q.x-s.x*.5,.028,f.x),car(q.y-s.y*.5,.028,f.y)));float h=ha(floor(vK.x+.5));
  vec3 t=mix(vec3(.030,.205,.190),vec3(.045,.260,.245),h)*(1.-.10*q.y/s.y);diffuseColor.rgb=mix(t,vec3(.62,.64,.63),l);hrub=mix(.16,.5,l);
  float p=mix(1.,.16,smoothstep(8.5,12.5,vY))*(.8+.4*h);emise=mix(vec3(.02,.34,.26),vec3(.30,.33,.30),l)*(.07*(1.-night)+.36*p*night);`,'')
// Vodorovné lamely: 0 bílé v přízemí, za nimi se v noci svítí; 1 tmavé pod solární střechou
export const LAMELY=zaklad(new T.MeshStandardMaterial({roughness:.55,metalness:.15}),'lamely',`
  float d=vK.y,c=d<.5?.19:.30,x=q.y/c,ff=f.y/c,m=mix(d<.5?.62:.56,clamp((.31-abs(fract(x)-.5))/max(ff,.02)+.5,0.,1.),clamp(1.4-ff*2.2,0.,1.)),sl=max(car(mod(q.x+s.x*.25,s.x*.5)-s.x*.25,.035,f.x),max(car(q.x,.05,f.x),car(q.x-s.x,.05,f.x)));
  vec3 a=d<.5?vec3(.52,.54,.54):vec3(.060,.064,.072),b=d<.5?vec3(.035,.038,.040):vec3(.010,.011,.013);diffuseColor.rgb=mix(b,a,max(m,sl))*(.82+.18*fract(x)*step(.01,1.-sl));hrub=.55;
  if(d<.5)emise=mix(vec3(1.,.90,.72)*.40,vec3(1.,.88,.70)*.10,max(m,sl))*night;`,'')
export const napis=(texty,{w=1024,h=128,barva='#fff',pismo='700 96px Arial, Helvetica, sans-serif',mezery=0,tah=0}={})=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle=barva;x.font=pismo;x.textBaseline='middle';x.textAlign='center';if(mezery)try{x.letterSpacing=mezery+'px'}catch{};for(const [t,px,py,m] of texty){if(m)x.font=m;x.fillText(t,px,py);if(tah){x.strokeStyle=barva;x.lineWidth=tah;x.strokeText(t,px,py)}}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
// Zasklení domů za Aviatickou: 0 pás kancelářských oken, 1 tmavomodrý arkýř Airport Business Centre, 2 zrcadlová stěna APC, 3 průsvitný pás parkovacího domu, 4 okno v modrém rámu, 5 schodiště za sklem
export const SKLA=zaklad(new T.MeshStandardMaterial({roughness:.08,metalness:0}),'skla',`
  float c=floor(vK.x+.5),d=vK.y,h=ha(c);vec3 g,r;float o=1.;kov=0.;hrub=.07;
  if(d<.5||d>3.5&&d<4.5){float mo=step(1.,d),w=mix(.055,.10,mo),n=max(1.,floor(s.x/mix(1.45,1.15,mo)+.5)),x=q.x/s.x*n,i=floor(x),b=s.x/n;r=mix(vec3(.030,.034,.038),vec3(.030,.095,.33),mo);
   o=clamp((min(min(q.x,s.x-q.x),min(q.y,s.y-q.y))-w)/max(f.x,f.y)+.5,0.,1.)*(1.-car((fract(x+.5)-.5)*b,w*.55,f.x));float k=ha(i+c*3.7),zal=step(s.y*(1.-.85*k*step(.45,ha(i*2.3+c))),q.y),lam=.86+.14*clamp(1.4-f.y*18.,0.,1.)*sin(q.y*62.);
   g=mix(vec3(.018,.030,.038),vec3(.20,.21,.205)*lam,zal*.62);emise=vec3(1.,.84,.58)*step(.80,ha(floor(c*.5)+floor(i*.5)*.37))*(.20+.25*k)*(.55+.5*q.y/s.y)*(1.-.45*zal)*o*night;}
  else if(d<1.5){float b=s.x/max(1.,floor(s.x/1.55+.5)),i=floor(q.x/b),y=q.y/1.12+floor(ha(i+c)*3.)*.33,j=floor(y),sv=car((fract(q.x/b+.5)-.5)*b,.045,f.x)*step(.22,ha(floor(q.x/b+.5)+j*1.7+c)),vo=car((fract(y)-.5)*1.12-.40,.04,f.y)*step(.50,ha(j*3.1+i*5.3+c));
   float l=max(max(sv,vo),1.-clamp((min(min(q.x,s.x-q.x),min(q.y,s.y-q.y))-.05)/max(f.x,f.y)+.5,0.,1.));g=vec3(.040,.080,.140)*(.78+.44*ha(i*7.+j+c));r=vec3(.30,.35,.37);o=1.-l;kov=.60*o;hrub=mix(.4,.05,o);
   emise=vec3(1.,.82,.56)*step(.80,ha(floor(q.y/3.15)*11.7+c*5.3+i*2.9))*(.07+.17*fract(q.y/3.15))*o*night;}
  else if(d<2.5){vec2 P=vec2(1.36,1.83),v=q/P,z=floor(v),t=(fract(v)-.5)*P;float k=ha(z.x+z.y*13.7+c*3.1),sp=max(car(abs(t.x)-.68,.018,f.x),car(abs(t.y)-.915,.014,f.y)),kl=step(.972,ha(z.x*5.+z.y*31.+c*7.)),st=car(abs(t.x)-.68,.05,f.x)*step(.62,ha(z.y*3.+c+z.x*2.));
   g=vec3(.27,.375,.49)*(.86+.24*k)*(1.-.62*kl)*(1.-.5*st);r=vec3(.05,.065,.08);o=1.-sp*.75;kov=.88*o;hrub=.05+.05*k;float fl=floor(q.y/3.66),pt=ha(fl*17.31+ha(floor(c*.5)*1.7)*97.);emise=vec3(1.,.84,.60)*step(.78,ha(fl*7.7+c*13.13+z.x*3.9))*step(.25,pt)*(.045+.055*k)*(.35+.9*fract(q.y/3.66))*o*night;}
  else if(d<3.5){float l=max(max(car(q.x,.09,f.x),car(q.x-s.x,.09,f.x)),max(car(q.y,.08,f.y),car(q.y-s.y,.08,f.y))),v=.5+.5*sin(q.x*25.1);v=mix(.5,v,clamp(1.6-f.x*9.,0.,1.));g=vec3(.36,.43,.46)*(.80+.28*v);r=vec3(.16,.33,.50);o=1.-l;hrub=mix(.35,.42,o);
   float z=.55+.45*sin(q.x*1.21+c*2.);emise=mix(vec3(0.),vec3(1.,.93,.78)*(.20+.10*v)*z*(.45+.55*smoothstep(0.,s.y,q.y)),o)*night;}
  else{float m=car((fract(q.x/1.3+.5)-.5)*1.3,.04,f.x),z=car((fract(q.y/1.6)-.5)*1.6,.035,f.y),p=car((fract(q.y/3.3)-.5)*3.3,.17,f.y);o=(1.-max(m,z))*clamp((min(q.x,s.x-q.x)-.05)/f.x+.5,0.,1.);g=mix(vec3(.050,.090,.100),vec3(.16,.17,.17),p);r=vec3(.36,.39,.41);hrub=.07;emise=vec3(1.,.86,.62)*(.16+.12*p)*o*night;}
  diffuseColor.rgb=mix(r,g,o);`,'')
