/** Arbeitstitel. Vor einer Veröffentlichung ändern: „FarmVille“ ist eine fremde Marke. */
export const GAME_TITLE = 'FarmVille Life';
export const TILE_W = 64;
export const TILE_H = 32;
/** Bildschirmpixel je Höheneinheit (cos 30° bei 2:1-Isometrie). */
export const TILE_Z = 39.19;
/** Seitenlänge eines Gebiets in Kacheln. */
export const SIZE = 32;
/** So viele Kacheln kommen je Erweiterung dazu: erst dreimal im Osten, dann dreimal im Süden neben der Straße. */
export const LAND_STEP = 6, LAND_EAST = 3, LAND_SOUTH = 3;
/** Ab dieser Spalte reicht das Land im Süden, links davon läuft die Straße ins Dorf. */
export const SOUTH_X = 17;
/** Größtes mögliches Gebiet: die voll ausgebaute Farm. */
export const MAP_SIZE = SIZE + LAND_STEP * Math.max(LAND_EAST, LAND_SOUTH);
/** Ausdehnung der Farm in Kacheln samt Waldrand, nach `land` Erweiterungen. */
export const landSize = (land: number) => ({ w: SIZE + LAND_STEP * Math.min(land, LAND_EAST), h: SIZE + LAND_STEP * Math.max(0, land - LAND_EAST) });
export const MAX_PHOTOS = 24;
export const MAX_PHOTO_CHARS = 400_000;

export function xpForLevel(level: number): number {
  return Math.round(40 * Math.pow(level - 1, 1.6));
}
export function levelOf(xp: number): number {
  let l = 1;
  while (xp >= xpForLevel(l + 1)) l++;
  return l;
}
export const maxPlots = (level: number) => 12 + level * 4;

export function hash(...n: number[]): number {
  let h = 2166136261;
  for (const v of n) {
    h = Math.imul(h ^ (v | 0), 16777619);
    h ^= h >>> 13;
    h = Math.imul(h, 1274126177);
    h ^= h >>> 16;
  }
  return (h >>> 0) / 4294967296;
}
