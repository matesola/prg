#!/bin/sh
# celá výroba A320 a 737: předlohy naklonovat do /tmp/fg/a320 (legoboyvdlp/A320-family) a /tmp/fg/yv (YV3399/737-800YV), node_modules v /tmp/fg/node
# potom ještě nova/tools/dalka (export.py, dalka.mjs), vzdálené tvary nesou stejné rozvinutí
cd "$(dirname "$0")"; T=$PWD; rm -f /tmp/fg/out/a320-cisty.png /tmp/fg/out/b738-cisty.png
for v in cfm leap iae pw; do python3 vyroba.py a320 $v || exit 1; (cd /tmp/fg/node && cp "$T/glb.mjs" . && node glb.mjs a320-$v ../out/a320-$v-0.glb 0 .87 .004 && node glb.mjs a320-$v ../out/a320-$v-1.glb 1 .08 .1); done
for v in cfm leap; do python3 vyroba.py b738 $v || exit 1; (cd /tmp/fg/node && node glb.mjs b738-$v ../out/b738-$v-0.glb 0 .62 .006 && node glb.mjs b738-$v ../out/b738-$v-1.glb 1 .08 .08); done
python3 pec.py a320 && python3 pec.py b738 && python3 ven.py
