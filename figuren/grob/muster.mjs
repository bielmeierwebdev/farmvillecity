/** Vergleichsbild: bisherige Figur und Muster in derselben Szene. node figuren/grob/muster.mjs */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { png } from '../pinsel.mjs';
import { haus, hausschatten } from '../../landschaft/haus.mjs';
import { Blatt } from '../../landschaft/leinwand.mjs';
import { baum, BAEUME, ding } from '../../landschaft/pflanzen.mjs';
import { karte } from '../../landschaft/szene.mjs';
import { levke } from './levke.mjs';
const { PNG } = createRequire(import.meta.url)('pngjs'), lies = (f) => { const q = PNG.sync.read(fs.readFileSync(new URL(f, import.meta.url))), b = new Blatt(q.width, q.height); q.data.copy(b.px); return b; };
const mal = (b, k) => { const o = new Blatt(b.w * k, b.h * k); for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) b.px.copy(o.px, (y * o.w + x) * 4, (Math.floor(y / k) * b.w + Math.floor(x / k)) * 4, (Math.floor(y / k) * b.w + Math.floor(x / k)) * 4 + 4); return o; };
const schatten = (b, x, y) => { for (let j = -2; j <= 2; j++) for (let i = -7; i <= 7; i++) if ((i / 7.4) ** 2 + (j / 2.5) ** 2 <= 1) b.set(x + i, y + j, '#2c1c14', 90); };
const W = 13, H = 12, szene = karte(W, H, [['erde', (x, y) => y >= 8 && y <= 10 || (x >= 3 && x <= 5 && y >= 7)]]), h = haus(); szene.blit(hausschatten(), 2, 4).blit(h, 2, 4);
const eiche = Object.keys(BAEUME)[0], q = baum(eiche, 0); szene.blit(q.schatten, 150, 100 - q.bild.h + 6).blit(q.bild, 150, 100 - q.bild.h + 6);
const F = [[92, 152], [128, 160], [164, 154]]; for (const [x, y] of F) schatten(szene, x, y - 1);
const alt = mal(szene, 4), neu = mal(szene, 4), A = lies('../assets/levke-stehen.png'); F.forEach(([x, y], i) => { alt.blit(mal(A.teil(0, [0, 1, 2][i] * 72, 48, 72), 2), x * 4 - 48, y * 4 - 138); neu.blit(mal(levke(['vorn', 'hinten', 'links'][i]), 4), x * 4 - 48, y * 4 - 140); });
const raus = new Blatt(alt.w * 2 + 16, alt.h); raus.blit(alt, 0, 0).blit(neu, alt.w + 16, 0); fs.writeFileSync(new URL('../../docs/bilder/muster-figurstil.png', import.meta.url), png(raus));
const nah = new Blatt(3 * 24 * 12, 36 * 12); nah.rect(0, 0, nah.w, nah.h, '#66be2a'); ['vorn', 'hinten', 'links'].forEach((a, i) => nah.blit(mal(levke(a), 12), i * 288, 0)); fs.writeFileSync(process.argv[2] ?? 'nah.png', png(nah));
