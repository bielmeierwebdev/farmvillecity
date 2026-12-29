import { createServer } from 'node:http';
import { Server, type Socket } from 'socket.io';
import { type InnerArea, heartsOf, PLACES, shut, placeIn, isInner, ActionSchema, FIRST_MORNING, PACE, setRealClock, tooLate, BOAT, LAST_CALL, tripAt, rateFarm, GiveSchema, StepSchema, BrowseSchema, GiftSchema, SellSchema, TradeSchema, ChangePasswordSchema, CreateSchema, GotoSchema, IdSchema, LoginSchema, MessageSchema, MoodSchema, MoveSchema, PhotoSchema, PrivacySchema, RecoverSchema, RegisterSchema, ReportSchema, RuleError, SaySchema, SearchSchema, SocialSchema, SpotSchema, TokenSchema, GroupActSchema, GroupFindSchema, GroupSchema, veil, type Ack, type ClientEvents, type FarmState, type Patch, type Profile, type PublicArea, type ServerEvents, mateOf } from '@fl/shared';
import { Accounts } from './accounts';
import { DealBook, type News } from './deals';
import type { Game } from './game';
import { GroupBook, type Touched } from './groups';
import { SocialBook } from './social';
import { serveStatic } from './static';
import { Clocks } from './clocks';
import { World, type Cruise, type Shaft } from './world';

/** Eimer-Verfahren: `rate` Anfragen je Sekunde, kurzzeitig bis `burst`. */
export function limiter(rate: number, burst: number) {
  let tokens = burst, last = Date.now();
  return () => { const t = Date.now(); tokens = Math.min(burst, tokens + ((t - last) / 1000) * rate); last = t; return tokens >= 1 && (tokens--, true); };
}
/** Je Schlüssel (Anschluss, E-Mail) ein eigener Eimer. */
function gate(rate: number, burst: number) {
  const m = new Map<string, () => boolean>();
  return (k: string) => { if (m.size > 20_000) m.clear(); if (!m.has(k)) m.set(k, limiter(rate, burst)); return m.get(k)!(); };
}
/** Adresse der Gegenstelle. Hinter einem Hoster wie Render kommt jede Verbindung von dessen Vermittler, die echte Adresse steht dann in einer Kopfzeile. */
export function addressOf(h: { address: string; headers: Record<string, string | string[] | undefined> }, proxied: boolean): string {
  const first = (k: string) => String(h.headers[k] ?? '').split(',')[0].trim();
  return (proxied && (first('cf-connecting-ip') || first('x-forwarded-for'))) || h.address;
}
interface Data { playerId?: string; token?: string; since?: number }
type Sock = Socket<ClientEvents, ServerEvents, Record<string, never>, Data>;
type Parsed<T> = { success: true; data: T } | { success: false; error: { issues: { message: string }[] } };
const parse = <T>(r: Parsed<T>, msg?: string): T => { if (!r.success) throw new RuleError(msg ?? r.error.issues[0]?.message ?? 'Ungültige Anfrage.'); return r.data; };

export function startServer(game: Game, o: { port: number; clock?: () => number; /** Tempo der Spielzeit und Beginn neuer Farmen, nur für Tests anders */ pace?: number; begin?: () => number; staticDir?: string; /** Läuft hinter dem Vermittler eines Hosters */ proxied?: boolean }) {
  /** `real` ist die echte Uhr, für alles zwischen den Leuten. `clock(id)` ist die Spielzeit auf der Farm dieser Person. */
  const tick = o.clock ?? Date.now, real = () => Math.floor(tick()), pace = o.pace ?? PACE, begin = o.begin ?? (() => FIRST_MORNING), clocks = new Clocks(real, pace), clock = (id: string) => clocks.now(id), time = (id: string) => ({ now: clock(id), paused: clocks.paused(id) });
  let slept = 0; setRealClock(real);
  const http = createServer(serveStatic(o.staticDir));
  const io = new Server<ClientEvents, ServerEvents, Record<string, never>, Data>(http, { maxHttpBufferSize: 600_000 });
  const online = new Map<string, Sock>();
  const creations = gate(1 / 60, 10), signIns = gate(1 / 20, 8), mailTries = gate(1 / 60, 8);
  const world = new World({
    toRoom: (key, ev, data, except) => { const t = io.to(key), sid = except && online.get(except)?.id; (sid ? t.except(sid) : t).emit(ev, data as never); },
    bite: (id, ms) => online.get(id)?.emit('world:bite', { ms }),
    ashore: (id) => online.get(id)?.emit('boat:ashore', 'Die Fahrt ist vorbei. Der Kutter legt wieder an.'),
    fix: (id, p) => online.get(id)?.emit('world:fix', p),
  }, pace);
  const accounts = new Accounts(game.db), social = new SocialBook(game.db, (id) => world.where(id)), deals = new DealBook(game), groups = new GroupBook(game, (id) => online.has(id));

  const flush = async (s: Sock) => {
    const { playerId, since } = s.data;
    if (!playerId || !since) return;
    const sec = Math.floor((Date.now() - since) / 1000);
    s.data.since = since + sec * 1000;
    await game.addPlayTime(playerId, sec); if (clocks.has(playerId)) await game.saveClock(playerId, clock(playerId));
  };
  const stroll = setInterval(() => { shopping([...online.keys()]).catch(console.error); }, 20_000);
  const timer = setInterval(() => { for (const s of online.values()) flush(s).catch(console.error); }, 20_000), beat = setInterval(() => world.tick(clock), 100), dream = setInterval(() => { drowsy().catch(console.error); }, 1000);
  /** Wer gerade in die nächste Nacht wechselt */
  const turning = new Set<string>();
  /** Beendet den Tag einer Person. Um zwei Uhr nachts geschieht das von allein. */
  const night = async (id: string, faint: boolean) => {
    if (turning.has(id)) return; turning.add(id);
    try {
      const r = await game.sleep(id, clock(id), faint), d = await game.act(id, { type: 'dawn' }, r.wake).catch((e: unknown) => { if (!(e instanceof RuleError)) throw e; return null; });
      if (d) r.patch = { ...d, inventory: { ...r.patch.inventory, ...d.inventory }, objects: { ...r.patch.objects, ...d.objects } };
      if (clocks.has(id)) clocks.set(id, r.wake);
      world.applied(id, r.patch); const w = online.get(id); w?.emit('world:clock', time(id)); w?.emit('day:new', { patch: veil(r.patch), report: r.report });
    } finally { turning.delete(id); }
  };
  const drowsy = async () => { for (const id of online.keys()) if (tooLate(clock(id))) await night(id, true); };

  /** Schickt den aktuellen Stand der Freundesliste. */
  const push = async (id: string) => {
    const s = online.get(id), w = world.people.get(id);
    if (!s || !w) return;
    const [snap, walls] = await Promise.all([social.snapshot(id), social.walls(id)]);
    w.friends = new Set(snap.friends.map((f) => f.id)); w.walls = new Set(walls);
    s.emit('social', snap);
  };
  /** Schickt allen Betroffenen den neuen Stand ihrer Gruppe. */
  const share = async (to: Touched) => { await Promise.all([...to].map(async ([id, news]) => { const s = online.get(id); if (s) s.emit('group', await groups.home(id, real()), news); })); };
  /** Zeigt der Gruppe, wer gerade da ist. */
  const present = async (id: string) => share(new Map((await groups.membersOf(id)).filter((m) => m !== id).map((m) => [m, undefined])));
  /** Sagt Freunden Bescheid, dass jemand kommt, geht oder das Gebiet wechselt. */
  const announce = async (id: string, friends: Iterable<string>) => {
    const to = [...friends].filter((f) => online.has(f)); if (!to.length) return;
    const place = world.where(id), { sharePos } = await social.me(id);
    for (const f of to) online.get(f)?.emit('friend:state', { id, online: !!place, place: sharePos ? place : null, seenAt: real() });
  };
  /** Übernimmt Änderungen aus einem Handel in die Welt, etwa eine neue Stufe. */
  const settled = (id: string, p?: Patch) => { if (p?.player) world.applied(id, p); };
  /** Profil mit Titel, Erfolgen und Farmbewertung aus dem echten Spielstand. */
  const profileOf = async (mine: string, id: string): Promise<Profile> => { const p = await social.profile(mine, id), state = await game.load(id), { title, trophies } = state.player.life; const [group, lead] = await Promise.all([groups.tag(id), mine === id ? false : groups.canInvite(mine)]); return { ...p, title, trophies, rating: rateFarm(state), group, canInvite: lead && !group && p.relation !== 'blocked' }; };
  /** Meldet der anderen Seite, was beim Handeln passiert ist. */
  const tell = async (n: News) => { settled(n.id, n.patch); if (online.has(n.id)) { const list = await deals.list(n.id, real()); online.get(n.id)?.emit('deal:news', { patch: veil(n.patch), text: n.text, kind: n.kind, deals: list }); } };
  /** Die Bewohner schauen an den Ständen vorbei. */
  const shopping = async (ids: string[]) => { for (const n of await deals.neighbors(ids, real())) await tell(n); };
  const sendHome = async (id: string, why: string) => { online.get(id)?.emit('world:home', why); };
  /** Beendet Besuche, die nicht mehr erlaubt sind. */
  const reviewGuests = async (owner: string) => { for (const g of world.guests(owner)) if (!(await social.canVisit(g.id, owner))) await sendHome(g.id, 'Der Besuch ist zu Ende.'); };

  io.on('connection', (s: Sock) => {
    const allow = limiter(15, 40), steps = limiter(20, 60), moods = limiter(1, 6), here = limiter(0.7, 5), all = limiter(1 / 4, 3), letters = limiter(1, 8), asks = limiter(1 / 6, 10), finds = limiter(1, 6), flags = limiter(1 / 60, 5), trades = limiter(0.5, 8), looks = limiter(1.5, 8), ip = addressOf(s.handshake, !!o.proxied);
    /** Prüft Rate, führt aus und übersetzt Fehler. Interne Fehler verlassen den Server nicht im Klartext. */
    const answer = async <T>(ack: Ack<T>, run: () => Promise<T>) => {
      if (typeof ack !== 'function') return;
      try {
        if (!allow()) throw new RuleError('Langsam! Das waren zu viele Aktionen auf einmal.');
        const data = veil(await run());
        ack({ ok: true, data, time: mine() });
      } catch (e) {
        if (!(e instanceof RuleError)) console.error(e);
        ack({ ok: false, error: e instanceof RuleError ? e.message : 'Da ist etwas schiefgegangen. Bitte versuche es noch einmal.', time: mine() });
      }
    };
    const mine = () => (s.data.playerId && clocks.has(s.data.playerId) ? time(s.data.playerId) : undefined);
    const me = () => { if (!s.data.playerId || online.get(s.data.playerId) !== s) throw new RuleError('Du bist nicht angemeldet.'); return s.data.playerId; };
    const slow = (ok: boolean, msg = 'Das ging etwas zu schnell. Warte einen Moment.') => { if (!ok) throw new RuleError(msg); };
    /** Betritt ein Gebiet und wechselt den Socket.IO-Raum. */
    const go = async (state: Pick<FarmState, 'player'>, target: { farm: string } | { house: string } | PublicArea | InnerArea | Cruise | Shaft, opt: { back?: boolean; door?: boolean }) => {
      const { id, name, avatar } = state.player, [farm, fr, walls] = await Promise.all([typeof target === 'object' && 'farm' in target ? game.farm(target.farm) : typeof target === 'object' && 'house' in target ? game.house(target.house) : target, social.friendIds(id), social.walls(id)]);
      if (s.disconnected || online.get(id) !== s) throw new RuleError('Du bist nicht angemeldet.');
      const { who, left, result } = world.enter({ id, name, avatar, mate: mateOf(state.player), gait: state.player.life, friends: new Set(fr), walls: new Set(walls) }, farm, real(), opt);
      if (left) await s.leave(left);
      await s.join(who.room.key);
      void announce(id, fr).catch(console.error);
      // Auf fremden Farmen zählt deren Uhr. Der Unterschied reist mit, damit Felder und Tiere richtig aussehen.
      const host = result.visit?.id; if (host) result.visit!.skew = clock(id) - (clocks.has(host) ? clock(host) : (await game.clock(host)) ?? clock(id));
      return result;
    };
    /** Meldet diesen Socket an. Ein älteres Fenster derselben Person wird geschlossen. */
    const enter = async (state: FarmState, token: string) => {
      const id = state.player.id, old = online.get(id);
      if (s.data.playerId && s.data.playerId !== id) leave();
      if (old && old !== s) { old.emit('session:replaced'); old.disconnect(true); }
      online.set(id, s); s.data = { playerId: id, token, since: s.data.playerId === id ? s.data.since : Date.now() };
      if (!clocks.has(id)) { let at = await game.clock(id); if (at === null) { at = real() + slept; await game.modernize(id, at); state = await game.load(id); } clocks.set(id, at); }
      clocks.pause(id, false);
      if (!world.people.has(id)) await go(state, { farm: id }, { back: true, door: true });
      if (old !== s) void present(id).catch(console.error);
      return state;
    };
    const leave = () => {
      const id = s.data.playerId; if (!id || online.get(id) !== s) return;
      const friends = world.people.get(id)?.friends ?? new Set<string>();
      online.delete(id); world.leave(id, real());
      const at = clock(id); clocks.drop(id); const saved = Promise.all([game.saveClock(id, at), flush(s)]).catch(console.error); social.seen(id, real()).then(() => Promise.all([announce(id, friends), present(id)])).catch(console.error); return saved;
    };
    s.on('session:resume', (token, ack) => answer(ack, async () => {
      const t = TokenSchema.safeParse(token), id = t.success ? await accounts.resume(t.data, real()) : null;
      return id ? enter(await game.load(id), t.data!) : null;
    }));
    s.on('session:create', (input, ack) => answer(ack, async () => {
      const c = parse(CreateSchema.safeParse(input));
      slow(creations(ip), 'Zu viele neue Farmen von diesem Anschluss. Bitte warte eine Minute.');
      const r = await game.create(c.name, c.avatar, begin(), real());
      await enter(r.state, r.token);
      return r;
    }));
    const TRIES = 'Zu viele Versuche. Bitte warte eine Minute.';
    s.on('account:register', (input, ack) => answer(ack, async () => { const id = me(), c = parse(RegisterSchema.safeParse(input)); slow(signIns(ip), TRIES); const { code } = await accounts.register(id, c.email, c.password); void push(id).catch(console.error); return { code, me: await social.me(id) }; }));
    s.on('account:login', (input, ack) => answer(ack, async () => {
      const c = parse(LoginSchema.safeParse(input)); slow(signIns(ip) && mailTries(c.email), TRIES);
      const id = await accounts.login(c.email, c.password), token = await accounts.open(id, real());
      return { token, state: await enter(await game.load(id), token) };
    }));
    s.on('account:recover', (input, ack) => answer(ack, async () => {
      const c = parse(RecoverSchema.safeParse(input)); slow(signIns(ip) && mailTries(c.email), TRIES);
      const { id, code } = await accounts.recover(c.email, c.code, c.password), token = await accounts.open(id, real());
      return { token, code, state: await enter(await game.load(id), token) };
    }));
    s.on('account:password', (input, ack) => answer(ack, async () => { const id = me(), c = parse(ChangePasswordSchema.safeParse(input)); slow(signIns(ip), TRIES); await accounts.change(id, c.old, c.password, s.data.token!); return null; }));
    s.on('account:logout', (ack) => answer(ack, async () => {
      const id = me(); if (!(await social.me(id)).email) throw new RuleError('Lege zuerst ein Konto an, sonst verlierst du deine Farm.');
      await accounts.close(s.data.token!); leave(); s.data = {}; return null;
    }));

    s.on('farm:restart', (sure, ack) => answer(ack, async () => {
      const id = me(); if (sure !== true) throw new RuleError('Ungültige Anfrage.');
      slow(creations(ip), 'Du hast gerade erst neu angefangen. Bitte warte eine Minute.');
      for (const g of world.guests(id)) await sendHome(g.id, 'Diese Farm fängt gerade ganz neu an.');
      const saved = leave(); world.forget(id); s.data = {}; await saved; await game.restart(id, begin());
      return null;
    }));

    s.on('action', (a, ack) => answer(ack, async () => {
      const id = me(), action = parse(ActionSchema.safeParse(a), 'Ungültige Anfrage.');
      const at = clock(id); world.check(id, action, at);
      const patch = await game.act(id, action, at);
      if (action.type === 'cast') world.hook(id, patch.player?.life.cast?.bite);
      world.applied(id, patch); world.played(id, patch);
      return patch;
    }));
    s.on('farm:help', (input, ack) => answer(ack, async () => {
      const id = me(), p = parse(SpotSchema.safeParse(input), 'Ungültige Anfrage.'), owner = world.host(id, p.x, p.y);
      if ((await social.relation(id, owner)) !== 'friend') throw new RuleError('Helfen kannst du nur auf den Farmen deiner Freunde.');
      const { mine, theirs } = await game.help(id, owner, p.x, p.y, clocks.has(owner) ? clock(owner) : (await game.clock(owner)) ?? clock(id));
      world.applied(owner, theirs); world.applied(id, mine);
      online.get(owner)?.emit('farm:patch', { patch: veil(theirs), by: world.get(id).name });
      return mine;
    }));
    s.on('world:enter', (input, ack) => answer(ack, async () => {
      const id = me(), g = parse(GotoSchema.safeParse(input), 'Dorthin kommst du nicht.');
      const host = g.to === 'visit' || g.to === 'house' ? g.id ?? id : id;
      if (host !== id && !(await social.canVisit(id, host))) throw new RuleError('Diese Farm empfängt gerade keinen Besuch.');
      const state = await game.load(id);
      if (g.to === 'home' || g.to === 'visit') return go(state, { farm: host }, { back: g.back, door: g.door });
      if (g.to === 'house') return go(state, { house: host }, { back: g.back });
      if (g.to === 'sea') { const t = tripAt(state.player.life, clock(id)); if (!t) throw new RuleError('Die Bootsfahrt ist vorbei.'); return go(state, { sea: t.host, until: t.until }, { back: g.back }); }
      if (g.to === 'mine') { const life = state.player.life.mine; if (!life.floor) throw new RuleError('Der Eingang zum Stollen ist im Alten Steinbruch.'); return go(state, { mine: id, life }, { back: g.back }); }
      if (isInner(g.to) && !g.back) { const p = placeIn(g.to), no = shut(p, heartsOf(state.bonds[PLACES[p].npc]?.points ?? 0), clock(id)); if (no) throw new RuleError(no); }
      return go(state, g.to, { back: g.back });
    }));
    s.on('world:move', (m) => { const id = s.data.playerId; if (!id || online.get(id) !== s || !steps()) return; const r = MoveSchema.safeParse(m); if (r.success) world.move(id, r.data, real()); });
    s.on('world:mood', (m) => { const id = s.data.playerId, w = id && world.people.get(id); if (!w || !moods()) return; const r = MoodSchema.safeParse(m); if (r.success) s.to(w.room.key).emit('world:mood', { id, ...r.data }); });

    s.on('world:sleep', (ack) => answer(ack, async () => {
      const id = me(); if (!world.inBed(id)) throw new RuleError('Leg dich dafür zuerst in ein Bett.');
      await night(id, false); return null;
    }));
    /** Offene Fenster und Gespräche halten die Zeit an, ein verdecktes Fenster auch. */
    s.on('world:pause', (on) => { const id = s.data.playerId; if (id && online.get(id) === s) { clocks.pause(id, on === true); s.emit('world:clock', time(id)); } });

    s.on('chat:say', (input, ack) => answer(ack, async () => {
      const id = me(), c = parse(SaySchema.safeParse(input)); slow(c.channel === 'all' ? all() : here());
      if (c.channel === 'group') { const line = world.note(id, c.text, real()); for (const t of await groups.say(id, line)) if (!world.people.get(t)?.walls.has(id)) online.get(t)?.emit('chat:line', line); return null; }
      const { line, to } = world.say(id, c.channel, c.text, real()); for (const t of to) online.get(t)?.emit('chat:line', line);
      return null;
    }));
    s.on('msg:send', (input, ack) => answer(ack, async () => { const id = me(), c = parse(MessageSchema.safeParse(input)); slow(letters()); const m = await social.send(id, c.to, c.text, real()); online.get(c.to)?.emit('msg:new', { ...m, name: world.get(id).name }); return m; }));
    s.on('msg:thread', (id, ack) => answer(ack, async () => social.thread(me(), parse(IdSchema.safeParse(id)))));
    s.on('msg:read', (id, ack) => answer(ack, async () => { await social.read(me(), parse(IdSchema.safeParse(id))); return null; }));

    s.on('social:get', (ack) => answer(ack, async () => social.snapshot(me())));
    s.on('social:act', (input, ack) => answer(ack, async () => {
      const id = me(), a = parse(SocialSchema.safeParse(input)); if (a.type === 'request') slow(asks());
      await social.act(id, a, real()); await Promise.all([push(id), push(a.id)]);
      if (a.type === 'block' || a.type === 'unfriend') { await reviewGuests(id); await reviewGuests(a.id); }
      return null;
    }));
    s.on('social:search', (q, ack) => answer(ack, async () => { const id = me(), t = parse(SearchSchema.safeParse(q)); slow(finds()); return social.search(id, t); }));
    s.on('social:where', (ack) => answer(ack, async () => (await social.snapshot(me())).friends.flatMap((f) => { const w = f.place && world.people.get(f.id); return w ? [{ id: f.id, name: f.name, area: w.room.area, farm: (w.room.farm ?? w.room.house)?.id ?? null, x: w.body.x, y: w.body.y }] : []; })));
    s.on('privacy:set', (input, ack) => answer(ack, async () => { const id = me(); await social.setPrivacy(id, parse(PrivacySchema.safeParse(input))); await reviewGuests(id); await announce(id, world.get(id).friends); return social.me(id); }));
    s.on('player:profile', (id, ack) => answer(ack, async () => profileOf(me(), parse(IdSchema.safeParse(id)))));
    s.on('player:report', (input, ack) => answer(ack, async () => { const id = me(), r = parse(ReportSchema.safeParse(input)); slow(flags(), 'Du hast gerade schon mehrere Meldungen geschickt.'); await social.report(id, r.id, r.reason, [...(world.people.get(r.id)?.said ?? []), ...(await groups.saidTo(id, r.id))], real()); return null; }));

    const offerId = (id: unknown) => parse(IdSchema.safeParse(id), 'Dieses Angebot gibt es nicht mehr.'), name = () => world.get(me()).name;
    s.on('market:list', (input, ack) => answer(ack, async () => { const id = me(), b = parse(BrowseSchema.safeParse(input), 'Ungültige Anfrage.'); slow(looks()); return deals.market(id, b.item, real()); }));
    s.on('market:sell', (input, ack) => answer(ack, async () => { const id = me(), o = parse(SellSchema.safeParse(input), 'Ungültige Anfrage.'); slow(trades()); return deals.sell(id, o, real()); }));
    s.on('deal:list', (ack) => answer(ack, async () => { const id = me(); await shopping([id]); return deals.list(id, real()); }));
    s.on('deal:trade', (input, ack) => answer(ack, async () => { const id = me(), o = parse(TradeSchema.safeParse(input)); slow(trades()); const p = await deals.trade(id, o, real()); void tell({ id: o.to, kind: 'trade', text: `${name()} möchte mit dir tauschen.` }).catch(console.error); return p; }));
    s.on('deal:gift', (input, ack) => answer(ack, async () => { const id = me(), o = parse(GiftSchema.safeParse(input)); slow(trades()); const p = await deals.gift(id, o, real()); void tell({ id: o.to, kind: 'gift', text: `${name()} hat dir ein Geschenk geschickt.` }).catch(console.error); return p; }));
    s.on('deal:accept', (input, ack) => answer(ack, async () => { const id = me(), o = offerId(input); slow(trades()); const { mine, news } = await deals.accept(id, o, real()); settled(id, mine); if (news) void tell(news).catch(console.error); return mine; }));
    s.on('deal:decline', (input, ack) => answer(ack, async () => { const id = me(); void tell(await deals.decline(id, offerId(input))).catch(console.error); return null; }));
    s.on('deal:cancel', (input, ack) => answer(ack, async () => { const id = me(), r = await deals.cancel(id, offerId(input)); if (r.to) void tell({ id: r.to, kind: 'trade', text: `${name()} hat ein Angebot zurückgenommen.` }).catch(console.error); return r.mine; }));

    s.on('group:get', (ack) => answer(ack, async () => groups.home(me(), real())));
    s.on('group:find', (q, ack) => answer(ack, async () => { me(); const t = parse(GroupFindSchema.safeParse(q)); slow(looks()); return groups.find(t); }));
    s.on('group:found', (input, ack) => answer(ack, async () => { const id = me(), g = parse(GroupSchema.safeParse(input)); slow(trades()); const p = await groups.found(id, g, real()); settled(id, p); await share(new Map([[id, undefined]])); return p; }));
    s.on('group:act', (input, ack) => answer(ack, async () => { const id = me(), a = parse(GroupActSchema.safeParse(input), 'Ungültige Anfrage.'); slow(a.type === 'join' || a.type === 'invite' ? asks() : trades()); await share(await groups.act(id, a, real())); return null; }));
    s.on('group:lines', (ack) => answer(ack, async () => { const id = me(); return groups.lines(id, world.get(id).walls); }));
    s.on('group:claim', (ack) => answer(ack, async () => { const id = me(), p = await groups.claim(id, real()); settled(id, p); return p; }));
    s.on('group:report', (input, ack) => answer(ack, async () => { const id = me(), h = await groups.head(parse(IdSchema.safeParse(input))); slow(flags(), 'Du hast gerade schon mehrere Meldungen geschickt.'); await social.report(id, h.id, 'name', [h.about], real()); return null; }));

    s.on('fest:get', (ack) => answer(ack, async () => { return game.fest(clock(me())); }));
    s.on('fest:give', (input, ack) => answer(ack, async () => {
      const id = me(), g = parse(GiveSchema.safeParse(input), 'Ungültige Anfrage.'); slow(trades()); world.atStall(id);
      const r = await game.festGive(id, g.item, g.qty, clock(id)); settled(id, r.patch); io.emit('fest:news', { ...r.fest, by: world.get(id).name });
      return r;
    }));
    s.on('fest:claim', (input, ack) => answer(ack, async () => { const id = me(), n = parse(StepSchema.safeParse(input), 'Ungültige Anfrage.'); world.atStall(id); const p = await game.festClaim(id, n, clock(id)); settled(id, p); return p; }));

    s.on('boat:list', (ack) => answer(ack, async () => {
      const id = me(), out = [...world.get(id).friends].filter((f) => world.afloat(f));
      return (await game.trips(out, clock)).map((b) => ({ id: b.id, name: b.name, free: b.trip.until - clock(b.id) < LAST_CALL ? 0 : BOAT.seats - b.trip.crew.length, until: clock(id) + b.trip.until - clock(b.id), mine: b.trip.crew.includes(id) }));
    }));
    s.on('boat:board', (input, ack) => answer(ack, async () => {
      const id = me(), host = parse(IdSchema.safeParse(input)); slow(trades()); world.atBoat(id);
      if ((await social.relation(id, host)) !== 'friend') throw new RuleError('Mitfahren kannst du nur bei Freunden.');
      if (!world.afloat(host)) throw new RuleError('Dieses Boot ist gerade nicht draußen.');
      const { mine, theirs } = await game.board(id, host, clock(id), clock(host)); settled(id, mine); settled(host, theirs);
      online.get(host)?.emit('boat:news', { patch: veil(theirs), text: `${name()} kommt an Bord und gibt ${BOAT.share} Münzen dazu.` });
      return mine;
    }));

    const photoId = (id: unknown) => parse(IdSchema.safeParse(id), 'Dieses Foto gibt es nicht.');
    s.on('photo:list', (ack) => answer(ack, async () => game.photos(me())));
    s.on('photo:save', (d, ack) => answer(ack, async () => game.savePhoto(me(), parse(PhotoSchema.safeParse(d), 'Dieses Bild kann nicht gespeichert werden.'), clock(me()))));
    s.on('photo:delete', (id, ack) => answer(ack, async () => game.deletePhoto(me(), photoId(id))));
    s.on('photo:share', (input, ack) => answer(ack, async () => game.sharePhoto(me(), photoId(input?.id), input?.shared === true)));
    s.on('disconnect', leave);
  });
  const ready = game.slept().then((ms) => { slept = ms; return new Promise<number>((res, rej) => { http.once('error', rej); http.listen(o.port, () => res((http.address() as { port: number }).port)); }); });
  return { ready, close: async () => { clearInterval(stroll); clearInterval(timer); clearInterval(beat); clearInterval(dream); await Promise.all([...online.values()].map(flush)); await io.close(); } };
}
