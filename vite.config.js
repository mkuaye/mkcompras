import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  root: 'src',
  publicDir: '../public',
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    rollupOptions: {
      // Duas entradas: o app React (index.html) e o molde das páginas de simuladores,
      // que scripts/gerar-simuladores.mjs transforma em uma página estática por simulador.
      input: {
        main: fileURLToPath(new URL('./src/index.html', import.meta.url)),
        simuladores: fileURLToPath(new URL('./src/simuladores.html', import.meta.url)),
        // Molde das calculadoras escolares (scripts/gerar-calculadoras.mjs).
        calculadoras: fileURLToPath(new URL('./src/calculadoras.html', import.meta.url)),
      },
    },
  },
  plugins: [react()],
  server: {
    proxy: {
      '/api/convert':   { target: 'http://localhost:3000', changeOrigin: true },
      '/api/preview':   { target: 'http://localhost:3000', changeOrigin: true },
      '/api/products':  { target: 'http://localhost:3000', changeOrigin: true },
      '/api/analytics': { target: 'http://localhost:3000', changeOrigin: true },
      '/api/estudos-banco': { target: 'http://localhost:3000', changeOrigin: true },
    },
  },
})
