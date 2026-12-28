import { useCallback, useEffect, useState } from 'react';
import { BOND_NAMES, fill, itemName, NPCS, type Beat, type Patch } from '@fl/shared';
import { emit } from '../bus';
import { sfx } from '../game/sfx';
import { send } from '../net/session';
import { get, set, toast, useStore } from '../store';
import { AvatarView, Btn, Icon } from './bits';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Neues Herz als Satz: Name der Freundschaft und Dankeschön. */
export function heartNews(p: Patch): string | null {
  if (!p.heartUp) return null;
  const { npc, hearts, reward: r } = p.heartUp, items = Object.entries(r.items ?? {}).map(([i, n]) => `${n} ${itemName(i)}`);
  return `Neues Herz! ${NPCS[npc].name} und du: ${BOND_NAMES[hearts]}. Du bekommst ${[r.coins && `${r.coins} Münzen`, r.gems && `${r.gems} Sonnentaler`, ...items].filter(Boolean).join(' und ')}.`;
}
/** Herzszene mit Kinobalken. Die Figuren bewegt die Spielwelt, was die Antwort bewirkt, entscheidet der Server. */
export function SceneView() {
  const e = useStore((s) => s.scene)!, me = useStore((s) => s.state!.player.name), wed = e.id === 'wedding', intro = e.id === 'intro';
  const [beats, setBeats] = useState<Beat[]>(e.before), [i, setI] = useState(0), [shown, setShown] = useState(calm ? 999 : 0), [done, setDone] = useState(false), [busy, setBusy] = useState(false);
  const beat = beats[i], who = beat.who === 'note' ? null : beat.who ?? e.npc, text = fill(beat, me).text, typing = shown < text.length, last = i === beats.length - 1, choosing = last && !done && !typing;
  // Mimik und Bewegung in der Spielwelt
  useEffect(() => { emit('act', { npc: beat.anim ?? (beat.who === undefined ? 'idle' : null), me: beat.me ?? null }); if (who) emit('npcMood', { npc: who, face: beat.face, ms: 9000 }); if (wed && beat.text.startsWith('Ihr küsst euch')) { emit('hearts'); emit('mood', { face: 'laugh', ms: 9000 }); sfx('level'); } }, [beat, who, wed]);
  useEffect(() => { if (!typing) return; const t = setTimeout(() => setShown((n) => n + 1), /[.!?…]/.test(text[shown - 1] ?? '') ? 170 : 24); return () => clearTimeout(t); }, [typing, shown, text]);
  const close = useCallback(() => { set({ scene: null }); if (intro && !get().state!.player.life.intro) void send({ type: 'intro' }); }, [intro]);
  const next = useCallback(() => {
    if (busy) return;
    if (typing) { setShown(text.length); return; }
    if (!last) { sfx('click'); setI(i + 1); setShown(calm ? 999 : 0); } else if (done) close();
  }, [busy, typing, text, last, i, done, close]);
  const choose = async (n: number) => {
    const op = e.options[n]; if (busy || !op) return;
    setBusy(true); const p = intro && get().state!.player.life.intro ? {} : await send(wed ? { type: 'wed' } : intro ? { type: 'intro', option: n } : { type: 'scene', id: e.id, option: n }); setBusy(false);
    if (!p) { close(); return; }
    const news = heartNews(p); emit('mood', { face: 'laugh', ms: 3000 }); sfx('heart'); if (!wed && !intro) emit('hearts');
    setBeats([{ ...op.reply }, ...e.after, ...(news ? [{ who: 'note' as const, face: 'laugh' as const, text: news }] : [])]); setI(0); setShown(calm ? 999 : 0); setDone(true);
    if (wed) toast(`Du bist jetzt mit ${NPCS[e.npc].name} verheiratet!`, { icon: 'ring' });
  };
  useEffect(() => {
    const f = (k: KeyboardEvent) => {
      if (k.repeat) return;
      if (k.key === 'Escape') { close(); return; }
      const n = Number(k.key); if (choosing && n >= 1 && n <= e.options.length) { void choose(n - 1); return; }
      if ((k.key === ' ' || k.key === 'Enter' || k.key === 'e') && !(document.activeElement instanceof HTMLButtonElement)) { k.preventDefault(); next(); }
    };
    addEventListener('keydown', f); return () => removeEventListener('keydown', f);
  });
  return (
    <div className="scene" role="dialog" aria-label={`Szene: ${e.title}`} onPointerDown={(k) => { if (!(k.target as Element).closest('button')) next(); }}>
      <div className="bar-top"><Icon n={intro ? 'home' : 'heart'} /><b>{e.title}</b></div>
      <div className="bar-low">
        {who && <div className="portrait"><div className="frame"><AvatarView avatar={NPCS[who].look} face={beat.face} crop="head" scale={innerWidth < 820 ? 2 : 3} /></div></div>}
        <div className="speech">
          {who && <h2>{NPCS[who].name}</h2>}
          <p className={`said ${who ? '' : 'tells'}`} aria-live="polite" aria-label={text}>{text.slice(0, shown)}<span className="rest">{text.slice(shown)}</span></p>
          {choosing ? <div className="choices">{e.options.map((op, n) => <Btn key={op.text} color="green" disabled={busy} onClick={() => void choose(n)}>{n + 1}. {op.text}</Btn>)}</div> : !typing && <Btn className="more" onClick={next}>{last && done ? (intro ? 'Loslegen' : 'Ende') : 'Weiter'}</Btn>}
        </div>
      </div>
      <button type="button" className="x" aria-label="Szene verlassen" title={done ? 'Schließen' : intro ? 'Überspringen' : 'Später ansehen'} onClick={() => { sfx('click'); close(); }}><Icon n="close" /></button>
    </div>
  );
}
