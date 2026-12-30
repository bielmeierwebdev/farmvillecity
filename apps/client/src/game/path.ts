/** Kürzester Weg auf Kacheln (A*). Gibt die Kacheln nach dem Start zurück, null wenn es keinen gibt. */
export type Cell = [number, number];
export function findPath(blocked: (x: number, y: number) => boolean, from: Cell, to: Cell, limit = 60_000): Cell[] | null {
  const W = 512, key = (x: number, y: number) => y * W + x, start = key(...from), goal = key(...to); if (start === goal) return [];
  const cost = new Map([[start, 0]]), came = new Map<number, number>(), h = (k: number) => Math.abs((k % W) - to[0]) + Math.abs(Math.floor(k / W) - to[1]);
  // Warteschlange nach ganzzahligen Kosten: schneller als ein Heap und hier völlig ausreichend
  const buckets: number[][] = []; let low = h(start), n = 0; buckets[low] = [start];
  for (; low < buckets.length; ) {
    const k = buckets[low]?.pop(); if (k === undefined) { low++; continue; } if (k === goal) { const out: Cell[] = []; for (let c = goal; c !== start; c = came.get(c)!) out.push([c % W, Math.floor(c / W)]); return out.reverse(); }
    if (++n > limit) return null; const x = k % W, y = Math.floor(k / W), g = cost.get(k)! + 1;
    for (const [a, b] of [[0, 1], [1, 0], [0, -1], [-1, 0]] as const) { const X = x + a, Y = y + b, q = key(X, Y); if (X < 0 || Y < 0 || (q !== goal && blocked(X, Y)) || g >= (cost.get(q) ?? Infinity)) continue; cost.set(q, g); came.set(q, k); const f = g + h(q); (buckets[f] ??= []).push(q); if (f < low) low = f; }
  }
  return null;
}
