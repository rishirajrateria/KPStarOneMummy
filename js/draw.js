// Labels and chart drawings (HTML / SVG strings).
import * as E from './engine.js';
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export let hindi = false; export const setHindi = v => { hindi = v; };
const A3 = { Sun: 'SUN', Moon: 'MON', Mars: 'MAR', Mercury: 'MER', Jupiter: 'JUP', Venus: 'VEN', Saturn: 'SAT', Rahu: 'RAH', Ketu: 'KET', Uranus: 'URA', Neptune: 'NEP', Pluto: 'PLU', Fortuna: 'FOR' };
const HI = { Sun: 'सूर्य', Moon: 'चन्द्र', Mars: 'मंगल', Mercury: 'बुध', Jupiter: 'गुरु', Venus: 'शुक्र', Saturn: 'शनि', Rahu: 'राहु', Ketu: 'केतु', Uranus: 'यूरेनस', Neptune: 'नेप्च्यून', Pluto: 'प्लूटो', Fortuna: 'फॉर्चुना' };
const HS = ['मेष', 'वृष', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुम्भ', 'मीन'];
const H2 = { Sun: 'सू', Moon: 'चं', Mars: 'मं', Mercury: 'बु', Jupiter: 'गु', Venus: 'शु', Saturn: 'श', Rahu: 'रा', Ketu: 'के', Uranus: 'यू', Neptune: 'ने', Pluto: 'प्लू', Fortuna: 'फॉ' };
export const p3 = n => hindi ? HI[n] : A3[n], p2 = n => hindi ? H2[n] : A3[n].slice(0, 2), pn = n => hindi ? HI[n] : n;
export const s3 = i => hindi ? HS[i] : E.SIGNS[i].slice(0, 3), sn = i => hindi ? HS[i] : E.SIGNS[i];
const T = { 'Birth Chart': 'जन्म कुण्डली', 'Horary Chart': 'प्रश्न कुण्डली', 'Lagna Chart': 'लग्न कुण्डली', 'Bhav-Chalit Chart': 'भाव चलित कुण्डली', 'Transit Chart': 'गोचर कुण्डली', 'Navamsa Chart': 'नवांश कुण्डली', PLANETS: 'ग्रह', CUSPS: 'भाव', Sign: 'राशि', Degrees: 'अंश', SignLord: 'राशीश', StarLord: 'नक्षत्रपति', SubLord: 'उपस्वामी', SSL: 'उ.उ.स्वामी', 'Dasa Balance': 'दशा शेष', Significators: 'कार्येश', 'Nadi Significators': 'नाड़ी कार्येश', 'Ruling Pl.': 'शासक ग्रह' };
export const t = s => hindi && T[s] || s;
export const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
export const deg = lon => { const t = Math.floor((E.norm(lon) % 30) * 3600 + 1e-6); return `${Math.floor(t / 3600)}° ${Math.floor(t / 60) % 60}' ${t % 60}"`; };
export const degFull = (x, dp = 0) => { const k = 10 ** dp, t = Math.floor(x * 3600 * k + 1e-6) / k; return `${Math.floor(t / 3600)}° ${Math.floor(t / 60) % 60}' ${(t % 60).toFixed(dp)}"`; };
export const deg2 = lon => degFull(E.norm(lon) % 30, 2);

const CELL = [[1, 2], [1, 3], [1, 4], [2, 4], [3, 4], [4, 4], [4, 3], [4, 2], [4, 1], [3, 1], [2, 1], [1, 1]];
// items: { sign, lon, text, cls }
export function south(items, mid, cls = '') {
  return `<div class="south ${cls}">${CELL.map(([r, c], s) => `<div style="grid-area:${r}/${c}">${items.filter(x => x.sign === s).sort((a, b) => a.lon - b.lon).map(x => `<div class="${x.cls ?? ''}">${x.text}</div>`).join('')}</div>`).join('')}<div class="mid">${mid}</div></div>`;
}
const W = 400, H = 340;
const HC = [[200, 80], [100, 36], [40, 85], [95, 170], [40, 255], [100, 306], [200, 262], [300, 306], [360, 255], [305, 170], [360, 85], [300, 36]];
const NC = [[200, 142], [100, 74], [82, 89], [170, 174], [82, 259], [100, 276], [200, 206], [300, 276], [318, 259], [230, 174], [318, 89], [300, 74]];
const LC = [[200, 24], [100, 11], [3, 40, -90], [30, 188], [3, 300, -90], [100, 336], [200, 330], [300, 336], [397, 300, -90], [370, 188], [397, 40, -90], [300, 11]];
// houses: 12 of { sign, planets: [{ text, cls }], label }
export function north(houses, { curved = true } = {}) {
  const c = 'fill="none" stroke="#dd6420" stroke-width="2"';
  const rim = curved ? `<path ${c} d="M200 0Q200 20 160 27T100 85Q90 125 40 143T0 170Q30 180 45 200T100 255Q130 300 165 312T200 340Q205 320 240 312T300 255Q320 210 360 198T400 170Q375 160 355 142T300 85Q275 45 238 28T200 0"/>${[[200, 170], [100, 85], [300, 85], [100, 255], [300, 255]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="#dd6420"/>`).join('')}` : `<path ${c} d="M200 0L0 170 200 340 400 170z"/>`;
  return `<svg class="north" viewBox="0 0 ${W} ${H}" role="img" aria-label="North Indian chart"><path ${c} d="M0 0L400 340M400 0L0 340"/>${rim}${houses.map((h, i) => {
    const [x, y] = HC[i], n = h.planets.length, side = [2, 4, 8, 10].includes(i), per = side ? 1 : 2, rows = Math.ceil(n / per), gap = Math.min(15, 62 / Math.max(rows, 1)), wide = h.planets.some(p => p.text.length > 3) ? 56 : 38;
    const ps = h.planets.map((p, k) => { const r = Math.floor(k / per), inRow = Math.min(per, n - r * per); return `<text x="${x + (k % per - (inRow - 1) / 2) * wide}" y="${y + 4 + (r - (rows - 1) / 2) * gap}" fill="${{ m: '#e400e4', b: '#0000e6', r: '#e00000' }[p.cls] ?? '#000'}">${p.text}</text>`; }).join('');
    const [lx, ly, a] = LC[i];
    return `<text class="sg" x="${NC[i][0]}" y="${NC[i][1]}">${h.sign + 1}</text>${ps}${h.label ? `<text class="cl" x="${lx}" y="${ly}"${a ? ` transform="rotate(${a} ${lx} ${ly})" dy="${lx < 50 ? 8 : 0}"` : ''}>${h.label}</text>` : ''}`;
  }).join('')}</svg>`;
}
const EC = [[200, 58], [92, 30], [36, 80], [66, 170], [36, 262], [92, 312], [200, 284], [308, 312], [364, 262], [334, 170], [364, 80], [308, 30]];
export function east(signs, asc) { // signs: 12 lists of { text, cls }; house numbers counted from the ascendant
  return `<svg class="east" viewBox="0 0 ${W} ${H}" role="img" aria-label="Eastern chart"><path fill="none" stroke="#000" stroke-width="2.5" d="M133 0V340M267 0V340M0 113H400M0 227H400M0 0L133 113M400 0L267 113M0 340L133 227M400 340L267 227"/>${signs.map((ps, s) => {
    const [x, y] = EC[s]; return `<text class="sg" x="${x}" y="${y - 10}">${(s - asc + 12) % 12 + 1}</text>${ps.map((p, k) => `<text x="${x + (k % 2 - (Math.min(2, ps.length - (k - k % 2)) - 1) / 2) * 30}" y="${y + 6 + Math.floor(k / 2) * 14}" fill="${p.cls === 'm' ? '#e400e4' : p.cls === 'b' ? '#0000e6' : '#000'}">${p.text}</text>`).join('')}`;
  }).join('')}</svg>`;
}
export function linear(natal, transit, cusps) { // 0-360 strip
  const X = d => 10 + d * 3, tags = [...natal.map(p => ({ ...p, c: '#3fc0ff' })), ...transit.map(p => ({ ...p, c: '#a9e01e' }))].sort((a, b) => a.lon - b.lon), ends = [];
  return `<svg viewBox="0 0 1100 200" style="width:100%;min-width:900px;background:#fff" font-family="Arial" font-size="11" role="img" aria-label="Planets on a straight line">${E.SIGNS.map((s, i) => `<rect x="${X(i * 30)}" y="42" width="90" height="9" fill="${i % 2 ? '#e8e6cf' : '#b9b48c'}"/><text x="${X(i * 30 + 15)}" y="36" text-anchor="middle">${i + 1}-${sn(i)}</text><path d="M${X(i * 30)} 38v16" stroke="red" stroke-width="3"/>`).join('')}${cusps.map((c, i) => `<path d="M${X(c.lon)} 4v48" stroke="#f0a060" stroke-width="1.5"/><text x="${X(c.lon) + 3}" y="13" font-weight="700">Csp${i + 1}-${Math.floor(c.lon)}°</text>`).join('')}${tags.map(p => { const x = X(p.lon); let r = 0; while (ends[r] > x) r++; ends[r] = x + 36; const y = 64 + r * 18; return `<path d="M${x} 52V${y}" stroke="${p.c}" stroke-width="2"/><rect x="${x}" y="${y}" width="33" height="15" fill="${p.c}"/><text x="${x + 3}" y="${y + 11}">${p2(p.name)}${Math.floor(p.lon % 30)}</text>`; }).join('')}</svg>`;
}
