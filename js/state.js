// Saved data (this browser only) and the current chart.
import * as E from './engine.js'; import * as A from './astro.js'; import * as P from './places.js';
export const pad = n => String(n).padStart(2, '0');
export const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const fD = (jd, tz) => { const t = E.fromJD(jd, tz); return `${pad(t.d)}-${MON[t.m - 1]}-${t.y}`; };
export const fT = (jd, tz) => { const t = E.fromJD(jd, tz); return `${pad(t.h)}:${pad(t.min)}:${pad(t.s)}`; };
export const fDT = (jd, tz) => fD(jd, tz) + ' ' + fT(jd, tz);
export const fN = (jd, tz) => { const t = E.fromJD(jd, tz); return `${pad(t.d)}-${pad(t.m)}-${t.y}`; };
export const iso = (jd, tz) => { const t = E.fromJD(jd, tz); return `${String(t.y).padStart(4, '0')}-${pad(t.m)}-${pad(t.d)}`; };
export const gmt = o => { const a = Math.round(Math.abs(o) * 3600), s = a % 60; return `GMT${o < 0 ? '-' : '+'}${Math.floor(a / 3600)}:${pad(Math.floor(a / 60) % 60)}${s ? ':' + pad(s) : ''}`; };
export const parseTime = s => { const m = /^\s*(\d{1,2})[:.](\d{1,2})(?:[:.](\d{1,2}))?\s*$/.exec(s); if (!m || m[1] > 23 || m[2] > 59 || (m[3] ?? 0) > 59) return null; return [+m[1], +m[2], +(m[3] ?? 0)]; };

const load = (k, d) => { try { return JSON.parse(localStorage.getItem('kp.' + k)) ?? d; } catch { return d; } };
export function store(k, v) { try { localStorage.setItem('kp.' + k, JSON.stringify(v)); return true; } catch { return false; } }
export const DELHI = { city: 'New Delhi', state: 'Delhi', country: 'India', lat: 28.6358, lon: 77.2245, zone: 'Asia/Kolkata' };
export const PREFS0 = { place: DELHI, opt: { ...E.DEFAULTS }, fortuna: 'lagna', lang: 'en', style: 'bhav', color: 'color', names: 'south', dasaLevel: 4, orbs: A.defaultOrbs(), consultant: '', printPages: 'current' };
const saved = load('prefs', {});
if (saved.orbs && !(saved.orbs.asp?.[54] >= 0)) delete saved.orbs; // stored before the 45 and 54 degree aspects existed
export const S = {
  prefs: { ...PREFS0, ...saved, opt: { ...E.DEFAULTS, ...saved.opt } }, charts: load('charts', []), cities: load('cities', []),
  data: null, chart: null, jd: 0, tz: 0, transitJd: 0, page: 1, dasaFrom: null, dirty: false,
};
export const savePrefs = () => store('prefs', S.prefs);
export const nowJD = () => Date.now() / 86400e3 + 2440587.5;
export const opt = () => ({ ...S.prefs.opt, ...S.data?.opt });
export const placeTz = (p = S.prefs.place, jd = nowJD()) => P.offsetAt(p.zone, (jd - 2440587.5) * 86400e3);

// Local date, time and place -> chart data. `type`: birth | horary | varsh | tithi | now
export function nowData(place = S.prefs.place) {
  const tz = placeTz(place), t = E.fromJD(nowJD(), tz);
  return { id: null, name: 'Muhurt Chart/ Chart for Moment', parent: '', sex: 'M', y: t.y, m: t.m, d: t.d, h: t.h, mi: t.min, s: t.s, tz, ...place, type: 'now', qno: 0, scale: 249, year: t.y, rotate: 1, notes: '' };
}
export const TYPES = { birth: 'Birth Chart', horary: 'Horary Chart', varsh: 'Varsh Kundli', tithi: 'Tithi Pravesh Chart', now: 'Birth Chart' };
export function castChart(d, o = { ...S.prefs.opt, ...d.opt }) {
  const natal = E.toJD(d.y, d.m, d.d, d.h + d.mi / 60 + d.s / 3600, d.tz);
  let jd = natal;
  if (d.type === 'varsh') jd = A.solarReturn(natal, d.year, d.tz, o); else if (d.type === 'tithi') jd = A.tithiReturn(natal, d.year, d.tz, o);
  if (!Number.isFinite(jd)) throw new Error('No return found for that year.');
  const tz = jd === natal ? d.tz : P.offsetAt(d.zone, (jd - 2440587.5) * 86400e3);
  const c = E.chart({ jd, lat: d.lat, lon: d.lon, horary: d.type === 'horary' ? d.qno : null, scale: d.scale, rotate: d.rotate }, o);
  if (c.cusps.some(x => !Number.isFinite(x.lon)) || c.planets.some(x => !Number.isFinite(x.lon))) throw new Error('This chart cannot be calculated: the horary number or house system has no solution at this latitude.');
  if (S.prefs.fortuna === 'daynight') {
    const l = c.fortuna, up = E.houseOf(c.planets[0].lon, E.cusps(jd, d.lat, d.lon, o)) >= 7;
    if (!up) { const asc = (d.rotate > 1 ? castChart({ ...d, rotate: 1 }, o).chart : c).cusps[0].lon, f = E.describe(asc + c.planets[0].lon - c.planets[1].lon); Object.assign(l, f, { house: E.houseOf(f.lon, c.cusps) }); }
  }
  return { chart: c, jd, tz, natal };
}
export const chartJDs = d => E.toJD(d.y, d.m, d.d, d.h + d.mi / 60 + d.s / 3600, d.tz);
const num = (v, lo, hi, def) => Number.isFinite(+v) && v !== '' && v !== null && +v >= lo && +v <= hi ? +v : def;
const str = (v, n = 200) => String(v ?? '').slice(0, n);
// Imported records are untrusted: keep only known fields with sane values.
export function cleanChart(x) {
  if (!x || typeof x !== 'object') return null;
  const r = { id: str(x.id, 60) || uid(), name: str(x.name), parent: str(x.parent), sex: x.sex === 'F' ? 'F' : 'M', y: num(x.y, -3000, 3000), m: num(x.m, 1, 12), d: num(x.d, 1, 31), h: num(x.h, 0, 23, 0), mi: num(x.mi, 0, 59, 0), s: num(x.s, 0, 59, 0), tz: num(x.tz, -15, 15), city: str(x.city), state: str(x.state), country: str(x.country), lat: num(x.lat, -90, 90), lon: num(x.lon, -180, 180), type: TYPES[x.type] ? x.type : 'birth', scale: E.HORARY_SCALES[x.scale] ? +x.scale : 249, year: num(x.year, -3000, 3000, 2000), rotate: num(x.rotate, 1, 12, 1), notes: str(x.notes, 20000), used: num(x.used, 0, 1e15, 0), seq: num(x.seq, 0, 1e9, 0) };
  r.qno = num(x.qno, 0, r.scale, 0); if (r.type === 'horary' && r.qno < 1) return null;
  if ([r.y, r.m, r.d, r.tz, r.lat, r.lon].some(v => v === undefined)) return null;
  try { new Intl.DateTimeFormat('en', { timeZone: x.zone }); r.zone = str(x.zone, 60) || P.zoneAt(r.lat, r.lon); } catch { r.zone = P.zoneAt(r.lat, r.lon); }
  if (x.opt && typeof x.opt === 'object') r.opt = cleanOpt(x.opt);
  return r;
}
export const cleanOpt = o => ({ ayanamsa: Object.values(E.AYANAMSAS).includes(o.ayanamsa) ? o.ayanamsa : 'KPNA', node: o.node === 'true' ? 'true' : 'mean', houseSystem: 'PKREWOC'.includes(str(o.houseSystem, 1) || '-') ? o.houseSystem : 'P', geocentricLat: !!o.geocentricLat, yearDays: num(o.yearDays, 300, 400, 365.2425) });
export const uid = () => crypto.randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2);
export function saveChart(d) {
  d.id ??= uid(); d.used = Date.now(); d.seq ||= 1 + Math.max(0, ...S.charts.map(c => c.seq || 0));
  const i = S.charts.findIndex(c => c.id === d.id), copy = structuredClone(d); i < 0 ? S.charts.push(copy) : S.charts[i] = copy;
  return store('charts', S.charts);
}
