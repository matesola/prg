# Výška spodní a horní plochy každého letadla a vozu nad zemí, pro stíny dotyku. Potřebuje běžící `node dev.mjs` (PORT=3111) a Chrome s Playwrightem.
# Výstup: nova/tools/ref/dotyk.npz (mimo repo), dál ho zpracuje dotyk.py
import json,base64,sys
import numpy as np
from playwright.sync_api import sync_playwright
LET={'a319':'A319','a320':'A320','a321':'A321','b737':'B737','b738':'B738','b739':'B739','cs100':'BCS1','cs300':'BCS3','e170':'E170','e175':'E175','e17l':'E75L','e190':'E190','e195':'E195','e290':'E290','e295':'E295','atr42':'AT45','q400':'DH8D','crj900':'CRJ9','b788':'B788','b789':'B789','b78x':'B78X','b772':'B772','b773':'B77W','a332':'A332','a333':'A333','a359':'A359','a35k':'A35K','a380':'A388','citation':'C56X'}
JS="""()=>{const n=__n,T=n.T,R=n.R,gl=R.getContext();window.requestAnimationFrame=()=>0;n.mer.stop=true;
 const q=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D d;void main(){gl_FragColor=vec4(texture2D(d,u).r,0.,0.,1.);}',uniforms:{d:{value:null}},depthTest:false,depthWrite:false})),sc=new T.Scene(),fl=new T.OrthographicCamera(-1,1,1,-1,0,1);q.frustumCulled=false;sc.add(q);
 // vrátí Float32 pole výšek nad zemí po řádcích z od z0, x od x0; prázdno je 99
 window.__pohled=(o,cx,cz,x0,x1,z0,z1,krok)=>{const w=Math.round((x1-x0)/krok),h=Math.round((z1-z0)/krok),out=[];const masky=[];o.traverse(m=>{masky.push([m,m.layers.mask,m.frustumCulled]);m.layers.set(5);m.frustumCulled=false});
  const rt=new T.WebGLRenderTarget(w,h);rt.depthTexture=new T.DepthTexture(w,h,T.FloatType);const ft=new T.WebGLRenderTarget(w,h,{type:T.FloatType,format:T.RGBAFormat});const bg=n.S.background,sm=R.shadowMap.enabled;R.shadowMap.enabled=false;n.S.background=null;
  for(const dolu of [false,true]){const c=new T.OrthographicCamera(-(x1-x0)/2,(x1-x0)/2,(z1-z0)/2,-(z1-z0)/2,0,40);const mx=(x0+x1)/2+cx,mz=(z0+z1)/2+cz;c.up.set(0,0,-1);c.position.set(mx,dolu?30:-1,mz);c.lookAt(mx,dolu?0:30,mz);c.layers.set(5);c.updateMatrixWorld();R.setRenderTarget(rt);R.setClearColor(0,0);R.clear();R.render(n.S,c);q.material.uniforms.d.value=rt.depthTexture;R.setRenderTarget(ft);R.render(sc,fl);const b=new Float32Array(w*h*4);R.readRenderTargetPixels(ft,0,0,w,h,b);
   const a=new Float32Array(w*h),v=new T.Vector3();v.set(1,0,0).applyMatrix4(c.matrixWorld).sub(c.position);const sx=v.x>0,yy=new T.Vector3(0,1,0).applyMatrix4(c.matrixWorld).sub(c.position).z<0;
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){const d=b[(j*w+i)*4],y=d>=1?99:dolu?30-d*40:d*40-1,ii=sx?i:w-1-i,jj=yy?h-1-j:j;a[jj*w+ii]=y}out.push(a)}
  R.setRenderTarget(null);R.shadowMap.enabled=sm;n.S.background=bg;for(const[m,l,f]of masky){m.layers.mask=l;m.frustumCulled=f}rt.dispose();ft.dispose();const enc=a=>{const u=new Uint8Array(a.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};return{w,h,lo:enc(out[0]),hi:enc(out[1])}};
 window.__letadlo=async(typ,krok)=>{const p=await n.mk(typ,'',null);if(!p)return null;const u=p.userData,L=u.L||40,SP=u.SP||36;p.position.set(3600,0,3600);p.visible=true;n.S.add(p);for(let i=0;i<40;i++)u.krok?.(.1,{y:0,hd:0,gnd:true,v:0,vr:0,couva:false,drah:false,stoji:200,motory:0,pitch:0},p.position,34,1600);p.updateMatrixWorld(true);const m=6,x=SP/2+m,z=L/2+m,X=Math.ceil(x),Z=Math.ceil(z),r=__pohled(p,3600,3600,-X,X,-Z,Z,krok);n.S.remove(p);return{...r,x0:-X,z0:-Z,L,SP}};
 window.__vuz=(typ,krok)=>{const P=n.provoz.P,D=P.V[typ];let v;if(D){v=P.novy(typ);v.poloz(3600,3600,0,0);v.ukaz(true);v.uroven(0);v.zapis()}else{v=new P.veci[0].constructor(P,typ);v.poloz(3600,3600,0,0).ukaz(true)}const X=D?Math.ceil((D.W||3.4)/2+2.2):2,Z=D?Math.ceil((D.L||8)/2+3):2,o=new T.Group();/* vozy se kreslí po dávkách, tady se složí z tvarů */const jm={};for(const k in P.id)jm[P.id[k]]=k;for(const i of D?v.vse:[v.i])if(P.b.getVisibleAt(i)){const m=new T.Mesh(P.tvar[jm[P.b.getGeometryIdAt(i)]],new T.MeshBasicMaterial({side:T.DoubleSide}));m.matrixAutoUpdate=false;P.b.getMatrixAt(i,m.matrix);o.add(m)}n.S.add(o);o.updateMatrixWorld(true);const r=__pohled(o,3600,3600,-X,X,-Z,Z,krok);n.S.remove(o);v.ukaz(false);return{...r,x0:-X,z0:-Z,L:D?.L,W:D?.W}};
 window.__cast=(o,krok)=>{const r=o.rotation.y;o.rotation.y=0;o.updateMatrixWorld(true);const p=new T.Vector3().setFromMatrixPosition(o.matrixWorld);const a=__pohled(o,p.x,p.z,-4,4,-4,4,krok);o.rotation.y=r;return{...a,x0:-4,z0:-4}};
 return{vozy:Object.keys(n.provoz.P.V),veci:Object.keys(n.provoz.P.id).filter(k=>!k.includes('|')&&!n.provoz.P.V[k])}}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page(viewport={'width':300,'height':200});pg.set_default_timeout(280000);pg.on('pageerror',lambda e:print('ERR',e))
    pg.goto('http://localhost:3111/?mod=ukazka&stuj&cas=205&svetlo=rano');pg.wait_for_function('window.__n&&window.__n.lide&&window.__n.plno');K=pg.evaluate(JS);print(K);out={};meta={}
    def uloz(k,r,krok):
        if not r:print('chybí',k);return
        for s in('lo','hi'):out[f'{k}|{s}']=np.frombuffer(base64.b64decode(r[s]),np.float32).reshape(r['h'],r['w'])
        meta[k]=dict(x0=r['x0'],z0=r['z0'],krok=krok,L=r.get('L'),SP=r.get('SP'),W=r.get('W'),ry=r.get('ry'));a=out[k+'|lo'];print(k,a.shape,'nejníž %.3f'%a.min(),'plocha %.1f m2'%((a<90).sum()*krok*krok))
    for k,t in LET.items():uloz('L:'+k,pg.evaluate('([t,k])=>__letadlo(t,k)',[t,.1]),.1)
    for k in K['vozy']+[v for v in K['veci'] if v in('kuzel','klin')]:uloz('V:'+k,pg.evaluate('([t,k])=>__vuz(t,k)',[k,.05]),.05)
    uloz('M:mostkola',pg.evaluate("(k)=>{const b=__n.bridges.list.find(b=>String(b.s)==='18');return __cast(b.bogie,k)}",.05),.05)
    out['meta']=np.array(json.dumps(meta));np.savez_compressed('nova/tools/ref/dotyk.npz',**out);b.close()
