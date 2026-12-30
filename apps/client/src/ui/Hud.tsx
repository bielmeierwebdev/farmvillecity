import { useEffect, useState } from 'react';
import { ELVES, FEASTS, item, SEASON_NAMES, SPOTS, TOOL_NAMES, TOOLS, WEATHER_NAMES } from '@fc/content';
import { dateOf, farmLevel, feastNow, feastRunning, formatDate, maxEnergy, maxHealth, playerLevel, type SaveState } from '@fc/rules';
import { stage } from '../game/stage';
import { timeText, useClock } from '../state/clock';
import { useGame } from '../state/store';
import { openPanel, toast, useUi, type Panel } from '../state/ui';
import { isHome } from '@fc/content';
import { Furnish } from './Furnish';
import { Icon } from './Icon';
import { Pad } from './Pad';
import { Note } from './panels/Guide';
import { usePhone } from './phone';

const MENU: [Panel['id'], string, string][] = [['rucksack', 'z-rucksack', 'Rucksack'], ['werkbuch', 'z-hammer', 'Bauen'], ['karte', 'z-karte', 'Karte'], ['kalender', 'z-kalender', 'Kalender'], ['leute', 'z-herz', 'Bewohner'], ['freunde', 'z-freunde', 'Freunde'], ['erfolge', 'z-pokal', 'Erfolge'], ['hilfe', 'z-frage', 'Hilfe'], ['einstellungen', 'z-zahnrad', 'Einstellungen']];
const PLACE_NAMES: Record<string, string> = { festwiese: 'auf der Festwiese', strand: 'am Strand', hafen: 'am Hafen', markt: 'auf dem Marktplatz', see: 'am Bergsee', dorfplatz: 'auf dem Dorfplatz' };
export function Hud({ s }: { s: SaveState }) {
  const m = useClock((c) => c.shown), offline = useGame((g) => g.offline), { hand, toasts, place, furnish } = useUi(), { season } = dateOf(s.clock.dayIndex), feast = feastNow(s), e = maxEnergy(s), h = maxHealth(s), unread = s.mail.filter((x) => !x.read).length;
  const phone = usePhone(), [menu, setMenu] = useState(false), elves = Object.keys(s.world.elves).length, d = dateOf(s.clock.dayIndex);
  useEffect(() => { if (!menu) return; const key = (q: KeyboardEvent) => { if (q.key === 'Escape') setMenu(false); }, out = (q: PointerEvent) => { if (!(q.target as Element).closest?.('.menu-bar')) setMenu(false); }; addEventListener('keydown', key); addEventListener('pointerdown', out, true); return () => { removeEventListener('keydown', key); removeEventListener('pointerdown', out, true); }; }, [menu]);
  const go = (p: Panel) => { setMenu(false); openPanel(p); }, elfList = s.world.flags.includes('elfenliste') || elves > 0;
  const life = (s.player.health < h || place.startsWith('mine')) && <Bar kind="life" icon="z-leben" v={s.player.health} max={h} label="Leben" />, energy = <Bar kind="energy" icon="z-energie" v={s.player.energy} max={e} label="Energie" />, level = <small>Stufe {playerLevel(s)}, Hof {farmLevel(s)}</small>, money = <span className="money"><Icon id="z-muenze" k={1.5} />{s.wallet.coins.toLocaleString('de-DE')}</span>;
  const buttons = <>{MENU.map(([id, icon, label]) => <button key={id} type="button" className="slot" title={label} aria-label={label} onClick={() => go({ id } as Panel)}><Icon id={icon} k={2} />{phone && <span>{label}</span>}</button>)}{elfList && <button type="button" className="slot elf-button" title="Elfenliste" aria-label={`Elfenliste, ${elves} von ${ELVES.length} gefunden`} onClick={() => go({ id: 'elfen' })}><Icon id="z-elfe" k={2} n={elves} />{phone && <span>Elfen</span>}</button>}</>;
  const messages = <ul className="toasts" aria-live="polite">{toasts.map((t) => <li key={t.id} className={`panel ${t.kind ?? ''}`}>{t.icon && <Icon id={t.icon} k={2} q={t.q ?? 0} />}<span>{t.text}{t.n && t.n > 1 ? ` ×${t.n}` : ''}</span></li>)}</ul>;
  if (furnish) return <div className={phone ? 'hud phone furnishing' : 'hud furnishing'}><Furnish s={s} />{messages}</div>;
  return (
    <div className={phone ? 'hud phone' : 'hud'}>
      {isHome(place) && <button type="button" className="button quiet furnish-button" onClick={() => stage.scene?.furnisher.start()}>Einrichten</button>}
      <section className={`panel clock ${season}`} aria-label="Zeit">{phone ? <><div><b>{timeText(m)}</b>{money}</div><span>{d.weekday.slice(0, 2)}, {d.day}. {SEASON_NAMES[season]}, {WEATHER_NAMES[s.clock.weather]}</span>{life}{energy}{level}</> : <><b>{timeText(m)} Uhr</b><span>{formatDate(s.clock.dayIndex)}</span><span>{WEATHER_NAMES[s.clock.weather]}</span>{money}</>}</section>
      <nav className="menu-bar" aria-label="Menü">{phone ? <button type="button" className="slot menu-button" aria-expanded={menu} aria-label={menu ? 'Menü schließen' : 'Menü öffnen'} onClick={() => setMenu(!menu)}><i /><i /><i /></button> : buttons}{unread > 0 && <button type="button" className="slot new" title="Post" aria-label={`Post, ${unread} neu`} onClick={() => go({ id: 'post' })}><Icon id="z-brief" k={2} n={unread} /></button>}{phone && menu && <div className="panel menu-list">{buttons}</div>}</nav>
      <Note s={s} />
      {feast && feastRunning(s, m) && <button type="button" className="button feast-button" onClick={() => { const w = stage.scene, [x, y] = SPOTS[feast.spot]!; if (w?.place.kind === 'welt' && Math.hypot(w.px - x, w.py - y) < 13) openPanel({ id: 'fest' }); else toast({ text: `${FEASTS.find((f) => f.id === feast.id)!.name}: ${PLACE_NAMES[feast.spot] ?? 'im Dorf'}, bis ${timeText(feast.to)} Uhr. Geh hin und mach mit!` }); }}>{FEASTS.find((f) => f.id === feast.id)!.name}</button>}
      {!phone && <section className="bars" aria-label="Zustand">{life}{energy}{level}</section>}
      <section className="hotbar" aria-label="Werkzeuge und Taschen">
        <div className="tools">{TOOLS.map((t, i) => <button key={t} type="button" className="slot" aria-pressed={'tool' in hand && hand.tool === t} title={`${TOOL_NAMES[t]} (${i + 1})`} aria-label={TOOL_NAMES[t]} onClick={() => useUi.setState({ hand: { tool: t } })}><Icon id={`${t}-${s.player.tools[t]}`} k={2} />{t === 'giesskanne' && <b className="count">{s.player.water}</b>}</button>)}</div>
        <div className="bag">{s.bag.slots.slice(0, 12).map((x, i) => <button key={i} type="button" className="slot" aria-pressed={'slot' in hand && hand.slot === i} title={x ? item(x.id).name : 'Leer'} aria-label={x ? item(x.id).name : 'Leeres Fach'} onClick={() => useUi.setState({ hand: { slot: i } })}>{x && <Icon id={x.id} k={2} n={x.n} q={x.q} />}</button>)}</div>
      </section>
      <Pad icon={'tool' in hand ? `${hand.tool}-${s.player.tools[hand.tool]}` : s.bag.slots[hand.slot]?.id ?? 'z-hammer'} />
      {messages}
      {offline && <p className="panel offline" role="alert">Keine Verbindung. Du kannst weiterspielen, gespeichert wird, sobald der Server wieder da ist.</p>}
    </div>
  );
}
const Bar = ({ kind, icon, v, max, label }: { kind: string; icon: string; v: number; max: number; label: string }) => <div className={`bar-line ${kind}`} role="meter" aria-label={label} aria-valuenow={v} aria-valuemin={0} aria-valuemax={max} title={`${label}: ${v} von ${max}`}><Icon id={icon} k={1.5} /><span><i style={{ width: `${(v / max) * 100}%` }} /></span></div>;
