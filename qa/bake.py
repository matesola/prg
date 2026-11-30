import asyncio,sys,json,base64,os
from playwright.async_api import async_playwright
OUT='/home/claude/prg/public/ac'
NOMAP=set(os.environ.get('NOMAP','').split(','))
async def bake(b,code,m,D,k):
    pg=await b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(f'http://localhost:3010/bake.html?m={m}&D={D}&k={k}'+('&nomap=1' if code in NOMAP else '')+(('&fc='+os.environ['FC_'+code]) if ('FC_'+code) in os.environ else ''))
    try: await pg.wait_for_function('window.done',timeout=400000,polling=1000)
    except Exception as e: print(code,'FAIL',errs[:3]);await pg.close();return None
    r=await pg.evaluate('window.result');await pg.close()
    for key,ext in[('base','webp'),('mask','png'),('top','webp'),('topMask','png')]:
        open(f'{OUT}/{code}.{key}.{ext}','wb').write(base64.b64decode(r[key].split(',')[1]))
    print(code,r['meta'],flush=True);return r['meta']
async def main():
    os.makedirs(OUT,exist_ok=True);jobs=json.loads(sys.argv[1]);meta={}
    try: meta=json.load(open(OUT+'/meta.json'))
    except: pass
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        for code,m,D,k in jobs:
            r=await bake(b,code,m,D,k)
            if r: meta[code]=r;json.dump(meta,open(OUT+'/meta.json','w'),indent=1)
        await b.close()
asyncio.run(main())
