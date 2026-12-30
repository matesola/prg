import sys,re
import numpy as np
def load(path):
    L=open(path,encoding='latin1').read().split('\n');i=0;mats=[];objs=[]
    def rec(M,O,parent):
        nonlocal i
        kind=L[i].split()[1];i+=1;ob=dict(name='',tex=None,verts=None,surfs=[],parent=parent,crease=45.,texrep=(1,1),texoff=(0,0));R=np.eye(3);T=np.zeros(3);kids=0
        while i<len(L):
            s=L[i].split()
            if not s:i+=1;continue
            k=s[0]
            if k=='name':ob['name']=L[i].split(None,1)[1].strip().strip('"');i+=1
            elif k=='data':n=int(s[1]);i+=1;i+=1
            elif k=='texture':ob['tex']=L[i].split(None,1)[1].strip().strip('"');i+=1
            elif k=='texrep':ob['texrep']=(float(s[1]),float(s[2]));i+=1
            elif k=='texoff':ob['texoff']=(float(s[1]),float(s[2]));i+=1
            elif k=='crease':ob['crease']=float(s[1]);i+=1
            elif k=='rot':R=np.array(list(map(float,s[1:10]))).reshape(3,3).T;i+=1
            elif k=='loc':T=np.array(list(map(float,s[1:4])));i+=1
            elif k=='numvert':
                n=int(s[1]);i+=1;V=np.array([list(map(float,L[i+j].split()[:3])) for j in range(n)]).reshape(-1,3);i+=n;ob['verts']=V
            elif k=='numsurf':
                n=int(s[1]);i+=1
                for _ in range(n):
                    fl=int(L[i].split()[1],16);i+=1;m=0
                    if L[i].startswith('mat'):m=int(L[i].split()[1]);i+=1
                    r=int(L[i].split()[1]);i+=1;f=[]
                    for j in range(r):
                        q=L[i+j].split();f.append((int(q[0]),float(q[1]),float(q[2])))
                    i+=r;ob['surfs'].append((fl,m,f))
            elif k=='kids':
                kids=int(s[1]);i+=1;break
            else:i+=1
        M2=M@R;O2=O+M@T
        if ob['verts'] is not None and len(ob['verts']):ob['verts']=ob['verts']@M2.T+O2
        ob['kind']=kind;ob['origin']=O2;objs.append(ob)
        for _ in range(kids):
            while i<len(L) and not L[i].startswith('OBJECT'):i+=1
            rec(M2,O2,ob['name'])
    while i<len(L):
        if L[i].startswith('MATERIAL'):
            m=re.match(r'MATERIAL "?([^"]*)"?\s+rgb (\S+) (\S+) (\S+).*trans (\S+)',L[i]);mats.append((m.group(1),tuple(float(m.group(j)) for j in(2,3,4)),float(m.group(5))) if m else ('?',(.5,.5,.5),0));i+=1
        elif L[i].startswith('OBJECT'):rec(np.eye(3),np.zeros(3),None)
        else:i+=1
    return mats,objs
if __name__=='__main__':
    for p in sys.argv[1:]:
        m,o=load(p);print('==',p,len(m),'mat')
        tot=0
        for b in o:
            if b['surfs']:
                n=sum(max(0,len(s[2])-2) for s in b['surfs']);tot+=n;v=b['verts'];print(f"{b['name'][:34]:34s} {n:6d} {str(b['tex'])[:26]:26s} {v.min(0).round(1).tolist()} {v.max(0).round(1).tolist()}")
        print('celkem',tot)
