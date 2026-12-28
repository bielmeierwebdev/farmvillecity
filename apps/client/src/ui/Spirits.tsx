import { useCallback, useEffect, useRef, useState } from 'react';
import { dayIndexOf, ITEM_IDS, itemName, objectDef, SPIRIT_IDS, SPIRIT_NAMES, SPIRIT_REWARD, SPIRIT_STAGES, spiritDef, spiritStage, spiritTalk, spiritTaste, type ItemId, type Say, type SpiritId } from '@fl/shared';
import { emit } from '../bus';
import { sfx } from '../game/sfx';
import { send } from '../net/session';
import { get, now, useStore } from '../store';
import { Btn, Icon, WorldSprite } from './bits';

type Line = Say & { note?: boolean };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const Stars = ({ n }: { n: number }) => <span className="hearts" role="img" aria-label={`Stufe ${n} von ${SPIRIT_STAGES.length}`}>{SPIRIT_STAGES.map((_, i) => <Icon key={i} n={i < n ? 'heart' : 'heart_empty'} />)}</span>;
/** Gespräch mit einem geheimnisvollen Wesen. Punkte und Segen vergibt der Server. */
export function SpiritTalk({ onClose }: { onClose: () => void }) {
  const id = useStore((s) => s.spirit); return id && <Chat key={id} id={id} close={onClose} />;
}
function Chat({ id, close }: { id: SpiritId; close: () => void }) {
  const d = spiritDef(id), bond = useStore((s) => s.state!.player.life.spirits[id]), inv = useStore((s) => s.state!.inventory), today = dayIndexOf(now()), stage = spiritStage(bond);
  const [queue, setQueue] = useState<Line[]>([]), [shown, setShown] = useState(0), [mode, setMode] = useState<'menu' | 'gift' | 'bye'>('menu'), [busy, setBusy] = useState(true), begun = useRef(false), count = useRef(0);
  const line = queue[0], typing = !!line && shown < line.text.length, last = queue.length === 1, choosing = !!line && !typing && last && !busy;
  const say = useCallback((l: Line[], m: 'menu' | 'bye' = 'menu') => { setQueue(l); setShown(calm ? 999 : 0); setMode(m); }, []);
  /** Schickt den Schritt ab und hängt an, was eine neue Stufe mit sich bringt. */
  const step = useCallback(async (kind: 'talk' | 'gift' | 'bless', lines: Line[], item?: ItemId) => {
    const before = spiritStage(get().state!.player.life.spirits[id]); setBusy(true); const p = await send({ type: 'spirit', id, step: kind, item }); setBusy(false); if (!p) { setMode('menu'); return false; }
    const after = spiritStage(get().state!.player.life.spirits[id]), extra: Line[] = [];
    for (let i = before + 1; i <= after; i++) {
      const r = SPIRIT_REWARD[i], got = [r.coins && `${r.coins} Münzen`, r.gems && `${r.gems} Sonnentaler`, i === 3 && `das Andenken „${objectDef(d.keepsake).name}“`].filter(Boolean); sfx('level');
      extra.push({ face: 'laugh', text: d.rise[i - 1] }, { face: 'laugh', note: true, text: `${SPIRIT_NAMES[i]}! Du bekommst ${got.length > 1 ? `${got.slice(0, -1).join(', ')} und ${got[got.length - 1]}` : got[0]}.${i === 2 ? ` Ab jetzt kannst du jeden Tag um „${d.power}“ bitten: Das ${d.powerText}.` : i === 3 ? ' Du kannst es beim Gestalten auf deiner Farm aufstellen.' : i === 4 ? ` „${d.power}“ wirkt ab jetzt noch stärker.` : ''}` });
    }
    say([...lines, ...extra]); return true;
  }, [id, d, say]);
  useEffect(() => { if (begun.current) return; begun.current = true; const first = !get().state!.player.life.spirits[id]; void step('talk', first ? [...d.intro] : [{ face: 'smile', text: spiritTalk(id, stage, now(), 0) }]).then((ok) => { if (!ok) close(); }); });
  useEffect(() => { if (!typing) return; const t = setTimeout(() => setShown((n) => n + 1), /[.!?…]/.test(line.text[shown - 1] ?? '') ? 170 : 24); return () => clearTimeout(t); }, [typing, shown, line]);
  const next = useCallback(() => { if (!line || busy) return; if (typing) { setShown(line.text.length); return; } if (last) { if (mode === 'bye') close(); return; } setQueue(queue.slice(1)); setShown(calm ? 999 : 0); sfx('click'); }, [line, busy, typing, last, mode, queue, close]);
  const happy = () => emit('mood', { face: 'laugh', ms: 2500 });
  const give = async (i: ItemId) => { const t = spiritTaste(id, i); if (await step('gift', [{ face: t === 'love' ? 'laugh' : 'smile', text: d.gift[t] }], i)) { happy(); sfx('coin'); } };
  const bless = async () => { if (await step('bless', [{ face: 'laugh', text: d.bless }, { face: 'laugh', note: true, text: `„${d.power}“ wirkt!` }])) { happy(); sfx('heart'); } };
  const choices: [string, () => void, string][] = mode === 'gift' ? [['Zurück', () => setMode('menu'), 'close']] : [
    ['Plaudern', () => { count.current++; say([{ face: count.current % 3 ? 'smile' : 'laugh', text: spiritTalk(id, stage, now(), count.current) }]); }, 'talk'],
    ...(stage >= 2 && bond?.bless !== today ? [[`Um „${d.power}“ bitten`, () => void bless(), 'spirit'] as [string, () => void, string]] : []),
    ['Etwas schenken', () => { if (bond?.gift === today) say([{ face: 'smile', text: 'Heute habe ich schon etwas von dir bekommen. Komm lieber einfach so vorbei.' }]); else setMode('gift'); }, 'gift'], ['Auf Wiedersehen', () => say([{ face: 'smile', text: d.bye }], 'bye'), 'heart'],
  ];
  useEffect(() => {
    const f = (e: KeyboardEvent) => { if (e.repeat) return; if (e.key === 'Escape') { close(); return; } const n = Number(e.key); if (choosing && mode !== 'bye' && n >= 1 && n <= choices.length) { choices[n - 1][1](); return; } if ((e.key === ' ' || e.key === 'Enter' || e.key === 'e') && !(document.activeElement instanceof HTMLButtonElement)) { e.preventDefault(); next(); } };
    addEventListener('keydown', f); return () => removeEventListener('keydown', f);
  });
  const goods = ITEM_IDS.filter((i) => inv[i] > 0);
  return (
    <div className="talk" onPointerDown={(e) => { if (e.target === e.currentTarget) next(); }}>
      <section className="panel talkbox" role="dialog" aria-label={`Gespräch mit ${d.name}`}>
        <div className="portrait"><div className={`frame spirit ${id}`}><WorldSprite frame={`spirit.${id}.${line?.face ?? 'smile'}`} size={innerWidth < 820 ? 96 : 192} big /></div></div>
        <div className="speech">
          <header><h2>{d.name}</h2><small>{d.title}</small><Stars n={stage} /></header>
          <p className={`said ${line?.note ? 'note' : ''}`} onClick={next}>{line?.note && <Icon n="spirit" s={48} />}<span aria-live="polite" aria-label={line?.text}>{line?.text.slice(0, shown)}<span className="rest">{line?.text.slice(shown)}</span></span></p>
          {choosing && mode === 'gift' && <div className="grid">{goods.length ? goods.map((c) => <button key={c} type="button" className="slot" title={`${itemName(c)} schenken`} aria-label={`${itemName(c)} schenken`} onClick={() => void give(c)}><Icon n={c} s={48} /><i className="qty">{inv[c]}</i></button>) : <p className="empty">Du hast gerade nichts zum Verschenken dabei.</p>}</div>}
          {choosing && mode !== 'bye' ? <div className="choices">{choices.map(([label, go, icon], i) => <Btn key={label} onClick={go} color={icon === 'spirit' ? 'green' : 'wood'}><Icon n={icon} />{i + 1}. {label}</Btn>)}</div> : line && !typing && !busy && <Btn className="more" onClick={next}>{mode === 'bye' && last ? 'Weitergehen' : 'Weiter'}</Btn>}
        </div>
        <button type="button" className="x" aria-label="Gespräch beenden" onClick={() => { sfx('click'); close(); }}><Icon n="close" /></button>
      </section>
    </div>
  );
}
/** Buch der Wesen: wer schon getroffen wurde, und Hinweise auf die übrigen. */
export function SpiritBook() {
  const mine = useStore((s) => s.state!.player.life.spirits), n = Object.keys(mine).length;
  return <><p><b>{n} von {SPIRIT_IDS.length} Wesen getroffen.</b> Im Tal leben Wesen, die kaum jemand zu Gesicht bekommt. Rede mit ihnen und bring ihnen, was sie mögen.</p>
    <ul className="spirits">{SPIRIT_IDS.map((id) => { const d = spiritDef(id), b = mine[id], st = spiritStage(b); return <li key={id} className={b ? '' : 'missing'}><i><WorldSprite frame={`spirit.${id}.smile`} size={96} big /></i><div><b>{b ? d.name : 'Unbekanntes Wesen'}</b><small>{b ? `${d.title}. ${SPIRIT_NAMES[st]}` : d.hint}</small>{b && <><Stars n={st} /><small>{d.hint}</small>{st >= 2 && <small className="power">„{d.power}“ {d.powerText}.</small>}</>}</div></li>; })}</ul></>;
}
