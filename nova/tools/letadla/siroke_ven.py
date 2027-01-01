# Hotová širokotrupá letadla přenese do public/m4 a popis nátěrů do nova/src/natery_si.js
import json,os,shutil,glob
from PIL import Image
O='/tmp/fg/out/';R=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../../..');D=R+'/public/m4/'
from siroke_cfg import VAR
det=set()
for v,c in VAR.items():
    if not os.path.exists(O+f'si-{v}-1.glb'):continue
    for l in'01':shutil.copy(O+f'si-{v}-{l}.glb',D)
    shutil.copy(O+f'si-{v}.rig.json',D+f'si-{v}.json')
    if c['detail'] not in det:det.add(c['detail']);Image.open(O+f'si-{v}-detail.png').convert('RGB').save(D+c['detail']+'.webp',quality=84,method=6)
B=json.load(open(O+'l/si.json'));L={}
for f in sorted(glob.glob(O+'l/si-*.png')):
    k=os.path.basename(f)[3:-4]
    if k in B:Image.open(f).convert('RGB').save(D+f'l/si-{k}.webp',quality=82,method=6);L[k]=B[k]
open(R+'/nova/src/natery_si.js','w').write('// Vyrobil nova/tools/letadla/siroke_ven.py: nátěry širokotrupých letadel podle délky a kde mají imatrikulaci (vlevo, vpravo, barva)\nexport const NATSI='+json.dumps(L,separators=(',',':')).replace('"',"'")+'\n')
print(len(L),'nátěrů',sum(os.path.getsize(f) for f in glob.glob(D+'l/si-*'))//1024,'kB, tvary',sum(os.path.getsize(f) for f in glob.glob(D+'si-*'))//1024,'kB')
