# Hotové modely a nátěry přenese do public/m4 a popis nátěrů do nova/src/natery.js
import json,os,shutil,glob
from PIL import Image
O='/tmp/fg/out/';R=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../../..');D=R+'/public/m4/';os.makedirs(D+'l',exist_ok=True)
for n in('a320-cfm','a320-leap','a320-iae','a320-pw','b738-cfm','b738-leap'):
    for l in'01':shutil.copy(O+n+'-'+l+'.glb',D+n+'-'+l+'.glb')
    shutil.copy(O+n+'.rig.json',D+n+'.json');a=Image.open(O+n+'-detail.png').convert('RGB');a=a.resize((1536,1536),Image.LANCZOS) if n[0]=='a' else a
    if n!='b738-leap':a.save(D+n[:4]+n[4:]+'.webp',quality=84,method=6)
B={**json.load(open(O+'l/a320.json')),**json.load(open(O+'l/b738.json'))};L={}
for f in sorted(glob.glob(O+'l/a320-*.png')+glob.glob(O+'l/b738-*.png')):
    k=os.path.basename(f)[:-4];Image.open(f).convert('RGB').save(D+'l/'+k+'.webp',quality=83,method=6)
    if 'cisty' not in k:b=B.get(k);L[k]=[*b['r'],'#%02x%02x%02x'%tuple(b['c'])] if b else 0
open(R+'/nova/src/natery.js','w').write('// Vyrobil nova/tools/letadla/ven.py: které nátěry jsou namalované a kde má linka na zádi imatrikulaci (vlevo, vpravo, barva)\nexport const NATERY='+json.dumps(L,separators=(',',':')).replace('"','\'')+'\n')
