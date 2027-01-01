# Hotové E-Jety přenese do public/m4 a popis nátěrů do nova/src/natery_ej.js
import json,os,shutil,glob
from PIL import Image
O='/tmp/fg/out/';R=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../../..');D=R+'/public/m4/'
for v in('170','175','17L','190','195','290','295'):
    for l in'01':shutil.copy(O+f'ej-{v}-{l}.glb',D)
    J=json.load(open(O+f'ej-{v}.rig.json'));J['stopa']={'1':2.6,'2':3.365}[v[0]] if v in('170','175','17L') or v[0]=='2' else 2.97;json.dump(J,open(D+f'ej-{v}.json','w'),separators=(',',':'))
Image.open(O+'ej-detail.png').convert('RGB').save(D+'ej.webp',quality=86,method=6)
B=json.load(open(O+'l/ej.json'));L={}
for f in sorted(glob.glob(O+'l/ej-*.png')):k=os.path.basename(f)[3:-4];Image.open(f).convert('RGB').save(D+f'l/ej-{k}.webp',quality=86,method=6);L[k]=B[k]
open(R+'/nova/src/natery_ej.js','w').write('// Vyrobil nova/tools/letadla/ejet_ven.py: nátěry E-Jetů podle délky trupu a kde mají na zádi imatrikulaci (vlevo, vpravo, barva)\nexport const NATEJ='+json.dumps(L,separators=(',',':')).replace('"',"'")+'\n')
print(len(L),'nátěrů',sum(os.path.getsize(f) for f in glob.glob(D+'l/ej-*'))//1024,'kB')
