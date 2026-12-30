import { DAYS_PER_SEASON, SEASON_NAMES, WEEKDAYS } from '@fc/content';
import { birthdaysOn, dateOf, feastOn, type Profile } from '@fc/rules';
import { useState } from 'react';
import { Portrait } from './parts';

/** Weiche Trennstellen, damit lange Festnamen in ein Kalenderfeld passen */
const breakable = (name: string) => name.replace(/(?<=.)(festival|wettbewerb|nachtfest|markt|fest)$/, '\u00AD$1');

export function Calendar({ dayIndex, birthday }: { dayIndex: number; birthday: Profile['birthday'] }) {
  const today = dateOf(dayIndex), { season } = today, [picked, setPicked] = useState(today.day);
  const mine = (d: number) => birthday.season === season && birthday.day === d;
  const feast = feastOn(season, picked), people = birthdaysOn(season, picked), quiet = !feast && !people.length && !mine(picked);
  return (
    <section className={`panel calendar ${season}`} aria-label="Kalender">
      <h2>{SEASON_NAMES[season]}</h2>
      <div className="week" aria-hidden="true">{WEEKDAYS.map((w) => <span key={w}>{w.slice(0, 2)}</span>)}</div>
      <div className="month">
        {Array.from({ length: DAYS_PER_SEASON }, (_, i) => i + 1).map((d) => {
          const f = feastOn(season, d), who = birthdaysOn(season, d), notes = [f?.name, ...who.map((r) => `Geburtstag: ${r.name}`), mine(d) && 'Dein Geburtstag'].filter(Boolean);
          return (
            <button key={d} type="button" className={[f && 'feast', d < today.day && 'past', d === today.day && 'today'].filter(Boolean).join(' ')} aria-pressed={d === picked} aria-current={d === today.day ? 'date' : undefined} aria-label={`${d}. ${SEASON_NAMES[season]}${notes.length ? `, ${notes.join(', ')}` : ''}`} onClick={() => setPicked(d)}>
              <span className="number">{d}</span>
              {who[0] && <Portrait id={who[0].id} small />}
              {f && <span className="flag">{breakable(f.name)}</span>}
              {mine(d) && <span className="own">Du</span>}
            </button>
          );
        })}
      </div>
      <p className="note" aria-live="polite">
        <b>{picked}. {SEASON_NAMES[season]}:</b>{' '}
        {feast && `${feast.name}. `}{people.map((r) => `${r.name} (${r.job}) hat Geburtstag. `)}{mine(picked) && 'Du hast Geburtstag. '}{quiet && 'Nichts eingetragen.'}
      </p>
    </section>
  );
}
