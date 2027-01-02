// Sčítání skutečného provozu na LKPR (týdenní měření, 2. 1. 2027): která letadla tu opravdu přistávají a odlétají,
// včetně nákladních a soukromých, která na tabuli letiště nejsou. Zdroj je stejný jako u živého provozu (adsb.fi, záložně adsb.lol).
// Jeden záznam na letadlo a den (UTC): [typ, imatrikulace, volací znak, popis, kategorie, viděno na zemi, viděno nízko ve vzduchu, poprvé, naposled, počet návštěv]
const LAT = 50.1008, LON = 14.26, KX = 111.32 * Math.cos(LAT * Math.PI / 180), KY = 110.54;
export const ZDROJE = [
  'https://opendata.adsb.fi/api/v2/lat/50.1008/lon/14.26/dist/8',
  'https://api.adsb.lol/v2/lat/50.1008/lon/14.26/dist/8'
];
export const klic = t => 'provoz:' + new Date(t * 1000).toISOString().slice(0, 10);
// na zemi do 3,5 km od středu letiště, nebo ve vzduchu do 9 km a níž než 3300 stop (asi 600 m nad dráhou)
export function vyber(ac) {
  const out = [];
  for (const a of ac) {
    if (a.lat == null || a.lon == null || !a.hex) continue;
    const c = a.category || '', t = a.t || '';
    if (c === 'C0' || c === 'C1' || c === 'C2' || t === 'TWR' || t === 'GND') continue;   // vozidla a vysílače na zemi
    const km = Math.hypot((a.lon - LON) * KX, (a.lat - LAT) * KY), zem = a.alt_baro === 'ground';
    if (zem ? km > 3.5 : !(typeof a.alt_baro === 'number' && a.alt_baro < 3300 && km < 9)) continue;
    out.push({ h: a.hex, t, r: a.r || '', f: (a.flight || '').replace(/@/g, '').trim(), d: a.desc || '', c, zem });
  }
  return out;
}
// doplní den o právě viděná letadla; vrací true, když se něco změnilo a má se zapsat
export function dopln(den, videna, t) {
  let zmena = false;
  for (const v of videna) {
    const z = den[v.h];
    if (!z) { den[v.h] = [v.t, v.r, v.f, v.d, v.c, v.zem ? 1 : 0, v.zem ? 0 : 1, t, t, 1]; zmena = true; continue; }
    if (!z[0] && v.t) { z[0] = v.t; z[3] = v.d; zmena = true; }
    if (!z[1] && v.r) { z[1] = v.r; zmena = true; }
    if (v.f && z[2] !== v.f && !z[2].split(' ').includes(v.f)) { z[2] = (z[2] ? z[2] + ' ' : '') + v.f; zmena = true; }   // všechny volací znaky dne
    if (v.zem && !z[5]) { z[5] = 1; zmena = true; }
    if (!v.zem && !z[6]) { z[6] = 1; zmena = true; }
    if (t - z[8] > 5400) { z[9]++; z[8] = t; zmena = true; }          // po hodině a půl ticha je to nová návštěva
    else if (t - z[8] >= 600) { z[8] = t; zmena = true; }              // stojící letadlo stačí připomenout po deseti minutách
  }
  return zmena;
}
export async function stahni() {
  const chyby = [];
  for (const u of ZDROJE) {
    try {
      const r = await fetch(u, { headers: { 'user-agent': 'tinyprg/1.0 (+https://matesola.com)' }, signal: AbortSignal.timeout(6000) });
      if (!r.ok) throw new Error(r.status);
      const d = await r.json(), ac = d.aircraft || d.ac;
      if (!Array.isArray(ac) || !d.now) throw new Error('bez dat');
      return { now: Math.round(d.now > 1e11 ? d.now / 1000 : d.now), ac };
    } catch (e) { chyby.push(new URL(u).host + ' ' + (e.message || e)); }
  }
  throw new Error(chyby.join(', '));
}
