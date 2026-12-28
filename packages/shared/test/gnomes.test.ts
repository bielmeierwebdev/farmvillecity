import { describe, expect, it } from 'vitest';
import {
  AREAS, applyAction, DAY_MS, dayStart, DEFAULT_AVATAR, GNOME_ALL, GNOME_FIND, GNOME_IDS, GNOME_REAP, gnomeDef, gnomeAwake, gnomeSpot, HIDEOUTS, isWet, key, MAPS, mergePatch, NEW_LIFE, OCCS, isBlocked, starterFarm, xpForLevel, weatherOf,
  type FarmState, type GnomeId, type SharedArea,
} from '../src/index';

const DAY = 700, H = DAY_MS / 24, id = () => 'n';
function fresh(): FarmState {
  const now = dayStart(DAY), s = starterFarm(now), objects = Object.fromEntries(s.objects.map((o, i) => [`o${i}`, { ...o, id: `o${i}` }]));
  return { player: { id: 'p', name: 'Mia', avatar: DEFAULT_AVATAR, coins: 0, gems: 0, xp: xpForLevel(6), stats: {}, claimed: [], daily: { day: 0, counts: {}, claimed: [] }, playSeconds: 0, createdAt: now, store: 5, life: NEW_LIFE }, plots: {}, objects, inventory: {}, bonds: {}, animals: {}, jobs: {}, furniture: {} };
}
const farm = fresh().objects;
/** Nächster Zeitpunkt, zu dem dieser Wichtel in seinem Versteck steckt. */
const when = (g: GnomeId, from = dayStart(DAY)) => { for (let t = from; t < from + 40 * DAY_MS; t += H / 2) if (gnomeSpot(g, t, farm)) return t; throw new Error(g); };

describe('Verstecke', () => {
  it('jeder Wichtel ist regelmäßig da, wechselt die Stelle und ist zu Fuß erreichbar', () => {
    for (const g of GNOME_IDS) {
      const spots = new Set<string>(), { area } = gnomeDef(g); let hours = 0;
      for (let d = DAY; d < DAY + 60; d++) for (let h = 0; h < 24; h++) {
        const t = dayStart(d) + (h + 0.5) * H, s = gnomeSpot(g, t, farm); expect(!!s, `${g} ${h}`).toBe(gnomeAwake(g, t)); if (!s) continue; hours++; spots.add(s.object);
        const o = (area === 'farm' ? farm : MAPS[area as SharedArea])[s.object]; expect(HIDEOUTS[o.kind]).toBeTruthy(); expect(Math.hypot(s.x - o.x - 0.5, s.y - o.y - 0.5)).toBeLessThan(0.6);
        if (area !== 'farm') expect(isBlocked(OCCS[area as SharedArea], o.x + 1, o.y + 1, area)).toBe(false);
      }
      expect(hours / 60, g).toBeGreaterThan(4); expect(spots.size, g).toBeGreaterThan(area === 'farm' ? 1 : 5);
    }
  });
  it('bleibt nachts über Mitternacht im selben Versteck', () => { const t = dayStart(DAY); expect(gnomeSpot('funkel', t - H, farm)!.object).toBe(gnomeSpot('funkel', t + H, farm)!.object); });
  it('steckt in jedem öffentlichen Gebiet höchstens einer', () => { const a = GNOME_IDS.map((g) => gnomeDef(g).area); expect(new Set(a).size).toBe(a.length); expect(a.length).toBe(Object.keys(AREAS).length); });
});
describe('Finden und helfen', () => {
  it('jeder lässt sich genau einmal finden, alle zusammen bringen eine Zugabe', () => {
    let s = fresh(), t = dayStart(DAY); expect(() => applyAction(s, { type: 'gnome', id: 'krume' }, t, id)).toThrow('niemand');
    for (const g of GNOME_IDS) { expect(() => applyAction(s, { type: 'gnomeHelp', id: g }, t, id)).toThrow('noch nicht gefunden'); t = when(g, t); const c = s.player.coins; s = mergePatch(s, applyAction(s, { type: 'gnome', id: g }, t, id)); expect(s.player.coins).toBe(c + GNOME_FIND.coins + (g === GNOME_IDS[7] ? GNOME_ALL.coins : 0)); expect(() => applyAction(s, { type: 'gnome', id: g }, t, id)).toThrow('kennst'); }
    expect(Object.keys(s.player.life.gnomes)).toHaveLength(8);
  });
  const all = (s: FarmState): FarmState => ({ ...s, player: { ...s.player, life: { ...s.player.life, gnomes: Object.fromEntries(GNOME_IDS.map((g) => [g, -1])) } } });
  const dry = (() => { let d = DAY; while (weatherOf(d) !== 'sun') d++; return dayStart(d) + 10 * H; })();
  it('bringt Waren einmal je Spieltag', () => {
    let s = all(fresh()); for (const g of GNOME_IDS.filter((e) => gnomeDef(e).job === 'bring')) { const d = gnomeDef(g), c = s.player.coins; s = mergePatch(s, applyAction({ ...s, inventory: {} }, { type: 'gnomeHelp', id: g }, dry, id)); for (const [i, n] of Object.entries(d.items ?? {})) expect(s.inventory[i]).toBe(n); expect(s.player.coins).toBe(c + (d.coins ?? 0)); expect(() => applyAction(s, { type: 'gnomeHelp', id: g }, dry, id)).toThrow('heute schon'); applyAction(s, { type: 'gnomeHelp', id: g }, dry + DAY_MS, id); }
  });
  it('gießt, erntet und striegelt wirklich, und verbraucht den Tag nicht, wenn es nichts zu tun gibt', () => {
    const s = all(fresh()); for (const g of ['tropf', 'knolle', 'flausch'] as const) expect(() => applyAction(s, { type: 'gnomeHelp', id: g }, dry, id)).toThrow('Gerade ist');
    s.plots = Object.fromEntries(Array.from({ length: 25 }, (_, i) => [key(i, 5), { x: i, y: 5, crop: 'wheat' as const, progress: 0, at: dry, wetUntil: 0 }]));
    const w = mergePatch(s, applyAction(s, { type: 'gnomeHelp', id: 'tropf' }, dry, id)); expect(Object.values(w.plots).every((p) => isWet(p, dry))).toBe(true); expect(w.player.stats.water).toBe(25);
    const later = dry + 5 * 3_600_000, p = applyAction(w, { type: 'gnomeHelp', id: 'knolle' }, later, id), r = mergePatch(w, p); expect(Object.values(r.plots).filter((e) => !e.crop)).toHaveLength(GNOME_REAP); expect(r.inventory.wheat).toBeGreaterThanOrEqual(GNOME_REAP); expect(r.player.stats.harvest).toBe(GNOME_REAP); expect(r.player.life.gnomes.knolle).toBeGreaterThan(0); expect(r.player.gems).toBe((p.levelUp ?? 6) - 6);
    s.animals = { a: { id: 'a', home: 'h', kind: 'cow', name: 'Berta', food: 0, care: 0, progress: 0, at: dry, well: 0 } }; s.objects = { ...s.objects, h: { id: 'h', kind: 'shed', x: 14, y: 20, rot: 0 } };
    expect(mergePatch(s, applyAction(s, { type: 'gnomeHelp', id: 'flausch' }, dry, id)).animals.a.care).toBeGreaterThan(0);
  });
});
