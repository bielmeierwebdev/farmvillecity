import { ELF_CREW, ELF_JOB_IDS, ELF_JOBS, ELF_TERMS, elfPower, ELVES, item, type Elf, type ElfJob } from '@fc/content';
import { crewOf, elfFound, elfHearts, elvesOnFarm, type SaveState } from '@fc/rules';
import { useState } from 'react';
import { act } from '../../state/act';
import { closePanel, openPanel } from '../../state/ui';
import { Icon } from '../Icon';
import { Button } from '../parts';
import { Pic } from '../Pic';
import { Grid, Row, Tabs, Window } from '../Window';
import { Hearts } from './Talk';

const Face = ({ id, k = 2 }: { id: number; k?: number }) => <Pic sheet="fest" id={`elfe-${id}-0`} k={k} />;
const days = (n: number) => (n === 1 ? 'einen Tag' : `${n} Tage`);
/** Was eine Elfe gerade macht. days zählt die Morgen, die noch kommen. */
function busy(s: SaveState, e: Elf) { const w = crewOf(s, e.id); return w.job ? `${ELF_JOBS[w.job]}, ${w.days ? `noch ${days(w.days)}` : 'heute zum letzten Mal'}` : w.days ? `Ruht sich noch ${days(w.days)} aus` : 'Hat Zeit für dich'; }

/** Die Liste aus dem Brief: Hinweise zu den Gesuchten, dahinter die Gefundenen */
export function ElfList({ s }: { s: SaveState }) {
  const found = ELVES.filter((e) => elfFound(s, e.id)), rest = ELVES.filter((e) => !elfFound(s, e.id)), [tab, setTab] = useState<'suchen' | 'gefunden'>('suchen'), areas = [...new Set(ELVES.map((e) => e.area))];
  return <Window title="Elfenliste" wide><Tabs list={[['suchen', `Hinweise (${rest.length})`], ['gefunden', `Gefunden (${found.length} von ${ELVES.length})`]]} now={tab} onPick={setTab} />
    {tab === 'suchen' && (rest.length ? <><p className="hint">Kichert es, ist jemand in der Nähe. Siehst du nur ein Glitzern, fass hin. Manche kommen nur zu bestimmten Zeiten, bei bestimmtem Wetter oder wenn du etwas mitbringst.</p>{areas.map((a) => { const l = ELVES.filter((e) => e.area === a), open = l.filter((e) => !elfFound(s, e.id)); return <section key={a} className="elf-area"><h3>{a} <small>{l.length - open.length} von {l.length}</small></h3><ul className="list">{open.map((e) => <Row key={e.id} icon="z-elfe" title="???" sub={e.hint} />)}{!open.length && <li className="sub">Hier hast du alle gefunden.</li>}</ul></section>; })}</> : <p>Alle {ELVES.length} gefunden! Der Wald tut so, als wäre nichts gewesen. Er kichert aber.</p>)}
    {tab === 'gefunden' && <>{found.length > 0 && <p>{elvesOnFarm(s).length} von höchstens {ELF_CREW} Elfen helfen gerade auf dem Hof.</p>}<ul className="list">{found.map((e) => <Row key={e.id} face={<Face id={e.id} />} title={e.name} sub={<>{e.area}. {busy(s, e)}<br /><Hearts n={elfHearts(s, e.id)} max={5} /></>}><Button onClick={() => openPanel({ id: 'elfe', elf: e.id })}>{crewOf(s, e.id).job ? 'Ansehen' : 'Um Hilfe bitten'}</Button></Row>)}{!found.length && <li className="sub">Noch keine. Sie sehen dich aber längst.</li>}</ul></>}
  </Window>;
}
/** Eine gefundene Elfe: reden, schenken, um Hilfe bitten. Schenken geht nur, wenn man vor ihr steht. */
export function ElfPanel({ s, id, here, first }: { s: SaveState; id: number; here: boolean; first: boolean }) {
  const e = ELVES[id]!, w = crewOf(s, id), h = elfHearts(s, id), [job, setJob] = useState<ElfJob>('giessen'), [mode, setMode] = useState<'reden' | 'geschenk'>('reden'), [said, setSaid] = useState<string | null>(null), full = elvesOnFarm(s).length >= ELF_CREW;
  if (mode === 'geschenk') return <Window title={`Geschenk für ${e.name}`}><p className="sub">Ein Geschenk am Tag. Was ihr am besten gefällt, merkst du an der Antwort.</p><Grid slots={s.bag.slots} dim={(x) => !item(x.id).price || item(x.id).cat === 'geraet'} onPick={async (i) => { const x = s.bag.slots[i]; if (!x || !(await act('elfGift', { id, i }))) return; setSaid(x.id === e.love ? `${e.name} macht einen Purzelbaum in der Luft. ${item(x.id).name} ist das Allerbeste!` : `${e.name} dreht das Geschenk dreimal um und versteckt es sofort. Ein gutes Zeichen.`); setMode('reden'); }} /><Button kind="quiet" onClick={() => setMode('reden')}>Doch nicht</Button></Window>;
  return <Window title={e.name}><div className="keeper"><Face id={id} k={4} /><div><p>{said ?? (first ? e.text : e.chat)}</p><p className="sub">{e.area}. {busy(s, e)}</p><Hearts n={h} max={5} /></div></div>
    {w.job ? <div className="row"><Button kind="quiet" onClick={async () => { if (await act('elfHome', { id })) setSaid(`${e.name} winkt mit beiden Händen und ist weg.`); }}>Nach Hause schicken</Button></div>
      : w.days ? null : <section><h3>Um Hilfe bitten</h3><div className="choices">{ELF_JOB_IDS.map((j) => <button key={j} type="button" className="button quiet" aria-pressed={job === j} onClick={() => setJob(j)}>{ELF_JOBS[j]}</button>)}</div>
        <p className="sub">{e.name} schafft jeden Morgen {elfPower(h, job)} {job === 'tiere' ? 'Tiere: streicheln, füttern, Milch, Eier und Wolle holen' : 'Felder'}.{job === 'giessen' ? '' : ' Alles landet in der Verkaufskiste, bis zum Abend kannst du es herausnehmen.'} Los geht es morgen früh.</p>
        <div className="choices">{ELF_TERMS.map((t) => <Button key={t.days} disabled={h < t.hearts || full} title={h < t.hearts ? `Ab ${t.hearts} Herzen` : ''} onClick={async () => { if (await act('elfHelp', { id, job, days: t.days })) setSaid(`„Abgemacht! ${days(t.days)[0]!.toUpperCase()}${days(t.days).slice(1)}. Ich bringe meine eigene Mütze mit.“`); }}>{t.days === 1 ? '1 Tag' : `${t.days} Tage`}{h < t.hearts ? ` (ab ${t.hearts} Herzen)` : ''}</Button>)}</div>{full && <p className="sub">Es helfen schon {ELF_CREW} Elfen. Mehr geben nur Gekicher.</p>}</section>}
    <div className="row">{here && w.gift !== s.clock.dayIndex && <Button kind="quiet" onClick={() => setMode('geschenk')}><Icon id="z-herz" k={1.5} /> Etwas schenken</Button>}<Button kind="quiet" onClick={() => openPanel({ id: 'elfen' })}>Elfenliste</Button><Button kind="quiet" onClick={closePanel}>Bis bald</Button></div>
  </Window>;
}
