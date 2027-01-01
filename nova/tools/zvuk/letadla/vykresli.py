# vykreslí vzlet a přistání 737-800 do /tmp/*.wav a vypíše spektrum po oktávách a v čase: python3 nova/tools/zvuk/letadla/vykresli.py
import subprocess,numpy as np,sys
SR=32000
def cti(f,a=None,b=None,sr=SR):
    c=['ffmpeg','-v','quiet']+(['-ss',str(a),'-t',str(b-a)] if a is not None else [])+['-i',f,'-ac','1','-ar',str(sr),'-f','f32le','-'];return np.frombuffer(subprocess.run(c,capture_output=True).stdout,np.float32).astype(float)
BD=[63,125,250,500,1000,2000,4000,8000]
def okt(x):
    F=np.abs(np.fft.rfft(x*np.hanning(len(x))))**2/len(x)**2;f=np.fft.rfftfreq(len(x),1/SR);return np.array([10*np.log10(F[(f>=b/2**.5)&(f<b*2**.5)].sum()+1e-12) for b in BD])
def tab(x,nm,kroky=(-12,-8,-5,-3,-1.5,0,1.5,3,5,8,12)):
    n=int(.5*SR);e=np.convolve(x*x,np.ones(n)/n,'same');p=e.argmax()/SR;m=None;print(nm,'vrchol',round(p,1),'délka',round(len(x)/SR,1));print('      ',BD)
    for k in kroky:
        a=int((p+k-.5)*SR);b=a+SR
        if a<0 or b>len(x):continue
        L=okt(x[a:b]);print(f"{k:5}s",[round(v) for v in L],'celk',round(10*np.log10((x[a:b]**2).mean()+1e-12),1))
import os,json,base64,math
from playwright.sync_api import sync_playwright
R=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../..'))+'/'
subprocess.run([R+'node_modules/.bin/esbuild',R+'nova/tools/zvuk/letadla/zkouska.js','--bundle','--format=iife','--outfile=/tmp/zvuk_letadel.js','--log-level=error'],check=True)
def prelet(v,y0,stoup,bok,delka,tm,typ='vzlet',z0=0):
    o=[]
    for i in range(int(delka*10)+1):
        t=i/10;x=(t-tm)*v;y=max(0,y0+stoup*(t-tm));o.append(dict(x=x,y=y,z=0,ry=-math.pi/2,gnd=y<=0,v=v,vr=stoup*196.85,drah=y<=0))
    return o,[0,1.7,bok]
def render(prace,out):
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);pg=b.new_page();pg.set_default_timeout(300000);pg.on('pageerror',lambda e:print('CHYBA',e));pg.on('console',lambda m:print('C',m.text) if m.type=='error' else None);pg.goto('about:blank');pg.add_script_tag(path='/tmp/zvuk_letadel.js')
        for n,q in prace.items():
            r=pg.evaluate('q=>vykresli(q)',q);x=np.frombuffer(base64.b64decode(r['pcm']),np.int16).reshape(-1,2).astype(float)/32768;out[n]=x;print(n,'špička',round(r['sp'],2));subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar','32000','-ac','2','-i','-',f'/tmp/{n}.wav'],input=(np.clip(x,-1,1)*32767).astype('<i2').tobytes())
        b.close()
if __name__=='__main__':
    u=dict(code='b738',typ='B738',mot='cfm');d1,k1=prelet(85,130,11,130,36,15);d2,k2=prelet(68,110,-3.6,60,33,16);o={};render({'vzlet738':dict(dráha=d1,ud=u,kam=k1,delka=36,bez=True),'prist738':dict(dráha=d2,ud=u,kam=k2,delka=33,bez=True)},o)
    for n,x in o.items():tab(x.mean(1),n)
