import { useEffect, useRef } from 'react';
import { calmHand, FISH, itemName, MAX_TUG, PERFECT, tug, tugAt, TUG_START } from '@fl/shared';
import { emit } from '../bus';
import { sfx } from '../game/sfx';
import { useStore } from '../store';
import { Icon } from './bits';

/** Kampf an der Angel: halten kurbelt, loslassen gibt Schnur. Zieht der Fisch, steigt die Spannung schnell. */
export function Fight() {
  const f = useStore((s) => s.fight), known = useStore((s) => !!(s.fight && s.state!.player.life.fish[s.fight.fish])), easy = useStore((s) => !!s.settings.easyFish);
  const box = useRef<HTMLDivElement>(null), fish = useRef<HTMLDivElement>(null), line = useRef<HTMLElement>(null), word = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!f) return;
    let s = TUG_START, hold = false, last = performance.now(), raf = 0, click = 0;
    const down = () => { hold = true; }, up = () => { hold = false; };
    const press = (e: KeyboardEvent) => { if (e.code !== 'Space' && e.key !== 'Enter') return; e.preventDefault(); e.stopImmediatePropagation(); hold = e.type === 'keydown'; };
    const el = box.current!; el.addEventListener('pointerdown', down);
    for (const k of ['pointerup', 'pointercancel', 'blur']) addEventListener(k, up);
    addEventListener('keydown', press, true); addEventListener('keyup', press, true);
    const run = () => {
      const t = performance.now(), dt = t - last, now = tugAt(f.fish, f.seed, s.ms), pulls = easy ? calmHand(s, f.fish, f.seed) : hold; last = t;
      s = tug(s, f.fish, f.seed, pulls, dt, easy);
      if (pulls && t - click > (now.pull ? 70 : 130)) { click = t; sfx('reel'); }
      fish.current!.style.left = `${Math.max(0, Math.min(1, s.far)) * 100}%`;
      line.current!.style.width = `${Math.min(1, s.tense) * 100}%`; line.current!.style.background = s.tense > PERFECT ? '#e0635a' : s.tense > 0.5 ? '#e8b24a' : '#7dbb4e';
      el.classList.toggle('pull', now.pull); el.classList.toggle('soon', now.soon); el.classList.toggle('hold', pulls);
      word.current!.textContent = now.pull ? (easy ? 'Er zieht!' : 'Er zieht! Loslassen!') : now.soon ? 'Vorsicht …' : easy ? 'Du holst ihn langsam ein' : 'Halten zum Einholen';
      if (s.over || s.ms > MAX_TUG) { emit('land', { won: s.over === 'won', perfect: !easy && s.peak < PERFECT, why: s.over ?? 'away' }); return; }
      raf = requestAnimationFrame(run);
    };
    raf = requestAnimationFrame(run);
    return () => {
      cancelAnimationFrame(raf); el.removeEventListener('pointerdown', down);
      for (const k of ['pointerup', 'pointercancel', 'blur']) removeEventListener(k, up);
      removeEventListener('keydown', press, true); removeEventListener('keyup', press, true);
    };
  }, [f, easy]);
  if (!f) return null;
  return (
    <div className="fight panel" ref={box} role="group" aria-label="Fisch einholen">
      <div className="row between"><b>{known ? itemName(f.fish) : 'Etwas Unbekanntes'}</b><small>{FISH[f.fish].fight.text}</small></div>
      <div className="water"><Icon n="basket" s={48} /><div className="swim"><div className={`fishy ${known ? '' : 'shade'}`} ref={fish}><Icon n={f.fish} s={48} /></div></div></div>
      <div className="line" title="Spannung der Schnur"><i ref={line} /><s style={{ left: `${PERFECT * 100}%` }} /></div>
      <div className="row between"><strong ref={word} /><small>{easy ? 'Ruhige Hand ist an' : 'Tippen und halten oder Leertaste'}</small></div>
    </div>
  );
}
