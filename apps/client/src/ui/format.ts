export function duration(ms: number): string {
  const s = Math.max(1, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  return h ? `${h} Std.${m ? ` ${m} Min.` : ''}` : m ? `${m} Min.${m < 5 ? ` ${s % 60} Sek.` : ''}` : `${s} Sek.`;
}
export const num = (n: number) => n.toLocaleString('de-DE');
export const two = (n: number) => String(n).padStart(2, '0');
/** Spielstunde als Uhrzeit */
export const hhmm = (h: number) => `${two(Math.floor(h))}:${two(Math.round((h % 1) * 60))}`;

/** Vergangene Zeit in Worten */
export function ago(ms: number): string { const m = Math.floor(ms / 60_000), h = Math.floor(m / 60), d = Math.floor(h / 24); return m < 1 ? 'gerade eben' : m < 60 ? `vor ${m} Min.` : h < 24 ? `vor ${h} Std.` : d < 60 ? `vor ${d} ${d === 1 ? 'Tag' : 'Tagen'}` : 'vor langer Zeit'; }
/** Echte Uhrzeit einer Nachricht, bei älteren mit Datum */
export const clock = (at: number) => { const d = new Date(at), today = d.toDateString() === new Date().toDateString(); return `${today ? '' : `${d.getDate()}.${d.getMonth() + 1}. `}${two(d.getHours())}:${two(d.getMinutes())}`; };
