export interface Pt { x: number; y: number }
const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1], [-1, -1], [1, -1]];

/** A* auf Kacheln. Liefert den Weg zur günstigsten Zielkachel ohne Startkachel oder null. */
export function findPath(size: number, blocked: (x: number, y: number) => boolean, cost: (x: number, y: number) => number, start: Pt, goals: Pt[]): Pt[] | null {
  const id = (x: number, y: number) => y * size + x;
  const goalSet = new Set(goals.filter((g) => !blocked(g.x, g.y)).map((g) => id(g.x, g.y)));
  if (!goalSet.size) return null;
  const h = (x: number, y: number) => {
    let m = Infinity;
    for (const g of goals) { const a = Math.abs(g.x - x), b = Math.abs(g.y - y); m = Math.min(m, Math.max(a, b) + 0.41 * Math.min(a, b)); }
    return m * 0.8;
  };
  const s = id(start.x, start.y);
  const g = new Map<number, number>([[s, 0]]), from = new Map<number, number>(), done = new Set<number>();
  const open: { i: number; f: number }[] = [{ i: s, f: 0 }];
  while (open.length) {
    let b = 0;
    for (let i = 1; i < open.length; i++) if (open[i].f < open[b].f) b = i;
    const cur = open.splice(b, 1)[0].i;
    if (done.has(cur)) continue;
    done.add(cur);
    const cx = cur % size, cy = Math.floor(cur / size);
    if (goalSet.has(cur)) {
      const out: Pt[] = [];
      for (let c: number | undefined = cur; c !== undefined && c !== s; c = from.get(c)) out.push({ x: c % size, y: Math.floor(c / size) });
      return out.reverse();
    }
    for (const [dx, dy] of DIRS) {
      const x = cx + dx, y = cy + dy;
      if (x < 0 || y < 0 || x >= size || y >= size || blocked(x, y)) continue;
      if (dx && dy && (blocked(cx + dx, cy) || blocked(cx, cy + dy))) continue;
      const n = id(x, y), ng = g.get(cur)! + (dx && dy ? 1.41 : 1) * cost(x, y);
      if (ng < (g.get(n) ?? Infinity)) { g.set(n, ng); from.set(n, cur); open.push({ i: n, f: ng + h(x, y) }); }
    }
  }
  return null;
}
