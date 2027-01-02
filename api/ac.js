// Údaje o konkrétním letadle podle ICAO hex (adsbdb.com): provozovatel, země registrace, přesný typ. Cache týden.
export default async function handler(req, res) {
  const hx = String(req.query.hex || '').toUpperCase().replace(/[^0-9A-F]/g, '').slice(0, 6);
  if (!hx) return res.status(400).json({ error: 'hex' });
  let out = null;
  try {
    const r = await fetch('https://api.adsbdb.com/v0/aircraft/' + hx);
    const a = (await r.json())?.response?.aircraft;
    if (a) out = { own: a.registered_owner || '', cc: a.registered_owner_country_iso_name || '', cn: a.registered_owner_country_name || '', ty: a.type || '', man: a.manufacturer || '', reg: a.registration || '', op: a.registered_owner_operator_flag_code || '' };
  } catch (e) {}
  res.setHeader('cache-control', out ? 'public, s-maxage=604800' : 'public, s-maxage=3600');
  res.status(200).json(out);
}
