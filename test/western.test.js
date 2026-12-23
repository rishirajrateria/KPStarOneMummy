// Every cell of two aspect tables photographed from the desktop program. Longitudes are relative to the Sun.
import test from 'node:test'; import assert from 'node:assert/strict'; import * as A from '../js/astro.js';
const P = { Sun: [0, .98], Moon: [-112.7, 13], Mars: [-1.85, .7], Mercury: [-.35, 1.2], Jupiter: [-62.54, .1], Venus: [-3.3, 1.25], Saturn: [44.57, .05], Rahu: [-40.4, -.05], Ketu: [139.6, -.05], Uranus: [9.07, .05], Neptune: [7.9, .03], Pluto: [-45.5, .03] };
const pl = Object.entries(P).map(([name, [lon, speed]]) => ({ name, lon, speed })), C = [99.4, 131.95, 158.34, 182.85, 209.25, 241.12, 279.4, 311.95, 338.34, 2.85, 29.25, 61.12].map(lon => ({ lon }));
const K = { Conjunction: 'C', Sextile: '6', Trine: '3', Square: '4', Opposition: 'O', Quintile: '5', Tredecile: 'T', 'Bi-quintile': 'B', Quincunx: 'X', Sesquiquadrate: 'S', 'Degree 162': 'D', 'Semi-Square': 's', 'Degrees 54': 'd', 'Semi-quintile': 'q', 'Quin-decile': 'k', Vigintile: 'v', 'Semi-sextile': 'x', '': '.' };
const grid = (rows, f) => rows.map(f).map(r => r.map(a => K[a.name]).join(''));
test('natal planets to natal planets', () => assert.deepEqual(grid([C[0], ...pl], r => pl.map(c => A.western(r, c))),
  ['....D.6..44B', 'C.CC6C....Cs', '.C......T33.', 'C.CC6......s', 'C.CC6......s', '....C.......', 'CT..6C.q....', 's.ssT.C44qq4', '.5..k.4CO...', '..B..B4OC..O', '.3..5....CC6', 'C3..5....CCd', '....v.4.O..C']));
test('natal planets to natal cusps', () => assert.deepEqual(grid(pl, p => C.map(c => A.western(c, p))),
  ['...O.3...Cx6', '.34....643BO', '.SDO.3....x6', '.S.O.3....x6', 'D..34....643', '.SDO.3.....6', '64....34...v', '.O......vs..', '..vs...O....', '43XO..4....d', '43XO..4....d', 'BO......k..T']));
