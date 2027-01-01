# Vytáhne z běžícího modelu hrubé tvary auta, kombi a dodávky pro mini.mjs
import json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page(viewport={'width':160,'height':103});pg.set_default_timeout(280000)
    pg.goto('http://localhost:3111/?mod=ukazka&stuj&cas=205&svetlo=rano');pg.wait_for_function('window.__n&&window.__n.plno')
    r=pg.evaluate("""()=>{const P=__n.provoz.P,b=P.b,g=b.geometry,o={};for(const t of['auto','kombi','dodavka']){const i=b._geometryInfo[P.id['dal.'+t]],A=g.attributes,V=i.vertexStart,n=i.vertexCount,ix=[...g.index.array.slice(i.start??i.indexStart,(i.start??i.indexStart)+(i.count??i.indexCount))].map(x=>x-V),get=(a,k)=>{const r=[];for(let j=0;j<n;j++)for(let c=0;c<k;c++)r.push([a.getX,a.getY,a.getZ][c].call(a,V+j));return r};o[t]={ix,p:get(A.position,3),n:get(A.normal,3),uv:get(A.uv,2),uv1:get(A.uv1,2),c:get(A.color,3)}}return o}""")
    json.dump(r,open('nova/tools/ref/dal.json','w'));print({k:(len(v['ix'])//3,len(v['p'])//3,max(v['ix'])) for k,v in r.items()});b.close()
