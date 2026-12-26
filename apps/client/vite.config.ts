import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true, proxy: { '/socket.io': { target: process.env.FL_API ?? 'http://localhost:3001', ws: true } } },
  build: { chunkSizeWarningLimit: 2000 },
});
