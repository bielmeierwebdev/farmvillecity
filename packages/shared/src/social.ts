import { z } from 'zod';
import { AvatarSchema, FACES, type Avatar, type Face } from './avatar';
import { MAP_SIZE } from './config';
import { INNER_AREAS, PUBLIC_AREAS, type Area, type SharedArea } from './map';
import type { Rating } from './estate';
import type { GroupTag } from './groups';
import type { FarmObject } from './objects';
import type { AnimName } from './pixel';
import { ANIMS } from './pixel';
import type { Plot } from './state';
import type { Animal } from './animals';
import type { Job } from './works';
import type { Home } from './rooms';

export const MAX_FRIENDS = 200, MAX_TEXT = 200, VILLAGE_CAP = 24;
/** Zeichen des Spielercodes, ohne leicht verwechselbare wie 0/O und 1/I. */
export const CODE_CHARS = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

const uuid = z.uuid('Diese Person gibt es nicht.');
export const EmailSchema = z.string().trim().toLowerCase().max(200).pipe(z.email('Das ist keine gültige E-Mail-Adresse.'));
const EASY = ['passwort', 'password', '12345678', '123456789', '1234567890', 'qwertzui', 'qwertyui', 'iloveyou', 'hallo123', 'farmville', 'sonnental', '11111111', '00000000'];
export const PasswordSchema = z.string().min(8, 'Das Passwort braucht mindestens 8 Zeichen.').max(200, 'Dieses Passwort ist zu lang.').refine((p) => !EASY.includes(p.toLowerCase()) && new Set(p).size > 3, 'Dieses Passwort ist zu leicht zu erraten.');
export const RegisterSchema = z.object({ email: EmailSchema, password: PasswordSchema });
export const LoginSchema = z.object({ email: EmailSchema, password: z.string().min(1, 'Gib dein Passwort ein.').max(200) });
export const ChangePasswordSchema = z.object({ old: z.string().min(1).max(200), password: PasswordSchema });
export const RecoverSchema = z.object({ email: EmailSchema, code: z.string().max(40), password: PasswordSchema });

/** Steuerzeichen und unsichtbare Zeichen raus, Leerraum zusammenfassen. */
export const tidy = (s: string) => s.replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}\p{Co}]/gu, ' ').replace(/\p{M}{3,}/gu, '').replace(/\s+/g, ' ').trim();
export const TextSchema = z.string().max(MAX_TEXT * 4).transform(tidy).pipe(z.string().min(1, 'Schreib erst etwas.').max(MAX_TEXT, `Höchstens ${MAX_TEXT} Zeichen.`));
/** Grobe Schimpfwörter in öffentlichen Kanälen werden verdeckt. */
const RUDE = /(?<!\p{L})(arschl(?:o|ö)ch\p{L}*|wichser\p{L}*|hurensohn\p{L}*|fotze\p{L}*|schlampe\p{L}*|nutte\p{L}*|missgeburt\p{L}*|spast\p{L}*|fuck\p{L}*|bitch\p{L}*|cunt\p{L}*|asshole\p{L}*)(?!\p{L})/giu;
export const mild = (s: string) => s.replace(RUDE, (w) => '*'.repeat(w.length));

export const VISITS = ['all', 'friends', 'none'] as const;
export type Visits = (typeof VISITS)[number];
export const PrivacySchema = z.object({ visits: z.enum(VISITS), sharePos: z.boolean() });
export const SaySchema = z.object({ channel: z.enum(['here', 'all', 'group']), text: TextSchema });
export const MessageSchema = z.object({ to: uuid, text: TextSchema });
export const SocialSchema = z.object({ type: z.enum(['request', 'accept', 'decline', 'cancel', 'unfriend', 'block', 'unblock']), id: uuid });
export type SocialAction = z.infer<typeof SocialSchema>;
export const REASONS = [['insult', 'Beleidigung'], ['spam', 'Werbung oder Spam'], ['unsafe', 'Belästigung oder Gefahr'], ['name', 'Unpassender Name']] as const;
export const ReportSchema = z.object({ id: uuid, reason: z.enum(REASONS.map((r) => r[0]) as [string, ...string[]]) });
export const SearchSchema = z.string().max(40).transform(tidy).pipe(z.string().min(2, 'Gib mindestens 2 Zeichen ein.').max(16));
export const IdSchema = uuid;
export const GotoSchema = z.discriminatedUnion('to', [z.object({ to: z.literal('home'), back: z.boolean().optional(), door: z.boolean().optional() }), z.object({ /** Ohne `id` das eigene Haus */ to: z.literal('house'), id: uuid.optional(), back: z.boolean().optional() }), z.object({ to: z.enum([...PUBLIC_AREAS, ...INNER_AREAS, 'sea', 'mine']), back: z.boolean().optional() }), z.object({ to: z.literal('visit'), id: uuid, back: z.boolean().optional(), door: z.boolean().optional() })]);
export type Goto = z.infer<typeof GotoSchema>;
const coord = z.number().min(0).max(MAP_SIZE);
export const MoveSchema = z.object({ x: coord, y: coord, dir: z.number().int().min(0).max(7), anim: z.enum(Object.keys(ANIMS) as [AnimName, ...AnimName[]]) });
export type Move = z.infer<typeof MoveSchema>;
export const SpotSchema = z.object({ x: z.number().int().min(0).max(MAP_SIZE - 1), y: z.number().int().min(0).max(MAP_SIZE - 1) });
export const MoodSchema = z.object({ face: z.enum(FACES.map((f) => f[0]) as [Face, ...Face[]]), ms: z.number().int().min(0).max(30_000) });
export { AvatarSchema };

/** Eine andere Person im selben Gebiet. */
export interface Peer extends Move { id: string; name: string; avatar: Avatar }
export interface Visit { id: string; name: string; objects: Record<string, FarmObject>; plots: Record<string, Plot>; animals: Record<string, Animal>; jobs: Record<string, Job>; /** gesetzt, wenn man drinnen im Haus ist */ house?: HouseView; /** So viel geht die eigene Uhr der besuchten Farm vor */ skew?: number }
export interface HouseView { furniture: Record<string, FarmObject>; home: Home }
export interface Entered { area: Area; x: number; y: number; visit: Visit | null; peers: Peer[]; lines: ChatLine[] }
export interface ChatLine { id: number; channel: 'here' | 'all' | 'group'; from: { id: string; name: string }; text: string; at: number }
export interface Message { id: string; from: string; to: string; text: string; at: number }
export type Whereabouts = 'home' | 'visit' | 'mine' | SharedArea;
export interface Person { id: string; name: string; avatar: Avatar }
export interface Friend extends Person { online: boolean; /** nur mit Freigabe */ place: Whereabouts | null; seenAt: number; unread: number; lastAt: number; visits: boolean }
export interface Me { id: string; code: string; email: string | null; visits: Visits; sharePos: boolean }
export interface Social { me: Me; friends: Friend[]; incoming: Person[]; outgoing: Person[]; blocked: Person[] }
export type Relation = 'self' | 'friend' | 'incoming' | 'outgoing' | 'blocked' | 'none';
export interface Profile extends Person { relation: Relation; online: boolean; since: number; stats: { harvest: number; meet: number; favor: number; help: number }; canVisit: boolean; title: string | null; /** abgeholte Erfolgsstufen */ trophies: string[]; rating: Rating; group: GroupTag | null; /** darf ich diese Person in meine Gruppe einladen? */ canInvite: boolean; /** freigegebene Fotos, nur für Freunde */ photos: { id: string; at: number; data: string }[] }
