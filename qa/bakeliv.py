# předrenderování skutečné livreje (GPL, FlightGear) na model: base + top, nízké a vysoké rozlišení
import asyncio,sys,json,base64,os
from playwright.async_api import async_playwright
OUT='/home/claude/prg/public/ac'
async def one(b,code,al,m,D,k,tex,F,TF,hi):
    pg=await b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    fc=os.environ.get('FC_'+code);url=f'http://localhost:3010/bake.html?F={F}&TF={TF}&m={m}&D={D}&k={k}&tex={tex}'+(f'&fc={fc}' if fc else '')
    await pg.goto(url)
    try: await pg.wait_for_function('window.done',timeout=500000,polling=1000)
    except Exception: print(code,al,'FAIL',errs[:2]);await pg.close();return False
    r=await pg.evaluate('window.result');await pg.close()
    keys=[('base','hibase')] if hi else [('base','base'),('top','top')]
    for k_,name in keys:open(f'{OUT}/{code}-{al}.{name}.webp','wb').write(base64.b64decode(r[k_].split(',')[1]))
    return True
async def main():
    jobs=json.loads(sys.argv[1]);mf=OUT+'/meta.json';meta=json.load(open(mf))
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        for code,al,m,D,k,tex in jobs:
            ok=await one(b,code,al,m,D,k,tex,256,384,False) and await one(b,code,al,m,D,k,tex,512,64,True)
            if ok:
                meta=json.load(open(mf));L=meta[code].setdefault('liv',[])
                if al not in L:L.append(al)
                json.dump(meta,open(mf,'w'),indent=1);print('ok',code,al,flush=True)
        await b.close()
asyncio.run(main())
