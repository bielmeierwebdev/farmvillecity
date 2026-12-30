/**
 * Böden und Wände der Innenräume. Der Name beschreibt das Bild: `dielen/nuss`, `streifen/a8cc98/nuss`.
 * Jedes Muster ist 4 Kacheln breit und wiederholt sich. Böden bleiben ruhig, damit Möbel und Figuren vorn stehen.
 */
import { misch, rampe } from './farben.mjs';
import { Blatt, hash, zellen } from './leinwand.mjs';
const P = 64, M = (a, b, t) => misch(a, b, t);
/** Hölzer für Möbel, Leisten und Dielen: Umriss, Schatten, Ton, Licht, Glanz */
export const HOELZER = {
  kiefer: ['#5c1c1c', '#a4481c', '#d87c2c', '#f0a440', '#ffd074'], eiche: ['#4c1420', '#843418', '#b05c20', '#d08030', '#f0b050'], nuss: ['#3c0c20', '#641c1c', '#883818', '#a85424', '#d08038'], kirsch: ['#3c0418', '#74101c', '#a02820', '#c84830', '#f07c48'],
  weiss: ['#5c3040', '#b07870', '#e0a890', '#fcd0a8', '#fff0cc'], blau: ['#182050', '#2c4890', '#3c74c0', '#58a4dc', '#a0e0f8'], gruen: ['#0c3030', '#185c3c', '#2c8448', '#58ac50', '#a8dc70'], grau: ['#2c1c38', '#544460', '#806c84', '#a898a4', '#d8c8c4'], rosa: ['#50102c', '#8c2c58', '#cc4c7c', '#f06c94', '#ffa8b4'], eisen: ['#181430', '#34304c', '#545470', '#8488a0', '#c4ccd8'],
};
const holz = (n) => HOELZER[n] ?? rampe(`#${n}`);
const flaeche = (h, f) => { const b = new Blatt(P, h); for (let y = 0; y < h; y++) for (let x = 0; x < P; x++) b.set(x, y, f(x, y)); return b; };
// ---- Böden ----
const BODENART = {
  /** Stehende Bretter: kaum Unterschied von Brett zu Brett, dafür Maserung aus kleinen Strichen */
  dielen: (n) => { const F = holz(n), a = M(F[2], F[3], 0.42), fuge = M(F[1], F[2], 0.45), hell = M(F[3], '#e8c038', 0.35); return flaeche(P, (x, y) => { const r = x >> 3, u = x & 7, v = (y + r * 27) & 63, id = hash(r, (y + r * 27) >> 6, 61), t = M(a, id > 0.5 ? F[3] : F[2], Math.abs(id - 0.5) * 0.5); if (u === 7) return fuge; if (v === 0) return fuge; if ((v === 2 || v === 62) && (u === 1 || u === 5)) return fuge; if (id > 0.6 && v > 3 && v < 7 && u > 0 && u < 6 && (v === 4 ? u > 1 && u < 5 : u === 1 || u === 5)) return M(t, fuge, 0.4); if (u === 0) return M(t, F[4], 0.16); return hash(x, y >> 2, 62) > 0.93 ? M(t, hell, 0.6) : hash(x, y >> 3, 63) > 0.94 ? M(t, fuge, 0.22) : t; }); },
  /** Würfelparkett: vier Stäbe, abwechselnd längs und quer */
  parkett: (n) => { const F = holz(n), a = M(F[2], F[3], 0.4); return flaeche(P, (x, y) => { const X = x >> 4, Y = y >> 4, q = (X + Y) % 2, u = q ? x & 15 : y & 15, w = q ? y & 15 : x & 15, s = u >> 2, id = hash(X * 4 + s, Y, 71), t = M(q ? a : M(a, F[2], 0.35), F[3], id > 0.7 ? 0.25 : 0); return (u & 3) === 3 ? M(t, F[1], 0.32) : w === 15 ? M(t, F[1], 0.4) : (u & 3) === 0 ? M(t, F[4], 0.14) : t; }); },
  /** Fliesen in zwei Tönen mit getupftem Muster */
  platten: (a, c = a, k = '16') => { const n = +k; return flaeche(P, (x, y) => { const s = (Math.floor(x / n) + Math.floor(y / n)) % 2, F = rampe(`#${s ? a : c}`), t = F[2], u = x % n, v = y % n, X = Math.abs(u - (n - 2) / 2), Y = Math.abs(v - (n - 2) / 2); if (u === n - 1 || v === n - 1) return M(t, F[1], 0.62); if (u === 0 && v === 0) return M(t, F[1], 0.4); if (n < 12) return u === 0 || v === 0 ? M(t, F[3], 0.4) : t; const d = Math.round(X + Y), g = Math.max(X, Y); return (d === 7 || (d === 10 && g > 5)) && (u + v) % 2 === 0 ? M(t, F[3], 0.5) : d < 3 && (u + v) % 2 ? M(t, F[3], 0.3) : (u === 0 || v === 0) ? M(t, F[3], 0.3) : t; }); },
  /** Unregelmäßige Steinplatten */
  stein: (c) => { const F = rampe(`#${c}`); return flaeche(P, (x, y) => { const z = zellen(x, y, 16, 64 / 5, 63, { P, jitter: 0.55, stagger: true }), k = z.dx + z.dy * 1.4, t = M(F[2], z.id > 0.5 ? F[3] : F[1], Math.abs(z.id - 0.5) * 0.34); return z.rand < 0.1 ? M(F[2], F[1], 0.85) : k < -6 ? M(t, F[3], 0.35) : k > 7 ? M(t, F[1], 0.3) : t; }); },
  /** Teppichboden */
  teppich: (c) => { const F = rampe(`#${c}`); return flaeche(P, (x, y) => ((y & 3) === 1 && ((x + (y >> 2) * 7) & 15) < 3 ? M(F[2], F[3], 0.22) : (y & 7) === 6 && ((x + (y >> 3) * 5) & 15) < 2 ? M(F[2], F[1], 0.3) : F[2])); },
  stroh: () => flaeche(P, (x, y) => { const k = hash((x + (y & 3) * 3) >> 2, y, 68); return k > 0.86 ? '#f0d488' : k < 0.12 ? '#b88444' : k < 0.3 ? '#cc9c54' : hash(x >> 4, y >> 3, 74) > 0.6 ? '#dcb468' : '#d8ac60'; }),
  moos: () => flaeche(P, (x, y) => { const z = zellen(x, y, 64 / 5, 64 / 6, 75, { P, jitter: 0.8 }), k = z.dx + z.dy * 1.3; return hash(x >> 1, y >> 1, 76) > 0.965 ? '#a8d86c' : k < -4 ? '#5c9c54' : k > 5 ? '#3c7448' : '#4c8a4e'; }),
  eis: () => flaeche(P, (x, y) => { const s = (x + y * 2) % 64, u = x & 31, v = y & 31; return u === 31 || v === 31 ? '#98c4e4' : u === 0 || v === 0 ? '#e8f8fc' : s < 5 || (s > 8 && s < 11) ? '#dcf2fa' : hash(x >> 3, y >> 3, 77) > 0.7 ? '#bce0f2' : '#c8e8f6'; }),
};
// ---- Wände: 48 hoch, oben Zierleiste, unten Täfelung oder Fußleiste ----
const MUSTER = {
  putz: (F) => (x, y) => (hash(x >> 2, y >> 1, 81) > 0.93 ? M(F[2], F[3], 0.5) : hash(x >> 1, y >> 1, 82) < 0.03 ? M(F[2], F[1], 0.25) : F[2]),
  streifen: (F) => (x, y) => { const u = x & 15; return u === 0 || u === 8 ? M(F[2], F[1], 0.22) : u < 8 ? M(F[2], F[3], 0.4) : (u === 12 && y % 8 === 3) || ((u === 11 || u === 13) && y % 8 === 4) ? M(F[2], F[4], 0.55) : F[2]; },
  blumen: (F) => (x, y) => { const u = (x + ((y >> 3) & 1) * 8) & 15, v = y & 7, B = M(F[2], F[4], 0.8), g = M(F[2], '#5c9c5c', 0.55); return (v === 2 && (u === 4 || u === 6)) || (u === 5 && (v === 1 || v === 3)) ? B : u === 5 && v === 2 ? '#f0c050' : (u === 4 && v === 5) || (u === 6 && v === 4) || (u === 5 && v === 4) ? g : F[2]; },
  karo: (F) => (x, y) => { const u = (x + y) & 15, v = (x - y + 64) & 15; return u === 0 || v === 0 ? M(F[2], F[4], 0.4) : ((x & 15) === 8 && (y & 15) === 0) || ((x & 15) === 0 && (y & 15) === 8) ? M(F[2], F[1], 0.4) : F[2]; },
  punkte: (F) => (x, y) => { const u = (x + ((y >> 2) & 1) * 4) & 7, v = y & 3; return u < 2 && v > 0 && v < 3 ? M(F[2], F[4], 0.6) : F[2]; },
  ranken: (F) => (x, y) => { const u = x & 15, s = Math.round(Math.sin((y / 16) * Math.PI * 2) * 2) + 7, d = u - s; return d === 0 ? M(F[2], F[1], 0.5) : (y & 7) === 2 && d > 0 && d < 4 ? M(F[2], F[3], 0.8) : (y & 7) === 6 && d < 0 && d > -4 ? M(F[2], F[3], 0.8) : (y & 7) === 3 && d === 2 ? M(F[2], F[4], 0.7) : F[2]; },
  /** Dunkle Tapete mit hellen Zeichen */
  damast: (F) => (x, y) => { const u = Math.abs(((x + ((y >> 4) & 1) * 8) & 15) - 7), v = y & 15; return (v === 3 && u < 2) || (v === 5 && u < 4 && u > 0) || (v === 7 && u < 6 && u !== 2) || (v === 9 && u < 4) || (v === 11 && u < 2) || (v > 11 && v < 14 && u === 0) ? M(F[2], F[4], 0.42) : (x + y) % 9 === 0 ? M(F[2], F[1], 0.25) : F[2]; },
  latten: (F) => (x, y) => { const u = x & 7, id = hash(x >> 3, 0, 83), t = M(F[2], id > 0.5 ? F[3] : F[1], Math.abs(id - 0.5) * 0.4); return u === 7 ? F[1] : u === 0 ? M(t, F[4], 0.3) : hash(x, y >> 3, 84) > 0.93 ? M(t, F[1], 0.35) : t; },
  bohlen: (F) => (x, y) => { const v = y % 9, r = Math.floor(y / 9), id = hash(((x + r * 23) % 64) >> 5, r, 85), t = M(F[2], id > 0.5 ? F[3] : F[1], Math.abs(id - 0.5) * 0.45); return v === 8 ? F[1] : v === 0 ? M(t, F[4], 0.4) : v === 7 ? M(t, F[1], 0.4) : hash(x >> 3, y, 86) > 0.9 ? M(t, F[1], 0.3) : t; },
  mauer: (F) => (x, y) => { const r = y >> 3, v = y & 7, u = (x + (r & 1) * 8) & 15, id = hash(((x + (r & 1) * 8) & 63) >> 4, r, 87), t = M(F[2], id > 0.5 ? F[3] : F[1], Math.abs(id - 0.5) * 0.6); return v === 7 || u === 15 ? M(F[1], F[0], 0.25) : v === 0 || u === 0 ? M(t, F[4], 0.35) : t; },
  kacheln: (F) => (x, y) => { const u = x & 7, v = y & 7; return u === 7 || v === 7 ? M(F[2], F[1], 0.45) : u === 0 || v === 0 ? M(F[2], F[4], 0.7) : F[2]; },
  glas: (F) => (x, y) => { const u = x & 15; return u < 2 ? (u ? '#c4ccd4' : '#f4f8f8') : (y > 18 && y < 21) ? (y === 19 ? '#f4f8f8' : '#c4ccd4') : (x + y * 2) % 40 < 5 ? '#dcf8fc' : y > 20 ? M('#a4dce8', '#8cc890', 0.45) : '#a4dce8'; },
  wurzel: (F) => (x, y) => { const z = zellen(x, y, 64 / 5, 24, 88, { P: 64, jitter: 0.9 }), k = z.dx; return z.rand < 0.09 ? F[0] : k < -3 ? F[3] : k > 4 ? F[1] : hash(x >> 1, y >> 2, 89) > 0.93 ? '#6ca858' : F[2]; },
  eis: (F) => (x, y) => { const z = zellen(x, y, 64 / 4, 16, 90, { P: 64, jitter: 0.7 }), k = z.dx + z.dy; return z.rand < 0.07 ? F[1] : k < -7 ? F[4] : k > 7 ? M(F[2], F[1], 0.4) : z.id > 0.5 ? F[2] : F[3]; },
  /** Bühnenvorhang */
  samt: (F) => (x, y) => { const u = (x + (y > 30 ? 1 : 0)) % 8; return y > 43 ? '#e8b84c' : y === 43 ? '#8c5820' : u < 1 ? F[0] : u < 3 ? F[1] : u < 5 ? F[2] : u < 7 ? F[3] : F[1]; },
};
/** Sockel: `leiste` oder ein Holz für die Täfelung. `ohne` lässt das Muster bis zum Boden laufen. */
function wand(muster, farbe, sockel = 'nuss') {
  const F = holz(farbe), f = MUSTER[muster](F), roh = sockel === 'ohne', [s, art] = sockel.split('-'), H = roh ? F : holz(s), hoch = roh ? 0 : art === 'leiste' ? 5 : 15;
  return flaeche(48, (x, y) => {
    if (y < 5 && !roh) return [H[0], H[4], H[3], H[2], H[1]][y]; if (y < 2) return y ? F[3] : F[0];
    const j = y - (48 - hoch); if (j < 0) { const c = f(x, y); return roh ? c : y < 7 ? M(c, '#38082c', 0.42) : y < 9 ? M(c, '#38082c', 0.2) : j > -3 ? M(c, '#38082c', 0.16) : c; }
    if (hoch === 5) return [H[1], H[4], H[3], H[2], H[0]][j]; const u = x & 15; if (j === 0) return H[4]; if (j === 1) return H[2]; if (j === 2) return H[1]; if (j === 14) return H[0]; if (j > 11) return j === 12 ? H[3] : H[1];
    return u === 0 ? H[3] : u === 15 ? H[1] : u < 3 || u > 12 || j < 4 || j > 10 ? H[2] : u === 3 || j === 4 ? H[1] : u === 12 || j === 10 ? H[3] : M(H[2], H[1], 0.3);
  });
}
export const boden = (name) => { const [a, ...r] = name.split('/'); if (!BODENART[a]) throw new Error(`Boden fehlt: ${name}`); return BODENART[a](...r); };
export const zimmerwand = (name) => { const [a, ...r] = name.split('/'); if (!MUSTER[a]) throw new Error(`Wand fehlt: ${name}`); return wand(a, ...r); };
/** Holzrahmen um jeden Raum. Reihen von innen nach außen, dazu Striche als Maserung */
export const RAHMEN = ['#8c3c24', '#ffc468', '#f49440', '#ec8438', '#f08c3c', '#d86c2c', '#a4442c', '#541c34', '#2c1028'];
