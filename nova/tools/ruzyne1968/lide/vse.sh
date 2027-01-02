# Celá výroba lidí 1968 jedním příkazem. Příprava /tmp/lide je v docs/1968-zivot.md.
set -e
cd /tmp/lide; node postavy.mjs >/dev/null; python3 -I arch68.py; node lod68.mjs; python3 -I uprava68.py out/lide0.bin out/lide68.bin out/arch.webp out/bunky.json >/dev/null
cd /home/claude/prg; python3 nova/tools/ruzyne1968/lide/pohyby68.py /tmp/lide/out/lide68.bin public/nova/r68/lide.bin; cp /tmp/lide/out/arch.webp public/nova/r68/lide.webp; ls -la public/nova/r68/lide.*
