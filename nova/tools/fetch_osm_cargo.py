# Plochy, cesty, ploty, lampy a stromy v nákladní zóně z OpenStreetMap (ODbL) v osách prstu C → ref/osm_cargo.json
import subprocess,json,xml.etree.ElementTree as E
from geo import *
from frame import *
o='ref/osm_cargo.xml';X=['14.2655,50.1095,14.2740,50.1140','14.2740,50.1095,14.2830,50.1140','14.2655,50.1140,14.2740,50.1185','14.2740,50.1140,14.2830,50.1185'];N={};W={};B={}
for i,b in enumerate(X):
    f=f'ref/osm_cargo{i}.xml';r=subprocess.run(['curl','-s','-m','90','-o',f,'-w','%{http_code} %{size_download}',f'https://api.openstreetmap.org/api/0.6/map?bbox={b}'],capture_output=True,text=True);print(b,r.stdout);R=E.parse(f).getroot();T=lambda e:{t.get('k'):t.get('v') for t in e.findall('tag')}
    for n in R.iter('node'):
        u,w=uw((float(n.get('lon'))-14.26)*KX,-(float(n.get('lat'))-50.1008)*KY);N[n.get('id')]=(round(u,2),round(w,2));t=T(n)
        if t:B[n.get('id')]=(t,N[n.get('id')])
    for w in R.iter('way'):W[w.get('id')]=(T(w),[q.get('ref') for q in w.findall('nd')])
    for q in R.iter('relation'):
        t=T(q)
        if t.get('type')=='multipolygon':
            for m in q.findall('member'):
                if m.get('type')=='way' and m.get('role')!='inner' and m.get('ref') in W and not W[m.get('ref')][0]:W[m.get('ref')]=(t,W[m.get('ref')][1])
                if m.get('type')=='way' and m.get('role')=='inner' and m.get('ref') in W and not W[m.get('ref')][0]:W[m.get('ref')]=({'dira':'1'},W[m.get('ref')][1])
out={'cesty':[[t,[N[r] for r in p if r in N]] for t,p in W.values() if t],'body':[[t,p] for t,p in B.values()]}
json.dump(out,open('ref/osm_cargo.json','w'));print(len(out['cesty']),len(out['body']))
