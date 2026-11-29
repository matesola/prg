// Živý provoz kolem LKPR z adsb.fi (bez CORS, proto přes proxy). CDN cache 2 s drží limit 1 req/s.
export default async function handler(req, res) {
  try {
    const r = await fetch('https://opendata.adsb.fi/api/v2/lat/50.1008/lon/14.26/dist/40', {
      headers: { 'user-agent': 'tinyprg/1.0 (+https://matesola.com)' }
    });
    if (!r.ok) throw new Error('adsb.fi ' + r.status);
    const d = await r.json();
    const ac = (d.aircraft || [])
      .filter(a => a.lat != null && a.lon != null)
      .map(a => ({
        h: a.hex, f: (a.flight || '').trim(), t: a.t || '', d: a.desc || '', r: a.r || '', c: a.category || '',
        alt: a.alt_baro === 'ground' ? 'g' : a.alt_baro ?? null, gs: a.gs ?? null,
        tr: a.track ?? a.true_heading ?? null, vr: a.baro_rate ?? a.geom_rate ?? 0,
        lat: a.lat, lon: a.lon, s: a.seen_pos ?? a.seen ?? 0, sq: a.squawk || ''
      }));
    res.setHeader('cache-control', 'public, s-maxage=2, stale-while-revalidate=5');
    res.status(200).json({ now: d.now, ac });
  } catch (e) {
    res.setHeader('cache-control', 'no-store');
    res.status(502).json({ error: String(e) });
  }
}
