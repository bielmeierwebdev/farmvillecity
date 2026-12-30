import { newSave } from '@fc/rules';
import { expect, it } from 'vitest';
import { dice } from '../src/saves/dice';
it('würfelt für dieselbe Farm und denselben Tag dasselbe, sonst anderes', () => {
  const s = newSave({ playerName: 'Mia', farmName: 'Hof', birthday: { season: 'sommer', day: 3 } }, () => 0.5), roll = (seed: string, rolls = 0) => { const d = dice(seed, { ...s, clock: { ...s.clock, rolls } }); return [d(), d(), d()]; };
  expect(roll('a')).toEqual(roll('a')); expect(roll('a')).not.toEqual(roll('b')); expect(roll('a')).not.toEqual(roll('a', 1)); for (const x of roll('a')) { expect(x).toBeGreaterThanOrEqual(0); expect(x).toBeLessThan(1); }
});
