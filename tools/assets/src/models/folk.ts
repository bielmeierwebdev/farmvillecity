import { Model } from '../render';
import { box, cap, cut, cyl, ell, lumpy, rot, sph, torus, type Shape } from '../sdf';
import { bricks, glass, grain, leaves, planks, speckle, stones } from '../tex';
import { window_ } from './buildings';
import { bushes, chimney, shell } from './village';

const WOOD = '#9a6a42', DARK = '#6f4a33', WHITE = '#fbf4e4', STONE = '#a9a39a', IRON = '#5a5566', GOLD = '#f2c14e', GREEN = '#5f9a4c', GLASS = '#8ccfdc';
/** Wirtshaus mit goldenem Schöpflöffel, Tischen vor der Tür und warmen Fenstern */
export function inn(): Model {
  const { m, f } = shell({ hw: 1.75, hd: 1.15, wall: 1.75, color: '#f3dcb0', tex: speckle(0.6, 0.09), roof: '#b0483f', rise: 1.15, trim: '#7a4a34', door: 0.5, doorColor: '#7a4a34', beams: true });
  window_(m, 'f', -0.8, f, 1.05, 0.34, 0.28, '#b0483f', true); window_(m, 'f', 1.3, f, 1.05, 0.17, 0.26, undefined, true); window_(m, 's', 0, 1.75, 1.05, 0.32, 0.3, '#b0483f', true); m.lights.push([-0.8, f, 1.05, 46]);
  // Schild mit Löffel
  m.add(IRON, undefined, cap([-0.15, f, 2.0], [-0.15, f + 0.55, 2.0], 0.03)); m.add(WOOD, grain, box(-0.15, f + 0.34, 1.68, 0.05, 0.27, 0.25, 0.05)); m.add(GOLD, undefined, ell(-0.08, f + 0.34, 1.6, 0.05, 0.12, 0.1), cap([-0.08, f + 0.34, 1.68], [-0.08, f + 0.34, 1.88], 0.028));
  m.add(WOOD, planks(0.12), cyl(1.5, f + 0.3, 0, 0.4, 0.2, 0.22)); m.add(IRON, undefined, cyl(1.5, f + 0.3, 0.1, 0.14, 0.23), cyl(1.5, f + 0.3, 0.28, 0.32, 0.235)); bushes(m, [-1.5, f + 0.22, 0.2, '#ef6f6c']); chimney(m, -0.95, -0.4, 2.2, 3.35); return m;
}
/** Zimmerei: offene Balken, Holzstapel und Sägebock */
export function workshop(): Model {
  const { m, f } = shell({ hw: 1.72, hd: 1.12, wall: 1.4, color: '#c98f55', tex: planks(0.2, 0.7), roof: '#5f7d4a', rise: 1.1, trim: '#8a5a38', door: -0.55, doorColor: '#5f7d4a', beams: true });
  window_(m, 'f', 0.7, f, 1.0, 0.42, 0.3, WHITE); window_(m, 's', 0, 1.72, 1.0, 0.3, 0.28, WHITE);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) m.add('#b07a48', grain, cap([1.95, -0.85 + r * 0.13 + i * 0.27, 0.13 + r * 0.22], [2.05, -0.85 + r * 0.13 + i * 0.27, 0.13 + r * 0.22], 0.13));
  for (const s of [-1, 1]) m.add(DARK, grain, cap([1.0 + s * 0.3, f + 0.2, 0], [1.0 + s * 0.3, f + 0.42, 0.42], 0.035), cap([1.0 + s * 0.3, f + 0.6, 0], [1.0 + s * 0.3, f + 0.38, 0.42], 0.035)); m.add('#d9a86a', grain, cap([0.5, f + 0.4, 0.48], [1.5, f + 0.4, 0.48], 0.09));
  m.add('#d8dee6', undefined, box(-1.35, f + 0.1, 1.35, 0.3, 0.03, 0.09)); m.add('#c9524a', undefined, box(-1.62, f + 0.1, 1.33, 0.09, 0.04, 0.1, 0.03)); chimney(m, -1.0, -0.4, 1.9, 2.8); return m;
}
/** Labor Blitz: schiefes Rohr, Kupferkessel, Antenne und eine Leuchtkugel */
export function lab(): Model {
  const { m, f } = shell({ hw: 1.7, hd: 1.12, wall: 1.5, color: '#cfc6dc', tex: bricks(0.26, 0.16), roof: '#6a58a5', rise: 0.95, trim: '#e6c35c', door: 0.5, doorColor: '#e0a13c' });
  const ring = (x: number, z: number, r: number): Shape => { const t = rot(torus(0, 0, 0, r, 0.05), 'x', Math.PI / 2); return { c: [x, f + 0.06, z], r: r + 0.06, f: (a, b, c) => t.f(a - x, b - f - 0.06, c - z) }; };
  m.add(GLASS, glass, ell(-0.75, f + 0.02, 1.1, 0.34, 0.05, 0.34)); m.add('#e6c35c', undefined, ring(-0.75, 1.1, 0.36)); m.add('#9be07a', undefined, ell(1.28, f + 0.02, 1.1, 0.16, 0.05, 0.22)); m.lights.push([1.28, f, 1.1, 40]); window_(m, 's', 0, 1.7, 1.05, 0.28, 0.28, '#e6c35c');
  m.add('#c9793f', undefined, cyl(1.4, f + 0.32, 0, 0.42, 0.24), ell(1.4, f + 0.32, 0.42, 0.24, 0.24, 0.16)); m.add('#7d8fa3', undefined, cap([1.4, f + 0.32, 0.55], [1.4, f + 0.32, 0.85], 0.05), cap([1.4, f + 0.32, 0.85], [1.72, f + 0.05, 0.95], 0.05));
  m.add('#8b93a5', undefined, cap([-0.95, -0.2, 2.1], [-1.1, -0.2, 2.75], 0.16), cap([-1.1, -0.2, 2.75], [-0.85, -0.2, 3.05], 0.16), cyl(-0.85, -0.2, 3.0, 3.2, 0.21, 0.25)); m.smoke = [-0.85, -0.2, 3.4];
  m.add(IRON, undefined, cap([0.7, 0, 2.3], [0.7, 0, 3.3], 0.035), cap([0.45, 0, 2.95], [0.95, 0, 2.95], 0.025), cap([0.52, 0, 3.12], [0.88, 0, 3.12], 0.025)); m.add('#8ff0d0', undefined, sph(0.7, 0, 3.36, 0.12)); m.lights.push([0.7, 0, 3.36, 60]); return m;
}
/** Gärtnerei mit Glasanbau und lauter Töpfen */
export function nursery(): Model {
  const { m, f } = shell({ hw: 1.7, hd: 1.12, wall: 1.35, color: '#e4efd0', tex: planks(0.24, 0.5), roof: '#7fb069', rise: 1.05, trim: WHITE, door: 0.5, doorColor: '#d9718f' });
  window_(m, 'f', -0.75, f, 1.0, 0.38, 0.3, '#d9718f', true); window_(m, 'f', 1.28, f, 1.0, 0.17, 0.26, undefined, true); window_(m, 's', 0, 1.7, 1.0, 0.3, 0.28, '#d9718f', true);
  m.add(GREEN, leaves(1.4, 0.06), lumpy(ell(-1.55, f, 1.35, 0.22, 0.14, 0.75), 0.04, 5), lumpy(ell(-1.1, f + 0.1, 2.0, 0.55, 0.16, 0.16), 0.04, 6)); for (let i = 0; i < 9; i++) m.add(i % 2 ? '#c58be0' : '#f7a8c4', undefined, sph(-1.6 + (i > 4 ? (i - 4) * 0.2 : (i % 2) * 0.12), f + 0.18, i > 4 ? 2.02 + (i % 2) * 0.08 : 0.8 + i * 0.27, 0.07));
  for (const [x, y, c] of [[-0.95, 0.3, '#f0567f'], [-0.6, 0.38, '#f8c23c'], [-0.25, 0.3, '#fff2ea'], [1.15, 0.34, '#5d7fe0'], [1.5, 0.28, '#ee4438']] as [number, number, string][]) { m.add('#c9794a', undefined, cyl(x, f + y, 0, 0.2, 0.1, 0.13)); m.add(GREEN, undefined, sph(x, f + y, 0.27, 0.12)); m.add(c, undefined, sph(x, f + y + 0.03, 0.42, 0.075), sph(x + 0.09, f + y + 0.06, 0.34, 0.06), sph(x - 0.09, f + y + 0.05, 0.36, 0.055)); }
  return m;
}
/** Strandhütte auf kurzen Pfählen, mit Muschelkette und Hängelaterne */
export function beachHut(): Model {
  const { m, f } = shell({ hw: 1.6, hd: 1.08, wall: 1.3, color: '#8cc3cf', tex: planks(0.22, 0.7), roof: '#d9b26a', rise: 1.2, trim: WHITE, door: 0.5, doorColor: '#f0d48a' });
  window_(m, 'f', -0.7, f, 1.0, 0.36, 0.28, WHITE); window_(m, 's', 0, 1.6, 1.0, 0.3, 0.26, WHITE);
  for (let i = 0; i < 9; i++) { const u = -1.4 + i * 0.32; m.add(i % 2 ? '#fff3e6' : '#f6b9a5', undefined, sph(u, f + 0.14, 1.5 - Math.sin((i / 8) * Math.PI) * 0.13, 0.055)); }
  m.add('#c98a4a', undefined, ell(1.3, f + 0.28, 0.32, 0.17, 0.09, 0.21), ell(1.3, f + 0.28, 0.6, 0.12, 0.08, 0.14)); m.add('#4a3438', undefined, sph(1.3, f + 0.37, 0.42, 0.055)); m.add(DARK, undefined, cap([1.3, f + 0.3, 0.7], [1.3, f + 0.24, 1.08], 0.035));
  m.add('#cdb48a', undefined, lumpy(ell(-1.3, f + 0.3, 0.04, 0.3, 0.2, 0.09), 0.02, 4)); m.lights.push([-0.7, f, 1.0, 40]); return m;
}

/** Die alte Sternwarte: 0 Ruine, 1 freigeräumt, 2 Mauern, 3 Kuppel, 4 mit Fernrohr */
export function observatory(done: number): Model {
  const m = new Model(), wall = '#d9cbb2', R = 1.12; m.add(STONE, stones(0.26), cyl(0, 0, 0, 0.18, R + 0.22, R + 0.28));
  const h = [0.9, 1.0, 2.1, 2.1, 2.1][done], hole = cyl(0, 0, 0.3, 4, R - 0.2);
  const broken: Shape[] = done < 2 ? [ell(0.9, 0.7, 1.1, 0.7, 0.55, 0.6), ell(-0.7, 0.9, 1.25, 0.5, 0.5, 0.5), ell(-1.0, -0.6, 1.2, 0.5, 0.6, 0.35)] : [];
  m.add(wall, bricks(0.3, 0.17), done > 2 ? cyl(0, 0, 0.15, h, R, R + 0.04) : cut(cyl(0, 0, 0.15, h, R, R + 0.04), hole, ...broken));
  const door = (y: number) => { m.add(DARK, undefined, box(0.2, y - 0.06, 0.72, 0.34, 0.08, 0.55)); m.add('#4f6fa8', planks(0.15), box(0.2, y, 0.7, 0.27, 0.06, 0.48)); m.add(GOLD, undefined, sph(0.38, y + 0.08, 0.68, 0.04), ell(0.2, y + 0.07, 0.95, 0.07, 0.02, 0.07)); };
  if (done === 0) {
    m.add(GREEN, leaves(1.4, 0.06), lumpy(ell(-0.65, 0.95, 0.55, 0.5, 0.25, 0.45), 0.05, 5), lumpy(ell(1.05, -0.2, 0.6, 0.25, 0.5, 0.45), 0.05, 6), lumpy(ell(0.2, -0.3, 0.75, 0.55, 0.5, 0.3), 0.05, 7));
    m.add(DARK, grain, cap([-0.9, 1.4, 0.1], [0.5, 0.7, 1.2], 0.09), cap([0.9, 1.35, 0.1], [0.2, 0.2, 1.35], 0.08)); m.add(STONE, stones(0.24), lumpy(ell(0.75, 1.35, 0.12, 0.3, 0.22, 0.16), 0.03, 3), lumpy(ell(-0.2, 1.45, 0.1, 0.22, 0.2, 0.13), 0.03, 4), lumpy(ell(1.35, 0.6, 0.12, 0.2, 0.28, 0.15), 0.03, 8));
    m.add(GOLD, undefined, cut(cyl(0.15, 1.42, 0.12, 0.2, 0.17), cyl(0.15, 1.42, 0, 1, 0.08)));
  } else if (done === 1) {
    m.add('#c9a06a', planks(0.2), cyl(0, 0, 0.2, 0.26, R - 0.15)); m.add(DARK, grain, cap([-0.6, 1.42, 0.08], [0.5, 1.5, 0.08], 0.07), cap([-0.55, 1.28, 0.08], [0.55, 1.36, 0.08], 0.07), cap([-0.5, 1.36, 0.2], [0.5, 1.43, 0.2], 0.07));
  } else {
    door(R + 0.1); for (const a of [-0.35, 2.55]) { const x = Math.cos(a) * (R + 0.02), y = Math.sin(a) * (R + 0.02); m.add(WHITE, undefined, ell(x, y, 1.35, 0.24, 0.24, 0.32)); m.add(GLASS, glass, ell(x * 1.06, y * 1.06, 1.35, 0.19, 0.19, 0.26)); } if (done === 2) { m.add('#6b6070', undefined, cyl(0, 0, h - 0.3, h - 0.2, R - 0.18)); m.add('#d9a86a', grain, cap([-1.0, 0.2, h + 0.1], [1.0, 0.2, h + 0.1], 0.06), cap([-0.9, -0.45, h + 0.1], [0.9, -0.45, h + 0.1], 0.06), cap([0.3, -1.0, h + 0.16], [0.3, 1.0, h + 0.16], 0.06)); }
    m.add(WHITE, undefined, done === 2 ? cut(cyl(0, 0, h - 0.04, h + 0.1, R + 0.12, R + 0.12), cyl(0, 0, 0, 5, R - 0.16)) : cyl(0, 0, h - 0.04, h + 0.1, R + 0.12, R + 0.12));
    m.lights.push([1.1, -0.4, 1.35, 44]);
    if (done > 2) {
      const dome = ell(0, 0, h + 0.08, R + 0.02, R + 0.02, 1.05), slit = rot(box(0.62, 0, h + 0.85, 0.75, 0.2, 0.9), 'z', Math.PI / 4);
      m.add('#5f79c4', (x, y, z) => (Math.abs(Math.sin(Math.atan2(y, x) * 5)) < 0.1 || Math.abs((z - h) % 0.36) < 0.03 ? -2 : 0), cut(cut(dome, cyl(0, 0, -1, h + 0.05, 3)), slit)); m.add('#2b3358', undefined, ell(0, 0, h + 0.06, R - 0.1, R - 0.1, 0.88)); m.add(GOLD, undefined, sph(-0.1, -0.1, h + 1.18, 0.1));
      for (let i = 0; i < 6; i++) { const a = 1.9 + i * 0.55, z = h + 0.35 + (i % 2) * 0.28, r = Math.sqrt(Math.max(0, 1 - ((z - h - 0.08) / 1.05) ** 2)) * (R + 0.03); m.add(GOLD, undefined, sph(Math.cos(a) * r, Math.sin(a) * r, z, 0.05)); }
      if (done > 3) { m.add('#e2b64a', undefined, cap([0.25, 0.25, h + 0.55], [0.95, 0.95, h + 1.15], 0.17, 0.21)); m.add('#8a5f3a', undefined, cap([0.6, 0.6, h + 0.85], [0.68, 0.68, h + 0.92], 0.22)); m.add('#bfe9ff', glass, sph(1.0, 1.0, h + 1.2, 0.16)); m.lights.push([1, 1, h + 1.2, 80]); bushes(m, [-0.7, R + 0.3, 0.2, '#c58be0'], [0.95, R + 0.15, 0.2, '#f7c548']); }
    }
  }
  return m;
}
/** Baustelle: Fundament, Gerüst und Material */
export function site(w: number, h: number): Model {
  const m = new Model(), x = w / 2 - 0.2, y = h / 2 - 0.2; m.add('#b08a5c', speckle(0.8, 0.09), box(0, 0, 0.03, x + 0.1, y + 0.1, 0.04)); m.add(STONE, stones(0.22), cut(box(0, 0, 0.14, x, y, 0.14), box(0, 0, 0.3, x - 0.16, y - 0.16, 0.3)));
  for (const a of [-x, x]) for (const b of [-y, y]) m.add('#c08a56', grain, cap([a, b, 0], [a, b, 1.35], 0.06)); for (const z of [0.75, 1.3]) m.add('#d9a86a', grain, cap([-x, y, z], [x, y, z], 0.045), cap([x, -y, z], [x, y, z], 0.045), cap([-x, -y, z], [x, -y, z], 0.045), cap([-x, -y, z], [-x, y, z], 0.045));
  m.add('#d9a86a', planks(0.18), box(-x * 0.3, y - 0.02, 0.8, x * 0.6, 0.16, 0.03)); m.add('#c08a56', grain, cap([-x, y, 0.1], [0, y, 1.28], 0.04)); for (let i = 0; i < 4; i++) m.add('#b07a48', grain, cap([-x * 0.4, y + 0.1 - i * 0.13, 0.4 - (i % 2) * 0.02], [x * 0.5, y + 0.1 - i * 0.13, 0.4 - (i % 2) * 0.02], 0.06));
  m.add('#c9654f', bricks(0.2, 0.1), box(x * 0.55, -y * 0.2, 0.42, 0.25, 0.2, 0.16)); m.add('#e0b13c', undefined, box(x * 0.62, y + 0.08, 0.95, 0.24, 0.03, 0.15)); m.add(DARK, undefined, cap([x * 0.62 - 0.1, y + 0.13, 0.9], [x * 0.62 + 0.08, y + 0.13, 1.02], 0.025)); return m;
}
/** Lagertruhe aus eigenem Holz */
export function storeChest(): Model {
  const m = new Model(); m.add('#b8834f', planks(0.15), box(0, 0, 0.21, 0.4, 0.28, 0.2, 0.03)); m.add('#c9935c', planks(0.15), ell(0, 0, 0.4, 0.41, 0.29, 0.2)); m.add(IRON, undefined, ...[-0.28, 0.28].map((x) => box(x, 0, 0.22, 0.045, 0.295, 0.21, 0.01)), ...[-0.28, 0.28].map((x) => ell(x, 0, 0.4, 0.045, 0.305, 0.215))); m.add(GOLD, undefined, box(0, 0.29, 0.38, 0.075, 0.035, 0.09, 0.02)); return m;
}
/** Setzling: `big` kurz vor dem Baum */
export function seedling(kind: 'oak' | 'pine' | 'birch' | 'apple' | 'cherry' | 'plum', big: boolean): Model {
  const m = new Model(), k = big ? 1.9 : 1, bark = kind === 'birch' ? '#efe9dc' : '#9a6a42', c = { oak: '#6fae4c', pine: '#4f8f5c', birch: '#a5cf5c', apple: '#74b850', cherry: '#f7b3cb', plum: '#68a552' }[kind];
  m.add('#8a5a3c', speckle(1, 0.06), ell(0, 0, 0.02, 0.24, 0.24, 0.05)); m.add(bark, undefined, cap([0, 0, 0], [0.01, 0, 0.32 * k], 0.026 * k, 0.018 * k));
  if (kind === 'pine') for (let i = 0; i < 3; i++) m.add(c, leaves(1.5, 0.05), cyl(0, 0, (0.12 + i * 0.13) * k, (0.32 + i * 0.13) * k, (0.17 - i * 0.04) * k, 0.02));
  else if (big) m.add(c, leaves(1.5, 0.06), lumpy(ell(0, 0, 0.82, 0.24, 0.24, 0.2), 0.05, 6), lumpy(ell(0.14, -0.1, 0.62, 0.24, 0.24, 0.17), 0.05, 7), lumpy(ell(-0.12, 0.12, 0.6, 0.24, 0.24, 0.17), 0.05, 8)); else for (const [a, z] of [[0.6, 0.33], [2.7, 0.3], [4.4, 0.24], [1.6, 0.2]]) m.add(c, undefined, ell(Math.cos(a) * 0.1, Math.sin(a) * 0.1, z, 0.08, 0.08, 0.04));
  if (kind !== 'oak' && kind !== 'pine' && kind !== 'birch') { m.add('#c9a06a', undefined, cap([-0.15, -0.08, 0], [-0.15, -0.08, 0.42 * k], 0.022)); m.add('#e8504a', undefined, cap([-0.15, -0.08, 0.28 * k], [0.01, 0, 0.28 * k], 0.02)); }
  return m;
}
