// Trasa letu podle volacího znaku: adsbdb.com, záložně hexdb.io. Cache na CDN den.
const AP = async (ic) => {
  try { const r = await fetch('https://hexdb.io/api/v1/airport/icao/' + ic); const a = await r.json();
    return a && a.icao ? { i: a.iata, c: a.region_name, ic: a.icao, cc: a.country_code, n: a.airport, la: a.latitude, lo: a.longitude } : { ic }; } catch (e) { return { ic }; }
};
export default async function handler(req, res) {
  const cs = String(req.query.cs || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  if (!cs) return res.status(400).json({ error: 'cs' });
  let out = null;
  try {
    const r = await fetch('https://api.adsbdb.com/v0/callsign/' + cs);
    const d = await r.json();
    const fr = d?.response?.flightroute;
    const ap = a => ({ i: a?.iata_code, c: a?.municipality, ic: a?.icao_code, cc: a?.country_iso_name, n: a?.name, la: a?.latitude, lo: a?.longitude });
    if (fr) out = { al: fr.airline?.name || '', iata: fr.callsign_iata || '', o: ap(fr.origin), d: ap(fr.destination), src: 'adsbdb' };
  } catch (e) {}
  if (!out) {
    try {
      const r = await fetch('https://hexdb.io/api/v1/route/icao/' + cs);
      const d = await r.json();
      const m = String(d?.route || '').match(/^([A-Z0-9]{4})-([A-Z0-9]{4})$/);
      if (m) { const [o, de] = await Promise.all([AP(m[1]), AP(m[2])]); out = { al: '', iata: '', o, d: de, src: 'hexdb', upd: d.updatetime || 0 }; }
    } catch (e) {}
  }
  res.setHeader('cache-control', out ? 'public, s-maxage=86400, stale-while-revalidate=604800' : 'public, s-maxage=1800');
  res.status(200).json(out);
}
