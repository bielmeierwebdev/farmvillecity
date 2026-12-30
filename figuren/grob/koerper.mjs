/** Gemeinsamer Körperbau der groben Figuren (24 × 36, wie levke.mjs): Beine, Arme und Laufhaltungen.
 * Kopf und Kleidung zeichnet jede Figur selbst, 18 Spalten breit, Reihe 0 ist der Scheitel, ab Reihe 14 beginnt der Rumpf. */
import { Blatt } from '../../landschaft/leinwand.mjs';
export const um = (t) => t.map((r) => [...r].reverse().join(''));
const GRUND = { K: '#2b1018', E: '#24102c', w: '#fff8f0' };
/** Beine von vorn: 0 und 2 Schritt, 1 und 3 Übergang, 4 Stand vorn, 5 Stand hinten */
const VB = [
  ['...KKVOOOOOOoKK...', '....KVOOnnOooK....', '....KVOoKKOooK....', '....KVOoKKoooK....', '....KoooKKrrrK....', '....KRRrKKRrrK....', '....KQRrKKKKKK....', '...KQRRrK.........', '...KKKKK..........'],
  ['...KKVOOOOOOoKK...', '....KVOOOOOooK....', '....KVOOnnVOoK....', '....KVOoKKVOoK....', '....KVOoKKoooK....', '....KoooKKRRrK....', '....KRRrKKQRrK....', '....KQRrKKRRRrK...', '...KQRRrKKKKKK....', '...KKKKK..........'],
  ['...KKVOOOOOOoKK...', '....KVOonnVOoK....', '....KOooKKVOoK....', '....KoooKKVOoK....', '....KrrrKKoooK....', '....KRrrKKRRrK....', '....KKKKKKQRrK....', '.........KRRRrK...', '.........KKKKKK...'],
  ['...KKVOOOOOOoKK...', '....KVOOOOOooK....', '....KVOOnnVOoK....', '....KVOoKKVOoK....', '....KoooKKVOoK....', '....KRRrKKoooK....', '....KQRrKKRRrK....', '...KQRRrKKQRrK....', '....KKKKKKRRRrK...', '..........KKKKK...'],
  ['...KKVOOOOOOoKK...', '....KVOOOOOooK....', '....KVOOnnVOoK....', '....KVOoKKVOoK....', '....KVOoKKVOoK....', '....KoooKKoooK....', '....KRRrKKRRrK....', '....KQRrKKQRrK....', '...KQRRrKKRRRrK...', '...KKKKK..KKKKK...'],
];
VB.push([...VB[4].slice(0, 8), '....KRRrKKRRrK....', '....KKKK..KKKK....']);
/** Beine von der Seite, nach links: 4 ist der Stand. Davor liegen 11 Reihen Rumpf, beim Stand 9 */
const SB = [
  ['....KVOOOooK......', '...KVOOoKoooK.....', '..KoooK..KKoorK...', '.KRRRrK....KrrrrK.', '.KQRRK......KrrrK.', 'KQRRrK......KrrK..', 'KKKKKK.......KK...'],
  ['.....KVOOOoK......', '.....KVOOooK......', '.....KVOOoooK.....', '.....KooooKrrK....', '.....KRRRrKrrK....', '.....KQRRrKKrK....', '...KKQRRRrK.K.....', '...KKKKKKKK.......'],
  ['....KoooOOOoK.....', '...KoooKVOOoK.....', '..KoooK..KKoooK...', '.KrrrrK...KRRRRK..', '.KRrrK.....KQRRrK.', 'KRrrrK.....KRRrK..', 'KKKKKK......KKK...'],
  ['.....KVOOOoK......', '.....KVOOooK......', '.....KVOOooK......', '.....KooKRRrK.....', '.....KrrKQRRK.....', '.....KrrrKKRK.....', '...KKRrrrK.K......', '...KKKKKKK........'],
  ['....KVOOOOOoK.....', '....KVOOOOOoK.....', '.....KVOOOoK......', '.....KVOOooK......', '.....KVOOoK.......', '.....KooooK.......', '.....KRRRrK.......', '.....KQRRrK.......', '...KKQRRRrK.......', '...KKKKKKKK.......'],
];
/** Hohe Stiefel wachsen eine Reihe nach oben, kurze Hosenbeine lassen die Knöchel frei (Haut: 1 hell, 2 dunkel).
 * 'knie': kurze Hose, nackte Knie, Socken (3 hell, 4 dunkel) */
function beine(t, art, knie) {
  if (!art) return t; const S = 'QRr', H = 'VOo', at = (x, y) => t[y]?.[x] ?? '.';
  return t.map((r, y) => [...r].map((z, x) => {
    if (art === 'hoch' && H.includes(z) && S.includes(at(x, y + 1))) return z === 'o' ? 'r' : 'R';
    if (art === 'knie' && H.includes(z) && y >= knie) return z === 'o' ? '2' : '1'; if (art === 'knie' && S.includes(z) && [-1, 0, 1].some((i) => H.includes(at(x + i, y - 1)) || H.includes(at(x + i, y)))) return z === 'r' ? '4' : '3';
    if (art === 'kurz' && S.includes(z) && [-1, 0, 1].some((i) => H.includes(at(x + i, y - 1)) || H.includes(at(x + i, y)))) return z === 'r' ? '2' : '1'; return z;
  }).join(''));
}
const spiegel = (q) => { const o = new Blatt(24, 36); for (let y = 0; y < 36; y++) for (let x = 0; x < 24; x++) q.px.copy(o.px, (y * 24 + x) * 4, (y * 24 + 23 - x) * 4, (y * 24 + 24 - x) * 4); return o; };
const P0 = (d) => ({ ...GRUND, ...d.farben });
/** Arm entlang einer Linie aus Punkten, zwei Pixel stark, mit Umriss: am Rumpf in der Stofflinie, sonst dunkel */
function glied(b, punkte, stoffe, stoff, P, y0, rechts) {
  const L = punkte.slice(1).map((p, i) => Math.hypot(p[0] - punkte[i][0], p[1] - punkte[i][1])), ganz = L.reduce((a, c) => a + c, 0), kern = new Map(); let weit = 0;
  punkte.slice(1).forEach((p, i) => { const [x, y] = punkte[i]; for (let s = 0; s <= L[i]; s += 0.25) { const t = s / L[i], X = Math.round(x + (p[0] - x) * t), Y = Math.round(y + (p[1] - y) * t), z = stoff(stoffe[Math.min(stoffe.length - 1, Math.floor(((weit + s) / (ganz + 0.01)) * stoffe.length))]); for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) kern.set(`${X + u},${Y + v}`, [z, rechts ? (u && v ? 2 : 1) : u || v ? 1 : 0]); } weit += L[i]; });
  for (const [k, [z]] of kern) { const [x, y] = k.split(',').map(Number); for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!kern.has(`${x + u},${y + v}`)) { const X = x + u, Y = y + v; b.set(3 + X, y0 + Y, X > 4 && X < 13 && Y > 14 && Y < 25 ? P[z[3]] ?? z[3] : P.K); } }
  for (const [k, [z, h]] of kern) { const [x, y] = k.split(',').map(Number); b.set(3 + x, y0 + y, P[z[h]] ?? z[h]); }
}
/** d: { farben, hose, stoffe, arm, armLinks?, beine?, klein? (Kinder: 1 oder 2 Beinreihen weniger), ruhig?(istLinkerArm) (Arm schwingt nicht, trägt etwas), breit? (Arme so viele Pixel weiter außen), kraeftig? (Oberarme drei statt zwei Pixel breit), kopf, rumpf, rock?, teile(ansicht, f, setz) vor den Armen, davor(ansicht, f, setz) nach den Armen, ohneArm?(ansicht, f, istLinkerArm) }
 * zeichne(ansicht, f, blinzelt, { haltung, schicht }): haltung aus haltungen.mjs ersetzt Beine und Arme; schicht ('unten', 'kopf', 'arme', 'davor') liefert nur diesen Teil, übereinandergelegt ergeben sie das ganze Bild.
 * arm ist eine Buchstabenfolge von der Schulter zur Hand, jeder Buchstabe ein Stoff [hell, mittel, dunkel, Linie].
 * armLinks ist der Arm auf der linken Körperseite, von vorn also rechts im Bild. Ansicht rechts ist gespiegelt, Einseitiges entscheidet die Figur selbst. */
export function figur(d) {
  const P = { ...GRUND, ...d.farben }, HP = { ...P, ...d.hose }, pruef = (n, t) => t.forEach((r, i) => { if (r.length !== 18) throw new Error(`${d.name} ${n} Reihe ${i}: ${r.length} statt 18: ${r}`); });
  for (const g of ['kopf', 'rumpf', 'rock']) for (const [k, t] of Object.entries(d[g] ?? {})) pruef(`${g}.${k}`, t);
  return function zeichne(ansicht, f = -1, blinzelt = false, { haltung, schicht } = {}) {
    if (haltung) f = haltung.f;
    const seite = ansicht === 'links' || ansicht === 'rechts', a = seite ? 'links' : ansicht, S = Object.fromEntries(['unten', 'kopf', 'arme', 'davor'].map((k) => [k, new Blatt(24, 36)])), schritt = f >= 0 && f % 2 === 0;
    let b = S.unten, kopf = d.kopf[a]; if (blinzelt && a !== 'hinten') { const auge = /iw|wi|jw|wj/g, k0 = kopf; kopf = k0.map((r, i) => (r.includes('E') ? r.replace(/E/g, 'S') : r.replace(auge, k0[i + 1]?.match(auge) ? 'SS' : 'EE'))); }
    let rumpf = d.rumpf[a]; const klein = d.klein ?? 0; if (seite && f >= 0) rumpf = [...rumpf, ...Array(2 - klein).fill(rumpf.at(-1))];
    const roh = haltung?.beine ? haltung.beine[a] : seite ? SB[f < 0 ? 4 : f] : VB[f < 0 ? (a === 'hinten' ? 5 : 4) : f], weg = haltung?.sitz ? [4, 5].slice(0, klein) : seite && f >= 0 ? [] : [3, seite ? 4 : 1].slice(0, klein), B = beine(roh.filter((_, i) => !weg.includes(i)).map((z, i) => (haltung && !haltung.beine && !seite && !i ? z.replace('...KK', '....K').replace('KK...', 'K....') : z)), d.beine, seite && f >= 0 ? 2 : 3), y0 = 35 - 14 - rumpf.length - B.length, setz = (t, x, y, p = P) => { for (const r of t) for (const z of r) if (z !== '.' && !p[z]) throw new Error(`${d.name}: Farbe ${z} fehlt`); b.stamp(3 + x, y0 + y, t, p); };
    setz(B, 0, 14 + rumpf.length, HP); const rock = d.rock?.[seite && schritt ? 'schritt' : a];
    // Im Sitzen legt sich der Rock über die Schenkel: gleiche Beine, Farben des Rocks
    if (rock && haltung?.sitz) { const z = rock[Math.min(1, rock.length - 1)].replace(/^[.K]+|[.K]+$/g, '').replace(/\./g, ''); const zu = a === 'vorn' && !/\w\.+\w/.test(rock[Math.min(1, rock.length - 1)]), T = B.slice(0, rock.length > 5 ? 5 : 4); if (zu) { T[2] = '..KVOOOOOOOOOOoK..'; T[3] = '..KooooooooooooK..'; } setz(T, 0, 14 + rumpf.length, { ...HP, V: P[z[0]], O: P[z[z.length >> 1]], o: P[z.at(-1)] }); }
    setz(rumpf, 0, 14); if (rock && !haltung?.sitz) setz(rock, 0, 14 + d.rumpf[a].length);
    b = S.kopf; setz(kopf, 0, 14 - kopf.length); d.teile?.(ansicht, f, setz);
    b = S.arme; const stoff = (z) => d.stoffe[z], arm = [...d.arm], armL = [...(d.armLinks ?? d.arm)], pix = (x, y, c) => b.set(3 + x, y0 + y, P[c] ?? c), kurz = (t) => t.filter((_, i) => i !== 1);
    if (haltung?.arme) haltung.arme[a].forEach((P, i) => glied(b, P, (seite ? ansicht === 'links' : (i === 1) === (a === 'vorn')) ? armL : arm, stoff, P0(d), y0, !seite && i === 1));
    else if (seite) {
      if (!d.ohneArm?.(ansicht, f, ansicht === 'links')) { const t = ansicht === 'links' ? armL : arm, still = d.ruhig?.(ansicht === 'links'), W = still ? Array(9).fill(0) : f === 0 ? [0, 1, 1, 2, 3, 4, 4, 5] : f === 2 ? [0, -1, -2, -3, -4, -5, -5, -6] : [0, 0, 0, 0, 0, 0, 0, 0]; const h = schritt && !still ? kurz(t) : t;
        h.forEach((z, i) => { const [c, m, , l] = stoff(z), x = (d.armX ?? 7) + W[i], y = 16 + i, aussen = schritt && !still && i > 2 ? 'K' : l; pix(x, y, i ? aussen : c); pix(x + 1, y, c); pix(x + 2, y, m); pix(x + 3, y, aussen); if (i === h.length - 1) { pix(x + 1, y + 1, aussen); pix(x + 2, y + 1, aussen); } }); }
    } else for (const s of [0, 1]) { // s = 0: links im Bild
      const eigenLinks = (s === 1) === (a === 'vorn'); if (d.ohneArm?.(ansicht, f, eigenLinks)) continue; let h = eigenLinks ? armL : arm;
      const still = d.ruhig?.(eigenLinks), vor = !still && schritt && (f === 0) === (s === 1), hoch = !still && schritt && (a === 'vorn' ? true : vor); if (hoch) h = kurz(h); const rein = vor && a === 'vorn';
      h.forEach((z, i) => { const [c, m, k, l] = stoff(z), e = rein && i >= h.length - 2 ? 1 : 0, y = 16 + i, v = e - (d.breit ?? 0), p = s ? [12 - v, 13 - v, 14 - v, 15 - v] : [5 + v, 4 + v, 3 + v, 2 + v], dunkel = hoch && !rein && i >= h.length - 2, c1 = s ? m : m, c2 = s ? k : c; pix(p[0], y, l); pix(p[1], y, dunkel ? k : c1); pix(p[2], y, dunkel ? m : c2); if (d.kraeftig && i < h.length - 2) { pix(p[3], y, c2); pix(p[3] + (s ? 1 : -1), y, 'K'); } else pix(p[3], y, 'K'); if (i === h.length - 1) { pix(p[1], y + 1, 'K'); pix(p[2], y + 1, 'K'); } });
    }
    b = S.davor; d.davor?.(ansicht, f, setz); const aus = schicht ? S[schicht] : S.unten.blit(S.kopf, 0, 0).blit(S.arme, 0, 0).blit(S.davor, 0, 0); const ganz = ansicht === 'rechts' ? spiegel(aus) : aus;
    if (haltung?.arme) ganz.hand = haltung.arme[a].map((P) => { const [x, y] = P.at(-1), X = 4 + x; return [ansicht === 'rechts' ? 24 - X : X, y0 + y + 1]; }); return ganz;
  };
}
