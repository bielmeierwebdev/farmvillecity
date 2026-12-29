import { CART, ROAM, crittersOf, type Gait, gaitOf, type InnerArea, type PlaceId, PLACES, INNER, feastAt, feastFinds, parcelSpot, potOf, mineOcc, mineObjects, spiritDef, spiritSpot, type MineLife, indoors, mateOf, sceneDef, weddingScene, chopAt, gnomeDef, gnomeSpot, arrival, key, objectDef, doorOf, footprint, homeMask, houseOcc, playOf, freeNear, isBlocked, mild, npcAt, occupancy, RuleError, step, GATHER, MAPS, OCCS, VILLAGE_CAP, type Action, type Animal, type Bite, type Job, type Area, type Avatar, type Body, type ChatLine, type Entered, type FarmObject, type Move, type NpcId, type Occupancy, type Patch, type Peer, type Plot, type Whereabouts, type PublicArea, type SharedArea, type Home } from '@fl/shared';

export interface Farm { id: string; name: string; objects: Record<string, FarmObject>; plots: Record<string, Plot>; animals: Record<string, Animal>; jobs: Record<string, Job> }
/** Innenraum eines Hauses mit Möbeln, Zimmern und Tapeten */ export interface House { id: string; name: string; objects: Record<string, FarmObject>; home: Home }
const isHouse = (t: unknown): t is House => typeof t === 'object' && !!t && 'home' in t;
const ROOMY = new Set<Action['type']>(['furnish', 'arrange', 'stow', 'sellFurniture', 'toggle', 'wallpaper', 'flooring', 'addRoom', 'rest', 'cook', 'watch', 'welcome']);
interface Room { key: string; area: Area; farm: Farm | null; house: House | null; occ: Occupancy; members: Map<string, Who>; lines: ChatLine[]; mine?: MineLife }
/** Ebene der Mine, auf der `mine` gerade gräbt */ export interface Shaft { mine: string; life: MineLife }
/** Fahrt auf dem Kutter von `sea` */ export interface Cruise { sea: string; until: number }
export interface Who { id: string; name: string; avatar: Avatar; /** Mit wem man verheiratet ist */ mate: NpcId | null; /** Was das Tempo ändert */ gait: Gait; /** Tempo in diesem Augenblick */ pace: number; room: Room; body: Body; dirty: boolean; fixedAt: number; friends: Set<string>; walls: Set<string>; talk: { npc: NpcId; x: number; y: number; at: number } | null; /** Standort beim Auswerfen der Angel */ line: { x: number; y: number; /** gesetzt, bis der Biss gemeldet ist */ bite?: Bite } | null; /** Ende der Bootsfahrt nach der eigenen Uhr */ trip: number | null; said: string[] }
export interface Out {
  toRoom(key: string, ev: 'world:join' | 'world:leave' | 'world:moves' | 'world:farm' | 'world:look' | 'world:house' | 'world:play', data: unknown, except?: string): void;
  /** Meldet einer Person, dass gerade etwas anbeißt. */ bite(id: string, ms: number): void;
  /** Die Bootsfahrt ist vorbei. */ ashore(id: string): void;
  fix(id: string, p: { x: number; y: number }): void;
}
const PLOT = new Set<Action['type']>(['till', 'plant', 'water', 'harvest', 'clear', 'uproot', 'fertilize']), BUILD = new Set<Action['type']>(['place', 'move', 'remove', 'design', 'sellStored']);
const REACH = 3.6, TALK_REACH = 3.6, BUILDING_REACH = 3, ASHORE_AGAIN = 15_000, PARK_MS = 120_000;

/** Wer ist wo? Lebt im Speicher des Servers und prüft jeden Schritt. */
export class World {
  readonly people = new Map<string, Who>();
  private rooms = new Map<string, Room>(); private parked = new Map<string, { key: string; body: Body; at: number }>(); /** Beginnt bei der Uhrzeit, damit gespeicherte Zeilen auch nach einem Neustart älter sind */ private serial = Date.now(); private all: ChatLine[] = [];
  constructor(private out: Out, private pace = 1) {}

  where(id: string): Whereabouts | null { const w = this.people.get(id); if (!w) return null; const { area, farm, house } = w.room; return area === 'farm' || area === 'house' ? ((farm ?? house)!.id === id ? 'home' : 'visit') : area; }
  /** Liegt diese Person in einem Bett? */
  inBed(id: string): boolean { const w = this.people.get(id), o = w?.body.anim === 'sit' && w.room.occ.get(key(Math.floor(w.body.x), Math.floor(w.body.y))); return !!o && objectDef(o.kind).use === 'sleep'; }
  get(id: string): Who { const w = this.people.get(id); if (!w) throw new RuleError('Du bist nicht angemeldet.'); return w; }
  peer(w: Who): Peer { const { x, y, dir, anim } = w.body; return { id: w.id, name: w.name, avatar: w.avatar, x, y, dir, anim }; }

  /** Sucht ein gemeinsames Gebiet mit Platz, am liebsten eines mit Freunden darin. */
  private shared(w: { id: string; friends: Set<string> }, area: PublicArea | InnerArea): Room {
    const open = [...this.rooms.values()].filter((r) => r.area === area && r.members.size < VILLAGE_CAP), known = (r: Room) => [...r.members.keys()].filter((i) => w.friends.has(i)).length;
    const best = open.sort((a, b) => known(b) - known(a) || b.members.size - a.members.size)[0];
    if (best) return best;
    let n = 1; while (this.rooms.has(`${area}:${n}`)) n++;
    return this.room(`${area}:${n}`, area);
  }
  private room(key: string, area: Area, farm: Farm | null = null, house: House | null = null, mine?: MineLife): Room {
    let r = this.rooms.get(key);
    if (!r) { r = { key, area, farm, house, mine, occ: mine ? mineOcc(mine) : house ? houseOcc(house.objects, homeMask(house.home)) : farm ? occupancy(farm.objects) : OCCS[area as SharedArea], members: new Map(), lines: [] }; this.rooms.set(key, r); }
    return r;
  }
  /** Setzt jemanden auf eine Farm oder in ein gemeinsames Gebiet. */
  enter(p: Pick<Who, 'id' | 'name' | 'avatar' | 'mate' | 'gait' | 'friends' | 'walls'>, to: Farm | House | PublicArea | InnerArea | Cruise | Shaft, /** echte Uhr */ now: number, o: { back?: boolean; door?: boolean } = {}): { who: Who; left: string | null; result: Entered } {
    const old = this.people.get(p.id), park = this.parked.get(p.id);
    const cruise = typeof to === 'object' && 'sea' in to ? to : null, shaft = typeof to === 'object' && 'mine' in to ? to : null, house = isHouse(to) ? to : null, farm = typeof to === 'object' && 'plots' in to ? to : null, area: Area = typeof to === 'string' ? to : cruise ? 'sea' : shaft ? 'mine' : house ? 'house' : 'farm', own = house ? `house:${house.id}` : farm ? `farm:${farm.id}` : cruise ? `sea:${cruise.sea}` : shaft ? `mine:${shaft.mine}:${shaft.life.day}:${shaft.life.floor}` : null;
    let room: Room, body: Body | null = null;
    if (o.back && old && (own ? old.room.key === own : old.room.area === area)) { room = old.room; body = old.body; }
    else {
      if (old) this.drop(old);
      room = own ? this.room(own, area, farm, house, shaft?.life) : this.shared(p, area as PublicArea | InnerArea);
      if (o.back && park && now - park.at < PARK_MS && (own ? park.key === own : park.key.startsWith(`${area}:`)) && !isBlocked(room.occ, Math.floor(park.body.x), Math.floor(park.body.y), room.area)) body = { ...park.body, anim: 'idle', at: now, budget: 0 };
    }
    // Beim Wiederverbinden geht es kurz über die eigene Farm: den gemerkten Platz erst vergessen, wenn er benutzt wurde
    if (body || !o.back) this.parked.delete(p.id);
    body ??= { ...arrival(room.occ, room.area, o.door && room.farm ? this.porch(room.farm) : null, old?.room.area), dir: 1, anim: 'idle', at: now, budget: 0 };
    const who: Who = { talk: null, line: null, trip: cruise?.until ?? null, said: old?.said ?? [], ...p, room, body, dirty: false, fixedAt: 0, pace: old?.pace ?? 1 };
    const known = room.members.has(p.id);
    room.members.set(p.id, who); this.people.set(p.id, who);
    if (!known) this.out.toRoom(room.key, 'world:join', this.peer(who), p.id);
    const f = room.farm, h = room.house;
    return { who, left: old && old.room !== room ? old.room.key : null, result: {
      area: room.area, x: body.x, y: body.y, visit: f && f.id !== p.id ? { id: f.id, name: f.name, objects: f.objects, plots: f.plots, animals: f.animals, jobs: f.jobs } : h && h.id !== p.id ? { id: h.id, name: h.name, objects: {}, plots: {}, animals: {}, jobs: {}, house: { furniture: h.objects, home: h.home } } : null,
      peers: [...room.members.values()].filter((m) => m.id !== p.id).map((m) => this.peer(m)), lines: [...this.all, ...room.lines].filter((l) => !p.walls.has(l.from.id)).sort((a, b) => a.id - b.id),
    } };
  }
  /** Vor der Haustür, auch wenn das Haus verschoben wurde. */
  private porch(f: Farm) { const d = doorOf(f.objects); return { x: d.x + 0.5, y: d.y + 1.5 }; }
  private drop(w: Who) { w.room.members.delete(w.id); this.people.delete(w.id); this.out.toRoom(w.room.key, 'world:leave', w.id); if (!w.room.members.size) this.rooms.delete(w.room.key); }
  leave(id: string, now: number) {
    const w = this.people.get(id); if (!w) return;
    // Wer sitzt, steht nach der Rückkehr neben der Bank
    const free = w.body.anim === 'sit' ? freeNear(w.room.occ, w.room.area, w.body.x, w.body.y) : null;
    this.parked.set(id, { key: w.room.key, body: free ? { ...w.body, x: free.x + 0.5, y: free.y + 0.5 } : w.body, at: now }); this.drop(w);
    if (this.parked.size > 500) for (const [k, p] of this.parked) if (now - p.at > PARK_MS) this.parked.delete(k);
  }
  /** Vergisst den gemerkten Platz, etwa nach einem Neuanfang. */
  forget(id: string) { this.parked.delete(id); }
  /** Gäste auf der Farm und im Haus von `owner`. */
  guests(owner: string): Who[] { return ['farm', 'house'].flatMap((k) => [...(this.rooms.get(`${k}:${owner}`)?.members.values() ?? [])]).filter((m) => m.id !== owner); }

  move(id: string, m: Move, now: number) {
    const w = this.people.get(id); if (!w) return;
    const next = step(w.body, m, now, w.room.occ, w.room.area, w.pace);
    if (!next) { if (now - w.fixedAt > 400) { w.fixedAt = now; this.out.fix(id, { x: w.body.x, y: w.body.y }); } return; }
    w.body = next; w.dirty = true;
  }
  /** Bündelt alle Bewegungen seit dem letzten Takt. */
  tick(clock: (id: string) => number) {
    for (const w of this.people.values()) {
      const b = w.line?.bite, now = clock(w.id); w.pace = gaitOf(w.gait, now, w.room.area); if (b && now >= b.at) { w.line!.bite = undefined; this.out.bite(w.id, Math.max(0, (b.until - now) / this.pace)); }
      if (w.trip !== null && now >= w.trip) { w.trip = now + ASHORE_AGAIN; this.out.ashore(w.id); }
    }
    for (const r of this.rooms.values()) {
      const list = [...r.members.values()].filter((w) => w.dirty); if (!list.length) continue;
      for (const w of list) w.dirty = false;
      if (r.members.size > 1) this.out.toRoom(r.key, 'world:moves', list.map((w) => [w.id, Math.round(w.body.x * 1000) / 1000, Math.round(w.body.y * 1000) / 1000, w.body.dir, w.body.anim]));
    }
  }
  /** Merkt sich, wann bei dieser Angel etwas anbeißt. Bis dahin weiß das nur der Server. */
  hook(id: string, bite?: Bite) { const w = this.people.get(id); if (w?.line) w.line.bite = bite; }
  /** Wem gehört die Farm, auf der jemand gerade neben dem Feld steht? */
  host(id: string, x: number, y: number): string {
    const w = this.get(id), f = w.room.farm;
    if (!f || f.id === id) throw new RuleError('Du bist hier nicht zu Besuch.');
    if (Math.hypot(x + 0.5 - w.body.x, y + 0.5 - w.body.y) > REACH) throw new RuleError('Dafür stehst du zu weit weg.');
    return f.id;
  }
  /** Prüft, ob die Figur für diese Aktion am richtigen Ort steht. */
  check(id: string, a: Action, now: number) {
    const w = this.get(id), home = w.room.farm?.id === id, dist = (x: number, y: number) => Math.hypot(x - w.body.x, y - w.body.y);
    if (PLOT.has(a.type) || BUILD.has(a.type)) {
      if (!home) throw new RuleError('Das geht nur auf deiner eigenen Farm.');
      if (PLOT.has(a.type) && 'x' in a && a.x !== undefined && a.y !== undefined && dist(a.x + 0.5, a.y + 0.5) > REACH) throw new RuleError('Dafür stehst du zu weit weg.');
    }
    // Stall und Betrieb bedient man nur, wenn man davorsteht
    // Mit einem einzelnen Tier beschäftigt man sich auf der Wiese, dort wo es gerade steht
    const single = 'animal' in a && !!a.animal && a.type !== 'sellAnimal', at = 'home' in a ? (single && home ? null : a.home) : 'at' in a ? a.at : a.type === 'stash' ? a.chest : null;
    if (at !== null) {
      const o = home ? w.room.farm!.objects[at] : undefined;
      if (!o) throw new RuleError(home ? 'Das steht hier nicht mehr.' : 'Das geht nur auf deiner eigenen Farm.');
      const [fw, fh] = footprint(o.kind, o.rot), clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
      if (dist(clamp(w.body.x, o.x, o.x + fw), clamp(w.body.y, o.y, o.y + fh)) > BUILDING_REACH) throw new RuleError('Dafür stehst du zu weit weg.');
    }
    if (a.type === 'counter') this.atCounter(w, a.place);
    if (ROOMY.has(a.type)) {
      const h = w.room.house; if (h?.id !== id) throw new RuleError('Das geht nur in deinem eigenen Haus.');
      if (a.type === 'rest' || a.type === 'toggle' || a.type === 'cook' || a.type === 'watch' || a.type === 'welcome') this.beside(w, h.objects[a.id]);
    }
    if (a.type === 'play') {
      const o = (w.room.house ?? w.room.farm)?.objects[a.id] ?? (w.room.farm || w.room.house ? undefined : MAPS[w.room.area as SharedArea][a.id]);
      if (a.area !== w.room.area || !o || o.kind !== a.kind || !playOf(o.kind)) throw new RuleError('Das ist nicht mehr hier.');
      this.beside(w, o);
    }
    if (a.type === 'basket' || (a.type === 'story' && !a.npc)) { if (w.room.area !== 'village') throw new RuleError('Das geht nur am Glashaus im Dorf.'); this.beside(w, Object.values(MAPS.village).find((o) => o.kind === 'glasshouse')); }
    if (a.type === 'gnome' && gnomeDef(a.id).area) { const { area } = gnomeDef(a.id), at = area === w.room.area && (area !== 'farm' || home) ? gnomeSpot(a.id, now, home ? w.room.farm!.objects : {}) : null; if (!at || dist(at.at.x + 0.5, at.at.y + 0.5) > REACH) throw new RuleError('Husch, da ist niemand mehr.'); }
    if (a.type === 'feastFind' || a.type === 'feastPot' || a.type === 'feastDance') {
      const e = feastAt(now); if (!e || e.def.area !== w.room.area) throw new RuleError('Hier wird gerade nicht gefeiert.');
      if (a.type === 'feastFind') { const p = feastFinds(e)[a.n]; if (!p || dist(p.x + 0.5, p.y + 0.5) > REACH) throw new RuleError('Dafür stehst du zu weit weg.'); }
      if (a.type === 'feastPot') this.beside(w, potOf(e.def));
    }
    if (a.type === 'unpack') { if (!home) throw new RuleError('Dein Paket steht auf deiner Farm.'); const p = parcelSpot(w.room.farm!.objects); if (dist(p.x + 0.5, p.y + 0.5) > REACH) throw new RuleError('Dafür stehst du zu weit weg.'); }
    if (a.type === 'spirit') { const at = spiritDef(a.id).area === w.room.area ? spiritSpot(a.id, now, w.room.mine ?? null) : null; if (!at || dist(at.x + 0.5, at.y + 0.5) > REACH) throw new RuleError('Hier ist niemand mehr. Nur ein leises Schimmern.'); }
    if (a.type === 'gnomeHelp' && !home) throw new RuleError('Die Elfen helfen dir auf deiner Farm.');
    if (a.type === 'dig') { const m = w.room.mine; if (!m || m.floor !== a.floor) throw new RuleError('Dafür stehst du zu weit weg.'); this.beside(w, mineObjects(m)[a.id]); }
    if (a.type === 'shoo' || a.type === 'ouch') { const m = w.room.mine, c = m && m.floor === a.floor ? crittersOf(m).find((e) => e.id === a.id) : undefined; if (!c || dist(c.home.x + 0.5, c.home.y + 0.5) > ROAM + 4) throw new RuleError('Es ist schon weg.'); }
    if (a.type === 'haggle') { if (w.room.area !== 'village') throw new RuleError('Pippo Tand steht im Dorf.'); this.beside(w, CART); }
    if (a.type === 'adopt' || a.type === 'buyHorse') this.atCounter(w, 'vet');
    if (a.type === 'cuddle' && a.who === 'kid' && !home && w.room.house?.id !== id) throw new RuleError('Dein Kind ist zu Hause.');
    if (a.type === 'donate' && w.room.area !== 'in_museum') throw new RuleError('Stiften kannst du nur im Talmuseum.');
    if (a.type === 'crack') this.atCounter(w, 'lab');
    if (a.type === 'delve') this.atShaft(w, a.floor, a.top);
    if (a.type === 'expand' && !home) throw new RuleError('Das geht nur auf deiner eigenen Farm.');
    if (a.type === 'cut') { if (!home) throw new RuleError('Das geht nur auf deiner eigenen Farm.'); this.beside(w, w.room.farm!.objects[a.id]); }
    if (a.type === 'chop' || a.type === 'lift') { if (a.area !== w.room.area || (a.area === 'farm' && !home)) throw new RuleError(a.area === 'farm' ? 'Das geht nur auf deiner eigenen Farm.' : 'Dafür stehst du zu weit weg.'); this.beside(w, a.area === 'farm' ? w.room.farm!.objects[a.id] : chopAt(a.area, a.id, now)?.o); }
    if ((a.type === 'upgradeTool' || a.type === 'forge' || (a.type === 'keepsake' && a.kind === 'ring')) && !(w.talk?.npc === 'oskar' && dist(w.talk.x, w.talk.y) < 1.5)) { if (w.room.area === 'in_smithy') this.atCounter(w, 'smithy'); else if (w.room.area !== 'village') throw new RuleError('Das macht Oskar in der Schmiede im Dorf.'); else this.beside(w, Object.values(MAPS.village).find((o) => o.kind === 'smithy')); }
    if (a.type === 'letgo' && a.x !== undefined && a.y !== undefined && (!home || dist(a.x + 0.5, a.y + 0.5) > REACH)) throw new RuleError('Das geht nur auf deiner eigenen Farm.');
    if (a.type === 'gather') { const n = GATHER.get(a.node); if (!n || n.area !== w.room.area || dist(n.x + 0.5, n.y + 0.5) > REACH) throw new RuleError('Dafür stehst du zu weit weg.'); }
    if (a.type === 'cast') { if (a.area !== w.room.area || dist(a.x + 0.5, a.y + 0.5) > REACH) throw new RuleError('So weit reicht deine Angel nicht.'); w.line = { x: w.body.x, y: w.body.y }; }
    if (a.type === 'sail') this.atBoat(id);
    if (a.type === 'reel') { if (!w.line || dist(w.line.x, w.line.y) > 1) throw new RuleError('Deine Angel ist nicht im Wasser.'); }
    if (a.type === 'land') { if (!w.line || (a.won && dist(w.line.x, w.line.y) > 1)) throw new RuleError('Deine Angel ist nicht im Wasser.'); w.line = null; }
    if (a.type === 'talk') {
      const mine = w.mate === a.npc, farm = w.room.farm?.objects ?? MAPS.village, last = w.talk;
      let near = !!last && last.npc === a.npc && now - last.at < 60_000 && dist(last.x, last.y) < TALK_REACH;
      // Die Person kann beim Ansprechen schon ein Stück weitergegangen sein
      for (let back = 0; !near && back <= 120_000; back += 4000) { const p = npcAt(a.npc, now - back, farm, mine); near = indoors(p) ? w.room.house?.id === id : p.area === w.room.area && !(mine && p.area === 'farm' && !home) && dist(p.x, p.y) < TALK_REACH; }
      if (!near) throw new RuleError('Dafür stehst du zu weit weg.');
      w.talk = { npc: a.npc, x: w.body.x, y: w.body.y, at: now };
    }
    if (a.type === 'scene' || a.type === 'wed') {
      const e = a.type === 'wed' ? weddingScene(w.mate ?? 'martha') : sceneDef(a.id); if (!e || e.area !== w.room.area || dist(e.me.x + 0.5, e.me.y + 0.5) > REACH) throw new RuleError('Dafür stehst du zu weit weg.');
    }
    if (a.type === 'answer' || a.type === 'feastDance' || a.type === 'court' || a.type === 'propose' || a.type === 'gift' || a.type === 'checkup' || (a.type === 'story' && a.npc)) {
      if (!w.talk || w.talk.npc !== a.npc || dist(w.talk.x, w.talk.y) > (a.type === 'feastDance' ? TALK_REACH : 1.5)) throw new RuleError('Sprich die Person zuerst an.');
      // Zum Tanzen stellt man sich nebeneinander, danach geht das Gespräch von dort weiter
      w.talk = a.type === 'feastDance' ? { npc: a.npc, x: w.body.x, y: w.body.y, at: now } : { ...w.talk, at: now };
    }
  }
  /** Steht die Figur am Tresen dieses Hauses? */
  private atCounter(w: Who, p: PlaceId) {
    if (w.room.area !== `in_${p}`) throw new RuleError(`Das geht nur hier: ${PLACES[p].name}.`);
    if (!Object.values(INNER[p].furniture).some((o) => { if (o.kind !== 'shop_counter') return false; try { this.beside(w, o); return true; } catch { return false; } })) throw new RuleError('Dafür stehst du zu weit weg.');
  }
  /** Steht die Figur neben diesem Gegenstand? */
  private beside(w: Who, o: FarmObject | undefined) {
    if (!o) throw new RuleError('Das steht hier nicht mehr.');
    const [fw, fh] = footprint(o.kind, o.rot), { x, y } = w.body, near = (v: number, lo: number, len: number) => Math.max(lo, Math.min(lo + len, v)) - v;
    if (Math.hypot(near(x, o.x, fw), near(y, o.y, fh)) > BUILDING_REACH) throw new RuleError('Dafür stehst du zu weit weg.');
  }
  /** Zeigt den anderen im Gebiet, was jemand gerade ausprobiert. */
  played(id: string, p: Patch) { const w = this.people.get(id); if (w && p.played) this.out.toRoom(w.room.key, 'world:play', { ...p.played, by: id }, id); }
  /** Spenden und Festbelohnungen gibt es nur am Feststand. */
  atStall(id: string) {
    const w = this.get(id), o = Object.values(MAPS.fair).find((e) => e.kind === 'fest_stall')!, { x, y } = w.body, near = (v: number, lo: number, len: number) => Math.max(lo, Math.min(lo + len, v)) - v;
    if (w.room.area !== 'fair' || Math.hypot(near(x, o.x, 3), near(y, o.y, 2)) > BUILDING_REACH) throw new RuleError('Geh dafür zum Feststand auf der Festwiese.');
  }
  /** Hinab geht es am Eingang im Steinbruch, an den Leitern und im Förderkorb. */
  private atShaft(w: Who, floor: number, top: boolean) {
    const m = w.room.mine; if (!!m === top) throw new RuleError('Den Weg dorthin hast du noch nicht gefunden.'); if (!m) { if (w.room.area !== 'quarry') throw new RuleError('Der Eingang zum Stollen ist im Alten Steinbruch.'); this.beside(w, Object.values(MAPS.quarry).find((o) => o.kind === 'mine')); return; }
    const way = floor === m.floor + 1 ? 'mine_down' : floor === m.floor - 1 ? 'mine_up' : 'mine_lift', l = Object.values(mineObjects(m)).filter((o) => o.kind === way || o.kind === 'mine_lift');
    if (!l.some((o) => { try { this.beside(w, o); return true; } catch { return false; } })) throw new RuleError('Dafür stehst du zu weit weg.');
  }
  /** Mieten und zusteigen kann man nur am Anleger. */
  atBoat(id: string) {
    const w = this.get(id), o = Object.values(MAPS.beach).find((e) => e.kind === 'cutter')!, [fw, fh] = footprint(o.kind, o.rot), { x, y } = w.body, near = (v: number, lo: number, len: number) => Math.max(lo, Math.min(lo + len, v)) - v;
    if (w.room.area !== 'beach' || Math.hypot(near(x, o.x, fw), near(y, o.y, fh)) > BUILDING_REACH) throw new RuleError('Geh dafür zum Kutter am Steg der Muschelbucht.');
  }
  /** Ist diese Person gerade auf ihrem eigenen Boot? */
  afloat(id: string) { return this.people.get(id)?.room.key === `sea:${id}`; }
  /** Übernimmt Änderungen am Spielstand und zeigt sie allen im Gebiet. */
  applied(id: string, p: Patch) {
    const w = this.people.get(id), r = this.rooms.get(`farm:${id}`), merge = <T>(base: Record<string, T>, ch: Record<string, T | null> = {}) => { const out = { ...base }; for (const [k, v] of Object.entries(ch)) if (v === null) delete out[k]; else out[k] = v; return out; };
    if (r?.farm && [p.objects, p.plots, p.animals, p.jobs].some((e) => Object.keys(e ?? {}).length)) {
      r.farm = { ...r.farm, objects: merge(r.farm.objects, p.objects), plots: merge(r.farm.plots, p.plots), animals: merge(r.farm.animals, p.animals), jobs: merge(r.farm.jobs, p.jobs) }; if (Object.keys(p.objects ?? {}).length) r.occ = occupancy(r.farm.objects);
      this.out.toRoom(r.key, 'world:farm', { objects: p.objects ?? {}, plots: p.plots ?? {}, animals: p.animals ?? {}, jobs: p.jobs ?? {} }, id);
    }
    const hr = this.rooms.get(`house:${id}`), h = hr?.house, home = p.player?.life.home;
    if (hr && h && (Object.keys(p.furniture ?? {}).length || (home && JSON.stringify(home) !== JSON.stringify(h.home)))) {
      hr.house = { ...h, objects: merge(h.objects, p.furniture), home: home ?? h.home }; hr.occ = houseOcc(hr.house.objects, homeMask(hr.house.home));
      this.out.toRoom(hr.key, 'world:house', { furniture: hr.house.objects, home: hr.house.home }, id);
    }
    // Abgebautes gibt den Weg frei. Nach einem Ebenenwechsel zählt erst der neue Raum.
    const dug = p.player?.life.mine, mr = w?.room; if (mr?.mine && dug && dug.floor === mr.mine.floor && dug.day === mr.mine.day && dug !== mr.mine) { mr.mine = dug; mr.occ = mineOcc(dug); }
    if (w && p.player) { w.mate = mateOf(p.player); w.gait = p.player.life; }
    if (w && p.player && JSON.stringify(w.avatar) !== JSON.stringify(p.player.avatar)) { w.avatar = p.player.avatar; this.out.toRoom(w.room.key, 'world:look', { id, avatar: w.avatar }, id); }
  }
  /** Zeile für den Gruppenchat. Verteilt wird sie erst, wenn sie gespeichert ist. */
  note(id: string, text: string, now: number): ChatLine { return { id: ++this.serial, channel: 'group', from: { id, name: this.get(id).name }, text: mild(text), at: now }; }
  /** Öffentliche Zeile. Liefert, wer sie sehen darf. */
  say(id: string, channel: 'here' | 'all', text: string, now: number): { line: ChatLine; to: string[] } {
    const w = this.get(id), line: ChatLine = { id: ++this.serial, channel, from: { id, name: w.name }, text: mild(text), at: now }, log = channel === 'all' ? this.all : w.room.lines;
    log.push(line); if (log.length > 30) log.shift();
    w.said.push(text); if (w.said.length > 20) w.said.shift();
    return { line, to: [...(channel === 'all' ? this.people : w.room.members).values()].filter((o) => !o.walls.has(id)).map((o) => o.id) };
  }
}
