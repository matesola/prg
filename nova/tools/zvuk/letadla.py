# Zvuky letadel podle druhu motoru: python3 letadla.py <složka s originály>. Zdroje a licence: public/ac/LICENSE.md. Základní sada (svist, tah, prelet1, prelet2, start1) je ve strih.py.
import sys,os,json,subprocess,numpy as np
from strih import cti,smycka,srovnej,obalka,uloz,kraje,SR,OUT,OKRAJ
# vrtulové letadlo mine mikrofon: z posunu tónu listů vychází 114,1 Hz, 78,5 m/s a 331 m; posun se odečte a z průletu je ustálený zvuk vrtulí
def bez_posunu(x,f0,v,t0,d):
    t=np.arange(len(x))/SR;k=1/(1+v*v*(t-t0)/(340*np.sqrt(d*d+(v*(t-t0))**2)));faze=np.cumsum(k)/SR;n=int(faze[-1]*SR);return np.interp(np.arange(n)/SR,faze,x)   # poměr přijaté a vysílané frekvence
D={};S=lambda n,x,X,kb=64,db=-20:D.__setitem__(n,uloz(n,smycka(x,X),kb,db,True));J=lambda n,x,kb=72,db=-15:D.__setitem__(n,uloz(n,x,kb,db,False))
M='55938_68200.mp3'                              # Spotter Park u dráhy 30L, Minneapolis, 7. 2. 2023
S('piskot',srovnej(cti(M,4168.5,4195.5,'highpass=f=170'),1.5),3)
x=bez_posunu(cti(M,380,400,'highpass=f=55'),114.14,78.52,11.14,331);S('vrtule',srovnej(x[int(6*SR):int(15*SR)],1),1.6)
J('start2',kraje(cti(M,1030,1066,'highpass=f=30'),3,6));J('start3',kraje(cti(M,3646,3688,'highpass=f=30'),3,7));J('preletV',kraje(cti(M,375,405,'highpass=f=45'),3,5))
# Taoyuan: cikády nad 4,8 kHz zůstanou jen tam, kde je letadlo přehluší
a,b=cti('37365_42790.mp3',78,118,'highpass=f=30'),cti('37365_42790.mp3',78,118,'highpass=f=30,lowpass=f=4300,lowpass=f=4300');w=np.interp(np.arange(len(a))/SR,[0,7.5,9.5,21,26,40],[0,0,1,1,0,0]);J('startT',kraje(a*w+b*(1-w),3,8))
J('startC',kraje(cti('4239_5604.mp3',0,28.4,'highpass=f=28'),.6,4))
J('preletT',kraje(cti('37614_43061.mp3',36,69,'highpass=f=45'),5,6))
for n in('start2','start3','startT','startC','preletT','preletV'):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','quiet','-i',OUT+n+'.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32);D[n]=[D[n],round(float(obalka(x.astype(float),1).argmax()/SR),2)]
print(json.dumps(D));print('celkem',sum(os.path.getsize(OUT+f) for f in os.listdir(OUT))//1000,'kB')
