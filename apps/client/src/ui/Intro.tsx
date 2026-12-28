import { useCallback, useEffect, useRef, useState } from 'react';
import { CARD, farmYear, fill, gameTime, INTRO_BEATS, SEASON_NAMES } from '@fl/shared';
import { introPainter } from '../game/introArt';
import { sfx } from '../game/sfx';
import { send } from '../net/session';
import { get, now, set, useStore } from '../store';
import { Btn, Icon, WorldSprite } from './bits';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Gemaltes Bild hinter dem Text. Alles besteht aus denselben Pixeln wie das Spiel. */
function Picture({ at }: { at: number }) {
  const ref = useRef<HTMLCanvasElement>(null), beat = useRef(at), avatar = useStore((s) => s.state!.player.avatar);
  useEffect(() => { beat.current = at; }, [at]);
  useEffect(() => {
    let live = true, raf = 0;
    void introPainter(avatar).then((paint) => {
      let was = -1, since = 0, last = 0;
      const step = (t: number) => {
        const c = ref.current; if (!live || !c) return; raf = requestAnimationFrame(step); if (t - last < 40) return; last = t;
        if (was !== beat.current) { was = beat.current; since = t; }
        const h = 270, w = Math.max(150, Math.min(720, Math.round((h * c.clientWidth) / Math.max(1, c.clientHeight)))); if (c.width !== w) { c.width = w; c.height = h; }
        paint(c.getContext('2d')!, w, h, INTRO_BEATS[was], calm ? 4000 : t, calm ? 9999 : t - since);
      };
      raf = requestAnimationFrame(step);
    });
    return () => { live = false; cancelAnimationFrame(raf); };
  }, [avatar]);
  return <canvas ref={ref} className="paint" width={480} height={270} aria-hidden="true" />;
}
/** Der Weg zum Hof in Bildern. Danach geht es auf der Farm weiter. */
export function IntroFilm() {
  const p = useStore((s) => s.state!.player), [i, setI] = useState(0), [shown, setShown] = useState(calm ? 999 : 0), [dark, setDark] = useState(false);
  const beat = INTRO_BEATS[i], text = beat.text, typing = shown < text.length, g = gameTime(now());
  useEffect(() => { if (!typing || dark) return; const t = setTimeout(() => setShown((n) => n + 1), /[.!?…]/.test(text[shown - 1] ?? '') ? 170 : 24); return () => clearTimeout(t); }, [typing, shown, text, dark]);
  useEffect(() => { if (beat.slip) sfx('rustle'); if (beat.title) sfx('level'); else if (beat.pic === 'sea' && !beat.land) sfx('horn'); }, [beat]);
  // Zwischen den Bildern kurz abblenden
  const go = useCallback((f: () => void) => { setDark(true); setTimeout(() => { f(); setDark(false); }, calm ? 0 : 380); }, []);
  const next = useCallback(() => {
    if (dark) return; if (typing) { setShown(text.length); return; } sfx('click');
    const on = INTRO_BEATS[i + 1], turn = () => { setI(i + 1); setShown(calm ? 999 : 0); };
    if (!on) go(() => set({ intro: 'farm' })); else if (on.pic !== beat.pic) go(turn); else turn();
  }, [dark, typing, text, i, beat, go]);
  const skip = useCallback(() => { sfx('click'); set({ intro: null }); if (!get().state!.player.life.intro) void send({ type: 'intro' }); }, []);
  useEffect(() => {
    const f = (k: KeyboardEvent) => { if (k.repeat) return; if (k.key === 'Escape') skip(); else if ((k.key === ' ' || k.key === 'Enter' || k.key === 'e') && !(document.activeElement instanceof HTMLButtonElement)) { k.preventDefault(); next(); } };
    addEventListener('keydown', f); return () => removeEventListener('keydown', f);
  });
  return (
    <div className="scene film" role="dialog" aria-label="Wie alles begann" onPointerDown={(k) => { if (!(k.target as Element).closest('button')) next(); }}>
      <div className="stagebox">
        <Picture at={i} />
        {beat.pic === 'card' && <Postcard name={p.name} />}
        {beat.title && <div className="place"><b>Sonnental</b><small>{g.day}. {SEASON_NAMES[g.season]}, Jahr {farmYear(now(), p.createdAt)}</small></div>}
        <i className={`shade ${dark ? 'on' : ''}`} />
      </div>
      <div className="bar-low"><div className="speech"><p className="said tells" aria-live="polite" aria-label={text}>{text.slice(0, shown)}<span className="rest">{text.slice(shown)}</span></p>{!typing && <Btn className="more" onClick={next}>Weiter</Btn>}</div></div>
      <button type="button" className="btn wood skip" onClick={skip}>Überspringen<Icon n="close" /></button>
    </div>
  );
}
const Postcard = ({ name }: { name: string }) => (
  <div className="postcard">
    <div className="ink"><b>{fill({ face: 'smile', text: CARD.hello }, name).text}</b>{CARD.text.map((l) => <p key={l}>{l}</p>)}<p className="bye">{CARD.bye}</p><p>{CARD.ps}</p></div>
    <div className="franking"><span className="stamp"><WorldSprite frame="house" size={72} /></span><span className="stamp two"><WorldSprite frame="oak.spring.0" size={48} /></span><i className="mark" /><i className="mark b" /></div>
  </div>
);
