import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig(({ mode }) => ({
  // Relative addresses, so that the app works in any folder and on GitHub Pages.
  base: './',
  plugins: [
    react(),
    ...(mode === 'single' ? [viteSingleFile()] : [VitePWA({
      // The app has its own service worker, which always asks for the newest version first.
      strategies: 'injectManifest', srcDir: 'src', filename: 'sw.js', injectRegister: false,
      injectManifest: { globPatterns: ['**/*.{js,css,html,woff2,woff,svg,png,webp,json}'], maximumFileSizeToCacheInBytes: 4_000_000 },
      manifest: {
        name: 'Character Creation Engine', short_name: 'Characters', description: 'Make and keep characters for 5th edition games.', lang: 'en-GB',
        start_url: './', scope: './', display: 'standalone', background_color: '#f6efe0', theme_color: '#f6efe0',
        icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }],
      },
    })]),
  ],
  build: { outDir: mode === 'single' ? 'dist-single' : 'dist', assetsInlineLimit: mode === 'single' ? 100_000_000 : 0, chunkSizeWarningLimit: 1500 },
  test: { include: ['tests/**/*.test.ts'] },
}));
