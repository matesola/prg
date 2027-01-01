#!/bin/sh
# celá výroba E-Jetů: předloha YV3399/E-jet-family-YV v /tmp/fg/ejet, nátěr Austrian z legoboyvdlp/A320-family v /tmp/fg/a320, node_modules v /tmp/fg/node
cd "$(dirname "$0")"; T=$PWD; python3 ejet.py && python3 ejet_natery.py || exit 1
for v in 170 175 17L 190 195 290 295; do (cd /tmp/fg/node && cp "$T/glb.mjs" . && node glb.mjs ej-$v ../out/ej-$v-0.glb 0 1 .01 && node glb.mjs ej-$v ../out/ej-$v-1.glb 1 .14 .03); done
python3 ejet_ven.py
