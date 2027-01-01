# Upeče nátěry pro všechny typy a aerolinky: python3 pec.py [a320|b738] -> /tmp/fg/out/l/*.png + popis.json
import sys,os,json
import numpy as np
from PIL import Image,ImageDraw,ImageFont
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import vyroba as V,nater as N
Q=V.OUT+'l/';os.makedirs(Q,exist_ok=True);M3='/home/claude/prg/public/m3/';L=V.FG+'a320/Models/Liveries/';Y=V.FG+'yv/Models/Liveries-800/'
A320={'DLH':L+'PW-NEO/4k/DLH-fuselage.png','SWR':L+'CFM/4k/SWR-fuselage.png','AUA':L+'CFM/4k/AUA-fuselage.png','SAS':L+'CFM-NEO/4k/SAS-fuselage.png','QTR':L+'IAE/4k/QTR-fuselage.png','BAW':L+'CFM-NEO/4k/BAW-fuselage.png'}
STARE={'EZY':(255,102,0),'WZZ':(198,0,126),'VLG':(255,200,0),'AFR':None,'AEE':None,'CSA':None,'EIN':None,'FIN':None,'IBE':None}
B738={'TVS':'TVS','RYR':'RYR','KLM':'KLM','TOM':'TUI-blue','SXS':'SXS','PGT':'PGT','THY':'THY','NAX':'NAX','LOT':'LOT','ENT':'ENT','ELY':'ELY','FDB':'FDB','EXS':'EXS','SAS':'LN-RGH','ROT':'ROT','MSR':'MSR new','AFR':'AFR','AEA':'AEA','TRA':'TRA'}
def tra():
    a=Image.open(Y+'TRA-new-SCX-new.png').convert('RGB');b=Image.open(Y+'PH-GUB.png').convert('RGB').resize(a.size);w,h=a.size;a.paste(b.crop((0,0,w,int(h*.335))),(0,0));f=V.OUT+'TRA.png';a.save(f);return f
def uklid(k,d):                              # zbytky předlohy u předních dveří: rozmazaný znak aliance a bílý flek
    from scipy import ndimage as nd
    for a,b in((262,312),(392,442)) if k in('IBE','VLG') else ():
        q=d[a:b,288:320].astype(int);z=nd.binary_dilation(q[...,2]-q[...,1]>10,iterations=3);d[a:b,288:320][z]=np.median(q[~z],0) if (~z).any() else 240
    if k=='CSA':
        q=d[140:564,156:304];bg=np.median(d[140:564,100:150].reshape(-1,3),0);e=q.astype(int);q[(e.max(2)-e.min(2)<14)&(e.min(2)>bg.max()-4)]=bg
    return d
def uloz(k,img,P):
    m=k[:4];img=N.dvirka(img.copy(),'a320' if m=='a319' else m);img,r=N.imatrikulace(img,k);img=N.easyjet(N.cislo(img)) if k[4:]=='-EZY' else img;Image.fromarray(img).save(Q+k+'.png');P[k]=r;print(k,flush=True)
if __name__=='__main__':
    co=sys.argv[1];P={}
    if co=='a320':
        for k,f in A320.items():uloz('a320-'+k,N.puvodni('a320',f),P)
        for k,t in STARE.items():uloz('a320-'+k,uklid(k,N.stary('a320',M3+'a320-'+k+'.webp',t,k in('WZZ','AEE'),k=='AEE')),P)
        uloz('a320-TAP',N.stary('a319',M3+'a319-TAP.webp',None,True,True),P)
    else:
        for k,f in B738.items():uloz('b738-'+k,N.puvodni('b738',tra() if k=='TRA' else Y+f+'.png'),P)
    if co=='a320':                          # čistý trup: Swiss bez nápisů a s bílým kýlem
        from scipy import ndimage as nd
        a=np.asarray(Image.open(Q+'a320-SWR.png')).copy();q=a.astype(int);z=nd.binary_dilation(q[...,0]-q[...,2]>25,iterations=3);z[704:]=False;z[:,:312]=False;z[:,1200:]=False;i=nd.distance_transform_edt(z,return_distances=False,return_indices=True);b=a.copy();b[z]=np.median(a[i[0],i[1]][z],0);w=N.cisty('a320')[:704].mean(2)<140;w&=(q[:704].max(2)-q[:704].min(2)<60)|True;w[:200]=w[504:]=False;w[232:472]=False;b[:704][w&z[:704]]=[70,72,76];b[704:,:1280]=[242,242,242];N.bezhvezdy(b);Image.fromarray(b).save(Q+'a320-cisty.png')
    else:Image.fromarray(N.cisty(co)).save(Q+co+'-cisty.png')
    json.dump(P,open(Q+co+'.json','w'))
