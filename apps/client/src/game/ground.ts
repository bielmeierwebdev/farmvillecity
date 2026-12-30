import { cropById, DECOR, FARM, GATES, TERRAIN, WORLD_H, WORLD_W } from '@fc/content';
import { done, gateOpen, hash, houseAt, houseStands, tileKey, type SaveState } from '@fc/rules';

/**
 * Zeichnet den Boden der Außenkarte in Stücken zu 16 x 16 Kacheln. Bodenarten liegen als Schichten übereinander:
 * Jede Schicht kennt die vier Ecken einer Zelle, die Zellen sind gegen die Kacheln um eine halbe Kachel versetzt.
 */
export const T = 16, CHUNK = 16, PX = T * CHUNK;
export interface GroundSheet { image: CanvasImageSource; block: Record<string, number>; wall: number }
/** Bodenzeichen an einer Stelle der Karte */
export const at = (x: number, y: number) => TERRAIN[Math.min(WORLD_H - 1, Math.max(0, y))]![Math.min(WORLD_W - 1, Math.max(0, x))]!;
const is = (set: string) => { const s = new Set(set); return (x: number, y: number) => s.has(at(x, y)); };
const river = is('a'), sea = is('~'), water = is('~a='), pier = is('=');
/** Steht an dieser Stelle Wasser aus dem Meer oder aus dem Fluss? Stege zählen zum Wasser darunter. */
function salty(x: number, y: number) { for (let r = 0; r < 8; r++) for (const [a, b] of [[0, r], [r, 0], [-r, 0], [0, -r]] as const) { if (sea(x + a, y + b)) return true; if (river(x + a, y + b)) return false; } return false; }
type Layer = [block: string, inside: (x: number, y: number) => boolean];
/** Weiches Rauschen: Werte an einem Gitter mit fünf Kacheln Abstand, dazwischen gleitend */
const noise = (x: number, y: number) => { const a = x / 5, b = y / 5, i = Math.floor(a), j = Math.floor(b), s = (t: number) => t * t * (3 - 2 * t), u = s(a - i), v = s(b - j), q = (p: number, r: number) => hash(p, r, 61); return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v; };
/** Grasflecken auf der offenen Hoferde. Nur fürs Auge: Hier darf man genauso hacken und bauen. */
export const turf = (x: number, y: number) => at(x, y) === 'e' && x >= FARM.x && y >= FARM.y && x < FARM.x + FARM.w && y < FARM.y + FARM.h && noise(x, y) + (hash(x, y, 62) - 0.5) * 0.08 > 0.51;
const soil = (x: number, y: number) => 'e.'.includes(at(x, y)) && !turf(x, y);
const wood = is('w#'), layers = (s: SaveState): Layer[] => {
  const paved = done(s, 'markt') ? is('p') : () => false;
  return [['lichtgras', is('gb')], ['schattengras', wood], ['moor', is('m')], ['hain', is('z')], ['sand', (x, y) => at(x, y) === 's' || (water(x, y) && y > 164)], ['berg', is('r')], ['gipfel', is('^')], ['dickicht', is('#')], ['erde', (x, y) => soil(x, y) || (!done(s, 'markt') && at(x, y) === 'p')], ['platten', paved]];
};
const mask = (f: (x: number, y: number) => boolean, x: number, y: number) => (f(x, y) ? 1 : 0) | (f(x + 1, y) ? 2 : 0) | (f(x, y + 1) ? 4 : 0) | (f(x + 1, y + 1) ? 8 : 0);
const pat = (x: number, y: number) => (((x % 4) + 4) % 4) + 4 * (((y % 4) + 4) % 4);
const run = (x: number, y: number, dx: number, dy: number) => { let n = 1; for (const d of [1, -1]) for (let i = 1; i < 12 && pier(x + dx * i * d, y + dy * i * d); i++) n++; return n; };

export function hasWater(cx: number, cy: number) { for (let y = cy * CHUNK - 1; y <= (cy + 1) * CHUNK; y++) for (let x = cx * CHUNK - 1; x <= (cx + 1) * CHUNK; x++) if (water(x, y)) return true; return false; }
/** Fuß einer Felswand: Fels, unter dem kein Fels mehr liegt */
export const cliff = (x: number, y: number) => at(x, y) === '^' && at(x, y + 1) !== '^';

export function drawGround(g: CanvasRenderingContext2D, sheet: GroundSheet, s: SaveState, cx: number, cy: number, frame: number) {
  const X0 = cx * CHUNK, Y0 = cy * CHUNK, { image, block } = sheet;
  const put = (name: string, col: number, row: number, x: number, y: number, w = T, h = T) => { const b = block[name]!; g.drawImage(image, (b % 4) * 256 + col * T, Math.floor(b / 4) * 256 + row * T, w, h, x, y, w, h); };
  g.clearRect(0, 0, PX, PX);
  for (let y = 0; y < CHUNK; y++) for (let x = 0; x < CHUNK; x++) put('sonst', pat(X0 + x, Y0 + y), 0, x * T, y * T);
  const all = layers(s), earth = soil;
  for (let y = -1; y < CHUNK; y++) for (let x = -1; x < CHUNK; x++) {
    const wx = X0 + x, wy = Y0 + y, px = x * T + 8, py = y * T + 8, p = pat(wx, wy);
    for (const [name, f] of all) { const m = mask(f, wx, wy); if (m) put(name, p, m, px, py); }
    if (mask(earth, wx, wy) === 15) put('sonst', Math.floor(hash(wx, wy, 80) * 8), 1, px, py);
    const w = mask(water, wx, wy); if (w) put(`${salty(wx, wy) || salty(wx + 1, wy + 1) ? 'meer' : 'fluss'}${frame}`, p, w, px, py);
    if (w === 15) { const deep = mask((a, b) => sea(a, b) && b > 184, wx, wy); if (deep) put('tief', p, deep, px, py); }
  }
  // Stege und Brücken. Die Haselbrücke fehlt, bis sie gebaut ist.
  const [bx, by, bX, bY] = GATES.find((q) => q.id === 'bruecke')!.rect, there = (x: number, y: number) => pier(x, y) && !(x >= bx && x <= bX && y >= by && y <= bY && !gateOpen(s, 'bruecke'));
  for (let y = 0; y < CHUNK; y++) for (let x = 0; x < CHUNK; x++) { const wx = X0 + x, wy = Y0 + y; if (!there(wx, wy)) continue; const across = run(wx, wy, 1, 0) > run(wx, wy, 0, 1), m = (there(wx, wy - 1) ? 1 : 0) | (there(wx + 1, wy) ? 2 : 0) | (there(wx, wy + 1) ? 4 : 0) | (there(wx - 1, wy) ? 8 : 0); put('steg', (across ? 8 : 0) + ((across ? wx : wy) % 8), m, x * T, y * T); }
  // Felswände: 48 hoch, der Fuß steht auf der untersten Felskachel
  const wall = block.sonst!, sx = (wall % 4) * 256, sy = Math.floor(wall / 4) * 256;
  for (let y = 0; y < CHUNK + 3; y++) for (let x = 0; x < CHUNK; x++) { const wx = X0 + x, wy = Y0 + y; if (!cliff(wx, wy)) continue; const e = (cliff(wx - 1, wy) ? 0 : 1) | (cliff(wx + 1, wy) ? 0 : 2); g.drawImage(image, sx + (e * 4 + (((wx % 4) + 4) % 4)) * T, sy + 4 * T, T, 48, x * T, (y + 1) * T - sheet.wall, T, 48); }
}
/** Beete, Feuchtigkeit und Dünger. `green` zeichnet das Gewächshaus. */
export function drawField(g: CanvasRenderingContext2D, sheet: GroundSheet, s: SaveState, x0: number, y0: number, w: number, h: number, green = false) {
  const { image, block } = sheet, tiles = s.farm.tiles, tile = (x: number, y: number) => tiles[tileKey(x, y, green)]; g.clearRect(0, 0, w * T, h * T);
  const put = (name: string, col: number, row: number, x: number, y: number) => { const b = block[name]!; g.drawImage(image, (b % 4) * 256 + col * T, Math.floor(b / 4) * 256 + row * T, T, T, x * T, y * T, T, T); };
  const near = (f: (x: number, y: number) => boolean, x: number, y: number) => (f(x, y - 1) ? 1 : 0) | (f(x + 1, y) ? 2 : 0) | (f(x, y + 1) ? 4 : 0) | (f(x - 1, y) ? 8 : 0), tilled = (x: number, y: number) => !!tile(x, y), wet = (x: number, y: number) => !!tile(x, y)?.w;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const X = x0 + x, Y = y0 + y, t = tile(X, Y); if (!t) continue; const p = pat(X, Y);
    put('acker', p, near(tilled, X, Y), x, y); if (t.w) put('nass', p, near(wet, X, Y), x, y); if (t.f) put('sonst', X % 4, 2, x, y); if (t.crop && t.crop.age === 0 && cropById.has(t.crop.id)) put('sonst', t.w ? 5 : 4, 2, x, y);
  }
}
/** Bodenbewuchs, der flach liegt und nichts verdeckt */
export const FLOWERS = ['margerite', 'butterblume', 'nelke', 'klee', 'margerite', 'butterblume'];
export const decorChar = (x: number, y: number) => DECOR[y]?.[x] ?? ' ';
export const underHouse = (s: SaveState, x: number, y: number) => { const h = houseAt(x, y); return !!h && houseStands(s, h); };
