# Podání kufru do zavazadlového prostoru: pohyb 'kufr' z pohyb.py s druhou polovinou zvednutou do výšky prahu. Skládá ho do souboru lide/pohyby68.py.
# Dnešní public/m4/lide.bin se nemění. Samo nic nezapisuje.
import sys,json,base64,numpy as np
src=open('nova/tools/lide/klid.py').read().split('def telefon(')[0];sys.argv=['x','public/m4/lide.bin'];exec(src)
def pazeA(S,strana,cil,pol): # cíl je v souřadnicích postavy
    X=fk(S);paze(S,strana,np.array(cil,float)-X[ID['Spine2']]+H[ID['Spine2']],pol)
C=[(0,.0,-.15,.98,.30),(.10,1,.52,.80,.34),(.20,1,.50,.92,.34),(.36,.25,.22,1.06,.42),(.52,-.8,-.44,.98,.38),(.62,-1,-.56,.84,.34),(.72,-.7,-.42,1.02,.32),(.86,-.1,-.05,1.02,.32),(1,0,-.15,.98,.30)];es=lambda k:(lambda x:x*x*(3-2*x))(min(1,max(0,k)))
def kufr(nahoru):
    def f(k,S):
        i=max(j for j,c in enumerate(C[:-1]) if c[0]<=k);a,b=C[i],C[i+1];w=(k-a[0])/(b[0]-a[0]);w=w*w*(3-2*w);_,o,x,y,z=[a[j]*(1-w)+b[j]*w for j in range(5)]
        y+=(nahoru-.84)*(es((k-.30)/.32) if k<.62 else 1-es((k-.62)/.24));nese=.12<k<.62;dol=np.clip((.98-y)/.18,0,1);hip[0][1]-=.035*dol*LEN
        for kk,u in(('Hips',.22),('Spine',.38),('Spine1',.55),('Spine2',.72),('Neck',.8),('Head',.9),('LeftShoulder',.72),('RightShoulder',.72)):S[ID[kk]]=rot([0,1,0],u*o*1.05)@rot([1,0,0],(.08+.34*dol)*(0 if kk=='Hips' else 1)*(1 if kk not in('Neck','Head') else .8))@S[ID[kk]]
        s=np.array([np.cos(o*.75),0,-np.sin(o*.75)]);c=np.array([x,y,z*(1-.35*abs(o))+.06]);r=.21 if nese else .27
        for st,zz in(('Left',1),('Right',-1)):pazeA(S,st,c+s*r*zz,[zz*.6,-1,-.5])
    return f
kl,d,n=[],[],0
