import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { GAME_TITLE } from '../../packages/content/src/title.ts';

export default defineConfig({
  plugins: [react(), { name: 'titel', transformIndexHtml: (html) => html.replace('%TITLE%', GAME_TITLE) }],
  server: { port: 5180, strictPort: true, proxy: { '/api': { target: process.env.FC_API ?? 'http://127.0.0.1:3180' } } },
  // Schriften bleiben eigene Dateien, weil die Sicherheitsregeln des Servers eingebettete Daten nicht erlauben.
  build: { assetsInlineLimit: 0 },
});
