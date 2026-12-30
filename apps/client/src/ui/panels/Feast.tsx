import { FEAST_SHOP, FEASTS, item, RESIDENTS } from '@fc/content';
import { dateOf, feastNow, hash, feastRunning, juryTakes, partnerOf, rivals, type Look, type SaveState } from '@fc/rules';
import { useEffect, useRef, useState } from 'react';
import { act } from '../../state/act';
import { clock } from '../../state/clock';
import { Icon } from '../Icon';
import { Pic, useFloor } from '../Pic';
import { Button, Portrait } from '../parts';
import { Grid, Row, Tabs, Window } from '../Window';
import { stage } from '../../game/stage';
import { Tug } from './Fish';
import { Figure } from './Look';

const full = (id: string) => RESIDENTS.find((r) => r.id === id)!.name;
export function FeastPanel({ s }: { s: SaveState }) {
  const f = feastNow(s), [tab, setTab] = useState<'fest' | 'stand'>('fest'), [play, setPlay] = useState(false); if (!f || !feastRunning(s, clock.minute)) return <Window title="Fest"><p>Das Fest ist vorbei.</p></Window>;
  const name = FEASTS.find((x) => x.id === f.id)!.name, r = s.feast?.day === s.clock.dayIndex && s.feast.played ? s.feast : null, send = (score: number, i = 0, animal = 0) => { setPlay(false); void act('feast', { score, i, animal }); };
  if (play && !r) return <Window title={name} wide lock>{f.kind === 'suche' ? <Search season={dateOf(s.clock.dayIndex).season} what={f.what!} onEnd={send} /> : f.kind === 'takt' ? <Dance look={s.profile.look} onEnd={(n) => { stage.scene?.dance(9000); send(n); }} /> : f.kind === 'angeln' ? <Contest onEnd={send} /> : <Snow onEnd={send} />}</Window>;
  return <Window title={name} wide><Tabs list={[['fest', 'Mitmachen'], ['stand', `Feststand (${s.wallet.tokens} Festmünzen)`]]} now={tab} onPick={setTab} />
    {tab === 'stand' ? <ul className="list">{FEAST_SHOP.map(([id, n]) => <Row key={id} icon={id} title={item(id).name} sub={item(id).desc}><Button disabled={s.wallet.tokens < n} onClick={() => void act('buyFeast', { id })}>{n} Festmünzen</Button></Row>)}</ul>
      : r ? <Result s={s} /> : <><p>{f.text}</p>{f.kind === 'jury' ? <Jury s={s} kind={f.need!} send={send} /> : f.kind === 'wichteln' ? <Secret s={s} send={send} /> : f.kind === 'wuensche' ? <div className="choices col">{['Glück für den nächsten Tag', 'Ein voller Geldbeutel', 'Dass alle hier einander gernhaben', 'Etwas, das hier noch nie gewachsen ist'].map((t, i) => <Button key={t} kind="quiet" onClick={() => send(100, i)}>{t}</Button>)}</div> : <Button onClick={() => setPlay(true)}>Los geht’s</Button>}</>}
  </Window>;
}
function Result({ s }: { s: SaveState }) { const r = s.feast!, list = [...rivals(s).map((x) => ({ id: x.npc as string | null, points: x.points })), { id: null, points: r.points }].sort((a, b) => b.points - a.points); return r.rank === 0 ? <p>{r.partner ? `Dein Geschenk ging an ${full(r.partner)}. Deines liegt schon im Rucksack.` : 'Das kleine Boot ist unterwegs.'}</p> : <><p>{r.rank === 1 ? 'Du hast gewonnen!' : `Du bist auf Platz ${r.rank}.`} Die Festmünzen kannst du am Stand ausgeben.</p><ol className="list">{list.map((x) => <Row key={x.id ?? 'du'} face={x.id ? <Portrait id={x.id} small /> : undefined} title={x.id ? full(x.id) : <mark>{s.profile.playerName}</mark>} sub={`${x.points} Punkte`} />)}</ol></>; }
function Jury({ s, kind, send }: { s: SaveState; kind: string; send: (score: number, i: number, animal: number) => void }) {
  if (kind === 'tier') return <ul className="list">{s.animals.list.map((a) => <Row key={a.id} title={a.name} sub="Tarek wartet am Zaun."><Button onClick={() => send(0, 0, a.id)}>Vorführen</Button></Row>)}{!s.animals.list.length && <li>Du hast noch kein Tier. Schau zu und klatsch, das zählt auch.</li>}</ul>;
  if (kind === 'ernte') return <><p className="sub">Es zählen die fünf besten Dinge aus deinem Rucksack, du behältst alles.</p><Button disabled={!s.bag.slots.some((x) => x && juryTakes(kind, x.id))} onClick={() => send(0, 0, 0)}>Den Tisch decken</Button></>;
  return <><p className="sub">Wähle etwas aus deinem Rucksack. Die Jury behält es.</p><Grid slots={s.bag.slots} dim={(x) => !juryTakes(kind, x.id)} onPick={(i) => { const x = s.bag.slots[i]; if (x && juryTakes(kind, x.id)) send(0, i, 0); }} /></>;
}
function Secret({ s, send }: { s: SaveState; send: (score: number, i: number) => void }) { const p = partnerOf(s); return <><div className="keeper"><Portrait id={p} small /><p>Auf deinem Zettel steht: <b>{full(p)}</b>. Was legst du ein?</p></div><Grid slots={s.bag.slots} dim={(x) => item(x.id).cat === 'saat' || !item(x.id).price} onPick={(i) => { const x = s.bag.slots[i]; if (x && item(x.id).cat !== 'saat' && item(x.id).price) send(0, i); }} /></>; }

/** Suchen: Verstecktes taucht kurz zwischen den Büscheln auf */
const HIDE = ['busch', 'hochgras', 'margerite', 'butterblume', 'kraut', 'klee', 'stein', 'hochgras2'], BEACH = ['stein', 'ast', 'geroell'];
function Search({ what, onEnd, season }: { what: string[]; season: string; onEnd: (n: number) => void }) {
  const [left, setLeft] = useState(45), [found, setFound] = useState(0), [spots, setSpots] = useState<{ k: number; at: number; id: string }[]>([]), count = useRef(0), end = useRef(onEnd), sand = what[0] === 'muschel', floor = useFloor(sand ? 'sand' : 'wiese'), pics = sand ? BEACH : HIDE; end.current = onEnd;
  useEffect(() => { let k = 1; const a = setInterval(() => setLeft((n) => n - 1), 1000), b = setInterval(() => setSpots((l) => { const now = l.filter((x) => k - x.k < 4), free = Math.floor(Math.random() * 60); k++; return now.some((x) => x.at === free) ? now : [...now, { k, at: free, id: what[Math.floor(Math.random() * what.length)]! }]; }), 620); return () => { clearInterval(a); clearInterval(b); }; }, [what]);
  useEffect(() => { if (left <= 0) end.current(Math.min(100, count.current * 3)); }, [left]);
  return <><p>Noch {Math.max(0, left)} Sekunden, gefunden: {found}</p><div className="search" style={{ backgroundImage: floor }}>{Array.from({ length: 60 }, (_, i) => { const x = spots.find((q) => q.at === i); return <button key={i} type="button" aria-label={x ? item(x.id).name : 'Nichts zu sehen'} onPointerDown={() => { if (!x) return; count.current++; setFound(count.current); setSpots((l) => l.filter((q) => q !== x)); }}>{hash(i, 5) < (sand ? 0.3 : 0.62) && <Pic id={pics[Math.floor(hash(i, 6) * pics.length)]!} season={season} />}{x && <Icon id={x.id} k={2.5} />}</button>; })}</div></>;
}
const ARROWS = [['ArrowLeft', '←', 'KeyA'], ['ArrowDown', '↓', 'KeyS'], ['ArrowUp', '↑', 'KeyW'], ['ArrowRight', '→', 'KeyD']] as const;
/** Tanzen: den Pfeil drücken, wenn er die Linie erreicht */
function Dance({ look, onEnd }: { look: Look; onEnd: (n: number) => void }) {
  const [move, setMove] = useState('steht');
  const [notes] = useState(() => { let t = 2200; return Array.from({ length: 34 }, () => { t += [500, 500, 750, 1000][Math.floor(Math.random() * 4)]!; return { t, lane: Math.floor(Math.random() * 4) }; }); }), state = useRef<(number | null)[]>(notes.map(() => null)), field = useRef<HTMLDivElement>(null), start = useRef(0), end = useRef(onEnd), [text, setText] = useState('Bereit?'); end.current = onEnd;
  const hit = (lane: number) => { const now = performance.now() - start.current; let best = -1, d = 240; notes.forEach((n, i) => { const q = Math.abs(n.t - now); if (n.lane === lane && state.current[i] === null && q < d) { d = q; best = i; } }); if (best < 0) return; state.current[best] = d < 80 ? 1 : d < 150 ? 0.7 : 0.35; setMove(['tanz3', 'halt', 'trag', 'tanz1'][lane]!); setText(d < 80 ? 'Perfekt!' : d < 150 ? 'Gut' : 'Knapp'); };
  useEffect(() => {
    start.current = performance.now(); let id = 0; const key = (e: KeyboardEvent) => { const l = ARROWS.findIndex((a) => a[0] === e.code || a[2] === e.code); if (l >= 0) { e.preventDefault(); if (!e.repeat) hit(l); } };
    const tick = () => { const now = performance.now() - start.current, kids = field.current?.children; notes.forEach((n, i) => { const el = kids?.[i + 1] as HTMLElement | undefined, y = 82 - ((n.t - now) / 1900) * 82; if (state.current[i] === null && now > n.t + 240) { state.current[i] = 0; setText('Daneben'); } if (el) { el.style.top = `${y}%`; el.style.opacity = state.current[i] !== null || y < -12 ? '0' : '1'; } }); if (now > notes[notes.length - 1]!.t + 900) { end.current(Math.round((state.current.reduce<number>((a, b) => a + (b ?? 0), 0) / notes.length) * 100)); return; } id = requestAnimationFrame(tick); };
    window.addEventListener('keydown', key); id = requestAnimationFrame(tick); return () => { cancelAnimationFrame(id); window.removeEventListener('keydown', key); };
    // Der Tanz beginnt einmal
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <><div className="dancer"><Figure look={look} k={3} pose={move} /><p aria-live="polite">{text}</p></div><div ref={field} className="dance"><div className="line" />{notes.map((n, i) => <span key={i} style={{ left: `${n.lane * 25 + 5}%`, top: '-20%' }}>{ARROWS[n.lane]![1]}</span>)}</div><div className="pads">{ARROWS.map((a, i) => <button key={a[0]} type="button" className="slot big" aria-label={['Links', 'Runter', 'Hoch', 'Rechts'][i]} onPointerDown={() => hit(i)}>{a[1]}</button>)}</div></>;
}
/** Drei Würfe, jeder schwerer als der davor */
function Contest({ onEnd }: { onEnd: (n: number) => void }) { const [n, setN] = useState(0), sum = useRef(0), hard = [3, 5.5, 8][n]!; return <><p>Wurf {n + 1} von 3</p><Tug key={n} hard={hard} onEnd={(won, perfect) => { sum.current += won ? [24, 32, 38][n]! + (perfect ? 2 : 0) : 6; if (n === 2) onEnd(Math.min(100, sum.current)); else setN(n + 1); }} /></>; }
/** Schneeballwerfen auf bewegte Ziele */
function Snow({ onEnd }: { onEnd: (n: number) => void }) {
  const [left, setLeft] = useState(30), [hits, setHits] = useState(0), box = useRef<HTMLDivElement>(null), n = useRef(0), end = useRef(onEnd), floor = useFloor('schnee'); end.current = onEnd;
  useEffect(() => { let id = 0; const t0 = performance.now(), a = setInterval(() => setLeft((q) => q - 1), 1000), tick = (t: number) => { [...(box.current?.children ?? [])].forEach((el, i) => { const q = ((t - t0) / 1000) * (0.7 + i * 0.22) + i * 1.7; (el as HTMLElement).style.left = `${44 + Math.sin(q) * 40}%`; (el as HTMLElement).style.top = `${8 + i * 21 + Math.sin(q * 1.7) * 5}%`; }); id = requestAnimationFrame(tick); }; id = requestAnimationFrame(tick); return () => { clearInterval(a); cancelAnimationFrame(id); }; }, []);
  useEffect(() => { if (left <= 0) end.current(Math.min(100, n.current * 3)); }, [left]);
  return <><p>Noch {Math.max(0, left)} Sekunden, Treffer: {hits}</p><div ref={box} className="snow" style={{ backgroundImage: floor }}>{[0, 1, 2, 3].map((i) => <button key={i} type="button" aria-label="Ziel" onPointerDown={(e) => { n.current += i > 1 ? 2 : 1; setHits((h) => h + 1); const el = e.currentTarget; el.classList.add('hit'); setTimeout(() => el.classList.remove('hit'), 160); }} />)}</div></>;
}
