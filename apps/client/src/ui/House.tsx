import { useState } from 'react';
import {
  AREAS, boxKey, comfortOf, CURIO_IDS, CURIO_SET_GEMS, CURIOS, curiosIn, FLOOR_IDS, FLOORS, HOME_TABS, HOUSE_PLAN, houseLevel, itemName, levelOf, lookOf, objectDef, OBJECT_KINDS, roomAt, ROOM_IDS, ROOMS, WALL_IDS, WALLS,
  type Area, type FloorId, type HomeTab, type ItemId, type ObjectKind, type RoomId, type StyleDef, type WallId,
} from '@fl/shared';
import { avatarPos, emit } from '../bus';
import { sfx } from '../game/sfx';
import { act } from '../net/session';
import { set, setTool, toast, useStore, type Tool } from '../store';
import { Btn, Icon, useNow, Window, WorldSprite } from './bits';
import { num } from './format';
import { Stars } from './Goals';

const front = (k: ObjectKind) => `${k}.0${objectDef(k).use === 'lamp' ? '.on0' : ''}`, tap = (f: () => void) => () => { sfx('click'); f(); };
const TOOLS: [Tool, string, string][] = [['hand', 'hand', 'Hand'], ['deco', 'room', 'Einrichten'], ['paint', 'paint', 'Wände und Böden']];
/** Leiste im eigenen Haus. */
export function HouseArea() {
  const tool = useStore((s) => s.tool), f = useStore((s) => s.state!.furniture), home = useStore((s) => s.state!.player.life.home), c = comfortOf(f, home);
  return (
    <div className="toolarea">
      {tool === 'deco' && <Furnish />}{tool === 'paint' && <Styles />}
      <div className="tools panel">
        {TOOLS.map(([id, icon, label], i) => <button key={id} type="button" className={`slot ${tool === id ? 'on' : ''}`} title={`${label} (${i + 1})`} aria-label={label} aria-pressed={tool === id} onClick={tap(() => setTool(id))}><Icon n={icon} s={48} /><kbd>{i + 1}</kbd></button>)}
        <button type="button" className="slot" title="Zimmer anbauen" aria-label="Zimmer anbauen" onClick={tap(() => set({ panel: 'rooms' }))}><Icon n="build" s={48} /></button>
        <button type="button" className="slot" title="Umziehen" aria-label="Umziehen" onClick={tap(() => set({ panel: 'wardrobe' }))}><Icon n="wardrobe" s={48} /></button>
        <button type="button" className="cozy" title="Gemütlichkeit" onClick={tap(() => toast(c.next === null ? `${c.points} Punkte. Gemütlicher geht es nicht!` : `Gemütlichkeit: ${c.points} Punkte. Bis zum nächsten Stern fehlen ${c.next - c.points}. Verschiedene Möbel zählen am meisten.`, { icon: 'room' }))}><small>Gemütlich</small><Stars n={c.stars} /></button>
        <Btn onClick={() => emit('travel', { to: 'home', door: true })}><Icon n="home" />Hinaus</Btn>
      </div>
    </div>
  );
}
function Furnish() {
  const deco = useStore((s) => s.deco), sel = useStore((s) => (s.selected ? s.state!.furniture[s.selected] : undefined)), p = useStore((s) => s.state!.player), inv = useStore((s) => s.state!.inventory), [tab, setTab] = useState<HomeTab | 'box'>('seat'), level = levelOf(p.xp);
  if (deco) {
    const d = objectDef(deco.kind), rots = d.rots ?? 1, wall = d.layer === 'wall', left = inv[boxKey(deco.kind)] ?? 0;
    return <div className="tray panel info"><WorldSprite frame={`${deco.kind}.${deco.rot % rots}${d.use === 'lamp' ? '.on0' : ''}`} size={56} /><span><b>{d.name}</b><small>{wall ? 'Tippe auf eine freie Stelle an der Wand.' : deco.moveId ? 'Tippe auf den neuen Platz.' : left ? `Noch ${left} in der Möbelkammer.` : 'Tippe auf eine freie Stelle.'}</small></span>{rots > 1 && !wall && <Btn title="Drehen (R)" onClick={() => set({ deco: { ...deco, rot: (deco.rot + 1) % rots } })}><Icon n="turn" />Drehen</Btn>}<Btn color="green" onClick={() => set({ deco: null, selected: null })}>Fertig</Btn></div>;
  }
  if (sel) {
    const d = objectDef(sel.kind), rots = d.rots ?? 1;
    return <div className="tray panel info"><WorldSprite frame={`${sel.kind}.${sel.rot % rots}${d.use === 'lamp' ? '.on0' : ''}`} size={56} /><b>{d.name}</b><Btn onClick={() => set({ deco: { kind: sel.kind, rot: sel.rot, moveId: sel.id } })}><Icon n="move" />Verschieben</Btn>{rots > 1 && d.layer !== 'wall' && <Btn onClick={() => void act({ type: 'arrange', id: sel.id, x: sel.x, y: sel.y, rot: (sel.rot + 1) % rots })}><Icon n="turn" />Drehen</Btn>}<Btn onClick={async () => { if (await act({ type: 'stow', id: sel.id })) { sfx('place'); set({ selected: null }); } }}><Icon n="chest" />Einlagern</Btn><Btn onClick={() => set({ selected: null })}>Zurück</Btn></div>;
  }
  const all = OBJECT_KINDS.filter((k) => objectDef(k).category === 'home'), boxed = all.filter((k) => (inv[boxKey(k)] ?? 0) > 0), list = tab === 'box' ? boxed : all.filter((k) => objectDef(k).tab === tab), sum = boxed.reduce((n, k) => n + inv[boxKey(k)]!, 0);
  const pick = (k: ObjectKind) => {
    const d = objectDef(k); if (!inv[boxKey(k)]) {
      if (level < (d.level ?? 1)) { toast(`${d.name} gibt es ab Stufe ${d.level}.`, { bad: true }); return; }
      if (p.gems < (d.gems ?? 0) || p.coins < (d.price ?? 0)) { toast(d.gems ? 'Dafür reichen deine Sonnentaler nicht.' : 'Dafür reichen deine Münzen nicht.', { bad: true }); return; }
    }
    sfx('click'); set({ deco: { kind: k, rot: 0 } });
  };
  return (
    <div className="tray panel catalog">
      <div className="tabs">{HOME_TABS.map(([id, l]) => <button key={id} type="button" className={tab === id ? 'on' : ''} onClick={tap(() => setTab(id))}>{l}</button>)}<button type="button" className={tab === 'box' ? 'on' : ''} onClick={tap(() => setTab('box'))}>Möbelkammer{sum ? ` (${sum})` : ''}</button></div>
      {list.length ? <div className="goods">{list.map((k) => {
        const d = objectDef(k), n = inv[boxKey(k)] ?? 0, locked = !n && level < (d.level ?? 1), poor = !n && (p.gems < (d.gems ?? 0) || p.coins < (d.price ?? 0));
        return <div key={k} className={`good ${locked || poor ? 'poor' : ''}`}><button type="button" title={d.name} onClick={() => pick(k)}><WorldSprite frame={front(k)} size={64} /><span>{d.name}</span><em>{n ? <><Icon n="chest" />{n} da</> : locked ? <><Icon n="lock" />Stufe {d.level}</> : <><Icon n={d.gems ? 'gem' : 'coin'} />{d.gems ?? d.price}</>}</em></button>{tab === 'box' && <button type="button" className="link" onClick={async () => { if (await act({ type: 'sellFurniture', kind: k })) sfx('coin'); }}>Verkaufen: {Math.floor((d.gems ?? d.price ?? 0) / 2)} {d.gems ? 'Taler' : 'Münzen'}</button>}</div>;
      })}</div> : <p className="empty">Die Möbelkammer ist leer. Was du einlagerst, wartet hier.</p>}
      <small className="fine">Tippe im Zimmer auf ein Möbelstück, um es zu verschieben oder einzulagern.</small>
    </div>
  );
}
/** Tapete und Boden, je Zimmer. Ohne Auswahl gilt das Zimmer, in dem die Figur steht. */
function Styles() {
  useNow(400); const p = useStore((s) => s.state!.player), { home } = p.life, [pick, setPick] = useState<RoomId | null>(null), [what, setWhat] = useState<'wall' | 'floor'>('wall'), [busy, setBusy] = useState(false);
  const rooms = ROOM_IDS.filter((r) => r === 'living' || home.rooms.includes(r)), room = pick ?? roomAt(Math.floor(avatarPos.x), Math.floor(avatarPos.y)) ?? 'living', look = lookOf(home, room), level = levelOf(p.xp);
  const list: [string, StyleDef][] = what === 'wall' ? WALL_IDS.map((w) => [w, WALLS[w]]) : FLOOR_IDS.map((f) => [f, FLOORS[f]]);
  const choose = async (id: string, d: StyleDef, own: boolean) => {
    if (busy || look[what] === id) return; if (!own && level < d.level) { toast(`${d.name} gibt es ab Stufe ${d.level}.`, { bad: true }); return; }
    setBusy(true); if (await act(what === 'wall' ? { type: 'wallpaper', room, style: id as WallId } : { type: 'flooring', room, style: id as FloorId })) sfx('place'); setBusy(false);
  };
  return (
    <div className="tray panel catalog">
      <div className="tabs"><button type="button" className={what === 'wall' ? 'on' : ''} onClick={tap(() => setWhat('wall'))}>Tapeten</button><button type="button" className={what === 'floor' ? 'on' : ''} onClick={tap(() => setWhat('floor'))}>Böden</button><i className="gap" />{rooms.map((r) => <button key={r} type="button" className={room === r ? 'on' : ''} onClick={tap(() => setPick(r))}>{ROOMS[r].name}</button>)}</div>
      <div className="goods">{list.map(([id, d]) => { const own = !d.price || home.styles.includes(`${what}:${id}`), locked = !own && level < d.level; return <div key={id} className={`good ${look[what] === id ? 'chosen' : ''} ${locked || (!own && p.coins < d.price) ? 'poor' : ''}`}><button type="button" title={d.name} aria-pressed={look[what] === id} onClick={() => void choose(id, d, own)}><WorldSprite frame={what === 'wall' ? `wall.${id}.0` : `floor.${id}.0`} size={64} /><span>{d.name}</span><em>{look[what] === id ? <><Icon n="check" />gewählt</> : own ? 'gehört dir' : locked ? <><Icon n="lock" />Stufe {d.level}</> : <><Icon n="coin" />{d.price}</>}</em></button></div>; })}</div>
      <small className="fine">Einmal gekauft, kannst du Tapeten und Böden in jedem Zimmer verwenden.</small>
    </div>
  );
}
/** Grundriss mit allen Zimmern, die man anbauen kann. */
export function RoomsWindow({ onClose }: { onClose: () => void }) {
  const s = useStore((e) => e.state!), { home } = s.player.life, own = (r: RoomId) => r === 'living' || home.rooms.includes(r), level = levelOf(s.player.xp), house = houseLevel(s.objects), [open, setOpen] = useState<RoomId>(ROOM_IDS.find((r) => !own(r)) ?? 'living'), [busy, setBusy] = useState(false), d = ROOMS[open];
  const beside = open === 'study' ? home.rooms.some((r) => r === 'kitchen' || r === 'bedroom') : open === 'studio' ? home.rooms.some((r) => r === 'garden' || r === 'bedroom') : true;
  const needs: [string, string, number, number][] = [['coin', 'Münzen', s.player.coins, d.coins], ...(Object.entries(d.items) as [ItemId, number][]).map(([i, n]): [string, string, number, number] => [i, itemName(i), s.inventory[i] ?? 0, n])], blocks = [house < d.house && `Zuerst das Haus ausbauen: ${HOUSE_PLAN[d.house - 1].title}`, level < d.level && `Ab Stufe ${d.level}, du bist Stufe ${level}`, !beside && (open === 'study' ? 'Zuerst Küche oder Schlafzimmer anbauen' : 'Zuerst Wintergarten oder Schlafzimmer anbauen')].filter((e): e is string => !!e), ok = !blocks.length && needs.every(([, , a, b]) => a >= b);
  const build = async () => { setBusy(true); const kept = Object.keys(s.furniture).length; if (await act({ type: 'addRoom', room: open })) { sfx('level'); toast(`${d.name} ist fertig!`, { icon: 'build' }); const moved = kept - Object.keys(useStore.getState().state!.furniture).length; if (moved > 0) toast(`${moved} Möbel standen im Weg und liegen jetzt in der Möbelkammer.`, { icon: 'chest' }); } setBusy(false); };
  return (
    <Window title="Zimmer anbauen" icon="build" onClose={onClose}>
      <div className="floorplan">{(['studio', 'bedroom', 'study', 'garden', 'living', 'kitchen'] as RoomId[]).map((r) => <button key={r} type="button" className={`${own(r) ? 'own' : ''} ${open === r ? 'on' : ''}`} onClick={tap(() => setOpen(r))}><b>{ROOMS[r].name}</b><small>{own(r) ? 'gebaut' : level < ROOMS[r].level ? `ab Stufe ${ROOMS[r].level}` : `${num(ROOMS[r].coins)} Münzen`}</small></button>)}<i>Haustür</i></div>
      <div className="plan"><b>{d.name}</b><p>{d.text} {d.w} mal {d.h} Schritte groß.</p>
        {own(open) ? <p className="empty">Dieses Zimmer gehört schon zu deinem Haus.</p> : <><ul className="lines">{blocks.map((b) => <li key={b} className="lack"><Icon n="lock" /><b>{b}</b><span /></li>)}{needs.map(([i, n, a, b]) => <li key={i} className={a < b ? 'lack' : ''}><Icon n={a < b ? i : 'check'} /><b>{n}</b><span>{num(Math.min(a, b))} von {num(b)}</span></li>)}</ul><Btn color="green" disabled={!ok || busy} onClick={() => void build()}><Icon n="build" />Anbauen</Btn></>}</div>
    </Window>
  );
}
const PLACES: Exclude<Area, 'house'>[] = ['farm', 'village', 'forest', 'lake', 'orchard', 'quarry', 'fair', 'beach'];
/** Sammlung der Fundstücke. */
export function CuriosApp() {
  const got = useStore((s) => s.state!.player.life.curios);
  return <><p><b>{Object.keys(got).length} von {CURIO_IDS.length} Fundstücken entdeckt.</b> Klicke unterwegs auf Bäume, Brunnen, Kisten und alles, was dir auffällt. Manchmal steckt etwas Besonderes darin. Für jedes vollständige Gebiet gibt es {CURIO_SET_GEMS} Sonnentaler.</p>
    {PLACES.map((a) => { const list = curiosIn(a); return <section key={a}><h3 className="setname">{a === 'farm' ? 'Farm' : AREAS[a].name}{list.every((c) => got[c]) && <> <Icon n="check" alt="Vollständig" /></>}</h3><ul className="lines">{list.map((c) => { const n = got[c] ?? 0; return <li key={c} className={n ? '' : 'unknown'}><Icon n={c} s={48} /><b>{n ? CURIOS[c].name : 'Noch nicht gefunden'}{n > 0 && <small>{CURIOS[c].text}</small>}</b><span>{n > 1 ? `${n}x` : ''}</span></li>; })}</ul></section>; })}</>;
}
