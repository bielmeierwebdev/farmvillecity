import { z } from 'zod';
import type { Action } from './actions';
import { AvatarSchema } from './avatar';
import { MAX_PHOTO_CHARS } from './config';
import type { FarmState, Patch, PhotoMeta } from './state';
import type { FarmObject } from './objects';
import type { Avatar, Face } from './avatar';
import type { AnimName } from './pixel';
import type { ChatLine, Entered, Goto, Me, Message, Move, Peer, Person, Profile, Social, SocialAction, Visits, Whereabouts } from './social';
import type { Plot } from './state';
import type { Animal } from './animals';
import { ITEM_IDS, type ItemId } from './goods';
import type { DealsView, GiftInput, Offer, OfferKind, SellInput, TradeInput } from './trade';
import type { GroupAction, GroupCard, GroupHome, GroupInput } from './groups';
import type { Job } from './works';
import type { Area } from './map';
import type { BoatView } from './boat';
import type { DayReport } from './day';
import type { Played } from './plays';
import type { HouseView } from './social';

export const NameSchema = z.string().trim().min(2, 'Der Name braucht mindestens 2 Zeichen.').max(16, 'Der Name darf höchstens 16 Zeichen haben.')
  .regex(/^[\p{L}\p{N} _-]+$/u, 'Erlaubt sind Buchstaben, Zahlen, Leerzeichen, - und _.');
export const TokenSchema = z.string().regex(/^[a-f0-9]{64}$/);
export const CreateSchema = z.object({ name: NameSchema, avatar: AvatarSchema });
export const PhotoSchema = z.string().max(MAX_PHOTO_CHARS).regex(/^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/);

export const GiveSchema = z.object({ item: z.enum(ITEM_IDS), qty: z.number().int().min(1).max(999) });
export const StepSchema = z.number().int().min(0).max(9);

/** Spielzeit der eigenen Farm */ export interface GameClock { now: number; paused: boolean }
export type Reply<T> = { ok: true; data: T; time?: GameClock } | { ok: false; error: string; time?: GameClock };
export type Ack<T> = (r: Reply<T>) => void;
export interface ClientEvents {
  'session:resume': (token: string, ack: Ack<FarmState | null>) => void;
  'session:create': (input: z.input<typeof CreateSchema>, ack: Ack<{ token: string; state: FarmState }>) => void;
  action: (a: Action, ack: Ack<Patch>) => void;
  'photo:list': (ack: Ack<PhotoMeta[]>) => void;
  'photo:save': (data: string, ack: Ack<{ photo: PhotoMeta; patch: Patch }>) => void;
  'photo:delete': (id: string, ack: Ack<null>) => void;
  'photo:share': (input: { id: string; shared: boolean }, ack: Ack<null>) => void;
  'account:register': (input: { email: string; password: string }, ack: Ack<{ code: string; me: Me }>) => void;
  'account:login': (input: { email: string; password: string }, ack: Ack<{ token: string; state: FarmState }>) => void;
  'account:recover': (input: { email: string; code: string; password: string }, ack: Ack<{ token: string; state: FarmState; code: string }>) => void;
  'account:password': (input: { old: string; password: string }, ack: Ack<null>) => void;
  'account:logout': (ack: Ack<null>) => void;
  /** Löscht den ganzen Spielstand und beginnt von vorn. Name, Aussehen, Konto, Freunde und Fotos bleiben. */ 'farm:restart': (sure: true, ack: Ack<null>) => void;
  'privacy:set': (input: { visits: Visits; sharePos: boolean }, ack: Ack<Me>) => void;
  'world:enter': (to: Goto, ack: Ack<Entered>) => void;
  'world:move': (m: Move) => void;
  'world:mood': (m: { face: Face; ms: number }) => void;
  /** Im Bett bis zum Morgen schlafen */ 'world:sleep': (ack: Ack<null>) => void;
  /** Zeit anhalten, solange ein Fenster offen ist */ 'world:pause': (on: boolean) => void;
  /** Feld auf der besuchten Farm gießen */ 'farm:help': (at: { x: number; y: number }, ack: Ack<Patch>) => void;
  'chat:say': (input: { channel: 'here' | 'all' | 'group'; text: string }, ack: Ack<null>) => void;
  'msg:send': (input: { to: string; text: string }, ack: Ack<Message>) => void;
  'msg:thread': (id: string, ack: Ack<Message[]>) => void;
  'msg:read': (id: string, ack: Ack<null>) => void;
  'social:get': (ack: Ack<Social>) => void;
  'social:act': (a: SocialAction, ack: Ack<null>) => void;
  'social:search': (q: string, ack: Ack<Person[]>) => void;
  /** Freunde, die ihre Position teilen */ 'social:where': (ack: Ack<FriendSpot[]>) => void;
  'market:list': (input: { item: ItemId | null }, ack: Ack<Offer[]>) => void;
  'market:sell': (input: SellInput, ack: Ack<Patch>) => void;
  'deal:list': (ack: Ack<DealsView>) => void;
  'deal:trade': (input: TradeInput, ack: Ack<Patch>) => void;
  'deal:gift': (input: GiftInput, ack: Ack<Patch>) => void;
  /** Kaufen, tauschen oder auspacken */ 'deal:accept': (id: string, ack: Ack<Patch>) => void;
  'deal:decline': (id: string, ack: Ack<null>) => void;
  'deal:cancel': (id: string, ack: Ack<Patch>) => void;
  'group:get': (ack: Ack<GroupHome>) => void;
  /** Leere Suche zeigt Vorschläge */ 'group:find': (q: string, ack: Ack<GroupCard[]>) => void;
  'group:found': (input: GroupInput, ack: Ack<Patch>) => void;
  'group:act': (a: GroupAction, ack: Ack<null>) => void;
  'group:lines': (ack: Ack<ChatLine[]>) => void;
  'group:claim': (ack: Ack<Patch>) => void;
  'group:report': (id: string, ack: Ack<null>) => void;
  /** Stand des gemeinsamen Dorfziels */ 'fest:get': (ack: Ack<FestState | null>) => void;
  'fest:give': (input: { item: ItemId; qty: number }, ack: Ack<{ patch: Patch; fest: FestState }>) => void;
  'fest:claim': (step: number, ack: Ack<Patch>) => void;
  /** Boote von Freunden, die gerade draußen sind */ 'boat:list': (ack: Ack<BoatView[]>) => void;
  /** Bei einem Freund zusteigen */ 'boat:board': (host: string, ack: Ack<Patch>) => void;
  'player:profile': (id: string, ack: Ack<Profile>) => void;
  'player:report': (input: { id: string; reason: string }, ack: Ack<null>) => void;
}
export interface FestState { key: string; points: number; /** So viele haben schon gespendet */ people: number; /** davon Punkte aus dem Dorf */ village?: number }
export interface FriendSpot { id: string; name: string; area: Area; /** wessen Farm, null in gemeinsamen Gebieten */ farm: string | null; x: number; y: number }
export interface ServerEvents {
  'world:clock': (c: GameClock) => void;
  /** Ein neuer Tag beginnt, mit der Abrechnung der Nacht */ 'day:new': (d: { patch: Patch; report: DayReport }) => void;
  'session:replaced': () => void;
  'world:join': (p: Peer) => void;
  'world:leave': (id: string) => void;
  'world:moves': (list: [id: string, x: number, y: number, dir: number, anim: AnimName][]) => void;
  'world:mood': (m: { id: string; face: Face; ms: number }) => void;
  'world:look': (m: { id: string; avatar: Avatar }) => void;
  /** Der Server hat einen Schritt abgelehnt: zurück an diese Stelle */ 'world:fix': (p: { x: number; y: number }) => void;
  'world:farm': (p: { objects: Record<string, FarmObject | null>; plots: Record<string, Plot | null>; animals: Record<string, Animal | null>; jobs: Record<string, Job | null> }) => void;
  /** Im besuchten Haus wurde umgeräumt */ 'world:house': (h: HouseView) => void;
  /** Jemand im selben Gebiet probiert etwas aus */ 'world:play': (p: Played & { by: string }) => void;
  /** Jemand hat auf der eigenen Farm geholfen */ 'farm:patch': (p: { patch: Patch; by: string }) => void;
  /** Neues beim Handeln, mit den Änderungen am eigenen Spielstand */ 'deal:news': (n: { patch?: Patch; text: string; kind: OfferKind; deals: DealsView }) => void;
  /** Besuch beendet, nach Hause schicken */ 'world:home': (why: string) => void;
  /** Die Fahrt ist vorbei, zurück an den Steg */ 'boat:ashore': (why: string) => void;
  /** Jemand ist zugestiegen */ 'boat:news': (n: { patch: Patch; text: string }) => void;
  'fest:news': (f: FestState & { by: string }) => void;
  'chat:line': (l: ChatLine) => void;
  /** Neuer Stand der Gruppe, mit einer Meldung, wenn etwas passiert ist */ group: (g: GroupHome, news?: string) => void;
  /** Es hat etwas angebissen. `ms` ist die Zeit zum Ziehen. */ 'world:bite': (b: { ms: number }) => void;
  'msg:new': (m: Message & { name: string }) => void;
  social: (s: Social) => void;
  'friend:state': (f: { id: string; online: boolean; place: Whereabouts | null; seenAt: number }) => void;
}
