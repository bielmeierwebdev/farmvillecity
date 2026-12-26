import Phaser from 'phaser';
import { useEffect, useRef } from 'react';
import { FarmScene } from './FarmScene';

export function GameView() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let game: Phaser.Game | null = null, stop = false;
    // Phaser verpasst Größenänderungen, wenn es sie zwischen zwei eigenen Prüfungen erfährt
    const watch = new ResizeObserver(() => { if (game?.isBooted) { game.scale.getParentBounds(); game.scale.refresh(); } });
    watch.observe(ref.current!);
    void Promise.all([document.fonts.load('32px "Jersey 10"')]).finally(() => {
      if (stop) return;
      game = new Phaser.Game({ type: Phaser.WEBGL, parent: ref.current!, backgroundColor: '#8fc95a', pixelArt: true, scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' }, scene: FarmScene, banner: false, audio: { noAudio: true }, input: { windowEvents: false } });
      if (import.meta.env.DEV) (window as unknown as { game: Phaser.Game }).game = game;
    });
    return () => { stop = true; watch.disconnect(); game?.destroy(true); };
  }, []);
  return <div ref={ref} className="world" />;
}
