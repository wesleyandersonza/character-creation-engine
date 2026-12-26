import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { viteSingleFile } from 'vite-plugin-singlefile';

/**
 * One project, three editions. All of them share the rules, the saved characters, the files and the PDF. Each one has its own look in src/editions.
 * "--mode simple" chooses an edition, and "--mode simple-single" makes one HTML file of it. Without a mode, it is the pixel edition.
 */
const EDITIONS = {
  pixel: { name: 'Character Creation Engine', short: 'Characters', text: 'Make characters for 5th edition games, and keep them together in a tavern with one floor for each campaign.', color: '#f6efe0', opens: 'The tavern is opening.', out: '' },
  simple: { name: 'Character Sheet', short: 'Sheet', text: 'Make a character for a 5th edition game in a few minutes, and send the sheet to your Game Master.', color: '#ffffff', opens: 'One moment.', out: '/simple' },
  manuscript: { name: 'Character Manuscript', short: 'Manuscript', text: 'Make characters for 5th edition games in a medieval manuscript.', color: '#f6efe0', opens: 'The book is opening.', out: '/manuscript' },
};

export default defineConfig(({ mode }) => {
  const id = (Object.keys(EDITIONS) as (keyof typeof EDITIONS)[]).find((e) => mode.startsWith(e)) ?? 'pixel', e = EDITIONS[id], single = mode.endsWith('single');
  return {
    // Relative addresses, so that the app works in any folder and on GitHub Pages.
    base: './',
    resolve: { alias: { '#cuts': new URL(`./src/editions/${id}/cuts.ts`, import.meta.url).pathname } },
    plugins: [
      { name: 'edition', transformIndexHtml: { order: 'pre', handler: (html) => html.replaceAll('%NAME%', e.name).replaceAll('%TEXT%', e.text).replaceAll('%COLOR%', e.color).replaceAll('%OPENS%', e.opens).replaceAll('%EDITION%', id) } },
      react(),
      ...(single ? [viteSingleFile()] : [VitePWA({
        // The app has its own service worker, which always asks for the newest version first.
        strategies: 'injectManifest', srcDir: 'src', filename: 'sw.js', injectRegister: false,
        injectManifest: { globPatterns: ['**/*.{js,css,html,woff2,woff,svg,png,webp,json}'], maximumFileSizeToCacheInBytes: 4_000_000 },
        manifest: {
          name: e.name, short_name: e.short, description: e.text, lang: 'en-GB',
          start_url: './', scope: './', display: 'standalone', background_color: e.color, theme_color: e.color,
          icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }],
        },
      })]),
    ],
    // The pixel edition is at the first address, and the others are in folders below it. So the pixel edition must be built first, because it empties the folder.
    build: { outDir: `${single ? 'dist-single' : 'dist'}${e.out}`, emptyOutDir: true, assetsInlineLimit: single ? 100_000_000 : 0, chunkSizeWarningLimit: 1500 },
    test: { include: ['tests/**/*.test.ts'] },
  };
});
