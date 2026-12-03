import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'

const reactRouterBuild = (file: string) =>
  fileURLToPath(new URL(`./node_modules/react-router/dist/development/${file}`, import.meta.url))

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
    allowedHosts: ['.ts.net'],
    // Same origin as in production: the SPA calls /api and Vite forwards it to the backend.
    proxy: { '/api': process.env.API_PROXY_TARGET ?? 'http://localhost:8080' },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/shared/test/setup.ts', './src/features/entries/testing/setup.ts'],
    restoreMocks: true,
    // Node would load react-router and react-router/dom from different builds (CommonJS and ESM): two routers.
    alias: [
      { find: /^react-router$/, replacement: reactRouterBuild('index.mjs') },
      { find: /^react-router\/dom$/, replacement: reactRouterBuild('dom-export.mjs') },
    ],
    server: { deps: { inline: [/react-router/] } },
  },
})
