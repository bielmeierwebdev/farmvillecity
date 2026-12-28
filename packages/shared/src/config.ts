/** Arbeitstitel. Vor einer Veröffentlichung ändern: „FarmVille“ ist eine fremde Marke. */
export const GAME_TITLE = 'FarmVille Life';
export const TILE_W = 64;
export const TILE_H = 32;
/** Bildschirmpixel je Höheneinheit (cos 30° bei 2:1-Isometrie). */
export const TILE_Z = 39.19;
/** Seitenlänge eines Gebiets in Kacheln. */
export const SIZE = 32;
/** Breite der Farm ohne Erweiterungen. Sie ist größer als die übrigen Gebiete, damit neben dem Haus ein großes Feld Platz hat. */
export const FARM_W = 44;
/** So viele Kacheln kommen je Erweiterung dazu: erst dreimal im Osten, dann dreimal im Süden neben der Straße. */
export const LAND_STEP = 6, LAND_EAST = 3, LAND_SOUTH = 3;
/** Ab dieser Spalte reicht das Land im Süden, links davon läuft die Straße ins Dorf. */
export const SOUTH_X = 17;
/** Größtes mögliches Gebiet: die voll ausgebaute Farm. */
export const MAP_SIZE = FARM_W + LAND_STEP * Math.max(LAND_EAST, LAND_SOUTH);
/** Ausdehnung der Farm in Kacheln samt Waldrand, nach `land` Erweiterungen. */
export const landSize = (land: number) => ({ w: FARM_W + LAND_STEP * Math.min(land, LAND_EAST), h: SIZE + LAND_STEP * Math.max(0, land - LAND_EAST) });
export const MAX_PHOTOS = 24;
export const MAX_PHOTO_CHARS = 400_000;

/** So viele Felder darf jede Farm haben, dazu kommen Felder für mehr Land und ein größeres Haus. */
export const BASE_PLOTS = 120;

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
