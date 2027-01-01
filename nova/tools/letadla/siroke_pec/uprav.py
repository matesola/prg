# po pečení: čistý A350, gondoly A330, smazat nepoužívané
import numpy as np,os,glob
HT=896;L=lambda k:np.load(f'/tmp/wb/o/{k}.npy')
f=L('359-FIN')
for v in('359','35K'):
    A=np.stack([L(v+'-'+k)[:HT] for k in('AFR','FIN','THY','CAL','DAL')]);i=A.astype(int).sum(3).argmax(0);o=f.copy();o[:HT]=np.take_along_axis(A,i[None,...,None],0)[0];o[HT:HT+640,:1920]=246;o[HT+640:]=240;np.save(f'/tmp/wb/o/{v}-cisty.npy',o)
for k,b in {'333-KAL':(205,207,210),'333-DAL':(0,48,98),'333-AAR':(238,238,238),'333-QTR':(205,207,208),'333-CAL':(214,214,216),'332-KAL':(205,207,210),'332-DAL':(0,48,98),'332-QTR':(205,207,208),'333-CCA':(214,214,216)}.items():
    if not (k[:3]=="35K" or os.environ.get("JEN359")):
     a=L(k);a[HT:HT+640,1920:]=np.clip(L(k[:3]+'-cisty')[HT:HT+640,1920:].astype(float)*np.array(b)/255,0,255);np.save(f'/tmp/wb/o/{k}.npy',a)
for k in('333-SAS','333-ETD','333-ACA','333-DLH','333-SWR','332-TSC','388-ETD','388-SIA',*('35K-'+x for x in('AFR','FIN','THY','CAL','DAL'))):
    if os.path.exists(f'/tmp/wb/o/{k}.npy'):os.remove(f'/tmp/wb/o/{k}.npy')
