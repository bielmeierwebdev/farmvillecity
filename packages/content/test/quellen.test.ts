import fs from 'node:fs';
import { expect, it } from 'vitest';
import { ANIMALS, CRAFTS, CROPS, DAILY_GIFTS, DISHES, FEAST_SHOP, FISH, FORAGE, FRUIT_TREES, ITEMS, MONSTERS, offers, SEASONS, SHOPS, WORKSHOPS, ZONES } from '../src';

/** Alles, was man irgendwo bekommt. Was Räumen, Sammeln, Briefe und Regeln hergeben, steht als Kennung in den Regeln. */
it('hat für jeden Gegenstand eine Quelle im Spiel', () => {
  const src = fs.readdirSync(new URL('../../rules/src/', import.meta.url)).map((f) => fs.readFileSync(new URL(`../../rules/src/${f}`, import.meta.url), 'utf8')).join('\n'), text = JSON.stringify(SHOPS);
  const got = new Set([...CROPS.map((c) => c.id), ...ANIMALS.map((a) => a.product), ...FISH.map((f) => f.id), ...FRUIT_TREES.map((t) => t.id), ...MONSTERS.flatMap((m) => m.loot.map((l) => l[0])), ...ZONES.flatMap((z) => [...z.gems, ...z.ores.map((o) => o[0])]), ...WORKSHOPS.flatMap((w) => w.recipes.map((r) => r.out)), ...CRAFTS.map((c) => c.out), ...DISHES.map((d) => d.id), ...FEAST_SHOP.map((x) => x[0]), ...DAILY_GIFTS.map((x) => x[0]), ...Object.values(FORAGE).flatMap((f) => Object.values(f).flat()), ...SHOPS.flatMap((s) => SEASONS.flatMap((q) => Array.from({ length: 8 }, (_, w) => offers(s.id, q, 10, w)).flat().map((o) => o.item)))]);
  const none = ITEMS.filter((i) => !got.has(i.id) && !text.includes(`"${i.id}"`) && !new RegExp(`['"\`]${i.id}['"\`]|[{ ,]${i.id}:`).test(src)).map((i) => i.id); expect(none).toEqual([]);
});
