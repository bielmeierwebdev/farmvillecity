import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import plan from '../src/ui/titelplan.json';
import { lage, WESEN } from '../src/ui/titelweg';

const datei = (p: string) => new URL(`../public/assets/${p}`, import.meta.url);
/** Teich mit etwas Rand, wie in tools/assets/titel.mjs */
const imTeich = (x: number, y: number) => ((x / 16 - 40.6) / 4.7) ** 2 + ((y / 16 - 21) / 2.7) ** 2 < 1;
describe('Titelbild', () => {
  it('jede Figur hat ihre Bilder', () => {
    for (const w of WESEN) if (w.art === 'mensch') expect(fs.existsSync(datei(`figuren/${w.id}.png`)), w.id).toBe(true); else for (const r of [0, 1, 2]) for (const f of [0, 1, 2, 3]) expect(plan.bilder, w.id).toHaveProperty([`t-${w.id}-${r}-${f}`]);
    for (const [k] of plan.dinge) expect(plan.bilder).toHaveProperty([k as string]);
  });
  it('niemand springt, und nur Enten sind auf dem Wasser', () => {
    for (const w of WESEN) { let vor = lage(w, 0); for (let t = 50; t < 150_000; t += 50) { const l = lage(w, t); expect(Math.hypot(l.x - vor.x, l.y - vor.y), `${w.id} bei ${t}`).toBeLessThan((w.tempo * 50) / 1000 + 0.01); if (imTeich(l.x, l.y) !== (w.id === 'ente')) throw new Error(`${w.id} bei ${t}: ${l.x}, ${l.y}`); vor = l; } }
  });
  it('wer anhält, steht still', () => { const g = WESEN.find((w) => w.id === 'gustav')!; expect(lage(g, 100)).toEqual({ x: 182, y: 196, blick: 'vorn', geht: false }); });
});
