import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { viteSingleFile } from 'vite-plugin-singlefile';

/**
 * One project, three editions, and a main page where people choose one of them. All of them share the rules, the saved characters, the files and the PDF. Each one has its own look in src/editions.
 * "--mode pixel" chooses an edition, and "--mode pixel-single" makes one HTML file of it. Without a mode, it is the main page.
 */
const EDITIONS = {
  home: { name: 'Character Creation Engine', short: 'Characters', text: 'Make characters for 5th edition games. Choose a plain, a pixel or a medieval version.', color: '#111111', opens: 'One moment.', out: '', start: 'main.ts' },
  pixel: { name: 'Character Tavern', short: 'Tavern', text: 'Make characters for 5th edition games, and keep them together in a tavern with one floor for each campaign.', color: '#f6efe0', opens: 'The tavern is opening.', out: '/pixel', start: 'main.tsx' },
  simple: { name: 'Character Sheet', short: 'Sheet', text: 'Make a character for a 5th edition game in a few minutes, and send the sheet to your Game Master.', color: '#ffffff', opens: 'One moment.', out: '/simple', start: 'main.tsx' },
  manuscript: { name: 'Character Manuscript', short: 'Manuscript', text: 'Make characters for 5th edition games in a medieval manuscript.', color: '#f6efe0', opens: 'The book is opening.', out: '/manuscript', start: 'main.tsx' },
};

export default defineConfig(({ mode }) => {
  const id = (Object.keys(EDITIONS) as (keyof typeof EDITIONS)[]).find((e) => mode.startsWith(e)) ?? 'home', e = EDITIONS[id], single = mode.endsWith('single');
  return {
    // Relative addresses, so that the app works in any folder and on GitHub Pages.
    base: './',
    resolve: { alias: { '#cuts': new URL(`./src/editions/${id === 'home' ? 'pixel' : id}/cuts.ts`, import.meta.url).pathname, '#stage': new URL(`./src/editions/${id === 'manuscript' ? id : 'pixel'}/stage.ts`, import.meta.url).pathname, '#pages': new URL(`./src/editions/${id === 'manuscript' ? id : 'pixel'}/pages.ts`, import.meta.url).pathname } },
    plugins: [
      { name: 'edition', transformIndexHtml: { order: 'pre', handler: (html) => html.replaceAll('%NAME%', e.name).replaceAll('%TEXT%', e.text).replaceAll('%COLOR%', e.color).replaceAll('%OPENS%', e.opens).replaceAll('%START%', `${id}/${e.start}`) } },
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
    // The main page is at the first address, and the editions are in folders below it. So the main page must be built first, because it empties the folder.
    build: { outDir: `${single ? 'dist-single' : 'dist'}${e.out}`, emptyOutDir: true, assetsInlineLimit: single ? 100_000_000 : 0, chunkSizeWarningLimit: 1500 },
    test: { include: ['tests/**/*.test.ts'] },
  };
});
