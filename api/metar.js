export default async function handler(req, res) {
  try {
    const r = await fetch('https://aviationweather.gov/api/data/metar?ids=LKPR&format=json');
    if (!r.ok) throw new Error('awc ' + r.status);
    const [m] = await r.json();
    res.setHeader('cache-control', 'public, s-maxage=300, stale-while-revalidate=900');
    res.status(200).json(m || {});
  } catch (e) {
    res.setHeader('cache-control', 'no-store');
    res.status(502).json({ error: String(e) });
  }
}
