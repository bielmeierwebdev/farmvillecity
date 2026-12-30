import { furnKind, homeArts } from '@fc/content';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

it('hat für jedes Möbel des eigenen Hauses ein Bild und einen Schatten', () => {
  const text = readFileSync(new URL('../../../apps/client/public/assets/welt/raeume.json', import.meta.url), 'utf8'), missing = homeArts().flatMap((a) => [`m-${a}`, ...(furnKind(a) === 'boden' ? [`u-${a}`] : [])]).filter((k) => !text.includes(`"${k}"`)); expect(missing).toEqual([]);
});
