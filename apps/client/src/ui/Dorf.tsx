import { useEffect, useRef } from 'react';
import plan from './titelplan.json';
import { lage, WESEN, type Blick } from './titelweg';

const REIHE: Record<Blick, number> = { vorn: 0, hinten: 1, links: 2, rechts: 3 }, SITZ: Record<Blick, readonly [number, number]> = { vorn: [0, 17], hinten: [0, 17], rechts: [-2, 11], links: [2, 11] };
const DINGE = plan.dinge as [string, number, number, number][], BILDER = plan.bilder as unknown as Record<string, [number, number, number, number]>, TEICH = plan.teich as [number, number, number, number];
const SCHLOTE = [[93, 36], [153, 73], [650, 73]] as const;
const laden = (url: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });

/** Das lebendige Dorf hinter Anmeldung und Hofgründung. Wer im System weniger Bewegung eingestellt hat, sieht ein stehendes Bild. */
export function Dorf() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let an = true, id = 0; const el = ref.current!, g = el.getContext('2d')!, ruhig = window.matchMedia('(prefers-reduced-motion: reduce)'); let zeichne = (_: number) => {};
    let ox = 0; const passe = () => { const k = Math.max(2, Math.ceil(innerWidth / plan.w), Math.ceil(innerHeight / plan.h)); el.width = Math.ceil(innerWidth / k); el.height = Math.ceil(innerHeight / k); el.style.width = `${el.width * k}px`; el.style.height = `${el.height * k}px`; ox = Math.floor((plan.w - el.width) / 2); zeichne(performance.now()); };
    const namen = [...new Set(WESEN.filter((w) => w.art === 'mensch').map((w) => w.id))];
    void Promise.all([laden('/assets/titel/boden.png'), laden('/assets/titel/teich.png'), laden('/assets/titel/dinge.png'), laden('/assets/titel/reiter.png'), ...namen.map((n) => laden(`/assets/figuren/${n}.png`))]).then(([boden, teich, dinge, reiter, ...figuren]) => {
      if (!an) return; const figur = new Map(namen.map((n, i) => [n, figuren[i]!])), stueck = (k: string, x: number, y: number) => { const [a, b, w, h] = BILDER[k]!; g.drawImage(dinge!, a, b, w, h, x, y, w, h); };
      const mensch = (n: string, x: number, y: number, b: Blick, spalte: number) => g.drawImage(figur.get(n)!, spalte * 24, REIHE[b] * 36, 24, 36, x - 12, y - 34, 24, 36);
      zeichne = (jetzt) => {
        const zeit = ruhig.matches ? 0 : jetzt; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(boden!, ox, 0, el.width, el.height, 0, 0, el.width, el.height); g.translate(-ox, 0);
        const [tx, ty, tw, th] = TEICH; g.drawImage(teich!, (Math.floor(zeit / 260) % 4) * tw, 0, tw, th, tx, ty, tw, th);
        const teile: [number, () => void][] = DINGE.map(([k, x, y, tiefe]) => [tiefe, () => stueck(k, x, y)]);
        WESEN.forEach((w, i) => {
          const l = lage(w, zeit), x = Math.round(l.x), y = Math.round(l.y); if (x < ox - 60 || x > ox + el.width + 60) return;
          const takt = Math.floor(zeit / (w.tempo > 40 ? 120 : 170) + i) % 4, breit = w.art === 'mensch' ? 8 : w.id === 'kuh' || w.art === 'reiter' ? 15 : 7;
          if (w.id !== 'ente') { g.fillStyle = 'rgba(20,48,40,.34)'; g.fillRect(x - breit, y - 2, breit * 2, 3); g.fillRect(x - breit + 2, y - 3, breit * 2 - 4, 5); }
          if (w.art === 'mensch') { const blinzelt = (zeit + i * 977) % 3600 < 130; teile.push([y, () => mensch(w.id, x, y, l.blick, l.geht ? takt : blinzelt ? 5 : 4)]); return; }
          const r = l.blick === 'vorn' ? 0 : l.blick === 'hinten' ? 1 : 2, k = `t-${w.id}-${r}-${l.geht && w.id !== 'ente' ? takt : 0}`, [, , bw, bh] = BILDER[k]!, wippt = w.id === 'ente' ? Math.round(Math.sin(zeit / 500 + i)) : 0;
          const tier = () => { if (l.blick === 'links') { g.save(); g.translate(x, 0); g.scale(-1, 1); stueck(k, -(bw >> 1), y - bh + 2 + wippt); g.restore(); } else stueck(k, x - (bw >> 1), y - bh + 2 + wippt); };
          teile.push([y, () => { if (w.art !== 'reiter') { tier(); return; } const [dx, hoch] = SITZ[l.blick], auf = () => g.drawImage(reiter!, 0, REIHE[l.blick] * 36, 24, 36, x + dx - 12, y - hoch - (l.geht ? takt % 2 : 0) - 34, 24, 36); if (r === 2) { tier(); auf(); } else { auf(); tier(); } }]);
        });
        teile.sort((a, b) => a[0] - b[0]).forEach((q) => q[1]());
        // Rauch aus den Schornsteinen und treibende Blütenblätter
        for (const [sx, sy] of SCHLOTE) for (let i = 0; i < 4; i++) { const f = (zeit / 4200 + i / 4) % 1, r = 2 + Math.round(f * 4); g.fillStyle = `rgba(255,250,240,${(0.6 * (1 - f)).toFixed(2)})`; const x = Math.round(sx + Math.sin(f * 5 + i) * 3 + f * 12), y = Math.round(sy - f * 34); g.fillRect(x - r, y - r + 1, r * 2, r * 2 - 2); g.fillRect(x - r + 1, y - r, r * 2 - 2, r * 2); }
        for (let i = 0; i < 26; i++) { const f = (zeit / (15000 + (i % 5) * 2300) + i * 0.137) % 1, x = Math.round((i * 151 + f * 210 + Math.sin(f * 20 + i) * 7) % plan.w), y = Math.round(f * (plan.h + 20) - 10); g.fillStyle = i % 3 ? '#ffc4dc' : '#fff4fa'; g.fillRect(x, y, 2, 1 + (Math.floor(zeit / 300 + i) % 2)); }
      };
      el.classList.add('da'); let zuletzt = 0; const los = (jetzt: number) => { if (!an) return; if (jetzt - zuletzt >= 32 && !ruhig.matches) { zuletzt = jetzt; zeichne(jetzt); } id = requestAnimationFrame(los); }; zeichne(performance.now()); id = requestAnimationFrame(los);
    }).catch(() => { /* Ohne Bilder bleibt die grüne Wiese, die Anmeldung geht trotzdem */ });
    passe(); window.addEventListener('resize', passe); return () => { an = false; cancelAnimationFrame(id); window.removeEventListener('resize', passe); };
  }, []);
  return <canvas ref={ref} className="dorf" aria-hidden="true" />;
}
