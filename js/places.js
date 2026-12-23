// Offline city list, time zones with historical daylight saving, optional internet search.
import tzlookup from '../vendor/tz-lookup/tz.js';
export const zoneAt = (lat, lon) => tzlookup(lat, lon);
const fold = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const region = new Intl.DisplayNames(['en'], { type: 'region' });
let cities;
export function loadCities() {
  return cities ??= fetch('data/cities.tsv').then(r => { if (!r.ok) throw new Error('City list could not be loaded'); return r.text(); })
    .then(t => t.split('\n').map(l => { const [name, state, cc, lat, lon] = l.split('\t'); return { name, state, cc, lat: +lat, lon: +lon, key: fold(name) }; }))
    .catch(e => { cities = null; throw e; });
}
export const country = cc => { try { return region.of(cc); } catch { return cc; } };
const out = c => ({ city: c.name, state: c.state, country: country(c.cc), lat: c.lat, lon: c.lon, zone: zoneAt(c.lat, c.lon) });
export async function searchCities(q, cc = '', limit = 60, own = []) {
  const [name, ...rest] = fold(q).split(',').map(s => s.trim()); if (!name) return [];
  const all = await loadCities(), a = own.filter(c => fold(c.city).startsWith(name)), b = [];
  for (const starts of [true, false]) for (const c of all) {
    if (a.length + b.length >= limit) break;
    if (cc && c.cc !== cc) continue;
    if (starts ? !c.key.startsWith(name) : c.key.startsWith(name) || !c.key.includes(name)) continue;
    if (rest.some(r => r && !fold(`${c.state} ${country(c.cc)}`).includes(r) && c.cc.toLowerCase() !== r)) continue;
    b.push(out(c));
  }
  return [...a, ...b];
}
export async function searchOnline(q) { // only on request; sends just the place text
  const [name, cc] = q.split(',').map(s => s.trim());
  const url = `https://geocoding-api.open-meteo.com/v1/search?count=20&language=en&name=${encodeURIComponent(name)}${/^[a-z]{2}$/i.test(cc ?? '') ? '&countryCode=' + cc.toUpperCase() : ''}`;
  const r = await fetch(url); if (!r.ok) throw new Error('Search service answered ' + r.status);
  return ((await r.json()).results ?? []).map(x => ({ city: x.name, state: x.admin1 ?? '', country: x.country ?? '', lat: x.latitude, lon: x.longitude, zone: x.timezone ?? zoneAt(x.latitude, x.longitude) }));
}
// UTC offset in hours of a zone at a given instant, seconds included for old local mean times.
export function offsetAt(zone, ms) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', era: 'short', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(ms).map(x => [x.type, x.value]));
  const t = new Date(0); t.setUTCFullYear(+p.year, p.month - 1, +p.day); t.setUTCHours(+p.hour, +p.minute, +p.second);
  return Math.round((t - Math.floor(ms / 1000) * 1000) / 1000) / 3600;
}
export function offsetForLocal(zone, y, m, d, h = 12, mi = 0) {
  const t = new Date(0); t.setUTCFullYear(y, m - 1, d); t.setUTCHours(h, mi);
  let o = offsetAt(zone, +t); return offsetAt(zone, t - o * 3600e3);
}
export const isDST = (zone, y, m, d, h, mi) => { const o = offsetForLocal(zone, y, m, d, h, mi); return o > Math.min(offsetForLocal(zone, y, 1, 1), offsetForLocal(zone, y, 7, 1)); };
