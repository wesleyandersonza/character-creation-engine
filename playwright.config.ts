import { defineConfig, devices } from '@playwright/test';
// The folder e2e/parked has the tests of the first app. Its pages are not connected any more. See docs/PLAN-5E.md.
export default defineConfig({
  testDir: 'e2e', testIgnore: '**/parked/**', fullyParallel: true, reporter: 'list', timeout: 60_000,
  // Reduced motion, so that colours are measured after a change and not in the middle of a fade.
  use: { baseURL: 'http://localhost:4173', trace: 'off', serviceWorkers: 'block', contextOptions: { reducedMotion: 'reduce' } },
  webServer: { command: 'npm run build && npm run preview -- --port 4173 --strictPort', url: 'http://localhost:4173', reuseExistingServer: !process.env.CI, timeout: 120_000 },
  projects: [
    { name: 'phone', use: { ...devices['Pixel 7'] } },
    { name: 'tablet', use: { ...devices['Pixel 7'], viewport: { width: 820, height: 1180 }, deviceScaleFactor: 2 } },
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 900 } } },
    // The medieval edition has the pages of the pixel edition, with other pictures.
    { name: 'medieval-phone', testMatch: 'tavern.spec.ts', use: { ...devices['Pixel 7'] } },
    { name: 'medieval-desktop', testMatch: 'tavern.spec.ts', use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 900 } } },
  ],
});
