/** Legt alle Grafiken, die der Client braucht, in dessen öffentlichen Ordner. Originale in figuren/, landschaft/ und docs/ bleiben unberührt. */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url)), out = path.join(root, 'apps/client/public/assets'), welt = path.join(out, 'welt');
const people = path.join(root, 'figuren/assets'), files = fs.readdirSync(people).filter((f) => /-(portraet|mimik|laufen|stehen)\.png$/.test(f));
if (files.length !== 80) throw new Error(`Erwartet sind 80 Figurendateien in ${people}, gefunden: ${files.length}`);
fs.mkdirSync(path.join(out, 'bewohner'), { recursive: true }); fs.mkdirSync(welt, { recursive: true }); fs.mkdirSync(path.join(root, 'apps/client/src/game'), { recursive: true });
for (const f of files) fs.copyFileSync(path.join(people, f), path.join(out, 'bewohner', f));
fs.copyFileSync(path.join(root, 'docs/bilder/titelbild.png'), path.join(out, 'titelbild.png'));
console.log(`${files.length} Figurendateien und das Titelbild kopiert.`);

const tsx = path.join(root, 'node_modules/tsx/dist/cli.mjs');
const lauf = (datei, args, env = {}) => new Promise((ok, fehler) => { const p = spawn(process.execPath, [tsx, path.join(root, 'tools/assets', datei), ...args], { stdio: 'inherit', env: { ...process.env, ...env } }); p.on('exit', (c) => (c ? fehler(new Error(`${datei} endete mit ${c}`)) : ok())); });
await Promise.all([lauf('fest.mjs', [welt, root]), ...['fruehling', 'sommer', 'herbst', 'winter'].map((j) => lauf('jahreszeit.mjs', [welt], { JAHR: j }))]);
