import { defineConfig, devices } from '@playwright/test';
/** Most tests start as a player who has been here before, so they skip the opening page. */
export const known = (role: 'gm' | 'pc') => ({ cookies: [], origins: [{ origin: 'http://localhost:4173', localStorage: [{ name: 'csm5e:profile', value: JSON.stringify({ name: 'Sam', role }) }] }] });
export default defineConfig({
  testDir: 'e2e', fullyParallel: true, reporter: 'list', timeout: 60_000,
  // Reduced motion, so that colours are measured after a change and not in the middle of a fade.
  use: { baseURL: 'http://localhost:4173', trace: 'off', serviceWorkers: 'block', storageState: known('pc'), contextOptions: { reducedMotion: 'reduce' } },
  webServer: { command: 'npm run build && npm run preview -- --port 4173 --strictPort', url: 'http://localhost:4173', reuseExistingServer: !process.env.CI, timeout: 120_000 },
  projects: [
    { name: 'phone', use: { ...devices['Pixel 7'] } },
    { name: 'tablet', use: { ...devices['Pixel 7'], viewport: { width: 820, height: 1180 }, deviceScaleFactor: 2 } },
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 900 } } },
  ],
});
