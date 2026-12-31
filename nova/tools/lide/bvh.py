import numpy as np,sys
def cti(f):
    L=open(f).read().split('\n');J=[];st=[];i=0;ch=0
    while 'MOTION' not in L[i]:
        s=L[i].split()
        if s and s[0] in('ROOT','JOINT'):J.append(dict(n=s[1],p=st[-1] if st else -1,o=None,c=0,at=0));cur=len(J)-1
        elif s and s[0]=='End':cur=-9
        elif s and s[0]=='{':st.append(cur)
        elif s and s[0]=='}':st.pop()
        elif s and s[0]=='OFFSET':
            if st[-1]>=0:J[st[-1]]['o']=np.array(s[1:],float)
            else:J[st[-2]]['e']=np.array(s[1:],float)
        elif s and s[0]=='CHANNELS':q=J[st[-1]];q['c']=int(s[1]);q['at']=ch;q['ch']=s[2:];ch+=int(s[1])
        i+=1
    n=int(L[i+1].split()[-1]);dt=float(L[i+2].split()[-1]);M=np.array([l.split() for l in L[i+3:i+3+n]],float);return J,M,dt
def osa(a,t):
    c,s=np.cos(np.radians(t)),np.sin(np.radians(t));R=np.zeros((len(t),3,3));o,z=np.ones(len(t)),np.zeros(len(t))
    m={'X':[[o,z,z],[z,c,-s],[z,s,c]],'Y':[[c,z,s],[z,o,z],[-s,z,c]],'Z':[[c,-s,z],[s,c,z],[z,z,o]]}[a]
    for i in range(3):
        for j in range(3):R[:,i,j]=m[i][j]
    return R
def svet(J,M):
    R,P=[],[]
    for q in J:
        r=np.repeat(np.eye(3)[None],len(M),0);t=np.repeat(q['o'][None],len(M),0)
        for k,c in enumerate(q.get('ch',[])):
            v=M[:,q['at']+k]
            if 'position' in c:
                if q['p']<0:t=t.copy();t[:,'XYZ'.index(c[0])]=v+(0)
            else:r=r@osa(c[0],v)
        if q['p']>=0:r0,p0=R[q['p']],P[q['p']];P.append(p0+np.einsum('nij,nj->ni',r0,t));R.append(r0@r)
        else:R.append(r);P.append(t)
    return np.stack(R,1),np.stack(P,1)
