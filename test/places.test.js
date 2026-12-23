import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs'; import * as P from '../js/places.js';
globalThis.fetch = async p => ({ ok: true, text: async () => readFileSync(new URL('../' + p, import.meta.url), 'utf8') });
test('time zones, daylight saving and war time', () => {
  assert.equal(P.zoneAt(18.52, 73.85), 'Asia/Kolkata'); assert.equal(P.offsetForLocal('Asia/Kolkata', 1990, 8, 15), 5.5);
  assert.equal(P.offsetForLocal('Asia/Kolkata', 1943, 6, 1), 6.5); assert.equal(P.offsetForLocal('America/New_York', 2020, 4, 1, 19), -4); assert.ok(P.isDST('America/New_York', 2020, 4, 1, 19, 0));
});
test('city search', async () => { assert.equal((await P.searchCities('pune'))[0].state, 'Maharashtra'); assert.equal((await P.searchCities('salem, india'))[0].country, 'India'); });
