import { randomUUID } from 'node:crypto';
import { and, asc, count, desc, eq, inArray, lt, ne, sql } from 'drizzle-orm';
import { GROUP_ASKS, GROUP_LEVEL, GROUP_MAX, GROUP_PRICE, groupClaim, groupGoal, groupPoints, levelOf, RuleError, type ChatLine, type GroupAction, type GroupCard, type GroupHome, type GroupInput, type GroupTag, type Patch, type Role } from '@fl/shared';
import type { Game } from './game';
import { blocks, groupAsks, groupLines, groupMembers, groups, players } from './schema';

type Tx = Parameters<Parameters<Game['db']['transaction']>[0]>[0];
/** Wer nach einer Änderung einen neuen Stand braucht, bei Bedarf mit Meldung. */
export type Touched = Map<string, string | undefined>;
const KEEP = 100, GONE = 'Diese Gruppe gibt es nicht mehr.', RANK: Record<Role, number> = { lead: 0, helper: 1, member: 2 };
const need = (ok: unknown, msg: string): void => { if (!ok) throw new RuleError(msg); };
const person = { id: players.id, name: players.name, avatar: players.avatar, xp: players.xp };

export class GroupBook {
  constructor(private game: Game, private online: (id: string) => boolean) {}
  private get db() { return this.game.db; }

  private async cards(ids: string[]): Promise<GroupCard[]> {
    if (!ids.length) return [];
    const [gs, ms] = await Promise.all([this.db.select().from(groups).where(inArray(groups.id, ids)), this.db.select({ g: groupMembers.groupId, p: groupMembers.playerId }).from(groupMembers).where(inArray(groupMembers.groupId, ids))]);
    return gs.map((g) => { const m = ms.filter((e) => e.g === g.id); return { id: g.id, name: g.name, text: g.text, icon: g.icon, color: g.color, entry: g.entry, members: m.length, online: m.filter((e) => this.online(e.p)).length }; });
  }
  async membersOf(me: string): Promise<string[]> {
    const [m] = await this.db.select().from(groupMembers).where(eq(groupMembers.playerId, me));
    return m ? (await this.db.select({ id: groupMembers.playerId }).from(groupMembers).where(eq(groupMembers.groupId, m.groupId))).map((e) => e.id) : [];
  }
  async home(me: string, now: number): Promise<GroupHome> {
    const [[mine], open] = await Promise.all([this.db.select().from(groupMembers).where(eq(groupMembers.playerId, me)), this.db.select().from(groupAsks).where(eq(groupAsks.playerId, me))]);
    const list = await this.cards(open.map((a) => a.groupId)), pick = (k: 'ask' | 'invite') => list.filter((c) => open.some((a) => a.groupId === c.id && a.kind === k));
    if (!mine) return { mine: null, invites: pick('invite'), asked: pick('ask') };
    const [[card], rows, asks, walls] = await Promise.all([
      this.cards([mine.groupId]),
      this.db.select({ ...person, seenAt: players.seenAt, life: players.life, role: groupMembers.role, at: groupMembers.at }).from(groupMembers).innerJoin(players, eq(players.id, groupMembers.playerId)).where(eq(groupMembers.groupId, mine.groupId)),
      mine.role === 'member' ? [] : this.db.select(person).from(groupAsks).innerJoin(players, eq(players.id, groupAsks.playerId)).where(and(eq(groupAsks.groupId, mine.groupId), eq(groupAsks.kind, 'ask'))).orderBy(asc(groupAsks.at)),
      this.game.db.select({ a: blocks.playerId, b: blocks.otherId }).from(blocks).where(sql`${blocks.playerId} = ${me} or ${blocks.otherId} = ${me}`),
    ]);
    const wall = new Set(walls.flatMap((w) => [w.a, w.b])); wall.delete(me);
    const people = rows.map((r) => ({ id: r.id, name: r.name, avatar: r.avatar, level: levelOf(r.xp), role: r.role, online: !wall.has(r.id) && this.online(r.id), seenAt: wall.has(r.id) ? 0 : r.seenAt, points: groupPoints(r.life, now), at: r.at }))
      .sort((a, b) => RANK[a.role] - RANK[b.role] || a.at - b.at).map(({ at: _, ...p }) => p);
    return { mine: { ...card, role: mine.role, people, asks: asks.map((a) => ({ id: a.id, name: a.name, avatar: a.avatar, level: levelOf(a.xp) })), goal: groupGoal(people.length), points: people.reduce((n, p) => n + p.points, 0) }, invites: [], asked: [] };
  }
  /** Sucht nach dem Namen. Ohne Suchwort kommen Gruppen mit freien Plätzen, die belebtesten zuerst. */
  async find(q: string): Promise<GroupCard[]> {
    const like = `%${q.toLowerCase().replace(/[\\%_]/g, '\\$&')}%`, n = count(groupMembers.playerId);
    const rows = await this.db.select({ id: groups.id, n }).from(groups).leftJoin(groupMembers, eq(groupMembers.groupId, groups.id)).where(q ? sql`${groups.key} like ${like}` : ne(groups.entry, 'closed')).groupBy(groups.id).having(q ? sql`true` : lt(n, GROUP_MAX)).orderBy(desc(n)).limit(20);
    return (await this.cards(rows.map((r) => r.id))).sort((a, b) => b.online - a.online || b.members - a.members || a.name.localeCompare(b.name, 'de'));
  }
  async tag(id: string): Promise<GroupTag | null> {
    const [g] = await this.db.select({ id: groups.id, name: groups.name, icon: groups.icon, color: groups.color }).from(groupMembers).innerJoin(groups, eq(groups.id, groupMembers.groupId)).where(eq(groupMembers.playerId, id));
    return g ?? null;
  }
  async canInvite(me: string): Promise<boolean> { const [m] = await this.db.select().from(groupMembers).where(eq(groupMembers.playerId, me)); return !!m && m.role !== 'member'; }

  /** Gründet eine Gruppe. Münzen, Name und Mitgliedschaft gehören zu einer Transaktion. */
  found(me: string, input: GroupInput, now: number): Promise<Patch> {
    return this.db.transaction(async (tx) => {
      const s = await this.game.read(tx, me, true), player = { ...s.player };
      need(levelOf(player.xp) >= GROUP_LEVEL, `Eine Gruppe gründen kannst du ab Stufe ${GROUP_LEVEL}.`); need(player.coins >= GROUP_PRICE, 'Dafür reichen deine Münzen nicht.');
      const id = randomUUID(), [g] = await tx.insert(groups).values({ id, key: input.name.toLowerCase(), ...input, createdAt: now }).onConflictDoNothing().returning(); need(g, 'Diesen Namen trägt schon eine andere Gruppe.');
      await this.add(tx, id, me, 'lead', now);
      player.coins -= GROUP_PRICE; await this.game.write(tx, me, { player });
      return { player, gains: [] };
    });
  }
  private async add(tx: Tx, group: string, id: string, role: Role, now: number) {
    const [m] = await tx.insert(groupMembers).values({ playerId: id, groupId: group, role, at: now }).onConflictDoNothing().returning(); need(m, 'Jede Person kann nur in einer Gruppe sein.');
    await tx.delete(groupAsks).where(eq(groupAsks.playerId, id));
  }
  /** Sperrt die Gruppe, damit gleichzeitige Beitritte die Grenze nicht überschreiten. */
  private async lock(tx: Tx, id: string) { const [g] = await tx.select().from(groups).where(eq(groups.id, id)).for('update'); if (!g) throw new RuleError(GONE); const people = await tx.select().from(groupMembers).where(eq(groupMembers.groupId, id)); return { g, people }; }

  act(me: string, a: GroupAction, now: number): Promise<Touched> {
    return this.db.transaction(async (tx) => {
      const out: Touched = new Map([[me, undefined]]), [mine] = await tx.select().from(groupMembers).where(eq(groupMembers.playerId, me)), [{ name }] = await tx.select({ name: players.name }).from(players).where(eq(players.id, me));
      const ask = (g: string, p: string) => and(eq(groupAsks.groupId, g), eq(groupAsks.playerId, p));
      if (a.type === 'cancel' || a.type === 'decline') {
        await tx.delete(groupAsks).where(and(ask(a.group, me), eq(groupAsks.kind, a.type === 'cancel' ? 'ask' : 'invite')));
        for (const p of await tx.select().from(groupMembers).where(and(eq(groupMembers.groupId, a.group), ne(groupMembers.role, 'member')))) out.set(p.playerId, undefined);
        return out;
      }
      if (a.type === 'join') {
        need(!mine, 'Du bist schon in einer Gruppe. Verlass sie zuerst.');
        const { g, people } = await this.lock(tx, a.group), [open] = await tx.select().from(groupAsks).where(ask(g.id, me)), invited = open?.kind === 'invite';
        need(people.length < GROUP_MAX, 'Diese Gruppe ist voll.');
        if (g.entry === 'open' || invited) { await this.add(tx, g.id, me, 'member', now); for (const p of people) out.set(p.playerId, `${name} ist jetzt in deiner Gruppe.`); return out; }
        need(g.entry === 'ask', 'In diese Gruppe kommst du nur mit einer Einladung.'); need(!open, 'Deine Anfrage ist schon unterwegs.');
        need((await tx.select({ n: count() }).from(groupAsks).where(and(eq(groupAsks.playerId, me), eq(groupAsks.kind, 'ask'))))[0].n < 5, 'Du hast schon fünf offene Anfragen.');
        need((await tx.select({ n: count() }).from(groupAsks).where(and(eq(groupAsks.groupId, g.id), eq(groupAsks.kind, 'ask'))))[0].n < GROUP_ASKS, 'Diese Gruppe hat gerade sehr viele Anfragen.');
        await tx.insert(groupAsks).values({ groupId: g.id, playerId: me, kind: 'ask', at: now }); for (const p of people) if (p.role !== 'member') out.set(p.playerId, `${name} möchte in deine Gruppe.`);
        return out;
      }
      if (!mine) throw new RuleError('Du bist in keiner Gruppe.');
      const { g, people } = await this.lock(tx, mine.groupId), self = people.find((p) => p.playerId === me); if (!self) throw new RuleError('Du bist in keiner Gruppe.');
      const lead = self.role === 'lead', helps = self.role !== 'member', all = (text?: string) => { for (const p of people) out.set(p.playerId, p.playerId === me ? undefined : text); }, drop = (id: string) => tx.delete(groupMembers).where(eq(groupMembers.playerId, id));
      const may = (ok: boolean) => need(ok, 'Das darf nur die Leitung deiner Gruppe.'), other = 'id' in a ? people.find((p) => p.playerId === a.id) : undefined;
      switch (a.type) {
        case 'leave': {
          await drop(me); const rest = people.filter((p) => p !== self).sort((x, y) => RANK[x.role] - RANK[y.role] || x.at - y.at);
          if (!rest.length) await tx.delete(groups).where(eq(groups.id, g.id));
          else if (lead) await tx.update(groupMembers).set({ role: 'lead' }).where(eq(groupMembers.playerId, rest[0].playerId));
          all(`${name} hat deine Gruppe verlassen.`); if (lead && rest.length) out.set(rest[0].playerId, `${name} ist gegangen. Du leitest jetzt „${g.name}“.`);
          break;
        }
        case 'dissolve': {
          may(lead); const waiting = await tx.select({ id: groupAsks.playerId }).from(groupAsks).where(eq(groupAsks.groupId, g.id));
          await tx.delete(groups).where(eq(groups.id, g.id)); all(`„${g.name}“ wurde aufgelöst.`); for (const w of waiting) out.set(w.id, undefined); break;
        }
        case 'edit': {
          may(lead); const k = a.input.name.toLowerCase(), [same] = await tx.select({ id: groups.id }).from(groups).where(and(eq(groups.key, k), ne(groups.id, g.id))); need(!same, 'Diesen Namen trägt schon eine andere Gruppe.');
          await tx.update(groups).set({ ...a.input, key: k }).where(eq(groups.id, g.id)); all(); break;
        }
        case 'accept': {
          may(helps); const [open] = await tx.select().from(groupAsks).where(and(ask(g.id, a.id), eq(groupAsks.kind, 'ask'))); need(open, 'Diese Anfrage gibt es nicht mehr.'); need(people.length < GROUP_MAX, 'Deine Gruppe ist voll.');
          await this.add(tx, g.id, a.id, 'member', now); all(); out.set(a.id, `Willkommen! Du gehörst jetzt zu „${g.name}“.`); break;
        }
        case 'reject': may(helps); await tx.delete(groupAsks).where(ask(g.id, a.id)); all(); out.set(a.id, undefined); break;
        case 'invite': {
          may(helps); need(people.length < GROUP_MAX, 'Deine Gruppe ist voll.');
          const [p] = await tx.select({ id: players.id }).from(players).where(eq(players.id, a.id)); need(p, 'Diese Person gibt es nicht.');
          const [wall] = await tx.select().from(blocks).where(sql`(${blocks.playerId} = ${me} and ${blocks.otherId} = ${a.id}) or (${blocks.playerId} = ${a.id} and ${blocks.otherId} = ${me})`); need(!wall, 'Diese Person kannst du nicht einladen.');
          need(!(await tx.select().from(groupMembers).where(eq(groupMembers.playerId, a.id))).length, 'Diese Person ist schon in einer Gruppe.');
          const [open] = await tx.select().from(groupAsks).where(ask(g.id, a.id)); if (open?.kind === 'ask') { await this.add(tx, g.id, a.id, 'member', now); all(); out.set(a.id, `Willkommen! Du gehörst jetzt zu „${g.name}“.`); break; }
          need(!open, 'Diese Einladung ist schon unterwegs.'); need((await tx.select({ n: count() }).from(groupAsks).where(and(eq(groupAsks.groupId, g.id), eq(groupAsks.kind, 'invite'))))[0].n < GROUP_ASKS, 'Es sind schon viele Einladungen offen.');
          await tx.insert(groupAsks).values({ groupId: g.id, playerId: a.id, kind: 'invite', at: now }); out.set(a.id, `${name} lädt dich in die Gruppe „${g.name}“ ein.`); break;
        }
        case 'kick': need(other && other !== self, 'Diese Person ist nicht in deiner Gruppe.'); may(lead || (helps && other!.role === 'member')); await drop(a.id); all(); out.set(a.id, `Du bist nicht mehr in „${g.name}“.`); break;
        case 'role': {
          may(lead); need(other && other !== self, 'Diese Person ist nicht in deiner Gruppe.');
          if (a.role === 'lead') await tx.update(groupMembers).set({ role: 'helper' }).where(eq(groupMembers.playerId, me));
          await tx.update(groupMembers).set({ role: a.role }).where(eq(groupMembers.playerId, a.id)); all(); out.set(a.id, a.role === 'lead' ? `Du leitest jetzt „${g.name}“.` : a.role === 'helper' ? `Du hilfst jetzt, „${g.name}“ zu leiten.` : undefined);
        }
      }
      return out;
    });
  }
  async claim(me: string, now: number): Promise<Patch> {
    return this.db.transaction(async (tx) => {
      const [mine] = await tx.select().from(groupMembers).where(eq(groupMembers.playerId, me)); if (!mine) throw new RuleError('Du bist in keiner Gruppe.');
      const s = await this.game.read(tx, me, true), all = await tx.select({ life: players.life }).from(groupMembers).innerJoin(players, eq(players.id, groupMembers.playerId)).where(eq(groupMembers.groupId, mine.groupId));
      const patch = groupClaim(s, all.reduce((n, p) => n + groupPoints(p.life, now), 0), all.length, now); await this.game.write(tx, me, patch);
      return patch;
    });
  }
  /** Speichert eine Zeile im Gruppenchat und liefert, wer dazugehört. */
  async say(me: string, l: ChatLine): Promise<string[]> {
    const [m] = await this.db.select().from(groupMembers).where(eq(groupMembers.playerId, me)); if (!m) throw new RuleError('Du bist in keiner Gruppe.');
    await this.db.insert(groupLines).values({ id: l.id, groupId: m.groupId, fromId: me, text: l.text, at: l.at });
    const [old] = await this.db.select({ id: groupLines.id }).from(groupLines).where(eq(groupLines.groupId, m.groupId)).orderBy(desc(groupLines.id)).offset(KEEP).limit(1);
    if (old) await this.db.delete(groupLines).where(and(eq(groupLines.groupId, m.groupId), sql`${groupLines.id} <= ${old.id}`));
    return (await this.db.select({ id: groupMembers.playerId }).from(groupMembers).where(eq(groupMembers.groupId, m.groupId))).map((e) => e.id);
  }
  async lines(me: string, walls: Set<string>): Promise<ChatLine[]> {
    const [m] = await this.db.select().from(groupMembers).where(eq(groupMembers.playerId, me)); if (!m) return [];
    // Wer neu dazukommt, liest nicht nach, was vorher gesprochen wurde
    const rows = await this.db.select({ id: groupLines.id, from: groupLines.fromId, name: players.name, text: groupLines.text, at: groupLines.at }).from(groupLines).innerJoin(players, eq(players.id, groupLines.fromId)).where(and(eq(groupLines.groupId, m.groupId), sql`${groupLines.at} >= ${m.at}`)).orderBy(desc(groupLines.id)).limit(60);
    return rows.reverse().filter((r) => !walls.has(r.from)).map((r) => ({ id: r.id, channel: 'group', from: { id: r.from, name: r.name }, text: r.text, at: r.at }));
  }
  /** Letzte Zeilen einer Person im gemeinsamen Gruppenchat, als Beleg für eine Meldung. */
  async saidTo(me: string, target: string): Promise<string[]> {
    const [m] = await this.db.select().from(groupMembers).where(eq(groupMembers.playerId, me)); if (!m) return [];
    return (await this.db.select({ text: groupLines.text }).from(groupLines).where(and(eq(groupLines.groupId, m.groupId), eq(groupLines.fromId, target))).orderBy(desc(groupLines.id)).limit(20)).reverse().map((r) => `Gruppe: ${r.text}`);
  }
  async head(group: string): Promise<{ id: string; about: string }> {
    const [g] = await this.db.select({ id: groupMembers.playerId, name: groups.name, text: groups.text }).from(groups).innerJoin(groupMembers, and(eq(groupMembers.groupId, groups.id), eq(groupMembers.role, 'lead'))).where(eq(groups.id, group));
    if (!g) throw new RuleError(GONE);
    return { id: g.id, about: `Gruppenname: ${g.name}, Text: ${g.text}` };
  }
}
