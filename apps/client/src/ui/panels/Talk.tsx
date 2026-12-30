import { animalById, giftLine, item, KID_TALK, lineFor, npcById, replyLines, RESIDENTS, SCENES, type Line, type Scene } from '@fc/content';
import { animalHearts, feastNow, giftLeft, grown, hash, hearts, isBirthday, isRain, kidHurdle, relation, sceneFor, seasonOf, taste, textHash, type SaveState } from '@fc/rules';
import { useEffect, useState } from 'react';
import { act } from '../../state/act';
import { closePanel } from '../../state/ui';
import { Icon } from '../Icon';
import { Button, Portrait, type Expression } from '../parts';
import { Grid, Row, Window } from '../Window';
import { Sell } from './Trade';

const full = (id: string) => RESIDENTS.find((r) => r.id === id)?.name ?? '';
export const Hearts = ({ n, max = 10 }: { n: number; max?: number }) => <span className="hearts" role="img" aria-label={`${n} von ${max} Herzen`}>{Array.from({ length: max }, (_, i) => <i key={i} className={i < n ? 'full' : ''} />)}</span>;
/** Dialogkasten unten im Bild. Antippen, Leertaste oder Eingabe blättert weiter. */
export function Box({ line, name, onNext, children }: { line: Line; name: string; onNext?: (() => void) | undefined; children?: React.ReactNode }) {
  useEffect(() => { if (!onNext) return; const k = (e: KeyboardEvent) => { if (e.repeat || e.target instanceof HTMLButtonElement) return; if (e.code === 'Space' || e.key === 'Enter' || e.code === 'KeyE') { e.preventDefault(); onNext(); } }; const t = setTimeout(() => window.addEventListener('keydown', k), 120); return () => { clearTimeout(t); window.removeEventListener('keydown', k); }; }, [onNext]);
  const you = line.who === 'du', who = you ? null : line.who; return <div className="shade low"><section className={who ? 'panel speech dialog' : 'panel speech dialog plain'} role="dialog" aria-modal="true" onClick={onNext}><div className="words"><p aria-live="polite" className={line.who === null ? 'told' : ''}>{line.text.replaceAll('{name}', name)}</p>{children}{onNext && <span className="next" aria-hidden="true" />}</div>{who && <div className="face"><Portrait id={who} expression={line.mood as Expression} /><span className="nameplate">{full(who)}</span></div>}</section></div>;
}
export function TalkPanel({ s, npc }: { s: SaveState; npc: string }) {
  const [lines, setLines] = useState<Line[] | null>(null), [mode, setMode] = useState<'reden' | 'geschenk' | 'szene' | 'kind'>('reden'), [scene, setScene] = useState<Scene | null>(null), name = s.profile.playerName, next = sceneFor(s, npc), h = hearts(s, npc), n = npcById.get(npc)!;
  useEffect(() => { const feast = !!feastNow(s); setLines([lineFor(npc, { hearts: h, rain: isRain(s.clock.weather), season: seasonOf(s), feast, married: s.social.married === npc, day: s.clock.dayIndex }, hash(s.clock.dayIndex, textHash(npc), Math.floor(s.clock.minute / 120)))]); void act('talk', { npc });
    // Der Satz soll beim Reden stehen bleiben, auch wenn sich der Stand ändert
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [npc]);
  if (scene) return <ScenePlay scene={scene} name={name} npc={npc} />;
  if (mode === 'geschenk') return <Window title={`Geschenk für ${full(npc)}`}><p className="sub">{isBirthday(s, npc) ? 'Heute ist Geburtstag, da zählt ein Geschenk achtfach.' : 'Zwei Geschenke je Woche, höchstens eines am Tag.'}</p><Grid slots={s.bag.slots} dim={(x) => !item(x.id).price && x.id !== 'mondanhaenger'} onPick={async (i) => { const x = s.bag.slots[i]; if (!x) return; const birthday = isBirthday(s, npc), t = taste(npc, x.id), special = x.id === 'mondanhaenger' || (x.id === 'blumenstrauss' && n.marry && !relation(s, npc).dating); if (!(await act('gift', { npc, i }))) return; setMode('reden'); setLines([special ? { who: npc, mood: 'verlegen', text: x.id === 'mondanhaenger' ? 'Ja. Ja! In drei Tagen, dann ist alles fertig. Ich ziehe mit einem Koffer ein. Vielleicht mit zweien.' : 'Die sind für mich? Dann sind wir jetzt also … ja. Das sind wir.' } : giftLine(npc, t, birthday)]); }} /><Button kind="quiet" onClick={() => setMode('reden')}>Doch nicht</Button></Window>;
  if (mode === 'kind') return <Box line={{ who: npc, mood: 'verlegen', text: KID_TALK[npc]!.ask }} name={name}><div className="choices"><Button onClick={async () => { if (!(await act('askKid'))) return; setMode('reden'); setLines([{ who: npc, mood: 'freude', text: KID_TALK[npc]!.yes }]); }}>Ja, ein Kind, egal ob geboren oder aufgenommen</Button><Button kind="quiet" onClick={() => setMode('reden')}>Noch nicht</Button></div></Box>;
  const now = lines?.[0]; if (!now) return null; const more = lines!.length > 1;
  return <Box line={now} name={name} onNext={more ? () => setLines(lines!.slice(1)) : undefined}>{!more && <div className="choices"><Hearts n={h} />{next && <Button onClick={() => setScene(next)}>{next.title}</Button>}{giftLeft(s, npc) && <Button kind="quiet" onClick={() => setMode('geschenk')}>Etwas schenken</Button>}{s.social.married === npc && !kidHurdle(s) && <Button kind="quiet" onClick={() => setMode('kind')}>Über ein Kind sprechen</Button>}<Button kind="quiet" onClick={closePanel}>Bis bald</Button></div>}</Box>;
}
/** Herzszene. Gespeichert wird sie erst am Ende, wer abbricht, kann sie noch einmal erleben. */
export function ScenePlay({ scene, name, npc, replay }: { scene: Scene; name: string; npc: string; replay?: () => void }) {
  const [list, setList] = useState(scene.lines), [i, setI] = useState(0), [answered, setAnswered] = useState(!scene.choice), line = list[i], end = () => { if (replay) replay(); else closePanel(); };
  const finish = async (choice: number) => { if (!replay) await act('scene', { npc, choice }); };
  if (!line) { if (!answered) { const c = scene.choice!; return <Box line={{ who: null, mood: 'ruhig', text: c.ask }} name={name}><div className="choices col">{c.options.map(([t, , reply], k) => <Button key={k} kind="quiet" onClick={() => { setAnswered(true); void finish(k); const r = replyLines(npc, reply); if (r.length) { setList(r); setI(0); } else end(); }}>{t.replaceAll('{name}', name)}</Button>)}</div></Box>; } return null; }
  const last = i === list.length - 1; return <Box line={line} name={name} onNext={() => { if (!last || !answered) setI(i + 1); else { if (!scene.choice) void finish(0); end(); } }} />;
}
export const TextPanel = ({ text, title, name }: { text: string; title?: string | undefined; name: string }) => <Box line={{ who: null, mood: 'ruhig', text: title ? `${title}. ${text}` : text }} name={name} onNext={closePanel} />;
export function AnimalPanel({ s, id }: { s: SaveState; id: number }) {
  const a = s.animals.list.find((x) => x.id === id); if (!a) return <Window title="Tier"><p>Dieses Tier ist nicht mehr hier.</p></Window>; const k = animalById.get(a.kind)!;
  return <Window title={a.name}><p className="sub">{k.name}, {grown(a) ? 'ausgewachsen' : `noch ${k.grow - a.age} Tage klein`}, {a.fed ? 'satt' : 'hungrig'}</p><Hearts n={animalHearts(a)} /><div className="row"><Button disabled={a.petted} onClick={() => void act('pet', { id })}>{a.petted ? 'Heute gestreichelt' : 'Streicheln'}</Button><Button disabled={!a.ready} onClick={() => void act('gather', { id })}>{a.ready ? `${item(k.product).name} nehmen` : `Noch keine Gabe: ${item(k.product).name}`}</Button></div><Sell s={s} id={id} /></Window>;
}
export function People({ s }: { s: SaveState }) {
  const [who, setWho] = useState<string | null>(null), [scene, setScene] = useState<Scene | null>(null), n = who ? npcById.get(who)! : null, r = who ? relation(s, who) : null, p = who ? RESIDENTS.find((q) => q.id === who)! : null;
  if (scene) return <ScenePlay scene={scene} name={s.profile.playerName} npc={scene.npc} replay={() => setScene(null)} />;
  if (n && r && p) { const seen = SCENES.filter((x) => x.npc === who && r.scenes.includes(x.id)), likes = hearts(s, n.id) >= 2; return <Window title={p.name}><div className="keeper"><Portrait id={p.id} /><div><p>{p.job}</p><p>Geburtstag am {p.birthday.day}. {({ fruehling: 'Frühling', sommer: 'Sommer', herbst: 'Herbst', winter: 'Winter' })[p.birthday.season]}</p><Hearts n={hearts(s, n.id)} />{r.dating && <p>{s.social.married === n.id ? 'Verheiratet mit dir' : 'Ihr seid ein Paar'}</p>}</div></div><h3>Liebt</h3>{likes ? <p className="icons">{n.love.filter((x) => !x.startsWith('*')).map((x) => <span key={x} title={item(x).name}><Icon id={x} k={2} label={item(x).name} /></span>)}<Icon id={n.dish} k={2} label={item(n.dish).name} /></p> : <p className="sub">Ab zwei Herzen weißt du mehr.</p>}<h3>Gemeinsame Momente</h3><ul className="list">{seen.map((x) => <li key={x.id}><Button kind="quiet" onClick={() => setScene(x)}>{x.title}</Button></li>)}{!seen.length && <li className="sub">Noch keine.</li>}</ul><Button kind="quiet" onClick={() => setWho(null)}>Alle Bewohner</Button></Window>; }
  return <Window title="Bewohner" wide><ul className="list two">{RESIDENTS.filter((q) => npcById.has(q.id) && (s.social.people[q.id] || !['amara', 'kofi', 'nela', 'valentin', 'lior', 'juna', 'eska', 'fenn'].includes(q.id))).map((q) => <Row key={q.id} face={<Portrait id={q.id} expression="ruhig" small />} title={q.name} sub={<Hearts n={hearts(s, q.id)} />}><Button kind="quiet" onClick={() => setWho(q.id)}>Mehr</Button></Row>)}</ul></Window>;
}
