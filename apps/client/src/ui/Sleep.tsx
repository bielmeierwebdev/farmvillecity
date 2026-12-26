import { useEffect } from 'react';
import { BEDTIME, isBedtime, WAKE } from '@fl/shared';
import { fallAsleep, wakeUp } from '../net/session';
import { sfx } from '../game/sfx';
import { set, toast, useStore } from '../store';
import { Btn, Icon, useNow } from './bits';

/** Im Bett: abends der Knopf zum Schlafen, sonst ein Hinweis. */
export function Bed() {
  const bed = useStore((s) => s.bed && s.tool === 'hand' && !s.sleep), night = isBedtime(useNow(1000));
  if (!bed) return null;
  if (!night) return <div className="fishing panel"><Icon n="moon" /><small>Ab {BEDTIME} Uhr kannst du hier bis zum Morgen schlafen.</small></div>;
  return <button type="button" className="fishing panel" onClick={() => { sfx('snore'); void fallAsleep(); }}><Icon n="moon" s={48} /><span><b>Schlafen</b><small>Bis morgen früh um {WAKE} Uhr</small></span></button>;
}

/** So lange bleibt es mindestens dunkel, damit man das Einschlafen mitbekommt. */
const MIN_MS = 3200;
/** Schlafansicht. Endet am Morgen von selbst. */
export function Night() {
  const sleep = useStore((s) => s.sleep), t = useNow(250), over = !!sleep && !isBedtime(t) && Date.now() - sleep.since > MIN_MS;
  useEffect(() => { if (over) { set({ sleep: null }); toast('Guten Morgen! Ausgeschlafen beginnt ein neuer Tag.', { icon: 'sun' }); } }, [over]);
  if (!sleep) return null;
  return (
    <div className={`night ${sleep.awake ? 'waiting' : ''}`} role="dialog" aria-label="Du schläfst">
      <div className="zzz" aria-hidden="true"><b>Z</b><b>z</b><b>z</b></div>
      <Icon n="moon" s={72} /><h2>Du schläfst …</h2>
      {sleep.awake > 0 && <><p>{sleep.awake === 1 ? 'Eine Person ist' : `${sleep.awake} Leute sind`} noch wach. Schlafen alle, wird es sofort Morgen. Sonst schläfst du einfach, bis es {WAKE} Uhr ist.</p><Btn onClick={wakeUp}>Aufwachen</Btn></>}
    </div>
  );
}
