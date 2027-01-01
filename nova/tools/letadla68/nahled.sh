#!/bin/sh
# zkušební plac na http://localhost:3168
set -e; T=$(cd "$(dirname "$0")" && pwd); R=$T/../../..; mkdir -p /tmp/n68; cd /tmp/n68; ln -sfn "$R/public/m68" m68; ln -sfn "$R/public/vendor" vendor; cp "$T/nahled.html" index.html
cd "$R"; npx esbuild nova/tools/letadla68/nahled.js --bundle --format=esm --target=es2022 --outfile=/tmp/n68/nahled.js --log-level=warning
