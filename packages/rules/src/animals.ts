import { animalById, BUILDINGS, type AnimalKind } from '@fc/content';
import { atLeast, count, emit, gainXp, give, need, power, reward, tire, type Ctx } from './core';
import { pay } from './core';
import type { Animal, SaveState } from './save';
const petName = (n: string) => { const t = n.normalize('NFC').trim(); need(t.length >= 1 && t.length <= 14 && /^[\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N} .'’-]*$/u.test(t), 'Der Name darf 1 bis 14 Buchstaben haben.'); return t; };
export const capOf = (s: SaveState, home: string) => { const t = s.farm.buildings[home] ?? 0; return t ? BUILDINGS.find((b) => b.id === home)!.tiers[t - 1]!.cap : 0; };
export const inHome = (s: SaveState, home: string) => s.animals.list.filter((a) => animalById.get(a.kind)?.home === home);
export const grown = (a: Animal) => a.age >= (animalById.get(a.kind)?.grow ?? 0);
export const animalHearts = (a: Animal) => Math.floor(a.love / 100);
export const animalPrice = (a: Animal, k: AnimalKind) => Math.round(k.price * (0.4 + (a.love / 1000) * 0.9) * (grown(a) ? 1 : 0.6));

export function buyAnimal(c: Ctx, kind: string, name: string) {
  const k = animalById.get(kind); need(k, 'Dieses Tier gibt es nicht.'); const tier = c.s.farm.buildings[k.home] ?? 0; need(tier >= k.tier, `Dafür brauchst du ${BUILDINGS.find((b) => b.id === k.home)!.tiers[k.tier - 1]!.name}.`); need(inHome(c.s, k.home).length < capOf(c.s, k.home), 'Dort ist kein Platz mehr.');
  pay(c, k.price); c.s.animals.list.push({ id: c.s.animals.nextId++, kind, name: petName(name), age: 0, love: 0, fed: true, petted: false, wait: k.every, ready: 0 }); atLeast(c, 'tiere', c.s.animals.list.length); gainXp(c, 'tiere', 10);
}
const find = (c: Ctx, id: number) => { const a = c.s.animals.list.find((x) => x.id === id); need(a, 'Dieses Tier ist nicht mehr hier.'); return a; };
export function sellAnimal(c: Ctx, id: number) { const a = find(c, id), n = animalPrice(a, animalById.get(a.kind)!); c.s.animals.list = c.s.animals.list.filter((x) => x !== a); c.s.wallet.coins += n; emit(c, { type: 'coins', n }); }
export function pet(c: Ctx, id: number) { const a = find(c, id); need(!a.petted, `${a.name} ist für heute zufrieden.`); a.petted = true; a.love = Math.min(1000, a.love + 15 + power(c.s, 'tiere')); count(c, 'gestreichelt'); gainXp(c, 'tiere', 5); }
/** Melken, scheren, Eier einsammeln */
export function gather(c: Ctx, id: number) {
  const a = find(c, id), k = animalById.get(a.kind)!; need(a.ready > 0, `${a.name} hat gerade nichts für dich.`); tire(c, 2); const l = power(c.s, 'tiere'), r = c.random(), h = a.love / 1000, q = r < h * 0.25 + l * 0.02 - 0.05 ? 2 : r < h * 0.6 + l * 0.03 ? 1 : 0;
  give(c, k.product, 1, h >= 0.95 && l >= 8 && r < 0.12 ? 3 : q); if (a.kind === 'ente' && a.love >= 500 && c.random() < 0.3) reward(c, 'feder'); a.ready = 0; a.love = Math.min(1000, a.love + 5); gainXp(c, 'tiere', 10);
}
export const troughs = (s: SaveState, home: string) => inHome(s, home).filter((a) => !a.fed).length;
export function feed(c: Ctx, home: string) { const l = inHome(c.s, home).filter((a) => !a.fed); need(l.length, 'Alle sind satt.'); let n = 0; for (const a of l) { if (c.s.farm.hay > 0) c.s.farm.hay--; else if (c.s.bag.slots.some((x) => x?.id === 'heu')) { const i = c.s.bag.slots.findIndex((x) => x?.id === 'heu'), x = c.s.bag.slots[i]!; if (!--x.n) c.s.bag.slots[i] = null; } else break; a.fed = true; n++; } need(n, 'Du hast kein Heu. Tarek und Rosalie verkaufen welches, oder du mähst hohes Gras.'); gainXp(c, 'tiere', n * 2); }
export function storeHay(c: Ctx, n: number) { const cap = capOf(c.s, 'silo'), i = c.s.bag.slots.findIndex((x) => x?.id === 'heu'), x = c.s.bag.slots[i]; need(cap, 'Dafür brauchst du ein Silo.'); need(x, 'Du hast kein Heu dabei.'); const m = Math.min(n, x.n, cap - c.s.farm.hay); need(m > 0, 'Das Silo ist voll.'); x.n -= m; if (!x.n) c.s.bag.slots[i] = null; c.s.farm.hay += m; }
export function adopt(c: Ctx, kind: 'hund' | 'katze', name: string) { need(!c.s.animals.pet, 'Du hast schon einen Begleiter.'); need(c.s.clock.dayIndex >= 2, 'Tarek sucht noch das passende Tier.'); c.s.animals.pet = { kind, name: petName(name), love: 0, petted: false }; }
export function petPet(c: Ctx) { const p = c.s.animals.pet; need(p, 'Du hast kein Haustier.'); need(!p.petted, `${p.name} hat heute schon genug Aufmerksamkeit.`); p.petted = true; p.love = Math.min(1000, p.love + 12); count(c, 'gestreichelt'); }
/** Satte Tiere sind glücklicher und liefern nach ihrer Frist */
export function animalsNight(c: Ctx, notes: string[]) {
  const { s } = c, meadow = s.clock.dayIndex % 112 < 84 && (s.clock.weather === 'sonnig' || s.clock.weather === 'wolkig' || s.clock.weather === 'wind'); let hungry = 0;
  for (const a of s.animals.list) { const k = animalById.get(a.kind)!, satt = a.fed || meadow; a.age++; if (!satt) { hungry++; a.love = Math.max(0, a.love - 20); } else { a.love = Math.min(1000, a.love + (a.petted ? 8 : 2)); if (grown(a) && !(a.kind === 'schwein' && s.clock.dayIndex % 112 >= 84) && --a.wait <= 0) { a.ready = 1; a.wait = k.every; } } a.wait = Math.max(0, a.wait); a.fed = false; a.petted = false; }
  if (hungry) notes.push(hungry === 1 ? 'Ein Tier hatte gestern nichts zu fressen.' : `${hungry} Tiere hatten gestern nichts zu fressen.`);
  // Im Luxusbau läuft das Futter von selbst aus dem Silo
  for (const h of ['huehnerhaus', 'stall']) if (s.farm.buildings[h] === 3) for (const a of inHome(s, h)) if (s.farm.hay > 0) { s.farm.hay--; a.fed = true; } if (s.animals.pet) s.animals.pet.petted = false;
}
export { petName };
