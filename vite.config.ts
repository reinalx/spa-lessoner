import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      // The user decides when to update (UpdatePrompt), so nothing reloads in the middle of a class.
      registerType: 'prompt',
      pwaAssets: { config: true, overrideManifestIcons: true },
      manifest: {
        name: 'Lessoner',
        short_name: 'Lessoner',
        description: 'Aprende inglés a partir de tus errores.',
        lang: 'es',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        theme_color: '#16181d',
        background_color: '#f4f5f7',
      },
      workbox: {
        // Only the app shell is cached: data always comes from the API.
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        // Font subsets for other alphabets are only downloaded if such text ever appears.
        globIgnores: ['**/*-{cyrillic,cyrillic-ext,greek,greek-ext,vietnamese}-*.woff2'],
        navigateFallbackDenylist: [/^\/api\//],
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    // Same origin as in production: the SPA calls /api and Vite forwards it to the backend.
    proxy: { '/api': process.env.API_PROXY_TARGET ?? 'http://localhost:8080' },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/shared/test/setup.ts'],
    restoreMocks: true,
  },
})
