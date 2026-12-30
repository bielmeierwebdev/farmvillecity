import { LOOKS, NPCS } from '@fc/content';
import { START_LOOK, type Look } from '@fc/rules';
import { describe, expect, it } from 'vitest';
import { FIGURE, sheetUrl, swaps } from '../src/game/tint';
// @ts-expect-error Zeichenprogramme sind reines JavaScript
import { BEWOHNER, bogen } from '../../../figuren/grob/bogen.mjs';
// @ts-expect-error Zeichenprogramme sind reines JavaScript
import { spieler, stufen } from '../../../figuren/grob/spieler.mjs';

interface Sheet { w: number; h: number; px: Buffer }
const colors = (b: Sheet) => { const s = new Set<number>(); for (let i = 0; i < b.px.length; i += 4) if (b.px[i + 3]) s.add(b.px.readUIntBE(i, 3)); return s; };
describe('Figuren', () => {
  it('haben für jeden Bewohner und jede Spielfigur einen Bogen im erwarteten Maß', () => {
    const all: Sheet[] = [...NPCS.map((n) => bogen(BEWOHNER[n.id])), ...LOOKS.hair.flatMap(([f]) => LOOKS.cut.map(([c]) => bogen(spieler(f, c))))];
    expect(all).toHaveLength(NPCS.length + LOOKS.hair.length * LOOKS.cut.length);
    for (const b of all) expect([b.w, b.h]).toEqual([FIGURE.w * FIGURE.cols, FIGURE.h * 4]);
  });
  it('stehen in jedem Bild mit den Füßen auf derselben Reihe', () => {
    for (const n of NPCS) { const b: Sheet = bogen(BEWOHNER[n.id]); for (let r = 0; r < 4; r++) for (let c = 0; c < FIGURE.cols; c++) { let last = -1; for (let y = 0; y < FIGURE.h; y++) for (let x = 0; x < FIGURE.w; x++) if (b.px[((r * FIGURE.h + y) * b.w + c * FIGURE.w + x) * 4 + 3]) last = y; expect(last, `${n.id} ${r}/${c}`).toBe(Math.floor(FIGURE.foot)); } }
  });
  it('bekommen beim Umfärben genau die gezeichneten Farben', () => {
    const looks: Look[] = [...LOOKS.skin.map((skin) => ({ ...START_LOOK, skin })), ...LOOKS.hairColor.map((hairColor) => ({ ...START_LOOK, hairColor })), ...LOOKS.top.map((top) => ({ ...START_LOOK, top })), ...LOOKS.pants.map((pants) => ({ ...START_LOOK, pants }))];
    for (const l of looks) { const m = swaps(l), base = colors(bogen(spieler(l.hair, l.cut))), want = colors(bogen(spieler(l.hair, l.cut, l))); const got = new Set([...base].map((c) => { const q = m.get(c); return q ? (q[0]! << 16) | (q[1]! << 8) | q[2]! : c; })); expect([...got].sort()).toEqual([...want].sort()); expect(m.size).toBe(Object.values(stufen(l)).flat().length); }
  });
  it('behalten beim Startaussehen die Grundfarben', () => { for (const [k, v] of swaps(START_LOOK)) expect((v[0]! << 16) | (v[1]! << 8) | v[2]!).toBe(k); expect(sheetUrl(START_LOOK)).toBe('/assets/figuren/spieler-kurz-latzhose.png'); });
});
