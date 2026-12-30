/**
 * Liest karten/welt.tmj aus dem Editor Tiled, prüft sie und schreibt daraus terrain.ts und orte.ts.
 * Läuft bei jedem Bauen. Stimmt etwas nicht, bleiben die alten Dateien stehen und der Bau bricht ab.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gunzipSync, inflateSync } from 'node:zlib';
import { BESONDERE } from '../../landschaft/gebaeude.mjs';
import { GERAETE } from '../../landschaft/geraete.mjs';
import { DINGE } from '../../landschaft/pflanzen.mjs';
import { ELVES } from '../../packages/content/src/elves.ts';
import { PROJECTS } from '../../packages/content/src/progress.ts';
import { doorOf, FARM, HOF_DINGE, HOUSES, ORT_NAMEN, START } from '../../packages/content/src/world/places.ts';
import { AKTIONEN, BEWUCHS, BODEN, BREIT, EBENEN, HINDERNIS, HOCH, T, WAND } from './legende.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url)), VIER = [[0, 1], [1, 0], [-1, 0], [0, -1]];
const eigen = (o) => Object.fromEntries((o.properties ?? []).map((p) => [p.name, p.value]));
/** Kachelnummern einer Ebene, egal wie Tiled sie gespeichert hat */
function nummern(l) {
  if (Array.isArray(l.data)) return l.data; if (l.encoding !== 'base64') throw new Error(`Ebene „${l.name}“: unbekannte Speicherart ${l.encoding}.`);
  let b = Buffer.from(l.data, 'base64'); if (l.compression === 'zlib') b = inflateSync(b); else if (l.compression === 'gzip') b = gunzipSync(b); else if (l.compression) throw new Error(`Ebene „${l.name}“: Bitte in den Karteneigenschaften ein anderes Kachelformat als ${l.compression} wählen, zum Beispiel CSV.`);
  return Array.from({ length: b.length / 4 }, (_, i) => b.readUInt32LE(i * 4));
}
/** Prüft die Karte. `satz(quelle)` liefert ein Tileset. Gibt gefundene Fehler und die Spieldaten zurück. */
export function pruefe(karte, satz) {
  const fehler = [], sag = (t) => { fehler.push(t); }, ebenen = new Map(); (function sammle(ls) { for (const l of ls) if (l.type === 'group') sammle(l.layers); else ebenen.set(l.name, l); })(karte.layers ?? []);
  if (karte.width !== BREIT || karte.height !== HOCH || karte.tilewidth !== T || karte.tileheight !== T || karte.infinite) return { fehler: [`Die Karte muss ${BREIT} x ${HOCH} Kacheln zu ${T} Pixeln groß und nicht unendlich sein.`] };
  const fehlt = Object.values(EBENEN).filter((n) => n !== EBENEN.fest && !ebenen.has(n)); if (fehlt.length) return { fehler: fehlt.map((n) => `Die Ebene „${n}“ fehlt.`) };
  const zeichen = new Map(); for (const t of karte.tilesets) { const s = t.source ? satz(t.source) : t; for (const k of s.tiles ?? []) { const z = eigen(k).zeichen; if (z !== undefined) zeichen.set(t.firstgid + k.id, [s.name, String(z)]); } }
  const gitter = (name, art, leer) => {
    const d = nummern(ebenen.get(name)), erlaubt = new Set(art.map((a) => a[0])), falsch = []; if (d.length !== BREIT * HOCH) { sag(`Ebene „${name}“: ${d.length} statt ${BREIT * HOCH} Kacheln.`); return Array(HOCH).fill(leer.repeat(BREIT)); }
    const r = Array.from({ length: HOCH }, (_, y) => Array.from({ length: BREIT }, (_, x) => { const g = d[y * BREIT + x]; if (!g && name === EBENEN.bewuchs) return ' '; const z = zeichen.get(g & 0x1fffffff); if (!z || z[0] !== name.toLowerCase() || !erlaubt.has(z[1])) { falsch.push(`${x},${y}`); return leer; } return z[1]; }).join(''));
    if (falsch.length) sag(`Ebene „${name}“: ${falsch.length} leere oder fremde Kacheln, die erste bei ${falsch[0]}.`); return r;
  };
  const boden = gitter(EBENEN.boden, BODEN, '#'), bewuchs = gitter(EBENEN.bewuchs, BEWUCHS, ' '), at = (x, y) => boden[y]?.[x] ?? '#';
  /** Objekte einer Ebene in Kacheln */
  const objekte = (name) => { const seen = new Set(); return (ebenen.get(name).objects ?? []).map((o) => {
    const id = o.name, q = { id, x: o.x / T, y: o.y / T, w: o.width / T, h: o.height / T, ...eigen(o) }; if (!id) sag(`Ebene „${name}“: Ein Objekt bei ${q.x},${q.y} hat keinen Namen.`); else if (seen.has(id)) sag(`Ebene „${name}“: „${id}“ gibt es zweimal.`); seen.add(id);
    if (![q.x, q.y, q.w, q.h].every(Number.isInteger) || o.rotation) sag(`Ebene „${name}“: „${id}“ sitzt nicht im Raster. In Tiled hilft Ansicht, Einrasten, Am Gitter einrasten.`); if (q.x < 0 || q.y < 0 || q.x + q.w > BREIT || q.y + q.h > HOCH) sag(`Ebene „${name}“: „${id}“ ragt über den Kartenrand.`); return q;
  }); };
  const genau = (name, soll) => { const l = objekte(name), ist = new Set(l.map((o) => o.id)); for (const id of soll) if (!ist.has(id)) sag(`Ebene „${name}“: „${id}“ fehlt. Das Spiel braucht diesen Eintrag.`); for (const id of ist) if (id && !soll.includes(id)) sag(`Ebene „${name}“: „${id}“ kennt das Spiel nicht.`); return l.filter((o) => soll.includes(o.id)); };
  const amHof = (o) => o.x < FARM.x + FARM.w && o.x + Math.max(1, o.w) > FARM.x && o.y < FARM.y + FARM.h && o.y + Math.max(1, o.h) > FARM.y;
  const frei = HOUSES.filter((h) => !h.hof), haeuser = genau(EBENEN.haeuser, frei.map((h) => h.id)), stand = HOUSES.filter((h) => h.hof).map((h) => ({ ...h }));
  for (const o of haeuser) { const h = frei.find((q) => q.id === o.id); if (o.w !== h.w || o.h !== h.h) sag(`Haus „${o.id}“ muss ${h.w} x ${h.h} Kacheln groß bleiben, so groß ist die Zeichnung.`); if (amHof(o)) sag(`Haus „${o.id}“ steht auf dem Hof. Der Platz gehört den Spielern.`); stand.push({ ...h, x: o.x, y: o.y }); }
  stand.forEach((a, i) => stand.slice(i + 1).forEach((b) => { if (a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h) sag(`Die Häuser „${a.id}“ und „${b.id}“ überschneiden sich.`); }));
  const bilder = new Set([...Object.keys(DINGE), ...Object.keys(BESONDERE), ...Object.keys(GERAETE), 'stand-rot', 'stand-blau', 'stand-gelb', 'stand-gruen']), projekte = new Set(PROJECTS.map((p) => p.id));
  const dinge = objekte(EBENEN.dinge).map((o) => {
    if (HOF_DINGE.some((p) => p.id === o.id)) sag(`Ding „${o.id}“ gibt es schon fest auf dem Hof.`); if (amHof(o)) sag(`Ding „${o.id}“ steht auf dem Hof. Der Platz gehört den Spielern.`); if (!bilder.has(o.bild)) sag(`Ding „${o.id}“: Das Bild „${o.bild ?? ''}“ gibt es nicht.`); if (o.h > 1) sag(`Ding „${o.id}“ darf nur eine Kachel tief sein.`);
    for (const k of ['nach', 'vor']) if (o[k] && !projekte.has(o[k])) sag(`Ding „${o.id}“: Das Stadtprojekt „${o[k]}“ gibt es nicht.`); if (o.aktion && !(o.aktion in AKTIONEN)) sag(`Ding „${o.id}“: Die Aktion „${o.aktion}“ gibt es nicht.`);
    // Breite 0 heißt: Das Bild sitzt auf der Kachelkante. Der Fußpunkt ist sonst die mittlere Kachel.
    const n = o.fest === false ? undefined : o.w; return { id: o.id, art: o.bild, x: o.x + Math.floor(o.w / 2), y: o.y, ...(n !== undefined && { solid: n }), ...(o.nach && { after: o.nach }), ...(o.vor && { before: o.vor }), ...(o.aktion && { use: o.aktion }) };
  });
  for (const [a, was] of Object.entries(AKTIONEN)) if (!dinge.some((p) => p.use === a)) sag(`Nirgends steht ein Ding mit der Aktion „${a}“ (${was}).`);
  const punkte = genau(EBENEN.punkte, ORT_NAMEN.punkte), sperren = genau(EBENEN.sperren, ORT_NAMEN.sperren), funde = genau(EBENEN.funde, ORT_NAMEN.funde); for (const o of [...sperren, ...funde]) if (o.w < 1 || o.h < 1) sag(`„${o.id}“ braucht eine Fläche.`);
  // Felswände sind drei Reihen hoch gezeichnet
  const zacken = []; boden.forEach((r, y) => { for (let x = 0; x < BREIT; x++) if (r[x] === '^' && y + 1 < HOCH && at(x, y + 1) !== '^' && !(at(x, y - 1) === '^' && at(x, y - 2) === '^')) zacken.push(`${x},${y}`); }); if (zacken.length) sag(`Fels muss über einer Kante mindestens drei Reihen hoch sein. Zu schmal an ${zacken.length} Stellen, die erste bei ${zacken[0]}.`);
  // Alles muss zu Fuß erreichbar sein, wenn alle Sperren offen sind und alles gebaut ist
  const zu = new Uint8Array(BREIT * HOCH), k = (x, y) => y * BREIT + x; for (let y = 0; y < HOCH; y++) for (let x = 0; x < BREIT; x++) if (WAND.includes(at(x, y)) || HINDERNIS.includes(bewuchs[y][x])) zu[k(x, y)] = 1;
  const baumIm = []; for (const h of stand) for (let y = h.y; y < h.y + h.h; y++) for (let x = h.x; x < h.x + h.w; x++) { if (HINDERNIS.includes(bewuchs[y]?.[x] ?? ' ')) baumIm.push(h.id); zu[k(x, y)] = 1; } for (const id of new Set(baumIm)) sag(`Im Haus „${id}“ steht Bewuchs.`);
  for (const p of [...HOF_DINGE, ...dinge]) for (let i = 0; i < (p.solid ?? 0); i++) zu[k(p.x - Math.floor(p.solid / 2) + i, p.y)] = 1;
  const da = new Uint8Array(BREIT * HOCH), Q = [k(START.x, START.y)]; da[Q[0]] = 1; for (let i = 0; i < Q.length; i++) { const x = Q[i] % BREIT, y = Math.floor(Q[i] / BREIT); for (const [u, v] of VIER) { const X = x + u, Y = y + v, n = k(X, Y); if (X >= 0 && Y >= 0 && X < BREIT && Y < HOCH && !da[n] && !zu[n]) { da[n] = 1; Q.push(n); } } }
  const nah = (x, y) => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (da[k(x + i, y + j)]) return true; return false; };
  // Auf die Insel fährt nur die Fähre. Von dort aus wird ein zweites Mal gesucht.
  const faehren = punkte.find((p) => p.id === 'insel'); if (faehren && !zu[k(faehren.x, faehren.y)]) { const R = [k(faehren.x, faehren.y)]; da[R[0]] = 1; for (let i = 0; i < R.length; i++) { const x = R[i] % BREIT, y = Math.floor(R[i] / BREIT); for (const [u, v] of VIER) { const n = k(x + u, y + v); if (!da[n] && !zu[n]) { da[n] = 1; R.push(n); } } } }
  for (const h of stand) { const [x, y] = doorOf(h); if (!da[k(x, y)]) sag(`Die Tür von „${h.id}“ bei ${x},${y} ist nicht zu erreichen (Boden „${at(x, y)}“).`); } for (const p of punkte) if (!da[k(p.x, p.y)]) sag(`Der Treffpunkt „${p.id}“ bei ${p.x},${p.y} ist nicht zu erreichen.`);
  for (const p of dinge) if (p.use && !nah(p.x, p.y)) sag(`An das Ding „${p.id}“ bei ${p.x},${p.y} kommt niemand heran.`); for (const e of ELVES) if (!e.level && !nah(e.x, e.y)) sag(`An die Elfe ${e.name} bei ${e.x},${e.y} kommt niemand heran.`);
  return { fehler, boden, bewuchs, orte: { haeuser: Object.fromEntries(haeuser.map((o) => [o.id, [o.x, o.y]])), sperren: Object.fromEntries(sperren.map((o) => [o.id, [o.x, o.y, o.x + o.w - 1, o.y + o.h - 1]])), punkte: Object.fromEntries(punkte.map((o) => [o.id, [o.x, o.y]])), funde: Object.fromEntries(funde.map((o) => [o.id, [o.x, o.y, o.x + o.w - 1, o.y + o.h - 1]])), dinge } };
}
export const KARTE = path.join(root, 'karten/welt.tmj'), lade = (f) => JSON.parse(fs.readFileSync(f, 'utf8')), satzVon = (q) => lade(path.join(root, 'karten', q));
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  let r; try { r = pruefe(lade(KARTE), satzVon); } catch (e) { r = { fehler: [e.message] }; }
  if (r.fehler.length) { console.error(`Die Karte karten/welt.tmj hat ${r.fehler.length} Fehler:\n${r.fehler.slice(0, 40).map((f) => `  - ${f}`).join('\n')}`); process.exit(1); }
  const welt = path.join(root, 'packages/content/src/world'), kopf = '/** Erzeugt aus karten/welt.tmj (Editor Tiled) von tools/world/einlesen.mjs, nicht von Hand ändern. */\n', zeilen = (a) => a.map((z) => JSON.stringify(z)).join(',\n');
  const schreib = (name, text) => { const f = path.join(welt, name); if (fs.existsSync(f) && fs.readFileSync(f, 'utf8') === text) return false; fs.writeFileSync(f, text); return true; };
  const neu = [schreib('terrain.ts', `${kopf}export const TERRAIN: readonly string[] = [\n${zeilen(r.boden)},\n];\nexport const DECOR: readonly string[] = [\n${zeilen(r.bewuchs)},\n];\n`), schreib('orte.ts', `${kopf}import type { Orte } from './places';\nexport const ORTE: Orte = {\n${Object.entries(r.orte).map(([k, v]) => (Array.isArray(v) ? `  ${k}: [\n${v.map((p) => `    ${JSON.stringify(p)}`).join(',\n')},\n  ]` : `  ${k}: ${JSON.stringify(v)}`)).join(',\n')},\n};\n`)];
  console.log(`Karte geprüft: ${Object.keys(r.orte.haeuser).length} Häuser, ${r.orte.dinge.length} Dinge, ${Object.keys(r.orte.punkte).length} Treffpunkte, alles erreichbar${neu.some(Boolean) ? ', Spieldaten erneuert' : ''}.`);
}
