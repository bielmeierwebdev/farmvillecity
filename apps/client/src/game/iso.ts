import { TILE_H, TILE_W } from '@fl/shared';
export const isoX = (x: number, y: number) => (x - y) * (TILE_W / 2);
export const isoY = (x: number, y: number) => (x + y) * (TILE_H / 2);
export const toTile = (wx: number, wy: number) => { const a = wx / (TILE_W / 2), b = wy / (TILE_H / 2); return { x: (a + b) / 2, y: (b - a) / 2 }; };
/** Tiefenebenen. Dinge in der Welt sortieren nach x + y. */
export const DEPTH = { grass: -1000, pond: -900, path: -800, soil: -700, shadow: -600, mark: -500, weather: 5000, night: 6000, glow: 6100, ui: 7000 };
/** Die Bilder sind mit halb so vielen Pixeln gezeichnet und werden doppelt so groß gezeigt. */
export const ART = 2;
