import { deflateSync } from 'node:zlib';
import { DECOR, FORAGE_AREAS, GATES, HOUSES, PROPS, SPOTS, TERRAIN } from '@fc/content';
import { describe, expect, it } from 'vitest';
// @ts-expect-error Werkzeuge sind reines JavaScript
import { KARTE, lade, pruefe, satzVon } from '../../../tools/world/einlesen.mjs';

interface Obj { name: string; x: number; y: number; width: number; height: number; properties?: { name: string; type: string; value: unknown }[] }
interface Ebene { name: string; type: string; data: number[] | string; encoding?: string; compression?: string; objects: Obj[] }
interface Karte { width: number; layers: Ebene[] }
const karte = lade(KARTE) as Karte, pruef = (tu: (k: Karte, e: (name: string) => Ebene, o: (ebene: string, name: string) => Obj) => void) => { const k = structuredClone(karte), e = (n: string) => k.layers.find((l) => l.name === n)!; tu(k, e, (l, n) => e(l).objects.find((q) => q.name === n)!); return pruefe(k, satzVon) as { fehler: string[]; boden: string[]; bewuchs: string[]; orte: { haeuser: Record<string, [number, number]>; dinge: { id: string }[] } }; };
const text = (tu: Parameters<typeof pruef>[0]) => pruef(tu).fehler.join('\n');
describe('Karte aus Tiled', () => {
  it('ist fehlerfrei und genau das, was im Spiel steckt', () => { const r = pruefe(karte, satzVon); expect(r.fehler).toEqual([]); expect(r.boden).toEqual(TERRAIN); expect(r.bewuchs).toEqual(DECOR); expect(r.orte.punkte).toEqual(SPOTS); expect(r.orte.funde).toEqual(FORAGE_AREAS); for (const g of GATES) expect(r.orte.sperren[g.id]).toEqual(g.rect); for (const h of HOUSES.filter((q) => !q.hof)) expect(r.orte.haeuser[h.id]).toEqual([h.x, h.y]); expect(r.orte.dinge).toEqual(PROPS.filter((p) => r.orte.dinge.some((q: { id: string }) => q.id === p.id))); });
  it('übernimmt Verschobenes und Neues ohne Änderung am Code', () => {
    const r = pruef((_, e, o) => { o('Dinge', 'bank3').x += 16; e('Dinge').objects.push({ ...structuredClone(o('Dinge', 'bank3')), name: 'bank-neu', x: o('Dinge', 'bank3').x + 64 }); (e('Bewuchs').data as number[])[120 * 256 + 116] = 0; }); expect(r.fehler).toEqual([]); const alt = PROPS.find((p) => p.id === 'bank3')!; expect(r.orte.dinge.find((p) => p.id === 'bank3')).toEqual({ ...alt, x: alt.x + 1 }); expect(r.orte.dinge.find((p) => p.id === 'bank-neu')).toEqual({ ...alt, id: 'bank-neu', x: alt.x + 5 });
  });
  it('liest auch gepackte Kacheln', () => { const r = pruef((_, e) => { const l = e('Boden'), b = Buffer.alloc((l.data as number[]).length * 4); (l.data as number[]).forEach((n, i) => b.writeUInt32LE(n, i * 4)); l.data = deflateSync(b).toString('base64'); l.encoding = 'base64'; l.compression = 'zlib'; }); expect(r.fehler).toEqual([]); expect(r.boden).toEqual(TERRAIN); });
  it('meldet in ganzen Sätzen, was nicht stimmt', () => {
    expect(text((k) => { k.width = 100; })).toContain('256 x 192'); expect(text((k) => { k.layers = k.layers.filter((l) => l.name !== 'Boden'); })).toContain('„Boden“ fehlt'); expect(text((_, e) => { (e('Boden').data as number[])[5] = 0; })).toContain('leere oder fremde Kacheln, die erste bei 5,0');
    expect(text((_, e) => { (e('Bewuchs').data as number[])[7] = 3; })).toContain('Ebene „Bewuchs“'); expect(text((_, e) => { e('Treffpunkte').objects.pop(); })).toContain('Das Spiel braucht diesen Eintrag'); expect(text((_, __, o) => { o('Häuser', 'post').x += 5; })).toContain('sitzt nicht im Raster'); expect(text((_, __, o) => { o('Häuser', 'post').width += 16; })).toContain('so groß ist die Zeichnung');
    expect(text((_, __, o) => { o('Häuser', 'post').x = o('Häuser', 'rathaus').x; })).toContain('überschneiden sich'); expect(text((_, __, o) => { o('Dinge', 'bank1').properties![0]!.value = 'sofa'; })).toContain('„sofa“ gibt es nicht'); expect(text((_, __, o) => { Object.assign(o('Dinge', 'bank1'), { x: 130 * 16, y: 80 * 16 }); })).toContain('gehört den Spielern');
  });
  it('merkt, wenn ein Weg zugewachsen ist', () => { const h = HOUSES.find((q) => q.id === 'post')!; expect(text((_, e) => { const d = e('Bewuchs').data as number[]; for (let y = h.y - 2; y <= h.y + h.h + 1; y++) for (let x = h.x - 2; x <= h.x + h.w + 1; x++) if (y < h.y || y >= h.y + h.h || x < h.x || x >= h.x + h.w) d[y * 256 + x] = x === h.x + h.door && y === h.y + h.h ? 0 : 18; })).toContain('Die Tür von „post“'); });
});
