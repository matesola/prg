#!/bin/sh
# celá výroba A220: předloha v /tmp/fg/GodBoyBr_CSeries, node_modules v /tmp/fg/node
cd "$(dirname "$0")"; T=$PWD; for v in 100 300; do python3 a220.py $v || exit 1; (cd /tmp/fg/node && cp "$T/glb.mjs" . && node glb.mjs bcs-$v ../out/bcs-$v-0.glb 0 1 .01 && node glb.mjs bcs-$v ../out/bcs-$v-1.glb 1 .30 .03); done
python3 - <<'P'
import shutil
from PIL import Image
O='/tmp/fg/out/';D='../../../public/m4/'
for v in('100','300'):
    for l in'01':shutil.copy(O+f'bcs-{v}-{l}.glb',D+f'bcs-{v}-{l}.glb')
    shutil.copy(O+f'bcs-{v}.rig.json',D+f'bcs-{v}.json')
    for k in('cisty','SWR','BTI'):
        if v=='300' or k!='BTI':Image.open(O+f'l/bcs-{v}-{k}.png').convert('RGB').save(D+f'l/bcs-{v}-{k}.webp',quality=84,method=6)
Image.open(O+'bcs-300-detail.png').convert('RGB').save(D+'bcs.webp',quality=82,method=6)
P
