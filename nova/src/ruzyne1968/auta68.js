// Osobní auta a autobus veřejné strany, květen 1968. Vlastní jednoduché modely podle obrysu: auta podle P3, Karosa ŠM 11 č. 5035 podle T3 (Archiv DP).
// Každý typ má dvě kreslení: karoserii (barvu dává kus) a zbytek (skla, chrom, světla, kola).
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {AUTA,BUS,ZASTAVKA,STOJICI,mesto} from './mesto.js'
import {box,tyc,obl,barvi,MAT} from './technika68.js'
const B={bila:'#ffffff',sklo:'#31414a',chrom:'#c6c9c8',guma:'#191918',puk:'#b9bcba',cer:'#8e231b',oranz:'#c9722a',svetlo:'#efe9d6',tma:'#1b1c1c',krem:'#ece4cf',spodek:'#7c2c1e',maska:'#3a1f1a'}
const LAK=new T.MeshStandardMaterial({vertexColors:true,roughness:.34,metalness:.12,envMapIntensity:1,side:T.DoubleSide,shadowSide:T.BackSide})
// plášť z příčných řezů: rez = [z, poloviční šířka dole, nahoře, y dole, y nahoře]; barva(i,část) vrací barvu plochy ('bok','hrana','vrch')
function plast(rezy,barva,r=.09){const ring=([z,w0,w1,y0,y1])=>{const h=y1-y0,rr=Math.min(r,h*.45,w1*.5);return[[w0*.94,y0],[w0,y0+h*.18],[w0+(w1-w0)*.55,y0+h*.6],[w1,y1-rr],[w1-rr*.3,y1-rr*.3],[w1-rr,y1],[w1*.45,y1+Math.min(.018,h*.05)]].map(([x,y])=>[x,y,z])}
 const o=[],C=new T.Color(),P=[],K=[],q=(a,b,c,d,col)=>{C.set(col);for(const v of[a,b,c,a,c,d]){P.push(...v);K.push(C.r,C.g,C.b)}},zr=v=>[-v[0],v[1],v[2]],R=rezy.map(ring),cast=['bok','bok','bok','hrana','hrana','vrch']
 for(let i=0;i<R.length-1;i++){for(let k=0;k<6;k++){const c=barva(i,cast[k],k);if(!c)continue;const a=R[i][k],b=R[i][k+1],d=R[i+1][k],e=R[i+1][k+1];q(a,b,e,d,c);q(zr(a),zr(d),zr(e),zr(b),c)}const c=barva(i,'vrch',6),a=R[i][6],d=R[i+1][6];if(c)q(a,zr(a),zr(d),d,c)}
 for(const[i,s]of[[0,1],[R.length-1,-1]]){const c=barva(i,'celo',0);if(!c)continue;const r=R[i];for(let k=0;k<6;k++)s>0?q(r[k],zr(r[k]),zr(r[k+1]),r[k+1],c):q(r[k],r[k+1],zr(r[k+1]),zr(r[k]),c)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(K,3));return g}
const hladce=(g,uhel=.75)=>{/* normály zprůměrované jen přes mírné hrany */const p=g.attributes.position,n=p.count,f=[],m=new Map(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();for(let i=0;i<n;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1).sub(a);c.fromBufferAttribute(p,i+2).sub(a);f.push(b.clone().cross(c))}for(let i=0;i<n;i++){const k=[0,1,2].map(j=>Math.round(p.array[i*3+j]*500)).join();(m.get(k)||m.set(k,[]).get(k)).push(i)}const N=new Float32Array(n*3);for(const l of m.values())for(const i of l){const g0=f[i/3|0],s=new T.Vector3(),u=g0.clone().normalize();for(const j of l){const h=f[j/3|0];if(h.lengthSq()>1e-12&&u.dot(h.clone().normalize())>uhel)s.add(h)}if(s.lengthSq()<1e-12)s.copy(u);s.normalize();N.set([s.x,s.y,s.z],i*3)}g.setAttribute('normal',new T.BufferAttribute(N,3));return g}
const kolo=(l,x,z,r,w=.15)=>{const c=(R,W,b,n=14)=>barvi(new T.CylinderGeometry(R,R,W,n,1).rotateZ(Math.PI/2),b).applyMatrix4(new T.Matrix4().makeTranslation(x,r,z));l.push(c(r,w,B.guma),c(r*.62,w+.02,B.puk,12),c(r*.24,w+.035,B.chrom,8))}
// auto: k.horni = obrys horní hrany karoserie [z od čela, y], k.sirky = [z, poloviční šířka], k.kab = kabina [z čela skla dole, nahoře, z zadního skla nahoře, dole], pas = spodek oken
function auto(k){const{L,W,H}=k,z0=L/2,lin=(a,z)=>{for(let i=1;i<a.length;i++)if(z<=a[i][0]){const u=(z-a[i-1][0])/(a[i][0]-a[i-1][0]),s=u*u*(3-2*u);return a[i-1][1]+(a[i][1]-a[i-1][1])*(k.ostre?u:s)}return a.at(-1)[1]}
 const kar=[],zb=[],R=[],n=14;for(let i=0;i<=n;i++){const u=i/n,z=L*(.5-.5*Math.cos(Math.PI*u))*.35+L*u*.65,w=lin(k.sirky,z)*W/2;R.push([z0-z,w,w*(k.zuz??.93),lin(k.dole||[[0,.30],[L*.08,.22],[L*.92,.22],[L,.32]],z),lin(k.horni,z)])}
 kar.push(hladce(plast(R,()=>B.bila,k.r??.14)))
 // kabina: boky skla, sloupky a střecha v barvě
 const[a,b,c,d]=k.kab,p=k.pas,wp=k.wp*W/2,ws=k.ws*W/2,S=[];for(const[z,y]of[[a,p],[a+(b-a)*.5,p+(H-p)*.53],[b,H-.035],[b+(c-b)*.3,H],[b+(c-b)*.7,H],[c,H-.03],[c+(d-c)*.5,p+(H-p)*.55],[d,p]]){const f=(y-p)/(H-p);S.push([z0-z,wp,wp+(ws-wp)*f,p-.02,Math.max(y,p+.012)])}
 const st=i=>i>=2&&i<=4;kar.push(hladce(plast(S,(i,co)=>st(i)&&co!=='bok'?B.bila:null,.10)));zb.push(hladce(plast(S,(i,co)=>st(i)&&co!=='bok'||co==='celo'?null:B.sklo,.10)))
 const sl=(z1,y1,z2,y2,r)=>{for(const e of[-1,1]){const x=y=>e*(wp+(ws-wp)*(y-p)/(H-p)+.004);kar.push(tyc([x(y1),y1,z0-z1],[x(y2)-e*.03,y2,z0-z2],r,B.bila,5))}};sl(a,p,b,H-.05,.019);sl(d,p,c,H-.05,k.csl??.032);for(const q of k.sloupky)sl(q,p-.01,q+(q<(a+d)/2?0:.02),H-.05,.018)
 // kola, nárazníky, světla, maska, značka (bez čísla: značky vozů z fotografií nepřenášíme)
 for(const e of[-1,1])for(const z of[k.fo,k.fo+k.rozvor]){kolo(zb,e*(W/2-.10),z0-z,k.kolo);zb.push(barvi(new T.CylinderGeometry(k.kolo+.022,k.kolo+.022,.016,16,1).rotateZ(Math.PI/2),B.tma).applyMatrix4(new T.Matrix4().makeTranslation(e*(lin(k.sirky,z)*W/2-.004),k.kolo+.006,z0-z)))}
 zb.push(obl(0,k.nar??.44,z0+.02,W*.93,.10,.10,.04,B.chrom),obl(0,k.nar??.44,-z0-.02,W*.93,.10,.10,.04,B.chrom),box(0,.62,-z0-.012,.46,.11,.03,B.svetlo),box(0,.30,z0+.03,.44,.10,.03,B.svetlo))
 for(const e of[-1,1]){const x=e*k.sv[0]*W/2;for(const dx of k.sv[3]||[0])zb.push(barvi(new T.CylinderGeometry(k.sv[2],k.sv[2],.07,12,1).rotateX(Math.PI/2),B.svetlo).applyMatrix4(new T.Matrix4().makeTranslation(x+e*dx,k.sv[1],z0-.02+(k.sv[4]||0))));zb.push(obl(e*k.zs[0]*W/2,k.zs[1],-z0+.005-(k.zs[4]||0),k.zs[2],k.zs[3],.07,.03,B.cer));zb.push(box(e*(W/2+.004),k.lista??.66,z0-L*.5,.014,.022,L*.72,B.chrom))}
 if(k.maska)zb.push(obl(0,k.maska[0],z0-.01,k.maska[1],k.maska[2],.06,.025,k.maska[3]||B.chrom));if(k.navic)k.navic(kar,zb,z0);
 // těleso pro stín: hrubý obrys o kousek menší než auto, aby se do mapy stínů nekreslil chrom a poklice
 const U=[0,.12,.3,.5,.7,.88,1].map(u=>{const z=L*(.05+.90*u),w=lin(k.sirky,z)*W/2-.07;return[z0-z,w,w*.92,.24,Math.min(lin(k.horni,z),lin(k.horni,z-.18),lin(k.horni,z+.18))-.09]}),V=S.filter((_,i)=>[0,2,5,7].includes(i)).map(([z,w0,w1,y0,y1])=>[z,w0-.05,w1-.05,y0-.08,y1-.05]);
 return[kar,zb,[plast(U,()=>B.tma),plast(V,()=>B.tma)]]}
const v=(o)=>auto({...o,L:AUTA[o.n][0],W:AUTA[o.n][1],H:AUTA[o.n][2]})
const TYPY={
 mb:()=>v({n:'mb',rozvor:2.4,fo:.72,kolo:.30,horni:[[0,.66],[.12,.80],[1.2,.90],[1.5,.93],[3.1,.95],[3.75,.90],[4.05,.78],[4.17,.66]],sirky:[[0,.86],[.35,.97],[2,1],[3.7,.97],[4.17,.86]],kab:[1.26,1.70,3.02,3.46],pas:.90,wp:.92,ws:.76,sloupky:[2.28],sv:[.74,.68,.085],zs:[.86,.68,.07,.22],maska:[.56,.7,.05],navic:(kar,zb,z0)=>{for(const e of[-1,1])for(let i=0;i<4;i++)zb.push(box(e*.80,.74+i*.035,z0-3.45,.02,.014,.22,B.tma))}}),
 octavia:()=>v({n:'octavia',rozvor:2.4,fo:.70,kolo:.32,r:.2,horni:[[0,.62],[.10,.84],[.5,.95],[1.35,1.0],[2.9,.99],[3.4,.93],[3.9,.78],[4.065,.60]],sirky:[[0,.78],[.4,.95],[2,1],[3.3,.98],[3.8,.90],[4.065,.78]],kab:[1.26,1.62,2.72,3.24],pas:.95,wp:.88,ws:.73,sloupky:[2.38],sv:[.72,.74,.095,0,-.02],zs:[.84,.70,.07,.17],maska:[.60,.72,.18,B.chrom],csl:.045}),
 t603:()=>v({n:'t603',rozvor:2.748,fo:1.02,kolo:.34,r:.24,horni:[[0,.60],[.12,.82],[.7,.94],[1.5,1.0],[3.4,1.0],[4.2,.93],[4.8,.76],[5.065,.58]],sirky:[[0,.80],[.5,.96],[2.3,1],[4.1,.96],[4.7,.84],[5.065,.70]],kab:[1.30,1.88,3.24,4.25],pas:.97,wp:.85,ws:.68,sloupky:[2.52,3.25],sv:[.30,.72,.085,[0,.21,.42],.02],zs:[.72,.70,.08,.16],nar:.46,csl:.045,navic:(kar,zb,z0)=>{kar.push(tyc([0,1.50,z0-3.2],[0,1.0,z0-4.28],.022,B.bila,5));zb.push(obl(0,.50,-z0-.05,.7,.14,.05,.02,B.tma))}}),
 fiat:()=>v({n:'fiat',rozvor:2.0,fo:.55,kolo:.27,r:.2,horni:[[0,.56],[.10,.74],[.5,.86],[.85,.90],[2.3,.92],[2.85,.84],[3.1,.70],[3.215,.54]],sirky:[[0,.80],[.35,.96],[1.6,1],[2.7,.97],[3.215,.80]],kab:[.74,1.05,2.22,2.78],pas:.87,wp:.88,ws:.75,sloupky:[1.72],sv:[.74,.62,.085],zs:[.82,.58,.06,.12],nar:.38,csl:.045,lista:.58}),
 volha:()=>v({n:'volha',rozvor:2.7,fo:.86,kolo:.35,r:.17,horni:[[0,.70],[.10,.94],[.9,1.04],[1.6,1.08],[3.4,1.06],[4.1,1.0],[4.65,.86],[4.81,.66]],sirky:[[0,.84],[.4,.97],[2.4,1],[4.2,.97],[4.81,.82]],kab:[1.54,1.98,3.30,3.84],pas:1.03,wp:.87,ws:.73,sloupky:[2.66],sv:[.76,.84,.095],zs:[.84,.80,.08,.24],maska:[.66,.9,.26,B.chrom],nar:.50,csl:.045,lista:.72})}
// ---- Karosa ŠM 11: čelo s děleným sklem, trojdílný transparent, dvojitá světlomety, tmavá maska, červenohnědý spodní pás, troje dveře vpravo (−x)
const atlas=()=>{const k=document.createElement('canvas');k.width=512;k.height=256;const q=k.getContext('2d'),T_=(x,y,w,h,pod,text,barva,pismo)=>{q.fillStyle=pod;q.fillRect(x,y,w,h);q.fillStyle=barva;q.font=pismo;q.textAlign='center';q.textBaseline='middle';text.split('|').forEach((t,i,a)=>q.fillText(t,x+w/2,y+h/2+(i-(a.length-1)/2)*h*.36))};
 T_(0,0,256,64,'#15130f','119','#f0e6c8','800 52px Overpass,Arial,sans-serif');T_(256,0,128,64,B.krem,'5035',B.cer,'800 44px Overpass,Arial,sans-serif');T_(384,0,128,128,B.krem,'S',B.cer,'800 116px Overpass,Arial,sans-serif');T_(0,128,256,128,'#4b1a2a','STANICE|AUTOBUSŮ','#efe9dc','800 42px Overpass,Arial,sans-serif');
 const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const napis=(u0,v0,u1,v1,w,h,x,y,z,ry=0)=>{const g=new T.PlaneGeometry(w,h),a=g.attributes.uv;for(let i=0;i<a.count;i++)a.setXY(i,(u0+(u1-u0)*a.getX(i))/512,1-(v1+(v0-v1)*a.getY(i))/256);return g.toNonIndexed().rotateY(ry).translate(x,y,z)}
function bus(){const[L,W,H]=AUTA.bus,z0=L/2,l=[],s=[],X=W/2,zb=u=>z0-u
 // trup z řezů: svislé boky, zaoblená střecha, oblé čelo i záď
 const R=[];for(const[u,w,y0,y1]of[[0,.93,.42,2.62],[.10,.975,.36,2.86],[.35,1,.33,2.95],[L-.35,1,.33,2.95],[L-.08,.975,.40,2.86],[L,.94,.48,2.66]])R.push([zb(u),w*X,w*X*.955,y0,y1]);l.push(hladce(plast(R,()=>B.krem,.30),.6))
 l.push(box(0,2.955,-.2,1.5,.06,L*.8,'#f2ecda'))
 // spodní pás
 for(const e of[-1,1])l.push(box(e*(X+.004),.43,0,.02,.20,L-.9,B.spodek));l.push(obl(0,.43,z0-.03,W*.94,.20,.16,.05,B.spodek),obl(0,.50,-z0+.05,W*.94,.20,.16,.05,B.spodek))
 // okna v bocích: vlevo souvislá řada, vpravo přerušená dveřmi
 const okno=(e,a,b,y0=1.42,y1=2.28)=>{s.push(box(e*(X-.012),(y0+y1)/2,zb((a+b)/2),.05,y1-y0,b-a,B.sklo,0,0,e*.03));l.push(box(e*(X+.012),y1-.24,zb((a+b)/2),.012,.022,b-a-.06,B.chrom))},strop=(e,a,b)=>s.push(box(e*(X-.12),2.58,zb((a+b)/2),.03,.20,b-a,'#5b6a70',0,0,e*.75))
 for(let u=.95;u<L-.6;u+=1.36){okno(1,u,Math.min(L-.5,u+1.28));strop(1,u+.08,Math.min(L-.5,u+1.2))}
 const dv=[BUS.dvereP,BUS.dvereS,BUS.dvereZ];for(const[a,b]of[[1.68,3.04],[3.12,4.50],[6.02,7.28],[7.36,8.50]]){okno(-1,a,b);strop(-1,a+.06,b-.06)}okno(-1,10.05,10.5);
 for(const d of dv){const w=d===BUS.dvereP?1.0:1.3;s.push(box(-(X+.002),1.42,zb(d),.05,1.92,w+.06,B.tma));}
 // čelo: dvě skla s úzkým sloupkem, trojdílný transparent, maska, světla
 for(const e of[-1,1]){s.push(obl(e*.585,1.86,z0-.012,1.10,.98,.10,.045,B.sklo).applyMatrix4(new T.Matrix4().makeRotationY(0)));s.push(obl(e*.93,2.61,z0-.10,.42,.20,.14,.05,B.maska));for(const q of[0,.24])s.push(barvi(new T.CylinderGeometry(.105,.105,.06,16,1).rotateX(Math.PI/2),B.chrom).applyMatrix4(new T.Matrix4().makeTranslation(e*(.78+q-.02),.86,z0+.015)),barvi(new T.CylinderGeometry(.082,.082,.07,16,1).rotateX(Math.PI/2),B.svetlo).applyMatrix4(new T.Matrix4().makeTranslation(e*(.78+q-.02),.86,z0+.02)));
  s.push(obl(e*(X+.13),1.95,z0-.05,.06,.30,.20,.025,B.tma),tyc([e*(X-.02),2.1,z0-.1],[e*(X+.13),2.05,z0-.05],.014,B.tma,5),obl(e*(X-.02),1.28,z0-.10,.08,.07,.18,.03,B.oranz));s.push(tyc([e*.35,1.37,z0+.05],[e*.62,1.95,z0+.055],.010,B.chrom,4));
  s.push(obl(e*1.0,.60,z0+.03,.50,.12,.10,.04,B.chrom),obl(e*1.02,.98,-z0-.01,.16,.34,.05,.02,B.cer))}
 l.push(box(0,1.33,z0+.012,W*.9,.018,.03,B.chrom));s.push(obl(0,2.61,z0-.07,1.28,.22,.16,.05,B.maska),obl(0,.83,z0+.005,1.02,.32,.07,.05,B.maska),box(0,.58,z0+.035,.98,.11,.05,B.spodek),box(0,.44,z0+.06,.50,.11,.03,B.svetlo),obl(0,1.95,-z0+.02,2.0,.72,.08,.04,B.sklo))
 for(const z of[BUS.napravaP,BUS.napravaP+BUS.rozvor])for(const e of[-1,1]){kolo(s,e*(X-.13),zb(z),.50,.30);s.push(barvi(new T.CylinderGeometry(.60,.60,.02,22,1).rotateZ(Math.PI/2),B.tma).applyMatrix4(new T.Matrix4().makeTranslation(e*(X+.003),.50,zb(z))))}
 // jedno křídlo dveří (skládací, polovina), počátek v závěsu; kreslí se po kusech
 const kr=(w)=>mergeGeometries([box(0,1.42,w/2,.04,1.9,w,B.krem),box(0,1.72,w/2,.05,1.10,w*.62,B.sklo)],false)
 return{l,s,kridlo:kr(.5),napisy:mergeGeometries([napis(0,0,256,64,1.0,.17,.0,2.61,z0+.015),napis(256,0,384,64,.42,.19,.92,1.13,z0+.02),napis(384,0,512,128,.34,.34,-.92,1.10,z0+.02)],false)}}
const P=new T.Vector3(),Q=new T.Quaternion(),E=new T.Vector3(1,1,1),Y=new T.Vector3(0,1,0),W=new T.Matrix4(),X=new T.Matrix4(),K=new T.Color()
export class Mesto68{
 constructor(scene,misto){this.misto=misto;const g=this.g=new T.Group();g.name='mesto1968';scene.add(g);this.geo=[]
  const inst=(geo,mat,n,stin=true)=>{const m=new T.InstancedMesh(geo,mat,n);m.castShadow=stin;m.receiveShadow=true;m.raycast=()=>{};m.count=0;g.add(m);this.geo.push(m);return m}
  const stiny=[];this.jede={};for(const d in TYPY){const[k,z,h]=TYPY[d](),hg=mergeGeometries(h.map(q=>{q.computeVertexNormals();return q}),false),kg=mergeGeometries(k.map(q=>q.index?q.toNonIndexed():q),false),zg=mergeGeometries(z.map(q=>q.index?q.toNonIndexed():q),false),S=STOJICI.filter(a=>a.druh===d);
   if(S.length){const a=inst(kg,LAK,S.length,false),b=inst(zg,LAK,S.length,false);S.forEach((v,i)=>{this.mat(v.s,v.q,v.ds,v.dq);a.setMatrixAt(i,W);b.setMatrixAt(i,W);stiny.push(hg.clone().applyMatrix4(W));a.setColorAt(i,K.set(v.barva))});for(const m of[a,b]){m.count=S.length;m.computeBoundingSphere()}}
   const J=[inst(kg,LAK,6,false),inst(zg,LAK,6,false),inst(hg,MAT,6)];for(const m of J)m.frustumCulled=false;J[0].setColorAt(0,K);this.jede[d]=J}
  const st_=new T.Mesh(mergeGeometries(stiny,false),MAT);st_.castShadow=true;st_.raycast=()=>{};g.add(st_);
  this.tex=atlas();this.nap=new T.MeshStandardMaterial({map:this.tex,roughness:.7});const b=bus(),bg=new T.Group(),me=(q,m)=>{const x=new T.Mesh(q,m);x.castShadow=x.receiveShadow=true;x.raycast=()=>{};return x};bg.add(me(mergeGeometries(b.l.map(q=>q.index?q.toNonIndexed():q),false),LAK),me(mergeGeometries(b.s.map(q=>q.index?q.toNonIndexed():q),false),MAT),me(b.napisy,this.nap));g.add(bg);this.bus=bg
  this.kr=[];const X_=AUTA.bus[1]/2,z0=AUTA.bus[0]/2;for(const[d,w]of[[BUS.dvereP,1],[BUS.dvereS,1.3],[BUS.dvereZ,1.3]])for(const e of[-1,1]){const m=me(b.kridlo,MAT);m.position.set(-X_-.03,0,z0-d+e*w/2);m.userData.w=w/2/.5;m.userData.e=e;m.castShadow=false;bg.add(m);this.kr.push(m)}
  // nástupiště z dlaždic s obrubníkem, tabule STANICE AUTOBUSŮ na červeném sloupku (T3)
  const N=ZASTAVKA.nastupiste,l=[],sk=(s0,s1,q0,q1,y0,y1,c)=>l.push(box(s0+(s1-s0)/2,(y0+y1)/2,(q0+q1)/2,s1-s0,y1-y0,q1-q0,c));sk(N.s[0]+.16,N.s[1],N.q[0],N.q[1],-.1,N.v,'#7d7a73');sk(N.s[0],N.s[0]+.16,N.q[0],N.q[1],-.1,N.v+.012,'#96938a');for(let q=N.q[0]+1.5;q<N.q[1];q+=1.5)sk(N.s[0]+.18,N.s[1],q-.012,q+.012,N.v,N.v+.003,'#5c5a55');for(let i=1;i<3;i++)sk(N.s[0]+.16+i*.96-.012,N.s[0]+.16+i*.96+.012,N.q[0],N.q[1],N.v,N.v+.003,'#5c5a55')
  const[ts,tq]=ZASTAVKA.tabule;l.push(tyc([ts,0,tq],[ts,2.12,tq],.045,'#a5452f',8),box(ts,2.42,tq,.78,.64,.05,'#8b8378'),barvi(new T.SphereGeometry(.09,10,8),B.tma).applyMatrix4(new T.Matrix4().makeTranslation(ts,2.84,tq)));const pev=me(mergeGeometries(l.map(q=>q.index?q.toNonIndexed():q),false),MAT),cd=me(mergeGeometries([napis(0,128,256,256,.72,.58,ts,2.42,tq+.03),napis(0,128,256,256,.72,.58,ts,2.42,tq-.03,Math.PI)],false),this.nap)
  // skupina v osách výpravy: x = s, z = q
  const o=new T.Group(),[ox,oz]=misto.bod(0,0),[ax,az]=misto.bod(1,0);cd.castShadow=false;o.add(pev,cd);o.position.set(ox,0,oz);o.rotation.y=-Math.atan2(az-oz,ax-ox);g.add(o);this.osy=o}
 mat(s,q,ds,dq){const[x,z]=this.misto.bod(s,q),{T:t,N:n}=this.misto;return W.compose(P.set(x,0,z),Q.setFromAxisAngle(Y,Math.atan2(ds*t[0]+dq*n[0],ds*t[1]+dq*n[1])),E)}
 // vrátí lidi pro zivot.js a zdroje zvuku
 krok(t){const o=mesto(t);for(const d in this.jede)for(const m of this.jede[d])m.count=0;this.bus.visible=false;for(const v of o.vozy){this.mat(v.s,v.q,v.ds,v.dq);v.x=P.x;v.z=P.z;v.ry=Math.atan2(W.elements[8],W.elements[10]);if(v.druh==='bus'){this.bus.visible=true;this.bus.matrixAutoUpdate=false;this.bus.matrix.copy(W);this.bus.matrixWorldNeedsUpdate=true;for(const k of this.kr)k.scale.z=k.userData.w*(1-.80*v.dvere)*(k.userData.e>0?-1:1);continue}
   const J=this.jede[v.druh],i=J[0].count;if(i>=6)continue;for(const m of J){m.setMatrixAt(i,W);m.count=i+1}J[0].setColorAt(i,K.set(v.barva))}
  for(const d in this.jede){const J=this.jede[d];for(const m of J){m.visible=m.count>0;if(m.count)m.instanceMatrix.needsUpdate=true}if(J[0].count)J[0].instanceColor.needsUpdate=true}return o}
 pryc(){this.g.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.dispose?.()}});this.tex.dispose();this.nap.dispose();LAK.dispose();this.g.removeFromParent()}}
