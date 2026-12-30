import fs from 'node:fs';
const edit = (p, list) => { let s = fs.readFileSync(p, 'utf8'); for (const [a, b] of list) { if (!s.includes(a)) throw new Error(p + ': ' + a.slice(0, 60)); s = s.replace(a, () => b); } fs.writeFileSync(p, s); };
edit('assets/render.ts', [
["interface Cam { R: number[]; U: number[]; D: number[] }", "interface Cam { R: number[]; U: number[]; D: number[]; /** Schrägriss: Aufpunkte liegen auf dem Boden */ B?: number[] }\nconst HK = 0.86, HN = Math.hypot(HK, 1);\n/** Blick wie in klassischen Farm-RPGs: Boden unverkürzt, Fronten sichtbar. */\nconst TOP: Cam = { R: [1, 0, 0], U: [0, -1, HK], D: [0, -HK / HN, -1 / HN], B: [0, -1, 0] };"],
["flat?: number }", "flat?: number; top?: boolean }"],
["const cam = o.flat === undefined ? ISO : flat(o.flat)", "const cam = o.top ? TOP : o.flat === undefined ? ISO : flat(o.flat)"],
["depthOf = (x: number, y: number, z: number) => x * D[0] + y * D[1] + z * D[2];", "depthOf = (x: number, y: number, z: number) => (cam.B ? z / D[2] : x * D[0] + y * D[1] + z * D[2]), big = cam.B ? 1.4 : 1;"],
["r = cr[i] * s, d = depthOf(wx, wy, cz[i]);", "r = cr[i] * s * big, d = depthOf(wx, wy, cz[i]);"],
["t0 = Math.min(t0, d - cr[i]); t1 = Math.max(t1, d + cr[i]);", "t0 = Math.min(t0, d - cr[i] * big); t1 = Math.max(t1, d + cr[i] * big);"],
["u = inv(U);", "u = inv(cam.B ?? U);"],
["const t = bz / 0.5,", "const t = -bz / d[2],"],
["buf.depth[i] = t;", "buf.depth[i] = cam.B ? x * d[0] + y * d[1] + z * d[2] : t;"]]);
edit('shared/pixel.ts', [["AVATAR_FRAME = { w: 48, h: 52, ox: 24, oy: 45", "AVATAR_FRAME = { w: 60, h: 66, ox: 30, oy: 56"]]);
edit('assets/models/avatar.ts', [["TILT = 0.3, PS = 22", "TILT = 0.3, PS = 26"]]);
