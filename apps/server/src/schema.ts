import { sql } from 'drizzle-orm';
import { bigint, boolean, check, doublePrecision, index, integer, jsonb, pgTable, primaryKey, text, uuid } from 'drizzle-orm/pg-core';
import type { Paintwork, AnimalKind, Goods, ItemId, OfferKind, RecipeId, Avatar, CropId, Entry, GroupIcon, Role, MemoryKind, NpcId, ObjectKind, Player, Visits } from '@fl/shared';

const ms = (n: string) => bigint(n, { mode: 'number' }).notNull();
const owner = () => uuid('player_id').notNull().references(() => players.id, { onDelete: 'cascade' });

export const players = pgTable('players', {
  id: uuid('id').primaryKey(),
  /** Kurzer Code, mit dem Freunde einen finden */
  code: text('code').notNull().unique(),
  email: text('email').unique(), passwordHash: text('password_hash'), recoveryHash: text('recovery_hash'),
  visits: text('visits').$type<Visits>().notNull().default('friends'), sharePos: boolean('share_pos').notNull().default(false),
  seenAt: bigint('seen_at', { mode: 'number' }).notNull().default(0),
  name: text('name').notNull(),
  avatar: jsonb('avatar').$type<Avatar>().notNull(),
  coins: integer('coins').notNull(), gems: integer('gems').notNull(), /** Altbestand aus der Zeit mit Erfahrungspunkten, wird nicht mehr gelesen */ xp: integer('xp').notNull(),
  stats: jsonb('stats').$type<Player['stats']>().notNull(),
  claimed: jsonb('claimed').$type<string[]>().notNull(),
  daily: jsonb('daily').$type<Player['daily']>().notNull(),
  playSeconds: integer('play_seconds').notNull().default(0), store: integer('store').notNull().default(0),
  /** Langzeitstand: Sammelstellen, Wochenaufgaben, Erfolge, Feste */ life: jsonb('life').$type<Partial<Player['life']>>().notNull().default({}),
  createdAt: ms('created_at'), /** Spielzeit der eigenen Farm. Leer bei Farmen aus der Zeit der gemeinsamen Uhr */ clock: bigint('clock', { mode: 'number' }),
}, (t) => [check('players_not_negative', sql`${t.coins} >= 0 and ${t.gems} >= 0 and ${t.xp} >= 0`)]);

/** Gemeinsames Dorfziel je Fest */
export const fests = pgTable('fests', { key: text('key').primaryKey(), points: integer('points').notNull().default(0), people: integer('people').notNull().default(0) });

export const plots = pgTable('plots', {
  playerId: owner(), x: integer('x').notNull(), y: integer('y').notNull(),
  crop: text('crop').$type<CropId>(), progress: doublePrecision('progress').notNull(), at: ms('at'), wetUntil: ms('wet_until'), /** Ein Sprenger gießt hier */ spray: boolean('spray').notNull().default(false),
}, (t) => [primaryKey({ columns: [t.playerId, t.x, t.y] })]);

export const objects = pgTable('objects', {
  id: uuid('id').primaryKey(), playerId: owner(), kind: text('kind').$type<ObjectKind>().notNull(),
  x: integer('x').notNull(), y: integer('y').notNull(), rot: integer('rot').notNull(), /** Anstrich, leer für die Farben ab Werk */ look: jsonb('look').$type<Paintwork>(),
}, (t) => [index('objects_player').on(t.playerId)]);

export const inventory = pgTable('inventory', {
  playerId: owner(), item: text('item').notNull(), qty: integer('qty').notNull(),
}, (t) => [primaryKey({ columns: [t.playerId, t.item] }), check('inventory_not_negative', sql`${t.qty} >= 0`)]);

const building = (n: string) => uuid(n).notNull().references(() => objects.id, { onDelete: 'cascade' });
/** Tiere. Hunger, Pflege und Ertrag gelten zum Zeitpunkt `at` und werden daraus weitergerechnet. */
export const animals = pgTable('animals', {
  id: uuid('id').primaryKey(), playerId: owner(), home: building('home'), kind: text('kind').$type<AnimalKind>().notNull(), name: text('name').notNull(),
  food: doublePrecision('food').notNull(), care: doublePrecision('care').notNull(), progress: doublePrecision('progress').notNull(), at: ms('at'), /** Emmas Untersuchung wirkt bis */ well: bigint('well', { mode: 'number' }).notNull().default(0),
}, (t) => [index('animals_player').on(t.playerId)]);
/** Möbel im Haus. Eingelagertes steht als `home_…` im Inventar. */
export const furniture = pgTable('furniture', { id: uuid('id').primaryKey(), playerId: owner(), kind: text('kind').$type<ObjectKind>().notNull(), x: integer('x').notNull(), y: integer('y').notNull(), rot: integer('rot').notNull(), /** eingeschaltet */ on: boolean('is_on') }, (t) => [index('furniture_player').on(t.playerId)]);
/** Aufträge in Mühle, Backofen und Co. */
export const jobs = pgTable('jobs', { id: uuid('id').primaryKey(), playerId: owner(), at: building('building'), recipe: text('recipe').$type<RecipeId>().notNull(), start: ms('start_at'), end: ms('end_at') }, (t) => [index('jobs_player').on(t.playerId)]);

/** Beziehung je Person im Dorf. */
export const bonds = pgTable('bonds', {
  playerId: owner(), npc: text('npc').$type<NpcId>().notNull(), points: integer('points').notNull(), talkDay: integer('talk_day').notNull(), giftDay: integer('gift_day').notNull(),
  favor: text('favor'), done: jsonb('done').$type<string[]>().notNull(),
}, (t) => [primaryKey({ columns: [t.playerId, t.npc] }), check('bonds_not_negative', sql`${t.points} >= 0`)]);
/** Erinnerungen der Bewohner: was, wie oft und wann zuletzt. */
export const memories = pgTable('memories', {
  playerId: owner(), npc: text('npc').$type<NpcId>().notNull(), kind: text('kind').$type<MemoryKind>().notNull(), ref: text('ref').notNull(),
  value: text('value').notNull(), count: integer('count').notNull(), at: ms('at'),
}, (t) => [primaryKey({ columns: [t.playerId, t.npc, t.kind, t.ref] })]);

export const photos = pgTable('photos', {
  id: uuid('id').primaryKey(), playerId: owner(), at: ms('at'), data: text('data').notNull(), shared: boolean('shared').notNull().default(false),
}, (t) => [index('photos_player').on(t.playerId)]);

const ref = (n: string) => uuid(n).notNull().references(() => players.id, { onDelete: 'cascade' });
/** Angemeldete Geräte. Gespeichert ist nur der SHA-256 des Schlüssels. */
export const sessions = pgTable('sessions', { tokenHash: text('token_hash').primaryKey(), playerId: owner(), createdAt: ms('created_at'), seenAt: ms('seen_at') }, (t) => [index('sessions_player').on(t.playerId)]);
/** Freundschaft: je Paar zwei Zeilen, damit jede Liste ein einfacher Zugriff ist. */
export const friends = pgTable('friends', { playerId: owner(), otherId: ref('other_id'), at: ms('at') }, (t) => [primaryKey({ columns: [t.playerId, t.otherId] })]);
export const requests = pgTable('friend_requests', { fromId: ref('from_id'), toId: ref('to_id'), at: ms('at') }, (t) => [primaryKey({ columns: [t.fromId, t.toId] }), index('requests_to').on(t.toId)]);
export const blocks = pgTable('blocks', { playerId: owner(), otherId: ref('other_id'), at: ms('at') }, (t) => [primaryKey({ columns: [t.playerId, t.otherId] }), index('blocks_other').on(t.otherId)]);
export const messages = pgTable('messages', { id: uuid('id').primaryKey(), fromId: ref('from_id'), toId: ref('to_id'), text: text('text').notNull(), at: ms('at'), read: boolean('read').notNull() }, (t) => [index('messages_from').on(t.fromId, t.toId, t.at), index('messages_to').on(t.toId, t.fromId, t.at)]);
/** Meldungen mit den letzten öffentlichen Zeilen der gemeldeten Person. */
export const reports = pgTable('reports', { id: uuid('id').primaryKey(), fromId: ref('from_id'), targetId: ref('target_id'), reason: text('reason').notNull(), context: jsonb('context').$type<string[]>().notNull(), at: ms('at') });

/** Gruppen. `key` ist der kleingeschriebene Name und sorgt für eindeutige Namen. */
export const groups = pgTable('groups', { id: uuid('id').primaryKey(), key: text('key').notNull().unique(), name: text('name').notNull(), text: text('text').notNull(), icon: text('icon').$type<GroupIcon>().notNull(), color: integer('color').notNull(), entry: text('entry').$type<Entry>().notNull(), createdAt: ms('created_at') });
const inGroup = () => uuid('group_id').notNull().references(() => groups.id, { onDelete: 'cascade' });
/** Der Primärschlüssel erlaubt jeder Person genau eine Gruppe. */
export const groupMembers = pgTable('group_members', { playerId: uuid('player_id').primaryKey().references(() => players.id, { onDelete: 'cascade' }), groupId: inGroup(), role: text('role').$type<Role>().notNull(), at: ms('at') }, (t) => [index('group_members_group').on(t.groupId)]);
/** Anfragen von Spielern und Einladungen der Gruppe. */
export const groupAsks = pgTable('group_asks', { groupId: inGroup(), playerId: owner(), kind: text('kind').$type<'ask' | 'invite'>().notNull(), at: ms('at') }, (t) => [primaryKey({ columns: [t.groupId, t.playerId] }), index('group_asks_player').on(t.playerId)]);
export const groupLines = pgTable('group_lines', { id: bigint('id', { mode: 'number' }).primaryKey(), groupId: inGroup(), fromId: ref('from_id'), text: text('text').notNull(), at: ms('at') }, (t) => [index('group_lines_group').on(t.groupId, t.id)]);

/** Marktangebote, Tausch und Geschenke. `give` und `giveCoins` sind beim Einstellen schon abgebucht. */
export const offers = pgTable('offers', {
  id: uuid('id').primaryKey(), kind: text('kind').$type<OfferKind>().notNull(), fromId: ref('from_id'), toId: uuid('to_id').references(() => players.id, { onDelete: 'cascade' }), item: text('item').$type<ItemId>(),
  give: jsonb('give').$type<Goods>().notNull(), giveCoins: integer('give_coins').notNull(), want: jsonb('want').$type<Goods>().notNull(), wantCoins: integer('want_coins').notNull(), note: text('note').notNull(),
  at: ms('at'), until: ms('until'), state: text('state').$type<'open' | 'done'>().notNull(), doneAt: bigint('done_at', { mode: 'number' }), byId: uuid('by_id').references(() => players.id, { onDelete: 'set null' }), /** Käufer aus dem Dorf */ byNpc: text('by_npc').$type<NpcId>(),
}, (t) => [index('offers_market').on(t.kind, t.state, t.until), index('offers_from').on(t.fromId, t.state), index('offers_to').on(t.toId, t.state), check('offers_not_negative', sql`${t.giveCoins} >= 0 and ${t.wantCoins} >= 0`)]);

/** Werte der ganzen Welt. `slept`: um so viele Millisekunden geht die Weltzeit vor, weil Nächte verschlafen wurden. */
export const worldState = pgTable('world_state', { key: text('key').primaryKey(), value: bigint('value', { mode: 'number' }).notNull() });
