/** Gemeinsame Technik für Ausdrücke. Das fertige Porträt wird unverändert neu gezeichnet, nur Augen, Brauen, Mund und Wangenrot
 * werden an ihrer Stelle ausgetauscht. Haare, Kopf, Nase und Kleidung sind dadurch in allen Ausdrücken pixelgleich.
 * stellen nennt die Zeichenaufrufe im Porträt: Stempel als "x,y", Linien und Flächen über ihren ersten Punkt "x,y". */
export const REIHE = ['freude', 'ruhig', 'traurig', 'veraergert', 'ueberrascht', 'verlegen'];
export const TITEL = { freude: 'Freude', ruhig: 'Ruhig', traurig: 'Traurig', veraergert: 'Verärgert', ueberrascht: 'Überrascht', verlegen: 'Verlegen' };
/** Kräftigeres Wangenrot für „Verlegen“ */
export const rot = (p, ...P) => { for (const [x, y] of P) p.s(x, y, ['..vvv..', '.vvvvv.', '..vvvv.']); };
/** Höhe eines Linienzugs an der Stelle x */
const hoehe = (P, x) => { const Q = [...P].sort((a, b) => a[0] - b[0]); let i = 1; while (i < Q.length - 1 && Q[i][0] < x) i++; const [a, b] = [Q[i - 1], Q[i]], t = Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0]))); return a[1] + (b[1] - a[1]) * t; };
/** Brauen dürfen Linien oder Haarbüschel sein, der Mund ein Stempel oder eine Fläche im Bart (dort ersetzt ihn ein Stempel).
 * stellen.staub nennt ein Material, das in einzelnen Punkten auf den Brauen liegt und mit ihnen wandert (Gustavs Mehl).
 * stellen.weg nennt Linien, die der neue Mund mit ersetzt (Egons Unterlippe).
 * stellen.rand: Links von diesem x bleibt ein Brauenbüschel wie im Porträt, weil es dort über die Gesichtskante ragt (Henk).
 * Findet eine Ersetzung ihre Stelle nicht, bricht die Zeichnung ab, statt still etwas Falsches zu liefern. */
export function zeichne(portrait, stellen, a) {
  if (a.basis) return portrait(); const C = portrait().constructor.prototype, { s, z, f, locke, set } = C, eigen = Object.hasOwn(C, 'set'), alt = [], da = new Set(), soll = 3 + stellen.brauen.length + (stellen.wange?.length ?? 0) + (stellen.weg?.length ?? 0), k0 = (P) => P[0].slice(0, 2).join(',');
  try {
    C.s = function (x, y, ...r) { const k = `${x},${y}`, i = stellen.augen.indexOf(k); if (i >= 0) { da.add(k); s.call(this, ...a.augen[i]); } else if (k === stellen.mund) { da.add(k); s.call(this, ...a.mund); a.dazu?.(this); } else s.call(this, x, y, ...r); return this; };
    C.z = function (m, P, ...r) { if (m === 'lippe' && k0(P) === stellen.mund) { da.add(stellen.mund); s.call(this, ...a.mund); a.dazu?.(this); return this; } if (stellen.weg?.includes(k0(P))) { da.add('x' + k0(P)); return this; } const i = m === 'haar' ? stellen.brauen.indexOf(k0(P)) : -1; if (i >= 0) { da.add('b' + i); alt[i] = P; if (a.brauen[i]) z.call(this, m, a.brauen[i], ...r); } else z.call(this, m, P, ...r); return this; };
    C.locke = function (m, P, ...r) { const i = stellen.brauen.indexOf(k0(P)); if (i >= 0) { da.add('b' + i); const w = stellen.rand ?? -1, nur = (ok, Q) => { this.set = (x, ...q) => { if (ok(x)) set.call(this, x, ...q); }; locke.call(this, m, Q, ...r); delete this.set; }; nur((x) => x < w, P); nur((x) => x >= w, a.brauen[i]); } else locke.call(this, m, P, ...r); return this; };
    if (stellen.staub) C.set = function (x, y, m, l, o) { const i = m === stellen.staub ? alt.findIndex((P) => P && x >= P[0][0] && x <= P.at(-1)[0] && Math.abs(y - hoehe(P, x)) < 4) : -1; return i >= 0 ? set.call(this, x, Math.round(y + hoehe(a.brauen[i], x) - hoehe(alt[i], x)), m, l, { ...o, on: ['haar'] }) : set.call(this, x, y, m, l, o); };
    C.f = function (m, P, ...r) { if (m === 'lippe' && k0(P) === stellen.mund) { da.add(stellen.mund); s.call(this, ...a.mund); a.dazu?.(this); return this; } const i = m === 'wange' ? (stellen.wange ?? []).indexOf(k0(P)) : -1; if (i >= 0) da.add('w' + i); f.call(this, m, (i >= 0 && a.wange?.[i]) || P, ...r); return this; };
    const p = portrait(); if (da.size !== soll) throw new Error(`Porträt hat sich geändert, gefunden nur: ${[...da].join(' ')}`); return p;
  } finally { Object.assign(C, { s, z, f, locke }); if (eigen) C.set = set; else delete C.set; }
}
