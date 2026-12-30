import { item, WEATHER_NAMES } from '@fc/content';
import { formatDate, kidArrived, sellPrice, type GameEvent, type SaveState } from '@fc/rules';
import { useState } from 'react';
import { act } from '../../state/act';
import { clock, timeText } from '../../state/clock';
import { closePanel, openPanel, prefer, useUi } from '../../state/ui';
import { Icon } from '../Icon';
import { Button } from '../parts';
import { Settings } from '../Settings';
import { Window } from '../Window';

export function Sleep() { const [busy, setBusy] = useState(false); return <Window title="Schlafen gehen?"><p>Es ist {timeText(clock.minute)} Uhr. Morgen früh um sechs geht es weiter, und deine Farm wird gesichert.</p><div className="row"><Button disabled={busy} onClick={() => { setBusy(true); void act('sleep', { collapsed: false }).then((e) => { if (!e) closePanel(); }); }}>{busy ? 'Gute Nacht …' : 'Gute Nacht'}</Button><Button kind="quiet" disabled={busy} onClick={closePanel}>Noch nicht</Button></div></Window>; }
export function Morning({ s, day }: { s: SaveState; day: Extract<GameEvent, { type: 'dayStarted' }> }) {
  return <Window title={formatDate(day.dayIndex)}><p>{WEATHER_NAMES[day.weather]}. Morgen voraussichtlich: {WEATHER_NAMES[s.clock.tomorrow]}.</p>{day.sold.length > 0 && <><h3>Verkauft</h3><ul className="sold">{day.sold.map((x, i) => <li key={i}><Icon id={x.id} k={2} q={x.q} /><span>{x.n} {item(x.id).name}</span><span>{(sellPrice(s, x) * x.n).toLocaleString('de-DE')}</span></li>)}</ul><p className="money"><Icon id="z-muenze" k={2} />{day.earned.toLocaleString('de-DE')} Münzen</p></>}{day.notes.length > 0 && <ul className="notes">{day.notes.map((n, i) => <li key={i}>{n}</li>)}</ul>}<Button autoFocus onClick={() => (kidArrived(s) ? openPanel({ id: 'taufe' }) : closePanel())}>{kidArrived(s) ? 'Zur Wiege' : 'In den Tag'}</Button></Window>;
}
export const Help = () => <ul className="keys">{[['Laufen', 'WASD oder Pfeiltasten, oder antippen'], ['Benutzen und ansprechen', 'Leertaste, E oder antippen'], ['Hinsetzen', 'Stuhl antippen oder Leertaste davor, Loslaufen steht auf'], ['Möbel umstellen', 'Knopf „Einrichten“ im eigenen Haus'], ['Werkzeug wählen', '1 bis 7'], ['Gegenstand wählen', 'Mausrad, Q und R'], ['Rucksack', 'I'], ['Werkbuch', 'B'], ['Karte', 'M'], ['Kalender', 'K'], ['Hilfe', 'H'], ['Fenster schließen', 'Escape']].map(([a, b]) => <li key={a}><span>{a}</span><b>{b}</b></li>)}</ul>;
export function Options({ s }: { s: SaveState }) {
  const { sound, music, zoom } = useUi(), [account, setAccount] = useState(false); if (account) return <Settings revisionDay={s.clock.dayIndex} onClose={closePanel} />;
  return <Window title="Einstellungen"><label className="range">Geräusche<input type="range" min={0} max={1} step={0.1} value={sound} onChange={(e) => prefer({ sound: Number(e.target.value) })} /></label><label className="range">Musik<input type="range" min={0} max={1} step={0.1} value={music} onChange={(e) => prefer({ music: Number(e.target.value) })} /></label><fieldset><legend>Bildgröße</legend><div className="chips">{([[0.6, 'Weiter weg'], [1, 'Normal'], [1.6, 'Näher']] as const).map(([z, t]) => <button key={z} type="button" aria-pressed={zoom === z} onClick={() => prefer({ zoom: z })}>{t}</button>)}</div></fieldset><Button kind="quiet" onClick={() => openPanel({ id: 'hilfe' })}>Steuerung und Hilfe</Button><Button kind="quiet" onClick={() => setAccount(true)}>Konto, Sicherungen und Abmelden</Button><p><small>Musik: Écrivain, HaelDB, Zane Little Music, Kistol, The Cynic Project (pixelsphere.org), nene, Tarush Singhal, Joth und yd, frei verfügbar über OpenGameArt.</small></p></Window>;
}
