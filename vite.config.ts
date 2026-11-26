import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      injectManifest: {
        globPatterns: ['**/*.{js,css,html,svg,wasm,zip,json,whl,mjs,webmanifest}'],
        maximumFileSizeToCacheInBytes: 40 * 1024 * 1024,
      },
      includeAssets: ['icon.svg'],
      manifest: {
        name: 'AlgoTN — Entraînement 3ème Informatique',
        short_name: 'AlgoTN',
        description: "Plateforme d'entraînement algorithmique pour la 3ème année Sciences de l'Informatique",
        theme_color: '#0f1115',
        background_color: '#0f1115',
        display: 'standalone',
        start_url: './',
        scope: './',
        lang: 'fr',
        icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }],
      },
    }),
  ],
  worker: { format: 'es' },
  build: { chunkSizeWarningLimit: 1500 },
})
