// Analysis built on the engine: aspects, nadi and 4-step significators, panchang, vargas, ashtakavarga, matching.
import * as E from './engine.js';
const { norm, GRAHAS } = E;
const uniq = a => [...new Set(a)], num = a => uniq(a).sort((x, y) => x - y);

// ---- Hindu aspects by degree: 7th for all, plus Mars 4/8, Jupiter 5/9, Saturn 3/10.
const SPECIAL = { Mars: [90, 210], Jupiter: [120, 240], Saturn: [60, 270] };
const orb = n => n === 'Moon' ? 12 : 8;
export const aspectsPoint = (p, lon) => p.name !== 'Rahu' && p.name !== 'Ketu' &&
  [180, ...(SPECIAL[p.name] ?? [])].some(a => Math.abs(norm(lon - p.lon) - a) <= orb(p.name));
export const conjunct = (a, b, o = 10 / 3) => Math.abs(norm(a.lon - b.lon + 180) - 180) <= o;
export const by = c => Object.fromEntries(c.planets.map(p => [p.name, p]));
export const owns = (c, n) => c.cusps.flatMap((x, i) => x.signLord === n ? [i + 1] : []);
export const occupies = (c, n) => by(c)[n].house;
export function planetRow(c, p) {
  const g = GRAHAS.includes(p.name), s = c.byPlanet[p.name];
  const next = c.cusps[p.house % 12];
  return {
    signif: g ? uniq([...s.A, ...s.B, ...s.C, ...s.D]) : [], own: g ? owns(c, p.name) : [],
    occ: g ? (norm(next.lon - p.lon) <= 10 / 3 ? `${p.house} + ${p.house % 12 + 1}` : `${p.house}`) : '',
    subOf: g ? c.cusps.flatMap((x, i) => x.subLord === p.name ? [i + 1] : []) : [],
    starOf: g ? c.cusps.flatMap((x, i) => x.starLord === p.name ? [i + 1] : []) : [],
    aspBy: c.planets.filter(q => q !== p && (conjunct(p, q) || aspectsPoint(q, p.lon))).map(q => q.name),
    aspToPlanets: c.planets.filter(q => q !== p && aspectsPoint(p, q.lon)).map(q => q.name),
    aspToCusps: c.cusps.flatMap((x, i) => aspectsPoint(p, x.lon) ? [i + 1] : []),
    selfStar: g && p.starLord === p.name, noneInStar: g && !c.planets.some(q => GRAHAS.includes(q.name) && q.starLord === p.name),
  };
}
export const cuspAspBy = (c, i) => c.planets.filter(p => aspectsPoint(p, c.cusps[i].lon)).map(p => p.name);

// ---- Nadi: a planet gives the house it occupies and those it owns. A node also gives the results of its
// sign lord, planets conjunct within 10 degrees, and planets aspecting its sign.
const base = (c, n) => [occupies(c, n), ...owns(c, n)];
const SIGN_ASP = { Mars: [4, 7, 8], Jupiter: [5, 7, 9], Saturn: [3, 7, 10] };
export function nodeAgents(c, n) {
  const node = by(c)[n], rest = c.planets.filter(p => GRAHAS.includes(p.name) && p.name !== 'Rahu' && p.name !== 'Ketu');
  return {
    signLord: node.signLord, conj: rest.filter(p => conjunct(p, node, 10)).map(p => p.name),
    asp: rest.filter(p => (SIGN_ASP[p.name] ?? [7]).includes((node.sign - p.sign + 12) % 12 + 1)).map(p => p.name),
  };
}
export function nadi(c, n) {
  if (n !== 'Rahu' && n !== 'Ketu') return num(base(c, n));
  const a = nodeAgents(c, n);
  return num([occupies(c, n), ...[a.signLord, ...a.conj, ...a.asp].flatMap(x => base(c, x))]);
}
export function nadiDetail(c, n) {
  const p = by(c)[n], node = n === 'Rahu' || n === 'Ketu', a = node ? nodeAgents(c, n) : null, f = x => `${x}|${base(c, x)}`;
  return { occ: p.house, own: owns(c, n), star: f(p.starLord), sub: f(p.subLord), ssl: f(p.subSubLord),
    rasi: node ? base(c, a.signLord) : [], conj: node ? a.conj.flatMap(x => base(c, x)) : [], asp: node ? a.asp.flatMap(x => base(c, x)) : [] };
}

// ---- Four steps: planet, its star lord, its sub lord, star lord of the sub lord
export function fourStep(c, n) {
  const m = by(c), p = m[n], sub = m[p.subLord], empty = x => !c.planets.some(q => GRAHAS.includes(q.name) && q.starLord === x);
  return [['Planet', n], ['Star lord', p.starLord], ['Sub lord', p.subLord], ['Star lord of sub lord', sub.starLord]].map(([role, x], i) => {
    const strong = empty(x) || m[x].starLord === x, node = x === 'Rahu' || x === 'Ketu';
    return { role, planet: x, strong, counts: i % 2 === 1 || strong, occ: m[x].house, own: owns(c, x), agents: node ? nodeAgents(c, x) : null,
      cusps: c.cusps.flatMap((k, j) => conjunct(k, m[x]) ? [j + 1] : []), aspected: c.cusps.flatMap((k, j) => aspectsPoint(m[x], k.lon) ? [j + 1] : []) };
  });
}

// ---- Western aspects. [angle, name, orb, quality]
export const WESTERN = [[18, 'Vigintile', 2, 'mg'], [24, 'Quin-decile', 2, 'mg'], [30, 'Semi-sextile', 2, 'mg'], [36, 'Semi-quintile', 2, 'mg'], [45, 'Semi-Square', 2, 'n'], [54, 'Degrees 54', 2, 'me'], [60, 'Sextile', 6, 'vg'], [72, 'Quintile', 2, 'g'], [90, 'Square', 6, 've'], [108, 'Tredecile', 2, 'g'], [120, 'Trine', 6, 'vg'], [135, 'Sesquiquadrate', 3, 'me'], [144, 'Bi-quintile', 3, 'vg'], [150, 'Quincunx', 3, 've'], [162, 'Degree 162', 2, 'mg'], [180, 'Opposition', 8, 've'], [240, 'Trine', 6, 'vg'], [270, 'Square', 6, 've']];
export const CONJ_ORBS = { Sun: [8, 12], Moon: [6, 8] };
export const defaultOrbs = () => ({ asp: Object.fromEntries(WESTERN.map(a => [a[0], a[2]])), conj: Object.fromEntries(E.PLANETS.map(n => [n, CONJ_ORBS[n] ?? [1, 2]])) });
export function western(a, b, orbs = defaultOrbs()) { // a, b: { lon, name?, speed? }; angle from b to a
  const x = norm(a.lon - b.lon), near = norm(x + 180) - 180;
  const closing = near * ((a.speed ?? 0) - (b.speed ?? 0)) < 0, idx = a.name && b.name ? (closing ? 0 : 1) : near < 0 ? 0 : 1; // cusps: first orb when the cusp is behind the planet
  const co = Math.max(orbs.conj[a.name]?.[idx] ?? 0, orbs.conj[b.name]?.[idx] ?? 0);
  if (Math.abs(near) <= co) return { x, name: 'Conjunction', q: 'cj' };
  let hit = null; // a sextile takes precedence over the 54-degree aspect inside its orb
  for (const [ang, name, , q] of WESTERN) { const d = Math.abs(x - ang); if (d <= orbs.asp[ang] && (!hit || hit.ang === 54 || d < hit.d)) hit = { d, name, q, ang }; }
  return { x, name: hit?.name ?? '', q: hit?.q ?? '' };
}

// ---- Panchang
export const TITHIS = ['Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Purnima'];
export const YOGAS = ['Vishkambha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda', 'Sukarma', 'Dhriti', 'Shula', 'Ganda', 'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana', 'Vajra', 'Siddhi', 'Vyatipata', 'Variyana', 'Parigha', 'Shiva', 'Siddha', 'Sadhya', 'Shubha', 'Shukla', 'Brahma', 'Indra', 'Vaidhriti'];
const KARANAS = ['Bava', 'Balava', 'Kaulava', 'Taitila', 'Gara', 'Vanija', 'Vishti (Bhadra)'];
function endOf(fn, jd, width) { // when an increasing angle next completes a multiple of width
  const goal = (Math.floor(fn(jd) / width) + 1) * width, left = t => norm(goal - fn(t) + 180) - 180;
  let lo = jd, hi = jd; while (left(hi) > 0) hi += 0.1;
  while (hi - lo > 1e-6) { const m = (lo + hi) / 2; left(m) > 0 ? lo = m : hi = m; }
  return hi;
}
export function panchang(jd, lat, lon, tz, opt) {
  const S = t => E.position(t, 'Sun', opt).lon, M = t => E.position(t, 'Moon', opt).lon;
  const el = t => norm(M(t) - S(t)), sum = t => norm(M(t) + S(t));
  const t = Math.floor(el(jd) / 12), k = Math.floor(el(jd) / 6), l = E.fromJD(jd, tz), mid = E.toJD(l.y, l.m, l.d, 0, tz), moon = E.describe(M(jd));
  return {
    sunrise: E.sunrise(mid, lat, lon), sunset: E.sunrise(mid, lat, lon, true), sid: E.siderealTime(jd, lon), wd: l.wd,
    tithi: t === 29 ? 'Amavasya' : TITHIS[t % 15], tithiNo: t % 15 + 1, paksha: t < 15 ? 'Shukla' : 'Krishna', tithiEnd: endOf(el, jd, 12),
    star: E.STARS[moon.star], pada: moon.pada, starEnd: endOf(M, jd, 360 / 27), yoga: YOGAS[Math.floor(sum(jd) / (360 / 27))], yogaEnd: endOf(sum, jd, 360 / 27),
    karana: k === 0 ? 'Kimstughna' : k >= 57 ? ['Shakuni', 'Chatushpada', 'Naga'][k - 57] : KARANAS[(k - 1) % 7], karanaEnd: endOf(el, jd, 6),
  };
}

// ---- Returns
export function solarReturn(natalJd, year, tz, opt) {
  const b = E.fromJD(natalJd, tz); return E.findLongitude('Sun', E.position(natalJd, 'Sun', opt).lon, E.toJD(year, b.m, 1, 0, tz) + b.d - 6, { days: 20 }, opt);
}
export function tithiReturn(natalJd, year, tz, opt) { // same Sun-Moon angle, in the lunar month with the Sun in its natal sign
  const el = t => norm(E.position(t, 'Moon', opt).lon - E.position(t, 'Sun', opt).lon), want = el(natalJd), sign = E.position(natalJd, 'Sun', opt).sign;
  const at = solarReturn(natalJd, year, tz, opt), found = [];
  for (let a = at - 32; a < at + 32; a += 0.5) {
    const f = t => norm(el(t) - want + 180) - 180;
    if (f(a) <= 0 && f(a + 0.5) > 0 && f(a + 0.5) < 90) { let lo = a, hi = a + 0.5; while (hi - lo > 1e-7) { const m = (lo + hi) / 2; f(m) <= 0 ? lo = m : hi = m; } found.push(hi); }
  }
  return found.sort((x, y) => (E.position(y, 'Sun', opt).sign === sign) - (E.position(x, 'Sun', opt).sign === sign) || Math.abs(x - at) - Math.abs(y - at))[0];
}
export function muddaDasha(natalMoonLon, age, start, end) { // Vimshottari order squeezed into the solar year
  const i = (Math.floor(norm(natalMoonLon) / (360 / 27)) + 1 + age - 2 + 27 * 9) % 9; let at = start;
  return E.DASHA.map((_, n) => { const [lord, y] = E.DASHA[((i + 8) % 9 + n) % 9], r = { lord, start: at, end: at + (end - start) * y / 120 }; at = r.end; return r; });
}

// ---- Divisional charts: the classical scheme where one exists, otherwise a plain cyclic count
export const VARGA_NAMES = { 1: 'Rasi', 2: 'Hora', 3: 'Drekkana', 4: 'Chaturthamsa', 7: 'Saptamsa', 9: 'Navamsa', 10: 'Dasamsa', 12: 'Dwadasamsa', 16: 'Shodasamsa', 20: 'Vimsamsa', 24: 'Chaturvimsamsa', 27: 'Saptavimsamsa', 30: 'Trimsamsa', 40: 'Khavedamsa', 45: 'Akshavedamsa', 60: 'Shashtiamsa' };
export function varga(lon, n) {
  lon = norm(lon); const s = Math.floor(lon / 30 + 1e-11) % 12, deg = Math.max(0, lon - s * 30), k = Math.min(n - 1, Math.floor(deg * n / 30 + 1e-9)), odd = s % 2 === 0;
  const m = [[0, 4, 8], [0, 8, 4]], f = {
    2: () => (odd ? [4, 3] : [3, 4])[k], 3: () => s + 4 * k, 4: () => s + 3 * k, 7: () => (odd ? s : s + 6) + k, 10: () => (odd ? s : s + 8) + k,
    12: () => s + k, 16: () => m[0][s % 3] + k, 20: () => m[1][s % 3] + k, 24: () => (odd ? 4 : 3) + k,
    30: () => { const t = odd ? [[5, 0], [10, 10], [18, 8], [25, 2], [31, 6]] : [[5, 1], [12, 5], [20, 11], [25, 9], [31, 7]]; return t.find(x => deg < x[0])[1]; },
    40: () => (odd ? 0 : 6) + k, 45: () => m[0][s % 3] + k, 60: () => s + k,
  }[n];
  return (f ? f() : s * n + k) % 12;
}

// ---- Ashtakavarga (Parashara). For each planet: benefic places counted from Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Ascendant
const P7 = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
const AV = {
  Sun: '1 2 4 7 8 9 10 11/3 6 10 11/1 2 4 7 8 9 10 11/3 5 6 9 10 11 12/5 6 9 11/6 7 12/1 2 4 7 8 9 10 11/3 4 6 10 11 12',
  Moon: '3 6 7 8 10 11/1 3 6 7 10 11/2 3 5 6 9 10 11/1 3 4 5 7 8 10 11/1 4 7 8 10 11 12/3 4 5 7 9 10 11/3 5 6 11/3 6 10 11',
  Mars: '3 5 6 10 11/3 6 11/1 2 4 7 8 10 11/3 5 6 11/6 10 11 12/6 8 11 12/1 4 7 8 9 10 11/1 3 6 10 11',
  Mercury: '5 6 9 11 12/2 4 6 8 10 11/1 2 4 7 8 9 10 11/1 3 5 6 9 10 11 12/6 8 11 12/1 2 3 4 5 8 9 11/1 2 4 7 8 9 10 11/1 2 4 6 8 10 11',
  Jupiter: '1 2 3 4 7 8 9 10 11/2 5 7 9 11/1 2 4 7 8 10 11/1 2 4 5 6 9 10 11/1 2 3 4 7 8 10 11/2 5 6 9 10 11/3 5 6 12/1 2 4 5 6 7 9 10 11',
  Venus: '8 11 12/1 2 3 4 5 8 9 11 12/3 5 6 9 11 12/3 5 6 9 11/5 8 9 10 11/1 2 3 4 5 8 9 10 11/3 4 5 8 9 10 11/1 2 3 4 5 8 9 11',
  Saturn: '1 2 4 7 8 10 11/3 6 11/3 5 6 10 11 12/6 8 9 10 11 12/5 6 11 12/6 11 12/3 5 6 11/1 3 4 6 10 11',
};
export function ashtakavarga(c) {
  const m = by(c), from = [...P7.map(n => m[n].sign), c.cusps[0].sign];
  const rows = P7.map(n => { const r = Array(12).fill(0); AV[n].split('/').forEach((l, i) => l.split(' ').forEach(h => r[(from[i] + +h - 1) % 12]++)); return { name: n, r }; });
  return { rows, total: rows[0].r.map((_, i) => rows.reduce((t, x) => t + x.r[i], 0)) };
}

// ---- Ashta-koota matching
const YONI = [0, 1, 2, 3, 3, 4, 5, 2, 5, 6, 6, 7, 8, 9, 8, 9, 10, 10, 4, 11, 12, 11, 13, 0, 13, 7, 1];
const ANIMAL = ['Horse', 'Elephant', 'Sheep', 'Serpent', 'Dog', 'Cat', 'Rat', 'Cow', 'Buffalo', 'Tiger', 'Deer', 'Monkey', 'Mongoose', 'Lion'];
export const YONI_PTS = ['42232221013321', '24332222312320', '23421213312031', '33242111122202', '22124212210211', '22212402213321', '22111042222212', '12312224303221', '03312223412221', '11121120141121', '32220323214221', '33022322212432', '22301212222342', '10121121111224'];
const GANA = [0, 1, 2, 1, 0, 1, 0, 0, 2, 2, 1, 1, 0, 2, 0, 2, 0, 2, 2, 1, 1, 0, 2, 2, 1, 1, 0];
const FRIEND = { Sun: ['Moon Mars Jupiter', 'Venus Saturn'], Moon: ['Sun Mercury', ''], Mars: ['Sun Moon Jupiter', 'Mercury'], Mercury: ['Sun Venus', 'Moon'], Jupiter: ['Sun Moon Mars', 'Mercury Venus'], Venus: ['Mercury Saturn', 'Sun Moon'], Saturn: ['Mercury Venus', 'Sun Moon Mars'] };
const rel = (a, b) => a === b || FRIEND[a][0].includes(b) ? 2 : FRIEND[a][1].includes(b) ? 0 : 1;
const vashya = p => p.sign === 8 ? (p.lon % 30 < 15 ? 1 : 0) : p.sign === 9 ? (p.lon % 30 < 15 ? 0 : 2) : [0, 0, 1, 2, 3, 1, 1, 4, 0, 0, 1, 2][p.sign];
export function matchKoota(boy, girl) { // natal Moons
  const varna = p => [3, 2, 1, 4][p.sign % 4], VN = ['', 'Shudra', 'Vaishya', 'Kshatriya', 'Brahmin'], VS = ['Chatushpada', 'Manava', 'Jalachara', 'Vanachara', 'Keeta'], GN = ['Deva', 'Manushya', 'Rakshasa'], ND = ['Aadi', 'Madhya', 'Antya'];
  const va = vashya(boy), vb = vashya(girl), tara = (a, b) => [2, 4, 6].includes(((b.star - a.star + 27) % 27) % 9) ? 0 : 1.5;
  const f = [rel(boy.signLord, girl.signLord), rel(girl.signLord, boy.signLord)].sort().join(''), d = (girl.sign - boy.sign + 12) % 12, n = p => [0, 1, 2, 2, 1, 0][p.star % 6];
  const rows = [
    ['Varna', VN[varna(boy)], VN[varna(girl)], varna(boy) >= varna(girl) ? 1 : 0, 1],
    ['Vashya', VS[va], VS[vb], [[2, 1, 1, 0, 1], [1, 2, .5, 0, 1], [1, .5, 2, 1, 1], [0, 0, 1, 2, 0], [1, 1, 1, 0, 2]][va][vb], 2],
    ['Tara', E.STARS[boy.star], E.STARS[girl.star], tara(boy, girl) + tara(girl, boy), 3],
    ['Yoni', ANIMAL[YONI[boy.star]], ANIMAL[YONI[girl.star]], +YONI_PTS[YONI[boy.star]][YONI[girl.star]], 4],
    ['Graha Maitri', boy.signLord, girl.signLord, { 22: 5, 12: 4, 11: 3, '02': 1, '01': .5, '00': 0 }[f], 5],
    ['Gana', GN[GANA[boy.star]], GN[GANA[girl.star]], [[6, 6, 1], [5, 6, 0], [1, 0, 6]][GANA[boy.star]][GANA[girl.star]], 6],
    ['Bhakoot', E.SIGNS[boy.sign], E.SIGNS[girl.sign], [1, 11, 4, 8, 5, 7].includes(d) ? 0 : 7, 7],
    ['Nadi', ND[n(boy)], ND[n(girl)], n(boy) === n(girl) ? 0 : 8, 8],
  ];
  return { rows, total: rows.reduce((t, r) => t + r[3], 0) };
}
export const mangal = c => { const m = by(c).Mars, f = s => (m.sign - s + 12) % 12 + 1, bad = [1, 2, 4, 7, 8, 12]; return { lagna: f(c.cusps[0].sign), moon: f(by(c).Moon.sign), yes: bad.includes(f(c.cusps[0].sign)) || bad.includes(f(by(c).Moon.sign)) }; };

// ---- Dasha as a flat list at a level (2 bhukti .. 5 prana) from a date on
export function dashaList(maha, level, from, count) {
  const out = [];
  const walk = set => { for (const p of set) { if (out.length >= count) return; if (p.end <= from) continue; p.lords.length === level ? out.push(p) : walk(E.subPeriods(p)); } };
  walk(maha); return out;
}
export function ymd(jdA, jdB, tz) { // calendar difference
  const a = E.fromJD(jdA, tz), b = E.fromJD(jdB, tz), sec = t => t.h * 3600 + t.min * 60 + t.s;
  let y = b.y - a.y, m = b.m - a.m, d = b.d - a.d - (sec(b) < sec(a) ? 1 : 0);
  if (d < 0) { m--; d += new Date(Date.UTC(b.y, b.m - 1, 0)).getUTCDate(); } if (m < 0) { y--; m += 12; }
  return { y, m, d };
}
// Lagna dasa: Moon longitude equivalent to the running Vimshottari moment -> nearest time the transiting Moon stands there -> ascendant lords then.
export function lagnaDasa(maha, jd, lat, lon, opt) {
  const p = maha.find(x => jd >= x.start && jd < x.end); if (!p) return null;
  const i = E.DASHA.findIndex(d => d[0] === p.lords[0]), f = (jd - p.start) / (p.end - p.start);
  const c = [0, 1, 2].map(k => (i + 9 * k + f) * 360 / 27).flatMap(L => { const t = E.findLongitude('Moon', L, jd - 14, { days: 29 }, opt); return t ? [{ L, t }] : []; });
  const best = c.sort((a, b) => Math.abs(a.t - jd) - Math.abs(b.t - jd))[0], asc = E.cusps(best.t, lat, lon, opt)[0];
  return { moon: best.L, time: best.t, vims: E.runningDasha(maha, jd, 5).at(-1).lords, lords: E.lordChain(asc.lon, 6) };
}
