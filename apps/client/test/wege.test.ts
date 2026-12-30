import { FENCES, isPath, PATHS } from '@fc/content';
import { newSave } from '@fc/rules';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { laid } from '../src/game/objects';

it.each(['fruehling', 'sommer', 'herbst', 'winter'])('%s: hat für jede Nachbarschaft ein Bild', (season) => {
  const { frames } = JSON.parse(readFileSync(new URL(`../public/assets/welt/dinge-${season}.json`, import.meta.url), 'utf8')) as { frames: Record<string, unknown> }, missing = new Set<string>();
  for (const k of [...PATHS, ...FENCES]) { if (k === 'weg') { expect(frames).toHaveProperty('weg'); continue; } for (let m = 0; m < 256; m++) for (const n of [undefined, 1]) { const s = newSave({ playerName: 'Mia', farmName: 'Hof', birthday: { season: 'sommer', day: 3 } }, () => 0.1), at = [[0, -1], [1, 0], [0, 1], [-1, 0], [1, -1], [1, 1], [-1, 1], [-1, -1]] as const; at.forEach(([a, b], i) => { if (m & (1 << i)) s.farm.things[`${50 + a},${50 + b}`] = { k: isPath(k) ? k : 'holzzaun' }; }); const f = laid(s, 50, 50, { k, n }).frame; if (!(f in frames)) missing.add(f); } }
  expect([...missing]).toEqual([]);
});
