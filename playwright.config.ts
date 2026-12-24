import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: 'e2e', fullyParallel: true, reporter: 'list', timeout: 60_000,
  // Reduced motion, so that colours are measured after a change and not in the middle of a fade.
  use: { baseURL: 'http://localhost:4173', trace: 'off', serviceWorkers: 'block', contextOptions: { reducedMotion: 'reduce' } },
  webServer: { command: 'npm run build && npm run preview -- --port 4173 --strictPort', url: 'http://localhost:4173', reuseExistingServer: !process.env.CI, timeout: 120_000 },
  projects: [
    { name: 'phone', use: { ...devices['Pixel 7'] } },
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 900 } } },
  ],
});
