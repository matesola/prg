# nahraje skutečný provoz pro zkoušky pohybu: python3 nova/tools/pohyb/nahraj.py zaznam.jsonl [minut]
import sys
import urllib.request,json,time
f=open(sys.argv[1],'a');t0=time.time();n=e=0
while time.time()-t0<60*float(sys.argv[2] if len(sys.argv)>2 else 60):
    a=time.time()
    try:
        r=urllib.request.Request('https://prg-omega.vercel.app/api/traffic',headers={'user-agent':'Mozilla/5.0 prg-test'});d=json.load(urllib.request.urlopen(r,timeout=8));d['mam']=time.time();f.write(json.dumps(d)+'\n');f.flush();n+=1
    except Exception as x:e+=1;print(time.strftime('%X'),x,flush=True)
    time.sleep(max(.1,2.5-(time.time()-a)))
