import { KID_HAIR } from '@fc/content';
import { dateOf, kidAge, kidArrived, kidHearts, kidStage, spouseName, type Kid, type SaveState } from '@fc/rules';
import { useEffect, useRef, useState } from 'react';
import { FIGURE, kidLook, kidSheet, type KidArt } from '../../game/tint';
import { act } from '../../state/act';
import { closePanel } from '../../state/ui';
import { Button, Field } from '../parts';
import { Window } from '../Window';
import { Hearts } from './Talk';

/** Ein Kind im Bild: art nennt den Bogen, x und y den Ausschnitt */
function KidPicture({ kid, art, k = 5 }: { kid: Pick<Kid, 'skin' | 'hairColor' | 'top'>; art: KidArt; k?: number }) {
  const ref = useRef<HTMLCanvasElement>(null), baby = art === 'saeugling', w = baby ? 10 : FIGURE.w, h = baby ? 7 : FIGURE.h, look = kidLook(kid), sign = JSON.stringify(look);
  useEffect(() => { let on = true; void kidSheet(art, look, baby ? 10 : 4 * w, 0, w, h).then((c) => { const g = on ? ref.current?.getContext('2d') : null; if (!g) return; g.clearRect(0, 0, w, h); g.drawImage(c, 0, 0); }).catch(() => { /* Ohne Netz bleibt das Bild leer */ }); return () => { on = false; };
    // sign enthält alle Farben
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [art, sign, w, h, baby]);
  return <canvas ref={ref} width={w} height={h} className="figure" style={{ width: w * k, height: h * k }} aria-hidden="true" />;
}
const SEASON = { fruehling: 'Frühling', sommer: 'Sommer', herbst: 'Herbst', winter: 'Winter' };
export function KidPanel({ s, id }: { s: SaveState; id: number }) {
  const k = s.social.kids.find((x) => x.id === id); if (!k) return <Window title="Kind"><p>Hier ist gerade niemand.</p></Window>;
  const stage = kidStage(s, k), born = dateOf(k.born), done = k.hugged === s.clock.dayIndex;
  return <Window title={k.name}><div className="keeper"><KidPicture kid={k} art={stage === 'baby' ? 'saeugling' : stage === 'krabbelt' ? 'krabbel' : k.hair} k={stage === 'baby' ? 9 : 5} /><div><p>{stage === 'baby' ? 'Schläft viel, schaut viel.' : stage === 'krabbelt' ? 'Krabbelt durchs ganze Haus.' : 'Läuft überallhin, am liebsten dir nach.'}</p><p>Bei euch seit {kidAge(s, k)} {kidAge(s, k) === 1 ? 'Tag' : 'Tagen'}, seit dem {born.day}. {SEASON[born.season]}</p><Hearts n={kidHearts(k)} /></div></div><Button disabled={done} onClick={async () => { if (await act('hugKid', { id: k.id })) closePanel(); }}>{done ? 'Heute schon umarmt' : 'Umarmen'}</Button></Window>;
}
/** Das Kind ist da und bekommt seinen Namen */
export function Naming({ s }: { s: SaveState }) {
  const [name, setName] = useState(''), [hair, setHair] = useState<Kid['hair']>('kurz'); if (!kidArrived(s)) return <Window title="Die Wiege"><p>{s.social.expect === null ? 'Die Wiege ist leer.' : `Noch ${s.social.expect - s.clock.dayIndex} Tage.`}</p></Window>;
  return <Window title="Willkommen im Tal"><p>{spouseName(s)} steht neben dir an der Wiege. Ihr flüstert, obwohl niemand schläft. Wie soll euer Kind heißen?</p><form className="stack" onSubmit={async (e) => { e.preventDefault(); if (await act('welcomeKid', { name, hair })) closePanel(); }}><Field label="Name" value={name} maxLength={16} autoFocus autoComplete="off" onChange={(e) => setName(e.target.value)} /><fieldset><legend>Haare, wenn sie einmal wachsen</legend><div className="chips">{KID_HAIR.map(([id, n]) => <button key={id} type="button" aria-pressed={hair === id} onClick={() => setHair(id)}>{n}</button>)}</div></fieldset><Button type="submit" disabled={name.trim().length < 2}>So heißt es</Button></form></Window>;
}
