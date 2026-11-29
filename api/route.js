// Trasa letu podle volacího znaku (adsbdb.com), cache na CDN den.
export default async function handler(req, res) {
  const cs = String(req.query.cs || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  if (!cs) return res.status(400).json({ error: 'cs' });
  try {
    const r = await fetch('https://api.adsbdb.com/v0/callsign/' + cs);
    const d = await r.json();
    const fr = d?.response?.flightroute;
    const out = fr ? {
      al: fr.airline?.name || '', iata: fr.callsign_iata || '',
      o: { i: fr.origin?.iata_code, c: fr.origin?.municipality, ic: fr.origin?.icao_code, cc: fr.origin?.country_iso_name },
      d: { i: fr.destination?.iata_code, c: fr.destination?.municipality, ic: fr.destination?.icao_code, cc: fr.destination?.country_iso_name }
    } : null;
    res.setHeader('cache-control', 'public, s-maxage=86400, stale-while-revalidate=604800');
    res.status(200).json(out);
  } catch (e) {
    res.setHeader('cache-control', 'public, s-maxage=600');
    res.status(200).json(null);
  }
}
