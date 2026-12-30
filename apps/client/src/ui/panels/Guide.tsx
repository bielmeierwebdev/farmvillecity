import { HOUSES, INTRO, SHOPS, WEEKDAYS, type IntroId } from '@fc/content';
import { houseStands, introDone, introHidden, introStep, unwelcomed, type SaveState } from '@fc/rules';
import { useEffect, useRef, useState } from 'react';
import { act } from '../../state/act';
import { closePanel, openPanel } from '../../state/ui';
import { Icon } from '../Icon';
import { Button } from '../parts';
import { Tabs, Window } from '../Window';
import { Help } from './Day';
import { usePhone } from '../phone';
import { Box } from './Talk';

/** Bild je Schritt */
const ICON: Record<IntroId, string> = { hacken: 'hacke-0', saeen: 'saat-pastinake', giessen: 'giesskanne-0', reden: 'z-herz', schlafen: 'z-kalender', ernten: 'pastinake', verkaufen: 'z-muenze' };
export const touchOnly = () => matchMedia('(pointer: coarse)').matches;
const Moves = () => <ul className="keys">{(touchOnly() ? [['Laufen', 'Daumenstick links, oder auf ein Ziel tippen'], ['Benutzen und ansprechen', 'Runde Taste rechts, oder direkt antippen'], ['Werkzeug wählen', 'In der Leiste unten antippen']] : [['Laufen', 'WASD, Pfeiltasten oder Klick auf ein Ziel'], ['Benutzen und ansprechen', 'Leertaste, E oder Klick'], ['Werkzeug wählen', 'Tasten 1 bis 7 oder Klick in die Leiste']]).map(([a, b]) => <li key={a}><span>{a}</span><b>{b}</b></li>)}</ul>;

/** Adele begrüßt neue Höfe und erklärt das Nötigste */
export function Welcome({ s }: { s: SaveState }) {
  const [page, setPage] = useState(0), name = s.profile.playerName, end = (on: boolean) => { void act('intro', { on }); closePanel(); };
  if (page === 0) return <Box name={name} line={{ who: 'adele', mood: 'freude', text: `Da bist du ja, {name}! Adele Winterstein, Bürgermeisterin. ${s.profile.farmName} gehört jetzt dir, samt Unkraut. Ich habe extra keines entfernt.` }} onNext={() => setPage(1)} />;
  if (page === 1) return <Box name={name} line={{ who: 'adele', mood: 'ruhig', text: 'So kommst du voran:' }}><Moves /><div className="choices"><Button autoFocus onClick={() => setPage(2)}>Verstanden</Button></div></Box>;
  return <Box name={name} line={{ who: 'adele', mood: 'freude', text: 'Ich habe dir einen Zettel mit den ersten Schritten geschrieben. Lass dir Zeit. Solange ein Fenster offen ist, steht die Uhr still.' }}><div className="choices"><Button autoFocus onClick={() => end(true)}>Los geht’s</Button><Button kind="quiet" onClick={() => end(false)}>Ohne Zettel anfangen</Button></div></Box>;
}
/** Der Zettel am Bildrand: immer nur der nächste Schritt */
export function Note({ s }: { s: SaveState }) {
  const phone = usePhone(), [small, setSmall] = useState(phone), [fresh, setFresh] = useState(true), step = introStep(s), seen = useRef(false);
  // Auf dem Handy zeigt ein neuer Schritt kurz seinen Titel, danach bleibt nur das Schildchen
  useEffect(() => { setFresh(true); const t = setTimeout(() => setFresh(false), 9000); return () => clearTimeout(t); }, [step]); const chip = phone && small && !fresh; if (step) seen.current = true; if (introHidden(s) || unwelcomed(s) || !seen.current) return null;
  const n = INTRO.filter((q) => introDone(s, q.id)).length, q = INTRO.find((x) => x.id === step);
  if (!q) return <section className="panel note-card" aria-label="Erste Schritte"><b>Geschafft!</b><p>Du weißt jetzt alles, was ein Hof braucht. Den Rest zeigt dir das Tal.</p><Button onClick={() => void act('intro', { on: false })}>Zettel weglegen</Button></section>;
  return <section className={`panel note-card${chip ? ' chip' : ''}`} aria-label="Erste Schritte" aria-live="polite"><button type="button" className="fold" title={q.title} aria-label={chip ? `${q.title}, Schritt ${n + 1} von ${INTRO.length}` : undefined} aria-expanded={!small} onClick={() => setSmall(!small)}><Icon id={ICON[q.id]} k={2} />{!chip && <b>{q.title}</b>}<small>{n + 1}/{INTRO.length}</small></button>{!small && <p>{q.text}</p>}</section>;
}
const GOODS: Record<string, string> = { kramladen: 'Samen, Dünger, größerer Rucksack', schmiede: 'Bessere Werkzeuge, Erz', baeckerei: 'Brot, Mehl, Butter', wirtshaus: 'Warmes Essen für neue Energie', tierarzt: 'Tiere, Heu, Hund und Katze', zimmerei: 'Ställe und Hausausbau', angelladen: 'Köder und Fischerkram', huette: 'Schwerter, Kohle, Lampenöl', praxis: 'Heilkraut und Ruhetee', marktstand: 'Seltenes und Kurioses' };
const days = (d: string[]) => d.map((x) => x.toLowerCase() + 's').join(' und ');
type Page = 'steuerung' | 'tag' | 'laeden';
export function HelpPanel({ s }: { s: SaveState }) {
  const [page, setPage] = useState<Page>('steuerung'), open = introStep(s) !== null;
  return <Window title="Hilfe" wide><Tabs<Page> list={[['steuerung', 'Steuerung'], ['tag', 'So läuft ein Tag'], ['laeden', 'Läden']]} now={page} onPick={setPage} />
    {page === 'steuerung' && (touchOnly() ? <Moves /> : <Help />)}
    {page === 'tag' && <ul className="notes">{['Ein Tag geht von sechs Uhr früh bis zwei Uhr nachts. In Fenstern und Gesprächen steht die Uhr still.', 'Angeln braucht Geduld: Jeder Wurf dauert eine Viertelstunde. Mit einer besseren Angel geht es schneller.', 'Arbeit kostet Energie. Essen und Schlaf bringen sie zurück.', 'Wer um zwei Uhr nachts noch unterwegs ist, kippt um. Das kostet ein paar Münzen und die halbe Energie.', 'Pflanzen brauchen jeden Tag Wasser. Regen gießt für dich.', 'Was in der Versandkiste liegt, wird über Nacht verkauft.', 'Jeder Bewohner freut sich über ein Gespräch am Tag und bis zu zwei Geschenke in der Woche.', 'Vier Jahreszeiten mit je 28 Tagen. Feste und Geburtstage stehen im Kalender.'].map((t) => <li key={t}>{t}</li>)}</ul>}
    {page === 'laeden' && <ul className="list two">{SHOPS.filter((q) => { const h = HOUSES.find((x) => x.id === q.id); return !h || houseStands(s, h); }).map((q) => <li key={q.id} className="entry"><div className="what"><b>{q.name}</b><div className="sub">{GOODS[q.id]}</div><div className="sub">{q.from} bis {q.to} Uhr, {q.closed.length > 3 ? `nur ${days(WEEKDAYS.filter((_, d) => !q.closed.includes(d)))}` : q.closed.length ? `${days(q.closed.map((d) => WEEKDAYS[d]!))} zu` : 'jeden Tag'}</div></div></li>)}</ul>}
    {open && introHidden(s) && <Button kind="quiet" onClick={() => { void act('intro', { on: true }); closePanel(); }}>Zettel mit den ersten Schritten zeigen</Button>}<Button kind="quiet" onClick={() => openPanel({ id: 'karte' })}>Karte öffnen</Button></Window>;
}
