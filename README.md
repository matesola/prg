# Malá Ruzyně (tinyprg)

Malý živý model Letiště Václava Havla Praha, inspirovaný tinysfo.com.

**Produktová vize: [docs/VIZE.md](docs/VIZE.md).** Real data. Beautiful toys. Believable motion.

- `public/index.html`: celá appka (canvas, bez knihoven)
- `public/geo.json`: geometrie letiště z OpenStreetMap (snímek 29. 11. 2026)
- `api/traffic.js`: proxy na adsb.fi (letadla + vozidla na ploše), CDN cache 2 s
- `api/metar.js`: METAR LKPR z aviationweather.gov, cache 5 min
- `api/route.js`: trasa podle volacího znaku z adsbdb.com, cache 1 den

Lokálně: `node dev.mjs` → http://localhost:3000 (Node 20+).
Nasazení: Vercel, framework „Other“, bez build kroku.

Data: adsb.fi open data jsou jen pro nekomerční použití, s uvedením zdroje.
