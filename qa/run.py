import asyncio,sys,json,time,os
sys.path.insert(0,'/tmp/mqa');import scen
REPLAY=os.environ.get('REPLAY');RP=[]
if REPLAY:
    for l in open(REPLAY):
        try:r=json.loads(l)
        except:continue
        if r.get('d'):RP.append(r)
    RP0=RP[0]['d']['now']
from playwright.async_api import async_playwright
URL=sys.argv[1];OUT=sys.argv[2];DUR=float(os.environ.get('DUR','118'));VID=os.environ.get('VID');CAM=os.environ.get('CAM')
INIT="""(()=>{window.__S={};const rec=()=>{try{if(window.__mr&&__mr.AC&&(!window.__ALL||(window.__fc=(window.__fc||0)+1)%2===0))for(const [h,o] of __mr.AC){if(!window.__ALL&&!h.startsWith('5yn'))continue;if(window.__ALL&&o.dagl>600)continue;(window.__S[h]=window.__S[h]||[]).push([Date.now()/1000,o.dx,o.dy,o.dhd,o.dagl,o.phase||'',o.hidden?1:0])}}catch(e){}requestAnimationFrame(rec)};requestAnimationFrame(rec);try{localStorage.setItem('hint2','1')}catch(e){}})()"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        kw=dict(**p.devices['iPhone 13'])
        if VID:kw.update(record_video_dir=VID,record_video_size={'width':390,'height':664})
        ctx=await b.new_context(**kw);pg=await ctx.new_page();await pg.add_init_script(('window.__ALL=1;' if REPLAY else '')+INIT)
        st={'start':None}
        async def tr(r):
            if st['start'] is None:st['start']=time.time()
            el=time.time()-st['start']
            if REPLAY:
                cur=None
                for x in RP:
                    if x['d']['now']-RP0<=el:cur=x
                    else:break
                d=dict(cur['d']);d['now']=st['start']+(d['now']-RP0);body=json.dumps(d)
            else:body=scen.response(el,st['start'])
            await r.fulfill(status=200,content_type='application/json',body=body)
        await pg.route('**/api/traffic',tr);await pg.route('**/api/route*',lambda r:r.fulfill(status=200,content_type='application/json',body='null'))
        await pg.goto(URL);await pg.wait_for_timeout(1500)
        if CAM:await pg.evaluate(CAM)
        await pg.wait_for_timeout(int(DUR*1000))
        S=await pg.evaluate('window.__S');eng=await pg.evaluate("__mr.eng?__mr.eng():{ENGINE:'old',DELAY:0}")
        json.dump(dict(start=st['start'],S=S,eng=eng),open(OUT,'w'));await ctx.close();await b.close()
asyncio.run(main())
