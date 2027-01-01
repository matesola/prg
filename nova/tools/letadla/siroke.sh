#!/bin/sh
# Širokotrupá letadla od předloh po public/m4. Předlohy (git clone) patří do /tmp/wb: b787 IskenderWang/787-family, b777 franck-vmd/Boeing-777-Flightgear,
# a330 JMaverick16/Airbus_A330, a350 FGMEMBERS/A350XWB, a380 FGMEMBERS/A380-omega, b767b FGMEMBERS/767 (nátěry siroke_pec/p767.py), atr72b FGMEMBERS/ATR72 (patr.py, patr42.py), Q400 FGMEMBERS/Q400 (pq400.py), liv naviat-dev/FG-Liveries. Node s gltf-transform, draco a meshoptimizerem je v /tmp/fg/node.
set -e
T=$(cd "$(dirname "$0")" && pwd); cd "$T"; mkdir -p /tmp/wb/o /tmp/fg/out/l
V=${*:-788 789 78X 332 333 359 35K 388 772 77W 763 76F AT7 AT4 DH4}
python3 siroke.py $V
python3 siroke_pec/p787.py; python3 siroke_pec/pairbus.py; python3 siroke_pec/p777.py; python3 siroke_pec/p767.py; python3 siroke_pec/patr.py; python3 siroke_pec/patr42.py; python3 siroke_pec/pq400.py; python3 siroke_pec/uprav.py; python3 siroke_pec/hotovo.py; python3 siroke_prenos.py
cd /tmp/fg/node; cp "$T/glb.mjs" .
for v in $V; do R=$(python3 -c "
import json;t=sum(c for _,c in json.load(open('/tmp/fg/out/si-$v.head.json')))/3;print(round(min(.9,64000/t),3),round(min(.5,11500/t),3))"); node glb.mjs si-$v ../out/si-$v-0.glb 0 ${R% *} .01; node glb.mjs si-$v ../out/si-$v-1.glb 1 ${R#* } .04; done
cd "$T"; python3 siroke_ven.py
