import { defineConfig } from 'vite';
/** Bündelt den Server mit den gemeinsamen Paketen in eine Datei, damit er ohne Übersetzung startet. */
export default defineConfig({ build: { ssr: 'src/index.ts', outDir: 'dist', target: 'node22', emptyOutDir: true } });
