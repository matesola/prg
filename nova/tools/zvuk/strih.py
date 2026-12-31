# Sestříhá zvuky Malé Ruzyně ze skutečných nahrávek: python3 strih.py <složka s originály>. Zdroje a licence: public/ac/LICENSE.md
# Smyčka se plynule prolne sama do sebe a na oba konce se přidá čtvrt vteřiny navíc, protože MP3 na krajích přidává ticho; přehrává se jen vnitřek.
import sys,os,subprocess,json,numpy as np
SR=32000;Z=sys.argv[1]+'/';OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../public/zvuk/');OKRAJ=.25
def cti(f,a,b,flt='anull'):
    q=subprocess.run(['ffmpeg','-v','error','-ss',str(a),'-t',str(b-a),'-i',Z+f,'-af',flt,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True);x=np.frombuffer(q.stdout,np.float32).astype(float)
    assert len(x)>SR*.5,(f,q.stderr[-300:]);return x
def obalka(x,T):n=int(T*SR);k=np.hanning(n);k/=k.sum();return np.sqrt(np.convolve(np.pad(x*x,n//2,'reflect'),k,'same')[n//2:n//2+len(x)]+1e-12)
def srovnej(x,T=1.5):e=obalka(x,T);return x*np.median(e)/e
def smycka(x,X):
    n=int(X*SR);t=np.linspace(0,1,n);y=x[:-n].copy();y[:n]=x[:n]*np.sin(t*np.pi/2)+x[-n:]*np.cos(t*np.pi/2);return y
def uloz(n,x,kb,db,sm):
    x=x-x.mean();r=np.sqrt((x*x).mean());g=10**(db/20)/r;p=np.abs(x).max()*g;g*=min(1,.84/p);x=x*g
    if sm:k=int(OKRAJ*SR);x=np.r_[x[-k:],x,x[:k]]
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a',f'{kb}k','-map_metadata','-1',OUT+n+'.mp3'],input=x.astype('<f4').tobytes(),check=True);print(n,'%.2f s'%(len(x)/SR),os.path.getsize(OUT+n+'.mp3')//1000,'kB','rms %.1f'%(20*np.log10(np.sqrt((x*x).mean()))),'špička %.2f'%np.abs(x).max());return round((len(x)/SR-(2*OKRAJ if sm else 0)),4)
def kraje(x,a,b):x=x.copy();n=int(a*SR);x[:n]*=np.sin(np.linspace(0,np.pi/2,n))**2;n=int(b*SR);x[-n:]*=np.cos(np.linspace(0,np.pi/2,n))**2;return x
if __name__=='__main__':
    D={};S=lambda n,x,X,kb=64,db=-20:D.__setitem__(n,uloz(n,smycka(x,X),kb,db,True));J=lambda n,x,kb=64,db=-17:D.__setitem__(n,uloz(n,x,kb,db,False))
    S('plocha',srovnej(cti('porto.mp3',30,51,'highpass=f=45'),3),2.5)
    S('svist',srovnej(cti('poznan.mp3',70,83,'highpass=f=60')),2)
    S('tah',srovnej(cti('mnichov1.flac',46.5,60,'highpass=f=30'),1.2),3.2)
    S('motor',srovnej(cti('bus.mp3',3,18.5,'highpass=f=35')),2)
    S('pas',srovnej(cti('pas.flac',68,83,'highpass=f=90'),2),2.5)
    S('skrivan',cti('skrivani.mp3',27,71,'highpass=f=1700,highpass=f=1700'),3,56,-24)
    # couvání: jen tón výstražníku a jeho druhá harmonická, délka smyčky je celý počet pípnutí
    p=cti('traktor.mp3',57.0,66.0,'bandpass=f=1300:width_type=h:w=260,bandpass=f=1300:width_type=h:w=260')+.8*cti('traktor.mp3',57.0,66.0,'bandpass=f=2600:width_type=h:w=240,bandpass=f=2600:width_type=h:w=240');e=obalka(p,.05);on=e>e.max()*.42;h=np.flatnonzero(np.diff(on.astype(int))==1)/SR;h=[q for i,q in enumerate(h) if i==0 or q-h[i-1]>.6];per=np.diff(h);print('pípnutí',np.round(h,2),'perioda',np.round(per,3));P=float(np.median(per));i=1;a=int((h[i]-.08)*SR);n=int(P*SR);x=np.concatenate([p[int((q-.08)*SR):int((q-.08)*SR)+n] for q in h[i:i+3]]);m=np.concatenate([np.clip((obalka(p,.05)[int((q-.08)*SR):int((q-.08)*SR)+n]/e.max()-.16)*4,0,1) for q in h[i:i+3]]);D['pipa']=uloz('pipa',x*m,48,-21,True)
    J('prelet1',kraje(cti('msp.mp3',82,110,'highpass=f=30'),2.5,4),72,-15);J('prelet2',kraje(cti('msp.mp3',671,697,'highpass=f=30'),2.5,4),72,-15);J('start1',kraje(cti('mnichov1.flac',30,68,'highpass=f=30'),4,5),72,-15)
    J('hlaseni1',kraje(cti('hlaseni.flac',9.6,45.2,'highpass=f=140,lowpass=f=7000'),.05,.6),56,-19);J('hlaseni2',kraje(cti('hlaseni.flac',70.4,103.2,'highpass=f=140,lowpass=f=7000'),.05,.6),56,-19)
    for n in('prelet1','prelet2','start1'):
        x=np.frombuffer(subprocess.run(['ffmpeg','-v','quiet','-i',OUT+n+'.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32);D[n]=[D[n],round(float(obalka(x.astype(float),1).argmax()/SR),2)]
    print(json.dumps(D));print('celkem',sum(os.path.getsize(OUT+f) for f in os.listdir(OUT))//1000,'kB')
