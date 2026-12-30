import { DAYS_PER_SEASON, SEASON_NAMES, SEASONS, type Season } from '@fc/content';
import { START_LOOK } from '@fc/rules';
import { useState } from 'react';
import { createFarm, logout } from '../state/store';
import { LookEditor } from './panels/Look';
import { Button, Field, Problem, Speech, useTask } from './parts';

export function CreateFarm() {
  const [playerName, setPlayerName] = useState(''), [farmName, setFarmName] = useState(''), [season, setSeason] = useState<Season>('fruehling'), [day, setDay] = useState(1);
  const [look, setLook] = useState(START_LOOK), task = useTask();
  return (
    <main className="stage">
      <div className="panel sheet roomy">
        <h2>Deine Farm</h2>
        <form onSubmit={task.submit(() => createFarm({ playerName, farmName, birthday: { season, day }, look }))}>
          <Field label="Dein Name" name="playerName" autoComplete="off" required minLength={2} maxLength={16} value={playerName} onChange={(e) => setPlayerName(e.target.value)} />
          <Field label="Name der Farm" name="farmName" autoComplete="off" required minLength={2} maxLength={16} value={farmName} onChange={(e) => setFarmName(e.target.value)} />
          <fieldset>
            <legend>Dein Geburtstag</legend>
            <div className="tabs four">{SEASONS.map((s) => <button key={s} type="button" aria-pressed={s === season} onClick={() => setSeason(s)}>{SEASON_NAMES[s]}</button>)}</div>
            <div className="days">{Array.from({ length: DAYS_PER_SEASON }, (_, i) => i + 1).map((d) => <button key={d} type="button" aria-pressed={d === day} aria-label={`${d}. ${SEASON_NAMES[season]}`} onClick={() => setDay(d)}>{d}</button>)}</div>
          </fieldset>
          <h3>So siehst du aus</h3>
          <LookEditor look={look} onChange={setLook} />
          <Problem text={task.error} />
          <Button type="submit" disabled={task.busy}>{task.busy ? 'Einen Moment …' : 'Farm übernehmen'}</Button>
        </form>
        <button type="button" className="link" onClick={() => void task.start(logout)}>Abmelden</button>
      </div>
      <Speech id="adele" expression={playerName && farmName ? 'freude' : 'ruhig'}>
        {playerName.trim() && farmName.trim() ? `${playerName.trim()} vom Hof „${farmName.trim()}“. Das klingt nach Fortschritt. Unterschreib, bevor ich es mir anders überlege.` : 'Schön, dass du da bist. Ich brauche deinen Namen und einen für die Farm. Zügig, die Stadt baut sich nicht von allein.'}
      </Speech>
    </main>
  );
}
