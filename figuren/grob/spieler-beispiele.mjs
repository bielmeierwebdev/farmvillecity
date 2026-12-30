/** Sechs Beispielfiguren mit verschiedenen Farben für die Spielszene */
import { spieler } from './spieler.mjs';
const L = (skin, hairColor, top, pants) => ({ skin, hairColor, top, pants });
export const GRUPPE = { kurz: spieler('kurz', 'latzhose', L('#f4bc94', '#b4723c', '#e05c50', '#4c7cb8')), wuschel: spieler('wuschel', 'hemd', L('#dc9c70', '#2c2430', '#58a858', '#6c5040')), bob: spieler('bob', 'rock', L('#ffdcc0', '#a83428', '#4c88c8', '#c8b080')), zopf: spieler('zopf', 'latzhose', L('#b87848', '#5c3424', '#e8b03c', '#5c8c50')), lang: spieler('lang', 'hemd', L('#ffdcc0', '#e8c060', '#a868c0', '#54505c')), locken: spieler('locken', 'rock', L('#8c5434', '#5c3424', '#e888a8', '#4c7cb8')) };
