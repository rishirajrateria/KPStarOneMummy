import test from 'node:test'; import assert from 'node:assert/strict'; import * as E from '../js/engine.js';
await E.init();
const near = (a, b, tol, m) => assert.ok(Math.abs(a - b) < tol, `${m ?? ''} ${a} vs ${b}`);
const jd = E.toJD(1990, 8, 15, 10.5, 5.5), D = { jd, lat: 28.6139, lon: 77.209 };
test('julian day and round trip', () => { near(E.toJD(2000, 1, 1, 12), 2451545, 1e-9); const t = E.fromJD(jd, 5.5); assert.deepEqual([t.y, t.m, t.d, t.h, t.min, t.s, t.wd], [1990, 8, 15, 10, 30, 0, 3]); });
test('KP ayanamsa', () => near(E.ayanamsa(2451545, { ayanamsa: 5 }), 23.7602, 0.01));
test('249 horary numbers; published boundaries', () => {
  assert.equal(E.HORARY.length, 249); assert.equal(E.dmsInSign(E.HORARY[1].from), `00°46'40"`);
  for (const n of [249, 2193, 19689]) assert.equal(E.horaryTable(n).length, n);
  E.HORARY.forEach(h => assert.equal(Math.floor(h.from / 30 + 1e-9), Math.floor((h.to - 1e-9) / 30)));
});
test('lords at 0 Aries', () => assert.deepEqual(E.lordChain(0), ['Ketu', 'Ketu', 'Ketu', 'Ketu']));
test('horary cusps agree with real cusps when the ascendants match', () => {
  for (const no of [1, 60, 147, 249]) for (const lat of [13, 28.6, 51.5, -33.9]) {
    const cs = E.horaryCusps(no, jd, lat); near(E.norm(cs[0].lon - E.HORARY[no - 1].from + 1), 1, 1e-6);
    let best = 1e9, bt; for (let t = 0; t < 1; t += 1 / 1440) { const d = Math.abs(E.norm(E.cusps(jd + t, lat, 0)[0].lon - cs[0].lon + 180) - 180); if (d < best) { best = d; bt = jd + t; } }
    const real = E.cusps(bt, lat, 0); for (let i = 0; i < 12; i++) near(E.norm(real[i].lon - cs[i].lon + 180), 180, 0.8, `${no} ${lat} h${i + 1}`);
  }
});
test('chart, significators, rotation', () => {
  const c = E.chart(D), r = E.chart({ ...D, rotate: 7 }); assert.equal(c.houses.flatMap(h => h.B).length, 9);
  assert.equal(r.cusps[0].lon, c.cusps[6].lon); near(c.planets[8].lon, E.norm(c.planets[7].lon + 180), 1e-9);
});
test('dasha adds up to 120 years and contains birth', () => {
  const m = E.dasha(E.position(jd, 'Moon').lon, jd); near(m[8].end - m[0].start, 120 * 365.2425, 1e-3);
  const run = E.runningDasha(m, jd); assert.deepEqual(run.slice(0, 4).map(p => p.lords.at(-1)), E.lordChain(E.position(jd, 'Moon').lon, 4));
  near(E.subPeriods(m[0])[8].end, m[0].end, 1e-6);
});
test('day lord changes at sunrise', () => {
  assert.equal(E.rulingPlanets(jd, D.lat, D.lon, 5.5).dayLord, 'Mercury'); assert.equal(E.rulingPlanets(E.toJD(1990, 8, 15, 4, 5.5), D.lat, D.lon, 5.5).dayLord, 'Mars');
});
test('transits', () => {
  assert.ok([12, 13].includes(E.transits('Moon', 'sign', jd, jd + 27.3).length));
  const a = E.transits('Asc', 'sub', jd, jd + 0.99727, D); near(a.length, 249, 2);
  E.transits('Sun', 'sign', jd, jd + 365).forEach(t => near((t.lon + 1) % 30, 1, 1e-4));
});
