# Hotové letadlo 1968 do public/m68 a výrobní listy do nova/src/ruzyne1968/data/letadla68.json. Použití: python3 ven.py r68-tu104:tu104-CSA [...]
import json,os,shutil,subprocess,sys
MALA=('r68-l60','r68-l200')   # malá letadla stojí v řadě, stačí jim méně trojúhelníků
O='/tmp/fg/out/';T=os.path.dirname(os.path.abspath(__file__));R=os.path.abspath(T+'/../../..');D=R+'/public/m68/';NODE='/tmp/fg/node';os.makedirs(D+'l',exist_ok=True);LF=R+'/nova/src/ruzyne1968/data/letadla68.json'
L=json.load(open(LF)) if os.path.exists(LF) else {}
shutil.copy(R+'/nova/tools/letadla/glb.mjs',NODE)
for a in sys.argv[1:]:
    id,*nat=a.split(':');nat=nat[0].split(',') if nat else []
    if '-jen-nater' not in sys.argv and os.path.exists(O+id+'.head.json'):
        n=sum(c for _,c in json.load(open(O+id+'.head.json')))/3
        for l,c,e in((0,24000,.008),(1,5200,.035)) if id in MALA else ((0,70000,.008),(1,13000,.035)):print(subprocess.run(['node','glb.mjs',id,O+f'{id}-{l}.glb',str(l),str(round(min(1 if l==0 else .5,c/n),3)),str(e)],cwd=NODE,capture_output=True,text=True,check=True).stdout.replace('\n',' | '));shutil.copy(O+f'{id}-{l}.glb',D)
        J=json.load(open(O+id+'.rig.json'));shutil.copy(O+id+'.rig.json',D+id+'.json')
        for s in('','-kov'):shutil.copy(O+f'{id}-det{s}.webp',D)
        g=-J['kola']['m'];LL=J['L'];z=lambda q:round(q+LL/2,2);kont=dict(typ=J['typ'],L=LL,S=J['SP'],dvere=[dict(k=d['k'],a=d['x'],b=d['s'],prah=d['prah'],schody=d.get('schody','vysoke' if d['prah']>3.3 else 'nizke')) for d in J['dvere']],naklad=dict(a=J['naklad']['x'],b=J['naklad']['s'],prah=J['naklad']['prah']),kola=[[0,z(J['pridove']),round(J['kola']['rn']+.15,2)]]+[[s*J['stopa'],z(J['zadni']),round(J['kola']['rm']+J.get('vahadlo',.6),2)] for s in(-1,1)],motor=[[s*m['x'],m['vstup'],round(m['r']+.5,2)] for m in J['motor'] for s in(-1,1)])
        L[id]=dict(typ=J['typ'],delka=LL,rozpeti=J['SP'],vyska=J['HH'],zmereno=J.get('zmereno'),podvozek=dict(prid=z(J['pridove']),hlavni=z(J['zadni']),rozvor=round(J['zadni']-J['pridove'],2),rozchod=round(2*J['stopa'],2)),dvere=[dict(k=d['k'],s=d['s'],prah=d['prah'],sirka=d['w'],vyska=d['h']) for d in J['dvere']],motory=[dict(x=m['x'],od=m['s0'],do=m['s1']) for m in J['motor']],pramen=J.get('pramen',''),odhad=J.get('odhad',[]),kontakt=kont)
    for q in nat:
        for s in('','-kov'):shutil.copy(O+f'l68-{q}{s}.webp',D+f'l/{q}{s}.webp')
json.dump(L,open(LF,'w'),ensure_ascii=False,indent=1);print({f:os.path.getsize(D+f)//1024 for f in os.listdir(D) if os.path.isfile(D+f)},{f:os.path.getsize(D+'l/'+f)//1024 for f in os.listdir(D+'l')})
