import { EXHIBIT_ITEMS, MUSEUM_GOALS } from './museum';
import { BUDDIES, BUDDY_KINDS, BUDDY_MAX, buddyFind, choreOf, HORSE_PRICE, isBaby, kidGift, kidLook, kidReady } from './family';
import { isPrize, nightly, traderOn, traderWares } from './nightly';
import { crack, CRACK_PRICE, crittersOf, CRITTERS, geodeChance } from './critters';
import { z } from 'zod';
import { AvatarSchema } from './avatar';
import { KEEPSAKE_IDS, KEEPSAKES, MATE_HELP, mateOf, PART_HEARTS, pointCap, WED_AFTER, weddingReady, whyNotCourt, whyNotPropose } from './romance';
import { INTRO_OPTIONS } from './intro';
import { nextScene, sceneDef, sceneLate, WEDDING_FROM, WEDDING_TO } from './scenes';
import { HEARTS, heartReward, heartsOf, met, NO_BOND, remember, TALK_POINTS, TASTE_POINTS, tasteOf, type Bond } from './bonds';
import { canTalk, isBirthday, NPC_IDS, npcAt, NPCS, type NpcId } from './npcs';
import { BRINGS, stallWares, WISH_POINTS, wishesOf } from './neighbors';
import { basketFor, chapterDone, CHAPTERS, storyOf, storyReady } from './story';
import { keepMail, lettersFor } from './letters';
import { VOICES } from './talk';
import { reachOf } from './reach';
import { arrived, arrivesAt, article, MAX_EACH, MAX_LINES, MAX_ORDERS, orderSum, SHIPPING } from './orders';
import { CATCH_PRIZES, DANCE_MS, DANCES, FEAST_FINDS, FEAST_JOIN, FEAST_PACE, feastAt, feastPart, FIND_ALL, FIND_COINS, isTasty, potStars, type Feast } from './feasts';
import { hash, LAND_EAST, landSize, MAP_SIZE, SOUTH_X } from './config';
import { GATHER, nodeDef, nodeState, seasonHint } from './areas';
import { BOAT, TRIP_MS, tripAt } from './boat';
import { MAX_TUG, MIN_TUG, LEGEND_AFTER, LEGEND_IDS, isLegend, castLine, LAG, REFLEX, FISH_IDS } from './fishing';
import { CHESTS, digDef, liftStops, mineObjects, wayDown } from './mine';
import { MINE_DEPTH } from './cave';
import { fieldLimit, HOUSE_PLAN, HOUSES, houseLevel, isHouse, LAND_PLAN, landOf } from './estate';
import { festAt, FEST_GOALS, giftMarks } from './fests';
import { TIER_REWARD, titlesOf, trophies } from './trophies';
import { CROP_IDS, CROPS, seedId } from './crops';
import { farmDay, growDays, isDead, isRipe, isWet, progressAt, sownToday, wetTill } from './growth';
import { energyOf, foodOf, maxEnergy } from './day';
import { luckOf, buffOf, COMPOST_PRICE, cropGrade, dish, DISH_IDS, hoursMs, isDish, knowsDish, MIX_IDS, MIXES, rollGrade, showDish, showOn, TRUST_MAX, type DishId } from './cook';
import { ANIMAL_IDS, ANIMALS, CARE_MS, checkPrice, FOOD_MS, WELL_MS, HAPPY, isHome, STALL_MAX, stallLevel, stallNext, stallRoom, stallSpent, moodOf, PET_NAMES, settle, type Animal } from './animals';
import { FEED_PRICE, isItem, itemDef, stored, fillsBag, type ItemId, baseOf, graded, gradeOf, isWare, itemName } from './goods';
import { isWork, jobsAt, QUEUE, recipe, RECIPE_IDS } from './works';
import { mild, tidy } from './social';
import { lookFits } from './paint';
import { footprint, isLoose } from './objects';
import { respray, SPRINKLER_KINDS, SPRINKLERS } from './sprinkler';
import { chopAt, chopDef, keepCut, regrowIn } from './chop';
import { MAPS as GROUNDS } from './areas';
import { extraOf, reachCells, sizeOf, tierOf, TIER_LABEL, TOOL_IDS, TOOL_MAX, TOOL_PLAN, TOOLS, type ToolId } from './tools';
import { FRUIT_TREES, FRUITS, hasFruit, seedFrom, SEEDLINGS, seedlingOf, TREE_SEEDS, type TreeSeed } from './trees';
import { canGaze, starOf, TOWER, TOWER_DAYS, TOWER_VIGOR, towerSite } from './tower';
import { isFixed, isWild, overgrow, sprout, SWATH, wildDef } from './wild';
import { canPlace, groundAt, isGround, occupancy, INNER_AREAS, PUBLIC_AREAS, terrainAt, isPond, isOldPond, tillable, pondStart, fieldCells, fits } from './map';
import { shut, waresAt } from './inner';
import { PLACES, type PlaceId } from './village';
import { type ObjectKind, objectDef, OBJECT_KINDS, type FarmObject } from './objects';
import { boxKey, canFurnish, comfortOf, homeMask, isFurniture, MAX_FURNITURE, misfits, restCoins } from './house';
import { FLOOR_IDS, FLOORS, lookOf, ROOM_IDS, ROOMS, WALL_IDS, WALLS } from './rooms';
import { CURIO_COINS, CURIO_SET_GEMS, curiosIn, playOf, PLAY_MS, PLAYS_PER_HOUR } from './plays';
import { DUST_FIELDS, DUST_SHARE, SPIRIT_GIFT, SPIRIT_IDS, SPIRIT_REWARD, SPIRIT_TALK, spiritDef, spiritLuck, spiritSpot, spiritStage, spiritTaste } from './spirits';
import { ELF_JOIN, ELF_MILES, elfReady, GNOME_FIND, GNOME_IDS, GNOME_REAP, gnomeDef, gnomeSpot } from './gnomes';
import { canStow, designFits, MAX_DESIGN } from './design';
import { BAG_PRICES, BAG_ROOM, chestEmpty, chestOf, CHESTS_ROOM, HANDMADE, HELD_NAMES, isChest, LIFTS } from './bag';
import { MAX_DROPS } from './drops';
import { key, mergePatch, type FarmState, type FeastPart, type Patch, type Player, type StatKey } from './state';
import { DAY_MS, dayIndexOf, gameTime, PACE, realDay, realNow, realWeek, SEASON_NAMES, seasonOf } from './time';

const look = z.partialRecord(z.string().max(12), z.string().max(12));
const WILD = 'Das räumst du mit der Hand weg, nicht beim Gestalten.';
const LAND = 'Den Boden änderst du mit dem Geländepinsel.';
const c = z.number().int().min(0).max(MAP_SIZE - 1);
const xy = { x: c, y: c };
const rot = z.number().int().min(0).max(3);
const qty = z.number().int().min(1).max(999);
const id = z.string().max(40);
/** Ort und Kachel von etwas, das am Boden liegt */
const where = { spot: z.string().max(40), x: z.number().int().min(0).max(200), y: z.number().int().min(0).max(200) };
const PET_NAME = z.string().max(60).transform(tidy).pipe(z.string().min(2, 'Der Name braucht mindestens 2 Zeichen.').max(14, 'Höchstens 14 Zeichen.').regex(/^[\p{L}\p{N} _-]+$/u, 'Erlaubt sind Buchstaben, Zahlen, Leerzeichen, - und _.')).transform(mild);
/** So viele Nächte dauert ein Neubau. */
export const BUILD_DAYS = 2;
export const nights = (n: number) => (n <= 1 ? 'einer Nacht' : `${n} Nächten`);
export const saplingPrice = (i: TreeSeed) => itemDef(i).sellPrice * 2;
const ware = z.string().max(40).refine(isWare, 'Diese Ware gibt es nicht.');
export const ActionSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('till'), ...xy, size: z.number().int().min(1).max(5).optional() }),
  z.object({ type: z.literal('plant'), ...xy, crop: z.enum(CROP_IDS) }),
  z.object({ type: z.literal('water'), ...xy, size: z.number().int().min(1).max(5).optional() }),
  z.object({ type: z.literal('harvest'), ...xy, area: z.boolean().optional(), size: z.number().int().min(1).max(5).optional() }),
  z.object({ type: z.literal('clear'), ...xy }),
  /** Pflanze aushacken. `sure`: Die Saat ist dann verloren */
  z.object({ type: z.literal('uproot'), ...xy, sure: z.boolean().optional() }),
  /** Wildwuchs wegräumen */ z.object({ type: z.literal('cut'), id, size: z.number().int().min(1).max(5).optional() }),
  /** Bäume, Findlinge und Herumliegendes hacken, überall */ z.object({ type: z.literal('chop'), id: z.string().max(60), area: z.enum(['farm', ...PUBLIC_AREAS]) }),
  /** Bei Oskar oder an der Schmiede */ z.object({ type: z.literal('upgradeTool'), tool: z.enum(TOOL_IDS) }),
  /** Sprenger bauen lassen, er kommt ins Dekolager */ z.object({ type: z.literal('forge'), kind: z.enum(SPRINKLER_KINDS) }),
  z.object({ type: z.literal('buySeed'), crop: z.enum(CROP_IDS), qty }),
  /** In die Verkaufskiste legen oder wieder herausnehmen. Bezahlt wird über Nacht. */ z.object({ type: z.literal('sell'), item: ware, qty }),
  z.object({ type: z.literal('unsell'), item: ware }),
  /** Etwas essen, das gibt Kraft */ z.object({ type: z.literal('eat'), item: ware }),
  z.object({ type: z.literal('place'), kind: z.enum(OBJECT_KINDS), ...xy, rot }),
  z.object({ type: z.literal('move'), id, ...xy, rot }),
  z.object({ type: z.literal('remove'), id }),
  /** Umbau in einem Rutsch: aufstellen, versetzen, einlagern */ z.object({ type: z.literal('design'), add: z.array(z.object({ kind: z.enum(OBJECT_KINDS), ...xy, rot, look: look.nullish() })).max(MAX_DESIGN), paint: z.array(z.object({ id, look: look.nullable() })).max(MAX_DESIGN).default([]), move: z.array(z.object({ id, ...xy, rot })).max(MAX_DESIGN), stow: z.array(id).max(MAX_DESIGN), plots: z.array(z.object({ ...xy, tx: xy.x, ty: xy.y })).max(MAX_DESIGN) }),
  /** Ein neuer Morgen auf der Farm: in den wilden Ecken wächst etwas nach. */ z.object({ type: z.literal('dawn') }),
  /** Farm leerräumen: alles kommt ins Lager, mit `wild` verschwindet auch der Wildwuchs. */ z.object({ type: z.literal('sweep'), wild: z.boolean(), /** Danach Teich und Feld wie auf einer neuen Farm anlegen */ fresh: z.boolean().optional() }),
  z.object({ type: z.literal('sellStored'), kind: z.enum(OBJECT_KINDS) }),
  z.object({ type: z.literal('talk'), npc: z.enum(NPC_IDS) }),
  z.object({ type: z.literal('answer'), npc: z.enum(NPC_IDS), topic: id, option: rot }),
  z.object({ type: z.literal('gift'), npc: z.enum(NPC_IDS), item: ware }),
  /** Anfangsszene erlebt. Ohne Antwort wurde sie übersprungen. */ z.object({ type: z.literal('intro'), option: rot.optional() }),
  /** Herzszene erleben. Die Antwort zählt für die Freundschaft. */ z.object({ type: z.literal('scene'), id: z.string().max(40), option: rot }),
  /** Strauß binden oder Ring schmieden lassen */ z.object({ type: z.literal('keepsake'), kind: z.enum(KEEPSAKE_IDS) }),
  /** Strauß überreichen, Antrag machen, heiraten, sich trennen */ z.object({ type: z.literal('court'), npc: z.enum(NPC_IDS) }), z.object({ type: z.literal('propose'), npc: z.enum(NPC_IDS) }), z.object({ type: z.literal('wed') }), z.object({ type: z.literal('part') }),
  /** Emma untersucht alle Tiere auf der Farm */ z.object({ type: z.literal('checkup'), npc: z.literal('emma') }),
  z.object({ type: z.literal('buyFeed'), qty }),
  /** Größerer Rucksack */ z.object({ type: z.literal('upgradeStore') }),
  /** Zwischen Rucksack und Truhe umräumen */ z.object({ type: z.literal('stash'), chest: id, item: z.string().max(40), qty, out: z.boolean() }),
  /** Selbst bauen, das Ergebnis liegt bei der Dekoration */ z.object({ type: z.literal('make'), kind: z.enum(OBJECT_KINDS) }),
  /** Ast oder Stein vom Boden aufheben */ z.object({ type: z.literal('lift'), id: z.string().max(60), area: z.enum(['farm', ...PUBLIC_AREAS]) }),
  /** Etwas aus dem Rucksack fallen lassen */ z.object({ type: z.literal('drop'), item: z.string().max(40), qty, ...where }),
  /** Fallen Gelassenes wieder aufheben */ z.object({ type: z.literal('take'), id, ...where }),
  /** In den Rucksack stecken */ z.object({ type: z.literal('pocket') }),
  /** Ablegen oder absetzen */ z.object({ type: z.literal('letgo'), spot: z.string().max(40).optional(), x: z.number().int().min(0).max(200).optional(), y: z.number().int().min(0).max(200).optional() }),
  /** Tier streicheln oder auf den Arm nehmen */ z.object({ type: z.literal('pet'), home: id, animal: id }), z.object({ type: z.literal('carry'), home: id, animal: id }),
  // `home` und `at` sind Gebäude auf der eigenen Farm. Ohne `animal` gilt es für alle Tiere darin.
  /** Stall ausbauen */ z.object({ type: z.literal('extend'), home: id }),
  z.object({ type: z.literal('buyAnimal'), home: id, kind: z.enum(ANIMAL_IDS) }),
  z.object({ type: z.literal('feed'), home: id, animal: id.optional() }),
  z.object({ type: z.literal('brush'), home: id, animal: id.optional() }),
  z.object({ type: z.literal('collect'), home: id, animal: id.optional() }),
  z.object({ type: z.literal('nameAnimal'), home: id, animal: id, name: PET_NAME }),
  z.object({ type: z.literal('sellAnimal'), home: id, animal: id }),
  z.object({ type: z.literal('craft'), at: id, recipe: z.enum(RECIPE_IDS) }),
  z.object({ type: z.literal('fetch'), at: id }),
  z.object({ type: z.literal('gather'), node: id }),
  z.object({ type: z.literal('cast'), area: z.enum(['farm', ...PUBLIC_AREAS, 'sea']), ...xy }),
  z.object({ type: z.literal('sail') }),
  /** Ein Höhlenwesen hat genug und verzieht sich */ z.object({ type: z.literal('shoo'), floor: z.number().int(), id: z.string().max(8) }),
  /** Ein Höhlenwesen hat einen erwischt */ z.object({ type: z.literal('ouch'), floor: z.number().int(), id: z.string().max(8) }),
  /** Einen Knollenstein knacken lassen */ z.object({ type: z.literal('crack') }),
  /** Haustier und Pferd bei Emma */ z.object({ type: z.literal('adopt'), kind: z.enum(BUDDY_KINDS), name: PET_NAME }), z.object({ type: z.literal('buyHorse'), name: PET_NAME }),
  /** Auf- und absteigen */ z.object({ type: z.literal('mount'), on: z.boolean() }),
  /** Einmal am Tag mit Haustier oder Kind kuscheln */ z.object({ type: z.literal('cuddle'), who: z.enum(['buddy', 'kid']) }),
  /** Ein Kind zieht ein */ z.object({ type: z.literal('welcome'), id, name: PET_NAME }),
  /** Dem Museum ein Stück stiften */ z.object({ type: z.literal('donate'), item: z.string().max(24) }),
  /** Beim fahrenden Händler kaufen */ z.object({ type: z.literal('haggle'), item: z.string().max(24) }),
  z.object({ type: z.literal('reel') }),
  /** Ende des Kampfes: Der Fisch ist im Korb oder weg. */ z.object({ type: z.literal('land'), won: z.boolean(), perfect: z.boolean().optional() }),
  z.object({ type: z.literal('expand'), what: z.enum(['land', 'house']) }),
  // Haus: aufstellen (zuerst aus der Truhe, sonst kaufen), umstellen, einlagern und verkaufen
  z.object({ type: z.literal('furnish'), kind: z.enum(OBJECT_KINDS), ...xy, rot }),
  z.object({ type: z.literal('arrange'), id, ...xy, rot }),
  z.object({ type: z.literal('stow'), id }),
  z.object({ type: z.literal('sellFurniture'), kind: z.enum(OBJECT_KINDS) }),
  z.object({ type: z.literal('toggle'), id }),
  z.object({ type: z.literal('wallpaper'), room: z.enum(ROOM_IDS), style: z.enum(WALL_IDS) }),
  z.object({ type: z.literal('flooring'), room: z.enum(ROOM_IDS), style: z.enum(FLOOR_IDS) }),
  z.object({ type: z.literal('addRoom'), room: z.enum(ROOM_IDS) }),
  z.object({ type: z.literal('rest'), id }),
  /** In der Mine abbauen oder eine Truhe öffnen */ z.object({ type: z.literal('dig'), floor: z.number().int().min(1).max(MINE_DEPTH), id: z.string().max(20) }),
  /** Zu einer Ebene der Mine hinab- oder hinaufsteigen */ z.object({ type: z.literal('delve'), floor: z.number().int().min(1).max(MINE_DEPTH), /** vom Eingang aus, sonst von einer anderen Ebene */ top: z.boolean() }),
  /** Etwas anklicken und ausprobieren. Der Server prüft Ort und Art. */ z.object({ type: z.literal('play'), id: z.string().max(60), kind: z.enum(OBJECT_KINDS), area: z.enum(['farm', 'house', ...PUBLIC_AREAS, ...INNER_AREAS, 'sea']) }),
  /** Schritt der Geschichte: bei einer Person oder am Bauplatz */ z.object({ type: z.literal('story'), step: id, npc: z.enum(NPC_IDS).optional() }),
  z.object({ type: z.literal('basket') }),
  z.object({ type: z.literal('letter'), id }),
  /** Bei Bewohnern kaufen oder ihnen etwas Gesuchtes bringen. `day` verhindert Verwechslungen um Mitternacht. */ z.object({ type: z.literal('stall'), npc: z.enum(NPC_IDS), day: z.number().int() }),
  z.object({ type: z.literal('wish'), npc: z.enum(NPC_IDS), day: z.number().int() }),
  /** Einen versteckten Elfe entdecken oder einen gefundenen um Hilfe bitten */ z.object({ type: z.literal('gnome'), id: z.enum(GNOME_IDS) }),
  z.object({ type: z.literal('gnomeHelp'), id: z.enum(GNOME_IDS) }),
  /** Mit einem geheimnisvollen Wesen reden, ihm etwas schenken oder um seinen Segen bitten */ z.object({ type: z.literal('spirit'), id: z.enum(SPIRIT_IDS), step: z.enum(['talk', 'gift', 'bless']), item: ware.optional() }),
  /** Stadtfest: Verstecktes finden */ z.object({ type: z.literal('feastFind'), n: z.number().int().min(0).max(FEAST_FINDS - 1) }),
  /** Zum Tanz auffordern, danach mit Sternen abschließen */ z.object({ type: z.literal('feastDance'), npc: z.enum(NPC_IDS), stars: z.number().int().min(1).max(3).optional() }),
  /** Etwas in den Topf geben */ z.object({ type: z.literal('feastPot'), item: ware }),
  /** Am Telefon bestellen und das Paket später auspacken */ z.object({ type: z.literal('order'), lines: z.array(z.tuple([z.string().max(40), z.number().int().min(1).max(MAX_EACH)])).min(1).max(MAX_LINES), ship: z.enum(['normal', 'express']) }),
  z.object({ type: z.literal('unpack') }),
  /** Baumsamen oder Setzling einpflanzen */ z.object({ type: z.literal('sow'), seed: z.enum(TREE_SEEDS), x: z.number().int(), y: z.number().int() }),
  /** Obst vom eigenen Baum pflücken */ z.object({ type: z.literal('pick'), id }),
  /** Obstsetzling im Hofladen kaufen */ z.object({ type: z.literal('buySapling'), seed: z.enum(['sapling_apple', 'sapling_cherry', 'sapling_plum']) }),
  /** Nächster Abschnitt der Sternwarte */ z.object({ type: z.literal('tower') }), z.object({ type: z.literal('stargaze') }),
  /** Feld düngen */ z.object({ type: z.literal('fertilize'), ...xy, item: z.enum(MIX_IDS) }),
  /** Kompost selbst mischen oder kaufen */ z.object({ type: z.literal('mix'), item: z.enum(MIX_IDS) }), z.object({ type: z.literal('buyCompost'), qty }),
  /** Am Tresen eines Dorfhauses einkaufen */ z.object({ type: z.literal('counter'), place: z.enum(Object.keys(PLACES) as [PlaceId, ...PlaceId[]]), item: z.string().max(40), qty }),
  /** Am eigenen Herd kochen */ z.object({ type: z.literal('cook'), id, dish: z.enum(DISH_IDS) }),
  /** Fernsehen: Kochsendung lernen */ z.object({ type: z.literal('watch'), id }),
  z.object({ type: z.literal('trophy'), trophy: id }),
  z.object({ type: z.literal('title'), title: id.nullable() }),
  z.object({ type: z.literal('avatar'), avatar: AvatarSchema }),
]);
export type Action = z.infer<typeof ActionSchema>;

/** Regelverstoß mit einer Meldung für die Spielerin oder den Spieler. */
export class RuleError extends Error {}
function need(ok: unknown, msg: string): asserts ok { if (!ok) throw new RuleError(msg); }

/** Dabei bekommt man etwas geschenkt. Das geht nie verloren, auch wenn der Rucksack voll ist. */
const GIFTED = new Set<Action['type']>(['talk', 'answer', 'gift', 'scene', 'court', 'propose', 'wed', 'intro', 'story', 'basket', 'letter', 'gnomeHelp', 'feastDance', 'feastPot', 'checkup', 'trophy', 'spirit', 'gnome', 'unsell']);
const hour = (now: number) => Math.floor(now / 3_600_000);
/** Eigener Stand beim laufenden Fest. Ein neues Fest beginnt bei null. */
export const festPart = (p: Player, key: string): Player['life']['fest'] => (p.life.fest.key === key ? p.life.fest : { key, counts: {}, claimed: [], given: 0 });
/** Zählt mit, was man geschafft hat. Tag und Woche laufen nach der echten Uhr und zählen nur für Gruppen und Hilfe bei Freunden. */
export function countStat(p: Player, stat: StatKey, n: number, _now: number) {
  const plus = (c: Player['stats']) => ({ ...c, [stat]: (c[stat] ?? 0) + n }), day = realDay(realNow()), week = realWeek(realNow());
  p.stats = plus(p.stats);
  p.daily = p.daily.day === day ? { ...p.daily, counts: plus(p.daily.counts) } : { day, counts: { [stat]: n }, claimed: [] };
  p.life = { ...p.life, week: p.life.week.week === week ? { ...p.life.week, counts: plus(p.life.week.counts) } : { week, counts: { [stat]: n }, claimed: [] } };
}

/** Führt mehrere Aktionen nacheinander aus und fasst sie zusammen. Was gerade nicht geht, wird übersprungen. */
function chain(s: FarmState, first: Patch, list: Action[], now: number, newId: () => string): { patch: Patch; n: number; why: string } {
  let cur = mergePatch(s, first), out = first, n = 0, why = '';
  for (const a of list) {
    try {
      const p = applyAction(cur, a, now, newId); cur = mergePatch(cur, p); n++;
      out = { ...out, ...p, plots: { ...out.plots, ...p.plots }, objects: { ...out.objects, ...p.objects }, inventory: { ...out.inventory, ...p.inventory }, bonds: { ...out.bonds, ...p.bonds }, animals: { ...out.animals, ...p.animals }, jobs: { ...out.jobs, ...p.jobs }, furniture: { ...out.furniture, ...p.furniture }, gains: [...(out.gains ?? []), ...(p.gains ?? [])] };
    } catch (e) { if (!(e instanceof RuleError)) throw e; why ||= e.message; }
  }
  return { patch: out, n, why };
}
/** Wendet eine Aktion an. Ändert `s` nicht, sondern liefert die Unterschiede. */
export function applyAction(s: FarmState, a: Action, now: number, newId: () => string): Patch { return respray(s, perform(s, a, now, newId), now); }
function perform(s: FarmState, a: Action, now: number, newId: () => string): Patch {
  const player = { ...s.player };
  const patch: Required<Omit<Patch, 'heartUp' | 'caught' | 'played' | 'brought' | 'helped'>> & Pick<Patch, 'heartUp' | 'caught' | 'played' | 'brought' | 'helped'> = { player, plots: {}, objects: {}, inventory: {}, bonds: {}, animals: {}, jobs: {}, furniture: {}, gains: [] };
  const have = (i: string) => patch.inventory[i] ?? s.inventory[i] ?? 0;
  const add = (i: string, n: number) => { patch.inventory[i] = have(i) + n; };
  /** Stück in allen Qualitäten. Beim Verarbeiten geht zuerst die einfache Ware weg. */
  const owned = (i: string) => have(i) + have(`${i}+1`) + have(`${i}+2`);
  const pay = (i: string, n: number) => { need(owned(i) >= n, `Dafür fehlt dir ${itemName(i)}.`); for (const k of [i, `${i}+1`, `${i}+2`]) { const q = Math.min(n, have(k)); if (q) { add(k, -q); n -= q; } } };
  const reach = reachOf(player), today = dayIndexOf(now);
  const bond = (n: NpcId): Bond => patch.bonds[n] ?? s.bonds[n] ?? NO_BOND;
  /** Speichert eine Beziehung und vergibt beim Erreichen eines Herzens das Dankeschön. */
  const befriend = (n: NpcId, b: Bond, points: number) => {
    const before = heartsOf(b.points), next = { ...b, points: Math.max(b.points, Math.min(b.points + points, pointCap(player, n))) }, hearts = heartsOf(next.points), had = Number(b.memories['love:part']?.value ?? 0);
    patch.bonds[n] = next;
    if (next.points > b.points) patch.gains.push({ npc: n, points: next.points - b.points });
    // Nach einer Trennung gibt es das Dankeschön für alte Herzen nicht noch einmal
    for (let h = Math.max(before, had) + 1; h <= hearts; h++) {
      const reward = heartReward(h, reach);
      player.coins += reward.coins ?? 0; player.gems += reward.gems ?? 0;
      for (const [i, q] of Object.entries(reward.items ?? {})) add(i, q);
      patch.heartUp = { npc: n, hearts: h, reward };
    }
  };
  const FULL = 'Dein Rucksack ist voll. Leg etwas in eine Truhe oder kauf dir einen größeren.';
  /** Legt etwas auf den Boden. Gleiches auf derselben Kachel wird ein Häufchen. */
  const lay = (item: string, n: number, spot: string, x: number, y: number) => {
    const all = player.life.drops, same = Object.entries(all).find(([, d]) => d.spot === spot && d.x === x && d.y === y && d.item === item); need(same || Object.keys(all).length < MAX_DROPS, 'Es liegt schon so viel herum. Heb zuerst etwas davon auf.');
    player.life = { ...player.life, drops: { ...all, [same?.[0] ?? newId()]: { spot, x, y, item, qty: (same?.[1].qty ?? 0) + n } } };
  };
  /** Passen diese Sorten noch in den Rucksack? Was schon drin ist, braucht kein neues Fach. */
  const holds = (...l: string[]) => { const now = { ...s.inventory, ...patch.inventory }, extra = Object.fromEntries(l.filter(fillsBag).map((i) => [i, 1])), full = stored({ ...now, ...extra }); return full <= stored(now) || full <= BAG_ROOM[player.store]; };
  /** Arbeit kostet Kraft. Besseres Werkzeug macht sie leichter. */
  const tire = (n: number, tier = 1) => { const e = energyOf(player); need(e > 0, 'Du bist völlig erschöpft. Iss etwas oder geh schlafen.'); player.life = { ...player.life, energy: Math.max(0, e - Math.max(1, Math.round(n * (1 - (tier - 1) * 0.2) * (buffOf(player, now) === 'strong' ? 0.5 : 1)))) }; };
  /** Tiere eines Stalls, auf die sich eine Aktion bezieht. */
  const herd = (home: string, one?: string): Animal[] => {
    need(s.objects[home] && isHome(s.objects[home].kind), 'Dieser Stall steht nicht mehr.'); built(home);
    const l = Object.values(s.animals).filter((e) => e.home === home && (!one || e.id === one));
    need(l.length, one ? 'Dieses Tier lebt hier nicht.' : 'Hier wohnt noch niemand.');
    return l;
  };
  const piece = (id: string): FarmObject => { const o = s.furniture[id]; need(o, 'Das steht hier nicht mehr.'); return o; };
  const style = (key: string, def: { name: string; price: number }) => {
    if (!def.price || player.life.home.styles.includes(key)) return;
    need(player.coins >= def.price, 'Dafür reichen deine Münzen nicht.');
    player.coins -= def.price; player.life = { ...player.life, home: { ...player.life.home, styles: [...player.life.home.styles, key] } };
  };
  /** Kauft ein Teil für die Farm. `n` stehen davon schon da. */
  const buy = (kind: ObjectKind, n: number) => {
    const def = objectDef(kind); outdoors(kind, n); need(def.category !== 'building', 'Dieses Gebäude kannst du nicht kaufen.'); need(!def.spirit, `${def.name} ist ein Geschenk von ${def.spirit}.`); need(!(def.made && def.category === 'plant'), `${def.name} wächst aus einem Samen oder Setzling.`); need(!def.made, HANDMADE[kind] ? `${def.name} baust du selbst, im Rucksack unter „Werkeln“.` : `${def.name} baut dir Oskar in der Schmiede.`);
    
    need(player.coins >= (def.price ?? 0), 'Dafür reichen deine Münzen nicht.');
    need(player.gems >= (def.gems ?? 0), 'Dafür reichen deine Sonnentaler nicht.');
    need(!def.fest || festAt(now)?.season === def.fest, 'Diesen Schmuck gibt es nur während des Festes.');
    need(player.life.marks >= (def.marks ?? 0), 'Dafür reichen deine Festmarken nicht.');
    for (const [i, q] of Object.entries(def.needs ?? {})) { pay(i, q!); }
    if (def.marks) player.life = { ...player.life, marks: player.life.marks - def.marks };
    player.coins -= def.price ?? 0; player.gems -= def.gems ?? 0; countStat(player, 'place', 1, now);
  };
  /** Manchmal liegt nach dem Fällen ein Samen da. */
  const drop = (o: { kind: ObjectKind; x: number; y: number }) => { const i = seedFrom(o.kind, o.x, o.y, now); if (i && holds(i)) { add(i, 1); patch.gains.push({ x: o.x, y: o.y, item: i, qty: 1 }); } };
  /** Neue Gebäude brauchen zwei Nächte, bis Hedda fertig ist. */
  const site = (nid: string) => { player.life = { ...player.life, sites: { ...player.life.sites, [nid]: today + BUILD_DAYS } }; };
  const built = (oid: string) => need(!(oid in player.life.sites), `Hier wird noch gebaut. Fertig in ${nights(player.life.sites[oid] - today)}.`);
  const outdoors = (kind: ObjectKind, n: number) => { const def = objectDef(kind); need(kind !== 'lawn', 'Wiese wächst von selbst.'); need(def.category !== 'wild', 'Das wächst von ganz allein.'); need(def.category !== 'building' || isLoose(kind), 'Dieses Gebäude kannst du nicht kaufen.'); need(def.category !== 'home', 'Möbel stellst du in deinem Haus auf.'); need(!def.max || n < def.max, `Mehr davon passt nicht auf deine Farm (höchstens ${def.max}).`); };
  /** Bearbeitete Kacheln. Größer als die Werkzeugstufe geht es nicht. */
  const cells = (e: { x: number; y: number; size?: number }, t: ToolId) => { const n = e.size ?? 1; need(n <= sizeOf(player, t), `Dafür brauchst du eine bessere ${TOOLS[t].name}.`); return reachCells(e.x, e.y, n); };
  const near = (n: NpcId) => need(canTalk(n, now, s.objects, mateOf(player) === n), `${NPCS[n].name} ist gerade nicht zu sprechen.`);

  /** Trägt etwas beim laufenden Stadtfest ein. Beim ersten Mal gibt es das Willkommen. */
  const party = (e: Feast, change: Partial<FeastPart>) => {
    const first = player.life.feast.key !== e.key, part = feastPart(player, e.key);
    player.life = { ...player.life, feast: { ...part, ...change } };
    if (!first) return;
    treat(FEAST_JOIN); countStat(player, 'feast', 1, now); for (const n of NPC_IDS) if (met(bond(n))) befriend(n, bond(n), FEAST_JOIN.points);
  };
  const treat = (r: { coins?: number; gems?: number; marks?: number }) => { player.coins += r.coins ?? 0; player.gems += r.gems ?? 0; player.life = { ...player.life, marks: player.life.marks + (r.marks ?? 0) }; patch.gains.push({ coins: r.coins || undefined, gems: r.gems || undefined, marks: r.marks || undefined }); };
  const feast = (kind: Feast['def']['kind']) => { const e = feastAt(now); need(e?.def.kind === kind, 'Das Fest ist gerade vorbei.'); return e; };

  switch (a.type) {
    case 'till': {
      const occ = occupancy(s.objects), max = fieldLimit(s.objects), free = max - Object.keys(s.plots).length, l = cells(a, 'hoe'), open = l.filter(({ x, y }) => { const k = key(x, y); return tillable(occ, x, y) && !s.plots[k]; });
      need(open.length, l.length === 1 && s.plots[key(a.x, a.y)] ? 'Hier ist schon ein Feld.' : isWild(occ.get(key(a.x, a.y))?.kind ?? 'house') ? 'Hier wuchert es noch. Räum die Stelle zuerst frei.' : 'Hier kannst du kein Feld anlegen.');
      need(free > 0, `Du kannst zurzeit höchstens ${max} Felder bewirtschaften. Mehr werden es, wenn du dein Haus ausbaust.`);
      const done = open.slice(0, free), wetUntil = tierOf(player, 'hoe') >= TOOL_MAX ? wetTill(now) : 0;
      tire(2);
      for (const { x, y } of done) patch.plots[key(x, y)] = { x, y, crop: null, progress: 0, at: now, wetUntil };
      countStat(player, 'till', done.length, now);
      break;
    }
    case 'plant': {
      const p = s.plots[key(a.x, a.y)], def = CROPS[a.crop];
      need(p, 'Säen geht nur auf einem Feld.');
      need(!p.crop, 'Hier wächst schon etwas.'); need(def.seasons.includes(seasonOf(today)), `${def.name} wächst nur im ${def.seasons.map((e) => SEASON_NAMES[e]).join(' und ')}.`);
      
      need(have(seedId(a.crop)) > 0, `Du hast kein Saatgut für ${def.name}.`);
      add(seedId(a.crop), -1);
      patch.plots[key(a.x, a.y)] = { ...p, crop: a.crop, progress: 0, at: now };
      const day = farmDay(now), old = player.life.sown; player.life = { ...player.life, sown: { day, at: [...(old.day === day ? old.at.filter((k) => k !== key(a.x, a.y)) : []), key(a.x, a.y)] } };
      countStat(player, 'plant', 1, now);
      break;
    }
    case 'water': {
      const l = cells(a, 'can').flatMap((c) => s.plots[key(c.x, c.y)] ?? []), dry = l.filter((p) => !isWet(p, now) && !isDead(p, now)), wetUntil = wetTill(now, a.size && tierOf(player, 'can') >= TOOL_MAX ? 2 : 1);
      need(l.length, 'Hier gibt es nichts zu gießen.');
      need(dry.length, l.length > 1 ? 'Diese Felder sind noch nass.' : 'Dieses Feld ist noch nass.');
      tire(2); for (const p of dry) patch.plots[key(p.x, p.y)] = { ...p, progress: progressAt(p, now), at: now, wetUntil };
      countStat(player, 'water', dry.length, now);
      break;
    }
    case 'harvest': {
      const lucky = !!a.size && tierOf(player, 'sickle') >= TOOL_MAX;
      let n = 0, full = false;
      for (const { x, y } of a.area ? reachCells(a.x, a.y, 3) : cells(a, 'sickle')) {
        const p = s.plots[key(x, y)];
        if (!p?.crop || !isRipe(p, now)) continue;
        const def = CROPS[p.crop], qty = def.yield + (lucky && n % 3 === 2 ? 1 : 0);
        if (!holds(p.crop)) { full = true; continue; }
        const fk = key(x, y), ware = graded(p.crop, cropGrade(player, x, y, player.life.fert[fk] ?? 0, now)); add(ware, qty);
        if (!def.again && player.life.fert[fk]) { const { [fk]: _, ...fert } = player.life.fert; player.life = { ...player.life, fert }; }
        patch.gains.push({ x, y, item: ware, qty });
        patch.plots[key(x, y)] = def.again ? { ...p, progress: def.days - def.again, at: now } : { ...p, crop: null, progress: 0, at: now };
        n++;
      }
      need(n, full ? FULL : 'Hier ist noch nichts reif.');
      countStat(player, 'harvest', n, now);
      break;
    }
    case 'clear': {
      const p = s.plots[key(a.x, a.y)];
      need(p, 'Hier gibt es nichts zu mähen.');
      if (isDead(p, now)) { patch.plots[key(a.x, a.y)] = { ...p, crop: null, progress: 0, at: now }; break; }
      need(!p.crop, 'Hier wächst noch etwas.');
      patch.plots[key(a.x, a.y)] = null;
      break;
    }
    case 'uproot': {
      const k = key(a.x, a.y), p = s.plots[k]; need(p?.crop, 'Hier wächst nichts.');
      const dead = isDead(p, now), back = !dead && sownToday(player.life, a.x, a.y, now); need(!isRipe(p, now), 'Das ist reif. Ernte es lieber.');
      need(dead || back || a.sure, 'Das wächst hier schon länger. Die Saat wäre verloren.');
      // Verklickt: alles wie vorher, auch die Zählung
      if (back) { const seed = seedId(p.crop!); need(holds(seed), FULL); add(seed, 1); patch.gains.push({ item: seed, qty: 1 }); player.stats = { ...player.stats, plant: Math.max(0, (player.stats.plant ?? 0) - 1) }; } else tire(2);
      patch.plots[k] = { ...p, crop: null, progress: 0, at: now }; player.life = { ...player.life, sown: { ...player.life.sown, at: player.life.sown.at.filter((e) => e !== k) } };
      break;
    }
    case 'cut': {
      const o = s.objects[a.id]; need(o && isWild(o.kind), 'Das ist schon weggeräumt.');
      const def = wildDef(o.kind), tier = tierOf(player, def.tool); need(tier >= def.tier, `Dafür brauchst du eine ${TOOLS[def.tool].name} aus ${TIER_LABEL[def.tier - 1]}. Oskar in der Schmiede macht dir eine.`);
      // Unkraut geht mit einer besseren Sichel gleich im ganzen Umkreis weg
      if (def.tool !== 'sickle') tire(def.hits * 2, tier);
      const mow = o.kind === 'weeds' || o.kind === 'tallgrass', area = mow ? new Set((o.kind === 'weeds' ? cells({ x: o.x, y: o.y, size: a.size }, 'sickle') : reachCells(o.x, o.y, Math.max(SWATH, sizeOf(player, 'sickle')))).map((c) => key(c.x, c.y))) : null, l = [o, ...(area ? Object.values(s.objects).filter((e) => e.id !== o.id && e.kind === o.kind && area.has(key(e.x, e.y))) : [])];
      let n = 0;
      for (const e of l) {
        const got = def.items.map(([item, lo, hi], i) => ({ item, qty: lo + Math.floor(hash(Math.floor(now) % 1e9, e.x, e.y, i) * (hi - lo + 1)) + extraOf(player, item) }));
        if (!holds(...got.map((g) => g.item))) break;
        for (const g of got) { add(g.item, g.qty); patch.gains.push({ x: e.x, y: e.y, ...g }); }
        patch.objects[e.id] = null; n++; drop(e);
      }
      need(n, FULL); countStat(player, 'clear', n, now);
      break;
    }
    case 'chop': {
      const own = a.area === 'farm', o = own ? s.objects[a.id] : undefined, d = o && chopDef(o.kind), hit = a.area === 'farm' ? (o && d ? { o, def: d, wild: false } : null) : chopAt(a.area, a.id, now);
      need(hit, 'Hier gibt es nichts mehr zu hacken.'); 
      const { def, wild } = hit, days = own ? 0 : regrowIn(a.id, player.life.cut, now); need(!days, wild ? 'Das ist schon weggeräumt.' : `Das wächst nach. Noch ${days} ${days === 1 ? 'Tag' : 'Tage'}.`);
      need(tierOf(player, def.tool) >= def.tier, `Dafür brauchst du eine ${TOOLS[def.tool].name} aus ${TIER_LABEL[def.tier - 1]}.`);
      if (hit.o.kind === 'tallgrass' && a.area !== 'farm') {
        // Hohes Gras fällt mit einem Schwung im ganzen Umkreis
        const at = new Set(reachCells(hit.o.x, hit.o.y, Math.max(SWATH, sizeOf(player, 'sickle'))).map((c) => key(c.x, c.y))), l = Object.values(GROUNDS[a.area]).filter((e) => e.kind === 'tallgrass' && at.has(key(e.x, e.y)) && !regrowIn(e.id, player.life.cut, now)); need(l.length && holds('feed'), FULL);
        add('feed', l.length); patch.gains.push({ x: hit.o.x, y: hit.o.y, item: 'feed', qty: l.length }, { x: hit.o.x, y: hit.o.y });
        player.life = { ...player.life, cut: { ...keepCut(player.life.cut, now), ...Object.fromEntries(l.map((e) => [e.id, dayIndexOf(now)])) } }; countStat(player, 'clear', l.length, now); break;
      }
      // Eigene Bäume bringen keinen Zuschlag, sonst lohnte sich Kaufen und Fällen
      const got = def.items.map(([item, lo, hi], i) => ({ item, qty: lo + Math.floor(hash(Math.floor(now) % 1e9, hit.o.x, hit.o.y, i) * (hi - lo + 1)) + (own ? 0 : extraOf(player, item)) }));
      need(holds(...got.map((g) => g.item)), FULL); tire(def.hits * 2, tierOf(player, def.tool));
      for (const g of got) { add(g.item, g.qty); patch.gains.push({ x: hit.o.x, y: hit.o.y, ...g }); }
      drop(hit.o);
      if (own) { patch.objects[a.id] = null; if (a.id in player.life.trees) { const { [a.id]: _, ...trees } = player.life.trees; player.life = { ...player.life, trees }; } if (def.tool === 'axe') { const k = newId(); patch.objects[k] = { id: k, kind: 'old_stump', x: hit.o.x, y: hit.o.y, rot: 0 }; } }
      else player.life = { ...player.life, cut: { ...keepCut(player.life.cut, now), [a.id]: dayIndexOf(now) } };
      countStat(player, wild ? 'clear' : 'chop', 1, now);
      break;
    }
    case 'delve': {
      
      const m = player.life.mine, today = dayIndexOf(now), step = !a.top && Math.abs(a.floor - m.floor) === 1 && m.floor > 0;
      need(liftStops(m).includes(a.floor) || (step && (a.floor < m.floor || wayDown(m))), 'Den Weg dorthin hast du noch nicht gefunden.');
      // Wer von oben kommt, findet am neuen Tag neue Höhlen
      const fresh = a.top && m.day !== today; player.life = { ...player.life, mine: { ...m, day: fresh ? today : m.day, got: fresh ? {} : m.got, floor: a.floor, deepest: Math.max(m.deepest, a.floor) } };
      break;
    }
    case 'dig': {
      const m = player.life.mine; need(m.floor === a.floor, 'Hier bist du nicht mehr.'); const o = mineObjects(m)[a.id]; need(o, 'Das ist schon abgebaut.');
      if (o.kind === 'mine_chest') {
        need(!m.chests.includes(m.floor), 'Die Truhe ist leer.'); const c = CHESTS[m.floor], l = Object.entries(c.items) as [ItemId, number][]; need(holds(...l.map(([i]) => i)), FULL);
        for (const [i, q] of l) { add(i, q); patch.gains.push({ x: o.x, y: o.y, item: i, qty: q }); } player.coins += c.coins; player.gems += c.gems; patch.gains.push({ x: o.x, y: o.y, coins: c.coins }, { x: o.x, y: o.y, gems: c.gems });
        player.life = { ...player.life, mine: { ...m, chests: [...m.chests, m.floor] } }; break;
      }
      const def = digDef(o.kind); need(def, 'Das lässt sich nicht abbauen.'); need(!def.tool || tierOf(player, def.tool) >= def.tier, `Dafür brauchst du eine Spitzhacke aus ${TIER_LABEL[def.tier - 1]}. Oskar in der Schmiede macht dir eine.`);
      const got = def.items.map(([item, lo, hi], i) => { const q = lo + Math.floor(hash(m.day, m.floor, o.x, o.y, i) * (hi - lo + 1)); return { item, qty: (q + (q ? extraOf(player, item) : 0)) * spiritLuck(player.life.spirits, 'glimma', now) + (q && buffOf(player, now) === 'mine' && hash(m.day, m.floor, o.x, o.y, 81) < 0.5 ? 1 : 0) }; }).filter((g) => g.qty); if (o.kind === 'mine_rock' && hash(m.day, m.floor, o.x, o.y, 82) < geodeChance(m.floor, luckOf(today), buffOf(player, now) === 'mine') && holds('geode')) got.push({ item: 'geode', qty: 1 }); need(holds(...got.map((g) => g.item)), FULL);
      for (const g of got) { add(g.item, g.qty); patch.gains.push({ x: o.x, y: o.y, ...g }); }
      tire(def.hits * 2, tierOf(player, 'pick'));
      player.life = { ...player.life, mine: { ...m, got: { ...m.got, [m.floor]: [...(m.got[m.floor] ?? []), `${o.x},${o.y}`] } } };
      countStat(player, 'dig', 1, now); break;
    }
    case 'shoo': {
      const m = player.life.mine; need(m.floor === a.floor, 'Hier bist du nicht mehr.'); const c = crittersOf(m).find((e) => e.id === a.id); need(c, 'Es ist schon weg.'); const def = CRITTERS[c.kind], r = (n: number) => hash(m.day, m.floor, a.id.charCodeAt(1), n), keen = buffOf(player, now) === 'mine';
      tire(def.hits, tierOf(player, 'pick'));
      const got = def.items.map(([item, lo, hi], i) => ({ item: item as ItemId, qty: lo + Math.floor(r(70 + i) * (hi - lo + 1)) })).filter((g) => g.qty); if (r(75) < def.geode * (keen ? 1.5 : 1)) got.push({ item: 'geode', qty: 1 });
      for (const g of got) if (holds(g.item)) { add(g.item, g.qty); patch.gains.push({ x: c.home.x, y: c.home.y, ...g }); }
      player.life = { ...player.life, mine: { ...m, got: { ...m.got, [m.floor]: [...(m.got[m.floor] ?? []), a.id] } } }; countStat(player, 'shoo', 1, now); break;
    }
    case 'ouch': {
      const m = player.life.mine; need(m.floor === a.floor, 'Hier bist du nicht mehr.'); const c = crittersOf(m).find((e) => e.id === a.id); need(c, 'Es ist schon weg.');
      player.life = { ...player.life, energy: Math.max(0, energyOf(player) - CRITTERS[c.kind].bite) }; break;
    }
    case 'crack': {
      need(have('geode') > 0, 'Du hast keinen Knollenstein dabei.'); need(player.coins >= CRACK_PRICE, 'Dafür reichen deine Münzen nicht.'); const no = shut('lab', heartsOf(bond('quirin').points), now); need(!no, no ?? '');
      const n = player.stats.crack ?? 0, item = crack(hash(Math.floor(player.createdAt % 1e6), n, Math.floor(now / 1000) % 1e8)); pay('geode', 1); need(holds(item), FULL); player.coins -= CRACK_PRICE; add(item, 1); patch.gains.push({ item, qty: 1 }); countStat(player, 'crack', 1, now); break;
    }
    case 'adopt': {
      const def = BUDDIES[a.kind]; need(!player.life.buddy, `${player.life.buddy?.name ?? ''} möchte dich ganz für sich allein.`); need(player.coins >= def.price, 'Dafür reichen deine Münzen nicht.'); player.coins -= def.price; player.life = { ...player.life, buddy: { kind: a.kind, name: a.name, love: 0, day: -1 } }; break;
    }
    case 'buyHorse': {
      need(!player.life.horse, 'Du hast schon ein Pferd.'); need(player.coins >= HORSE_PRICE, 'Dafür reichen deine Münzen nicht.'); player.coins -= HORSE_PRICE; player.life = { ...player.life, horse: { name: a.name, on: false } }; break;
    }
    case 'mount': { const h = player.life.horse; need(h, 'Du hast noch kein Pferd.'); need(h.on !== a.on, a.on ? 'Du sitzt schon im Sattel.' : 'Du bist schon abgestiegen.'); player.life = { ...player.life, horse: { ...h, on: a.on } }; break; }
    case 'cuddle': {
      const b = player.life.buddy, k = player.life.kid; let got: string | null = null;
      if (a.who === 'buddy') { need(b, 'Du hast noch kein Haustier.'); need(b.day !== today, `${b.name} hat heute schon genug gekuschelt.`); got = buddyFind(b, today); player.life = { ...player.life, buddy: { ...b, love: Math.min(BUDDY_MAX, b.love + 1), day: today } }; }
      else { need(k, 'Hier wohnt noch kein Kind.'); need(k.day !== today, `${k.name} hat dich heute schon ganz fest gedrückt.`); got = isBaby(k, today) ? null : kidGift(k, today); player.life = { ...player.life, kid: { ...k, day: today } }; }
      countStat(player, 'pet', 1, now); if (got && holds(got)) { add(got, 1); patch.gains.push({ item: got, qty: 1 }); } break;
    }
    case 'welcome': {
      need(!player.life.kid, 'Dein Kind wohnt schon hier.'); need(s.furniture[a.id]?.kind === 'cradle', 'Dafür braucht es eine Wiege.'); need(kidReady(player, today), 'Dafür ist es noch zu früh.');
      player.life = { ...player.life, kid: { name: a.name, look: kidLook(player.createdAt + today), since: today, day: -1 } }; break;
    }
    case 'donate': {
      const i = EXHIBIT_ITEMS.find((e) => e === a.item), old = player.life.museum; need(i, 'Das gehört nicht ins Museum.'); need(!old.includes(i), 'Dieses Stück liegt schon in der Vitrine.'); pay(i, 1);
      const museum = [...old, i], g = MUSEUM_GOALS.find((e) => e.n === museum.length); player.life = { ...player.life, museum }; countStat(player, 'museum', 1, now);
      if (g) { player.coins += g.coins ?? 0; player.gems += g.gems ?? 0; if (g.vigor) player.life = { ...player.life, vigor: player.life.vigor + g.vigor }; if (g.coins || g.gems) patch.gains.push({ coins: g.coins, gems: g.gems }); for (const [k, q] of Object.entries(g.items ?? {})) { add(k, q!); patch.gains.push({ item: k, qty: q }); } }
      break;
    }
    case 'haggle': {
      need(traderOn(today), 'Pippo Tand ist heute nicht im Dorf.'); const w = traderWares(today).find((e) => e.item === a.item), got = player.life.trader.day === today ? player.life.trader.got : {}; need(w, 'Das hat er heute nicht dabei.'); need((got[a.item] ?? 0) < w.left, 'Davon hat er nichts mehr.');
      need(player.coins >= w.price, 'Dafür reichen deine Münzen nicht.'); need(holds(w.item), FULL); player.coins -= w.price; add(w.item, 1); player.life = { ...player.life, trader: { day: today, got: { ...got, [a.item]: (got[a.item] ?? 0) + 1 } } }; patch.gains.push({ item: w.item, qty: 1 }); break;
    }
    case 'forge': {
      const def = SPRINKLERS[a.kind]; need(player.coins >= def.coins, 'Dafür reichen deine Münzen nicht.');
      for (const [i, q] of Object.entries(def.items)) { pay(i, q!); }
      player.coins -= def.coins; add(boxKey(a.kind), 1); countStat(player, 'spray', 1, now);
      break;
    }
    case 'upgradeTool': {
      const tier = tierOf(player, a.tool), plan = TOOL_PLAN[tier - 1]; need(plan, 'Besser geht es nicht.');
      need(player.coins >= plan.coins, 'Dafür reichen deine Münzen nicht.');
      for (const [i, q] of Object.entries(plan.items)) { pay(i, q!); }
      player.coins -= plan.coins; player.life = { ...player.life, tools: { ...player.life.tools, [a.tool]: tier + 1 } }; countStat(player, 'tool', 1, now);
      break;
    }
    case 'buySeed': {
      const def = CROPS[a.crop], price = def.seedPrice * a.qty;
      
      need(player.coins >= price, 'Dafür reichen deine Münzen nicht.');
      player.coins -= price;
      add(seedId(a.crop), a.qty);
      break;
    }
    case 'sell': {
      need(have(a.item) >= a.qty, 'So viel hast du nicht.');
      add(a.item, -a.qty);
      player.life = { ...player.life, bin: { ...player.life.bin, [a.item]: (player.life.bin[a.item] ?? 0) + a.qty } };
      countStat(player, 'sell', a.qty, now);
      break;
    }
    case 'unsell': {
      const { [a.item]: n = 0, ...bin } = player.life.bin; need(n > 0, 'Das liegt nicht in der Verkaufskiste.');
      add(a.item, n); player.life = { ...player.life, bin }; player.stats = { ...player.stats, sell: Math.max(0, (player.stats.sell ?? 0) - n) };
      break;
    }
    case 'eat': {
      const food = foodOf(a.item), e = energyOf(player), top = maxEnergy(player); need(food, 'Das kann man nicht essen.'); need(have(a.item) > 0, 'Davon hast du nichts mehr.'); need(e < top || isDish(baseOf(a.item)), 'Du bist satt und munter.');
      const meal = isDish(baseOf(a.item)) ? dish(baseOf(a.item) as DishId) : null; add(a.item, -1); player.life = { ...player.life, energy: Math.min(top, e + food), ...(meal?.buff ? { buff: { kind: meal.buff, until: now + hoursMs(meal.hours ?? 6) } } : {}) }; countStat(player, 'eat', 1, now);
      break;
    }
    case 'place': {
      buy(a.kind, Object.values(s.objects).filter((o) => o.kind === a.kind).length); need(canPlace(s, a.kind, a.x, a.y, a.rot), 'Hier ist kein Platz.');
      const nid = newId(); patch.objects[nid] = { id: nid, kind: a.kind, x: a.x, y: a.y, rot: a.rot % (objectDef(a.kind).rots ?? 1) }; if (objectDef(a.kind).needs) site(nid);
      break;
    }
    case 'design': {
      need(a.add.length + a.move.length + a.stow.length + a.plots.length + a.paint.length, 'Hier gibt es nichts zu ändern.');
      const ids = [...a.move.map((m) => m.id), ...a.stow], from = a.plots.map((p) => key(p.x, p.y)); need(new Set(ids).size === ids.length && new Set(from).size === from.length, 'Das geht nicht zweimal auf einmal.');
      need([...ids, ...a.paint.map((e) => e.id)].every((e) => s.objects[e]) && from.every((k) => s.plots[k]), 'Das steht hier nicht mehr.'); need(a.move.every((m) => s.objects[m.id].kind !== 'marker'), 'Der Grenzstein bleibt, wo er ist.'); need(a.move.every((m) => !isFixed(s.objects[m.id].kind)), WILD);
      const turn = <T extends { rot: number }>(o: T, kind: ObjectKind): T => ({ ...o, rot: o.rot % (objectDef(kind).rots ?? 1) }), adds = a.add.map((e) => turn(e, e.kind)), moves = a.move.map((e) => turn(e, s.objects[e.id].kind));
      need(designFits(s, { add: adds, move: moves, stow: a.stow, plots: a.plots, paint: [] }), 'Hier ist kein Platz.');
      let news = false; const n = new Map<ObjectKind, number>(); for (const o of Object.values(s.objects)) if (!a.stow.includes(o.id)) n.set(o.kind, (n.get(o.kind) ?? 0) + 1);
      for (const e of adds) {
        const c = n.get(e.kind) ?? 0, box = boxKey(e.kind); if (have(box) > 0) { outdoors(e.kind, c); add(box, -1); countStat(player, 'place', 1, now); } else { buy(e.kind, c); if (objectDef(e.kind).needs) news = true; }
        n.set(e.kind, c + 1); const nid = newId(); if (news) site(nid); news = false; patch.objects[nid] = { id: nid, ...e };
      }
      for (const e of a.stow) { const o = s.objects[e]; need(canStow(s, o), `${objectDef(o.kind).name} lässt sich gerade nicht einlagern.`); patch.objects[e] = null; add(boxKey(o.kind), 1); }
      for (const e of moves) patch.objects[e.id] = { ...s.objects[e.id], ...e, ...(s.objects[e.id].kind === 'observatory' ? { rot: player.life.tower.done } : isHome(s.objects[e.id].kind) ? { rot: s.objects[e.id].rot } : {}) };
      need(adds.every((e) => lookFits(e.kind, e.look)) && a.paint.every((e) => !a.stow.includes(e.id) && lookFits(s.objects[e.id].kind, e.look)), 'Diese Farbe passt hier nicht.');
      for (const e of a.paint) patch.objects[e.id] = { ...(patch.objects[e.id] ?? s.objects[e.id]), look: e.look && Object.keys(e.look).length ? e.look : null };
      for (const k of from) patch.plots[k] = null; for (const p of a.plots) patch.plots[key(p.tx, p.ty)] = { ...s.plots[key(p.x, p.y)], x: p.tx, y: p.ty };
      if (a.plots.length) { const fert = { ...player.life.fert }; for (const k of from) delete fert[k]; for (const p of a.plots) { const n = player.life.fert[key(p.x, p.y)]; if (n) fert[key(p.tx, p.ty)] = n; } const moved = new Map(a.plots.map((p) => [key(p.x, p.y), key(p.tx, p.ty)])), { sown } = player.life; player.life = { ...player.life, fert, sown: { ...sown, at: sown.at.map((k) => moved.get(k) ?? k) } }; }
      break;
    }
    case 'dawn': { const p = sprout(s, now, newId); need(p, 'Heute ist schon alles gewachsen.'); player.life = p.player!.life; Object.assign(patch.objects, p.objects);
      // Über Nacht wachsen Bäume, und Baustellen werden fertig
      const trees = { ...player.life.trees }, sites = { ...player.life.sites };
      for (const [k, day] of Object.entries(trees)) { const o = s.objects[k], e = o && seedlingOf(o.kind); if (!o) delete trees[k]; else if (e && today - day >= e.days) { patch.objects[k] = { ...o, kind: e.grows }; if (FRUIT_TREES[e.grows]) trees[k] = -1; else delete trees[k]; } }
      for (const [k, day] of Object.entries(sites)) { const o = s.objects[k]; if (today < day && o) continue; delete sites[k]; if (o && isHouse(o.kind)) patch.objects[k] = { ...o, kind: HOUSES[Math.min(HOUSES.length - 1, HOUSES.indexOf(o.kind) + 1)] }; if (o?.kind === 'observatory') { const done = player.life.tower.done + 1; player.life = { ...player.life, tower: { ...player.life.tower, done }, vigor: player.life.vigor + (TOWER_VIGOR[done - 1] ?? 0) }; patch.objects[k] = { ...o, rot: done }; } }
      if (!Object.values(s.objects).some((o) => o.kind === 'observatory')) {
        const all = { ...s.objects, ...patch.objects } as typeof s.objects; for (const k in all) if (!all[k]) delete all[k];
        const at = towerSite({ objects: all, plots: s.plots }); if (at) { for (const o of Object.values(all)) if (isWild(o.kind)) { const [w, h] = footprint(o.kind, o.rot); if (o.x + w > at.x && o.x < at.x + 3 && o.y + h > at.y && o.y < at.y + 3) { if (s.objects[o.id]) patch.objects[o.id] = null; else delete patch.objects[o.id]; } } const nid = newId(); patch.objects[nid] = { id: nid, kind: 'observatory', ...at, rot: player.life.tower.done }; }
      }
      // Überraschungen: nach allem anderen, damit nichts übereinander landet
      const base = { ...s.objects, ...patch.objects } as typeof s.objects; for (const k in base) if (!base[k]) delete base[k];
      const n = nightly({ objects: base, plots: s.plots, player }, now, newId); for (const [k, o] of Object.entries(n.objects)) { if (o || s.objects[k]) patch.objects[k] = o; else delete patch.objects[k]; } Object.assign(patch.plots, n.plots);
      const mate = mateOf(player); if (mate) {
        const plots = { ...s.plots, ...patch.plots } as typeof s.plots; for (const k in plots) if (!plots[k]) delete plots[k];
        const e = choreOf({ plots, animals: s.animals }, now, today); Object.assign(patch.plots, e.plots); Object.assign(patch.animals, e.animals); n.news.push(e.what); if (e.what === 'mate_food') player.life = { ...player.life, buff: { kind: 'strong', until: now + DAY_MS / 2 } };
        if (kidReady(player, today) && !kidReady(player, today - 1)) n.news.push('kid');
      }
      // Futterkrippe: versorgt am Morgen alle im fertig ausgebauten Stall, solange Futter da ist
      let fed = 0, empty = false;
      for (const e of Object.values(s.animals)) { const o = s.objects[e.home], q = patch.animals[e.id] ?? e, cost = ANIMALS[e.kind].feed; if (!o || stallLevel(o) < STALL_MAX || !moodOf(q, now).hungry) continue; if (have('feed') < cost) { empty = true; continue; } add('feed', -cost); fed++; patch.animals[e.id] = { ...settle(q, now), food: FOOD_MS }; }
      if (fed) countStat(player, 'feed', fed, now); if (empty) n.news.push('trough_low'); else if (fed) n.news.push('trough');
      player.life = { ...player.life, news: { day: today, what: n.news } };
      const fert = Object.fromEntries(Object.entries(player.life.fert).filter(([k]) => s.plots[k] && patch.plots[k] !== null));
      player.life = { ...player.life, trees, sites, fert }; countStat(player, 'night', 1, now); break; }
    case 'sow': {
      const e = SEEDLINGS[a.seed]; need(have(a.seed) > 0, `Dafür fehlt dir ${itemDef(a.seed).name}.`); need(canPlace(s, e.kind, a.x, a.y, 0) && !occupancy(s.objects).ground.get(key(a.x, a.y)), 'Ein Baum braucht freie Wiese.');
      let close = 0; for (const o of Object.values(s.objects)) if ((seedlingOf(o.kind) || FRUIT_TREES[o.kind]) && Math.abs(o.x - a.x) < 2 && Math.abs(o.y - a.y) < 2) close++; need(!close, 'Hier steht schon ein Baum zu dicht daneben.');
      tire(4, 1); add(a.seed, -1); const nid = newId(); patch.objects[nid] = { id: nid, kind: e.kind, x: a.x, y: a.y, rot: 0 }; player.life = { ...player.life, trees: { ...player.life.trees, [nid]: today } }; countStat(player, 'tree', 1, now);
      break;
    }
    case 'pick': {
      const o = s.objects[a.id], f = o && FRUIT_TREES[o.kind]; need(f, 'Hier wächst kein Obst.'); need(f.season === seasonOf(today), `${itemDef(f.item).name} gibt es hier im ${SEASON_NAMES[f.season]}.`); need(hasFruit(s, o, now), 'Heute hast du hier schon gepflückt. Morgen hängt wieder etwas dran.');
      need(holds(f.item), FULL); add(f.item, FRUITS); patch.gains.push({ x: o.x, y: o.y, item: f.item, qty: FRUITS }); player.life = { ...player.life, trees: { ...player.life.trees, [o.id]: today } }; countStat(player, 'gather', 1, now);
      break;
    }
    case 'buySapling': {
      const price = saplingPrice(a.seed); need(player.coins >= price, 'Dafür reichen deine Münzen nicht.'); need(holds(a.seed), FULL); player.coins -= price; add(a.seed, 1);
      break;
    }
    case 'tower': {
      const o = Object.values(s.objects).find((e) => e.kind === 'observatory'), step = TOWER[player.life.tower.done]; need(o, 'Hier steht keine Sternwarte.'); need(step, 'Die Sternwarte ist fertig.'); built(o.id);
      need(met(bond('quirin')), 'Allein wird das nichts. Frag im Dorf nach Professor Quirin Blitz.'); need(heartsOf(bond('quirin').points) >= step.hearts, `Quirin hält den Plan noch zurück. Dafür braucht ihr ${step.hearts} ${step.hearts === 1 ? 'Herz' : 'Herzen'}.`);
      need(player.coins >= step.coins, 'Dafür reichen deine Münzen nicht.'); for (const [i, q] of Object.entries(step.items)) { pay(i, q!); }
      player.coins -= step.coins; player.life = { ...player.life, sites: { ...player.life.sites, [o.id]: today + TOWER_DAYS } }; befriend('quirin', bond('quirin'), 25);
      break;
    }
    case 'stargaze': {
      const night = dayIndexOf(now - 3 * 120_000), t = player.life.tower; need(t.done >= TOWER.length, 'Ohne Fernrohr sieht man nicht viel.'); need(canGaze(now), 'Dafür ist es noch zu hell. Komm nach 19 Uhr wieder.'); need(t.night !== night, 'Für heute Nacht hast du dir schon etwas gewünscht.');
      const star = starOf(now, s.player.createdAt % 997); if (star.item) add(star.item, star.qty ?? 1); player.coins += star.coins ?? 0; player.gems += star.gems ?? 0;
      player.life = { ...player.life, tower: { ...t, night }, ...(star.energy ? { energy: Math.min(maxEnergy(player), energyOf(player) + star.energy) } : {}) }; patch.gains.push({ ...(star.item ? { item: star.item, qty: star.qty } : {}), ...(star.coins ? { coins: star.coins } : {}), ...(star.gems ? { gems: star.gems } : {}) }); countStat(player, 'star', 1, now);
      break;
    }
    case 'sweep': {
      let n = 0; for (const o of Object.values(s.objects)) { const wild = isWild(o.kind); if (wild ? !a.wild || (isPrize(o.kind) && !a.fresh) : (isPond(o) && !(a.fresh && isOldPond(o))) || o.kind === 'soil_earth' || !canStow(s, o)) continue; patch.objects[o.id] = null; n++; if (!wild) add(boxKey(o.kind), 1); }
      for (const [k, p] of Object.entries(s.plots)) if (!p.crop) { patch.plots[k] = null; n++; }
      if (a.fresh) {
        const day = dayIndexOf(now); need(player.life.fresh < day, 'Heute hast du die Farm schon neu angelegt. Morgen geht es wieder.');
        const left = Object.fromEntries(Object.entries(s.objects).filter(([id]) => patch.objects[id] !== null)), beds = Object.fromEntries(Object.entries(s.plots).filter(([k]) => patch.plots[k] !== null)), occ = occupancy(left);
        for (const o of [...pondStart(), ...fieldCells().map((c) => ({ kind: 'soil_earth' as const, ...c, rot: 0 }))]) {
          if (!fits(occ, beds, o)) continue; const nid = newId(), e = { ...o, id: nid }; patch.objects[nid] = e; (isGround(o.kind) ? occ.ground : occ).set(key(o.x, o.y), e); n++; if (have(boxKey(o.kind)) > 0) add(boxKey(o.kind), -1);
        }
        player.life = { ...player.life, fresh: day, grown: -1 };
      }
      need(n, 'Hier gibt es nichts mehr wegzuräumen.');
      break;
    }
    case 'sellStored': {
      const def = objectDef(a.kind), box = boxKey(a.kind); need(def.category !== 'home' && have(box) > 0, 'Davon liegt nichts im Lager.'); need(def.category !== 'building', 'Das lässt sich nicht verkaufen.');
      add(box, -1); player.coins += Math.floor((def.price ?? 0) / 2); player.gems += Math.floor((def.gems ?? 0) / 2);
      break;
    }
    case 'move': {
      const o = s.objects[a.id];
      need(o, 'Das steht hier nicht mehr.');
      need(o.kind !== 'marker', 'Der Grenzstein bleibt, wo er ist.'); need(!isWild(o.kind), WILD); need(!isGround(o.kind), LAND);
      need(canPlace(s, o.kind, a.x, a.y, a.rot, o.id), 'Hier ist kein Platz.');
      patch.objects[o.id] = { ...o, x: a.x, y: a.y, rot: o.kind === 'observatory' ? player.life.tower.done : isHome(o.kind) ? o.rot : a.rot % (objectDef(o.kind).rots ?? 1) };
      break;
    }
    case 'remove': {
      const o = s.objects[a.id];
      need(o, 'Das steht hier nicht mehr.'); need(!isGround(o.kind), LAND); need(!isWild(o.kind), WILD);
      const def = objectDef(o.kind);
      need(def.category !== 'building', 'Gebäude kannst du verschieben, aber nicht abreißen.');
      need(!Object.values(s.animals).some((e) => e.home === o.id), 'Hier wohnen noch Tiere.');
      need(!jobsAt(s.jobs, o.id).length, 'Hier wird noch gearbeitet. Hol zuerst alles ab.'); need(chestEmpty(s, o.id), 'Räum die Truhe zuerst leer.');
      player.coins += Math.floor(((def.price ?? 0) + stallSpent(o)) / 2);
      player.gems += Math.floor((def.gems ?? 0) / 2);
      patch.objects[o.id] = null;
      break;
    }
    case 'talk': {
      near(a.npc);
      let b = bond(a.npc);
      if (!met(b)) { b = remember(b, 'met', 'first', now); countStat(player, 'meet', 1, now); }
      const fresh = b.talkDay !== today; befriend(a.npc, { ...b, talkDay: today }, fresh ? TALK_POINTS : 0);
      const wed = mateOf(player) === a.npc, gift = BRINGS[a.npc]; if (!wed && gift && fresh && npcAt(a.npc, now, s.objects).area === 'farm' && holds(gift[0])) { add(gift[0], gift[1]); patch.brought = { item: gift[0], qty: gift[1] }; patch.gains.push({ item: gift[0], qty: gift[1] }); }
      if (wed && player.life.love!.helped !== today && npcAt(a.npc, now, s.objects, true).area === 'farm') {
        const { items = {}, coins = 0, job } = MATE_HELP[a.npc]; if (!holds(...Object.keys(items))) break;
        player.life = { ...player.life, love: { ...player.life.love!, helped: today } }; patch.helped = a.npc;
        player.coins += coins; if (coins) patch.gains.push({ coins }); for (const [i, q] of Object.entries(items)) { add(i, q!); patch.gains.push({ item: i, qty: q }); }
        if (job) return { ...chain(s, patch, job === 'water' ? Object.values(s.plots).filter((p) => p.crop && !isRipe(p, now)).map((p) => ({ type: 'water', x: p.x, y: p.y })) : [...new Set(Object.values(s.animals).map((e) => e.home))].map((home) => ({ type: 'brush', home })), now, newId).patch, helped: a.npc };
      }
      break;
    }
    case 'intro': {
      need(!player.life.intro, 'Den Anfang hast du schon erlebt.'); player.life = { ...player.life, intro: true }; if (a.option === undefined) break;
      const choice = INTRO_OPTIONS[a.option]; need(choice, 'Das ist gerade nicht dran.');
      // Clara und Finn haben sich dabei vorgestellt
      for (const n of ['clara', 'finn'] as const) { let b = bond(n); if (!met(b)) { b = remember(b, 'met', 'first', now); countStat(player, 'meet', 1, now); } befriend(n, b, choice.points); }
      break;
    }
    case 'scene': {
      const e = sceneDef(a.id), choice = e?.options[a.option]; need(e && choice, 'Das ist gerade nicht dran.');
      need(nextScene(s, e.npc)?.id === e.id, 'Das habt ihr schon erlebt, oder es ist noch zu früh dafür.'); need(sceneLate(e, now), `${NPCS[e.npc].name} ist gerade nicht dort.`);
      befriend(e.npc, remember(bond(e.npc), 'scene', e.id, now, String(a.option)), choice.points);
      break;
    }
    case 'keepsake': {
      const def = KEEPSAKES[a.kind]; need(have(a.kind) < 1, `${def.name}: Einer reicht. Du hast schon einen in der Tasche.`); need(player.coins >= def.coins, 'Dafür reichen deine Münzen nicht.');
      for (const [i, q] of Object.entries(def.items)) { pay(i, q!); }
      player.coins -= def.coins; add(a.kind, 1);
      break;
    }
    case 'court': {
      near(a.npc); const why = whyNotCourt(s, a.npc); need(!why, why ?? '');
      add('bouquet', -1); player.life = { ...player.life, love: { npc: a.npc, stage: 'dating', since: today, wedding: 0, helped: -1 } };
      befriend(a.npc, remember(bond(a.npc), 'love', 'dating', now), 20);
      break;
    }
    case 'propose': {
      near(a.npc); const why = whyNotPropose(s, a.npc); need(!why, why ?? '');
      add('ring', -1); player.life = { ...player.life, love: { ...player.life.love!, stage: 'engaged', since: today, wedding: today + WED_AFTER } };
      befriend(a.npc, remember(bond(a.npc), 'love', 'engaged', now), 0);
      break;
    }
    case 'wed': {
      need(weddingReady(player, now), 'Eure Hochzeit ist noch nicht dran.'); need(sceneLate({ from: WEDDING_FROM, to: WEDDING_TO }, now), `Geheiratet wird zwischen ${WEDDING_FROM} und ${WEDDING_TO} Uhr.`);
      const love = player.life.love!; player.life = { ...player.life, love: { ...love, stage: 'married', since: today, helped: today } }; player.gems += 15; patch.gains.push({ gems: 15 });
      befriend(love.npc, remember(bond(love.npc), 'love', 'wedding', now), 0);
      for (const n of NPC_IDS) if (n !== love.npc && met(bond(n))) befriend(n, bond(n), 10);
      break;
    }
    case 'part': {
      const love = player.life.love; need(love, 'Du bist gerade in keiner Beziehung.'); const b = bond(love.npc), top = Math.max(heartsOf(b.points), Number(b.memories['love:part']?.value ?? 0));
      player.life = { ...player.life, love: null }; patch.bonds[love.npc] = { ...remember(b, 'love', 'part', now, String(top)), points: Math.min(b.points, HEARTS[PART_HEARTS - 1]) };
      break;
    }
    case 'answer': {
      near(a.npc);
      const b = bond(a.npc), t = VOICES[a.npc].topics.find((e) => e.id === a.topic), o = t?.options[a.option];
      need(met(b) && t && o && heartsOf(b.points) >= t.hearts, 'Darüber könnt ihr noch nicht reden.');
      need(!b.memories[`choice:${t.id}`], 'Darüber habt ihr schon gesprochen.');
      befriend(a.npc, remember(b, 'choice', t.id, now, String(a.option)), o.points);
      break;
    }
    case 'gift': {
      near(a.npc);
      const b = bond(a.npc), taste = tasteOf(a.npc, a.item), party = isBirthday(a.npc, now);
      need(met(b), 'Stell dich zuerst vor.');
      need(b.giftDay !== today, `${NPCS[a.npc].name} hat heute schon ein Geschenk von dir bekommen.`);
      need(have(a.item) > 0, 'Davon hast du nichts mehr.');
      add(a.item, -1);
      let next = remember({ ...b, giftDay: today }, 'gift', baseOf(a.item), now, taste);
      if (party) next = remember(next, 'birthday', String(today), now, baseOf(a.item));
      const worth = TASTE_POINTS[taste]; befriend(a.npc, next, Math.round(worth * (worth > 0 ? 1 + gradeOf(a.item) * 0.25 : 1) * (party ? 3 : 1)));
      countStat(player, 'gift', 1, now);
      break;
    }
    case 'checkup': {
      near('emma'); need(met(bond('emma')), 'Stell dich zuerst vor.');
      const l = Object.values(s.animals).filter((e) => e.well <= now), price = checkPrice(l.length, heartsOf(bond('emma').points));
      need(Object.keys(s.animals).length, 'Du hast noch keine Tiere.'); need(l.length, 'Deine Tiere sind schon untersucht und rundum gesund.');
      need(player.coins >= price, 'Dafür reichen deine Münzen nicht.');
      player.coins -= price;
      for (const e of l) patch.animals[e.id] = { ...settle(e, now), care: CARE_MS, well: now + WELL_MS };
     
      break;
    }
    case 'buyFeed': {
      need(player.coins >= FEED_PRICE * a.qty, 'Dafür reichen deine Münzen nicht.');
      player.coins -= FEED_PRICE * a.qty; add('feed', a.qty);
      break;
    }
    case 'upgradeStore': {
      const price = BAG_PRICES[player.store]; need(price, 'Größer wird dein Rucksack nicht.');
      need(player.coins >= price, 'Dafür reichen deine Münzen nicht.');
      player.coins -= price; player.store++;
      break;
    }
    case 'stash': {
      const o = s.objects[a.chest]; need(o && isChest(o.kind), 'Diese Truhe steht nicht mehr.'); need(fillsBag(a.item), 'Das gehört nicht in die Truhe.');
      const box = { ...chestOf(s, a.chest) }, there = box[a.item] ?? 0;
      if (a.out) { need(there >= a.qty, 'So viel liegt nicht in der Truhe.'); need(holds(a.item), FULL); add(a.item, a.qty); if (there === a.qty) delete box[a.item]; else box[a.item] = there - a.qty; }
      else { need(have(a.item) >= a.qty, 'So viel hast du nicht.'); need(there > 0 || stored({ ...box, [a.item]: 1 }) <= CHESTS_ROOM[o.kind], 'Diese Truhe ist voll.'); add(a.item, -a.qty); box[a.item] = there + a.qty; }
      player.life = { ...player.life, chests: { ...player.life.chests, [a.chest]: box } }; if (!Object.keys(box).length) delete player.life.chests[a.chest];
      break;
    }
    case 'make': {
      const def = HANDMADE[a.kind]; need(def, 'Das kannst du nicht selbst bauen.');
      for (const [i, q] of Object.entries(def.items)) { pay(i, q!); }
      add(boxKey(a.kind), def.qty ?? 1); countStat(player, 'make', 1, now);
      break;
    }
    case 'lift': {
      need(!player.life.held, 'Du hast schon etwas in den Händen.'); const own = a.area === 'farm', o = own ? s.objects[a.id] : a.area === 'farm' ? undefined : chopAt(a.area, a.id, now)?.o;
      need(o && LIFTS[o.kind] && (own || !(a.id in player.life.cut)), 'Hier liegt nichts mehr.');
      if (own) patch.objects[a.id] = null; else player.life = { ...player.life, cut: { ...keepCut(player.life.cut, now), [a.id]: dayIndexOf(now) } };
      player.life = { ...player.life, held: { kind: o.kind } }; countStat(player, 'clear', 1, now);
      break;
    }
    case 'drop': {
      need(fillsBag(a.item), 'Das behältst du lieber.'); need(have(a.item) >= a.qty, 'So viel hast du nicht.'); add(a.item, -a.qty); lay(a.item, a.qty, a.spot, a.x, a.y);
      break;
    }
    case 'take': {
      const d = player.life.drops[a.id]; need(d && d.spot === a.spot && d.x === a.x && d.y === a.y, 'Hier liegt nichts mehr.'); need(holds(d.item), FULL);
      add(d.item, d.qty); const { [a.id]: _gone, ...rest } = player.life.drops; player.life = { ...player.life, drops: rest }; patch.gains.push({ item: d.item, qty: d.qty });
      break;
    }
    case 'pocket': {
      const h = player.life.held; need(h && 'kind' in h, 'Du hast nichts zum Einstecken in den Händen.'); const i = LIFTS[h.kind]!; need(holds(i), FULL);
      add(i, 1); player.life = { ...player.life, held: null }; patch.gains.push({ item: i, qty: 1 });
      break;
    }
    case 'letgo': {
      const h = player.life.held; need(h, 'Deine Hände sind leer.'); player.life = { ...player.life, held: null };
      if ('animal' in h || a.x === undefined || a.y === undefined) break;
      if (a.spot) { lay(LIFTS[h.kind]!, 1, a.spot, a.x, a.y); break; }
      need(canPlace(s, h.kind, a.x, a.y, 0), `Hier ist kein Platz für den ${HELD_NAMES[h.kind]}.`); const nid = newId(); patch.objects[nid] = { id: nid, kind: h.kind, x: a.x, y: a.y, rot: 0 };
      break;
    }
    case 'pet': {
      const [e] = herd(a.home, a.animal), old = player.life.petted, ids = old.day === today ? old.ids : []; need(!ids.includes(e.id), `${e.name} hat heute schon genug gekuschelt.`);
      const c = settle(e, now); patch.animals[e.id] = { ...c, care: Math.min(CARE_MS, c.care + CARE_MS * 0.4) }; player.life = { ...player.life, petted: { day: today, ids: [...ids, e.id] }, trust: { ...player.life.trust, [e.id]: Math.min(TRUST_MAX, (player.life.trust[e.id] ?? 0) + 1) } }; countStat(player, 'pet', 1, now);
      break;
    }
    case 'carry': {
      const [e] = herd(a.home, a.animal); need(!player.life.held, 'Du hast schon etwas in den Händen.'); need(e.kind === 'chicken', `${e.name} ist viel zu schwer zum Hochheben.`);
      player.life = { ...player.life, held: { animal: e.id } };
      break;
    }
    case 'extend': {
      const o = s.objects[a.home]; need(o && isHome(o.kind), 'Dieser Stall steht nicht mehr.'); built(o.id); const c = stallNext(o); need(c, 'Größer geht es nicht.');
      need(player.coins >= c.coins, 'Dafür reichen deine Münzen nicht.'); pay('wood', c.wood); pay('stone', c.stone); player.coins -= c.coins; patch.objects[o.id] = { ...o, rot: stallLevel(o) + 1 };
      break;
    }
    case 'buyAnimal': {
      const o = s.objects[a.home], def = ANIMALS[a.kind], all = Object.values(s.animals);
      need(o && isHome(o.kind), 'Dieser Stall steht nicht mehr.'); built(o.id);
      need(o.kind === def.home, `${def.name} braucht einen anderen Stall.`);
      
      need(all.filter((e) => e.home === o.id).length < stallRoom(o), stallNext(o) ? 'Hier ist kein Platz mehr. Bau den Stall aus, dann passen mehr Tiere hinein.' : 'Hier ist kein Platz mehr.');
      need(player.coins >= def.price, 'Dafür reichen deine Münzen nicht.');
      player.coins -= def.price;
      const nid = newId(), used = new Set(all.map((e) => e.name)), names = PET_NAMES.filter((n) => !used.has(n)), pool = names.length ? names : PET_NAMES;
      patch.animals[nid] = { id: nid, home: o.id, kind: a.kind, name: pool[Math.floor(hash(now % 1e9, all.length) * pool.length)], food: FOOD_MS, care: CARE_MS, progress: 0, at: now, well: 0 };
      countStat(player, 'animal', 1, now);
      break;
    }
    case 'feed': {
      let n = 0, poor = false;
      for (const e of herd(a.home, a.animal)) {
        const cost = ANIMALS[e.kind].feed;
        if (!moodOf(e, now).hungry) continue;
        if (have('feed') < cost) { poor = true; continue; }
        add('feed', -cost); n++;
        patch.animals[e.id] = { ...settle(e, now), food: FOOD_MS };
      }
      need(n, poor ? 'Dafür reicht dein Futter nicht.' : a.animal ? 'Dieses Tier ist noch satt.' : 'Alle sind noch satt.');
      countStat(player, 'feed', n, now);
      break;
    }
    case 'brush': {
      const l = herd(a.home, a.animal).filter((e) => moodOf(e, now).dirty);
      need(l.length, a.animal ? 'Dieses Tier ist noch gepflegt.' : 'Alle sind noch gepflegt.');
      for (const e of l) { patch.animals[e.id] = { ...settle(e, now), care: CARE_MS }; }
     
      break;
    }
    case 'collect': {
      let n = 0, full = false;
      for (const e of herd(a.home, a.animal)) {
        const m = moodOf(e, now), def = ANIMALS[e.kind], q = def.qty + (m.joy >= HAPPY ? 1 : 0);
        if (!m.ready) continue;
        if (!holds(def.product)) { full = true; continue; }
        const ware = graded(def.product, rollGrade(hash(Math.floor(now / 1000) % 1e8, n, 92), m.joy * 0.35 + ((player.life.trust[e.id] ?? 0) / TRUST_MAX) * 0.65 - 0.1, today)); add(ware, q); n++;
        patch.gains.push({ item: ware, qty: q });
        patch.animals[e.id] = { ...settle(e, now), progress: 0 };
      }
      need(n, full ? FULL : 'Hier gibt es noch nichts einzusammeln.');
      countStat(player, 'collect', n, now);
      break;
    }
    case 'nameAnimal': { const [e] = herd(a.home, a.animal); patch.animals[e.id] = { ...e, name: a.name }; break; }
    case 'sellAnimal': {
      const [e] = herd(a.home, a.animal);
      need(!moodOf(e, now).ready, 'Sammle zuerst ein, was es für dich hat.');
      player.coins += Math.floor(ANIMALS[e.kind].price / 2); patch.animals[e.id] = null; { const { [e.id]: _, ...trust } = player.life.trust; player.life = { ...player.life, trust }; }
      break;
    }
    case 'craft': {
      const o = s.objects[a.at], def = recipe(a.recipe), jobs = jobsAt(s.jobs, a.at);
      need(o && isWork(o.kind) && o.kind === def.at, 'Das wird hier nicht hergestellt.'); built(o.id);
      
      need(jobs.length < QUEUE, 'Hier ist schon alles belegt. Hol zuerst Fertiges ab.');
      for (const [i, q] of Object.entries(def.needs)) { pay(i, q!); }
      const start = Math.max(now, ...jobs.map((j) => j.end)), nid = newId();
      patch.jobs[nid] = { id: nid, at: a.at, recipe: a.recipe, start, end: start + def.minutes * 60_000 };
      break;
    }
    case 'fetch': {
      need(s.objects[a.at] && isWork(s.objects[a.at].kind), 'Diesen Betrieb gibt es nicht mehr.');
      let n = 0, full = false;
      for (const j of jobsAt(s.jobs, a.at)) {
        const def = recipe(j.recipe);
        if (j.end > now) continue;
        if (!holds(def.makes)) { full = true; continue; }
        add(def.makes, def.qty); n += def.qty; patch.jobs[j.id] = null;
        patch.gains.push({ item: def.makes, qty: def.qty });
      }
      need(n, full ? FULL : 'Hier ist noch nichts fertig.');
      countStat(player, 'craft', n, now);
      break;
    }
    case 'gather': {
      const n = GATHER.get(a.node); need(n, 'Hier gibt es nichts zu sammeln.');
      const def = nodeDef(n.kind), st = nodeState(n.id, player.life.gathered, now), [lo, hi] = def.qty;
      
      need(st.ready, st.why === 'season' ? seasonHint(n.kind) : 'Hier ist gerade nichts mehr. Schau später wieder vorbei.');
      const q = lo + Math.floor(hash(Math.floor(now) % 1e9, n.x, n.y) * (hi - lo + 1)) + (def.rich === gameTime(now).season ? 1 : 0) + (def.anim === 'hammer' ? extraOf(player, def.item) : 0), kept = Object.entries(player.life.gathered).filter(([, t]) => now - t < 7_200_000);
      player.life = { ...player.life, gathered: { ...Object.fromEntries(kept), [n.id]: now } };
      if (def.item === 'marks') player.life.marks += q; else { need(holds(def.item), FULL); add(def.item, q); }
      patch.gains.push({ x: n.x, y: n.y, ...(def.item === 'marks' ? { marks: q } : { item: def.item, qty: q }) });
      countStat(player, 'gather', 1, now);
      break;
    }
    case 'cast': {
      need(met(s.bonds.ben), 'Ben leiht dir eine Angel. Lern ihn zuerst im Dorf kennen.');
      need((a.area === 'farm' ? groundAt(occupancy(s.objects), a.x, a.y) : terrainAt(a.x, a.y, a.area)) === 'water', 'Hier beißt nichts.');
      need(a.area !== 'sea' || tripAt(player.life, now), 'Deine Bootsfahrt ist vorbei.');
      need(BAG_ROOM[player.store] > stored(s.inventory) || FISH_IDS.some((i) => have(i) > 0), FULL); tire(6);
      player.life = { ...player.life, cast: castLine(a.area, a.x, a.y, now, Math.floor(player.createdAt % 1e6) + (player.stats.fish ?? 0), player.life.haul.hour === hour(now) ? player.life.haul.n : 0, ((e) => (e?.def.kind === 'catch' && e.def.area === a.area ? FEAST_PACE : 1))(feastAt(now)) * (buffOf(player, now) === 'fish' ? 0.6 : 1), (player.stats.fish ?? 0) >= LEGEND_AFTER ? LEGEND_IDS.filter((f) => !player.life.fish[f]) : [], (buffOf(player, now) === 'fish' ? 1 : 0) + Math.max(0, luckOf(dayIndexOf(now)))) };
      break;
    }
    case 'sail': {
      need(met(s.bonds.ben), 'Den Kutter vermietet Ben. Lern ihn zuerst im Dorf kennen.');
      need(!tripAt(player.life, now), 'Deine Fahrt läuft noch. Steig einfach wieder ein.');
      need(player.coins >= BOAT.price, `Für die Fahrt brauchst du ${BOAT.price} Münzen.`);
      player.coins -= BOAT.price; player.life = { ...player.life, trip: { host: player.id, until: now + TRIP_MS, crew: [] } };
      patch.gains.push({ coins: -BOAT.price }); countStat(player, 'sail', 1, now);
      break;
    }
    case 'reel': {
      const c = player.life.cast, l = c?.bite; need(c && l, 'Deine Angel ist nicht im Wasser.');
      player.life = { ...player.life, cast: null };
      const why = now < l.at + REFLEX * PACE ? 'early' : now > l.until + LAG * PACE ? 'late' : !holds(l.fish) ? 'full' : 'ok';
      if (why !== 'ok') { patch.caught = { fish: null, why }; break; }
      player.life = { ...player.life, cast: { x: c.x, y: c.y, ...(c.area ? { area: c.area } : {}), fight: { fish: l.fish, at: now } } }; patch.caught = { fish: null, why: 'hooked' };
      break;
    }
    case 'land': {
      const l = player.life.cast?.fight; need(l, 'Da ist gerade nichts am Haken.');
      const took = (now - l.at) / PACE; player.life = { ...player.life, cast: null };
      if (!a.won || took < MIN_TUG || took > MAX_TUG + 15_000 || !holds(l.fish)) { patch.caught = { fish: null, why: a.won && took >= MIN_TUG && took <= MAX_TUG + 15_000 ? 'full' : 'lost' }; break; }
      const n = player.life.fish[l.fish] ?? 0, grade = isLegend(l.fish) ? 0 : (Math.max(a.perfect ? 1 : 0, rollGrade(hash(Math.floor(now / 1000) % 1e8, l.at % 1e6, 94), (a.perfect ? 0.75 : 0.2) + (buffOf(player, now) === 'fish' ? 0.15 : 0), dayIndexOf(now))) as 0 | 1 | 2), ware = graded(l.fish, grade);
      const luck = isLegend(l.fish) ? 1 : Math.max(1, spiritLuck(player.life.spirits, 'nox', now)); add(ware, luck); player.life.fish = { ...player.life.fish, [l.fish]: n + 1 }; player.life.haul = { hour: hour(now), n: (player.life.haul.hour === hour(now) ? player.life.haul.n : 0) + 1 };
      patch.caught = { fish: l.fish, why: 'ok', first: !n, item: ware }; patch.gains.push({ item: ware, qty: luck });
      countStat(player, 'fish', 1, now);
      { const e = feastAt(now); if (e?.def.kind === 'catch' && s.player.life.cast?.area === e.def.area) { const n = feastPart(player, e.key).fish + 1, prize = CATCH_PRIZES.find((q) => q.fish === n); party(e, { fish: n }); if (prize) treat(prize); } }
      break;
    }
    case 'expand': {
      const land = a.what === 'land', done = land ? landOf(s.objects) : houseLevel(s.objects), plan = (land ? LAND_PLAN : HOUSE_PLAN)[done];
      need(plan, land ? 'Dein Grundstück ist schon voll ausgebaut.' : 'Dein Haus ist schon voll ausgebaut.');
      
      need(player.coins >= plan.coins, 'Dafür reichen deine Münzen nicht.');
      for (const [i, q] of Object.entries(plan.items)) { pay(i, q!); }
      player.coins -= plan.coins;
      if (land) { const nid = newId(); patch.objects[nid] = { id: nid, kind: 'marker', ...(done < LAND_EAST ? { x: landSize(done + 1).w - 3, y: 2 } : { x: SOUTH_X - 1, y: landSize(done + 1).h - 4 }), rot: 0 }; const w = overgrow(mergePatch(s, { player, objects: patch.objects }), newId); if (w) { Object.assign(patch.objects, w.objects); player.life = w.player!.life; } }
      else { const h = Object.values(s.objects).find((o) => isHouse(o.kind)); need(h, 'Dein Haus steht nicht mehr.'); built(h.id); site(h.id); }
      break;
    }
    case 'furnish': {
      const def = objectDef(a.kind), box = boxKey(a.kind), stock = have(box) > 0;
      need(isFurniture(a.kind), 'Das gehört nach draußen.');
      need(Object.keys(s.furniture).length < MAX_FURNITURE, `Mehr als ${MAX_FURNITURE} Möbel passen nicht ins Haus.`);
      if (!stock) { need(!def.made, `${def.name} kann man nicht kaufen.`); need(player.coins >= (def.price ?? 0), 'Dafür reichen deine Münzen nicht.'); need(player.gems >= (def.gems ?? 0), 'Dafür reichen deine Sonnentaler nicht.'); }
      const r = a.rot % (def.rots ?? 1); need(canFurnish(s.furniture, homeMask(player.life.home), a.kind, a.x, a.y, r), def.layer === 'wall' ? 'Das braucht eine freie Stelle an der Wand.' : 'Hier ist kein Platz.');
      if (stock) add(box, -1); else { player.coins -= def.price ?? 0; player.gems -= def.gems ?? 0; countStat(player, 'furnish', 1, now); }
      const nid = newId(); patch.furniture[nid] = { id: nid, kind: a.kind, x: a.x, y: a.y, rot: r, ...(def.use === 'lamp' ? { on: true } : {}) };
      break;
    }
    case 'arrange': {
      const o = piece(a.id), r = a.rot % (objectDef(o.kind).rots ?? 1);
      need(canFurnish(s.furniture, homeMask(player.life.home), o.kind, a.x, a.y, r, o.id), objectDef(o.kind).layer === 'wall' ? 'Das braucht eine freie Stelle an der Wand.' : 'Hier ist kein Platz.');
      patch.furniture[o.id] = { ...o, x: a.x, y: a.y, rot: r };
      break;
    }
    case 'stow': { const o = piece(a.id); patch.furniture[o.id] = null; add(boxKey(o.kind), 1); break; }
    case 'sellFurniture': {
      const def = objectDef(a.kind), box = boxKey(a.kind); need(isFurniture(a.kind) && have(box) > 0, 'Davon liegt nichts in deiner Möbelkammer.');
      add(box, -1); player.coins += Math.floor((def.price ?? 0) / 2); player.gems += Math.floor((def.gems ?? 0) / 2);
      break;
    }
    case 'toggle': { const o = piece(a.id); need(objectDef(o.kind).use === 'lamp', 'Das lässt sich nicht einschalten.'); patch.furniture[o.id] = { ...o, on: !o.on }; break; }
    case 'wallpaper': case 'flooring': {
      need(a.room === 'living' || player.life.home.rooms.includes(a.room), 'Dieses Zimmer hast du noch nicht.');
      if (a.type === 'wallpaper') style(`wall:${a.style}`, WALLS[a.style]); else style(`floor:${a.style}`, FLOORS[a.style]);
      const h = player.life.home, was = lookOf(h, a.room);
      player.life = { ...player.life, home: { ...h, look: { ...h.look, [a.room]: a.type === 'wallpaper' ? { ...was, wall: a.style } : { ...was, floor: a.style } } } };
      break;
    }
    case 'addRoom': {
      const def = ROOMS[a.room], h = player.life.home;
      need(a.room !== 'living' && !h.rooms.includes(a.room), 'Dieses Zimmer hast du schon.');
      need(houseLevel(s.objects) >= def.house, `Dafür brauchst du zuerst: ${HOUSE_PLAN[def.house - 1]?.title}.`);
      need(a.room !== 'study' || h.rooms.includes('kitchen') || h.rooms.includes('bedroom'), 'Baue zuerst die Küche oder das Schlafzimmer.');
      need(a.room !== 'studio' || h.rooms.includes('garden') || h.rooms.includes('bedroom'), 'Baue zuerst den Wintergarten oder das Schlafzimmer.');
      need(player.coins >= def.coins, 'Dafür reichen deine Münzen nicht.');
      for (const [i, q] of Object.entries(def.items)) { pay(i, q!); }
      player.coins -= def.coins; const home = { ...h, rooms: [...h.rooms, a.room] }; player.life = { ...player.life, home };
      // Was dem Durchbruch im Weg steht, kommt in die Möbelkammer
      for (const o of misfits(s.furniture, homeMask(home))) { patch.furniture[o.id] = null; add(boxKey(o.kind), 1); }
      break;
    }
    case 'rest': {
      const o = piece(a.id), day = today; need(objectDef(o.kind).use === 'sleep', 'Hier kannst du nicht schlafen.');
      if (player.life.home.rest === day) break;
      const coins = restCoins(comfortOf(s.furniture, player.life.home).stars); player.coins += coins; player.life = { ...player.life, home: { ...player.life.home, rest: day } }; patch.gains.push({ coins });
      break;
    }
    case 'play': {
      const def = playOf(a.kind); need(def, 'Hier gibt es nichts zu entdecken.');
      if (def.cost) { need(player.coins >= def.cost, 'Du hast keine Münze übrig.'); player.coins -= def.cost; patch.gains.push({ coins: -def.cost }); }
      const seed = Math.floor(now) % 1e9, own = Math.floor(player.createdAt) % 1e6, h = hour(now), luck = player.life.luck.hour === h ? player.life.luck.n : 0, spot = `${a.area}:${a.id}`, fresh = now - (player.life.played[spot] ?? -PLAY_MS) >= PLAY_MS && luck < PLAYS_PER_HOUR;
      patch.played = { id: a.id, kind: a.kind, line: Math.floor(hash(seed, own, 3) * def.lines.length) };
      if (!fresh) break;
      player.life = { ...player.life, luck: { hour: h, n: luck + 1 }, played: { ...Object.fromEntries(Object.entries(player.life.played).filter(([, t]) => now - t < PLAY_MS)), [spot]: now } };
      const gain: NonNullable<Patch['gains']>[number] = {}, r = hash(seed, own, luck), finds = curiosIn(a.area);
      if (finds.length && r < 0.2) {
        const c = finds[Math.floor(hash(seed, own, 7) * finds.length)], n = player.life.curios[c] ?? 0, curios = { ...player.life.curios, [c]: n + 1 };
        player.life = { ...player.life, curios }; patch.played = { ...patch.played, curio: c, first: !n };
        if (n) { player.coins += CURIO_COINS; gain.coins = CURIO_COINS; } else if (finds.every((e) => curios[e])) { player.gems += CURIO_SET_GEMS; gain.gems = CURIO_SET_GEMS; patch.played.set = true; }
      } else if (def.items && r < 0.55 && holds(...def.items)) { const i = def.items[Math.floor(hash(seed, own, 8) * def.items.length)]; add(i, 1); gain.item = i; gain.qty = 1; }
      else if (a.area !== 'house' && r > 0.88) { const n = 2 + Math.floor(hash(seed, own, 9) * 5); player.coins += n; gain.coins = n; }
      patch.gains.push(gain); countStat(player, 'play', 1, now);
      break;
    }
    case 'story': {
      const v = storyOf(player); need(v && v.step.id === a.step && v.step.npc === a.npc, 'Das ist gerade nicht dran.');
      const { step, chapter } = v; if (step.npc) { near(step.npc); need(met(bond(step.npc)), 'Stell dich zuerst vor.'); }
      need(player.coins >= (step.coins ?? 0), 'Dafür reichen deine Münzen nicht.'); need(storyReady(step, s), 'Dafür fehlt dir noch etwas.');
      for (const [i, q] of Object.entries(step.items ?? {})) pay(i, q!);
      player.coins -= step.coins ?? 0; player.life = { ...player.life, story: { ...player.life.story, [chapter.id]: v.index + 1 } };
      if (step.coins) patch.gains.push({ coins: -step.coins });
      if (step.npc && step.points) befriend(step.npc, bond(step.npc), step.points);
      if (chapterDone(player, chapter)) { const { coins, gems, points } = chapter.reward; player.coins += coins; player.gems += gems; patch.gains.push({ coins, gems }); for (const n of NPC_IDS) if (met(bond(n))) befriend(n, bond(n), points); }
      break;
    }
    case 'basket': {
      need(chapterDone(player, CHAPTERS[0]), 'Das Glashaus ist noch nicht fertig.'); need(player.life.basket !== today, 'Den Korb von heute hast du schon. Morgen steht ein neuer da.');
      player.life = { ...player.life, basket: today }; for (const [i, q] of basketFor(reach)) { add(i, q); patch.gains.push({ item: i, qty: q }); }
      break;
    }
    case 'feastFind': {
      const e = feast('hunt'), part = feastPart(player, e.key); need(!part.got.includes(a.n), 'Das hast du schon gefunden.');
      const got = [...part.got, a.n]; party(e, { got }); treat({ coins: FIND_COINS, marks: 1 }); if (got.length >= FEAST_FINDS) treat(FIND_ALL);
      break;
    }
    case 'feastDance': {
      const e = feast('dance'), part = feastPart(player, e.key); near(a.npc); need(met(bond(a.npc)), 'Lernt euch erst kennen.');
      need(!part.danced.includes(a.npc), `Mit ${NPCS[a.npc].name} hast du heute schon getanzt.`); need(part.danced.length < DANCES, 'Puh! Mehr Tänze schaffen deine Füße heute nicht.');
      if (a.stars === undefined) { party(e, { ask: { npc: a.npc, at: now } }); break; }
      need(part.ask?.npc === a.npc && now - part.ask.at >= DANCE_MS * PACE * 0.9, 'So schnell ist kein Tanz vorbei.');
      party(e, { ask: null, danced: [...part.danced, a.npc] }); treat({ coins: a.stars * 20, marks: a.stars }); befriend(a.npc, bond(a.npc), 8 + a.stars * 9);
      break;
    }
    case 'feastPot': {
      const e = feast('pot'), part = feastPart(player, e.key); need(!part.brought, 'Du hast schon etwas beigesteuert. Jetzt wird gegessen!'); need(isTasty(a.item), 'Das möchte niemand essen.'); need(have(a.item) > 0, `Dafür fehlt dir ${itemName(a.item)}.`);
      const stars = potStars(a.item); add(a.item, -1); party(e, { brought: { item: a.item, stars } }); treat({ marks: stars * 2 });
      for (const n of NPC_IDS) if (met(bond(n))) befriend(n, bond(n), stars * 8);
      break;
    }
    case 'order': {
      const open = player.life.orders; need(open.length < MAX_ORDERS, `Mehr als ${MAX_ORDERS} Bestellungen auf einmal schafft Finn nicht.`); need(new Set(a.lines.map((l) => l[0])).size === a.lines.length && a.lines.every(([i]) => article(i)), 'Diesen Artikel gibt es nicht.');
      const cost = orderSum(a.lines, today) + SHIPPING[a.ship]; need(player.coins >= cost, 'Dafür reichen deine Münzen nicht.');
      player.coins -= cost; player.life = { ...player.life, orders: [...open, { id: newId(), lines: a.lines, from: now, at: arrivesAt(now, a.ship), cost }] };
      break;
    }
    case 'unpack': {
      const all = arrived(player.life.orders, now); need(all.length, 'Hier liegt kein Paket.'); const done: string[] = [];
      for (const o of all) { if (!holds(...o.lines.map(([i]) => article(i)?.stock ?? ''))) continue; done.push(o.id); for (const [i, q] of o.lines) { const e = article(i); if (!e) continue; add(e.stock, q); if (isItem(e.stock)) patch.gains.push({ item: e.stock, qty: q }); } }
      need(done.length, FULL); player.life = { ...player.life, orders: player.life.orders.filter((o) => !done.includes(o.id)) };
      break;
    }
    case 'gnome': {
      const mine = player.life.gnomes; need(mine[a.id] === undefined, 'Den kennst du doch schon.'); const def = gnomeDef(a.id); need(def.need ? elfReady(a.id, s) : gnomeSpot(a.id, now, s.objects), def.need ? 'So weit bist du noch nicht.' : 'Husch, da ist niemand mehr.');
      const gnomes = { ...mine, [a.id]: -1 }, n = GNOME_IDS.filter((g) => gnomes[g] !== undefined).length, mile = ELF_MILES.find((m) => m.at === n); player.life = { ...player.life, gnomes, vigor: player.life.vigor + (mile?.vigor ?? 0) };
      for (const r of [def.need ? ELF_JOIN : GNOME_FIND, ...(mile ? [mile] : [])]) { player.coins += r.coins; player.gems += r.gems; patch.gains.push(r.gems ? { coins: r.coins, gems: r.gems } : { coins: r.coins }); }
      break;
    }
    case 'gnomeHelp': {
      const mine = player.life.gnomes, def = gnomeDef(a.id); need(mine[a.id] !== undefined, 'Diese Elfe hast du noch nicht gefunden.'); need(def.job, `${def.name} schaut lieber zu.`); need(mine[a.id] !== today, `${def.name} hat heute schon geholfen und ruht sich aus.`);
      player.life = { ...player.life, gnomes: { ...mine, [a.id]: today } };
      if (def.job === 'bring') { player.coins += def.coins ?? 0; if (def.coins) patch.gains.push({ coins: def.coins }); for (const [i, q] of Object.entries(def.items ?? {})) { add(i, q!); patch.gains.push({ item: i, qty: q }); } break; }
      const list: Action[] = def.job === 'water' ? Object.values(s.plots).filter((p) => p.crop && !isRipe(p, now)).map((p) => ({ type: 'water', x: p.x, y: p.y })) : def.job === 'harvest' ? Object.values(s.plots).filter((p) => isRipe(p, now)).slice(0, GNOME_REAP).map((p) => ({ type: 'harvest', x: p.x, y: p.y })) : [...new Set(Object.values(s.animals).map((e) => e.home))].map((home) => ({ type: 'brush', home }));
      const r = chain(s, patch, list, now, newId); need(r.n, r.why === FULL ? FULL : { water: 'Gerade ist kein Feld trocken.', harvest: 'Gerade ist nichts reif.', brush: 'Gerade ist kein Tier zu striegeln.' }[def.job!]);
      return r.patch;
    }
    case 'spirit': {
      const def = spiritDef(a.id); need(spiritSpot(a.id, now, player.life.mine), `${def.name} hat sich in Luft aufgelöst.`);
      const old = player.life.spirits[a.id], b = { ...(old ?? { points: 0, talk: -1, gift: -1, bless: -1, until: 0 }) }, before = spiritStage(old);
      if (a.step === 'talk') { if (b.talk !== today) { b.talk = today; b.points += SPIRIT_TALK; } }
      else if (a.step === 'gift') {
        need(old, 'Lernt euch erst einmal kennen.'); need(a.item, 'Such dir ein Geschenk aus.'); need(b.gift !== today, `${def.name} hat heute schon etwas von dir bekommen.`); need(have(a.item) > 0, 'Davon hast du nichts mehr.');
        add(a.item, -1); b.gift = today; b.points += SPIRIT_GIFT[spiritTaste(a.id, baseOf(a.item))]; countStat(player, 'gift', 1, now);
      } else {
        need(before >= 2, `${def.name} vertraut dir dafür noch nicht genug.`); need(b.bless !== today, `${def.name} hat dir heute schon geholfen.`); b.bless = today; const strong = before > 3 ? 2 : 1;
        if (a.id === 'mirabel') {
          const l = Object.values(s.plots).filter((p) => p.crop && !isRipe(p, now)).slice(0, DUST_FIELDS * strong); need(l.length, 'Auf deinen Feldern wächst gerade nichts.');
          for (const p of l) patch.plots[key(p.x, p.y)] = { ...p, progress: Math.min(growDays(p), progressAt(p, now) + Math.ceil(growDays(p) * DUST_SHARE)), at: now };
        } else if (a.id === 'quilla') {
          const l = Object.values(s.plots).filter((p) => p.crop && !isRipe(p, now)); need(l.length, 'Auf deinen Feldern wächst gerade nichts.');
          for (const p of l) patch.plots[key(p.x, p.y)] = { ...p, progress: progressAt(p, now), at: now, wetUntil: Math.max(p.wetUntil, wetTill(now, 1 + strong)) };
        }
        b.until = now + DAY_MS;
      }
      for (let i = before + 1; i <= spiritStage(b); i++) { const r = SPIRIT_REWARD[i]; player.coins += r.coins ?? 0; player.gems += r.gems ?? 0; patch.gains.push(r); if (i === 3) add(boxKey(def.keepsake), 1); }
      player.life = { ...player.life, spirits: { ...player.life.spirits, [a.id]: b } };
      break;
    }
    case 'letter': {
      const e = lettersFor(s, now).find((x) => x.id === a.id); need(e && !player.life.mail.includes(e.id), 'Diesen Brief hast du schon geöffnet.');
      player.life = { ...player.life, mail: keepMail(player.life.mail, e.id) }; player.coins += e.coins ?? 0; player.gems += e.gems ?? 0;
      if (e.coins || e.gems) patch.gains.push({ coins: e.coins, gems: e.gems });
      for (const [i, q] of Object.entries(e.items ?? {})) { add(i, q); patch.gains.push({ item: i, qty: q }); }
      break;
    }
    case 'stall': case 'wish': {
      need(a.day === today, 'Das war das Angebot von gestern. Schau, was es heute gibt.');
      const buy = a.type === 'stall', ware = (buy ? stallWares(today) : wishesOf(today, reach)).find((e) => e.npc === a.npc); need(ware, 'Dieses Angebot gibt es nicht.');
      const mine = player.life.stall.day === today ? player.life.stall : { day: today, bought: [], filled: [] }; need(!(buy ? mine.bought : mine.filled).includes(a.npc), 'Das ist für heute schon erledigt.');
      if (buy) { need(player.coins >= ware.price, 'Dafür reichen deine Münzen nicht.'); player.coins -= ware.price; add(ware.item, ware.qty); patch.gains.push({ item: ware.item, qty: ware.qty, coins: -ware.price }); }
      else {
        need(owned(ware.item) >= ware.qty, 'Dafür fehlt dir noch etwas.'); pay(ware.item, ware.qty); player.coins += ware.price; patch.gains.push({ coins: ware.price });
        if (met(bond(a.npc))) befriend(a.npc, bond(a.npc), WISH_POINTS); countStat(player, 'help', 1, now);
      }
      player.life = { ...player.life, stall: buy ? { ...mine, bought: [...mine.bought, a.npc] } : { ...mine, filled: [...mine.filled, a.npc] } }; countStat(player, 'trade', 1, now);
      break;
    }
    case 'fertilize': {
      const k = key(a.x, a.y), p = s.plots[k], n = a.item === 'star_compost' ? 2 : 1; need(p, 'Kompost gehört auf ein Feld.'); need(!isRipe(p, now), 'Hier ist schon alles reif.'); need((player.life.fert[k] ?? 0) < n, 'Dieses Feld ist schon gedüngt.');
      pay(a.item, 1); player.life = { ...player.life, fert: { ...player.life.fert, [k]: n } };
      break;
    }
    case 'mix': { const def = MIXES[a.item]; for (const [i, q] of Object.entries(def.needs)) pay(i, q); need(holds(a.item), FULL); add(a.item, def.qty); patch.gains.push({ item: a.item, qty: def.qty }); countStat(player, 'make', 1, now); break; }
    case 'counter': {
      const w = waresAt(a.place, today).find((e) => e.item === a.item), cost = (w?.price ?? 0) * a.qty; need(w, 'Das gibt es hier heute nicht.'); const no = shut(a.place, heartsOf(bond(PLACES[a.place].npc).points), now); need(!no, no ?? '');
      need(player.coins >= cost, 'Dafür reichen deine Münzen nicht.'); need(holds(w!.item), FULL); player.coins -= cost; add(w!.item, a.qty); patch.gains.push({ item: w!.item, qty: a.qty }); break;
    }
    case 'buyCompost': { const cost = COMPOST_PRICE * a.qty; need(player.coins >= cost, 'Dafür reichen deine Münzen nicht.'); player.coins -= cost; add('compost', a.qty); break; }
    case 'cook': {
      const o = piece(a.id), def = dish(a.dish); need(o.kind === 'stove', 'Zum Kochen brauchst du einen Herd.'); need(knowsDish(s, a.dish), 'Dieses Rezept kennst du noch nicht.');
      for (const [i, q] of Object.entries(def.needs)) pay(i, q!); need(holds(a.dish), FULL); add(a.dish, 1); patch.gains.push({ item: a.dish, qty: 1 }); countStat(player, 'cook', 1, now);
      break;
    }
    case 'watch': {
      const o = piece(a.id); need(o.kind === 'tv', 'Hier läuft kein Programm.'); need(player.life.tv.day !== today, 'Für heute hast du alles gesehen.');
      const d = showOn(today) ? showDish(player) : undefined; player.life = { ...player.life, tv: { day: today, dishes: d ? [...player.life.tv.dishes, d] : player.life.tv.dishes } };
      break;
    }
    case 'trophy': {
      const t = trophies(s).find((e) => e.def.id === a.trophy); need(t?.ready, 'Diesen Erfolg hast du noch nicht erreicht.');
      const r = TIER_REWARD[t.got];
      player.life = { ...player.life, trophies: [...player.life.trophies, `${t.def.id}:${t.got + 1}`] };
      player.coins += r.coins; player.gems += r.gems; patch.gains.push(r);
      break;
    }
    case 'title': need(a.title === null || titlesOf(player.life.trophies).includes(a.title), 'Diesen Titel hast du noch nicht verdient.'); player.life = { ...player.life, title: a.title }; break;
    case 'avatar': player.avatar = a.avatar; break;
  }
  const load = stored({ ...s.inventory, ...patch.inventory });
  // Geschenke und Belohnungen dürfen überstehen, eingekauft wird nur, was hineinpasst
  need(load <= stored(s.inventory) || load <= BAG_ROOM[player.store] || GIFTED.has(a.type), FULL);
  return patch;
}

/** Spende für das Dorfziel. Liefert die Änderungen und die Punkte für den gemeinsamen Topf. */
export function festGive(s: FarmState, item: ItemId, qty: number, now: number): { patch: Patch; points: number; key: string; first: boolean } {
  const fest = festAt(now); need(fest, 'Gerade läuft kein Fest.');
  const each = fest.def.wants[item]; need(each, 'Das wird für dieses Fest nicht gebraucht.');
  need(Number.isInteger(qty) && qty > 0 && (s.inventory[item] ?? 0) >= qty, 'So viel hast du nicht.');
  const points = each * qty, player = { ...s.player }, f = festPart(player, fest.key), marks = giftMarks(f.given + points) - giftMarks(f.given);
  player.life = { ...player.life, marks: player.life.marks + marks, fest: { ...f, given: f.given + points } };
  return { patch: { player, inventory: { [item]: s.inventory[item] - qty }, gains: marks ? [{ marks }] : [] }, points, key: fest.key, first: !f.given };
}
/** Belohnung für eine erreichte Stufe des Dorfziels. `total` kommt aus der Datenbank. */
export function festClaim(s: FarmState, step: number, total: number, now: number): Patch {
  const fest = festAt(now), g = FEST_GOALS[step]; need(fest && g, 'Gerade läuft kein Fest.');
  const player = { ...s.player }, f = festPart(player, fest.key), id = `goal:${step}`;
  need(f.given > 0, 'Spende zuerst etwas für das Dorfziel.'); need(total >= g.points, 'So weit ist das Dorf noch nicht.'); need(!f.claimed.includes(id), 'Das hast du schon abgeholt.');
  player.coins += g.coins; player.gems += g.gems; player.life = { ...player.life, marks: player.life.marks + g.marks, fest: { ...f, claimed: [...f.claimed, id] } };
  return { player, gains: [{ coins: g.coins, gems: g.gems || undefined, marks: g.marks }] };
}
