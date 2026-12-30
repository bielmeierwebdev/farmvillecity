import type { WorldScene } from './scene';

/** Verbindung von den Fenstern zur laufenden Szene */
export const stage: { scene: WorldScene | null } = { scene: null };
/** Kachel vor der Figur, wenn sie auf der Außenkarte steht */
export const ahead = (): [number, number] | null => (stage.scene?.place.kind === 'welt' ? stage.scene.target() : null);
