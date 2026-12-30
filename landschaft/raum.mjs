/** Böden und Wände der Mine, Innenräume siehe zimmer.mjs: je ein Muster von 4 x 4 Kacheln */
import { HOLZ, misch, rampe, STEIN } from './farben.mjs';
import { Blatt, hash, zellen } from './leinwand.mjs';
const P = 64;
const flaeche = (f) => { const b = new Blatt(P, P); for (let y = 0; y < P; y++) for (let x = 0; x < P; x++) b.set(x, y, f(x, y)); return b; };
const fels = (c) => { const F = rampe(c); return flaeche((x, y) => { const z = zellen(x, y, 16, 10.666666666666666, 63, { P, jitter: 0.8, stagger: true }), k = z.dx + z.dy * 1.4; return z.rand < 0.1 ? misch(F[1], F[0], 0.4) : k < -5 ? misch(F[2], F[3], 0.6) : k > 6 ? F[1] : F[2]; }); };
const boden = (c) => { const F = rampe(c); return flaeche((x, y) => { const k = hash(x >> 1, y >> 1, 64), z = zellen(x, y, 21.333333333333332, 16, 65, { P, jitter: 0.8 }); return z.rand < 0.05 ? misch(F[1], F[2], 0.6) : k > 0.95 ? misch(F[2], F[3], 0.6) : k < 0.05 ? misch(F[1], F[2], 0.3) : z.id > 0.6 ? misch(F[2], F[1], 0.12) : F[2]; }); };
const erde = (c) => { const F = rampe(c); return flaeche((x, y) => (y % 8 === 7 ? misch(F[2], F[1], 0.55) : y % 8 === 0 ? misch(F[2], F[3], 0.45) : hash(x >> 1, y >> 1, 66) > 0.88 ? misch(F[2], F[3], 0.5) : hash(x, y >> 1, 67) < 0.08 ? misch(F[2], F[1], 0.6) : F[2])); };
export const BOEDEN = { beet: () => erde('#94532a'), stollen: () => boden('#8c6c4c'), tropfstein: () => boden('#5c7484'), kristall: () => boden('#64548c'), wurzel: () => boden('#547450') };
export const WAENDE = { stollen: () => fels('#5c4438').teil(0, 0, P, 48), tropfstein: () => fels('#34485c').teil(0, 0, P, 48), kristall: () => fels('#3c2c60').teil(0, 0, P, 48), wurzel: () => fels('#2c4c38').teil(0, 0, P, 48) };
/** Leiter und Schacht in der Mine, Aufzug */
export const leiter = () => { const b = new Blatt(18, 34); for (const x of [3, 12]) b.rect(x, 0, 3, 33, (X, Y, i) => HOLZ[[4, 3, 1][i]]); for (let y = 3; y < 32; y += 6) b.rect(4, y, 10, 3, (X, Y, i, j) => HOLZ[[4, 3, 0][j]]); return b; };
export const schacht = () => { const b = new Blatt(18, 18); b.rect(1, 2, 16, 14, HOLZ[0]).rect(3, 4, 12, 10, '#140a14').rect(1, 2, 16, 2, HOLZ[3]); for (const x of [5, 11]) b.rect(x, 4, 2, 10, HOLZ[2]); for (const y of [6, 10]) b.rect(5, y, 8, 2, HOLZ[3]); return b; };
export const aufzug = () => { const b = new Blatt(26, 42); b.rect(1, 1, 24, 40, STEIN[0]).rect(3, 4, 20, 36, '#241820'); for (let x = 4; x < 22; x += 4) b.rect(x, 4, 1, 36, STEIN[2]); b.rect(1, 1, 24, 3, STEIN[4]).rect(3, 20, 20, 2, STEIN[3]).rect(11, 6, 4, 4, '#fce070'); return b; };
