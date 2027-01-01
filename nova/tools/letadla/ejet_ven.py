# Hotové E-Jety přenese do public/m4 a popis nátěrů do nova/src/natery_ej.js
import json,os,shutil,glob
from PIL import Image
O='/tmp/fg/out/';R=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../../..');D=R+'/public/m4/'
def svetlo(v):                                   # poziční světlo: náběžná hrana konce křídla, u wingletu těsně před jeho patou
    import numpy as np
    d=np.load(O+f'ej-{v}.npz',allow_pickle=True);Q=d['P'].reshape(-1,3)[np.repeat(np.char.startswith(d['name'].astype(str),'wing'),3)];dx=1.4 if v=='17L' else .6
    w=Q[abs(Q[:,0]-(Q[:,0].max()-dx))<.16];p=w[w[:,2].argmin()];return[round(float(x),3) for x in(p[0],p[1],p[2]-.02)]
for v in('170','175','17L','190','195','290','295'):
    for l in'01':shutil.copy(O+f'ej-{v}-{l}.glb',D)
    J=json.load(open(O+f'ej-{v}.rig.json'));J['stopa']={'1':2.6,'2':3.365}[v[0]] if v in('170','175','17L') or v[0]=='2' else 2.97;J['svetlo']=svetlo(v);json.dump(J,open(D+f'ej-{v}.json','w'),separators=(',',':'))
Image.open(O+'ej-detail.png').convert('RGB').save(D+'ej.webp',quality=86,method=6)
B=json.load(open(O+'l/ej.json'));L={}
for f in sorted(glob.glob(O+'l/ej-*.png')):k=os.path.basename(f)[3:-4];Image.open(f).convert('RGB').save(D+f'l/ej-{k}.webp',quality=86,method=6);L[k]=B[k]
open(R+'/nova/src/natery_ej.js','w').write('// Vyrobil nova/tools/letadla/ejet_ven.py: nátěry E-Jetů podle délky trupu a kde mají na zádi imatrikulaci (vlevo, vpravo, barva)\nexport const NATEJ='+json.dumps(L,separators=(',',':')).replace('"',"'")+'\n')
print(len(L),'nátěrů',sum(os.path.getsize(f) for f in glob.glob(D+'l/ej-*'))//1024,'kB')
