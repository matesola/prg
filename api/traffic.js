// Živý provoz kolem LKPR z adsb.fi (bez CORS, proto přes proxy). CDN cache 2 s drží limit 1 req/s.
// Když adsb.fi odmítne (429) nebo neodpoví, vezme se adsb.lol (ODbL 1.0). Odmítnutý zdroj dostane čtvrt minuty klid, ať se limit nenatahuje.
const ZDROJE = [
  { n: 'adsb.fi', u: 'https://opendata.adsb.fi/api/v2/lat/50.1008/lon/14.26/dist/40' },
  { n: 'adsb.lol', u: 'https://api.adsb.lol/v2/lat/50.1008/lon/14.26/dist/40' }
];
const klid = {};
async function vezmi(z) {
  const r = await fetch(z.u, { headers: { 'user-agent': 'tinyprg/1.0 (+https://matesola.com)' }, signal: AbortSignal.timeout(4000) });
  if (!r.ok) throw new Error(z.n + ' ' + r.status);
  const d = await r.json(), ac = d.aircraft || d.ac;
  if (!Array.isArray(ac) || !d.now) throw new Error(z.n + ' bez dat');
  // adsb.lol udává čas v milisekundách
  return { now: d.now > 1e11 ? d.now / 1000 : d.now, ac };
}
export default async function handler(req, res) {
  const chyby = [], t = Date.now();
  for (const z of [...ZDROJE].sort((a, b) => ((klid[a.n] || 0) > t) - ((klid[b.n] || 0) > t))) {
    try {
      const d = await vezmi(z);
      const ac = d.ac
        .filter(a => a.lat != null && a.lon != null)
        .map(a => ({
          h: a.hex, f: (a.flight || '').trim(), t: a.t || '', d: a.desc || '', r: a.r || '', c: a.category || '',
          alt: a.alt_baro === 'ground' ? 'g' : a.alt_baro ?? null, gs: a.gs ?? null,
          tr: a.track ?? a.true_heading ?? null, vr: a.baro_rate ?? a.geom_rate ?? 0,
          lat: a.lat, lon: a.lon, s: a.seen_pos ?? a.seen ?? 0, sq: a.squawk || ''
        }));
      res.setHeader('cache-control', 'public, s-maxage=2, stale-while-revalidate=5');
      return res.status(200).json({ now: d.now, z: z.n, ac });
    } catch (e) {
      klid[z.n] = Date.now() + 15000;
      chyby.push(String(e.message || e));
    }
  }
  res.setHeader('cache-control', 'no-store');
  res.status(502).json({ error: chyby.join(', ') });
}
