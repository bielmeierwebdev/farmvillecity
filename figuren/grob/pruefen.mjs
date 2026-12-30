/** Prüft jedes Bild der groben Figuren: Füße auf Reihe 34, Rand unten frei, keine doppelten Laufbilder, keine halbdurchsichtigen Pixel. node figuren/grob/pruefen.mjs gruppe-1 gruppe-2 */
let n = 0; const p = [];
for (const g of process.argv.slice(2)) for (const [k, z] of Object.entries((await import(`./${g}.mjs`)).GRUPPE)) for (const a of ['vorn', 'hinten', 'links', 'rechts']) {
  const da = new Set(); for (const [f, bl] of [[-1, false], [-1, true], [0], [1], [2], [3]]) { const b = z(a, f, !!bl); n++; let unten = -1; for (let i = 0; i < b.px.length; i += 4) { const d = b.px[i + 3]; if (d) unten = Math.floor(i / 4 / 24); if (d && d < 255) p.push([k, a, f, 'halbdurchsichtig']); } if (unten !== 34) p.push([k, a, f, `Fuß auf ${unten}`]); const h = b.px.toString('base64'); if (da.has(h) && !(a === 'hinten' && bl)) p.push([k, a, f, 'doppelt']); da.add(h); }
}
console.log(`${n} Bilder geprüft, ${p.length} Auffälligkeiten`); p.forEach((q) => console.log(' ', q.join(' '))); process.exitCode = p.length ? 1 : 0;
