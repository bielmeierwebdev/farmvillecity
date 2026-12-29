import { describe, expect, it } from 'vitest';
import { arrival, canFurnish, DAY_MS, findPath, HOUSE_IN, INNER, innerOcc, innerOf, isBlocked, MAP_SIZE, NPC_IDS, NPCS, npcAt, OCCS, PLACES, shut, waresAt, itemDef, type PlaceId } from '../src/index';

const ids = Object.keys(INNER) as PlaceId[];
describe('Dorfhäuser von innen', () => {
  it.each(ids)('%s ist richtig eingerichtet und begehbar', (p) => {
    const r = INNER[p], occ = innerOcc(p), area = innerOf(p), free = (x: number, y: number) => !isBlocked(occ, x, y, area);
    const others = (id: string) => Object.fromEntries(Object.entries(r.furniture).filter(([k]) => k !== id));
    for (const o of Object.values(r.furniture)) expect(canFurnish(others(o.id), r.mask, o.kind, o.x, o.y, o.rot), `${o.kind} ${o.x},${o.y}`).toBe(true);
    const from = { x: Math.floor(HOUSE_IN.x), y: Math.floor(HOUSE_IN.y) }, way = (x: number, y: number) => findPath(MAP_SIZE, (a, b) => !free(a, b), () => 1, from, [{ x, y }]);
    for (const g of r.guests) expect(way(g.x, g.y), `Gast ${g.x},${g.y}`).toBeTruthy();
    expect(free(r.host.x, r.host.y)).toBe(true);
    const counters = Object.values(r.furniture).filter((o) => o.kind === 'shop_counter');
    if (waresAt(p, 1).length) expect(counters.some((o) => way(o.x, o.y + 1) || way(o.x + 1, o.y + 1))).toBe(true);
    // Drinnen kommt man an der Matte an, draußen vor der Tür
    expect(arrival(occ, area)).toEqual(HOUSE_IN); const { door, area: out } = PLACES[p]; expect(isBlocked(OCCS[out], door.x, door.y, out)).toBe(false); expect(arrival(OCCS[out], out, null, area)).toEqual({ x: door.x + 0.5, y: door.y + 0.5 });
    // Einkaufen und Weiterverkaufen lohnt sich nie
    for (const w of waresAt(p, 3)) expect(w.price).toBeGreaterThan(itemDef(w.item).sellPrice);
  });
  it('hat Öffnungszeiten, gute Freunde dürfen immer herein', () => {
    const at = (h: number) => 40 * DAY_MS + (h / 24) * DAY_MS; expect(shut('bakery', 0, at(10))).toBeNull(); expect(shut('bakery', 0, at(22))).toContain('Geschlossen'); expect(shut('bakery', 4, at(22))).toBeNull();
  });
  it('trifft jede Person im Lauf eines Tages irgendwann draußen oder drinnen wach an', () => {
    for (const id of NPC_IDS) { const l = Array.from({ length: 96 }, (_, i) => npcAt(id, 41 * DAY_MS + (i / 96) * DAY_MS, {})); expect(l.some((p) => !p.inside && p.area !== 'farm'), id).toBe(true); expect(l.some((p) => p.area === innerOf(NPCS[id].home as PlaceId)), id).toBe(true); }
  });
});
