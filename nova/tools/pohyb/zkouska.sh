# sh nova/tools/pohyb/zkouska.sh zaznam.jsonl [snímků za vteřinu] [tlak QNH z METARu]
cd "$(dirname "$0")/../../.."
node_modules/.bin/esbuild nova/tools/pohyb/prehraj.js --bundle --platform=node --format=esm --outfile=/tmp/pohyb.mjs --external:fs --log-level=error || exit 1
node --import ./nova/tools/pohyb/pred.mjs /tmp/pohyb.mjs "$1" "${2:-20}" "${3:-1013}" && python3 nova/tools/pohyb/hodnoceni.py
