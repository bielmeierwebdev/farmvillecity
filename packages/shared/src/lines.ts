import type { Face } from './avatar';

/** Bausteine für Gespräche und Szenen */
export interface Line { face: Face; text: string }
export interface Option { text: string; points: number; reply: Line; /** spätere Erinnerung an diese Antwort */ recall: string }
export const l = (face: Face, text: string): Line => ({ face, text });
export const o = (text: string, points: number, face: Face, reply: string, recall: string): Option => ({ text, points, reply: l(face, reply), recall });
