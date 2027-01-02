# Pohyby roku 1968: výběr ze společných nahrávek, podávání kufru (../kufr.py) a dva postoje podle snímků Marie Šechtlové z Ruzyně (opřený o zábradlí, ukazující).
# V kořeni repa: python3 nova/tools/ruzyne1968/lide/pohyby68.py POSTAVY.bin VÝSTUP.bin
import sys,json,gzip,struct,numpy as np
VST,VYS=sys.argv[1:3]
src=open('nova/tools/ruzyne1968/kufr.py').read().split('kl,d,n=[],[],0')[0];exec(src)
S0=lambda a:np.sin(a*2*np.pi)
def opreny(k,S): # předloktí na trubce zábradlí ve výšce 1,05 m, lehký předklon, rozhlíží se
    hip[0][2]-=.05*LEN
    for kk,u in(('Spine',.07),('Spine1',.13),('Spine2',.19),('Neck',.15),('Head',.06),('LeftShoulder',.19),('RightShoulder',.19)):S[ID[kk]]=rot([1,0,0],u)@S[ID[kk]]
    for st,z in(('Left',1),('Right',-1)):pazeA(S,st,[z*.17,1.10,.36],[z*.8,-.6,-.5])
    hlava(S,hl(k,(0,-.35),(.18,-.35),(.34,.25),(.58,.25),(.72,.55),(.86,.55)),hl(k,(0,-.16),(.34,-.20),(.58,-.10),(.72,-.16)))
def ukazuje(k,S): # levá v klidu, pravá ukazuje na letadlo, hlava se dívá za ní
    g=hl(k,(0,0),(.14,0),(.24,1),(.62,1),(.74,0));X=H[ID['RightArm']];visi=lambda a:None
    r=[X[0]-.06*(1-g)+.10*g,X[1]-.50*(1-g)+.14*g+.01*S0(k*5)*g,.05*(1-g)+.50*g];pazeA(S,'Right',r,[-.5,-.8,-.4]);Y=H[ID['LeftArm']];pazeA(S,'Left',[Y[0]+.07,Y[1]-.50,.05],[.5,0,-1])
    hlava(S,.05+.22*g,-.06-.18*g)
CHCI=['chuze','chuze2','stoj','ceka','ceka2','rozhled','foti','pult','sedi','telefon','ohne','kufr'];vse={k['n']:k for k in J['klipy']};kl,d,n=[],[],0
for c in CHCI:
    k=vse[c];a=D[k['od']:k['od']+k['n_']+1];kl.append({**k,'od':n});d.append(a);n+=len(a)
for jm,T,f,fps in[*[(f'kufr{v}',5,kufr(v/100),12) for v in(150,170,190)],('opreny',13,opreny,6),('ukazuje',9,ukazuje,8)]:
    a=stavba(T,f,fps);kl.append(dict(n=jm,od=n,n_=len(a)-1,v=0,s=1,r=fps/J['fps']));d.append(a);n+=len(a)
P_=np.concatenate(d).astype(np.int16);b=gzip.open(VST).read();h=struct.unpack('<I',b[:4])[0];N=json.loads(b[4:4+h]);B2=b[4+h:];B2+=b'\0'*(-len(B2)%4)
assert N['kost']==J['kost'];N.update(klipy=kl,fps=J['fps'],rodic=J['rodic'],delka=J['delka'],pohyb=[len(B2),int(P_.size)])
q=json.dumps(N,separators=(',',':')).encode();q+=b' '*(-(4+len(q))%4);open(VYS,'wb').write(gzip.compress(struct.pack('<I',len(q))+q+B2+P_.tobytes(),9,mtime=0));print([(k['n'],k['n_']) for k in kl],n)
