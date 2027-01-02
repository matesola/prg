# Čisté archy CRJ900, Beechcraftu 1900D a Dornieru 328. Beechcraft nemá čistou texturu: pro každý bod se vezme druhý nejsvětlejší z devíti nátěrů předlohy.
import sys;sys.path.insert(0,__file__.rsplit('/',2)[0]);import numpy as np,os
from PIL import Image
L='/tmp/wb/b1900d/Models/Liveries/';C='/tmp/wb/o68/b1900-cista.png'
def beech():
    os.makedirs('/tmp/wb/o68',exist_ok=True);A=np.stack([np.asarray(Image.open(L+f+'.png').convert('RGB').resize((4096,4096))) for f in('N1900R','ANZ','GLR','C-GORC','IBB','N138YV','ICRC','NTA','ROI')]);i=np.argsort(A.astype(int).sum(3),0)[-2];Image.fromarray(np.take_along_axis(A,i[None,...,None],0)[0]).save(C)
if __name__=='__main__':
    if not os.path.exists(C):beech()                    # potřebuje ho už siroke.py na detaily
    if '--textura' in sys.argv:sys.exit()
    import siroke_natery as N
    os.makedirs('/tmp/wb/o',exist_ok=True)
    for v,f in(('CR9',{'CRJ900-Blank.png':'crj/Models/CRJ900-Blank.png','CRJ700-Blank.png':'crj/Models/CRJ700-Blank.png'}),('B19',{'*':C}),('D38',{'*':'do328b/Models/PaintkitNew.png'})):
        np.save(f'/tmp/wb/o/{v}-cisty.npy',np.clip(N.pec(v,f),0,255).astype(np.uint8));print(v,flush=True)
