# Vytáhne z běžícího modelu (node dev.mjs na portu 3111) střední tvary vozů a letadel pro dalka.mjs. Výstup: nova/tools/ref/dalka.json (mimo repo)
import json
from playwright.sync_api import sync_playwright
LET={'a320-cfm':('A320','EZY'),'a320-iae':('A320','WZZ'),'a320-leap':('A20N','EZY'),'a320-pw':('A20N','WZZ'),'b738-cfm':('B738','RYR'),'b738-leap':('B38M','RYR'),'bcs-100':('BCS1',''),'bcs-300':('BCS3','SWR'),
 'ej-170':('E170','LOT'),'ej-175':('E175','LOT'),'ej-17L':('E75L','KLM'),'ej-190':('E190','KLM'),'ej-195':('E195','LOT'),'ej-290':('E290','OAW'),'ej-295':('E295','KLM'),
 'si-788':('B788','LOT'),'si-789':('B789','KLM'),'si-78X':('B78X','KLM'),'si-332':('A332','CHH'),'si-333':('A333','KAL'),'si-359':('A359','CAL'),'si-35K':('A35K','QTR'),'si-388':('A388','UAE'),'si-772':('B772','KLM'),'si-77W':('B77W','UAE'),'si-763':('B763','DAL'),'si-76F':('B763','DHK'),'si-AT7':('AT76','ASL'),'si-AT4':('AT43','DTR'),'si-DH4':('DH8D','SWU'),'si-CR9':('CRJ9','SAS'),'si-B19':('B190','PWF'),'si-D38':('D328','PWF')}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=next((c for c in('/usr/bin/google-chrome',) if __import__('os').path.exists(c)),None),args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page(viewport={'width':160,'height':103});pg.set_default_timeout(280000)
    pg.goto('http://localhost:3111/?mod=ukazka&stuj&cas=205&svetlo=rano');pg.wait_for_function('window.__n&&window.__n.plno');pg.evaluate("""()=>{window.ven=(g,A)=>{const n=g.attributes.position.count,o={n,i:[...g.index.array]};for(const[a,k]of A){const q=g.attributes[a],r=[];for(let j=0;j<n;j++)for(let c=0;c<k;c++)r.push(+[q.getX,q.getY,q.getZ][c].call(q,j).toFixed(5));o[a]=r}return o}}""")
    r={'vozy':pg.evaluate("()=>{const t=__n.provoz.P.tvar,o={};for(const k in t)if(k.startsWith('dal.'))o[k.slice(4)]=ven(t[k],[['position',3],['normal',3],['uv',2],['uv1',2],['color',3]]);return o}"),'letadla':{}}
    for k,(t,a) in LET.items():r['letadla'][k]=pg.evaluate("async([t,a])=>{const p=await __n.mk(t,a,null);return p.userData.stroj.geos[1].map(g=>ven(g,[['position',3],['normal',3],['uv',2],['skinIndex',1],['druh',1]]))}",[t,a]);print(k,[(q['n'],len(q['i'])//3) for q in r['letadla'][k]])
    json.dump(r,open('nova/tools/ref/dalka.json','w'));b.close()
