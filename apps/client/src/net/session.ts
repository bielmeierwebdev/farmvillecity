import { io, type Socket } from 'socket.io-client';
import { type GroupAction, type GroupInput, FEST_GOALS, festAt, introOpen, mergePatch, type ItemId, type Ack, type Action, type Avatar, type ClientEvents, type Entered, type Face, type FarmState, type Goto, type Move, type Patch, type Reply, type ServerEvents } from '@fl/shared';
import { emit, peers } from '../bus';
import { sfx } from '../game/sfx';
import { get, now, set, setClock, toast } from '../store';

const KEY = 'fl_token';
let socket: Socket<ServerEvents, ClientEvents>;
export const farmKey = () => localStorage.getItem(KEY);

type WithAck = { [E in keyof ClientEvents]: Parameters<ClientEvents[E]> extends [...unknown[], Ack<never>] ? E : never }[keyof ClientEvents];
type In<E extends WithAck> = Parameters<ClientEvents[E]> extends [...infer A, unknown] ? A : never;
type Out<E extends WithAck> = Parameters<ClientEvents[E]> extends [...unknown[], (r: Reply<infer T>) => void] ? T : never;
/** Schickt eine Anfrage, gleicht die Serverzeit ab und meldet Fehler. Ohne Erfolg kommt `undefined`. */
function request<E extends WithAck>(quiet: boolean, ev: E, ...a: In<E>): Promise<Out<E> | undefined> {
  return new Promise((resolve) => {
    if (!socket.connected) { if (!quiet) toast('Keine Verbindung. Ich versuche es weiter.', { bad: true }); resolve(undefined); return; }
    const t0 = Date.now(), timer = setTimeout(() => { if (!quiet) toast('Der Server antwortet nicht.', { bad: true }); resolve(undefined); }, 8000);
    const ack = (r: Reply<Out<E>>) => {
      clearTimeout(timer);
      if (r.time) setClock(r.time, (Date.now() - t0) / 2);
      if (r.ok) resolve(r.data);
      else { if (!quiet) { toast(r.error, { bad: true }); sfx('bad'); } resolve(undefined); }
    };
    (socket as unknown as { emit: (ev: string, ...x: unknown[]) => void }).emit(ev, ...a, ack);
  });
}
export const ask = <E extends WithAck>(ev: E, ...a: In<E>) => request(false, ev, ...a);
/** Wie `ask`, meldet Fehler aber nicht. Für Abfragen im Hintergrund. */
export const peek = <E extends WithAck>(ev: E, ...a: In<E>) => request(true, ev, ...a);
export const done = async <E extends WithAck>(ev: E, ...a: In<E>) => (await ask(ev, ...a)) !== undefined;

function apply(p: Patch) {
  const s = get().state;
  if (!s) return;
  set({ state: mergePatch(s, p) });
  if (p.gains?.length) emit('gains', p.gains);
}
/** Führt eine Aktion auf dem Server aus und liefert, was sich geändert hat. */
export async function send(a: Action): Promise<Patch | undefined> {
  emit('flush'); // Der Server muss wissen, wo die Figur steht
  const p = await ask('action', a);
  if (p) apply(p);
  return p;
}
/** Handel: ausführen, Änderungen übernehmen und die Angebote neu laden. */
export async function deal<E extends 'market:sell' | 'deal:trade' | 'deal:gift' | 'deal:accept' | 'deal:decline' | 'deal:cancel'>(ev: E, ...a: In<E>): Promise<boolean> {
  const r = await ask(ev, ...a) as Patch | null | undefined;
  if (r) apply(r);
  const deals = await peek('deal:list'); if (deals) set({ deals });
  return r !== undefined;
}
export const act = async (a: Action) => !!(await send(a));
export async function help(x: number, y: number) { emit('flush'); const p = await ask('farm:help', { x, y }); if (p) apply(p); return !!p; }

// ---------- Feste ----------
export async function loadFest() { const f = await peek('fest:get'); if (f !== undefined) set({ fest: f }); }
export async function giveFest(item: ItemId, qty: number) { emit('flush'); const r = await ask('fest:give', { item, qty }); if (r) { apply(r.patch); set({ fest: r.fest }); } return !!r; }
export async function claimFest(step: number) { emit('flush'); const p = await ask('fest:claim', step); if (p) apply(p); return !!p; }

// ---------- Bootsfahrt ----------
/** Kutter mieten und ablegen. */
export async function setSail() { if (!(await act({ type: 'sail' }))) return false; emit('travel', { to: 'sea' }); return true; }
/** Bei einem Freund zusteigen und den Anteil zahlen. */
export async function joinBoat(host: string) { emit('flush'); const p = await ask('boat:board', host); if (!p) return false; apply(p); emit('travel', { to: 'sea' }); return true; }

// ---------- Gruppe ----------
/** Holt den Verlauf des Gruppenchats und ersetzt, was davon schon da ist. */
export async function loadGroupLines() { const l = await peek('group:lines'); if (l) set((s) => ({ chat: [...s.chat.filter((e) => e.channel !== 'group'), ...l].sort((a, b) => a.id - b.id) })); }
export const groupAct = (a: GroupAction) => done('group:act', a);
export async function foundGroup(input: GroupInput) { const p = await ask('group:found', input); if (p) apply(p); return !!p; }
export async function claimGroup() { const p = await ask('group:claim'); if (p) apply(p); return !!p; }

async function begin(state: FarmState, token?: string) {
  if (token) localStorage.setItem(KEY, token);
  const again = get().phase === 'play';
  set({ state, phase: 'play', ...(!again && introOpen(state.player) ? { intro: 'film' as const } : {}) });
  if (again) emit('rejoin');
  const [social, deals, group] = await Promise.all([peek('social:get'), peek('deal:list'), peek('group:get'), loadFest(), loadGroupLines()]); if (group) set({ group }); if (social) set({ social }); if (deals) set({ deals });
}
async function resume(token: string) {
  const state = await peek('session:resume', token);
  if (state === undefined) return;
  if (state) void begin(state); else set({ phase: 'create' });
  return !!state;
}
export function connect() {
  socket = io({ transports: ['websocket'] });
  socket.on('connect', () => {
    set({ online: true });
    const token = farmKey();
    if (token) void resume(token); else set({ phase: 'create' });
  });
  socket.on('disconnect', () => set({ online: false, sleep: null }));
  socket.on('world:clock', (c) => setClock(c));
  socket.on('day:new', ({ patch, report }) => {
    const bed = get().bed; apply(patch); set((s) => ({ sleep: { since: s.sleep?.since ?? Date.now(), report }, panel: null, phone: null, talk: null }));
    if (report.faint || !bed) emit('travel', { to: 'house' });
  });
  socket.on('session:replaced', () => { set({ phase: 'replaced' }); socket.disconnect(); });
  // ---------- Mitspieler ----------
  socket.on('world:join', (p) => { peers.set(p.id, p); emit('join', p); });
  socket.on('world:leave', (id) => { peers.delete(id); emit('leave', id); });
  socket.on('world:moves', (list) => { for (const [id, x, y, dir, anim] of list) { const p = peers.get(id); if (p) Object.assign(p, { x, y, dir, anim }); } emit('moves', list); });
  socket.on('world:mood', (m) => emit('peerMood', m));
  socket.on('world:look', (m) => { const p = peers.get(m.id); if (p) { Object.assign(p, m); emit('look', m); } });
  socket.on('world:fix', (p) => emit('fix', p));
  socket.on('world:home', (why) => { toast(why); emit('travel', { to: 'home' }); });
  socket.on('boat:ashore', (why) => { if (get().area !== 'sea') return; toast(why, { icon: 'boat' }); emit('travel', { to: 'beach' }); });
  socket.on('boat:news', ({ patch, text }) => { apply(patch); toast(text, { icon: 'boat' }); sfx('coin'); });
  socket.on('world:farm', (p) => set((s) => { if (!s.visit || s.visit.house) return {}; const m = mergePatch({ ...s.state!, objects: s.visit.objects, plots: s.visit.plots, animals: s.visit.animals, jobs: s.visit.jobs }, p); return { visit: { ...s.visit, objects: m.objects, plots: m.plots, animals: m.animals, jobs: m.jobs } }; }));
  socket.on('world:house', (h) => set((s) => (s.visit?.house ? { visit: { ...s.visit, house: h } } : {})));
  socket.on('world:play', (p) => emit('play', p));
  socket.on('deal:news', ({ patch, text, kind, deals }) => { set({ deals }); if (patch) apply(patch); toast(text, { icon: kind === 'market' ? 'coin' : kind }); sfx('msg'); });
  socket.on('world:bite', (b) => emit('bite', b));
  socket.on('group', (group, news) => {
    const was = get().group?.mine?.id; set((s) => ({ group, chat: group.mine?.id === was ? s.chat : s.chat.filter((l) => l.channel !== 'group') }));
    if (group.mine && group.mine.id !== was) void loadGroupLines();
    if (news) { toast(news, { icon: 'group' }); sfx('msg'); }
  });
  socket.on('farm:patch', ({ patch, by }) => { apply(patch); toast(`${by} gießt auf deiner Farm.`, { icon: 'can' }); });
  socket.on('fest:news', ({ by, ...f }) => {
    const old = get().fest, was = old?.key === f.key ? old.points : 0; if (f.points < was) return;
    set({ fest: f }); const step = FEST_GOALS.findLastIndex((g) => was < g.points && f.points >= g.points);
    if (old && step >= 0) { toast(`${festAt(now())?.def.name ?? 'Fest'}: ${by} hat die ${step + 1}. Stufe des Dorfziels voll gemacht!`, { icon: 'fest' }); sfx('level'); }
  });
  // ---------- Chat und Freunde ----------
  socket.on('chat:line', (l) => { set((s) => ({ chat: [...s.chat.slice(-159), l] })); if (l.channel === 'here') emit('say', { id: l.from.id, text: l.text }); });
  socket.on('social', (social) => set((s) => {
    const old = new Set(s.social?.incoming.map((p) => p.id)), fresh = s.social && social.incoming.find((p) => !old.has(p.id)), bad = new Set(social.blocked.map((b) => b.id));
    if (fresh) setTimeout(() => { toast(`${fresh.name} möchte mit dir befreundet sein.`, { icon: 'friends' }); sfx('msg'); });
    return { social, chat: s.chat.filter((l) => !bad.has(l.from.id)) };
  }));
  socket.on('friend:state', (f) => set((s) => {
    const was = s.social?.friends.find((e) => e.id === f.id); if (!s.social || !was) return {};
    if (f.online && !was.online) setTimeout(() => toast(`${was.name} ist jetzt da.`, { icon: 'friends' }));
    return { social: { ...s.social, friends: s.social.friends.map((e) => (e.id === f.id ? { ...e, ...f } : e)).sort((a, b) => Number(b.online) - Number(a.online) || a.name.localeCompare(b.name, 'de')) } };
  }));
  socket.on('msg:new', (m) => {
    const open = get().thread === m.from && get().phone === 'messages';
    set((s) => ({ threads: s.threads[m.from] ? { ...s.threads, [m.from]: [...s.threads[m.from], m] } : s.threads, social: s.social && { ...s.social, friends: s.social.friends.map((f) => (f.id === m.from ? { ...f, lastAt: m.at, unread: open ? 0 : f.unread + 1 } : f)) } }));
    sfx('msg');
    if (open) void peek('msg:read', m.from); else toast(`${m.name}: ${m.text.length > 40 ? `${m.text.slice(0, 40)} …` : m.text}`, { icon: 'messages' });
  });
}
// ---------- Schlafen ----------
/** Bis zum Morgen schlafen. */
export async function fallAsleep() { emit('flush'); set({ panel: null, sleep: { since: Date.now(), report: null } }); if (!(await done('world:sleep'))) set({ sleep: null }); }
/** Hält die Zeit auf der Farm an oder lässt sie weiterlaufen. */
export function pauseTime(on: boolean) { if (get().clock.paused !== on) set({ clock: { base: now(), at: Date.now(), paused: on } }); if (socket?.connected) socket.emit('world:pause', on); }
// ---------- Gebiete ----------
export async function enterWorld(to: Goto): Promise<Entered | undefined> {
  const e = await ask('world:enter', to);
  if (e) { peers.clear(); for (const p of e.peers) peers.set(p.id, p); set((s) => ({ chat: [...s.chat.filter((l) => l.channel === 'group'), ...e.lines].sort((a, b) => a.id - b.id) })); }
  return e;
}
export const sendMove = (m: Move) => { if (socket.connected) socket.volatile.emit('world:move', m); };
export const sendMood = (face: Face, ms: number) => { if (socket.connected) socket.emit('world:mood', { face, ms }); };

// ---------- Konto ----------
export async function createFarm(name: string, avatar: Avatar) { const r = await ask('session:create', { name, avatar }); if (r) await begin(r.state, r.token); }
export async function openWithKey(token: string) {
  if (await resume(token.trim())) localStorage.setItem(KEY, token.trim());
  else toast('Zu diesem Schlüssel gibt es keine Farm.', { bad: true });
}
export async function login(email: string, password: string) { const r = await ask('account:login', { email, password }); if (r) await begin(r.state, r.token); }
export async function recover(email: string, code: string, password: string) { const r = await ask('account:recover', { email, code, password }); if (r) { set({ recovery: r.code }); await begin(r.state, r.token); } }
export async function register(email: string, password: string) {
  const r = await ask('account:register', { email, password });
  if (r) set((s) => ({ recovery: r.code, social: s.social && { ...s.social, me: r.me } }));
  return !!r;
}
/** Löscht den Spielstand und lädt die frische Farm. */
export async function restartFarm() { const ok = await done('farm:restart', true); if (ok) location.reload(); return ok; }
export async function logout() { if (await done('account:logout')) { localStorage.removeItem(KEY); location.reload(); } }

// ---------- Nachrichten ----------
export async function openThread(id: string) {
  set({ thread: id, phone: 'messages' });
  const list = await ask('msg:thread', id);
  if (list) set((s) => ({ threads: { ...s.threads, [id]: list } }));
  void peek('msg:read', id);
  set((s) => ({ social: s.social && { ...s.social, friends: s.social.friends.map((f) => (f.id === id ? { ...f, unread: 0 } : f)) } }));
}
export async function write(to: string, text: string) {
  const m = await ask('msg:send', { to, text });
  if (m) set((s) => ({ threads: { ...s.threads, [to]: [...(s.threads[to] ?? []), m] }, social: s.social && { ...s.social, friends: s.social.friends.map((f) => (f.id === to ? { ...f, lastAt: m.at } : f)) } }));
  return !!m;
}
// ---------- Fotos ----------
export async function loadPhotos() { const photos = await ask('photo:list'); if (photos) set({ photos }); }
export async function savePhoto(data: string) {
  const r = await ask('photo:save', data);
  if (!r) return false;
  apply(r.patch);
  set((s) => ({ photos: s.photos ? [...s.photos, r.photo] : null }));
  return true;
}
export async function deletePhoto(id: string) { if (await done('photo:delete', id)) set((s) => ({ photos: s.photos?.filter((p) => p.id !== id) ?? null })); }
export async function sharePhoto(id: string, shared: boolean) { if (await done('photo:share', { id, shared })) set((s) => ({ photos: s.photos?.map((p) => (p.id === id ? { ...p, shared } : p)) ?? null })); }
