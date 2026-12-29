import { useState } from 'react';
import { type DishId, trustHearts, BUFFS, dish, isDish, MIXES, MIX_IDS, countOf, valueOf, isWare, gradeOf, baseOf, isTreeSeed, ANIMALS, BAG_NAMES, BAG_PRICES, BAG_ROOM, boxKey, chestOf, CHESTS_ROOM, energyOf, foodOf, HANDMADE, HANDMADE_IDS, HELD_NAMES, isChest, itemDef, itemName, KEEPSAKES, maxEnergy, moodOf, objectDef, fillsBag, stored, type Action, type CropId, type ItemId } from '@fl/shared';
import { emit } from '../bus';
import { sfx } from '../game/sfx';
import { act } from '../net/session';
import { atHome, set, setTool, toast, useStore } from '../store';
import { Bar, Btn, Icon, useNow, Window, WorldSprite } from './bits';
import { num } from './format';
import { frameFor } from './Hud';

const things = (inv: Record<string, number>) => Object.entries(inv).filter(([i, n]) => n > 0 && fillsBag(i)).sort(([a], [b]) => (baseOf(a) === baseOf(b) ? gradeOf(a) - gradeOf(b) : 0));
/** Fächer eines Rucksacks oder einer Truhe, leere sieht man auch. */
function Slots({ list, room, on, pick }: { list: [string, number][]; room: number; on?: string | null; pick: (i: string, n: number) => void }) {
  return <div className="grid slots">{Array.from({ length: Math.max(room + list.length - stored(Object.fromEntries(list)), list.length) }, (_, k) => { const e = list[k]; return e ? <button key={e[0]} type="button" className={`slot ${on === e[0] ? 'on' : ''} ${k >= room + list.length - stored(Object.fromEntries(list)) ? 'over' : ''}`} title={itemName(e[0])} aria-label={`${itemName(e[0])}, ${e[1]} Stück`} onClick={() => { sfx('click'); pick(e[0], e[1]); }}><Icon n={e[0]} s={48} /><i className="qty">{e[1]}</i></button> : <i key={k} className="slot empty-slot" />; })}</div>;
}
function useRun() { const [busy, setBusy] = useState(false); return [busy, async (a: Action, sound: Parameters<typeof sfx>[0]) => { setBusy(true); const ok = await act(a); if (ok) sfx(sound); setBusy(false); return ok; }] as const; }

export function Bag({ onClose }: { onClose: () => void }) {
  const inv = useStore((s) => s.state!.inventory), p = useStore((s) => s.state!.player), home = useStore(atHome), [pick, setPick] = useState<string | null>(null), [tab, setTab] = useState<'bag' | 'make'>('bag'), [busy, run] = useRun();
  const list = things(inv), room = BAG_ROOM[p.store], n = pick ? inv[pick] ?? 0 : 0, food = pick ? foodOf(pick) : 0, meal = pick && isDish(baseOf(pick)) ? dish(baseOf(pick) as DishId).buff : undefined, extra = Object.entries(inv).filter(([i, q]) => q > 0 && i in KEEPSAKES);
  return (
    <Window title={BAG_NAMES[p.store]} icon="storage" onClose={onClose}>
      <div className="tabs"><button type="button" className={tab === 'bag' ? 'on' : ''} onClick={() => setTab('bag')}>Inhalt {stored(inv)}/{room}</button><button type="button" className={tab === 'make' ? 'on' : ''} onClick={() => setTab('make')}>Werkeln</button><span className="purse">Kraft {energyOf(p)}/{maxEnergy(p)}</span></div>
      {tab === 'make' ? <><p>Aus Holz und Stein baust du dir unterwegs selbst etwas. Aufgestellt wird es auf der Farm mit dem Werkzeug „Dekoration“.</p><ul className="list">{HANDMADE_IDS.map((k) => {
        const def = HANDMADE[k]!, needs = Object.entries(def.items) as [ItemId, number][], ok = needs.every(([i, q]) => countOf(inv, i) >= q), have = inv[boxKey(k)] ?? 0;
        return <li key={k}><WorldSprite frame={frameFor(k)} size={60} /><div><b>{def.qty ? `${def.qty} ` : ''}{objectDef(k).name}</b><p className="row tight">{needs.map(([i, q]) => <span key={i} className={`part ${(inv[i] ?? 0) < q ? 'short' : ''}`}><Icon n={i} alt={itemName(i)} />{inv[i] ?? 0}/{q}</span>)}</p>{have > 0 && <small>{have} liegen bereit</small>}</div><Btn color="green" disabled={busy || !ok} onClick={() => void run({ type: 'make', kind: k }, 'place')}>Bauen</Btn></li>;
      })}{MIX_IDS.map((k) => { const def = MIXES[k], needs = Object.entries(def.needs) as [ItemId, number][]; return <li key={k}><Icon n={k} s={48} /><div><b>{def.qty} {itemName(k)}</b><p>{def.text} Streu ihn auf ein Feld, dann wird die Ernte besser.</p><p className="row tight">{needs.map(([i, q]) => <span key={i} className={`part ${(inv[i] ?? 0) < q ? 'short' : ''}`}><Icon n={i} alt={itemName(i)} />{inv[i] ?? 0}/{q}</span>)}</p></div><Btn color="green" disabled={busy || needs.some(([i, q]) => (inv[i] ?? 0) < q)} onClick={() => void run({ type: 'mix', item: k }, 'plant')}>Mischen</Btn></li>; })}</ul></> : <>
        <Slots list={list} room={room} on={pick} pick={(i) => setPick(pick === i ? null : i)} />
        {pick && n > 0 ? <div className="picked"><Icon n={pick} s={72} /><div><b>{n} {itemName(pick)}</b><p>{isWare(pick) ? itemDef(baseOf(pick)).text : 'Kommt auf ein gehacktes Feld.'}</p><small>{isWare(pick) && `Verkauf ${valueOf(pick)} Münzen. `}{food > 0 && `Gibt ${food} Kraft.`}{meal && ` ${BUFFS[meal].name}: ${BUFFS[meal].text}`}</small></div>
          <span className="buy">{isWare(pick) ? <Btn color="green" onClick={() => { set({ hand: pick, tool: 'hand', panel: null }); sfx('harvest'); }}>In die Hand</Btn> : <Btn color="green" disabled={!home} onClick={() => { setTool('seeds'); set({ seed: pick.slice(5) as CropId, panel: null }); }}>Aussäen</Btn>}{food > 0 && <Btn disabled={busy || (energyOf(p) >= maxEnergy(p) && !meal)} onClick={() => void run({ type: 'eat', item: pick }, 'harvest')}>Essen</Btn>}</span></div>
          : <p className="empty">{list.length ? 'Tippe etwas an, um es in die Hand zu nehmen, zu essen oder auszusäen.' : 'Noch leer. Heb unterwegs etwas auf.'}</p>}
        {extra.length > 0 && <><h3>In deiner Jackentasche</h3><div className="grid">{extra.map(([i, q]) => <i key={i} className="slot" title={itemName(i)}><Icon n={i} s={48} />{q > 1 && <i className="qty">{q}</i>}</i>)}</div></>}
        <p><small>Jede Sorte belegt ein Fach. {BAG_PRICES[p.store] ? `Einen größeren Rucksack bekommst du im Hofladen für ${num(BAG_PRICES[p.store])} Münzen. ` : ''}Lagertruhen baust du unter „Werkeln“ aus 20 Holz.</small></p>
      </>}
    </Window>
  );
}
export function Chest({ onClose }: { onClose: () => void }) {
  const id = useStore((s) => s.building), st = useStore((s) => s.state!), [all, setAll] = useState(true), [busy, run] = useRun(), o = id ? st.objects[id] : undefined;
  if (!o || !id || !isChest(o.kind)) return null;
  const box = things(chestOf(st, id)), bag = things(st.inventory), room = CHESTS_ROOM[o.kind], bagRoom = BAG_ROOM[st.player.store], move = (item: string, n: number, out: boolean) => { if (!busy) void run({ type: 'stash', chest: id, item, qty: all ? Math.min(999, n) : 1, out }, 'place'); };
  const crops = bag.filter(([i]) => isWare(i));
  return (
    <Window title={objectDef(o.kind).name} icon="storage" onClose={onClose} wide>
      <div className="tabs"><button type="button" className={all ? 'on' : ''} onClick={() => setAll(true)}>Ganzer Stapel</button><button type="button" className={all ? '' : 'on'} onClick={() => setAll(false)}>Einzeln</button><span className="purse"><Btn disabled={busy || !crops.some(([i]) => box.some(([b]) => b === i))} title="Legt alles dazu, was schon in der Truhe liegt" onClick={async () => { for (const [i, n] of crops) if (box.some(([b]) => b === i)) await run({ type: 'stash', chest: id, item: i, qty: Math.min(999, n), out: false }, 'place'); }}>Gleiches dazulegen</Btn></span></div>
      <h3>In der Truhe ({stored(chestOf(st, id))}/{room})</h3><Slots list={box} room={room} pick={(i, n) => move(i, n, true)} />
      <h3>Im Rucksack ({stored(st.inventory)}/{bagRoom})</h3><Slots list={bag} room={bagRoom} pick={(i, n) => move(i, n, false)} />
      <p><small>Antippen räumt hinüber. Was in einer Truhe liegt, zählt nicht zum Rucksack.</small></p>
    </Window>
  );
}
/** Was man gerade in den Händen hält und was sich damit anfangen lässt. */
export function InHand() {
  const p = useStore((s) => s.state!.player), inv = useStore((s) => s.state!.inventory), hand = useStore((s) => s.hand), animals = useStore((s) => s.state!.animals), home = useStore(atHome), held = p.life.held, [busy, run] = useRun();
  if (held && 'kind' in held) return <div className="inhand panel"><Icon n={held.kind === 'twigs' ? 'wood' : 'stone'} s={48} /><b>{HELD_NAMES[held.kind]}</b><Btn color="green" disabled={busy} onClick={() => void run({ type: 'pocket' }, 'harvest')}>Einstecken</Btn><Btn disabled={busy} onClick={() => emit('putDown')}>{home ? 'Ablegen' : 'Wegwerfen'}</Btn></div>;
  if (held && 'animal' in held) { const a = animals[held.animal]; return <div className="inhand panel"><Icon n="egg" s={48} /><b>{a?.name ?? 'Huhn'} auf dem Arm</b>{a && !(p.life.petted.ids.includes(a.id)) && <Btn color="green" disabled={busy} onClick={() => void run({ type: 'pet', home: a.home, animal: a.id }, 'heart').then((ok) => { if (ok) emit('hearts'); })}>Streicheln</Btn>}<Btn disabled={busy} onClick={() => emit('putDown')}>Absetzen</Btn></div>; }
  const n = hand ? inv[hand] ?? 0 : 0; if (!hand || n < 1) return null; const food = foodOf(hand), full = energyOf(p) >= maxEnergy(p) && !isDish(baseOf(hand)), soil = hand === 'compost' || hand === 'star_compost';
  return <div className="inhand panel"><Icon n={hand} s={48} /><span><b>{itemName(hand)}</b><small>{soil ? (home ? 'Tippe auf ein Feld, um es zu düngen.' : 'Kommt auf die Felder deiner Farm.') : isTreeSeed(hand) ? (home ? 'Tippe auf freie Wiese, um einen Baum zu pflanzen.' : 'Auf deiner Farm wird daraus ein Baum.') : 'Geh zu jemandem, um es zu verschenken.'}</small></span>{food > 0 && <Btn color="green" disabled={busy || full} title={full ? 'Du bist satt und munter' : `Gibt ${food} Kraft`} onClick={() => void run({ type: 'eat', item: hand }, 'harvest').then((ok) => { if (ok) { toast(`Lecker! ${food} Kraft.`, { icon: hand }); emit('mood', { face: 'laugh', ms: 1800 }); } })}>Essen</Btn>}<Btn onClick={() => set({ hand: null })}>Einstecken</Btn></div>;
}
/** Menü für ein Tier, vor dem man gerade steht */
export function BeastMenu() {
  const id = useStore((s) => s.beast), a = useStore((s) => (id ? s.state!.animals[id] : undefined)), p = useStore((s) => s.state!.player), feed = useStore((s) => s.state!.inventory.feed ?? 0), t = useNow(1000), [busy, run] = useRun();
  if (!a) return null;
  const d = ANIMALS[a.kind], m = moodOf(a, t), take = ({ chicken: 'Ei nehmen', goat: 'Melken', cow: 'Melken', sheep: 'Scheren', pig: 'Trüffel nehmen' } as const)[a.kind], close = () => set({ beast: null }), petted = p.life.petted.ids.includes(a.id);
  const go = async (type: 'pet' | 'brush' | 'collect' | 'feed' | 'carry', sound: Parameters<typeof sfx>[0]) => { const ok = await run({ type, home: a.home, animal: a.id }, sound); if (ok) emit('tend', { id: a.id, how: type }); if (ok && type === 'carry') close(); };
  return (
    <div className="beastmenu panel" role="dialog" aria-label={a.name}><WorldSprite frame={`${a.kind}.stand.0`} size={72} big />
      <div className="about"><b>{a.name}</b><small>{d.name}, <span role="img" aria-label={`Vertrauen ${trustHearts(p.life.trust[a.id] ?? 0)} von 5`}>{[1, 2, 3, 4, 5].map((h) => <Icon key={h} n={h <= trustHearts(p.life.trust[a.id] ?? 0) ? 'heart' : 'heart_empty'} />)}</span> {m.food <= 0 ? 'hungrig' : m.joy > 0.7 ? 'glücklich' : m.joy > 0.35 ? 'zufrieden' : 'möchte Zuwendung'}</small><Bar v={m.food} max={1} color="#e8b24a" label="Satt" /><Bar v={m.care} max={1} color="#7cc4f0" label="Gepflegt" /></div>
      <span className="row tight">{m.ready && <Btn color="green" disabled={busy} onClick={() => void go('collect', 'harvest')}><Icon n={d.product} />{take}</Btn>}<Btn disabled={busy || petted} title={petted ? 'Heute schon gestreichelt' : undefined} onClick={() => void go('pet', 'heart')}><Icon n="heart" />Streicheln</Btn><Btn disabled={busy || !m.dirty} onClick={() => void go('brush', 'heart')}><Icon n="brush" />Bürsten</Btn><Btn disabled={busy || !m.hungry || feed < d.feed} title={`${feed} Futter im Rucksack, braucht ${d.feed}`} onClick={() => void go('feed', 'plant')}><Icon n="feed" />Füttern</Btn>{a.kind === 'chicken' && <Btn disabled={busy} onClick={() => void go('carry', 'harvest')}>Hochheben</Btn>}<Btn onClick={() => set({ beast: null, panel: 'stable', building: a.home })}>Stall</Btn><button type="button" className="x" aria-label="Schließen" onClick={close}><Icon n="close" /></button></span>
    </div>
  );
}
