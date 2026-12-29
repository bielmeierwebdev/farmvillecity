import { useState, type CSSProperties } from 'react';
import { energyOf, maxEnergy, CROP_IDS, CROPS, FACES, farmYear, gameTime, SEASON_NAMES, rateFarm, seedId, WEATHER_NAMES, weatherOf, type ObjectKind, TIER_LABEL, tierOf, TOOLS as KIT, type ToolId } from '@fl/shared';
import { emit } from '../bus';
import { sfx } from '../game/sfx';
import { atHome, inMyHouse, outdoors, set, setTool, toast, useStore, type Tool } from '../store';
import { AvatarView, Btn, Icon, useNow } from './bits';
import { AtSea, InMine } from './Boat';
import { Bed, ToBed } from './Sleep';
import { FeastBar } from './Feast';
import { GuideBar, useGuide } from './Guide';
import { Chat } from './Chat';
import { BeastMenu, InHand } from './Bag';
import { DecoBar } from './Design';
import { num, two } from './format';
import { readyTrophies, Stars } from './Goals';
import { HouseArea } from './House';
import { toolIcon } from './Smithy';
import { showMessages, useAsks, useUnread } from './Friends';
import { useOffers } from './Market';
import { Fight } from './Fight';
import { BuffBadge } from './Kitchen';
import { KinMenu, Saddle } from './Family';
import { MiniMap } from './MiniMap';

export function Hud() {
  const farm = useStore(atHome), out = useStore(outdoors), house = useStore(inMyHouse), pit = useStore((s) => s.area === 'mine');
  return <div className="hud"><PlayerCard /><Clock /><ToBed /><BuffBadge /><SideMenu /><Visiting /><AtSea /><InMine /><FeastBar /><GuideBar /><Fishing /><Fight /><InHand /><BeastMenu /><KinMenu /><Saddle /><Energy /><Bed /><Chat />{farm && <ToolArea list={TOOLS} />}{out && <ToolArea list={pit ? OUTSIDE.filter((t) => t[0] === 'hand' || t[0] === 'pick') : OUTSIDE} />}{house && <HouseArea />}<div className="corner"><ToMe /><Feelings /><div className="minimap panel"><MiniMap scale={1} /></div><PhoneButton /></div></div>;
}
/** Hinweis während eines Farmbesuchs, mit Rückweg. */
function Visiting() {
  const v = useStore((s) => s.visit), friend = useStore((s) => !!s.social?.friends.some((f) => f.id === s.visit?.id));
  return v && <div className="visiting panel"><span><b>{v.house ? `Im Haus von ${v.name}` : `Zu Besuch bei ${v.name}`}</b>{v.house ? <small>Setz dich und probier alles aus.</small> : friend && <small>Trockene Felder darfst du gießen.</small>}</span>{v.house && <Btn onClick={() => emit('travel', { to: 'visit', id: v.id, door: true })}>Hinaus</Btn>}<Btn color="green" onClick={() => emit('travel', { to: 'home' })}><Icon n="home" />Nach Hause</Btn></div>;
}
/** Hinweis beim Angeln. Auf dem Touchscreen zugleich der Knopf zum Ziehen. */
function Fishing() {
  const f = useStore((s) => (s.fight ? null : s.fishing));
  return f && <button type="button" className={`fishing panel ${f}`} onClick={() => emit('reel')}><Icon n="fish" s={48} /><span><b>{f === 'bite' ? 'Jetzt ziehen!' : 'Die Angel ist im Wasser'}</b><small>{f === 'bite' ? 'Tippen oder Leertaste' : 'Warte, bis der Schwimmer taucht.'}</small></span></button>;
}
/** Ausdauer. Wer müde ist, isst etwas oder geht schlafen. */
function Energy() {
  const p = useStore((s) => s.state!.player), e = energyOf(p), max = maxEnergy(p), low = e / max;
  return <button type="button" className={`energy panel ${low < 0.2 ? 'low' : ''}`} title={`Ausdauer: ${e} von ${max}`} aria-label={`Ausdauer ${e} von ${max}. Rucksack öffnen`} onClick={() => { sfx('click'); set({ panel: 'storage' }); }}><i style={{ height: `${low * 100}%`, background: low > 0.5 ? '#7dbb4e' : low > 0.2 ? '#e8b24a' : '#e0635a' }} /><b>A</b></button>;
}
function PlayerCard() {
  const p = useStore((s) => s.state!.player), rating = rateFarm(useStore((s) => s.state!));
  return (
    <div className="card-player panel">
      <button type="button" className="face" onClick={() => set({ phone: 'profile' })} aria-label="Profil öffnen"><AvatarView avatar={p.avatar} crop="head" /></button>
      <div className="who">
        <div className="name"><b>{p.name}</b></div>
        <small className="rank">{p.life.title ?? 'Farm im Aufbau'}<Stars n={rating.stars} /></small>
        <div className="money"><span title="Münzen"><Icon n="coin" alt="Münzen" />{num(p.coins)}</span><span title="Sonnentaler"><Icon n="gem" alt="Sonnentaler" />{num(p.gems)}</span>{p.life.marks > 0 && <span title="Festmarken"><Icon n="marks" alt="Festmarken" />{num(p.life.marks)}</span>}</div>
      </div>
    </div>
  );
}
function Clock() {
  const t = useNow(500), g = gameTime(t), w = weatherOf(g.dayIndex), night = g.hour >= 21 || g.hour < 6, since = useStore((s) => s.state!.player.createdAt);
  return <button type="button" className="clock panel" onClick={() => set({ phone: 'calendar' })} aria-label="Kalender öffnen"><Icon n={night && w === 'sun' ? 'moon' : w} s={48} alt={WEATHER_NAMES[w]} /><span><b>{two(g.hour)}:{two(g.minute - (g.minute % 10))}</b><small>{g.day}. {SEASON_NAMES[g.season]}, Jahr {farmYear(t, since)}</small></span></button>;
}
function SideMenu() {
  const home = useStore(atHome), indoors = useStore(inMyHouse), unread = useUnread(), asks = useAsks(), offers = useOffers();
  const items: [string, string, () => void, number?][] = [['home', home ? 'Kamera zu mir' : 'Meine Farm', () => (home ? emit('center') : emit('travel', { to: 'home', door: indoors }))], ['friends', 'Kontakte', () => set({ phone: 'contacts', contacts: asks ? 'friends' : 'folk' }), asks], ['messages', 'Post', showMessages, unread], ['market', 'Marktplatz', () => set({ phone: 'market', ...(offers ? { marketTab: 'deals' as const } : {}) }), offers], ['shop', 'Hofladen', () => set({ panel: 'shop', shopTab: 'seeds' })], ['storage', 'Rucksack', () => set({ panel: 'storage' })], ['settings', 'Einstellungen', () => set({ panel: 'settings' })]];
  return <nav className="side">{items.map(([i, l, f, n]) => <button key={i} type="button" className="slot" title={l} aria-label={l} onClick={() => { sfx('click'); f(); }}><Icon n={i} s={48} />{!!n && <i className="badge">{n}</i>}</button>)}</nav>;
}
const TOOLS: [Tool, string, string][] = [['hand', 'hand', 'Hand'], ['hoe', 'hoe', 'Hacke'], ['seeds', 'seeds', 'Saatgut'], ['can', 'can', 'Gießkanne'], ['sickle', 'sickle', 'Sichel'], ['basket', 'basket', 'Erntekorb'], ['deco', 'deco', 'Dekoration'], ['axe', 'axe', 'Axt'], ['pick', 'pick', 'Spitzhacke']];
const OUTSIDE = TOOLS.filter(([t]) => t === 'hand' || t === 'sickle' || t === 'axe' || t === 'pick');
function ToolArea({ list }: { list: typeof TOOLS }) {
  const tool = useStore((s) => s.tool), seed = useStore((s) => s.seed), me = useStore((s) => s.state!.player), tip = useGuide()?.tool, better = (id: Tool): id is ToolId & Tool => id in KIT;
  return (
    <div className="toolarea">
      {better(tool) && <Breadth tool={tool} />}
      {tool === 'seeds' && <Seeds />}{tool === 'deco' && <DecoBar />}
      <div className="tools panel" style={{ '--n': list.length } as CSSProperties}>{list.map(([id, icon, name], i) => { const tier = better(id) ? tierOf(me, id) : 1, label = tier > 1 ? `${name} aus ${TIER_LABEL[tier - 1]}` : name; return <button key={id} type="button" className={`slot ${tool === id ? 'on' : tip === id ? 'tip-here' : ''}`} title={`${label} (${i + 1})`} aria-label={label} aria-pressed={tool === id} onClick={() => { sfx('click'); setTool(id); }}><Icon n={id === 'seeds' ? seedId(seed) : toolIcon(icon, tier)} s={48} /><kbd>{i + 1}</kbd></button>; })}</div>
    </div>
  );
}
/** Wie breit ein besseres Werkzeug arbeitet. */
function Breadth({ tool }: { tool: ToolId & Tool }) {
  const tier = tierOf(useStore((s) => s.state!.player), tool), set1 = [...new Set(KIT[tool].size.slice(0, tier))], pick = useStore((s) => s.breadth[tool]), on = Math.min(pick ?? 9, set1[set1.length - 1]);
  if (set1.length < 2) return null;
  return <div className="tray panel breadth" role="group" aria-label={`Breite: ${KIT[tool].name}`}>{set1.map((n) => <button key={n} type="button" className={`slot ${on === n ? 'on' : ''}`} title={n > 1 ? `${n * n} Felder auf einmal` : 'Ein Feld'} aria-label={n > 1 ? `${n} mal ${n}` : 'Ein Feld'} aria-pressed={on === n} onClick={() => { sfx('click'); set((s) => ({ breadth: { ...s.breadth, [tool]: n } })); }}><i style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }}>{Array.from({ length: n * n }, (_, i) => <b key={i} />)}</i></button>)}</div>;
}
function Seeds() {
  const inv = useStore((s) => s.state!.inventory), seed = useStore((s) => s.seed);
  return (
    <div className="tray panel">
      {CROP_IDS.map((c) => {
        const d = CROPS[c], n = inv[seedId(c)] ?? 0;
        return <button key={c} type="button" className={`slot ${seed === c ? 'on' : ''}`} title={`${d.name}: ${n} Samen, ${d.days} Nächte, ${d.seasons.map((e) => SEASON_NAMES[e]).join(' und ')}`} aria-label={d.name} onClick={() => { { sfx('click'); set({ seed: c }); if (!n) toast(`Kein Saatgut für ${d.name}. Du bekommst es im Hofladen.`); } }}><Icon n={c} s={48} /><i className="qty">{n}</i></button>;
      })}
      <Btn color="green" onClick={() => set({ panel: 'shop', shopTab: 'seeds' })}>Kaufen</Btn>
    </div>
  );
}
export const frameFor = (k: ObjectKind) => ({ observatory: 'observatory.4', farm_apple: 'apple_tree.autumn', farm_cherry: 'cherry_tree.spring', farm_plum: 'plum_tree.summer', seedling_oak: 'seedling_oak.1', seedling_pine: 'seedling_pine.1', seedling_birch: 'seedling_birch.1', seedling_apple: 'seedling_apple.1', seedling_cherry: 'seedling_cherry.1', seedling_plum: 'seedling_plum.1', path_dirt: 'path_dirt.0', store_chest: 'store_chest', path_stone: 'path_stone.0', path_brick: 'path_brick.0', bridge: 'bridge.5', lily: 'lily.1', soil_earth: 'soil_earth.0', soil_sand: 'soil_sand.0', soil_gravel: 'soil_gravel.0', soil_slab: 'soil_slab.0', soil_deck: 'soil_deck.0', wall_stone: 'wall_stone.10', hedge: 'hedge.spring.10', sunflowers: 'sunflowers.summer', lavender: 'lavender.summer', roses: 'roses.summer', rose_arch: 'rose_arch.summer', flower_cart: 'flower_cart.summer.0', picnic: 'picnic.0', swing: 'swing.0', fence: 'fence.10', gate: 'gate.x', oak: 'oak.summer.0', apple: 'apple.autumn.0', birch: 'birch.summer.0', pine: 'pine.spring.0', bush: 'bush.summer', hydrangea: 'hydrangea.summer', planter: 'planter.summer', flowers_red: 'flowers_red.summer', flowers_yellow: 'flowers_yellow.summer', flowers_blue: 'flowers_blue.summer', rock: 'rock.spring', bench: 'bench.0' } as Partial<Record<ObjectKind, string>>)[k] ?? k;
export function MoodButtons({ ms }: { ms: number }) {
  const a = useStore((s) => s.state!.player.avatar);
  return <>{FACES.map(([f, l]) => <button key={f} type="button" className="slot" title={l} aria-label={l} onClick={() => { sfx('click'); emit('mood', { face: f, ms }); }}><AvatarView avatar={a} face={f} crop="face" /></button>)}</>;
}
/** Winken und Mimik zeigen. */
function Feelings() {
  const [open, setOpen] = useState(false), a = useStore((s) => s.state!.player.avatar);
  return (
    <div className="feelings">
      {open && <div className="panel moods"><button type="button" className="slot" title="Winken (Q)" aria-label="Winken" onClick={() => emit('wave')}><Icon n="wave" s={48} /></button><MoodButtons ms={6000} /></div>}
      <button type="button" className="slot" title="Gefühle zeigen" aria-label="Gefühle zeigen" aria-expanded={open} onClick={() => { sfx('click'); setOpen(!open); }}><AvatarView avatar={a} face="laugh" crop="face" /></button>
    </div>
  );
}
function PhoneButton() {
  const st = useStore((s) => s.state!), n = readyTrophies(st) + useUnread() + useAsks() + useOffers();
  return <button type="button" className="phonebtn" title="Smartphone" aria-label="Smartphone öffnen" onClick={() => { sfx('phone'); set({ phone: 'home' }); }}><Icon n="phone" s={72} />{n > 0 && <i className="badge">{n}</i>}</button>;
}
/** Erscheint, sobald die Kamera verschoben ist, und bringt sie zurück zur Figur. */
function ToMe() {
  const panned = useStore((s) => s.panned);
  return panned && <div className="tome"><Btn title="Kamera zurück zu deiner Figur" onClick={() => emit('center')}><Icon n="profile" />Zu mir</Btn></div>;
}
