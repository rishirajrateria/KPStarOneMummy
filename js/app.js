// Start-up, menus, page and bottom bar.
import * as E from './engine.js'; import * as A from './astro.js';
import { S, savePrefs, nowJD, opt, placeTz, nowData, castChart, saveChart, fDT, iso } from './state.js';
import { STYLES, pageHTML, PAGES } from './sheet.js';
import { deg2, p3, sn, setHindi, esc } from './draw.js';
import * as W from './windows.js';

const $ = s => document.querySelector(s);
export function toast(m) { const e = $('#toast'); e.textContent = m; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 3200); }

// ---- compute and draw
export function show(data, { keep = false } = {}) { // throws if the chart cannot be cast
  const r = castChart(data); S.data = data; Object.assign(S, { chart: r.chart, jd: r.jd, tz: r.tz, natal: r.natal }); if (!keep) { S.page = 1; S.dasaFrom = null; S.dirty = !data.id; }
  refresh();
}
export function refresh(tjd = nowJD()) {
  const o = opt(), pl = S.prefs.place; S.transitJd = tjd; S.ttz = placeTz(pl, tjd);
  S.transit = E.chart({ jd: tjd, lat: pl.lat, lon: pl.lon }, o);
  S.rpN = E.rulingPlanets(S.jd, S.data.lat, S.data.lon, S.tz, o); S.rpT = E.rulingPlanets(tjd, pl.lat, pl.lon, S.ttz, o);
  S.maha = E.dasha(S.chart.planets[1].lon, S.jd, o.yearDays); draw();
}
export function recast() { show(S.data, { keep: true }); }
export function draw() {
  setHindi(S.prefs.lang === 'hi'); $('#loading').hidden = true; const s = $('#sheet'); s.hidden = false;
  s.className = S.prefs.color === 'bw' ? 'bw' : ''; s.innerHTML = pageHTML(S.page);
  $('#apptitle').textContent = `KP Jyotish - [${S.data.name || 'Horoscope'}]`; document.title = `${S.data.name || 'Horoscope'} - KP Jyotish`;
  bar(); fit();
}
const fit = () => { const w = $('#desk').clientWidth, z = Math.min(1.25, Math.max(.55, (w - 4) / 1290)); $('#sheet').style.zoom = z; };
addEventListener('resize', fit);
$('#sheet').addEventListener('input', e => { if (e.target.id === 'notes') { S.data.notes = e.target.value; S.dirty = true; } });
$('#sheet').addEventListener('change', e => { if (e.target.id === 'notes' && S.data.id) save(); });
export function save() { const ok = saveChart(S.data); S.dirty = !ok; toast(ok ? 'Chart saved in this browser' : 'Could not save: browser storage is full or blocked'); }

function bar() {
  const b = $('#bar'); b.hidden = false; const f = S.dasaFrom != null;
  b.innerHTML = `<label><span class="lab">Select Chart Graphics</span><select id="gfx"><option value="color">1-Color Image</option><option value="bw">2-Black &amp; White</option></select></label>
  <button class="btn" id="prev" ${S.page < 2 ? 'disabled' : ''}>&lt;&lt; Previous Page</button><button class="btn" id="next" ${S.page >= PAGES ? 'disabled' : ''}><b>Next Page &gt;&gt;</b></button><button class="btn" id="dn"><b>DasaNavigator</b></button>
  <fieldset><legend>Display Dasa from (date)</legend><label><input type="radio" name="df" value="n" ${f ? '' : 'checked'}> Now</label> <label><input type="radio" name="df" value="d" ${f ? 'checked' : ''}> From date</label> <input type="date" id="dd" aria-label="Dasa from date" value="${iso(S.dasaFrom ?? S.transitJd, S.tz)}"> <button class="btn" id="dgo"><b>Show</b></button></fieldset>
  <fieldset><legend>Select Dasa Level</legend><select id="dl" aria-label="Dasa level">${['Dasa-Bhukti', 'Dasa-Bhukti-Antara', 'Dasa-Bhukti-Antara-Sookshma', 'Dasa-Bhukti-Antara-Sookshma-Prana'].map((x, i) => `<option value="${i + 2}" ${S.prefs.dasaLevel === i + 2 ? 'selected' : ''}>${x}</option>`).join('')}</select></fieldset>`;
  $('#gfx').value = S.prefs.color;
  $('#gfx').onchange = e => { S.prefs.color = e.target.value; savePrefs(); draw(); };
  $('#prev').onclick = () => { S.page--; draw(); }; $('#next').onclick = () => { S.page++; draw(); }; $('#dn').onclick = W.dasaNavigator;
  $('#dd').onchange = () => { b.querySelector('[value=d]').checked = true; };
  $('#dgo').onclick = () => { const v = $('#dd').value.split('-').map(Number); S.dasaFrom = b.querySelector('[value=d]').checked && v.length === 3 ? E.toJD(...v, 0, S.tz) : null; S.page = 1; draw(); };
  $('#dl').onchange = e => { S.prefs.dasaLevel = +e.target.value; savePrefs(); S.page = 1; draw(); };
}

// ---- menus: [label, action, shortcut] | '-' | [label, submenu]
const setStyle = k => () => { S.prefs.style = k; savePrefs(); S.page = 1; draw(); };
const st = k => [STYLES[k][0], setStyle(k), '', () => S.prefs.style === k];
export const printPage = () => { document.body.classList.remove('pw'); print(); };
const MENUS = [
  ['Charts', [['Edit Chart Data', () => W.entry(S.data), 'Ctrl+E'], ['Create New Chart', () => W.entry(), 'Ctrl+N'], ['Open Chart', () => W.openCharts(), 'Ctrl+O'], ['Save Chart', save, 'Ctrl+S'], '-', ['Set Printing Options', () => W.printOptions()], ['Print', () => W.doPrint(), 'Ctrl+P'], ['Generate PDF', () => W.doPrint(true)], '-', ['Export Charts Data', () => W.exportAll()], ['Quick Import all data from Back-up', () => W.importAll(true)], ['Import only Charts from Back-up', () => W.importAll(false)]]],
  ['View Horoscope', [['Charts', () => { S.page = 1; draw(); }], ['Transit Chart', () => W.transitChart()], ['Planets and Cusps', () => W.planetsCusps()], ['KP Significators', () => W.kpSignificators()], ['Show Planet Significator details(ABCD)', () => W.abcd()], ['4-Step Significators', () => W.fourStep()], ['Nadi Significators', () => W.nadi()], ['Fruitful Significators', () => W.fruitful()], '-', ['Vimsottari Dasa Navigator', () => W.dasaNavigator()], ['Lagna Dasa - K. Bhaskaran', () => W.lagnaDasa()], ["Astrologer's Notes", () => W.notes()], '-', ['Divisional Charts (D-1 to D-144)', () => W.vargas()], ['Ashtakavarga', () => W.ashtaka()], ['Aspects (Western)', [['Natal Planet to Natal Planet', () => W.aspects('nn')], ['Natal Planet to Natal Cusp', () => W.aspects('nc')], ['Transit Planet to Natal Planet', () => W.aspects('tn')], ['Transit Planet to Natal Cusp', () => W.aspects('tc')]]], ['All Western Aspects View(Hits)', () => W.allAspects(), 'F2'], ['Angular Distances', () => W.angular()], '-', ['Chart Style', [st('bhav'), st('tbhav'), st('trasi'), st('tb'), st('nav'), st('prana'), '-', st('allsouth'), st('eastern'), '-', st('nkp'), st('nnav'), st('ncomb'), st('stcomb'), st('snavc'), st('sbhav'), st('ecomb')]]]],
  ['Utilities', [['Modify Birth/Chart Time', () => W.adjustTime()], ['Asc. & Moon today (Muhurt)', () => W.muhurt()], ["Today's RPs, Sign-Star-Sub Lords Changes", () => W.todayRPs()], ['Natal Sign-Star-Sub-Prana (Sub Lord 5 Levels)', () => W.five(false)], ['Transit Sign-Star-Sub-Prana (Sub Lord 5 Levels)', () => W.five(true)], ['Horary QNo-Sign-Star-Sub-SS Lords list', () => W.horaryList()], '-', ['House Rotation', () => W.rotation()], ['Event Finder', () => W.eventFinder()], ['Panchang & KP Ephemeris', () => W.ephemeris()], ['Tithi Pravesh(Lunar returns)', () => W.returns('tithi')], ['Varsh Pravesh(Solar returns)', () => W.returns('varsh')], ['Vital Transit Points for month', () => W.vital()], ['Marriage Compatibility', () => W.matching()], '-', ['Add/Edit City data', () => W.cityData()], ['Export of Charts to CSV', () => W.exportCSV()]]],
  ['Options/ Settings', [['Horoscope style', ['bhav', 'nkp', 'allsouth', 'eastern'].map((k, i) => [['Classic', 'North Indian', 'South Indian', 'Eastern'][i], setStyle(k), '', () => S.prefs.style === k])], ['Language', [['English', () => W.language('en'), '', () => S.prefs.lang === 'en'], ['हिन्दी (Hindi)', () => W.language('hi'), '', () => S.prefs.lang === 'hi']]], '-', ['Preferences...', () => W.preferences()], ['Calculation Options', [['This Chart setting', () => W.calcOptions(true)], ['All Charts settings', () => W.calcOptions(false)]]]]],
  ['Open Chart', () => W.openCharts()], ['Cue Cards', () => W.cueCards()], ['Help', [['How to use', () => W.help()], ['About and licences', () => W.about()]]],
];
function buildMenus() {
  const nav = $('#menubar'), close = () => nav.querySelectorAll('.open').forEach(x => x.classList.remove('open'));
  const list = items => { const m = document.createElement('div'); m.className = 'menu'; for (const it of items) {
    if (it === '-') { m.append(document.createElement('hr')); continue; }
    const [label, act, key, on] = it, b = document.createElement('button'); b.innerHTML = `<span>${esc(label)}</span><span>${Array.isArray(act) ? '›' : key ?? ''}</span>`; b.check = on;
    if (Array.isArray(act)) { const d = document.createElement('div'); d.className = 'sub'; d.append(b, list(act)); m.append(d); const place = () => { const x = d.lastElementChild; if (innerWidth <= 760) { x.style.top = ''; return; } x.style.top = '-4px'; const r = x.getBoundingClientRect(); if (r.bottom > innerHeight - 4) x.style.top = -4 - Math.min(r.top - 4, r.bottom - innerHeight + 4) + 'px'; }; d.onmouseenter = place; d.addEventListener('focusin', place); } else { b.onclick = () => { close(); b.blur(); act(); }; m.append(b); }
  } return m; };
  for (const [label, act] of MENUS) {
    const d = document.createElement('div'), b = document.createElement('button'); b.className = 'mb'; b.textContent = label; d.append(b); nav.append(d);
    if (!Array.isArray(act)) { b.onclick = () => { close(); act(); }; continue; }
    d.append(list(act)); const open = () => { close(); d.classList.add('open'); d.querySelectorAll('.menu button').forEach(x => x.check && x.classList.toggle('on', x.check())); };
    b.onclick = e => { e.stopPropagation(); d.classList.contains('open') ? close() : open(); }; b.onmouseenter = () => { if (nav.querySelector('.open')) open(); };
  }
  const n = document.createElement('div'); n.id = 'nowasc'; nav.append(n);
  document.addEventListener('click', e => { if (!nav.contains(e.target)) close(); }); document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
}
function tick() { const p = S.prefs.place, a = E.cusps(nowJD(), p.lat, p.lon, S.prefs.opt)[0]; $('#nowasc').textContent = `[Current Ascendant at ${p.city} is: ${sn(a.sign).toUpperCase()} : ${deg2(a.lon)} - ${[a.signLord, a.starLord, a.subLord].map(p3).join('-')} ]`; }
document.addEventListener('keydown', e => {
  if (!S.data) return; if (e.key === 'F2') { e.preventDefault(); return W.allAspects(); }
  if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey) return;
  const f = { e: () => W.entry(S.data), n: () => W.entry(), o: () => W.openCharts(), s: save, p: () => W.doPrint() }[e.key.toLowerCase()]; if (f) { e.preventDefault(); f(); }
});
addEventListener('beforeunload', e => { if (S.dirty && S.data?.notes) e.preventDefault(); });

try {
  await E.init(); setHindi(S.prefs.lang === 'hi'); buildMenus(); show(nowData()); tick(); setInterval(tick, 1000); W.entry();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
} catch (e) { console.error(e); $('#loading').hidden = false; $('#loading').textContent = 'The app could not start: ' + e.message + '. Please reload the page.'; }
