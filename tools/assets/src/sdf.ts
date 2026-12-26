/** 3D-Formen als Abstandsfunktionen. Einheiten: 1 = eine Kachel, z zeigt nach oben. */
export type F = (x: number, y: number, z: number) => number;
export interface Shape { f: F; c: [number, number, number]; r: number }
const { abs, max, min, hypot, sqrt, sin, cos, floor } = Math;

export const box = (cx: number, cy: number, cz: number, hx: number, hy: number, hz: number, rd = 0): Shape => ({
  c: [cx, cy, cz], r: hypot(hx, hy, hz) + 0.01,
  f: (x, y, z) => {
    const a = abs(x - cx) - hx + rd, b = abs(y - cy) - hy + rd, c = abs(z - cz) - hz + rd;
    const A = max(a, 0), B = max(b, 0), C = max(c, 0);
    return sqrt(A * A + B * B + C * C) + min(max(a, b, c), 0) - rd;
  },
});
export const sph = (cx: number, cy: number, cz: number, r: number): Shape => ({ c: [cx, cy, cz], r: r + 0.01, f: (x, y, z) => sqrt((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2) - r });
export const ell = (cx: number, cy: number, cz: number, rx: number, ry: number, rz: number): Shape => ({
  c: [cx, cy, cz], r: max(rx, ry, rz) + 0.01,
  f: (x, y, z) => {
    x -= cx; y -= cy; z -= cz;
    const k0 = hypot(x / rx, y / ry, z / rz), k1 = hypot(x / (rx * rx), y / (ry * ry), z / (rz * rz));
    return k1 < 1e-6 ? -min(rx, ry, rz) : (k0 * (k0 - 1)) / k1;
  },
});
type P3 = readonly [number, number, number];
/** Kapsel mit Radius ra am Anfang und rb am Ende. */
export const cap = (a: P3, b: P3, ra: number, rb = ra): Shape => {
  const [ax, ay, az] = a, bx = b[0] - ax, by = b[1] - ay, bz = b[2] - az, l2 = bx * bx + by * by + bz * bz || 1e-9;
  return {
    c: [ax + bx / 2, ay + by / 2, az + bz / 2], r: sqrt(l2) / 2 + max(ra, rb) + 0.01,
    f: (x, y, z) => {
      x -= ax; y -= ay; z -= az;
      const t = min(1, max(0, (x * bx + y * by + z * bz) / l2));
      return sqrt((x - bx * t) ** 2 + (y - by * t) ** 2 + (z - bz * t) ** 2) - ra - (rb - ra) * t;
    },
  };
};
/** Stehender Zylinder oder Kegelstumpf. */
export const cyl = (cx: number, cy: number, z0: number, z1: number, r0: number, r1 = r0): Shape => {
  const h = (z1 - z0) / 2, m = (z0 + z1) / 2, k = 1 / hypot(1, (r1 - r0) / (z1 - z0));
  return {
    c: [cx, cy, m], r: hypot(h, max(r0, r1)) + 0.01,
    f: (x, y, z) => {
      const t = min(1, max(0, (z - z0) / (z1 - z0)));
      const a = (hypot(x - cx, y - cy) - r0 - (r1 - r0) * t) * k, b = abs(z - m) - h;
      return min(max(a, b), 0) + hypot(max(a, 0), max(b, 0));
    },
  };
};
/** Senkrechter Ring (Rohr) oder flacher Reif: Torus um die z-Achse. */
export const torus = (cx: number, cy: number, cz: number, R: number, r: number): Shape => ({ c: [cx, cy, cz], r: R + r + 0.01, f: (x, y, z) => hypot(hypot(x - cx, y - cy) - R, z - cz) - r });

/** Konvexes Profil aus Ebenen, entlang einer Achse gezogen. Punkte (u, z) im Uhrzeigersinn von links unten nach rechts unten. */
export const profile = (axis: 'x' | 'y', cu: number, cv: number, hv: number, pts: [number, number][]): Shape => {
  const planes: [number, number, number][] = [];
  for (let i = 0; i < pts.length; i++) {
    const [u0, z0] = pts[i], [u1, z1] = pts[(i + 1) % pts.length], l = hypot(u1 - u0, z1 - z0), nu = -(z1 - z0) / l, nz = (u1 - u0) / l;
    planes.push([nu, nz, nu * u0 + nz * z0]);
  }
  const us = pts.map((p) => p[0]), zs = pts.map((p) => p[1]), hu = max(...us.map(abs)), z0 = min(...zs), z1 = max(...zs);
  const c: [number, number, number] = axis === 'x' ? [cv, cu, (z0 + z1) / 2] : [cu, cv, (z0 + z1) / 2];
  return {
    c, r: hypot(hu, hv, (z1 - z0) / 2) + 0.2,
    f: (x, y, z) => {
      const u = axis === 'x' ? y - cu : x - cu, v = axis === 'x' ? x - cv : y - cv;
      let d = abs(v) - hv;
      for (const [a, b, o] of planes) d = max(d, a * u + b * z - o);
      return d;
    },
  };
};
export const uni = (k: number, ...s: Shape[]): Shape => {
  const c: [number, number, number] = [0, 1, 2].map((i) => s.reduce((a, e) => a + e.c[i], 0) / s.length) as [number, number, number];
  return {
    c, r: max(...s.map((e) => hypot(e.c[0] - c[0], e.c[1] - c[1], e.c[2] - c[2]) + e.r)) + k * 0.3,
    f: (x, y, z) => {
      let d = s[0].f(x, y, z);
      for (let i = 1; i < s.length; i++) {
        const e = s[i].f(x, y, z);
        if (k > 0) { const h = max(k - abs(d - e), 0) / k; d = min(d, e) - h * h * k * 0.25; } else d = min(d, e);
      }
      return d;
    },
  };
};
export const cut = (a: Shape, ...b: Shape[]): Shape => ({ c: a.c, r: a.r, f: (x, y, z) => { let d = a.f(x, y, z); for (const e of b) d = max(d, -e.f(x, y, z)); return d; } });
export const both = (a: Shape, b: Shape): Shape => ({ c: a.c, r: a.r, f: (x, y, z) => max(a.f(x, y, z), b.f(x, y, z)) });
/** Dreht um eine Achse durch `p`. */
export const rot = (s: Shape, axis: 'x' | 'y' | 'z', ang: number, p: P3 = [0, 0, 0]): Shape => {
  const C = cos(ang), S = sin(ang), [i, j] = axis === 'x' ? [1, 2] : axis === 'y' ? [2, 0] : [0, 1];
  const c = [s.c[0] - p[0], s.c[1] - p[1], s.c[2] - p[2]], a = c[i], b = c[j];
  c[i] = a * C - b * S; c[j] = a * S + b * C;
  const q = [0, 0, 0];
  return {
    c: [c[0] + p[0], c[1] + p[1], c[2] + p[2]], r: s.r,
    f: (x, y, z) => {
      q[0] = x - p[0]; q[1] = y - p[1]; q[2] = z - p[2];
      const u = q[i], v = q[j];
      q[i] = u * C + v * S; q[j] = -u * S + v * C;
      return s.f(q[0] + p[0], q[1] + p[1], q[2] + p[2]);
    },
  };
};
export const mov = (s: Shape, dx: number, dy: number, dz: number): Shape => ({ c: [s.c[0] + dx, s.c[1] + dy, s.c[2] + dz], r: s.r, f: (x, y, z) => s.f(x - dx, y - dy, z - dz) });

export function h3(x: number, y: number, z: number): number {
  let h = Math.imul(floor(x) + 1013, 374761393) ^ Math.imul(floor(y) + 7919, 668265263) ^ Math.imul(floor(z) + 104729, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
/** Glattes Rauschen, 0..1 */
export function noise(x: number, y: number, z: number): number {
  const X = floor(x), Y = floor(y), Z = floor(z), s = (t: number) => t * t * (3 - 2 * t), a = s(x - X), b = s(y - Y), c = s(z - Z);
  const L = (p: number, q: number, t: number) => p + (q - p) * t;
  const g = (k: number) => L(L(h3(X, Y, Z + k), h3(X + 1, Y, Z + k), a), L(h3(X, Y + 1, Z + k), h3(X + 1, Y + 1, Z + k), a), b);
  return L(g(0), g(1), c);
}
/** Beult eine Form mit Rauschen aus. */
export const lumpy = (s: Shape, amp: number, freq: number, seed = 0): Shape => ({ c: s.c, r: s.r + amp, f: (x, y, z) => (s.f(x, y, z) - amp * (noise(x * freq + seed, y * freq, z * freq) * 2 - 1)) * 0.75 });
