import { defineConfig } from 'vite';

export default defineConfig({
  // PGlite memuat file .wasm sendiri, jadi tidak boleh digabung oleh Vite saat pengembangan.
  optimizeDeps: { exclude: ['@electric-sql/pglite'] },
  worker: { format: 'es' },
  build: { target: 'es2022', chunkSizeWarningLimit: 900 },
  server: { port: 5173, strictPort: true },
});
