import { ACHIEVEMENTS, ELVES, FISH, HOUSES, item, ITEMS, MUSEUM_EXTRA, PROJECTS, projectById, SKILL_NAMES, SKILLS, TERRAIN, WORLD_H, WORLD_W } from '@fc/content';
import { done, dateOf, farmLevel, formatDate, gateOpen, houseStands, mineLayout, MAX_LEVEL, museumTakes, openProjects, playerLevel, skill, stillNeeded, xpFor, type SaveState } from '@fc/rules';
import { useEffect, useRef, useState } from 'react';
import { stage } from '../../game/stage';
import { act } from '../../state/act';
import { useGame } from '../../state/store';
import { closePanel } from '../../state/ui';
import { Calendar } from '../Calendar';
import { Icon } from '../Icon';
import { Button } from '../parts';
import { Grid, Row, Tabs, wantIcon, Window } from '../Window';
import { LandList } from './Trade';

export function Projects({ s }: { s: SaveState }) {
  const [tab, setTab] = useState<'projekte' | 'land' | 'fertig'>('projekte'), site = s.world.site, open = openProjects(s);
  return <Window title="Rathaus" wide><Tabs list={[['projekte', 'Stadtprojekte'], ['land', 'Land kaufen'], ['fertig', `Geschafft (${s.world.done.length})`]]} now={tab} onPick={setTab} />
    {tab === 'land' && <LandList s={s} />}{tab === 'fertig' && <ul className="list">{PROJECTS.filter((p) => done(s, p.id)).map((p) => <Row key={p.id} icon="z-pokal" title={p.name} sub={p.done} />)}{!s.world.done.length && <li className="sub">Tage seit dem letzten Fortschritt: viele.</li>}</ul>}
    {tab === 'projekte' && <>{site && <p className="hint">Jaro baut: {projectById.get(site.id)!.name}. Noch {site.days} {site.days === 1 ? 'Tag' : 'Tage'}.</p>}<ul className="list">{open.map((p) => { const left = stillNeeded(s, p.id), all = left.every(([, n]) => !n), any = left.some(([k, n]) => n > 0 && s.bag.slots.some((x) => x?.id === k)); return <Row key={p.id} icon="z-hammer" title={p.name} sub={<><p>{p.desc}</p><ul className="needs">{left.map(([k, n]) => <li key={k} className={n ? 'short' : ''}><Icon id={wantIcon(k)} k={1.5} />{n ? `noch ${n} ${item(k).name}` : `${item(k).name} vollständig`}</li>)}<li className={s.wallet.coins < p.coins ? 'short' : ''}><Icon id="z-muenze" k={1.5} />{p.coins.toLocaleString('de-DE')} Münzen</li></ul></>}>{!all && <Button disabled={!any} onClick={() => void act('donate', { id: p.id })}>Material abgeben</Button>}{all && <Button disabled={!!site || s.wallet.coins < p.coins} onClick={() => void act('startProject', { id: p.id })}>Bauen lassen</Button>}</Row>; })}{!open.length && !site && <li>Alles gebaut. Adele sucht schon nach dem nächsten Fortschritt.</li>}</ul></>}
  </Window>;
}
export function Museum({ s }: { s: SaveState }) {
  const all = [...FISH.map((f) => f.id), ...ITEMS.filter((i) => i.cat === 'edelstein').map((i) => i.id), ...MUSEUM_EXTRA].filter((x, i, l) => l.indexOf(x) === i), have = s.world.museum;
  return <Window title="Museum" wide><p>Noor nimmt Fische, Edelsteine und alte Dinge an. {have.length} von {all.length} stehen in den Vitrinen.</p><h3>Abgeben</h3><Grid slots={s.bag.slots} dim={(x) => !museumTakes(x.id) || have.includes(x.id)} onPick={(i) => s.bag.slots[i] && void act('exhibit', { i })} /><h3>Vitrinen</h3><div className="grid case">{all.map((id) => <span key={id} className={have.includes(id) ? 'slot big' : 'slot big unknown'} title={have.includes(id) ? item(id).name : 'Noch leer'}><Icon id={id} k={2.5} label={have.includes(id) ? item(id).name : 'Noch leer'} /></span>)}</div></Window>;
}
export function Mail({ s }: { s: SaveState }) {
  const [id, setId] = useState<string | null>(null), l = s.mail.find((m) => m.id === id);
  if (l) return <Window title={l.title}><p className="letter">{l.text}</p><p className="sub">{l.from}, {formatDate(l.day)}</p><Button kind="quiet" onClick={() => setId(null)}>Alle Briefe</Button></Window>;
  return <Window title="Post"><ul className="list">{s.mail.map((m) => <Row key={m.id} icon="z-brief" title={m.read ? m.title : <mark>{m.title}</mark>} sub={`${m.from}, ${formatDate(m.day)}`}><Button kind={m.read ? 'quiet' : 'main'} onClick={() => { setId(m.id); if (!m.read) void act('read', { id: m.id }); }}>{m.items.length ? 'Öffnen' : 'Lesen'}</Button></Row>)}{!s.mail.length && <li className="sub">Der Kasten ist leer.</li>}</ul></Window>;
}
export function Progress({ s }: { s: SaveState }) {
  const [tab, setTab] = useState<'koennen' | 'erfolge' | 'elfen' | 'flut'>('koennen'), found = Object.keys(s.world.elves).length, flut = s.world.flags.filter((f) => f.startsWith('flut')).length;
  return <Window title="Fortschritt" wide><Tabs list={[['koennen', 'Können'], ['erfolge', `Erfolge (${s.stats.done.length} von ${ACHIEVEMENTS.length})`], ['elfen', `Elfen (${found} von ${ELVES.length})`], ['flut', `Flutnacht (${flut} von 9)`]]} now={tab} onPick={setTab} />
    {tab === 'koennen' && <><p>{s.profile.playerName} ist Stufe {playerLevel(s)}, {s.profile.farmName} ist Hofstufe {farmLevel(s)}.</p><ul className="list">{SKILLS.map((k) => { const l = skill(s, k), xp = s.player.xp[k], a = l ? xpFor(l) : 0, b = xpFor(l + 1); return <li key={k} className="skill"><b>{SKILL_NAMES[k]}</b><span>{l}</span><span className="meter"><i style={{ width: `${l >= MAX_LEVEL ? 100 : ((xp - a) / (b - a)) * 100}%` }} /></span></li>; })}</ul></>}
    {tab === 'erfolge' && <ul className="list">{ACHIEVEMENTS.map((a) => { const ok = s.stats.done.includes(a.id), v = Math.min(a.goal, s.stats.counts[a.stat] ?? 0); return <Row key={a.id} icon="z-pokal" title={ok ? <mark>{a.name}</mark> : a.name} sub={`${a.desc} ${v.toLocaleString('de-DE')} von ${a.goal.toLocaleString('de-DE')}, Belohnung ${a.coins.toLocaleString('de-DE')} Münzen`} />; })}</ul>}
    {tab === 'elfen' && <ul className="list">{ELVES.map((e) => <Row key={e.id} icon="z-elfe" title={e.id in s.world.elves ? e.name : '???'} sub={e.id in s.world.elves ? `${e.area}. ${e.text}` : `${e.area}. ${e.hint}`} />)}</ul>}
    {tab === 'flut' && <p>{flut ? `Du kennst ${flut} von neun Bruchstücken der Flutnacht. Die Szenen kannst du bei den Bewohnern noch einmal erleben.` : 'Vor zwanzig Jahren kam die Flut. Wer dich gut kennt, erzählt vielleicht davon.'}</p>}
  </Window>;
}
export const CalendarPanel = ({ s }: { s: SaveState }) => <Window title="Kalender" wide><Calendar dayIndex={s.clock.dayIndex} birthday={s.profile.birthday} /></Window>;
const COLOR: Record<string, string> = { '#': '#1e5c38', '^': '#6c6478', r: '#8c8078', m: '#6c7c50', w: '#3c8c3c', z: '#48a878', f: '#5cb83c', e: '#d8a048', g: '#58b840', t: '#64c048', p: '#e0b468', b: '#74cc50', s: '#f0d890', '~': '#2c68a8', a: '#3c88c8', '.': '#e8b858', '=': '#9c6434' };
export function MapPanel({ s }: { s: SaveState }) {
  const ref = useRef<HTMLCanvasElement>(null), w = stage.scene;
  useEffect(() => { const g = ref.current!.getContext('2d')!; for (let y = 0; y < WORLD_H; y++) for (let x = 0; x < WORLD_W; x++) { g.fillStyle = COLOR[TERRAIN[y]![x]!] ?? '#000'; g.fillRect(x, y, 1, 1); } for (const h of HOUSES) if (houseStands(s, h)) { g.fillStyle = '#3a1f33'; g.fillRect(h.x - 1, h.y - 1, h.w + 2, h.h + 2); g.fillStyle = '#d8483c'; g.fillRect(h.x, h.y, h.w, h.h); } }, [s]);
  const out = w?.place.kind === 'welt', areas: [string, number, number][] = [['Dein Hof', 131, 82], ['Dorf', 108, 119], ['Marktplatz', 145, 135], ['Wald', 70, 70], ['Berge und Mine', 104, 32], ['Hafen', 134, 155], ['Strand', 40, 182], ['Festwiese', 66, 150], ['Wohnviertel', 62, 124], ...(gateOpen(s, 'bruecke') ? [['Ostufer', 212, 118], ['Bergsee', 218, 72]] as [string, number, number][] : []), ...(gateOpen(s, 'hecke') ? [['Zauberhain', 22, 72]] as [string, number, number][] : []), ...(gateOpen(s, 'moorpfad') ? [['Hochmoor', 208, 20]] as [string, number, number][] : []), ...(done(s, 'hafen') ? [['Leuchtturminsel', 222, 166]] as [string, number, number][] : [])];
  return <Window title="Karte" wide><div className="map"><canvas ref={ref} width={WORLD_W} height={WORLD_H} />{areas.map(([n, x, y]) => <span key={n} style={{ left: `${(x / WORLD_W) * 100}%`, top: `${(y / WORLD_H) * 100}%` }}>{n}</span>)}{out && w && <i title="Du" style={{ left: `${(w.px / WORLD_W) * 100}%`, top: `${(w.py / WORLD_H) * 100}%` }} />}</div>{!out && <p className="sub">Du bist gerade drinnen.</p>}</Window>;
}
export function Ferry({ s }: { s: SaveState }) { const w = stage.scene, island = (w?.px ?? 0) > 200; return <Window title="Fähre"><p>{island ? 'Die Fähre wartet am Steg der Leuchtturminsel.' : 'Die Fähre fährt zur Leuchtturminsel. Die Überfahrt ist kostenlos, seit Adele das unterschrieben hat.'}</p><Button onClick={() => { closePanel(); void w?.go('welt', island ? 123 : 214, island ? 172 : 178, 'up'); }}>{island ? 'Zurück zum Hafen' : 'Übersetzen'}</Button>{dateOf(s.clock.dayIndex).season === 'winter' && <p className="sub">Im Winter knirscht das Eis unter dem Bug.</p>}</Window>; }
export function Lift({ s }: { s: SaveState }) {
  const w = stage.scene, inside = w?.place.kind === 'mine', levels = [1, ...Array.from({ length: Math.floor(s.mine.deepest / 5) }, (_, i) => (i + 1) * 5)];
  const ride = async (level: number) => { closePanel(); if (!(await act('mine', { level }))) return; const l = mineLayout(useGame.getState().state!.mine.seed, level); await w?.go(`mine:${level}`, l.start[0], l.start[1] + 1, 'down'); };
  return <Window title={inside ? `Ebene ${s.mine.level}` : 'Mine'}><p className="sub">Tiefste Ebene bisher: {s.mine.deepest}. Der Aufzug hält auf jeder fünften.</p><div className="levels">{levels.map((l) => <Button key={l} kind="quiet" onClick={() => void ride(l)}>{l}</Button>)}</div>{inside && <Button onClick={async () => { closePanel(); await act('mine', { level: 0 }); await w?.go('welt', 104, 18, 'down'); }}>Nach oben ans Licht</Button>}</Window>;
}
