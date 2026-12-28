import { useState } from 'react';
import { boxKey, canStow, isGround, MAX_DESIGN, festAt, FESTS, footprint, isPath, levelOf, NO_DESIGN, objectDef, OBJECT_KINDS, type Brush, type ObjectKind } from '@fl/shared';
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
/** Leiste zum Gestalten der Farm: Katalog, Pinsel, Auswahl und Dekolager. */
export function DecoBar() {
  const fest = festAt(useNow(10_000)), deco = useStore((s) => s.deco), st = useStore((s) => s.state!), selected = useStore((s) => s.selected), picked = useStore((s) => s.picked), framing = useStore((s) => s.framing), brush = useStore((s) => s.brush), [cat, setCat] = useState<string>('path');
  const p = st.player, inv = st.inventory, sel = selected ? st.objects[selected] : undefined, stock = (k: ObjectKind) => inv[boxKey(k)] ?? 0;
  const pick = (k: ObjectKind) => { sfx('click'); set({ deco: { kind: k, rot: 0 }, selected: null, picked: null, brush: small(k) && (isPath(k) || k === 'bridge' || objectDef(k).category === 'fence') ? 'row' : isGround(k) ? 'area' : 'one' }); };
  if (deco) {
    const d = objectDef(deco.kind), n = stock(deco.kind), many = !deco.moveId && small(deco.kind), rim = d.category === 'fence';
    return <div className="tray panel info design"><WorldSprite frame={frameFor(deco.kind)} size={48} /><span><b>{d.name}{n > 0 && ` (${n} im Lager)`}</b><small>{deco.moveId ? 'Tippe auf den neuen Platz.' : deco.kind === 'lawn' ? 'Nimmt Wasser und Böden weg, sie kommen ins Lager.' : d.category === 'wet' ? 'Kommt aufs Wasser.' : !many || brush === 'one' ? 'Tippe auf eine freie Stelle.' : brush === 'row' ? 'Ziehe eine Linie über die Farm.' : rim ? 'Ziehe ein Gehege auf.' : 'Ziehe eine Fläche auf.'}</small></span>
      {many && <div className="tabs">{BRUSHES.map(([b, l]) => <button key={b} type="button" className={brush === b ? 'on' : ''} aria-pressed={brush === b} onClick={() => { sfx('click'); set({ brush: b }); }}>{b === 'area' && rim ? 'Gehege' : l}</button>)}</div>}
      {(d.rots ?? 1) > 1 && <Btn title="Drehen (R)" onClick={() => set({ deco: { ...deco, rot: (deco.rot + 1) % d.rots! } })}><Icon n="turn" /></Btn>}<Undo /><Btn color="green" onClick={() => set({ deco: null, selected: null })}>Fertig</Btn></div>;
  }
  if (picked) {
    const list = picked.ids.flatMap((id) => st.objects[id] ?? []), away = list.filter((o) => canStow(st, o)), what = [list.length && `${list.length} ${list.length === 1 ? 'Ding' : 'Dinge'}`, picked.plots.length && `${picked.plots.length} ${picked.plots.length === 1 ? 'Beet' : 'Beete'}`].filter(Boolean).join(' und ');
    return <div className="tray panel info design"><span><b>{what} ausgewählt</b><small>Halte die Auswahl fest und zieh sie an ihren neuen Platz.</small></span>
      {away.length > 0 && <Btn onClick={async () => { if (await design({ ...NO_DESIGN, stow: away.slice(0, MAX_DESIGN).map((o) => o.id) })) set({ picked: null }); }}><Icon n="chest" />{away.length} einlagern</Btn>}<Undo /><Btn color="green" onClick={() => set({ picked: null })}>Fertig</Btn></div>;
  }
  if (framing) return <div className="tray panel info design"><span><b>Mehrere auswählen</b><small>Ziehe einen Rahmen um alles, was mit soll.</small></span><Btn onClick={() => set({ framing: false })}>Abbrechen</Btn></div>;
  if (sel) {
    const d = objectDef(sel.kind), r = refund(sel.kind), turns = d.rots ?? 1, fixed = d.category === 'building', buyable = !fixed && !d.max;
    return <div className="tray panel info design"><WorldSprite frame={frameFor(sel.kind)} size={48} /><b>{d.name}</b><Btn onClick={() => set({ deco: { kind: sel.kind, rot: sel.rot, moveId: sel.id } })}><Icon n="move" />Verschieben</Btn>
      {turns > 1 && <Btn onClick={() => void design({ move: [{ id: sel.id, x: sel.x, y: sel.y, rot: (sel.rot + 1) % turns }] })}><Icon n="turn" />Drehen</Btn>}{buyable && <Btn onClick={() => pick(sel.kind)}>Mehr davon</Btn>}
      {!fixed && (canStow(st, sel) ? <><Btn onClick={async () => { if (await design({ stow: [sel.id] })) set({ selected: null }); }}><Icon n="chest" />Einlagern</Btn>{!d.marks && <Btn color="red" onClick={async () => { if (await act({ type: 'remove', id: sel.id })) { forget(sel.id); sfx('coin'); set({ selected: null }); } }}>Verkaufen: {r.n} <Icon n={r.icon} /></Btn>}</> : <small>Zum Einlagern muss es leer sein.</small>)}<Btn onClick={() => set({ selected: null })}>Zurück</Btn></div>;
  }
  const outside = OBJECT_KINDS.filter((k) => objectDef(k).category !== 'home'), boxed = outside.filter((k) => stock(k) > 0), sum = boxed.reduce((n, k) => n + stock(k), 0), box = cat === 'box', kinds = box ? boxed : outside.filter((k) => group(k) === cat);
  const choose = (k: ObjectKind) => {
    const d = objectDef(k), no = stock(k) ? null : levelOf(p.xp) < (d.level ?? 1) ? `${d.name} gibt es ab Stufe ${d.level}.` : d.fest && fest?.season !== d.fest ? `${d.name} gibt es nur beim ${FESTS[d.fest].name}.` : d.marks ? (p.life.marks < d.marks ? 'Dafür reichen deine Festmarken nicht.' : null) : d.gems ? (p.gems < d.gems ? 'Dafür reichen deine Sonnentaler nicht.' : null) : p.coins < (d.price ?? 0) ? 'Dafür reichen deine Münzen nicht.' : null;
    if (no) toast(no, { bad: true }); else pick(k);
  };
  return (
    <div className="tray panel catalog design">
      <div className="topline"><Btn onClick={() => { sfx('click'); set({ framing: true }); }}><Icon n="frame" />Mehrere auswählen</Btn><Undo /><small>Halte etwas auf der Farm fest und zieh es an seinen neuen Platz.</small></div>
      <div className="tabs">{[...CATS, ['box', `Lager${sum ? ` (${sum})` : ''}`] as const].map(([id, l]) => <button key={id} type="button" className={cat === id ? 'on' : ''} aria-expanded={cat === id} title={cat === id ? 'Einklappen' : l} onClick={() => { sfx('click'); setCat(cat === id ? '' : id); }}>{l}</button>)}</div>
      {box && !boxed.length && <p>Hier landet alles, was du auf der Farm einlagerst.</p>}
      {kinds.length > 0 && <div className="goods">{kinds.map((k) => {
        const d = objectDef(k), n = stock(k), locked = !n && levelOf(p.xp) < (d.level ?? 1), off = !n && !!d.fest && fest?.season !== d.fest, poor = !n && (d.marks ? p.life.marks < d.marks : d.gems ? p.gems < d.gems : p.coins < (d.price ?? 0)), r = refund(k);
        return <div key={k} className={`good ${poor || locked || off ? 'poor' : ''}`}><button type="button" title={d.name} onClick={() => choose(k)}><WorldSprite frame={frameFor(k)} size={56} /><span>{d.name}</span><em>{n ? <><Icon n="chest" />{n} da</> : locked ? <><Icon n="lock" />Stufe {d.level}</> : k === 'lawn' ? 'Boden weg' : <><Icon n={d.marks ? 'marks' : d.gems ? 'gem' : 'coin'} />{d.marks ?? d.gems ?? d.price}</>}</em></button>
          {box && !d.marks && <button type="button" className="link" onClick={async () => { if (await act({ type: 'sellStored', kind: k })) sfx('coin'); }}>Verkaufen: {r.n} {r.name}</button>}</div>;
      })}</div>}
    </div>
  );
}
