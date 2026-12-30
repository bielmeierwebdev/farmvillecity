import { LOOKS, NPCS } from '@fc/content';
import { START_LOOK, type Look } from '@fc/rules';
import { describe, expect, it } from 'vitest';
import { drift, WINDY } from '../src/game/wind';
import { COLS, column, compose, ERASE, FIGURE, PEOPLE_COLS, handAt, layers, swaps } from '../src/game/tint';
// @ts-expect-error Zeichenprogramme sind reines JavaScript
import { BEWOHNER, bogen } from '../../../figuren/grob/bogen.mjs';
// @ts-expect-error Zeichenprogramme sind reines JavaScript
import { kinderbogen, krabbelbogen } from '../../../figuren/grob/kinder.mjs';
// @ts-expect-error Zeichenprogramme sind reines JavaScript
import { spieler, stufen, teilbogen } from '../../../figuren/grob/spieler.mjs';
// @ts-expect-error Zeichenprogramme sind reines JavaScript
import { versatz, WINDIG } from '../../../landschaft/wind.mjs';

interface Sheet { w: number; h: number; px: Buffer }
const store = new Map<string, Sheet>(), part = (url: string): Sheet => { const [, art, id] = /figuren\/(\w+)-([\w-]+)\.png/.exec(url)!; let b = store.get(url); if (!b) store.set(url, (b = teilbogen(art, id) as Sheet)); return b; };
/** Setzt die Figur so zusammen wie der Browser */
const built = (l: Look, col: number, row: number) => compose(layers(l).map((q) => { const b = part(q.url); return { width: b.w, data: b.px, top: q.block * 4 * FIGURE.h }; }), l, col * FIGURE.w, row * FIGURE.h, FIGURE.w, FIGURE.h);
const pixels = (d: ArrayLike<number>) => { const o: number[] = []; for (let i = 0; i < d.length; i += 4) o.push(d[i + 3] ? (d[i]! << 16) | (d[i + 1]! << 8) | d[i + 2]! : -1); return o; };
const VIEWS = ['vorn', 'hinten', 'links', 'rechts'];
describe('Figuren', () => {
  it('haben für jeden Bewohner einen Bogen im erwarteten Maß', () => { for (const n of NPCS) { const b: Sheet = bogen(BEWOHNER[n.id]); expect([b.w, b.h]).toEqual([FIGURE.w * PEOPLE_COLS, FIGURE.h * 4]); } });
  it('haben für jedes wählbare Teil einen Bogen mit allen Haltungen', () => {
    for (const art of ['hair', 'cut', 'hat', 'extra'] as const) for (const [id] of LOOKS[art]) { if (id === 'ohne') continue; const b = part(`/assets/figuren/${art}-${id}.png`); expect(b.w, `${art} ${id}`).toBe(COLS * FIGURE.w); expect(b.h % (4 * FIGURE.h)).toBe(0); expect(b.px.some((v) => v > 0), `${art} ${id} ist leer`).toBe(true); }
    for (const h of ['hol', 'mitte', 'schlag', 'trag', 'trag0', 'trag1', 'trag2', 'trag3', 'ritt', 'halt', 'mund', 'tanz0', 'tanz1', 'tanz2', 'tanz3']) { expect(column(h)).toBeGreaterThan(5); for (let r = 0; r < 4; r++) expect(handAt(h, r).every(Number.isFinite), h).toBe(true); }
  });
  it('stehen in jedem Bild mit den Füßen auf derselben Reihe', () => {
    const sheets: [string, Sheet][] = [...NPCS.map((n): [string, Sheet] => [n.id, bogen(BEWOHNER[n.id])]), ...['kurz', 'zopf', 'locken'].map((h): [string, Sheet] => [`Kind ${h}`, kinderbogen(h)]), ['Krabbelkind', krabbelbogen()]];
    for (const [id, b] of sheets) for (let r = 0; r < 4; r++) for (let c = 0; c < FIGURE.cols; c++) { let last = -1; for (let y = 0; y < FIGURE.h; y++) for (let x = 0; x < FIGURE.w; x++) if (b.px[((r * FIGURE.h + y) * b.w + c * FIGURE.w + x) * 4 + 3]) last = y; expect(last, `${id} ${r}/${c}`).toBe(Math.floor(FIGURE.foot)); }
  });
  it('sehen im Spiel aus wie gezeichnet, in jeder Farbe und mit Hut und Zubehör', () => {
    const looks: Look[] = [START_LOOK, ...(['skin', 'hairColor', 'top', 'pants'] as const).flatMap((k) => LOOKS[k].map((c) => ({ ...START_LOOK, [k]: c }) as Look)), ...LOOKS.hat.map(([hat], i) => ({ ...START_LOOK, hat, hair: LOOKS.hair[i % 20]![0], cut: LOOKS.cut[i % 23]![0], top: LOOKS.top[i % 8]!, hairColor: LOOKS.hairColor[i % 10]! }) as Look), ...LOOKS.extra.map(([extra], i) => ({ ...START_LOOK, extra, hair: LOOKS.hair[(i + 7) % 20]![0], cut: LOOKS.cut[(i + 11) % 23]![0], hairColor: LOOKS.hairColor[(i + 3) % 10]! }) as Look)];
    for (const l of looks) { const draw = spieler(l.hair, l.cut, l, { hat: l.hat, extra: l.extra }); for (const [r, v] of VIEWS.entries()) for (const [c, args] of [[4, [-1, false]], [column('tanz1'), [-1, false, 'tanz1']]] as const) expect(pixels(built(l, c, r)), `${JSON.stringify(l)} ${v} ${c}`).toEqual(pixels((draw(v, ...args) as Sheet).px)); }
  });
  it('zeigen nie die Löschfarbe der Hüte', () => { for (const [hat] of LOOKS.hat) for (const [hair] of LOOKS.hair) expect(pixels(built({ ...START_LOOK, hat, hair }, 4, 0))).not.toContain(ERASE); });
  it('behalten beim Startaussehen die Grundfarben', () => { for (const [k, v] of swaps(START_LOOK)) expect((v[0]! << 16) | (v[1]! << 8) | v[2]!).toBe(k); expect(swaps(START_LOOK).size).toBe(Object.values(stufen(START_LOOK)).flat().length); });
});
it('rechnet den Wind im Spiel genauso wie beim Zeichnen', () => { expect(String(WINDY)).toBe(String(WINDIG)); for (let h = -0.2; h <= 1.1; h += 0.05) for (const n of [1, 2] as const) expect(drift(h, n)).toBe(versatz(h, n)); });
