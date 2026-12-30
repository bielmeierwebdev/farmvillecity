import { ACHIEVEMENTS, item, SKILL_NAMES, TOOLS } from '@fc/content';
import { dateOf, unwelcomed, type SaveState } from '@fc/rules';
import Phaser from 'phaser';
import { useEffect, useRef, useState } from 'react';
import { WorldScene } from '../game/scene';
import { act, flush, leave, onEvents, onFailure } from '../state/act';
import { clock } from '../state/clock';
import { useGame } from '../state/store';
import { closePanel, openPanel, toast, useUi } from '../state/ui';
import { api } from '../net/api';
import { guests, setFriends } from '../game/feast';
import { ambience, climateFor, sfx, silence, wakeSound } from '../game/sound';
import { endMusic, music, pieceFor } from '../game/tunes';
import { isNight } from '../game/light';
import { stage } from '../game/stage';
import { Hud } from './Hud';
import { Panels } from './Panels';

const ratio = () => window.devicePixelRatio || 1;
/** Spielfläche in echten Bildpunkten: So bleibt jedes Grafikpixel gleich groß. */
export function Game({ s }: { s: SaveState }) {
  const box = useRef<HTMLDivElement>(null), scene = useRef<WorldScene | null>(null), [ready, setReady] = useState(false), fade = useUi((u) => u.fade);
  const day = s.clock.dayIndex;
  // Freunde einmal je Spieltag laden: für den Freundschaftsbaum und als Gäste auf Festen
  useEffect(() => { if (guests.day !== day) api.friends().then((v) => setFriends(v, day)).catch(() => { /* Ohne Netz bleibt der Baum, wie er war */ }); }, [day]);
  useEffect(() => {
    const el = box.current!; clock.set(s.clock.minute, true); if (s.player.hook) void act('reel', { won: false, perfect: false }); const world = new WorldScene(); world.onReady = () => { setReady(true); if (unwelcomed(useGame.getState().state!)) openPanel({ id: 'willkommen' }); }; scene.current = world; stage.scene = world;
    const game = new Phaser.Game({ type: Phaser.AUTO, parent: el, backgroundColor: '#120c18', pixelArt: true, roundPixels: true, banner: false, audio: { noAudio: true }, scale: { mode: Phaser.Scale.NONE, width: el.clientWidth * ratio(), height: el.clientHeight * ratio(), zoom: 1 / ratio() }, scene: world });
    if (import.meta.env.DEV) Object.assign(window, { spiel: { world, clock, act, useUi } });
    /* Erst die Größe, dann der Faktor: Nur setZoom schreibt bei Faktor 1 die Anzeigegröße neu */ const fit = new ResizeObserver(() => { game.scale.resize(Math.max(1, el.clientWidth * ratio()), Math.max(1, el.clientHeight * ratio())); game.scale.setZoom(1 / ratio()); }); fit.observe(el); return () => { fit.disconnect(); stage.scene = null; game.destroy(true); useUi.setState({ panel: null, fade: false, riding: false, place: 'welt', furnish: null }); };
    // Die Spielfläche entsteht einmal je Anmeldung
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    const a = onEvents((l) => { for (const e of l) { if (e.type === 'got') { sfx('nehmen'); toast({ text: item(e.id).name, icon: e.id, n: e.n, q: e.q }); } else if (e.type === 'note') toast({ text: e.text }); else if (e.type === 'xp' && e.level) { sfx('stufe'); toast({ text: `${SKILL_NAMES[e.skill]} ist jetzt Stufe ${e.level}!`, kind: 'erfolg' }); } else if (e.type === 'achievement') { sfx('stufe'); const a = ACHIEVEMENTS.find((q) => q.id === e.id); if (a) toast({ text: `Erfolg: ${a.name}`, icon: 'z-pokal', kind: 'erfolg' }); } else if (e.type === 'coins') sfx('muenze'); else if (e.type === 'friend') sfx('herz'); else if (e.type === 'bite') sfx('biss'); else if (e.type === 'hit') sfx('treffer'); else if (e.type === 'dayStarted') { sfx('morgen'); openPanel({ id: 'morgen', day: e }); } } }), b = onFailure((text) => { sfx('fehler'); toast({ text, kind: 'fehler' }); });
    const hide = () => { if (document.visibilityState === 'hidden') leave(); }; document.addEventListener('visibilitychange', hide); window.addEventListener('pagehide', leave); return () => { a(); b(); document.removeEventListener('visibilitychange', hide); window.removeEventListener('pagehide', leave); void flush(); };
  }, []);
  useEffect(() => {
    const wake = (e: Event) => { wakeSound(); if (e.type === 'pointerdown' && (e.target as Element).closest?.('button')) sfx('klick'); }, id = setInterval(() => { const w = stage.scene, st = useGame.getState().state; if (!w?.place || !st || document.hidden) { music(null); ambience(null); return; } const { season } = dateOf(st.clock.dayIndex), m = clock.minute; music(pieceFor(st, season, m, w.place.id, w.px, w.py)); if (++beat % 4 === 0) ambience(climateFor(st.clock.weather, season, m, isNight(m, season), w.place.id, w.px, w.py)); }, 120); let beat = 0;
    window.addEventListener('pointerdown', wake); window.addEventListener('keydown', wake); return () => { clearInterval(id); silence(); endMusic(); window.removeEventListener('pointerdown', wake); window.removeEventListener('keydown', wake); };
  }, []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.ctrlKey || e.metaKey || e.altKey) return; const { panel, furnish } = useUi.getState(); if (furnish) { const f = scene.current?.furnisher; if (e.key === 'Escape') f?.stop(); else if (e.code === 'KeyR') f?.turn(); else if (e.key === 'Delete' || e.key === 'Backspace') void f?.store(); return; } if (panel) { if (e.key === 'Escape' && panel.id !== 'angeln') closePanel(); return; }
      const n = Number(e.key); if (e.key >= '1' && e.key <= '7') useUi.setState({ hand: { tool: TOOLS[n - 1]! } }); else if (e.code === 'Space' || e.code === 'KeyE' || e.key === 'Enter') { if (e.target instanceof HTMLButtonElement && e.key === 'Enter') return; e.preventDefault(); if (!e.repeat || e.code === 'Space') void scene.current?.act(); }
      else if (e.code === 'KeyI' || e.key === 'Tab') { e.preventDefault(); openPanel({ id: 'rucksack' }); } else if (e.code === 'KeyM') openPanel({ id: 'karte' }); else if (e.code === 'KeyB') openPanel({ id: 'werkbuch' }); else if (e.code === 'KeyK') openPanel({ id: 'kalender' }); else if (e.code === 'KeyH') openPanel({ id: 'hilfe' }); else if (e.code === 'KeyQ' || e.code === 'KeyR') turn(e.code === 'KeyQ' ? -1 : 1);
    }, wheel = (e: WheelEvent) => { if (!useUi.getState().panel && !useUi.getState().furnish) turn(e.deltaY > 0 ? 1 : -1); }, turn = (d: number) => { const { hand } = useUi.getState(), i = 'slot' in hand ? hand.slot : -1; useUi.setState({ hand: { slot: i < 0 ? (d > 0 ? 0 : 11) : (i + d + 12) % 12 } }); };
    window.addEventListener('keydown', key); const el = box.current!; el.addEventListener('wheel', wheel, { passive: true }); return () => { window.removeEventListener('keydown', key); el.removeEventListener('wheel', wheel); };
  }, []);
  return <main className="game"><div ref={box} className="field-view" aria-label="Spielwelt" /><div className={fade || !ready ? 'curtain closed' : 'curtain'}>{!ready && <p className="panel sheet">Die Farm wacht auf …</p>}</div>{ready && <><Hud s={s} /><Panels s={s} /></>}</main>;
}
