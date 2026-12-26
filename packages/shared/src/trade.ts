import { z } from 'zod';
import { itemDef, ITEM_IDS, type ItemId } from './goods';
import { IdSchema, tidy, type Person } from './social';

/** Ein Angebot. Gebotenes liegt ab dem Einstellen beim Server, deshalb kann es niemand doppelt ausgeben. */
export type OfferKind = 'market' | 'trade' | 'gift';
export type Goods = Partial<Record<ItemId, number>>;
export interface Offer {
  id: string; kind: OfferKind; from: Person; to: Person | null;
  give: Goods; giveCoins: number; want: Goods; wantCoins: number;
  note: string; at: number; until: number; state: 'open' | 'done'; doneAt: number | null; /** Wer am Markt gekauft hat */ by: string | null;
}
export interface DealsView { mine: Offer[]; incoming: Offer[] }
export const OFFER_MS = 48 * 3_600_000, MARKET_MAX = 6, OFFERS_MAX = 12, GIFTS_PER_DAY = 5, MAX_STACK = 50, MAX_COINS = 100_000;
/** Marktgebühr: hält Münzen knapp und bezahlt den Stand. */
export const FEE = 0.05;
export const feeOf = (price: number) => Math.max(1, Math.round(price * FEE));
export const priceRange = (item: ItemId, qty: number): [number, number] => [Math.max(2, Math.ceil(itemDef(item).sellPrice * qty * 0.5)), Math.max(5, itemDef(item).sellPrice * qty * 5)];
export const goodsList = (g: Goods) => Object.entries(g) as [ItemId, number][];

const qty = z.number().int().min(1).max(MAX_STACK), item = z.enum(ITEM_IDS), coins = z.number().int().min(0).max(MAX_COINS);
const goods = z.partialRecord(item, qty).refine((g) => Object.keys(g).length <= 4, 'Höchstens vier verschiedene Waren.');
export const SellSchema = z.object({ item, qty, price: z.number().int().min(1).max(MAX_COINS) });
export const TradeSchema = z.object({ to: IdSchema, give: goods, giveCoins: coins, want: goods, wantCoins: coins })
  .refine((t) => Object.keys(t.give).length || t.giveCoins, 'Biete zuerst etwas an.')
  .refine((t) => Object.keys(t.want).length || t.wantCoins, 'Sag, was du dafür möchtest. Ohne Gegenleistung ist es ein Geschenk.')
  .refine((t) => Object.keys(t.give).length || Object.keys(t.want).length, 'Münzen gegen Münzen ist kein Handel.');
export const GiftSchema = z.object({ to: IdSchema, give: goods.refine((g) => Object.keys(g).length > 0, 'Leg zuerst etwas in das Geschenk.'), note: z.string().max(400).transform(tidy).pipe(z.string().max(80, 'Höchstens 80 Zeichen.')) });
export const BrowseSchema = z.object({ item: item.nullable() });
export type SellInput = z.infer<typeof SellSchema>;
export type TradeInput = z.infer<typeof TradeSchema>;
export type GiftInput = z.infer<typeof GiftSchema>;
