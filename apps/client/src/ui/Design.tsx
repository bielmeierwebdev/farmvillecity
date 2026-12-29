import { useState } from 'react';
import { stallSpent, stallLevel, stallFrame, HANDMADE, itemName, type ItemId, coatsOf, fenceRun, paintName, PAINTS, type FarmObject, type Paintwork, boxKey, canStow, isLoose, isWild, isGround, MAX_DESIGN, festAt, FESTS, footprint, isPath, NO_DESIGN, objectDef, OBJECT_KINDS, type Brush, type ObjectKind } from '@fl/shared';
import { sfx } from '../game/sfx';
import { design, forget, undo } from '../net/design';
import { act } from '../net/session';
import { set, toast, useStore } from '../store';
import { Btn, Icon, useNow, WorldSprite } from './bits';
import { frameFor } from './Hud';

const CATS = [['path', 'Wege'], ['fence', 'Zäune'], ['land', 'Gelände'], ['plant', 'Pflanzen'], ['decor', 'Deko'], ['yard', 'Hof'], ['fest', 'Feste']] as const;
const BRUSHES: [Brush, string][] = [['one', 'Einzeln'], ['row', 'Linie'], ['area', 'Fläche']];
const group = (k: ObjectKind) => { const d = objectDef(k); return d.fest ? 'fest' : ['ground', 'wet'].includes(d.category) ? 'land' : d.category; };
const small = (k: ObjectKind) => { const [w, h] = footprint(k, 0); return w * h === 1; };
const refund = (k: ObjectKind) => { const d = objectDef(k); return d.gems ? { n: Math.floor(d.gems / 2), icon: 'gem', name: 'Taler' } : { n: Math.floor((d.price ?? 0) / 2), icon: 'coin', name: 'Münzen' }; };

function Undo() {
  const n = useStore((s) => s.undo);
  return <Btn disabled={!n} title="Rückgängig (Strg+Z)" onClick={() => void undo()}><Icon n="undo" />Rückgängig</Btn>;
}
/** Farbtöpfe für eine Fläche nach der anderen. */
function Pots({ kind, look, onPick }: { kind: ObjectKind; look?: Paintwork | null; onPick: (look: Paintwork) => void }) {
  const coats = coatsOf(kind), [at, setAt] = useState(coats[0].id), coat = coats.find((c) => c.id === at) ?? coats[0], now = look?.[coat.id], pick = (id?: string) => { const { [coat.id]: _, ...rest } = look ?? {}; onPick(id ? { ...rest, [coat.id]: id } : rest); };
  return <div className="pots">{coats.length > 1 && <div className="tabs">{coats.map((c) => <button key={c.id} type="button" className={c === coat ? 'on' : ''} aria-pressed={c === coat} onClick={() => { sfx('click'); setAt(c.id); }}>{c.name}</button>)}</div>}
    <div className="swatches"><button type="button" className="plain" title="Wie am Anfang" aria-label="Wie am Anfang" aria-pressed={!now} style={{ backgroundColor: coat.from[0] }} onClick={() => pick()} />
      {Object.entries(PAINTS[coat.set]).map(([id, [name, color]]) => <button key={id} type="button" title={name} aria-label={name} aria-pressed={now === id} style={{ background: color }} onClick={() => pick(id)} />)}</div><small>{now ? paintName(coat.set, now)[0] : 'Wie am Anfang'}</small></div>;
}
/** Gebäude, Zäune und Möbel im Garten streichen. Kostet nichts. */
function Dye({ o, close }: { o: FarmObject; close: () => void }) {
  const objects = useStore((s) => s.state!.objects), run = fenceRun(objects, o), fence = o.kind === 'fence' || o.kind === 'gate', [all, setAll] = useState(true), list = fence && all ? run : [o];
  return <div className="tray panel info design paintbox"><WorldSprite frame={frameFor(o.kind)} size={64} kind={o.kind} look={o.look} /><b>{objectDef(o.kind).name}</b>
    <Pots kind={o.kind} look={o.look} onPick={(look) => void design({ paint: list.slice(0, MAX_DESIGN).map((e) => ({ id: e.id, look: Object.keys(look).length ? look : null })) })} />
    {fence && run.length > 1 && <div className="tabs"><button type="button" className={all ? 'on' : ''} aria-pressed={all} onClick={() => setAll(true)}>Ganzer Zaun ({run.length})</button><button type="button" className={all ? '' : 'on'} aria-pressed={!all} onClick={() => setAll(false)}>Nur dieses Stück</button></div>}
    <Undo /><Btn color="green" onClick={close}>Fertig</Btn></div>;
}
/** Leiste zum Gestalten der Farm: Katalog, Pinsel, Auswahl und Dekolager. */
export function DecoBar() {
  const fest = festAt(useNow(10_000)), deco = useStore((s) => s.deco), st = useStore((s) => s.state!), selected = useStore((s) => s.selected), picked = useStore((s) => s.picked), framing = useStore((s) => s.framing), brush = useStore((s) => s.brush), [cat, setCat] = useState<string>('path'), [dye, setDye] = useState<string | null>(null), [empty, setEmpty] = useState(false);
  const p = st.player, inv = st.inventory, sel = selected ? st.objects[selected] : undefined, stock = (k: ObjectKind) => inv[boxKey(k)] ?? 0;
  const pick = (k: ObjectKind, look?: Paintwork | null) => { sfx('click'); set({ deco: { kind: k, rot: 0, look }, selected: null, picked: null, brush: small(k) && (isPath(k) || k === 'bridge' || objectDef(k).category === 'fence') ? 'row' : isGround(k) ? 'area' : 'one' }); };
  if (deco) {
    const d = objectDef(deco.kind), n = stock(deco.kind), many = !deco.moveId && small(deco.kind), rim = d.category === 'fence';
    return <div className="tray panel info design"><WorldSprite frame={frameFor(deco.kind)} size={48} kind={deco.kind} look={deco.look} /><span><b>{d.name}{n > 0 && ` (${n} im Lager)`}</b><small>{deco.moveId ? 'Tippe auf den neuen Platz.' : deco.kind === 'lawn' ? 'Nimmt Wasser und Böden weg, sie kommen ins Lager.' : d.category === 'wet' ? 'Kommt aufs Wasser.' : !many || brush === 'one' ? 'Tippe auf eine freie Stelle.' : brush === 'row' ? 'Ziehe eine Linie über die Farm.' : rim ? 'Ziehe ein Gehege auf.' : 'Ziehe eine Fläche auf.'}</small></span>
      {many && <div className="tabs">{BRUSHES.map(([b, l]) => <button key={b} type="button" className={brush === b ? 'on' : ''} aria-pressed={brush === b} onClick={() => { sfx('click'); set({ brush: b }); }}>{b === 'area' && rim ? 'Gehege' : l}</button>)}</div>}
      {!deco.moveId && coatsOf(deco.kind).length > 0 && <Pots key={deco.kind} kind={deco.kind} look={deco.look} onPick={(look) => { sfx('click'); set({ deco: { ...deco, look } }); }} />}
      {(d.rots ?? 1) > 1 && <Btn title="Drehen (R)" onClick={() => set({ deco: { ...deco, rot: (deco.rot + 1) % d.rots! } })}><Icon n="turn" /></Btn>}<Undo /><Btn color="green" onClick={() => set({ deco: null, selected: null })}>Fertig</Btn></div>;
  }
  if (picked) {
    const list = picked.ids.flatMap((id) => st.objects[id] ?? []), away = list.filter((o) => canStow(st, o)), what = [list.length && `${list.length} ${list.length === 1 ? 'Ding' : 'Dinge'}`, picked.plots.length && `${picked.plots.length} ${picked.plots.length === 1 ? 'Beet' : 'Beete'}`].filter(Boolean).join(' und ');
    return <div className="tray panel info design"><span><b>{what} ausgewählt</b><small>Halte die Auswahl fest und zieh sie an ihren neuen Platz.</small></span>
      {away.length > 0 && <Btn onClick={async () => { if (await design({ ...NO_DESIGN, stow: away.slice(0, MAX_DESIGN).map((o) => o.id) })) set({ picked: null }); }}><Icon n="chest" />{away.length} einlagern</Btn>}<Undo /><Btn color="green" onClick={() => set({ picked: null })}>Fertig</Btn></div>;
  }
  if (framing) return <div className="tray panel info design"><span><b>Mehrere auswählen</b><small>Ziehe einen Rahmen um alles, was mit soll.</small></span><Btn onClick={() => set({ framing: false })}>Abbrechen</Btn></div>;
  if (empty) {
    const wild = Object.values(st.objects).some((o) => isWild(o.kind)), go = async (all: boolean, fresh = false) => { if (await act({ type: 'sweep', wild: all, fresh })) { forget(); sfx('place'); setEmpty(false); setCat('box'); toast('Alles liegt jetzt im Lager. Viel Spaß beim Einrichten!', { icon: 'chest' }); } };
    return <div className="tray panel info design"><span><b>Farm leerräumen?</b><small>Haus, Verkaufsstand, der kleine Teich und Ackerboden bleiben. „Ganz neu anlegen“ macht daraus eine frische Farm: Teich, großes Feld und wilde Ecken. Alles andere kommt ins Lager, leere Beete verschwinden. Bepflanzte Beete, bewohnte Ställe und laufende Betriebe bleiben auch stehen. Rückgängig geht das nicht.</small></span>
      <Btn color="red" onClick={() => void go(true)}>{wild ? 'Alles, auch Wildwuchs' : 'Leerräumen'}</Btn>{wild && <Btn onClick={() => void go(false)}>Wildwuchs stehen lassen</Btn>}<Btn onClick={() => void go(true, true)}>Ganz neu anlegen</Btn><Btn onClick={() => setEmpty(false)}>Abbrechen</Btn></div>;
  }
  if (sel && dye === sel.id) return <Dye key={sel.id} o={sel} close={() => { setDye(null); set({ selected: null }); }} />;
  if (sel) {
    const d = objectDef(sel.kind), r0 = refund(sel.kind), r = { ...r0, n: r0.n + Math.floor(stallSpent(sel) / 2) }, turns = d.rots ?? 1, fixed = d.category === 'building' && !isLoose(sel.kind), buyable = d.category !== 'building' && !d.max && (!d.made || stock(sel.kind) > 0);
    return <div className="tray panel info design"><WorldSprite frame={stallLevel(sel) ? stallFrame(sel) : frameFor(sel.kind)} size={48} kind={sel.kind} look={sel.look} /><b>{d.name}</b>{coatsOf(sel.kind).length > 0 && <Btn onClick={() => { sfx('click'); setDye(sel.id); }}><Icon n="paint" />Streichen</Btn>}<Btn onClick={() => set({ deco: { kind: sel.kind, rot: sel.rot, moveId: sel.id, look: sel.look } })}><Icon n="move" />Verschieben</Btn>
      {turns > 1 && <Btn onClick={() => void design({ move: [{ id: sel.id, x: sel.x, y: sel.y, rot: (sel.rot + 1) % turns }] })}><Icon n="turn" />Drehen</Btn>}{buyable && <Btn onClick={() => pick(sel.kind, sel.look)}>Mehr davon</Btn>}
      {!fixed && (canStow(st, sel) ? <><Btn onClick={async () => { if (await design({ stow: [sel.id] })) set({ selected: null }); }}><Icon n="chest" />Einlagern</Btn>{!d.marks && d.category !== 'building' && <Btn color="red" onClick={async () => { if (await act({ type: 'remove', id: sel.id })) { forget(sel.id); sfx('coin'); set({ selected: null }); } }}>Verkaufen: {r.n} <Icon n={r.icon} /></Btn>}</> : <small>Zum Einlagern muss es leer sein.</small>)}<Btn onClick={() => set({ selected: null })}>Zurück</Btn></div>;
  }
  const outside = OBJECT_KINDS.filter((k) => objectDef(k).category !== 'home'), boxed = outside.filter((k) => stock(k) > 0), sum = boxed.reduce((n, k) => n + stock(k), 0), box = cat === 'box', kinds = box ? boxed : outside.filter((k) => group(k) === cat && !(objectDef(k).made && objectDef(k).category === 'plant'));
  const wants = (k: ObjectKind) => Object.entries(objectDef(k).needs ?? {}) as [ItemId, number][], lacks = (k: ObjectKind) => wants(k).some(([i, n]) => (inv[i] ?? 0) < n);
  const choose = (k: ObjectKind) => {
    const d = objectDef(k), no = stock(k) ? null : d.spirit ? `${d.name} ist ein Geschenk von ${d.spirit}.` : d.made ? HANDMADE[k] ? `${d.name} baust du selbst: im Rucksack unter „Werkeln“.` : `${d.name} baut dir Oskar in der Schmiede im Dorf.` : d.fest && fest?.season !== d.fest ? `${d.name} gibt es nur beim ${FESTS[d.fest].name}.` : d.marks ? (p.life.marks < d.marks ? 'Dafür reichen deine Festmarken nicht.' : null) : d.gems ? (p.gems < d.gems ? 'Dafür reichen deine Sonnentaler nicht.' : null) : p.coins < (d.price ?? 0) ? 'Dafür reichen deine Münzen nicht.' : lacks(k) ? `Hedda braucht dafür ${wants(k).map(([i, n]) => `${n} ${itemName(i)}`).join(' und ')}. Hack Bäume und Steine, dann geht es los.` : null;
    if (no) toast(no, { bad: true }); else pick(k);
  };
  return (
    <div className="tray panel catalog design">
      <div className="topline"><Btn onClick={() => { sfx('click'); set({ framing: true }); }}><Icon n="frame" />Mehrere auswählen</Btn><Undo /><Btn onClick={() => { sfx('click'); setEmpty(true); }}><Icon n="chest" />Farm leerräumen</Btn><small>Halte etwas auf der Farm fest und zieh es an seinen neuen Platz.</small></div>
      <div className="tabs">{[...CATS, ['box', `Lager${sum ? ` (${sum})` : ''}`] as const].map(([id, l]) => <button key={id} type="button" className={cat === id ? 'on' : ''} aria-expanded={cat === id} title={cat === id ? 'Einklappen' : l} onClick={() => { sfx('click'); setCat(cat === id ? '' : id); }}>{l}</button>)}</div>
      {cat === 'yard' && <p>Ställe und Werkstätten baut Hedda aus deinem Holz und Stein. Das dauert zwei Nächte.</p>}
      {box && !boxed.length && <p>Hier landet alles, was du auf der Farm einlagerst.</p>}
      {kinds.length > 0 && <div className="goods">{kinds.map((k) => {
        const d = objectDef(k), n = stock(k), off = !n && !!d.fest && fest?.season !== d.fest, poor = !n && (d.made ? true : d.marks ? p.life.marks < d.marks : d.gems ? p.gems < d.gems : p.coins < (d.price ?? 0) || lacks(k)), r = refund(k);
        return <div key={k} className={`good ${poor || off ? 'poor' : ''}`}><button type="button" title={d.name} onClick={() => choose(k)}><WorldSprite frame={frameFor(k)} size={56} /><span>{d.name}</span><em>{n ? <><Icon n="chest" />{n} da</> : k === 'lawn' ? 'Boden weg' : d.made ? <><Icon n={HANDMADE[k] ? 'wood' : 'anvil'} />{HANDMADE[k] ? 'Werkeln' : 'Schmiede'}</> : <><Icon n={d.marks ? 'marks' : d.gems ? 'gem' : 'coin'} />{d.marks ?? d.gems ?? d.price}{wants(k).map(([i, q]) => <span key={i} className={(inv[i] ?? 0) < q ? 'lack' : ''}><Icon n={i} alt={itemName(i)} />{q}</span>)}</>}</em></button>
          {box && !d.marks && d.category !== 'building' && <button type="button" className="link" onClick={async () => { if (await act({ type: 'sellStored', kind: k })) sfx('coin'); }}>Verkaufen: {r.n} {r.name}</button>}</div>;
      })}</div>}
    </div>
  );
}
