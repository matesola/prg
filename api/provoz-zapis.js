// Časovaná úloha (vercel.json, schedules): každé dvě minuty zapíše, která letadla jsou právě na letišti nebo těsně u něj.
// Ukládá se do Runtime Cache, ta není trvalé úložiště; pro týdenní měření stačí. Výsledek čte /api/provoz.
import { handleSchedule } from '@vercel/schedules';
import { getCache } from '@vercel/functions';
import { stahni, vyber, dopln, klic } from '../lib/provoz.js';

export const POST = handleSchedule(async () => {
  const { now, ac } = await stahni(), k = klic(now), cache = getCache();
  const den = (await cache.get(k)) || {};
  if (dopln(den, vyber(ac), now)) await cache.set(k, den, { ttl: 30 * 86400, name: 'provoz' });
});
