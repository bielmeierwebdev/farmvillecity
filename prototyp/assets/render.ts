import { finish, ramp, type RGB } from '@fl/shared/pixel';
import type { Shape } from './sdf';

/** Zeichenpixel je Kachel entlang der Bildachsen: Eine Raute ist 32 x 16 Pixel groß. Im Spiel wird alles doppelt so groß gezeigt. */
export const S = 22.6274;
const Q = Math.SQRT1_2, C30 = Math.sqrt(3) / 2;
interface Cam { R: number[]; U: number[]; D: number[]; /** Schrägriss: Aufpunkte liegen auf dem Boden */ B?: number[] }
const HK = 0.86, HN = Math.hypot(HK, 1);
/** Blick wie in klassischen Farm-RPGs: Boden unverkürzt, Fronten sichtbar. */
const TOP: Cam = { R: [1, 0, 0], U: [0, -1, HK], D: [0, -HK / HN, -1 / HN], B: [0, -1, 0] };
const ISO: Cam = { R: [Q, -Q, 0], U: [-0.5 * Q, -0.5 * Q, C30], D: [-C30 * Q, -C30 * Q, -0.5] };
/** Blick fast von vorn, für Figuren und Tiere: sonst sieht man vor allem Haare. */
const flat = (e: number): Cam => ({ R: [1, 0, 0], U: [0, -Math.sin(e), Math.cos(e)], D: [0, -Math.cos(e), -Math.sin(e)] });
const LL = Math.hypot(-0.32, 0.52, 1), L = [-0.32 / LL, 0.52 / LL, 1 / LL];
const cast = ({ R, U }: Cam, x: number, y: number, z: number, s: number): [number, number] => [(x * R[0] + y * R[1]) * s, -(x * U[0] + y * U[1] + z * U[2]) * s];
export const project = (x: number, y: number, z: number, s = S) => cast(ISO, x, y, z, s);

/** Oberflächenmuster: verschiebt die Helligkeitsstufe und kann über `T.m` das Material wechseln. */
export type Tex = (x: number, y: number, z: number, nx: number, ny: number, nz: number) => number;
export const T = { m: 0, /** Helligkeit aus dem Licht, bevor das Muster wirkt */ lv: 0 };
interface Prim { s: Shape; m: number; tex?: Tex }

export class Model {
  prims: Prim[] = [];
  mats: string[] = [''];
  /** Lichtpunkte bei Nacht: x, y, z, Radius in Pixeln */
  lights: [number, number, number, number][] = [];
  smoke: [number, number, number] | null = null;
  noShadow = false;
  aoScale = 1;
  mat(hex: string): number {
    let i = this.mats.indexOf(hex);
    if (i < 0) i = this.mats.push(hex) - 1;
    return i;
  }
  add(color: string, tex: Tex | undefined, ...shapes: Shape[]): this {
    const m = this.mat(color);
    for (const s of shapes) this.prims.push({ s, m, tex });
    return this;
  }
}
export interface Buffer { w: number; h: number; ox: number; oy: number; mat: Uint8Array; lvl: Uint8Array; depth: Float32Array; shadow?: Uint8Array }
export interface Opts { w?: number; h?: number; ox?: number; oy?: number; rot?: number; scale?: number; shadow?: boolean; ao?: boolean; /** Flacher Blick von vorn, Winkel in Bogenmaß */ flat?: number; top?: boolean }

export function render(model: Model, o: Opts = {}): Buffer {
  const cam = o.top ? TOP : o.flat === undefined ? ISO : flat(o.flat), { R, U, D } = cam, project = (x: number, y: number, z: number, k: number) => cast(cam, x, y, z, k), depthOf = (x: number, y: number, z: number) => (cam.B ? z / D[2] : x * D[0] + y * D[1] + z * D[2]), big = cam.B ? 1.4 : 1;
  const s = o.scale ?? S, a = o.rot ?? 0, ca = Math.cos(a), sa = Math.sin(a);
  const P = model.prims, n = P.length, ao = o.ao ?? true, wantShadow = (o.shadow ?? true) && !model.noShadow;
  const cx = new Float64Array(n), cy = new Float64Array(n), cz = new Float64Array(n), cr = new Float64Array(n);
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, t0 = 1e9, t1 = -1e9;
  P.forEach((p, i) => {
    [cx[i], cy[i], cz[i]] = p.s.c; cr[i] = p.s.r;
    const wx = cx[i] * ca - cy[i] * sa, wy = cx[i] * sa + cy[i] * ca, [px, py] = project(wx, wy, cz[i], s), r = cr[i] * s * big, d = depthOf(wx, wy, cz[i]);
    x0 = Math.min(x0, px - r); x1 = Math.max(x1, px + r); y0 = Math.min(y0, py - r); y1 = Math.max(y1, py + r);
    t0 = Math.min(t0, d - cr[i] * big); t1 = Math.max(t1, d + cr[i] * big);
    if (wantShadow) { const [qx, qy] = project(wx + 0.32 * cz[i], wy - 0.52 * cz[i], 0, s); x1 = Math.max(x1, qx + r * 1.4); y0 = Math.min(y0, qy - r); y1 = Math.max(y1, qy + r); }
  });
  const ox = o.ox ?? Math.ceil(-x0) + 2, oy = o.oy ?? Math.ceil(-y0) + 2, w = o.w ?? ox + Math.ceil(x1) + 2, h = o.h ?? oy + Math.ceil(y1) + 2;
  const buf: Buffer = { w, h, ox, oy, mat: new Uint8Array(w * h), lvl: new Uint8Array(w * h), depth: new Float32Array(w * h), shadow: wantShadow ? new Uint8Array(w * h) : undefined };
  const inv = (v: number[]) => [v[0] * ca + v[1] * sa, -v[0] * sa + v[1] * ca, v[2]];
  const d = inv(D), l = inv(L), r = inv(R), u = inv(cam.B ?? U);
  let hit = -1;
  const scene = (x: number, y: number, z: number, best = 1e9) => {
    hit = -1;
    for (let i = 0; i < n; i++) {
      const dx = x - cx[i], dy = y - cy[i], dz = z - cz[i], lim = best + cr[i];
      if (lim <= 0 || dx * dx + dy * dy + dz * dz >= lim * lim) continue;
      const e = P[i].s.f(x, y, z);
      if (e < best) { best = e; hit = i; }
    }
    return best;
  };
  const lit = (x: number, y: number, z: number) => {
    for (let t = 0.03; t < 5;) { const e = scene(x + l[0] * t, y + l[1] * t, z + l[2] * t, 1); if (e < 0.004) return false; t += Math.max(e, 0.015); }
    return true;
  };
  const px0 = Math.max(0, Math.floor(ox + x0) - 1), px1 = Math.min(w, Math.ceil(ox + x1) + 1), py0 = Math.max(0, Math.floor(oy + y0) - 1), py1 = Math.min(h, Math.ceil(oy + y1) + 1);
  for (let py = py0; py < py1; py++) for (let px = px0; px < px1; px++) {
    const i = py * w + px, sx = (px + 0.5 - ox) / s, sy = -(py + 0.5 - oy) / s;
    const bx = r[0] * sx + u[0] * sy, by = r[1] * sx + u[1] * sy, bz = r[2] * sx + u[2] * sy;
    if (buf.shadow) { const t = -bz / d[2], gx = bx + d[0] * t, gy = by + d[1] * t; if (scene(gx, gy, 0.001, 9) < 0.01 || !lit(gx, gy, 0.001)) buf.shadow[i] = 1; }
    let t = t0 - 0.01, k = -1;
    for (let st = 0; st < 90 && t < t1; st++) {
      const e = scene(bx + d[0] * t, by + d[1] * t, bz + d[2] * t, 3);
      if (e < 0.004) { k = hit; break; }
      t += e;
    }
    if (k < 0) continue;
    const x = bx + d[0] * t, y = by + d[1] * t, z = bz + d[2] * t, f = P[k].s.f, e = 0.004;
    let nx = f(x + e, y, z) - f(x - e, y, z), ny = f(x, y + e, z) - f(x, y - e, z), nz = f(x, y, z + e) - f(x, y, z - e);
    const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
    let diff = Math.max(0, nx * l[0] + ny * l[1] + nz * l[2]);
    if (diff > 0 && ao && !lit(x + nx * 0.015, y + ny * 0.015, z + nz * 0.015)) diff *= 0.2;
    let lv = 2.95 + diff * 2.55;
    if (ao) {
      const a1 = Math.min(scene(x + nx * 0.1, y + ny * 0.1, z + nz * 0.1, 0.1), z + nz * 0.1), a2 = Math.min(scene(x + nx * 0.25, y + ny * 0.25, z + nz * 0.25, 0.25), z + nz * 0.25);
      lv -= Math.max(0, 0.1 - a1) * 5 * model.aoScale + Math.max(0, 0.25 - a2) * 2.4 * model.aoScale;
    }
    T.m = P[k].m; T.lv = lv;
    if (P[k].tex) lv += P[k].tex!(x, y, z, nx, ny, nz);
    buf.mat[i] = T.m; buf.lvl[i] = Math.max(1, Math.min(6, Math.round(lv))); buf.depth[i] = cam.B ? x * d[0] + y * d[1] + z * d[2] : t;
  }
  return buf;
}
export interface Sprite { w: number; h: number; ox: number; oy: number; px: Uint8Array }
export function trim(s: Sprite): Sprite {
  let x0 = s.w, x1 = -1, y0 = s.h, y1 = -1;
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (s.px[(y * s.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 < 0) return { w: 1, h: 1, ox: 0, oy: 0, px: new Uint8Array(4) };
  const w = x1 - x0 + 1, h = y1 - y0 + 1, px = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) px.set(s.px.subarray(((y + y0) * s.w + x0) * 4, ((y + y0) * s.w + x0 + w) * 4), y * w * 4);
  return { w, h, ox: s.ox - x0, oy: s.oy - y0, px };
}
export function paint(model: Model, b: Buffer, edge = 0.12, /** einzelne Bildpunkte in fester Farbe, etwa das Gesicht */ over?: Map<number, readonly number[]>): Sprite {
  const ramps: RGB[][] = model.mats.map((m) => (m ? ramp(m) : [])), px = new Uint8Array(b.w * b.h * 4);
  finish(b.w, b.h, b.mat, b.lvl, b.depth, ramps, edge, px); over?.forEach((c, k) => px.set([c[0], c[1], c[2], 255], k * 4));
  return trim({ w: b.w, h: b.h, ox: b.ox, oy: b.oy, px });
}
export function paintShadow(b: Buffer): Sprite {
  const px = new Uint8Array(b.w * b.h * 4);
  b.shadow!.forEach((v, i) => { if (v) px.set([38, 32, 74, 88], i * 4); });
  return trim({ w: b.w, h: b.h, ox: b.ox, oy: b.oy, px });
}
/** Symbol: passt das Modell in ein Quadrat ein. */
export function icon(model: Model, size = 24): Sprite {
  const probe = render(model, { scale: 60, shadow: false, ao: false });
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (let y = 0; y < probe.h; y++) for (let x = 0; x < probe.w; x++) if (probe.mat[y * probe.w + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const k = (size - 2.5) / Math.max(x1 - x0 + 1, y1 - y0 + 1), mx = ((x0 + x1 + 1) / 2 - probe.ox) * k, my = ((y0 + y1 + 1) / 2 - probe.oy) * k;
  const b = render(model, { scale: 60 * k, w: size, h: size, ox: size / 2 - mx, oy: size / 2 - my, shadow: false });
  const px = new Uint8Array(size * size * 4);
  finish(size, size, b.mat, b.lvl, b.depth, model.mats.map((m) => (m ? ramp(m) : [])), 0.25, px);
  return { w: size, h: size, ox: 0, oy: 0, px };
}

/** Verdoppelt jedes Pixel. Für Wiese und Meer, die als ganzes Bild geladen werden. */
export function twice(s: Sprite): Sprite {
  const w = s.w * 2, h = s.h * 2, a = new Uint32Array(s.px.buffer.slice(s.px.byteOffset, s.px.byteOffset + s.px.byteLength)), b = new Uint32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) b[y * w + x] = a[(y >> 1) * s.w + (x >> 1)];
  return { w, h, ox: s.ox * 2, oy: s.oy * 2, px: new Uint8Array(b.buffer) };
}
