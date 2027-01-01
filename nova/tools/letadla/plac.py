# Snímky letadel na zkušebním placu: python3 plac.py ven.png A21N-THY BCS3-AFR ...   (každé z levého boku a zepředu zprava, volby: --bok, --blizko)
import sys,os,subprocess,threading,http.server,functools,io
from PIL import Image,ImageDraw
from playwright.sync_api import sync_playwright
R=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../../..');P='/tmp/plac'
def priprav():
    os.makedirs(P,exist_ok=True)
    for d in('m3','m4','vendor'):
        if not os.path.islink(P+'/'+d):os.symlink(R+'/public/'+d,P+'/'+d)
    open(P+'/index.html','w').write('<!doctype html><meta charset=utf-8><style>body{margin:0;overflow:hidden}</style><script type=module src=/plac.js></script>')
    subprocess.run(['npx','esbuild','nova/tools/letadla/plac.js','--bundle','--format=esm','--target=es2022','--outfile='+P+'/plac.js','--log-level=warning'],cwd=R,check=True)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
def spust(f,w=1500,h=560):
    priprav();s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=P));threading.Thread(target=s.serve_forever,daemon=True).start()
    with sync_playwright() as p:
        b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport=dict(width=w,height=h));g.on('pageerror',lambda e:print('CHYBA',e));g.on('console',lambda m:print('KONZOLE',m.text[:300]) if m.type=='error' else None);g.goto(f'http://127.0.0.1:{s.server_port}/');g.wait_for_function("document.title=='plno'",timeout=60000)
        def snimek(z):r=g.evaluate('z=>N.go(z)',z);return Image.open(io.BytesIO(g.screenshot())).convert('RGB'),r
        v=f(snimek);b.close();s.shutdown();return v
def dvojice(snimek,k,bok=False):
    import math
    t,a=k.split('-')[:2];o=dict(t=t,a=a,r='OK-TST');im,r=snimek(dict(letadla=[dict(o,detail=False)],cam=[0,5,60],at=[0,4,0]))
    if not r[0]:return None
    L=max(r[0]['L'],r[0]['SP']*.8);hh=(r[0]['HH'] or 11)
    l,_=snimek(dict(letadla=[dict(o,hd=math.pi/2)],cam=[0,hh*.5,200],at=[0,hh*.47,0],orto=r[0]['L']*1.06,sun=[-.3,.6,.9]))
    q,_=snimek(dict(letadla=[dict(o,hd=-math.pi/2)],cam=[0,hh*.5,200],at=[0,hh*.47,0],orto=r[0]['L']*1.06,sun=[.3,.6,.9])) if bok else snimek(dict(letadla=[dict(o,hd=-math.pi/2)],cam=[L*.72,L*.16,L*.95],at=[0,hh*.36,0],fov=36,sun=[.5,.7,.7]))
    return l,q,r[0]
if __name__=='__main__':
    ven=sys.argv[1];k=[a for a in sys.argv[2:] if a[0]!='-'];bok='--bok' in sys.argv
    def f(sn):
        R_=[]
        for x in k:
            v=dvojice(sn,x,bok)
            if not v:print(x,'bez tvaru');continue
            print(x,v[2]);w=Image.new('RGB',(1500,280));w.paste(v[0].resize((750,280)),(0,0));w.paste(v[1].resize((750,280)),(750,0));ImageDraw.Draw(w).text((8,8),x,fill=(0,0,0));R_.append(w)
        return R_
    l=spust(f);V=Image.new('RGB',(1500,280*len(l)))
    for i,w in enumerate(l):V.paste(w,(0,280*i))
    V.save(ven)
