import { useSyncExternalStore } from 'react';

/** Schmale oder sehr flache Bildschirme: dort rückt die Anzeige zusammen, damit das Bild frei bleibt */
const query = () => matchMedia('(max-width: 720px), (pointer: coarse) and (max-height: 520px)');
export const isPhone = () => query().matches;
export const usePhone = () => useSyncExternalStore((f) => { const q = query(); q.addEventListener('change', f); return () => q.removeEventListener('change', f); }, isPhone);
