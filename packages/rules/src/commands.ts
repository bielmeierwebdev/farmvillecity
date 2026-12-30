import { ELF_JOB_IDS, TOOLS } from '@fc/content';
import { z } from 'zod';
import { adopt, buyAnimal, feed, gather, pet, petPet, sellAnimal, storeHay } from './animals';
import { need, type Ctx, type GameEvent } from './core';
import { achievements, sleep } from './day';
import { askKid, hugKid, welcomeKid } from './family';
import { clear, collect, fertilize, harvest, lay, lift, move, mow, openGate, pick, place, plant, refill, swingGate, till, unplace, untill, water } from './farm';
import { buyFeast, playFeast } from './feast';
import { cast, reel } from './fishing';
import { furnMove, furnPlace, furnStore } from './home';
import { intro } from './intro';
import { breakRock, enter, hurt, mineChest, swing } from './mine';
import { LookSchema, type SaveState } from './save';
import { gift, scene, talk, wakeLior } from './social';
import { elf, elfGift, elfHelp, elfHome } from './elves';
import { diary, donate, exhibit, readLetter, startProject } from './town';
import type { Random } from './weather';
import { build, buildWorkshop, buy, buyBackpack, buyLand, buySword, chest, cook, craft, discard, eat, learn, ship, sortBag, unship, upgradeTool, workStart, workTake, workUpgrade } from './work';

const x = z.int().min(0).max(300), i = z.int().min(0).max(64), n = z.int().min(1).max(999), id = z.string().min(1).max(40), green = z.boolean(), tiles = z.array(z.tuple([x, x])).min(1).max(15), name = z.string().max(40);
/** Ort eines Möbels. Bilder hängen auch auf halben Kacheln, die oberste Wand liegt in Reihe -1. */
const spot = { x: z.number().min(0).max(40), y: z.int().min(-1).max(40), turn: z.int().min(0).max(3) };
type Run = { [K: string]: { args: z.ZodRawShape; run(c: Ctx, a: never): void } };
const cmd = <A extends z.ZodRawShape>(args: A, run: (c: Ctx, a: z.infer<z.ZodObject<A>>) => void) => ({ args, run });
/** Alles, was jemand im Spiel tun kann: Eingaben und die Regel dazu. Neue Systeme ergänzen hier ihre Befehle. */
export const COMMANDS = {
  sleep: cmd({ collapsed: z.boolean() }, (c, a) => sleep(c, a.collapsed)), wait: cmd({}, () => {}), look: cmd({ look: LookSchema }, (c, a) => { c.s.profile.look = a.look; }),
  till: cmd({ tiles, green }, (c, a) => till(c, a.tiles, a.green)), untill: cmd({ x, y: x, green }, (c, a) => untill(c, a.x, a.y, a.green)), water: cmd({ tiles, green }, (c, a) => water(c, a.tiles, a.green)), refill: cmd({}, refill), plant: cmd({ tiles, i, green }, (c, a) => plant(c, a.tiles, a.i, a.green)), fertilize: cmd({ tiles, i, green }, (c, a) => fertilize(c, a.tiles, a.i, a.green)), harvest: cmd({ x, y: x, green }, (c, a) => harvest(c, a.x, a.y, a.green)),
  clear: cmd({ x, y: x }, (c, a) => clear(c, a.x, a.y)), mow: cmd({ tiles }, (c, a) => mow(c, a.tiles)), pick: cmd({ x, y: x }, (c, a) => pick(c, a.x, a.y)), place: cmd({ x, y: x, i }, (c, a) => place(c, a.x, a.y, a.i)), unplace: cmd({ x, y: x }, (c, a) => unplace(c, a.x, a.y)), move: cmd({ x, y: x, X: x, Y: x }, (c, a) => move(c, a.x, a.y, a.X, a.Y)), collect: cmd({ x, y: x }, (c, a) => collect(c, a.x, a.y)), gate: cmd({ id }, (c, a) => openGate(c, a.id)),
  buyAnimal: cmd({ kind: id, name }, (c, a) => buyAnimal(c, a.kind, a.name)), sellAnimal: cmd({ id: n }, (c, a) => sellAnimal(c, a.id)), pet: cmd({ id: n }, (c, a) => pet(c, a.id)), gather: cmd({ id: n }, (c, a) => gather(c, a.id)), feed: cmd({ home: z.enum(['huehnerhaus', 'stall']) }, (c, a) => feed(c, a.home)), storeHay: cmd({ n }, (c, a) => storeHay(c, a.n)), adopt: cmd({ kind: z.enum(['hund', 'katze']), name }, (c, a) => adopt(c, a.kind, a.name)), petPet: cmd({}, petPet),
  ship: cmd({ i, n }, (c, a) => ship(c, a.i, a.n)), unship: cmd({ i: z.int().min(0).max(999) }, (c, a) => unship(c, a.i)), sort: cmd({ from: i, to: i }, (c, a) => sortBag(c, a.from, a.to)), discard: cmd({ i }, (c, a) => discard(c, a.i)), eat: cmd({ i }, (c, a) => eat(c, a.i)), chest: cmd({ x, y: x, dir: z.enum(['in', 'out']), i, n }, (c, a) => chest(c, a.x, a.y, a.dir, a.i, a.n)),
  buildWorkshop: cmd({ id, x, y: x }, (c, a) => buildWorkshop(c, a.id, a.x, a.y)), workStart: cmd({ x, y: x, recipe: id, n }, (c, a) => workStart(c, a.x, a.y, a.recipe, a.n)), workTake: cmd({ x, y: x }, (c, a) => workTake(c, a.x, a.y)), workUpgrade: cmd({ x, y: x }, (c, a) => workUpgrade(c, a.x, a.y)), craft: cmd({ id, n: z.int().min(1).max(20) }, (c, a) => craft(c, a.id, a.n)), cook: cmd({ id, n: z.int().min(1).max(20) }, (c, a) => cook(c, a.id, a.n)), learn: cmd({ id }, (c, a) => learn(c, a.id)),
  buy: cmd({ shop: id, item: id, n: z.int().min(1).max(99) }, (c, a) => buy(c, a.shop, a.item, a.n)), upgradeTool: cmd({ tool: z.enum(TOOLS) }, (c, a) => upgradeTool(c, a.tool)), buySword: cmd({}, buySword), buyBackpack: cmd({}, buyBackpack), build: cmd({ id }, (c, a) => build(c, a.id)), buyLand: cmd({ id }, (c, a) => buyLand(c, a.id)),
  talk: cmd({ npc: id }, (c, a) => talk(c, a.npc)), gift: cmd({ npc: id, i }, (c, a) => { gift(c, a.npc, a.i); }), scene: cmd({ npc: id, choice: i }, (c, a) => scene(c, a.npc, a.choice)), wakeLior: cmd({}, wakeLior), askKid: cmd({}, askKid), welcomeKid: cmd({ name, hair: z.enum(['kurz', 'zopf', 'locken']) }, (c, a) => welcomeKid(c, a.name, a.hair)), hugKid: cmd({ id: n }, (c, a) => hugKid(c, a.id)),
  donate: cmd({ id }, (c, a) => donate(c, a.id)), startProject: cmd({ id }, (c, a) => startProject(c, a.id)), exhibit: cmd({ i }, (c, a) => exhibit(c, a.i)), elf: cmd({ id: i }, (c, a) => elf(c, a.id)), elfGift: cmd({ id: i, i }, (c, a) => elfGift(c, a.id, a.i)), elfHelp: cmd({ id: i, job: z.enum(ELF_JOB_IDS), days: z.int().min(1).max(7) }, (c, a) => elfHelp(c, a.id, a.job, a.days)), elfHome: cmd({ id: i }, (c, a) => elfHome(c, a.id)), read: cmd({ id: z.string().max(80) }, (c, a) => readLetter(c, a.id)), diary: cmd({}, diary), intro: cmd({ on: z.boolean() }, (c, a) => intro(c, a.on)),
  cast: cmd({ water: z.enum(['fluss', 'see', 'strand', 'hafen', 'moor', 'mine', 'insel']) }, (c, a) => cast(c, a.water)), reel: cmd({ won: z.boolean(), perfect: z.boolean() }, (c, a) => reel(c, a.won, a.perfect)),
  mine: cmd({ level: z.int().min(0).max(60) }, (c, a) => enter(c, a.level)), rock: cmd({ i }, (c, a) => breakRock(c, a.i)), swing: cmd({ i }, (c, a) => swing(c, a.i)), hurt: cmd({ i }, (c, a) => hurt(c, a.i)), mineChest: cmd({}, mineChest),
  lay: cmd({ tiles, i }, (c, a) => lay(c, a.tiles, a.i)), lift: cmd({ tiles }, (c, a) => lift(c, a.tiles)), swingGate: cmd({ x, y: x }, (c, a) => swingGate(c, a.x, a.y)),
  furnMove: cmd({ i: z.int().min(0).max(300), ...spot }, (c, a) => furnMove(c, a.i, a.x, a.y, a.turn)), furnStore: cmd({ i: z.int().min(0).max(300) }, (c, a) => furnStore(c, a.i)), furnPlace: cmd({ k: z.int().min(0).max(300), ...spot }, (c, a) => furnPlace(c, a.k, a.x, a.y, a.turn)),
  feast: cmd({ score: z.number().min(0).max(100), i, animal: z.int().min(0) }, (c, a) => playFeast(c, a.score, a.i, a.animal)), buyFeast: cmd({ id }, (c, a) => buyFeast(c, a.id)),
};
type Defs = typeof COMMANDS;
export type CommandType = keyof Defs;
export type Args<K extends CommandType> = z.infer<z.ZodObject<Defs[K]['args']>>;
export type Command = { [K in CommandType]: { type: K; /** Spielminute, in der es geschah */ at: number } & Args<K> }[CommandType];
const schemas = Object.entries(COMMANDS as unknown as Run).map(([type, d]) => z.object({ type: z.literal(type), at: z.int().min(0).max(1200), ...d.args }).strict());
export const CommandSchema = z.discriminatedUnion('type', schemas as never) as unknown as z.ZodType<Command, Command>;

/** Führt eine Änderung auf einer Kopie aus. Unberührte Abschnitte behalten ihre Referenz. */
export function change(state: SaveState, random: Random, run: (c: Ctx) => void): Outcome {
  const s = structuredClone(state), day = s.clock.dayIndex; let rolled = false;
  const c: Ctx = { s, events: [], random: () => { rolled = true; return random(); } };
  run(c); achievements(c); if (rolled && s.clock.dayIndex === day) s.clock.rolls++;
  const out = { ...s } as Record<string, unknown>, old = state as unknown as Record<string, unknown>; for (const k of Object.keys(out)) if (JSON.stringify(out[k]) === JSON.stringify(old[k])) out[k] = old[k];
  return { state: out as unknown as SaveState, events: c.events };
}
export interface Outcome { state: SaveState; events: GameEvent[] }
/** Wendet einen Befehl an. Reine Funktion: Der übergebene Stand bleibt unverändert. */
export function applyCommand(state: SaveState, command: Command, random: Random): Outcome {
  const def = (COMMANDS as unknown as Run)[command.type]; need(def, 'Diesen Befehl gibt es nicht.');
  return change(state, random, (c) => { c.s.clock.minute = Math.max(c.s.clock.minute, command.at); def.run(c, command as never); });
}
