import { useEffect, useRef } from 'react';
import { stage } from '../game/stage';

/** Ein Bild aus der Landschaft (Atlas der laufenden Jahreszeit) in der Oberfläche. Das Spiel hat die Bilder schon geladen. */
export function Pic({ id, k = 2, fit, season, sheet = `dinge-${season}` }: { id: string; k?: number; /** größtes halbes Vielfaches, das in so viele Punkte passt */ fit?: number; season?: string; sheet?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const c = ref.current, f = stage.scene?.textures.get(sheet).get(id); if (!c || !f || f.name !== id) return; const z = fit ? Math.min(2, Math.max(0.5, Math.floor((fit / Math.max(f.cutWidth, f.cutHeight)) * 4) / 4)) : k; c.width = f.cutWidth; c.height = f.cutHeight; c.style.width = `${f.cutWidth * z}px`; c.style.height = `${f.cutHeight * z}px`; c.getContext('2d')!.drawImage(f.source.image as CanvasImageSource, f.cutX, f.cutY, f.cutWidth, f.cutHeight, 0, 0, f.cutWidth, f.cutHeight); }, [id, k, fit, sheet]);
  return <canvas ref={ref} width={1} height={1} className="figure" aria-hidden="true" />;
}
const TONES = { wiese: ['#5cb83c', '#54ac38', '#68c444', '#48a034', '#7cd050'], sand: ['#f0d890', '#e8cc80', '#f8e4a4', '#dcbc70', '#fff0bc'], schnee: ['#e8f0fc', '#dce8f8', '#f8fcff', '#ccdcf0', '#ffffff'] };
/** Boden für die Festspiele, 64 mal 64 Grafikpixel, fest gewürfelt */
export function useFloor(kind: keyof typeof TONES) {
  const ref = useRef<string>(''); if (!ref.current) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d')!, t = TONES[kind]; g.fillStyle = t[0]!; g.fillRect(0, 0, 64, 64); let r = 7; const n = (m: number) => { r = (r * 16807) % 2147483647; return r % m; }; for (let i = 0; i < 330; i++) { const x = n(64), y = n(62); g.fillStyle = t[1 + n(4)]!; g.fillRect(x, y, 1, 1 + n(3)); if (kind !== 'schnee' && n(3) === 0) g.fillRect((x + 1) % 64, y + 1, 1, 1); } ref.current = `url(${c.toDataURL()})`; } return ref.current;
}
