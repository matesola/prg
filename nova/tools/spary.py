# Skutečné spáry betonových desek na provozní ploše: rastr 5 × 5 m, pootočený o 0,3° proti osám prstu C, s posuny mezi bloky.
# Fáze rastru se měří ze snímku po polích 10 m (medián složeného profilu), kde spára vidět není, převezme se od nejbližšího změřeného pole.
# Výstup public/nova/t/spary.png: 2,5 m na bod, R a G = fáze v u a w (0 až 5 m), B = kolik spáry kreslit. Podklad: Ortofoto ČR © ČÚZK, CC BY 4.0
import numpy as np,cv2
from scipy import ndimage as nd
A=np.load('ref/op.npy',mmap_mode='r');U0,W0=-520,-700;T=10;Q=20;nu,nw=108,103;SK=.0052;P=5.
def slozit(p,x):b=np.floor((x%P)*8).astype(int)%40;return np.array([p[b==k].mean() for k in range(40)])
F=np.full((nw,nu,2),np.nan);C=np.zeros((nw,nu,2));B=np.zeros((nw,nu))
for j in range(nw):
    for i in range(nu):
        u,w=U0+i*T-(Q-T)/2,W0+j*T-(Q-T)/2;a,b=int((w-W0)*8),int((u-U0)*8);a0,b0=max(a,0),max(b,0);q=np.array(A[a0:a+Q*8,b0:b+Q*8]).astype(np.float32);g=q.sum(2)/3;s=q.max(2)-q.min(2);ok=(g>128)&(s<44);
        c=ok[int((W0+j*T-W0)*8)-a0:,:][:80,int((U0+i*T-U0)*8)-b0:][:,:80];B[j,i]=c.mean()
        if ok.mean()<.35:continue
        uu,ww=np.meshgrid(U0+(b0+np.arange(q.shape[1])+.5)/8,W0+(a0+np.arange(q.shape[0])+.5)/8);X=(uu-SK*ww,ww+SK*uu)
        for k,(v,h) in enumerate(((13,1),(1,13))):
            d=np.clip(g-cv2.blur(g,(v,h)),-12,12);d[~ok]=0;x=np.floor((X[k]%P)*8).astype(int)%40;n=np.bincount(x.ravel(),ok.ravel(),40);pr=np.bincount(x.ravel(),d.ravel(),40)/np.maximum(n,1);r=int(pr.argmin());F[j,i,k]=(r+.5)/8;C[j,i,k]=(np.median(pr)-pr[r])/(pr.std()+.12)
# shoda se sousedy: vektorový průměr fází v okolí 3 × 3, osamocené hodnoty vypadnou
def uklid(k):
    z=np.where((C[...,k]>2.1)&(B>.35),1.,0.);f=np.nan_to_num(F[...,k])/P*2*np.pi;e=z*np.exp(1j*f);best=np.zeros_like(z,bool)
    n=nd.convolve(z,np.ones((3,3)),mode='constant')
    for j,i in zip(*np.nonzero(z)):
        o=[(y,x) for y in range(max(0,j-1),min(nw,j+2)) for x in range(max(0,i-1),min(nu,i+2)) if (y,x)!=(j,i) and z[y,x] and abs(np.angle(np.exp(1j*(f[y,x]-f[j,i]))))<.36];best[j,i]=len(o)>=2
    # rozhoduje většina v okolí 7 × 7 polí, pak se fáze vyhladí, ať spára mezi poli neskáče
    g=f.copy()
    for j,i in zip(*np.nonzero(best)):
        y,x=np.mgrid[max(0,j-3):min(nw,j+4),max(0,i-3):min(nu,i+4)];m=best[y,x];v=np.exp(1j*f[y[m],x[m]]);sh=(np.abs(np.angle(v[:,None]/v[None]))<.42).sum(1);t=v[np.abs(np.angle(v/v[sh.argmax()]))<.42];own=(np.abs(np.angle(v/np.exp(1j*f[j,i])))<.42).sum()
        if own<sh.max()*.75:g[j,i]=np.angle(t.mean())
    for _ in range(3):
        h=g.copy()
        for j,i in zip(*np.nonzero(best)):
            y,x=np.mgrid[max(0,j-2):min(nw,j+3),max(0,i-2):min(nu,i+3)];m=best[y,x];v=np.exp(1j*g[y[m],x[m]]);t=v[np.abs(np.angle(v/np.exp(1j*g[j,i])))<.36];h[j,i]=np.angle(t.mean())
        g=h
    d,(y,x)=nd.distance_transform_edt(~best,return_indices=True);return (g[y,x]/2/np.pi*P)%P,d,best
fu,du,bu=uklid(0);fw,dw,bw=uklid(1);print('změřená pole',int(bu.sum()),int(bw.sum()),'z',int((B>.35).sum()))
sil=np.clip(1.6-np.maximum(du,dw)/2.5,0,1)
K=lambda a:np.repeat(np.repeat(a,4,0),4,1);S=K(sil);u,w=np.meshgrid(U0+(np.arange(nu*4)+.5)*2.5,W0+(np.arange(nw*4)+.5)*2.5);S[(u>250)&(w<20)]=0;S[w>200]*=u[w>200]<0   # u příjezdu, na střechách a v polích beton není
# co je v near.webp a v dalších podkladech nakreslené i se spárami (ground.py), to se podruhé nekreslí
for a,b,c,d in((-7,200.5,-104,-23.6),(-21,-7,-60,-23.6),(-16,192,33.8,101),(-15.5,214,-24,34)):S[(u>a-1.2)&(u<b+1.2)&(w>c-1.2)&(w<d+1.2)]=0
o=np.dstack([S*255,K(fw)/P*255,K(fu)/P*255]).round().clip(0,255).astype(np.uint8);cv2.imwrite('../../public/nova/t/spary.png',o,[cv2.IMWRITE_PNG_COMPRESSION,9])
v=cv2.applyColorMap((K(fu)/P*255).astype(np.uint8),cv2.COLORMAP_HSV);v=(v*(S[...,None]*.9+.1)).astype(np.uint8);v2=cv2.applyColorMap((K(fw)/P*255).astype(np.uint8),cv2.COLORMAP_HSV);v2=(v2*(S[...,None]*.9+.1)).astype(np.uint8);cv2.imwrite('/tmp/k/spary_k.png',cv2.resize(np.hstack([v,v2]),None,fx=1.8,fy=1.8,interpolation=cv2.INTER_NEAREST))
