// The horoscope page.
import * as E from './engine.js'; import * as A from './astro.js';
import { S, fD, fT, fN, gmt, opt, placeTz, MONTHS, DAYS, TYPES } from './state.js';
import { esc, p3, p2, pn, s3, sn, t, ROMAN, deg, deg2, degFull, south, north, east } from './draw.js';

// name: [left, middle, right, body]
export const STYLES = {
  bhav: ['Chart Classic-Bhav Chalit', 'south', 'nbhav', 'ntbhav', 'comb'], tbhav: ['Chart Classic-Transit Planets in Natal Bhav', 'south', 'ntbhav', 'ntrasi', 'comb'], trasi: ['Chart Classic-Transit(Rasi)', 'south', 'nlagna', 'ntrasi', 'comb'], tb: ['Chart Classic-Transit(Bhav)', 'south', 'nbhav', 'ntb', 'comb'], nav: ['Chart Classic-Navamsa', 'south', 'nlagna', 'nnav', 'comb'], prana: ['Chart Classic-Prana Lord', 'south', 'nlagna', 'ntrasi', 'prana'],
  allsouth: ['Chart Classic-All South', 'south', 'stransit', 'snav', 'comb'], eastern: ['Chart Classic-Eastern', 'south', 'east', 'stsmall', 'comb'],
  nkp: ['Chart North with KP Significators', 'nlagna', 'nbhav', 'ntrasi', 'kp'], nnav: ['Chart North with Navamsa kundli', 'nlagna', 'nnav', 'ntrasi', 'comb'], ncomb: ['Chart North with combined Significators', 'nlagna', 'nbhav', 'ntbhav', 'comb'],
  stcomb: ['Chart South, Transit & combined Significators', 'south', 'stransit', 'ntbhav', 'comb'], snavc: ['Chart South, Navamsa & combined Significators', 'south', 'snavbig', 'stsmall', 'comb'], sbhav: ['Chart South, Bhav-Chalit & combined Significators', 'south', 'sbhav', 'stsmall', 'comb'], ecomb: ['Chart Eastern & combined Significators', 'east', 'ebhav', 'stsmall', 'comb'],
};
const isNode = n => n === 'Rahu' || n === 'Ketu', retro = p => p.retro && !isNode(p.name);
const cusplabel = i => i ? ROMAN[i] : 'ASC';
export function southItems(c, { cusps = true, fortuna = true } = {}) {
  const x = c.planets.map(p => ({ sign: p.sign, lon: p.lon, cls: retro(p) ? 'm' : '', text: `${p3(p.name)} &nbsp;${deg(p.lon)}${retro(p) ? ' ®' : ''}` }));
  if (fortuna && c.fortuna) x.push({ sign: c.fortuna.sign, lon: c.fortuna.lon, text: `${p3('Fortuna')} &nbsp;${deg(c.fortuna.lon)}` });
  if (cusps) c.cusps.forEach((k, i) => x.push({ sign: k.sign, lon: k.lon, cls: i ? 'r' : 'b', text: `${cusplabel(i)} &nbsp;${deg(k.lon)}${i === 9 ? ' (MC)' : ''}` }));
  return x;
}
const place = d => [d.city, d.state].filter(Boolean).map(esc).join(', ');
const dm = (x, a, b) => degFull(Math.abs(x)).replace('°', ` ${x < 0 ? b : a}`);
export function centre() {
  const d = S.data, x = E.fromJD(S.jd, S.tz), age = A.ymd(S.natal, Math.max(S.natal, S.transitJd), S.tz);
  return `<b>${esc(d.name || 'Unnamed')}</b>${d.parent ? `<span>${d.sex === 'F' ? 'Daughter' : 'Son'} of ${esc(d.parent)}</span>` : ''}<br><span>Date: ${x.d} ${MONTHS[x.m - 1]}, ${x.y}, ${DAYS[x.wd]}</span><span>Time of chart: ${x.h}: ${x.min}: ${x.s} ${gmt(S.tz)}</span>${d.type === 'horary' ? `<span>Horary Question No.: ${d.qno}${d.scale > 249 ? ' of ' + d.scale : ''}</span>` : ''}${d.rotate > 1 ? `<b class="r">House ${d.rotate} as Lagna</b>` : ''}<span>${place(d)}</span><span>${ayaName()}: ${degFull(S.chart.ayanamsa)}</span><span>LAT- ${dm(d.lat, 'N', 'S')}, LON- ${dm(d.lon, 'E', 'W')}</span><span>(Age: ${age.y} Yrs. ${age.m} months)</span>`;
}
export const ayaName = () => Object.entries(E.AYANAMSAS).find(a => a[1] === opt().ayanamsa)?.[0] ?? 'Ayanamsa';
const s2 = i => ['Ar', 'Ta', 'Ge', 'Cn', 'Le', 'Vi', 'Li', 'Sc', 'Sg', 'Cp', 'Aq', 'Pi'][i];
const mini = p => ({ text: p2(p.name), cls: retro(p) ? 'm' : '' });
const withF = c => [...c.planets, c.fortuna].filter(Boolean);
export function northRasi(c, asc = c.cusps[0].sign, sign = p => p.sign) { return north(Array.from({ length: 12 }, (_, i) => ({ sign: (asc + i) % 12, planets: withF(c).filter(p => sign(p) === (asc + i) % 12).map(p => ({ text: p3(p.name), cls: retro(p) ? 'm' : '' })) }))); }
function northBhav(cusps, planets, label, curved, long) {
  return north(cusps.map((k, i) => ({ sign: k.sign, label: label ? `${ROMAN[i]}: ${s3(k.sign)}: ${Math.floor(k.lon % 30)}°${Math.floor(k.lon % 1 * 60)}'` : '', planets: planets.filter(p => E.houseOf(p.lon, cusps) === i + 1).map(p => ({ ...mini(p), text: long ? `${p2(p.name)}:${Math.floor(p.lon % 30)}${s2(p.sign)}` : p2(p.name) })) })), { curved });
}
const navItems = (c, n = 9) => { const f = p => A.varga(p.lon, n); return [...c.planets.map(p => ({ sign: f(p), lon: p.lon, text: p3(p.name), cls: retro(p) ? 'm' : '' })), { sign: A.varga(c.cusps[0].lon, n), lon: -1, text: 'ASC', cls: 'b' }]; };
export const vargaSouth = (c, n) => south(navItems(c, n), `<b>${n > 1 ? 'D-' + n : ''} ${A.VARGA_NAMES[n] ?? ''}</b>`, 'small');
export const vargaNorth = (c, n) => northRasi({ ...c, fortuna: null }, A.varga(c.cusps[0].lon, n), p => A.varga(p.lon, n));
function charts() {
  const c = S.chart, T = S.transit, tl = t('Transit Chart');
  const tmid = `<b>Transit Cusp</b><span>Rasi Chart</span><span>Date: ${fD(T.jd, S.ttz)}</span><span>Chart Time: ${fT(T.jd, S.ttz)}</span><span>Place - ${esc(S.prefs.place.city)}</span><span>Transit Ayanamsa: ${degFull(T.ayanamsa)}</span>`;
  const signs = (pl, f) => Array.from({ length: 12 }, (_, s) => pl.filter(p => f(p) === s).map(mini));
  return {
    south: () => [t(TYPES[S.data.type]), south(southItems(c), centre(), 'fill')], nlagna: () => [t('Lagna Chart'), northRasi(c)], nbhav: () => [t('Bhav-Chalit Chart'), northBhav(c.cusps, withF(c), true, false, true)],
    ntbhav: () => ['Transit Planets in Natal Bhava', northBhav(c.cusps, T.planets, false, true)], ntrasi: () => [tl, north(Array.from({ length: 12 }, (_, i) => { const s = (T.cusps[0].sign + i) % 12; return { sign: s, planets: withF(T).filter(p => p.sign === s).map(mini) }; }))], ntb: () => ['Transit Bhav Chart', northBhav(T.cusps, T.planets, false, true)],
    nnav: () => [t('Navamsa Chart'), vargaNorth(c, 9)], stransit: () => [tl, south(southItems(T, { fortuna: false }), tmid)], stsmall: () => [tl, south([...T.planets.map(p => ({ sign: p.sign, lon: p.lon, text: p3(p.name), cls: retro(p) ? 'm' : '' })), { sign: T.cusps[0].sign, lon: -1, text: 'ASC', cls: 'b' }], '<b>Transit</b>', 'small')],
    snav: () => [t('Navamsa Chart'), vargaSouth(c, 9)], snavbig: () => [t('Navamsa Chart'), south(navItems(c), '<b>Navamsa</b>')],
    sbhav: () => [t('Bhav-Chalit Chart'), south([...withF(c).map(p => ({ ...p, cs: c.cusps[p.house - 1].sign })).map(p => ({ sign: p.cs, lon: p.house * 400 + E.norm(p.lon - c.cusps[p.house - 1].lon), cls: retro(p) ? 'm' : '', text: `${p3(p.name)} ${p.house}` })), ...c.cusps.map((k, i) => ({ sign: k.sign, lon: (i + 1) * 400 - 1, cls: i ? 'r' : 'b', text: `${cusplabel(i)} ${deg(k.lon)}` }))], '<b>Bhav-Chalit</b><span>Planet and the house it occupies</span>')],
    east: () => ['Eastern Chart', east(signs(withF(c), p => p.sign), c.cusps[0].sign)], ebhav: () => ['Eastern Bhav Chart', east(signs(withF(c), p => (c.cusps[0].sign + p.house - 1) % 12), c.cusps[0].sign)],
  };
}
const lords = (p, n = 4) => [['y', p.signLord], ['st', p.starLord], ['s', p.subLord], ['l', p.subSubLord]].slice(0, n).map(([k, v]) => `<td class="${k}">${p3(v)}</td>`).join('');
const LH = n => ['SignLord', 'StarLord', 'SubLord', 'SSL'].slice(0, n).map(h => `<th>${t(h)}</th>`).join('');
const cn = a => a.map(h => ROMAN[h - 1] === 'I' ? 'ASC' : ROMAN[h - 1]).join(' '), names = (a, f = p3) => a.map(f).join(' ');
export function rpTable() {
  const c = S.chart, T = S.transit;
  const row = (label, r, ch) => {
    const m = A.by(ch), ret = n => m[n] && retro(m[n]), col = n => { const a = ret(m[n].starLord), b = ret(m[n].subLord); return a && b ? 'm' : a ? 'r' : b ? 'b' : ''; };
    const all = [r.dayLord, r.moon.signLord, r.moon.starLord, r.moon.subLord, r.asc.signLord, r.asc.starLord, r.asc.subLord], cell = (n, k) => `<td class="${k} ${col(n)}">${p2(n)}</td>`;
    return `<tr><td>${label}</td>${cell(r.dayLord, 'l')}${cell(all[1], 'y')}${cell(all[2], 'st')}${cell(all[3], 's')}${cell(all[4], 'y')}${cell(all[5], 'st')}${cell(all[6], 's')}<td class="l">${['Rahu', 'Ketu'].filter(n => all.includes(m[n].signLord)).map(n => `<span class="${col(n)}">${p2(n)}</span>`).join(' ')}</td></tr>`;
  };
  return `<div class="rp"><span class="r">${t('Ruling Pl.')}:</span> Red=STL(R), Blue=SBL(R), Magenta=both retro.<table class="t"><tr><th rowspan="2">Chart<br>Type</th><th rowspan="2" class="l">Day<br>Lord</th><th colspan="3">MON</th><th colspan="3">${S.data.type === 'horary' ? 'TmAsc' : 'Asc'}</th><th rowspan="2" class="l">Nodes</th></tr><tr><td class="y">RL</td><td class="st">STL</td><td class="s">SL</td><td class="y">RL</td><td class="st">STL</td><td class="s">SL</td></tr>${row('Natal', S.rpN, c)}${row('Transit', S.rpT, T)}</table><span class="b">Transit RPs @: ${esc(S.prefs.place.city)} on ${fD(T.jd, S.ttz)}, ${fT(T.jd, S.ttz)}</span></div>`;
}
export function detailTables(kp) {
  const c = S.chart, PL = [...E.PLANETS];
  const rows = PL.map(n => { const p = A.by(c)[n], r = A.planetRow(c, p); const sig = r.signif.join(' '); return `<tr><td class="${retro(p) ? 'm' : ''}">${pn(n)} ${r.selfStar ? '#' : ''}${r.noneInStar ? '*' : ''}</td><td>${s3(p.sign)}</td><td>${deg2(p.lon)}</td>${lords(p)}${kp ? `<td class="gr">${r.own.join(' ')}</td><td>${r.occ}</td><td>${r.subOf.join(' ')}</td><td>${r.starOf.join(' ')}</td><td>${sig}</td>` : `<td class="gr">${sig}</td><td>${r.own.join(' ')}</td><td>${r.occ}</td><td>${r.subOf.join(' ')}</td><td>${r.starOf.join(' ')}</td>`}<td>${names(r.aspBy)}</td><td>${[cn(r.aspToCusps), names(r.aspToPlanets)].filter(Boolean).join(' ')}</td></tr>`; }).join('');
  const cr = c.cusps.map((k, i) => { const h = c.houses[i], all = `<td class="${kp ? '' : 'gr'}">${names([...new Set([...h.A, ...h.B, ...h.C, ...h.D])], p2)}</td>`, abcd = `<td class="${kp ? 'gr' : ''}">${names(h.A)}</td><td>${names(h.B)}</td><td>${names(h.C)}</td><td>${names(h.D)}</td>`; return `<tr><td>Cusp ${ROMAN[i]}</td><td>${s3(k.sign)}</td><td>${deg2(k.lon)}</td>${lords(k)}${kp ? abcd + all : all + abcd}<td>${names(A.cuspAspBy(c, i))}</td></tr>`; }).join('');
  const four = '<th>Cusp Lord</th><th>OCCU</th><th>SubLord of</th><th>StarLord of</th>', sg = `<th>${t('Significators')}</th>`, ab = "<th>A-Planet's STL in Cusp</th><th>B-OCCU</th><th>C-In CL's Star</th><th>D-Lord</th>";
  return `<h2>Planets and Cusps Details-Natal and Significators</h2><table class="t full"><tr><th>${t('PLANETS')}</th><th>${t('Sign')}</th><th>${t('Degrees')}</th>${LH(4)}${kp ? four + sg : sg + four}<th>Conjunct/Asp By</th><th>Asp To</th></tr>${rows}</table><table class="t full" style="margin-top:7px"><tr><th>${t('CUSPS')}</th><th>${t('Sign')}</th><th>${t('Degrees')}</th>${LH(4)}${kp ? ab + sg : sg + ab}<th>Asp By</th></tr>${cr}</table>`;
}
export const NADI_ORDER = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];
export function nadiTable() {
  const c = S.chart, m = A.by(c); let h = '';
  for (let i = 0; i < 9; i += 3) { const g = NADI_ORDER.slice(i, i + 3), r = (l, f, th) => `<tr>${th ? `<th>${l}</th>` : `<td>${l}</td>`}${g.map(n => th ? `<th>${f(n)}</th>` : `<td>${f(n)}</td>`).join('')}</tr>`, L = k => n => `${p3(m[n][k])}- ${A.nadi(c, m[n][k]).join(', ')}`;
    h += r('Planet', p3, 1) + r('Significator', n => A.nadi(c, n).join(', ')) + r('Star Lord', L('starLord')) + r('SubLord', L('subLord')) + r('SubSubLord', L('subSubLord')); }
  return `<h2>${t('Nadi Significators')}</h2><table class="t nadi">${h}</table>`;
}
const transitPlanets = natal => `<table class="t"><tr><th>${t('PLANETS')}</th><th>${t('Sign')}</th><th>${t('Degrees')}</th>${LH(natal ? 3 : 4)}${natal ? '<th>Cusp(N)</th>' : ''}</tr>${S.transit.planets.map(p => `<tr><td class="${retro(p) ? 'm' : ''}">${pn(p.name)}</td><td>${s3(p.sign)}</td><td>${deg2(p.lon)}</td>${lords(p, natal ? 3 : 4)}${natal ? `<td>${E.houseOf(p.lon, S.chart.cusps)}</td>` : ''}</tr>`).join('')}</table>`;
const transitCusps = () => `<table class="t"><tr><th>${t('CUSPS')}</th><th>${t('Sign')}</th><th>${t('Degrees')}</th>${LH(4)}</tr>${S.transit.cusps.map((k, i) => `<tr><td>Cusp ${ROMAN[i]}</td><td>${s3(k.sign)}</td><td>${deg2(k.lon)}</td>${lords(k)}</tr>`).join('')}</table>`;
export const dasaBalance = () => { const b = A.ymd(S.jd, S.maha[0].end, S.tz); return `${b.y} Years ${b.m} Months ${b.d} Days`; };
export function dasaTable() {
  const L = S.prefs.dasaLevel, from = S.dasaFrom ?? S.transitJd, list = A.dashaList(S.maha, L, Math.max(from, S.jd), 20), now = S.transitJd;
  return `<h2 style="font-size:14px">${t('Dasa Balance')}: ${p3(S.maha[0].lords[0])} ${dasaBalance()}</h2><table class="das"><tr><th>Dasa Start</th>${(S.prefs.names === 'north' ? ['Maha', 'Antar', 'Pratyan', 'Sook.', 'Prana'] : ['Dasa', 'Bhukti', 'Antra', 'Sook.', 'Prana']).slice(0, L).map(x => `<th>${x}</th>`).join('')}<th>Dasa End</th></tr>${list.map(p => `<tr class="${now >= p.start && now < p.end ? 'now' : ''}"><td>${fN(p.start, S.tz)}</td>${p.lords.map(l => `<td>${p3(l)}</td>`).join('')}<td>${fN(p.end, S.tz)}</td></tr>`).join('') || '<tr><td>Outside the 120-year cycle</td></tr>'}</table>`;
}
export const fiveLevels = (list, label) => `<table class="t"><tr><th>${label}</th><th>${t('Sign')}</th><th>${t('Degrees')}</th><th>SignLord</th><th>StarLord</th><th>SubLord</th><th>SubSubLord</th><th>Sookshma</th><th>Prana</th></tr>${list.map(([n, p]) => `<tr><td>${n}</td><td>${s3(p.sign)}</td><td>${deg2(p.lon)}</td><td class="y">${p3(p.signLord)}</td>${E.lordChain(p.lon, 5).map((l, i) => `<td class="${['st', 's', 'l', '', ''][i]}">${p3(l)}</td>`).join('')}</tr>`).join('')}</table>`;
export const levelRows = c => [...c.planets.map(p => [pn(p.name), p]), ...c.cusps.map((k, i) => ['Cusp ' + ROMAN[i], k])];
function nodesNote() {
  const c = S.chart; return `<div class="keys"># - Planet in self Star, &nbsp; * - Has no planet in its Star${['Rahu', 'Ketu'].map(n => { const a = A.nodeAgents(c, n), l = a.signLord; return `<br>${n} also represents: Cusps - ${[...new Set([...A.owns(c, l), A.occupies(c, l)])].join(' ')} &nbsp;Planets - ${names([...new Set([...a.conj, ...a.asp, A.by(c)[n].starLord, l])])}`; }).join('')}</div>`;
}
const notes = () => `<fieldset><legend>Astrologer's Notes</legend><textarea id="notes" aria-label="Astrologer's notes" placeholder="Saved with the chart">${esc(S.data.notes)}</textarea></fieldset>${S.prefs.consultant ? `<div>Consultant: <b>${esc(S.prefs.consultant)}</b></div>` : ''}`;
function page1() {
  const [, a, b, c, body] = STYLES[S.prefs.style] ?? STYLES.bhav, all = charts(), box = k => { const [h, x] = all[k](); return `<div><h2>${h}</h2>${x}</div>`; }, last = all[c]();
  const head = `<div class="heads">${box(a)}${box(b)}<div><h2>${last[0]}</h2>${last[1]}${rpTable()}</div></div>`;
  if (body === 'prana') return `${head}<h2>Sign-Star-Sub-Prana Lords, Natal and Transit</h2><div class="grid2">${fiveLevels(levelRows(S.chart), 'NATAL')}${fiveLevels(levelRows(S.transit), 'TRANSIT')}</div>${notes()}`;
  const low = body === 'kp' ? `<div class="below"><div><h2>Planets and Cusps Details-Transit</h2>${transitPlanets(false)}</div><div><h2>&nbsp;</h2>${transitCusps()}</div><div>${dasaTable()}</div></div>${nodesNote()}` : `<div class="below"><div><h2>Planets Details-Transit</h2>${transitPlanets(true)}${nodesNote()}</div><div>${nadiTable()}</div><div>${dasaTable()}</div></div>`;
  return head + detailTables(body === 'kp') + low + notes();
}
export function dasaPage() { // whole Vimshottari cycle to bhukti level
  return `<h2>Vimshottari Dasa - ${esc(S.data.name)}</h2><p>${t('Dasa Balance')}: ${pn(S.maha[0].lords[0])} ${dasaBalance()}</p><div class="grid3">${S.maha.map(m => `<table class="t full"><tr><th colspan="2" class="y">${pn(m.lords[0])} &nbsp;upto ${fN(m.end, S.tz)}</th></tr>${E.subPeriods(m).filter(b => b.end > S.jd).map(b => `<tr><td>${p3(m.lords[0])}-${p3(b.lords[1])}</td><td>${fN(Math.max(b.start, S.jd), S.tz)} to ${fN(b.end, S.tz)}</td></tr>`).join('')}</table>`).join('')}</div>`;
}
export function avTable() {
  const a = A.ashtakavarga(S.chart); return `<table class="t"><tr><th>Planet</th>${E.SIGNS.map((_, i) => `<th>${s3(i)}</th>`).join('')}<th>Total</th></tr>${a.rows.map(r => `<tr><td>${pn(r.name)}</td>${r.r.map(v => `<td>${v}</td>`).join('')}<td>${r.r.reduce((x, y) => x + y)}</td></tr>`).join('')}<tr><th>Sarva</th>${a.total.map(v => `<th>${v}</th>`).join('')}<th>${a.total.reduce((x, y) => x + y)}</th></tr></table>`;
}
const page3 = () => `<h2>Divisional Charts</h2><div class="grid3">${[1, 2, 3, 4, 7, 9, 10, 12, 30].map(n => (['nkp', 'nnav', 'ncomb'].includes(S.prefs.style) ? `<div><b>D-${n} ${A.VARGA_NAMES[n]}</b>${vargaNorth(S.chart, n)}</div>` : vargaSouth(S.chart, n))).join('')}</div><h2>Ashtakavarga</h2>${avTable()}`;
export const PAGES = 3;
export const pageHTML = n => [page1, dasaPage, page3][n - 1]();
