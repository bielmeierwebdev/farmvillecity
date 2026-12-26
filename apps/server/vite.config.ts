import { defineConfig } from 'vite';
/** Bündelt den Server mit den gemeinsamen Regeln in eine Datei. So startet er ohne Übersetzung, auch auf kleinen Rechnern. */
export default defineConfig({ build: { ssr: 'src/index.ts', outDir: 'dist', target: 'node22', emptyOutDir: true } });
