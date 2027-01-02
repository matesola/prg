// Výsledek týdenního měření provozu (zapisuje api/provoz-zapis.js): záznamy po dnech, nejvýš 14 dní zpět. ?dni=3 vrátí jen poslední tři.
import { getCache } from '@vercel/functions';
import { klic } from '../lib/provoz.js';

export default async function handler(req, res) {
  const n = Math.min(14, Math.max(1, parseInt(req.query.dni, 10) || 14)), cache = getCache(), t = Date.now() / 1000, dny = {};
  await Promise.all(Array.from({ length: n }, async (_, i) => { const k = klic(t - i * 86400), d = await cache.get(k); if (d) dny[k.slice(7)] = d; }));
  res.setHeader('cache-control', 'public, s-maxage=120');
  res.status(200).json({ pole: ['typ', 'imatrikulace', 'volaci znaky', 'popis', 'kategorie', 'na zemi', 'nizko ve vzduchu', 'poprve', 'naposled', 'navstev'], dny });
}
