#!/bin/sh
# CRJ900, Beechcraft 1900D a Dornier 328 od předloh po public/m4 (předlohy viz regio_cfg.py, node s gltf-transform v /tmp/fg/node)
set -e
T=$(cd "$(dirname "$0")" && pwd); cd "$T"; mkdir -p /tmp/wb/o /tmp/fg/out/l; V=${*:-CR9 B19 D38}
python3 siroke_pec/pregio.py --textura; python3 siroke.py $V; python3 siroke_pec/pregio.py
cd /tmp/fg/node; cp "$T/glb.mjs" .
for v in $V; do R=$(python3 -c "
import json;t=sum(c for _,c in json.load(open('/tmp/fg/out/si-$v.head.json')))/3;print(round(min(1,30000/t),3),round(min(.9,9000/t),3))"); node glb.mjs si-$v ../out/si-$v-0.glb 0 ${R% *} .008; node glb.mjs si-$v ../out/si-$v-1.glb 1 ${R#* } .04; done
cd "$T"; python3 regio_ven.py $V; python3 malba.py CR9-SAS B19-PWF D38-PWF
