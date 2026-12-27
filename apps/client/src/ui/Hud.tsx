import { useState } from 'react';
import { storyOf, festAt, FESTS, activeFavors, activeQuests, CROP_IDS, NPCS, CROPS, itemName, FACES, gameTime, levelOf, objectDef, OBJECTS, SEASON_NAMES, seedId, WEATHER_NAMES, weatherOf, xpForLevel, type FavorDef, type ItemId, type ObjectKind, type QuestView } from '@fl/shared';
import { emit } from '../bus';
import { sfx } from '../game/sfx';
import { act } from '../net/session';
import { atHome, inMyHouse, set, setTool, toast, useStore, type Tool } from '../store';
import { AvatarView, Bar, Btn, Icon, useNow, WorldSprite } from './bits';
import { AtSea } from './Boat';
import { Bed } from './Sleep';
import { Chat } from './Chat';
import { num, two } from './format';
import { readyTrophies } from './Goals';
import { HouseArea } from './House';
import { StoryRow } from './Story';
import { showMessages, useAsks, useUnread } from './Friends';
import { useOffers } from './Market';
import { MiniMap } from './MiniMap';

export function Hud() {
  const farm = useStore(atHome), house = useStore(inMyHouse);
  return <div className="hud"><PlayerCard /><Clock /><SideMenu /><Quests /><Visiting /><AtSea /><Fishing /><Bed /><Chat />{farm && <ToolArea />}{house && <HouseArea />}<div className="corner"><ToMe /><Feelings /><div className="minimap panel"><MiniMap scale={1} /></div><PhoneButton /></div></div>;
}
/** Hinweis während eines Farmbesuchs, mit Rückweg. */
function Visiting() {
  const v = useStore((s) => s.visit), friend = useStore((s) => !!s.social?.friends.some((f) => f.id === s.visit?.id));
  return v && <div className="visiting panel"><span><b>{v.house ? `Im Haus von ${v.name}` : `Zu Besuch bei ${v.name}`}</b>{v.house ? <small>Setz dich und probier alles aus.</small> : friend && <small>Trockene Felder darfst du gießen.</small>}</span>{v.house && <Btn onClick={() => emit('travel', { to: 'visit', id: v.id, door: true })}>Hinaus</Btn>}<Btn color="green" onClick={() => emit('travel', { to: 'home' })}><Icon n="home" />Nach Hause</Btn></div>;
}
/** Hinweis beim Angeln. Auf dem Touchscreen zugleich der Knopf zum Ziehen. */
function Fishing() {
  const f = useStore((s) => s.fishing);
  return f && <button type="button" className={`fishing panel ${f}`} onClick={() => emit('reel')}><Icon n="fish" s={48} /><span><b>{f === 'bite' ? 'Jetzt ziehen!' : 'Die Angel ist im Wasser'}</b><small>{f === 'bite' ? 'Tippen oder Leertaste' : 'Warte, bis der Schwimmer taucht.'}</small></span></button>;
}
function PlayerCard() {
  const p = useStore((s) => s.state!.player), l = levelOf(p.xp), a = xpForLevel(l), b = xpForLevel(l + 1);
  return (
    <div className="card-player panel">
      <button type="button" className="face" onClick={() => set({ phone: 'profile' })} aria-label="Profil öffnen"><AvatarView avatar={p.avatar} crop="head" scale={2} /></button>
      <div className="who">
        <div className="name"><b>{p.name}</b><span className="lvl">Stufe {l}</span></div>
        <Bar v={p.xp - a} max={b - a} label="Erfahrung" /><small>{num(p.xp - a)} / {num(b - a)} EP</small>
        <div className="money"><span title="Münzen"><Icon n="coin" alt="Münzen" />{num(p.coins)}</span><span title="Sonnentaler"><Icon n="gem" alt="Sonnentaler" />{num(p.gems)}</span>{p.life.marks > 0 && <span title="Festmarken"><Icon n="marks" alt="Festmarken" />{num(p.life.marks)}</span>}</div>
      </div>
    </div>
  );
}
function Clock() {
  const t = useNow(500), g = gameTime(t), w = weatherOf(g.dayIndex), night = g.hour >= 21 || g.hour < 6;
  return <button type="button" className="clock panel" onClick={() => set({ phone: 'calendar' })} aria-label="Kalender öffnen"><Icon n={night && w === 'sun' ? 'moon' : w} s={48} alt={WEATHER_NAMES[w]} /><span><b>{two(g.hour)}:{two(g.minute - (g.minute % 10))}</b><small>{g.day}. {SEASON_NAMES[g.season]}, Jahr {g.year}</small></span></button>;
}
function SideMenu() {
  const home = useStore(atHome), indoors = useStore(inMyHouse), unread = useUnread(), asks = useAsks(), offers = useOffers();
  const items: [string, string, () => void, number?][] = [['home', home ? 'Kamera zu mir' : 'Meine Farm', () => (home ? emit('center') : emit('travel', { to: 'home', door: indoors }))], ['friends', 'Kontakte', () => set({ phone: 'contacts', contacts: asks ? 'friends' : 'folk' }), asks], ['messages', 'Post', showMessages, unread], ['market', 'Marktplatz', () => set({ phone: 'market', ...(offers ? { marketTab: 'deals' as const } : {}) }), offers], ['shop', 'Hofladen', () => set({ panel: 'shop', shopTab: 'seeds' })], ['storage', 'Lager', () => set({ panel: 'storage' })], ['settings', 'Einstellungen', () => set({ panel: 'settings' })]];
  return <nav className="side">{items.map(([i, l, f, n]) => <button key={i} type="button" className="slot" title={l} aria-label={l} onClick={() => { sfx('click'); f(); }}><Icon n={i} s={48} />{!!n && <i className="badge">{n}</i>}</button>)}</nav>;
}
export function QuestRow({ q }: { q: QuestView }) {
  const [busy, setBusy] = useState(false);
  return (
    <li className={`quest ${q.claimed ? 'claimed' : ''}`}>
      <b>{q.def.title}</b><p>{q.def.text}</p>
      <div className="qbar"><Bar v={q.count} max={q.def.goal} color="#7dbb4e" label={q.def.title} /><small>{q.count}/{q.def.goal}</small></div>
      <div className="qfoot"><span className="reward">{q.def.coins && <><Icon n="coin" />{q.def.coins}</>}{q.def.gems && <><Icon n="gem" />{q.def.gems}</>}{q.def.marks && <><Icon n="marks" />{q.def.marks}</>}<Icon n="xp" />{q.def.xp}</span>
        {q.claimed ? <Icon n="check" alt="Erledigt" /> : q.done && <Btn color="green" disabled={busy} onClick={async () => { setBusy(true); if (await act({ type: 'claim', quest: q.def.id })) sfx('coin'); setBusy(false); }}>Abholen</Btn>}</div>
    </li>
  );
}
/** Angenommener Auftrag aus dem Dorf mit Fortschritt je Ware. */
export function FavorRow({ f }: { f: FavorDef }) {
  const inv = useStore((s) => s.state!.inventory), items = Object.entries(f.items ?? {}) as [ItemId, number][], ready = items.length > 0 && items.every(([i, n]) => (inv[i] ?? 0) >= n);
  return (
    <li className="quest"><b>{f.title}</b><p>{f.visit ? `Geh zu ${NPCS[f.visit].name} und richte es aus.` : ready ? `Bring alles zu ${NPCS[f.npc].name}.` : `Für ${NPCS[f.npc].name}: ${items.map(([i, n]) => `${n} ${itemName(i)}`).join(' und ')}`}</p>
      {items.map(([i, n]) => <div key={i} className="qbar"><Icon n={i} /><Bar v={Math.min(n, inv[i] ?? 0)} max={n} color="#e8708a" label={itemName(i)} /><small>{Math.min(n, inv[i] ?? 0)}/{n}</small></div>)}
      <div className="qfoot"><span className="reward">{f.coins && <><Icon n="coin" />{f.coins}</>}{f.gems && <><Icon n="gem" />{f.gems}</>}<Icon n="xp" />{f.xp}<Icon n="heart" />{f.points}</span><Btn onClick={() => { set({ phone: null }); emit('visit', f.visit ?? f.npc); }}>Hingehen</Btn></div></li>
  );
}
function Quests() {
  const favors = activeFavors(useStore((s) => s.state!.bonds));
  const p = useStore((s) => s.state!.player), t = useNow(5000), [open, setOpen] = useState(innerWidth > 820);
  const tale = storyOf(p), all = activeQuests(p, t), list = all.filter((q) => !q.claimed), ready = list.filter((q) => q.done).length, show = [...list.filter((q) => q.done), ...list.filter((q) => !q.done)].slice(0, 3 - Math.min(2, (favors.length ? 1 : 0) + (tale?.open ? 1 : 0)));
  return (
    <aside className={`quests panel ${open ? '' : 'shut'}`}>
      <button type="button" className="qhead" aria-expanded={open} onClick={() => { sfx('click'); setOpen(!open); }}><Icon n="tasks" /><b>Aufgaben</b>{ready > 0 && <i className="badge">{ready}</i>}</button>
      {open && <><ul>{tale?.open && <StoryRow />}{favors.slice(0, tale?.open ? 1 : 2).map((f) => <FavorRow key={f.id} f={f} />)}{show.map((q) => <QuestRow key={q.def.id} q={q} />)}</ul>{!show.length && !favors.length && !tale?.open && <p>Für heute ist alles geschafft.</p>}<button type="button" className="link" onClick={() => set({ phone: 'tasks' })}>Alle Aufgaben ansehen</button></>}
    </aside>
  );
}
const TOOLS: [Tool, string, string][] = [['hand', 'hand', 'Hand'], ['hoe', 'hoe', 'Hacke'], ['seeds', 'seeds', 'Saatgut'], ['can', 'can', 'Gießkanne'], ['sickle', 'sickle', 'Sichel'], ['basket', 'basket', 'Erntekorb'], ['deco', 'deco', 'Dekoration']];
function ToolArea() {
  const tool = useStore((s) => s.tool), seed = useStore((s) => s.seed);
  return (
    <div className="toolarea">
      {tool === 'seeds' && <Seeds />}{tool === 'deco' && <DecoBar />}
      <div className="tools panel">{TOOLS.map(([id, icon, label], i) => <button key={id} type="button" className={`slot ${tool === id ? 'on' : ''}`} title={`${label} (${i + 1})`} aria-label={label} aria-pressed={tool === id} onClick={() => { sfx('click'); setTool(id); }}><Icon n={id === 'seeds' ? seedId(seed) : icon} s={48} /><kbd>{i + 1}</kbd></button>)}</div>
    </div>
  );
}
function Seeds() {
  const inv = useStore((s) => s.state!.inventory), l = levelOf(useStore((s) => s.state!.player.xp)), seed = useStore((s) => s.seed);
  return (
    <div className="tray panel">
      {CROP_IDS.map((c) => {
        const d = CROPS[c], n = inv[seedId(c)] ?? 0, locked = l < d.level;
        return <button key={c} type="button" className={`slot ${seed === c ? 'on' : ''} ${locked ? 'locked' : ''}`} title={locked ? `${d.name}: ab Stufe ${d.level}` : `${d.name}: ${n} Samen, ${d.minutes} Min.`} aria-label={d.name} onClick={() => { if (locked) toast(`${d.name} gibt es ab Stufe ${d.level}.`, { bad: true }); else { sfx('click'); set({ seed: c }); if (!n) toast(`Kein Saatgut für ${d.name}. Du bekommst es im Hofladen.`); } }}><Icon n={c} s={48} /><i className="qty">{locked ? `St. ${d.level}` : n}</i></button>;
      })}
      <Btn color="green" onClick={() => set({ panel: 'shop', shopTab: 'seeds' })}>Kaufen</Btn>
    </div>
  );
}
const frameFor = (k: ObjectKind) => ({ path_dirt: 'path_dirt.0', path_stone: 'path_stone.0', path_brick: 'path_brick.0', fence: 'fence.10', gate: 'gate.x', oak: 'oak.summer.0', apple: 'apple.autumn.0', birch: 'birch.summer.0', pine: 'pine.spring.0', bush: 'bush.summer', hydrangea: 'hydrangea.summer', planter: 'planter.summer', flowers_red: 'flowers_red.summer', flowers_yellow: 'flowers_yellow.summer', flowers_blue: 'flowers_blue.summer', rock: 'rock.spring', bench: 'bench.0' } as Partial<Record<ObjectKind, string>>)[k] ?? k;
const CATS = [['path', 'Wege'], ['fence', 'Zäune'], ['plant', 'Pflanzen'], ['decor', 'Deko'], ['yard', 'Hof'], ['fest', 'Feste']] as const;
function DecoBar() {
  const fest = festAt(useNow(10_000)), deco = useStore((s) => s.deco), sel = useStore((s) => (s.selected ? s.state!.objects[s.selected] : undefined)), p = useStore((s) => s.state!.player), [cat, setCat] = useState<string>('plant');
  if (deco) {
    const d = objectDef(deco.kind);
    return <div className="tray panel info"><WorldSprite frame={frameFor(deco.kind)} size={48} /><span><b>{d.name}</b><small>{deco.moveId ? 'Tippe auf den neuen Platz.' : 'Tippe auf eine freie Stelle.'}</small></span>{(d.rots ?? 1) > 1 && <Btn title="Drehen (R)" onClick={() => set({ deco: { ...deco, rot: (deco.rot + 1) % 2 } })}><Icon n="turn" /></Btn>}<Btn onClick={() => set({ deco: null, selected: null })}>Fertig</Btn></div>;
  }
  if (sel) {
    const d = objectDef(sel.kind), rotate = () => void act({ type: 'move', id: sel.id, x: sel.x, y: sel.y, rot: (sel.rot + 1) % 2 }), back = d.gems ? Math.floor(d.gems / 2) : Math.floor((d.price ?? 0) / 2);
    return <div className="tray panel info"><WorldSprite frame={frameFor(sel.kind)} size={48} /><b>{d.name}</b><Btn onClick={() => set({ deco: { kind: sel.kind, rot: sel.rot, moveId: sel.id } })}><Icon n="move" />Verschieben</Btn>{(d.rots ?? 1) > 1 && <Btn onClick={rotate}><Icon n="turn" />Drehen</Btn>}{(d.use === 'stable' || d.use === 'work') && <small>Zum Abreißen muss es leer sein.</small>}{d.category !== 'building' && <Btn color="red" onClick={async () => { if (await act({ type: 'remove', id: sel.id })) { sfx('coin'); set({ selected: null }); } }}><Icon n="remove" />{d.marks ? 'Ohne Erstattung wegräumen' : <>Verkaufen für {back} <Icon n={d.gems ? 'gem' : 'coin'} /></>}</Btn>}<Btn onClick={() => set({ selected: null })}>Zurück</Btn></div>;
  }
  const kinds = (Object.keys(OBJECTS) as ObjectKind[]).filter((k) => (objectDef(k).fest ? 'fest' : objectDef(k).category) === cat);
  return (
    <div className="tray panel catalog">
      <div className="tabs">{CATS.map(([id, l]) => <button key={id} type="button" className={cat === id ? 'on' : ''} onClick={() => { sfx('click'); setCat(id); }}>{l}</button>)}<small>Tippe auf etwas in der Farm, um es zu verschieben.</small></div>
      <div className="goods">{kinds.map((k) => { const d = objectDef(k), off = !!d.fest && fest?.season !== d.fest, poor = d.marks ? p.life.marks < d.marks : d.gems ? p.gems < d.gems : p.coins < (d.price ?? 0), locked = levelOf(p.xp) < (d.level ?? 1); return <button key={k} type="button" className={`good ${poor || locked || off ? 'poor' : ''}`} title={d.name} onClick={() => { if (locked) { toast(`${d.name} gibt es ab Stufe ${d.level}.`, { bad: true }); return; } if (off) { toast(`${d.name} gibt es nur beim ${FESTS[d.fest!].name}.`, { bad: true }); return; } if (poor) { toast(d.marks ? 'Dafür reichen deine Festmarken nicht.' : d.gems ? 'Dafür reichen deine Sonnentaler nicht.' : 'Dafür reichen deine Münzen nicht.', { bad: true }); return; } sfx('click'); set({ deco: { kind: k, rot: 0 } }); }}><WorldSprite frame={frameFor(k)} size={56} /><span>{d.name}</span><em>{locked ? <><Icon n="lock" />Stufe {d.level}</> : <><Icon n={d.marks ? 'marks' : d.gems ? 'gem' : 'coin'} />{d.marks ?? d.gems ?? d.price}</>}</em></button>; })}</div>
    </div>
  );
}
export function MoodButtons({ ms }: { ms: number }) {
  const a = useStore((s) => s.state!.player.avatar);
  return <>{FACES.map(([f, l]) => <button key={f} type="button" className="slot" title={l} aria-label={l} onClick={() => { sfx('click'); emit('mood', { face: f, ms }); }}><AvatarView avatar={a} face={f} crop="face" scale={2} /></button>)}</>;
}
/** Winken und Mimik zeigen. */
function Feelings() {
  const [open, setOpen] = useState(false), a = useStore((s) => s.state!.player.avatar);
  return (
    <div className="feelings">
      {open && <div className="panel moods"><button type="button" className="slot" title="Winken (Q)" aria-label="Winken" onClick={() => emit('wave')}><Icon n="wave" s={48} /></button><MoodButtons ms={6000} /></div>}
      <button type="button" className="slot" title="Gefühle zeigen" aria-label="Gefühle zeigen" aria-expanded={open} onClick={() => { sfx('click'); setOpen(!open); }}><AvatarView avatar={a} face="laugh" crop="face" scale={2} /></button>
    </div>
  );
}
function PhoneButton() {
  const st = useStore((s) => s.state!), t = useNow(5000), n = activeQuests(st.player, t).filter((q) => q.done && !q.claimed).length + readyTrophies(st) + useUnread() + useAsks() + useOffers();
  return <button type="button" className="phonebtn" title="Smartphone" aria-label="Smartphone öffnen" onClick={() => { sfx('phone'); set({ phone: 'home' }); }}><Icon n="phone" s={72} />{n > 0 && <i className="badge">{n}</i>}</button>;
}
/** Erscheint, sobald die Kamera verschoben ist, und bringt sie zurück zur Figur. */
function ToMe() {
  const panned = useStore((s) => s.panned);
  return panned && <div className="tome"><Btn title="Kamera zurück zu deiner Figur" onClick={() => emit('center')}><Icon n="profile" />Zu mir</Btn></div>;
}
