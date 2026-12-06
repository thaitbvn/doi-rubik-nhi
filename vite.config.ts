import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { configDefaults, defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages serves the app under /<repo>/; the deploy workflow sets BASE_PATH.
  base: process.env.BASE_PATH ?? '/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon-180x180.png', 'icon.svg'],
      manifest: {
        name: 'Đội Rubik Nhí',
        short_name: 'Rubik Nhí',
        description: 'Học giải khối Rubik 3x3 từng bước cùng Tròn.',
        lang: 'vi',
        display: 'standalone',
        orientation: 'any',
        background_color: '#237A3B',
        theme_color: '#13294B',
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,woff,woff2,png,svg,ico}'],
      },
    }),
  ],
  test: {
    exclude: [...configDefaults.exclude, '**/*.stress.test.ts', '.worktrees/**'],
    setupFiles: ['src/test/setup.ts'],
  },
})
