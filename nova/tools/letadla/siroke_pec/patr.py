import sys;sys.path.insert(0,__file__.rsplit('/',2)[0]);import siroke_natery as N,numpy as np,os
from PIL import Image,ImageDraw
from scipy import ndimage as nd
M='/tmp/wb/atr72b/Models/Liveries/';O='/tmp/wb/oatr/'
L=[('AT7','cisty','ATR72-500/JAT'),('AT7','ASL','ATR72-500/AirSerbia'),('AT7','DTR','ATR72-500/DTR'),('AT7','FDX','ATR72-500C/FDX')]
# nápisy a znaky starého JAT, které na čistý nátěr nepatří (souřadnice textury 2048 × 1024)
PRYC=[(146,60,350,284),(388,328,474,356),(586,368,648,398),(1444,288,1676,336),(380,798,654,848),(1710,560,1928,796),(1590,840,1674,868),(1434,876,1504,906)]
def zdroj(a,f):                                  # pozadí textury (černé nebo šedé) se vyplní nejbližší barvou, aby neprosvítalo na hranách
    os.makedirs(O,exist_ok=True);i=Image.open(M+f+'.png').convert('RGB')
    if a=='cisty':
        d=ImageDraw.Draw(i)
        for r in PRYC:d.rectangle(r,fill=(255,255,255))
    p=np.asarray(i).astype(int);b=p[0,1023] if a!='cisty' else np.zeros(3,int);l,n=nd.label(abs(p-b).max(2)<10);v=np.bincount(l.ravel());m=(v[l]>3000)&(l>0);m=nd.binary_dilation(m,iterations=2);j=nd.distance_transform_edt(m,return_distances=False,return_indices=True);Image.fromarray(p[j[0],j[1]].astype(np.uint8)).save(O+a+'.png');return O+a+'.png'
if __name__=='__main__':
    os.makedirs('/tmp/wb/o',exist_ok=True)
    for v,a,f in L:
        o=N.pec(v,{'*':zdroj(a,f)})
        if a=='FDX':
            for y in(180,650):o[y:y+66,2378:2610]=o[120,2500]       # americká značka a vlajka
        np.save(f'/tmp/wb/o/{v}-{a}.npy',o.astype(np.uint8));N._t.clear();print(v,a,flush=True)
