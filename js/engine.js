// KP (Krishnamurti Paddhati) calculation engine. No UI code here.
import SwissEph from '../vendor/swisseph/src/swisseph.js';

export const PLANETS = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu', 'Uranus', 'Neptune', 'Pluto'];
export const GRAHAS = PLANETS.slice(0, 9);
export const SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
export const SIGN_LORDS = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
export const STARS = ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'];
export const DASHA = [['Ketu', 7], ['Venus', 20], ['Sun', 6], ['Moon', 10], ['Mars', 7], ['Rahu', 18], ['Jupiter', 16], ['Saturn', 19], ['Mercury', 17]];
export const DAY_LORDS = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
const SWE_ID = { Sun: 0, Moon: 1, Mercury: 2, Venus: 3, Mars: 4, Jupiter: 5, Saturn: 6, Uranus: 7, Neptune: 8, Pluto: 9 };
export const AYANAMSAS = { 'KP New Ayanamsa': 'KPNA', 'KP Old (Krishnamurti)': 5, 'KP Straight Line (VP291)': 45, Lahiri: 1, Raman: 3, 'Fagan-Bradley': 0, 'Yukteshwar': 7, 'True Chitra': 27 };
export const DEFAULTS = { ayanamsa: 'KPNA', node: 'mean', houseSystem: 'P', geocentricLat: true, yearDays: 365.2425 };

const STAR = 360 / 27, RAD = Math.PI / 180;
export const norm = x => ((x % 360) + 360) % 360;
let swe;
export async function init() {
  if (!swe) { const s = new SwissEph(); await s.initSwissEph(); swe = s; }
}

// ---- time (local civil time + UTC offset in hours) <-> Julian day UT
export const toJD = (y, m, d, h = 0, tz = 0) => swe.julday(y, m, d, 12) - 0.5 + (h - tz) / 24;
export function fromJD(jd, tz = 0) {
  const ms = Math.round((jd - 2440587.5) * 86400 + tz * 3600) * 1000, t = new Date(ms);
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate(), h: t.getUTCHours(), min: t.getUTCMinutes(), s: t.getUTCSeconds(), wd: t.getUTCDay() };
}

// ---- lords. Returns [star, sub, sub-sub, ...] to `levels`, found by proportional subdivision.
export function lordChain(lon, levels = 4) {
  lon = norm(lon);
  const starNo = Math.min(26, Math.floor(lon / STAR + 1e-11));
  let i = starNo % 9, rest = Math.max(0, lon - starNo * STAR), span = STAR;
  const lords = [DASHA[i][0]];
  while (lords.length < levels) {
    let n = 0, part;
    for (; n < 9; n++) {
      part = span * DASHA[(i + n) % 9][1] / 120;
      if (n === 8 || rest < part - 1e-10) break;
      rest -= part;
    }
    rest = Math.max(0, rest); i = (i + n) % 9; span = part;
    lords.push(DASHA[i][0]);
  }
  return lords;
}
export function describe(lon) {
  lon = norm(lon);
  const sign = Math.floor(lon / 30 + 1e-11) % 12, star = Math.min(26, Math.floor(lon / STAR + 1e-11));
  const [starLord, subLord, subSubLord, sssLord] = lordChain(lon, 4);
  return { lon, sign, signLord: SIGN_LORDS[sign], star, pada: Math.min(4, Math.floor((lon - star * STAR) / (STAR / 4) + 1e-9) + 1), starLord, subLord, subSubLord, sssLord };
}
export function dms(x) {
  const t = Math.round(x * 3600);
  return [Math.floor(t / 3600), Math.floor(t / 60) % 60, t % 60].map(n => String(n).padStart(2, '0')).join('°').replace(/°(\d\d)$/, "'$1\"");
}
// Position within its sign. Rounded down, so 29°59'59.9" never prints as 30°.
export const dmsInSign = lon => dms(Math.floor((norm(lon) % 30) * 3600 + 1e-6) / 3600);

// ---- positions
// KP New Ayanamsa: 22d22'15" at 1900 plus accumulated precession. It is subtracted from tropical longitudes.
const isKPNA = o => o.ayanamsa === 'KPNA';
const kpna = jd => { const T = (jd - 2415020.5) / 365.2425; return 22 + 1335 / 3600 + (T * 50.2388475 + T * T * 0.000111) / 3600; };
const useAyanamsa = o => { if (!isKPNA(o)) swe.set_sid_mode(o.ayanamsa, 0, 0); };
const geoLat = (lat, o) => o.geocentricLat ? Math.atan(0.99330562 * Math.tan(lat * RAD)) / RAD : lat;
const FLAGS = 2 | 256, SID = 65536;
export function position(jd, name, opt) {
  const o = { ...DEFAULTS, ...opt }; useAyanamsa(o);
  const node = name === 'Rahu' || name === 'Ketu';
  const p = swe.calc_ut(jd, node ? (o.node === 'true' ? 11 : 10) : SWE_ID[name], isKPNA(o) ? FLAGS : FLAGS | SID);
  return { name, ...describe(p[0] - (isKPNA(o) ? kpna(jd) : 0) + (name === 'Ketu' ? 180 : 0)), speed: p[3], retro: p[3] < 0 };
}
export const ayanamsa = (jd, opt) => { const o = { ...DEFAULTS, ...opt }; if (isKPNA(o)) return kpna(jd); useAyanamsa(o); return swe.get_ayanamsa_ex_ut(jd, 2); };
const list = r => Array.from({ length: 12 }, (_, i) => r.cusps[i + 1]);
export function cusps(jd, lat, lon, opt) {
  const o = { ...DEFAULTS, ...opt }; useAyanamsa(o);
  const ay = isKPNA(o) ? kpna(jd) : 0;
  return list(swe.houses_ex(jd, ay ? 0 : SID, geoLat(lat, o), lon, o.houseSystem)).map(x => describe(x - ay));
}
// House containing a longitude: from its cusp up to the next cusp.
export function houseOf(lon, cs) {
  for (let i = 0; i < 12; i++) if (norm(lon - cs[i].lon) < norm(cs[(i + 1) % 12].lon - cs[i].lon)) return i + 1;
  return 12;
}

// ---- horary. Every division of the zodiac into subs (249), sub-subs (2193), sookshma (19689) or prana (177153);
// a division that straddles a sign boundary counts as two.
export const HORARY_SCALES = { 249: 2, 2193: 3, 19689: 4, 177153: 5 };
const tables = {};
export function horaryTable(scale = 249) {
  if (tables[scale]) return tables[scale];
  const depth = HORARY_SCALES[scale], out = [];
  const add = (from, span, i, lords) => {
    if (lords.length === depth) {
      const edge = Math.floor(from / 30 + 1e-9) * 30 + 30, end = from + span;
      out.push({ from, lords }); if (edge > from + 1e-9 && edge < end - 1e-9) out.push({ from: edge, lords });
      return;
    }
    for (let k = 0, p = from; k < 9; k++) { const j = (i + k) % 9, w = span * DASHA[j][1] / 120; add(p, w, j, [...lords, DASHA[j][0]]); p += w; }
  };
  for (let s = 0; s < 27; s++) add(s * STAR, STAR, s % 9, [DASHA[s % 9][0]]);
  out.forEach((h, i) => { h.no = i + 1; h.to = out[i + 1]?.from ?? 360; h.sign = Math.floor(h.from / 30 + 1e-9); h.signLord = SIGN_LORDS[h.sign]; });
  return tables[scale] = out;
}
export const HORARY = horaryTable(249);
// Houses for a chosen ascendant: the sidereal time that puts `no` on the horizon at this latitude.
export function horaryCusps(no, jd, lat, opt, scale = 249) {
  const from = horaryTable(scale)[no - 1].from;
  const o = { ...DEFAULTS, ...opt }, ay = ayanamsa(jd, o), phi = geoLat(lat, o);
  const eps = swe.calc_ut(jd, -1, 0)[0], L = (from + ay) * RAD, e = eps * RAD;
  const ra = Math.atan2(Math.sin(L) * Math.cos(e), Math.cos(L)) / RAD, dec = Math.asin(Math.sin(e) * Math.sin(L));
  const armc = norm(ra - Math.asin(Math.tan(phi * RAD) * Math.tan(dec)) / RAD - 90);
  // Cusps II-XII use the geographic latitude: this is what reproduces published KP horary charts.
  const cs = list(swe.houses_armc(armc, lat, eps, o.houseSystem)).map(x => describe(x - ay));
  cs[0] = describe(from + 1e-9);
  return cs;
}

export function chart({ jd, lat, lon, horary = null, scale = 249, rotate = 1 }, opt) {
  const base = horary ? horaryCusps(horary, jd, lat, opt, scale) : cusps(jd, lat, lon, opt);
  const cs = base.map((_, i) => base[(i + rotate - 1) % 12]);
  const planets = PLANETS.map(n => position(jd, n, opt)).map(p => ({ ...p, house: houseOf(p.lon, cs) }));
  const fortuna = describe(base[0].lon + planets[1].lon - planets[0].lon);
  return { jd, lat, lon, horary, cusps: cs, planets, fortuna: { name: 'Fortuna', ...fortuna, house: houseOf(fortuna.lon, cs) }, ayanamsa: ayanamsa(jd, opt), ...significators(planets, cs) };
}

// ---- significators. A: in star of occupant, B: occupant, C: in star of cusp lord, D: cusp lord
export function significators(planets, cs) {
  const g = planets.filter(p => GRAHAS.includes(p.name)), by = Object.fromEntries(g.map(p => [p.name, p]));
  const inStarOf = n => g.filter(p => p.starLord === n).map(p => p.name);
  const houses = cs.map((c, i) => {
    const B = g.filter(p => p.house === i + 1).sort((a, b) => norm(a.lon - c.lon) - norm(b.lon - c.lon)).map(p => p.name), D = [c.signLord];
    return { house: i + 1, A: [...new Set(B.flatMap(inStarOf))], B, C: inStarOf(c.signLord), D };
  });
  const owns = n => cs.flatMap((c, i) => c.signLord === n ? [i + 1] : []);
  const byPlanet = Object.fromEntries(g.map(p => [p.name, {
    A: [by[p.starLord].house], B: [p.house], C: owns(p.starLord), D: owns(p.name),
  }]));
  return { houses, byPlanet };
}

// ---- Vimshottari
export function subPeriods(p, yearDays = DEFAULTS.yearDays) {
  const at = DASHA.findIndex(d => d[0] === p.lords.at(-1)); let start = p.start;
  return DASHA.map((_, n) => {
    const [lord, y] = DASHA[(at + n) % 9], end = start + (p.end - p.start) * y / 120;
    const r = { lords: [...p.lords, lord], start, end }; start = end; return r;
  });
}
export function dasha(moonLon, jd, yearDays = DEFAULTS.yearDays) {
  const f = norm(moonLon) / STAR, i = Math.floor(f) % 9;
  let start = jd - (f % 1) * DASHA[i][1] * yearDays;
  return DASHA.map((_, n) => {
    const [lord, y] = DASHA[(i + n) % 9], r = { lords: [lord], start, end: start + y * yearDays };
    start = r.end; return r;
  });
}
export function runningDasha(maha, jd, levels = 5) {
  const out = []; let set = maha;
  while (out.length < levels) {
    const p = set.find(x => jd >= x.start && jd < x.end); if (!p) break;
    out.push(p); set = subPeriods(p);
  }
  return out;
}

// ---- ruling planets. The Hindu weekday runs from sunrise to sunrise.
export function sunrise(jd, lat, lon, set = false) { return swe.rise_trans(jd, 0, '', 2, (set ? 2 : 1), [lon, lat, 0], 0, 0)?.[0] ?? null; }
export const siderealTime = (jd, lon) => (((swe.sidtime(jd) + lon / 15) % 24) + 24) % 24;
export function rulingPlanets(jd, lat, lon, tz, opt) {
  const t = fromJD(jd, tz), midnight = jd - (t.h + t.min / 60 + t.s / 3600) / 24, rise = sunrise(midnight, lat, lon);
  const dayLord = DAY_LORDS[(t.wd + (rise && jd < rise ? 6 : 0)) % 7];
  const asc = cusps(jd, lat, lon, opt)[0], moon = position(jd, 'Moon', opt);
  return { dayLord, asc, moon, sunrise: rise };
}

// ---- transit: every change of sign/star/sub/sub-sub lord of a body ('Asc' or a planet) in a range
const LEVEL = { sign: 1, star: 2, sub: 3, subsub: 4 };
export function transits(body, level, from, to, { lat = 0, lon = 0, limit = 1000 } = {}, opt) {
  const at = jd => body === 'Asc' ? cusps(jd, lat, lon, opt)[0] : position(jd, body, opt);
  const key = p => [p.sign, p.star, p.subLord, p.subSubLord].slice(0, LEVEL[level]).join();
  // Steps are well below the shortest segment each body crosses at that level.
  const deg = { sign: 5, star: 2, sub: 0.2, subsub: 0.01 }[level];
  const maxSpeed = { Asc: 600, Moon: 15.5, Mercury: 2.3, Venus: 1.3, Sun: 1.05, Mars: 0.8 }[body] ?? 0.3, step = deg / maxSpeed;
  const out = []; let a = from, ka = key(at(a));
  while (a < to && out.length < limit) {
    const b = Math.min(to, a + step), kb = key(at(b));
    if (ka !== kb) {
      let lo = a, hi = b;
      while (hi - lo > 0.25 / 86400) { const mid = (lo + hi) / 2; key(at(mid)) === ka ? lo = mid : hi = mid; }
      out.push({ jd: hi, ...at(hi) }); a = hi; ka = key(at(hi));
    } else a = b;
  }
  return out;
}

// First time after `from` that a body stands at a sidereal longitude (either direction of motion).
export function findLongitude(body, target, from, { lat = 0, lon = 0, days = 366 * 30 } = {}, opt) {
  const f = jd => norm((body === 'Asc' ? cusps(jd, lat, lon, opt)[0] : position(jd, body, opt)).lon - target + 180) - 180;
  const step = { Asc: 1 / 48, Moon: 0.5 }[body] ?? 2;
  for (let a = from, fa = f(a), b; a < from + days; a = b) {
    b = a + step; const fb = f(b);
    if (fa === 0) return a;
    if (fa * fb <= 0 && Math.abs(fa - fb) < 90) {
      let lo = a, hi = b, fl = fa;
      while (hi - lo > 1e-7) { const m = (lo + hi) / 2, fm = f(m); if (fl * fm <= 0) hi = m; else { lo = m; fl = fm; } }
      return hi;
    }
    fa = fb;
  }
  return null;
}
