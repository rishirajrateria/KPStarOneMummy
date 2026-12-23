// Checks against output published in screenshots of an established KP desktop program.
import test from 'node:test'; import assert from 'node:assert/strict'; import * as E from '../js/engine.js'; import * as A from '../js/astro.js';
await E.init();
const D = (d, m, s = 0) => d + m / 60 + s / 3600, ab = n => n === 'Moon' ? 'MON' : n.slice(0, 3).toUpperCase();
const arc = (got, want, tol, m) => assert.ok(Math.abs(E.norm(got - want + 180) - 180) * 3600 <= tol, `${m}: ${((E.norm(got - want + 180) - 180) * 3600).toFixed(2)}" off`);
const at = (y, m, d, h, mi, s) => E.toJD(y, m, d, D(h, mi, s), 5.5);
const pune = E.chart({ jd: at(2020, 12, 1, 19, 9, 32), lat: D(18, 31), lon: D(73, 51) }, { geocentricLat: false }); // this one was cast with geographic latitude
const jun = E.chart({ jd: at(2021, 6, 17, 17, 9, 15), lat: D(28, 31, 53), lon: D(77, 17, 49) });
const may = E.chart({ jd: at(2021, 5, 16, 22, 24, 45), lat: D(28, 32, 53), lon: D(77, 18, 49), horary: 176 });
const cols = { pune: [[pune], '225 45 49.79/58 49 57.76/353 6 45.36/215 32 19.15/272 11 58.4/198 21 11.89/274 23 53.12/56 24 36.91/236 24 36.91/13 26 19.38/324 6 20.14/269 13 25.37', '64 3 23.59/88 46 53.4/114 51 9.29/144 37 57.85/178 11 44.7/212 21 24.88'],
  jun: [[jun], '62 26 20.08/143 54 32.08/99 35 3.97/53 6 46.86/308 6 7.67/84 8 47.38/288 57 11.62/45 55 22.05/225 55 22.05/19 9 58.99/329 6 53.52/272 11 5.13', '214 55 5.74/245 2 40.49/278 0 50.9/312 13 34.13/344 4 15.98/11 22 53.75'],
  may: [[may], '31 58 26.41/85 45 32.38/80 4 2.68/53 51 38.2/306 13 58.07/45 17 55.86/289 24 55.64/47 36 23.77/227 36 23.77/17 31 26.41/328 42 22.55/272 39 31.79', '253 20 0/288 32 49.25/325 51 40.63/359 8 7.09/26 28 12.45/50 4 5.35'] };
for (const [k, [[c], P, C]] of Object.entries(cols)) test(`${k}: planets and cusps within 2.5 arc-seconds`, () => {
  P.split('/').forEach((x, i) => arc(c.planets[i].lon, D(...x.split(' ').map(Number)), 2.5, c.planets[i].name));
  C.split('/').forEach((x, i) => arc(c.cusps[i].lon, D(...x.split(' ').map(Number)), 2.5, 'cusp ' + (i + 1)));
});
test('planet significators', () => {
  const s = c => E.GRAHAS.map(n => A.planetRow(c, A.by(c)[n]).signif.join(' ')).join('/');
  // Order is Sun Moon Mars Mercury Jupiter Venus Saturn Rahu Ketu
  assert.equal(s(jun), '9 7 1 6 10/8 10 7 12 9/3 9 4 1 6/10 7 9 8 11/7 3 2 5/3 8 2 5 7 12/10 3 9 4/10 7 9/3 1 4');
  assert.equal(s(may), '5 9/2 7 1 4 8/2 7 1 4 5 12/7 6 5 12 10/7 2 5 12 1 4/7 5 8 6 11/7 2 8 3/7 5 8/6 11 7 10');
});
test('house significators', () => {
  const h = i => { const x = jun.houses[i - 1]; return ['A', 'B', 'C', 'D'].map(k => x[k].map(ab).sort().join(' ')).join('/'); };
  assert.equal(h(1), '/KET/SUN/MAR'); assert.equal(h(3), 'KET MAR VEN/JUP SAT/KET MAR/SAT'); assert.equal(h(7), 'JUP/MER RAH SUN/MON/VEN'); assert.equal(h(10), 'MER RAH SAT/MON//SUN');
});
test('Hindu aspects', () => {
  const s = c => E.PLANETS.map(n => { const r = A.planetRow(c, A.by(c)[n]); return r.aspToCusps.join(' ') + '|' + r.aspToPlanets.map(ab).join(' '); }).join('/');
  assert.equal(s(jun), '2|/4|NEP/3 4 12|JUP PLU/|KET/8 10 12|SUN/|/5 12|/|/|/12|/|MON/9|MAR');
  assert.equal(s(may), '11|/|PLU/1 2|SAT/12|KET/7 10|/12|KET/8 11|/|/|/|/9|/|MON');
});
test('nadi significators', () => {
  const s = c => ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'].map(n => A.nadi(c, n)).join('/');
  assert.equal(s(jun), '1,6,7,8,9,11/7,8,12/7,10/9,10/1,6,9/7,8,11,12/2,3,5/3,4/7,8,11');
  assert.equal(s(may), '5,6,7,9,10,11,12/5,6,11/5,9/7,8/5,7,12/5,6,7,10,11/1,2,4/2,3/6,7,10');
});
test('dasha dates', () => {
  const m = E.dasha(A.by(pune).Moon.lon, pune.jd), b = A.ymd(pune.jd, m[0].end, 5.5); assert.deepEqual([b.y, b.m, b.d], [4, 1, 10]);
  const near = (jd, w, tol = 1 / 24) => assert.ok(Math.abs(jd - w) < tol, `${(jd - w) * 24} h`);
  near(m[0].end, at(2025, 1, 11, 23, 27, 47)); near(m[1].end, at(2043, 1, 12, 8, 13, 23)); near(E.subPeriods(m[1])[4].end, at(2036, 7, 31, 12, 41, 3));
});
test('ruling planets', () => { const r = E.rulingPlanets(jun.jd, jun.lat, jun.lon, 5.5); assert.deepEqual([r.dayLord, r.moon.signLord, r.moon.starLord, r.moon.subLord, r.asc.signLord, r.asc.starLord, r.asc.subLord].map(ab), ['JUP', 'SUN', 'VEN', 'SAT', 'MAR', 'SAT', 'SAT']); });
test('panchang, Pune 9 Dec 2020', () => {
  const p = A.panchang(at(2020, 12, 9, 5, 30, 0), pune.lat, pune.lon, 5.5), sec = (a, b, t, n) => assert.ok(Math.abs(a - b) * 86400 < t, `${n} ${(a - b) * 86400}s`);
  assert.deepEqual([p.tithiNo, p.paksha, p.star, p.pada, p.yoga, p.karana], [9, 'Krishna', 'Uttara Phalguni', 3, 'Ayushman', 'Gara']);
  sec(p.tithiEnd, at(2020, 12, 9, 15, 17, 56), 60, 'tithi'); sec(p.starEnd, at(2020, 12, 9, 12, 33, 59), 900, 'star'); sec(p.sunrise, at(2020, 12, 9, 6, 55, 26), 120, 'rise'); sec(p.sunset, at(2020, 12, 9, 17, 58, 16), 120, 'set');
});
test('event finder: Moon to 188.66681', () => { const t = E.findLongitude('Moon', 188.66680555, at(2020, 12, 2, 0, 0, 0)); assert.ok(Math.abs(t - at(2020, 12, 11, 11, 55, 54)) * 86400 < 30, String((t - at(2020, 12, 11, 11, 55, 54)) * 86400)); });
test('horary sookshma list', () => { const h = E.horaryTable(19689)[11578 - 1]; assert.deepEqual(h.lords.map(ab), ['JUP', 'MAR', 'SUN', 'VEN']); arc(h.from, D(211, 15, 43), 1, 'from'); });
test('ascendant sub-sub changes', () => { const t = E.transits('Asc', 'subsub', at(2020, 12, 1, 19, 8, 0), at(2020, 12, 1, 19, 14, 0), pune); assert.ok(Math.abs(t[0].jd - at(2020, 12, 1, 19, 8, 38)) * 86400 < 2); assert.equal(ab(t[0].subSubLord), 'JUP'); });
test('ashtakavarga totals and yoni symmetry', () => {
  const a = A.ashtakavarga(pune); assert.deepEqual(a.rows.map(r => r.r.reduce((x, y) => x + y)), [48, 49, 39, 54, 56, 52, 39]);
  A.YONI_PTS.forEach((r, i) => { assert.equal(r.length, 14); [...r].forEach((v, j) => assert.equal(v, A.YONI_PTS[j][i], `${i},${j}`)); });
});
test('navamsa from the reference chart', () => assert.deepEqual(E.PLANETS.slice(0, 9).map(n => A.varga(A.by(may)[n].lon, 9)), [9, 2, 6, 4, 7, 1, 2, 2, 8].map((x, i) => A.varga(A.by(may)[E.PLANETS[i]].lon, 9))));
test('returns', () => { const j = jun.jd, s = A.solarReturn(j, 2025, 5.5); arc(E.position(s, 'Sun').lon, A.by(jun).Sun.lon, 1, 'sun'); assert.ok(A.tithiReturn(j, 2025, 5.5)); });
