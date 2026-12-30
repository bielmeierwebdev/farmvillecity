import type { Season, Weather } from '@fc/content';
import { sql } from 'drizzle-orm';
import { bigint, boolean, index, integer, jsonb, pgTable, primaryKey, text, uniqueIndex, uuid } from 'drizzle-orm/pg-core';

const time = (name: string) => bigint(name, { mode: 'number' }).notNull();

/** Passwort und Wiederherstellungscode liegen nur als Hash vor. */
export const accounts = pgTable('accounts', {
  id: uuid('id').primaryKey(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  recoveryHash: text('recovery_hash').notNull(),
  createdAt: time('created_at'),
});
const accountId = () => uuid('account_id').notNull().references(() => accounts.id, { onDelete: 'cascade' });
const ownerKey = () => uuid('account_id').primaryKey().references(() => accounts.id, { onDelete: 'cascade' });

export const sessions = pgTable('sessions', { tokenHash: text('token_hash').primaryKey(), accountId: accountId(), createdAt: time('created_at'), seenAt: time('seen_at') }, (t) => [index('sessions_account').on(t.accountId)]);

/** Kopf des Spielstands. Die Inhalte liegen je Spielsystem in einer eigenen Tabelle. */
export const saves = pgTable('saves', {
  accountId: ownerKey(),
  version: integer('version').notNull(),
  revision: integer('revision').notNull(),
  /** Geheime Grundlage aller Zufallsereignisse dieser Farm. Verlässt den Server nie. */
  seed: text('seed').notNull().default(sql`gen_random_uuid()::text`),
  lastCommandId: uuid('last_command_id'),
  lastEvents: jsonb('last_events'),
  createdAt: time('created_at'),
  updatedAt: time('updated_at'),
});
export const saveProfile = pgTable('save_profile', { accountId: ownerKey(), playerName: text('player_name').notNull(), farmName: text('farm_name').notNull(), birthSeason: text('birth_season').$type<Season>().notNull(), birthDay: integer('birth_day').notNull(), look: jsonb('look') });
export const saveClock = pgTable('save_clock', { accountId: ownerKey(), dayIndex: integer('day_index').notNull(), weather: text('weather').$type<Weather>().notNull(), tomorrow: text('tomorrow').$type<Weather>().notNull(), minute: integer('minute').notNull().default(0), rolls: integer('rolls').notNull().default(0) });
export const saveWallet = pgTable('save_wallet', { accountId: ownerKey(), coins: integer('coins').notNull(), tokens: integer('tokens').notNull().default(0) });

/** Abschnitte, die immer als Ganzes gelesen und geschrieben werden: je Spielsystem eine Tabelle, geprüft durch SaveSchema */
const section = (name: string) => pgTable(name, { accountId: ownerKey(), data: jsonb('data').notNull() });
export const savePlayer = section('save_player'), saveBag = section('save_bag'), saveFarm = section('save_farm'), saveAnimals = section('save_animals'), saveSocial = section('save_social'), saveWorld = section('save_world'), saveMine = section('save_mine'), saveStats = section('save_stats'), saveMail = section('save_mail'), saveFeast = section('save_feast');

/** Vollständiger Stand zu Beginn eines Spieltags */
export const saveBackups = pgTable('save_backups', { accountId: accountId(), dayIndex: integer('day_index').notNull(), state: jsonb('state').notNull(), madeAt: time('made_at') }, (t) => [primaryKey({ columns: [t.accountId, t.dayIndex] })]);

/** Freundescode zum Weitergeben. Die E-Mail-Adresse erfährt niemand. */
export const friendCodes = pgTable('friend_codes', { accountId: ownerKey(), code: text('code').notNull().unique() });
/** `from` hat gefragt, `to` nimmt an. Je Paar gibt es eine Zeile. */
export const friendships = pgTable('friendships', { from: uuid('from_id').notNull().references(() => accounts.id, { onDelete: 'cascade' }), to: uuid('to_id').notNull().references(() => accounts.id, { onDelete: 'cascade' }), accepted: boolean('accepted').notNull(), createdAt: time('created_at') }, (t) => [primaryKey({ columns: [t.from, t.to] }), index('friendships_to').on(t.to)]);
/** Ein Paket je Freund und echtem Kalendertag. claimedAt verhindert, dass es zweimal geöffnet wird. */
export const gifts = pgTable('gifts', { id: uuid('id').primaryKey(), from: uuid('from_id').notNull().references(() => accounts.id, { onDelete: 'cascade' }), to: uuid('to_id').notNull().references(() => accounts.id, { onDelete: 'cascade' }), day: integer('day').notNull(), item: text('item').notNull(), n: integer('n').notNull(), claimedAt: bigint('claimed_at', { mode: 'number' }) }, (t) => [uniqueIndex('gifts_once').on(t.from, t.to, t.day), index('gifts_to').on(t.to)]);
