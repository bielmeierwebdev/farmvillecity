import { randomUUID } from 'node:crypto';
import { and, count, desc, eq, gt, gte, inArray, ne, or } from 'drizzle-orm';
import {
  countStat, feeOf, NPCS, shopperFor, GIFTS_PER_DAY, goodsList, itemName, levelOf, MARKET_MAX, OFFER_MS, OFFERS_MAX, priceRange, realDay, RuleError, stored, storeRoom,
  type DealsView, type GiftInput, type Goods, type ItemId, type Offer, type OfferKind, type Patch, type Person, type SellInput, type TradeInput,
} from '@fl/shared';
import type { Game, Tx } from './game';
import { blocks, friends, offers, players } from './schema';

type Row = typeof offers.$inferSelect;
const GONE = 'Dieses Angebot gibt es nicht mehr.', FULL = 'Dein Lager ist voll. Verkaufe etwas oder baue es aus.', DAY = 86_400_000;
const need = (ok: unknown, msg: string) => { if (!ok) throw new RuleError(msg); };
/** Was die andere Seite erfährt. */
export interface News { id: string; patch?: Patch; text: string; kind: OfferKind }
export interface Deal { mine: Patch; news?: News }

/**
 * Markt, Tausch und Geschenke. Gebotenes wird beim Einstellen vom Spielstand abgebucht und liegt in der Angebotszeile.
 * Wer annimmt, sperrt erst beide Spielerzeilen in fester Reihenfolge und dann das Angebot. So wechselt alles genau einmal den Besitzer.
 */
export class DealBook {
  constructor(private game: Game) {}
  private get db() { return this.game.db; }

  private async walls(tx: Tx | Game['db'], id: string): Promise<Set<string>> { return new Set((await tx.select().from(blocks).where(or(eq(blocks.playerId, id), eq(blocks.otherId, id)))).map((b) => (b.playerId === id ? b.otherId : b.playerId))); }
  private async view(rows: Row[]): Promise<Offer[]> {
    const ids = [...new Set(rows.flatMap((r) => [r.fromId, r.toId, r.byId].filter((i): i is string => !!i)))];
    const who = new Map(ids.length ? (await this.db.select({ id: players.id, name: players.name, avatar: players.avatar, xp: players.xp }).from(players).where(inArray(players.id, ids))).map(({ xp, ...p }): [string, Person] => [p.id, { ...p, level: levelOf(xp) }]) : []);
    return rows.map((r) => ({ id: r.id, kind: r.kind, from: who.get(r.fromId)!, to: r.toId ? who.get(r.toId) ?? null : null, give: r.give, giveCoins: r.giveCoins, want: r.want, wantCoins: r.wantCoins, note: r.note, at: r.at, until: r.until, state: r.state, doneAt: r.doneAt, by: r.byNpc ? NPCS[r.byNpc].name : r.byId ? who.get(r.byId)?.name ?? null : null }));
  }
  /** Eigene Angebote samt kürzlich Erledigtem und alles, was auf eine Antwort wartet. */
  async list(id: string, now: number): Promise<DealsView> {
    const [mine, incoming, walls] = await Promise.all([
      this.db.select().from(offers).where(and(eq(offers.fromId, id), or(eq(offers.state, 'open'), gt(offers.doneAt, now - 3 * DAY)))).orderBy(desc(offers.at)).limit(60),
      this.db.select().from(offers).where(and(eq(offers.toId, id), eq(offers.state, 'open'), gt(offers.until, now))).orderBy(desc(offers.at)).limit(60), this.walls(this.db, id),
    ]);
    return { mine: await this.view(mine), incoming: await this.view(incoming.filter((r) => !walls.has(r.fromId))) };
  }
  async market(id: string, item: ItemId | null, now: number): Promise<Offer[]> {
    const walls = await this.walls(this.db, id);
    const rows = await this.db.select().from(offers).where(and(eq(offers.kind, 'market'), eq(offers.state, 'open'), gt(offers.until, now), ne(offers.fromId, id), item ? eq(offers.item, item) : undefined)).orderBy(desc(offers.at)).limit(200);
    const each = (r: Row) => r.wantCoins / (goodsList(r.give)[0]?.[1] ?? 1);
    return this.view(rows.filter((r) => !walls.has(r.fromId)).sort((a, b) => (item ? each(a) - each(b) : 0)).slice(0, 60));
  }

  /** Bucht ab, was angeboten wird, und legt das Angebot an. */
  private async open(tx: Tx, id: string, kind: OfferKind, o: { to?: string; give: Goods; giveCoins?: number; want?: Goods; wantCoins?: number; note?: string }, now: number): Promise<Patch> {
    const s = await this.game.read(tx, id, true), patch: Patch = { inventory: {} };
    const [{ n }] = await tx.select({ n: count() }).from(offers).where(and(eq(offers.fromId, id), eq(offers.state, 'open'), kind === 'market' ? eq(offers.kind, 'market') : ne(offers.kind, 'market')));
    need(n < (kind === 'market' ? MARKET_MAX : OFFERS_MAX), kind === 'market' ? `Du kannst höchstens ${MARKET_MAX} Angebote gleichzeitig am Markt haben.` : 'Du hast schon sehr viele offene Angebote. Warte auf eine Antwort oder nimm eines zurück.');
    for (const [i, q] of goodsList(o.give)) { need((s.inventory[i] ?? 0) >= q, `Du hast nicht genug: ${itemName(i)}.`); patch.inventory![i] = s.inventory[i] - q; }
    if (o.giveCoins) { need(s.player.coins >= o.giveCoins, 'Dafür reichen deine Münzen nicht.'); patch.player = { ...s.player, coins: s.player.coins - o.giveCoins }; }
    await this.game.write(tx, id, patch);
    await tx.insert(offers).values({ id: randomUUID(), kind, fromId: id, toId: o.to ?? null, item: kind === 'market' ? goodsList(o.give)[0][0] : null, give: o.give, giveCoins: o.giveCoins ?? 0, want: o.want ?? {}, wantCoins: o.wantCoins ?? 0, note: o.note ?? '', at: now, until: now + OFFER_MS, state: 'open' });
    return patch;
  }
  private async friend(tx: Tx, id: string, to: string) {
    const [f] = await tx.select().from(friends).where(and(eq(friends.playerId, id), eq(friends.otherId, to)));
    need(f, 'Das geht nur mit Freunden.');
  }
  sell(id: string, o: SellInput, now: number): Promise<Patch> {
    const [lo, hi] = priceRange(o.item, o.qty);
    need(o.price >= lo && o.price <= hi, `Dafür sind ${lo} bis ${hi} Münzen möglich.`);
    return this.db.transaction((tx) => this.open(tx, id, 'market', { give: { [o.item]: o.qty }, wantCoins: o.price }, now));
  }
  trade(id: string, o: TradeInput, now: number): Promise<Patch> {
    return this.db.transaction(async (tx) => { await this.friend(tx, id, o.to); return this.open(tx, id, 'trade', o, now); });
  }
  gift(id: string, o: GiftInput, now: number): Promise<Patch> {
    return this.db.transaction(async (tx) => {
      await this.friend(tx, id, o.to);
      await this.lock(tx, [id]);
      const [{ n }] = await tx.select({ n: count() }).from(offers).where(and(eq(offers.fromId, id), eq(offers.kind, 'gift'), gte(offers.at, realDay(now) * DAY)));
      need(n < GIFTS_PER_DAY, `Du kannst am Tag ${GIFTS_PER_DAY} Geschenke machen. Morgen geht es weiter.`);
      return this.open(tx, id, 'gift', o, now);
    });
  }

  private lock(tx: Tx, ids: string[]) { return tx.select({ id: players.id }).from(players).where(inArray(players.id, ids)).orderBy(players.id).for('update'); }
  /** Sperrt beide Seiten und liest das Angebot danach frisch. */
  private async take(tx: Tx, offer: string, mayI: (r: Row) => boolean, ids: (r: Row) => string[]): Promise<Row> {
    const [first] = await tx.select().from(offers).where(eq(offers.id, offer));
    need(first && mayI(first), GONE);
    await this.lock(tx, ids(first));
    const [r] = await tx.select().from(offers).where(eq(offers.id, offer)).for('update');
    need(r && r.state === 'open', GONE);
    return r;
  }
  accept(id: string, offer: string, now: number): Promise<Deal> {
    return this.db.transaction(async (tx) => {
      const r = await this.take(tx, offer, (o) => o.fromId !== id && (o.kind === 'market' ? !o.toId : o.toId === id), (o) => [id, o.fromId]);
      need(r.until > now, 'Dieses Angebot ist abgelaufen.');
      need(!(await this.walls(tx, id)).has(r.fromId), GONE);
      const me = await this.game.read(tx, id), them = await this.game.read(tx, r.fromId), mine: Patch = { player: { ...me.player }, inventory: {}, gains: [] }, theirs: Patch = { player: { ...them.player }, inventory: {}, gains: [] };
      need(me.player.coins >= r.wantCoins, 'Dafür reichen deine Münzen nicht.');
      const mv = (p: Patch, base: Record<string, number>, i: string, q: number) => { p.inventory![i] = (p.inventory![i] ?? base[i] ?? 0) + q; };
      for (const [i, q] of goodsList(r.want)) { need((me.inventory[i] ?? 0) >= q, `Dafür fehlt dir ${itemName(i)}.`); mv(mine, me.inventory, i, -q); mv(theirs, them.inventory, i, q); theirs.gains!.push({ item: i, qty: q }); }
      for (const [i, q] of goodsList(r.give)) { mv(mine, me.inventory, i, q); mine.gains!.push({ item: i, qty: q }); }
      need(stored({ ...me.inventory, ...mine.inventory }) <= Math.max(storeRoom(me.player.store), stored(me.inventory)), FULL);
      const paid = r.wantCoins - (r.kind === 'market' ? feeOf(r.wantCoins) : 0);
      mine.player!.coins += r.giveCoins - r.wantCoins; theirs.player!.coins += paid;
      if (r.giveCoins) mine.gains!.push({ coins: r.giveCoins }); if (paid) theirs.gains!.push({ coins: paid });
      if (r.kind !== 'gift') { countStat(mine.player!, 'trade', 1, now); countStat(theirs.player!, 'trade', 1, now); }
      await this.game.write(tx, id, mine); await this.game.write(tx, r.fromId, theirs);
      await tx.update(offers).set({ state: 'done', doneAt: now, byId: id }).where(eq(offers.id, r.id));
      const [item, qty] = goodsList(r.give)[0] ?? [];
      return { mine, news: { id: r.fromId, patch: theirs, kind: r.kind, text: r.kind === 'market' ? `Verkauft: ${qty} ${itemName(item!)} für ${paid} Münzen.` : r.kind === 'trade' ? `${me.player.name} hat deinen Tausch angenommen.` : `${me.player.name} hat dein Geschenk ausgepackt.` } };
    });
  }
  /** Wann an einem offenen Marktangebot jemand aus dem Dorf zugreift, falls überhaupt. */
  private shopper(r: Row) { const [item, qty] = goodsList(r.give)[0] ?? []; const s = item && shopperFor({ id: r.id, item, qty: qty!, price: r.wantCoins, at: r.at }); return s && s.at < r.until ? s : null; }
  /** Lässt die Bewohner einkaufen, was inzwischen fällig ist. Auch Käufe während der Abwesenheit werden so nachgeholt. */
  async neighbors(ids: string[], now: number): Promise<News[]> {
    if (!ids.length) return [];
    const due = (await this.db.select().from(offers).where(and(inArray(offers.fromId, ids), eq(offers.kind, 'market'), eq(offers.state, 'open')))).filter((r) => (this.shopper(r)?.at ?? Infinity) <= now), out: News[] = [];
    for (const { id } of due) {
      try {
        out.push(await this.db.transaction(async (tx) => {
          const r = await this.take(tx, id, (o) => o.kind === 'market', (o) => [o.fromId]), who = this.shopper(r)!, s = await this.game.read(tx, r.fromId), paid = r.wantCoins - feeOf(r.wantCoins), patch: Patch = { player: { ...s.player, coins: s.player.coins + paid }, gains: [{ coins: paid }] };
          countStat(patch.player!, 'trade', 1, now); await this.game.write(tx, r.fromId, patch);
          await tx.update(offers).set({ state: 'done', doneAt: who.at, byNpc: who.npc }).where(eq(offers.id, r.id));
          const [item, qty] = goodsList(r.give)[0]; return { id: r.fromId, patch, kind: r.kind, text: `${NPCS[who.npc].name} hat bei dir eingekauft: ${qty} ${itemName(item)} für ${paid} Münzen.` };
        }));
      } catch (e) { if (!(e instanceof RuleError)) throw e; } // Jemand anderes war schneller
    }
    return out;
  }
  /** Gibt Hinterlegtes zurück. Das klappt immer, auch wenn das Lager inzwischen voll ist. */
  private async refund(tx: Tx, r: Row): Promise<Patch> {
    const s = await this.game.read(tx, r.fromId), patch: Patch = { inventory: {} };
    for (const [i, q] of goodsList(r.give)) patch.inventory![i] = (s.inventory[i] ?? 0) + q;
    if (r.giveCoins) patch.player = { ...s.player, coins: s.player.coins + r.giveCoins };
    await this.game.write(tx, r.fromId, patch); await tx.delete(offers).where(eq(offers.id, r.id));
    return patch;
  }
  decline(id: string, offer: string): Promise<News> {
    return this.db.transaction(async (tx) => {
      const r = await this.take(tx, offer, (o) => o.toId === id, (o) => [id, o.fromId]), patch = await this.refund(tx, r);
      const [me] = await tx.select({ name: players.name }).from(players).where(eq(players.id, id));
      return { id: r.fromId, patch, kind: r.kind, text: `${me.name} hat dein ${r.kind === 'gift' ? 'Geschenk' : 'Angebot'} abgelehnt. Alles ist wieder bei dir.` };
    });
  }
  cancel(id: string, offer: string): Promise<{ mine: Patch; to: string | null }> {
    return this.db.transaction(async (tx) => { const r = await this.take(tx, offer, (o) => o.fromId === id, () => [id]); return { mine: await this.refund(tx, r), to: r.toId }; });
  }
}
