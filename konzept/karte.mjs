/** Entwurf der Weltkarte: zeichnet docs/bilder/weltkarte.svg und rechnet Erreichbarkeit und Wegzeiten nach. */
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { PNG } = createRequire(new URL('../prototyp/package.json', import.meta.url))('pngjs');
const W = 256, H = 192, P = 6, g = Array.from({ length: H }, () => Array(W).fill('dense'));
const h = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
const noise = (x, y, s = 5) => { const X = Math.floor(x / s), Y = Math.floor(y / s), u = x / s - X, v = y / s - Y, m = (a, b, t) => a + (b - a) * t; return m(m(h(X, Y), h(X + 1, Y), u), m(h(X, Y + 1), h(X + 1, Y + 1), u), v) - 0.5; };
const all = (f) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) f(x, y); };
const set = (x, y, t) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < W && y < H) g[y][x] = t; };
const coast = (x) => 177 + Math.sin(x / 17) * 2 + Math.sin(x / 7) * 0.8;
all((x, y) => { if (y < 47 + noise(x, y) * 8) g[y][x] = 'cliff'; });
/** Abgerundetes Gebiet mit unruhigem Rand */
const rect = (t, a, b, c, d, n = 1) => { const cx = (a + c) / 2, cy = (b + d) / 2, rx = (c - a) / 2 + 1.5, ry = (d - b) / 2 + 1.5; all((x, y) => { const e = noise(x + 40, y, 13) * 0.75 * n + noise(x, y, 4) * 0.22; if (Math.abs((x - cx) / rx) ** 5 + Math.abs((y - cy) / ry) ** 5 < 1 + e) g[y][x] = t; }); };
const wob = ([x, y]) => [x + noise(y + 99, x, 17) * 7, y + noise(x, y + 57, 17) * 5];
rect('rock', 62, 8, 148, 43); rect('moor', 168, 6, 248, 42); rect('wood', 44, 50, 96, 102); rect('magic', 6, 52, 38, 94);
rect('farm', 100, 52, 170, 100); rect('grass', 182, 50, 250, 100); rect('grass', 40, 108, 88, 140); rect('town', 88, 106, 129, 140);
rect('grass', 182, 106, 250, 150); rect('meadow', 42, 144, 92, 168); rect('town', 104, 146, 160, 180); rect('sand', 6, 166, 103, 190);
all((x, y) => { if (y > coast(x) && !(x > 104 && x < 160 && y < 172)) g[y][x] = 'sea'; if (y > 172 && x > 104 && x < 160) g[y][x] = 'sea'; });
rect('plaza', 129, 108, 160, 137, 1);
const ell = (t, cx, cy, rx, ry) => all((x, y) => { if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1 + noise(x, y) * 0.35) g[y][x] = t; });
ell('sand', 222, 176, 18, 11); ell('grass', 222, 175, 14, 8);
const line = (pts, w, f) => { for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = pts[i], [c, d] = pts[i + 1], n = Math.ceil(Math.hypot(c - a, d - b) * 2); for (let k = 0; k <= n; k++) for (let u = -w; u <= w; u++) for (let v = -w; v <= w; v++) if (u * u + v * v <= w * w + 0.6) f(Math.round(a + ((c - a) * k) / n) + u, Math.round(b + ((d - b) * k) / n) + v); } };
ell('water', 218, 73, 24, 15); line([[146, 13], [152, 24], [161, 44], [171, 60], [173, 100], [174, 130], [172, 180]], 3, (x, y) => set(x, y, 'water')); line([[198, 82], [186, 92], [174, 97]], 2, (x, y) => set(x, y, 'water')); ell('water', 194, 30, 7, 4); ell('water', 230, 32, 8, 4);
const ROADS = [[[44, 122], [255, 122]], [[120, 98], [120, 122]], [[101, 76], [34, 76]], [[70, 76], [70, 122]], [[132, 65], [142, 65], [141, 54], [133, 47], [131, 24], [104, 23], [103, 17]], [[132, 24], [178, 21]], [[178, 21], [206, 22], [217, 22]], [[62, 122], [62, 172]], [[134, 122], [134, 171]], [[134, 160], [106, 163], [92, 172]], [[212, 122], [212, 92]], [[212, 98], [192, 100], [184, 82], [186, 66], [193, 63]], [[152, 98], [148, 122]], [[84, 90], [70, 91]], [[132, 63], [120, 80], [120, 98]], [[120, 76], [101, 76]], [[219, 175], [213, 180]]];
/** Wege schwingen leicht, statt schnurgerade zu laufen */
const bend = (r) => { const o = []; for (let i = 0; i + 1 < r.length; i++) for (let k = 0; k < 12; k++) { const q = [r[i][0] + ((r[i + 1][0] - r[i][0]) * k) / 12, r[i][1] + ((r[i + 1][1] - r[i][1]) * k) / 12]; o.push(wob(q)); } o.push(wob(r[r.length - 1])); return o; };
for (const r of ROADS) line(bend(r), 1, (x, y) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const t = g[y][x]; set(x, y, t === 'water' ? 'bridge' : t === 'sea' ? 'bridge' : 'road'); });
for (const x of [112, 124, 148]) line([[x, 171], [x, 180]], 1, (a, b) => set(a, b, 'bridge')); line([[213, 179], [213, 185]], 1, (a, b) => set(a, b, 'bridge'));
/** Name, x, y, Breite, Höhe, Beschriftung an? */
export const BUILD = [['Wohnhaus', 128, 57, 8, 5], ['Rathaus', 101, 108, 10, 7], ['Kramladen', 91, 113, 7, 5], ['Bäckerei', 90, 126, 8, 5], ['Wirtshaus', 103, 126, 10, 6], ['Post', 113, 111, 5, 5], ['Schmiede', 123, 111, 7, 5], ['Bibliothek', 118, 127, 10, 6],
  ['Haus Winterstein', 46, 112, 8, 5], ['Tierarzt', 74, 112, 8, 5], ['Haus Pfeiffer', 48, 127, 7, 5], ['leeres Haus', 74, 128, 7, 5], ['Zimmerei', 79, 83, 9, 6], ['Mine', 101, 12, 6, 4], ['Hütte Grube', 88, 28, 6, 4], ['Praxis Okoye', 190, 110, 9, 6], ['Theater', 226, 108, 12, 8], ['Gewächshaus', 234, 128, 11, 6], ['Bauplatz', 192, 130, 8, 6], ['Bauplatz', 212, 130, 8, 6],
  ['Hafenmeisterei', 107, 149, 9, 5], ['Fischhalle', 120, 149, 9, 5], ['Werft', 141, 149, 10, 7], ['Pfahlhaus', 214, 15, 7, 5], ['Eiskeller', 191, 57, 6, 4], ['Elfenbaum', 16, 64, 8, 7], ['Leuchtturm', 220, 167, 4, 6], ['Sockel', 143, 115, 2, 3]];
/** Hindernis: Name, Feld a..b, c..d */
export const GATES = [['Felssturz', 122, 45, 144, 49], ['Haselbrücke', 170, 114, 178, 130], ['Dornenhecke', 38, 66, 43, 86], ['Moorpfad', 158, 12, 163, 32]];
const TARGETS = { Dorfplatz: [108, 122], Marktplatz: [143, 121], Wohnviertel: [60, 122], Festwiese: [62, 155], Strand: [62, 172], Hafen: [134, 165], Wald: [70, 78], Mine: [104, 17], See: [212, 93], Ostufer: [212, 122], Zauberhain: [34, 76], Hochmoor: [206, 22], 'Fluss (Farmufer)': [164, 90], Eiskeller: [193, 63], Landstraße: [254, 122] };
const FREE = new Set(['rock', 'moor', 'wood', 'magic', 'farm', 'grass', 'town', 'plaza', 'meadow', 'sand', 'road', 'bridge']);
const solid = new Set(); for (const [n, x, y, w, k] of BUILD) for (let i = 0; i < w; i++) for (let j = 0; j < k; j++) { const t = g[y + j][x + i]; if (t === 'road' || !FREE.has(t)) console.log(`WARNUNG ${n} steht auf ${t} bei ${x + i},${y + j}`); solid.add(`${x + i},${y + j}`); }
function walk(open) { const shut = new Set(); if (!open) for (const [, a, b, c, d] of GATES) for (let x = a; x <= c; x++) for (let y = b; y <= d; y++) shut.add(`${x},${y}`);
  const D = new Map([['132,63', 0]]), Q = [[0, 132, 63]]; const ok = (x, y) => x >= 0 && y >= 0 && x < W && y < H && FREE.has(g[y][x]) && !solid.has(`${x},${y}`) && !shut.has(`${x},${y}`);
  const B = [[[132, 63]]]; for (let i = 0; i < B.length; i++) for (const [x, y] of B[i] ?? []) { if (D.get(`${x},${y}`) < i) continue; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const X = x + u, Y = y + v, c = i + (u && v ? 14 : 10), k = `${X},${Y}`; if (!ok(X, Y) || (u && v && (!ok(X, y) || !ok(x, Y))) || (D.get(k) ?? 1e9) <= c) continue; D.set(k, c); (B[c] ??= []).push([X, Y]); } }
  return D; }
const V = 5.5, HOUR = 60 / 10 * 7.14; const A = walk(false), Z = walk(true), out = {};
for (const [n, [x, y]] of Object.entries(TARGETS)) { const a = A.get(`${x},${y}`), z = Z.get(`${x},${y}`); out[n] = z === undefined ? 'UNERREICHBAR' : { felder: Math.round(z / 10), sekunden: Math.round(z / 10 / V), spielminuten: Math.round((z / 10 / V / HOUR) * 60), vonAnfangAn: a !== undefined }; }
console.table(out);
const C = { dense: [47, 92, 58], cliff: [120, 112, 108], rock: [176, 164, 146], moor: [112, 128, 96], wood: [104, 162, 78], magic: [122, 176, 160], farm: [152, 204, 96], grass: [140, 194, 98], town: [206, 190, 150], plaza: [224, 204, 160], meadow: [176, 212, 112], sand: [240, 218, 160], sea: [66, 140, 196], water: [92, 168, 216], road: [214, 176, 116], bridge: [158, 112, 70] };
const png = new PNG({ width: W * 2, height: H * 2 }); for (let y = 0; y < H * 2; y++) for (let x = 0; x < W * 2; x++) { const t = g[y >> 1][x >> 1], n = (h(x, y) - 0.5) * (t === 'dense' || t === 'wood' ? 26 : 9), o = (y * W * 2 + x) * 4; for (let c = 0; c < 3; c++) png.data[o + c] = Math.max(0, Math.min(255, C[t][c] + n)); png.data[o + 3] = 255; }
const T = (x, y, s, z, o = '') => `<text x="${x * P}" y="${y * P}" font-size="${z}" ${o}>${s}</text>`;
const LAB = [['BERGE', 78, 20], ['HOCHMOOR', 190, 14], ['ZAUBERHAIN', 21, 87], ['WALD', 58, 64], ['DEINE FARM', 145, 88], ['SEE', 218, 74], ['WOHNVIERTEL', 60, 138.5], ['DORF', 97, 139], ['MARKTPLATZ', 146, 134], ['OSTUFER', 200, 147], ['FESTWIESE', 78, 157], ['STRAND', 35, 174], ['HAFEN', 146, 164], ['LEUCHTTURMINSEL', 222, 189]];
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W * P} ${H * P}" width="${W * P}" height="${H * P}" font-family="Segoe UI, sans-serif" text-anchor="middle"><image href="data:image/png;base64,${PNG.sync.write(png).toString('base64')}" width="${W * P}" height="${H * P}" style="image-rendering:pixelated"/>
<path d="M${148 * P} ${180 * P} Q${180 * P} ${190 * P} ${212 * P} ${184 * P}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="9 8"/>${T(180, 184.5, 'Fähre', 13, 'fill="#fff"')}
${BUILD.map(([n, x, y, w, k]) => `<rect x="${x * P}" y="${y * P}" width="${w * P}" height="${k * P}" fill="${n === 'Bauplatz' || n === 'leeres Haus' ? '#c9b28c' : '#b4503c'}" stroke="#4a2a22" stroke-width="2" rx="2"/>` + T(x + w / 2, y + k + 2.2, n, 12, 'fill="#2b1c18" stroke="#fff8e8" stroke-width="3" paint-order="stroke" font-weight="600"')).join('')}
${GATES.map(([n, a, b, c, d], i) => { const x = (a + c + 1) / 2 * P, y = (b + d + 1) / 2 * P; return `<circle cx="${x}" cy="${y}" r="13" fill="#d8342c" stroke="#fff" stroke-width="3"/><text x="${x}" y="${y + 5}" font-size="15" font-weight="700" fill="#fff">${i + 1}</text>`; }).join('')}
${LAB.map(([s, x, y]) => T(x, y, s, 21, 'fill="#fff" stroke="#2a2018" stroke-width="5" paint-order="stroke" font-weight="800" letter-spacing="1"')).join('')}
<g text-anchor="start"><rect x="12" y="12" width="278" height="143" rx="8" fill="#fff8e8" stroke="#4a2a22" stroke-width="2"/>${GATES.map(([n], i) => `<circle cx="32" cy="${34 + i * 25}" r="10" fill="#d8342c"/><text x="32" y="${39 + i * 25}" font-size="13" font-weight="700" fill="#fff" text-anchor="middle">${i + 1}</text><text x="50" y="${39 + i * 25}" font-size="15" fill="#2b1c18">${n} (anfangs gesperrt)</text>`).join('')}<circle cx="32" cy="134" r="10" fill="#d8342c"/><text x="32" y="139" font-size="13" font-weight="700" fill="#fff" text-anchor="middle">5</text><text x="50" y="139" font-size="15" fill="#2b1c18">Hafen und Fähre (anfangs gesperrt)</text></g><circle cx="891" cy="1098" r="13" fill="#d8342c" stroke="#fff" stroke-width="3"/><text x="891" y="1103" font-size="15" font-weight="700" fill="#fff">5</text></svg>`;
fs.writeFileSync(new URL('../docs/bilder/weltkarte.svg', import.meta.url), svg);
const n = {}; all((x, y) => { if (!solid.has(`${x},${y}`)) n[g[y][x]] = (n[g[y][x]] ?? 0) + 1; }); console.log('Kacheln', JSON.stringify(n));
