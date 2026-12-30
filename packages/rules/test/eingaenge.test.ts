import { GATES, HOUSES, PROPS, START, WORLD_H, WORLD_W } from '@fc/content';
import { expect, it } from 'vitest';
import { blocked, doorstep, houseStands, newSave, propAt } from '../src';

/** Spielstand, in dem alles gebaut und offen ist */
const open = () => { const s = newSave({ playerName: 'Mia', farmName: 'Hof', birthday: { season: 'sommer', day: 3 } }, () => 0.1); s.world.flags = GATES.map((g) => g.id); s.world.done = ['bruecke', 'markt', 'hafen', 'gewaechshaus', 'theater', 'laternen', 'leuchtturm', 'stadtrecht']; return s; };
const s = open(), seen = new Set<string>(), k = (x: number, y: number) => `${x},${y}`;
for (const start of [[START.x, START.y], [214, 178]] as const) { const q: [number, number][] = [[start[0], start[1]]]; seen.add(k(start[0], start[1])); for (let i = 0; i < q.length; i++) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) { const x = q[i]![0] + a, y = q[i]![1] + b; if (x < 0 || y < 0 || x >= WORLD_W || y >= WORLD_H || seen.has(k(x, y)) || blocked(s, x, y)) continue; seen.add(k(x, y)); q.push([x, y]); } }
/** Steht man auf einem freien Nachbarfeld, erreicht die Hand dieses Feld */
const touchable = (x: number, y: number) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => seen.has(k(x + a!, y + b!)));
it('lässt sich alles, was man benutzen kann, auch wirklich anfassen', () => { const dead = PROPS.filter((p) => p.use && !p.before).filter((p) => { for (let y = p.y - 3; y <= p.y; y++) for (let x = p.x - 3; x <= p.x + 3; x++) if (propAt(s, x, y) === p && touchable(x, y)) return false; return true; }); expect(dead.map((p) => p.id)).toEqual([]); });
it('führt durch das ganze gemalte Tor in die Mine, aber nicht durch den Fels', () => { for (let x = 102; x <= 105; x++) for (let y = 14; y <= 16; y++) { const [a, b] = doorstep(s, x, y); expect(propAt(s, a, b)?.id).toBe('mine'); expect(touchable(a, b), k(x, y)).toBe(true); } for (const x of [101, 106]) { expect(blocked(s, x, 16)).toBe(true); expect(propAt(s, x, 16)).toBeUndefined(); } expect(blocked(s, 104, 18)).toBe(false); });
it('versteht einen Klick auf den oberen Teil einer Haustür', () => { for (const h of HOUSES) if (houseStands(s, h)) expect(doorstep(s, h.x + h.door, h.y + h.h - 2), h.id).toEqual([h.x + h.door, h.y + h.h - 1]); });
