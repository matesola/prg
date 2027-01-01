import sys;sys.path.insert(0,__file__.rsplit('/',2)[0]);import siroke_natery as N,numpy as np,os
M='b767b/Models/'
L=[('763','cisty','template'),('763','DAL','Liveries/767-300ER/DAL'),('763','AUA','Liveries/767-300ER/AUA'),('763','DHK','Liveries/767-300F/DHL')]
def vypln(f):                                    # černé pozadí předlohy by prosvítalo na hranách: dobarví se nejbližší barvou
    from scipy import ndimage as nd;from PIL import Image
    o='/tmp/wb/o767/'+f.replace('/','_')+'.png';os.makedirs('/tmp/wb/o767',exist_ok=True);a=np.asarray(Image.open('/tmp/wb/'+M+f+'.png').convert('RGB'));l,n=nd.label(a.max(2)<12);v=np.bincount(l.ravel());m=(v[l]>4000)&(l>0);m=nd.binary_dilation(m,iterations=3);i=nd.distance_transform_edt(m,return_distances=False,return_indices=True);Image.fromarray(a[i[0],i[1]]).save(o);return o
def bezoken(o):                                  # malovaná okna se přetáhnou nejbližší barvou pláště, skla jsou z geometrie (okna767) a nákladní verze je nemá
    from scipy import ndimage as nd;s=o.astype(float)
    for y0,y1 in((222,296),(600,674)):
        x0,x1=395,2335;b=s[y0:y1,x0:x1];l=b.mean(2);sed=np.ptp(b,2)<34;ref=nd.median_filter(np.percentile(l,70,axis=0),61);d=nd.binary_opening(sed&(l<ref-16)&(l>60),iterations=2);n,k=nd.label(d);m=np.zeros_like(d)
        for i,q in enumerate(nd.find_objects(n)):
            h,w=q[0].stop-q[0].start,q[1].stop-q[1].start
            if h<40 and 6<w<34:m[q]|=n[q]==i+1
        n,k=nd.label(nd.binary_dilation(m,iterations=3))
        for i,q in enumerate(nd.find_objects(n)):        # barva = medián úzkého okolí, takže se do plochy nerozlezou písmena ani obrysy východů
            q=tuple(slice(max(0,t.start-4),t.stop+4) for t in q);u=n[q]==i+1;r=nd.binary_dilation(u,iterations=3)&(n[q]==0);b[q][u]=np.median(b[q][r],0)
        o[y0:y1,x0:x1]=b
    return o
def bezvychodu(o):                               # nákladní 767: i nouzové východy nad křídlem
    for y0,y1 in((226,294),(602,670)):
        x0,x1=1290,1420;a=o[y0-6:y0].mean(0);b=o[y1:y1+6].mean(0);t=np.linspace(0,1,y1-y0)[:,None,None];o[y0:y1,x0:x1]=(a*(1-t)+b*t)[:,x0:x1]
    return o
if __name__=='__main__':
    os.makedirs('/tmp/wb/o',exist_ok=True)
    for v,a,f in L:
        if len(sys.argv)>1 and a not in sys.argv[1:] and v not in sys.argv[1:]:continue
        o=bezoken(N.pec(v,{'*':vypln(f)}));np.save(f'/tmp/wb/o/{v}-{a}.npy',o.astype(np.uint8));N._t.clear();print(v,a,flush=True)
        if a=='cisty':np.save('/tmp/wb/o/763-naklad.npy',bezvychodu(o.copy()).astype(np.uint8))
