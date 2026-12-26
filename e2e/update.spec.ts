import { expect, test, type Page } from '@playwright/test';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';

/**
 * A browser must always show the newest version of the app. These tests use a small server of their own that passes on the built app.
 * It can publish a "second version": the same app, in which every program file and the service worker have a new name or fingerprint.
 */
test.use({ serviceWorkers: 'allow', storageState: { cookies: [], origins: [] } });
test.skip(({ isMobile }) => isMobile, 'The size of the screen makes no difference here.');

let srv: Server | undefined, home = '', version = 1, online = true, wait = 0;
test.beforeEach(async ({ baseURL }) => {
  version = 1; online = true; wait = 0;
  const list = [...(await (await fetch(`${baseURL}/pixel/sw.js`)).text()).matchAll(/assets\/[\w.-]+\.js/g)].map((m) => m[0].slice(7));
  srv = createServer(async (q, r) => {
    if (!online) { q.socket.destroy(); return; }
    const path = new URL(q.url!, 'http://x').pathname.replace(/^\/app/, ''), page = path === '/pixel/' || path === '/pixel/index.html', now = version;
    if (page && wait) await new Promise((done) => setTimeout(done, wait));
    const answer = await fetch(baseURL + path.replace('_2.js', '.js')), type = answer.headers.get('content-type') ?? '';
    // GitHub Pages also lets a browser keep every file for ten minutes.
    r.writeHead(answer.status, { 'content-type': type, 'cache-control': 'max-age=600' });
    if (!/html|javascript/.test(type)) { r.end(Buffer.from(await answer.arrayBuffer())); return; }
    let text = await answer.text();
    if (now === 2) { for (const name of list) text = text.replaceAll(name, name.replace('.js', '_2.js')); text = text.replace(/"revision":"\w+","url":"index.html"/, '"revision":"second","url":"index.html"'); }
    r.end(text);
  });
  const s = srv; await new Promise<void>((done) => { s.listen(0, () => done()); });
  home = `http://localhost:${(s.address() as AddressInfo).port}/app/pixel/`;
});
test.afterEach(() => { srv?.closeAllConnections(); srv?.close(); });

const makeHero = async (page: Page) => {
  await page.getByRole('button', { name: /^Barkeep/ }).click(); for (const name of ['Take a guess...', 'Start', 'With both', 'Take a guess']) await page.getByRole('button', { name, exact: true }).click();
  await page.getByLabel('Name of the character').fill('Radagast'); await page.getByRole('button', { name: 'Make this character' }).click();
};
const running = (page: Page) => page.evaluate(() => (document.querySelector('head script[src]')!.getAttribute('src')!.includes('_2.js') ? 2 : 1));
const menu = (page: Page) => expect(page.getByRole('heading', { name: 'The tavern', exact: true })).toBeAttached({ timeout: 15_000 });
/** Waits until the browser has a complete copy of version n, and no other copy. */
const copied = (page: Page, n = 1) => expect.poll(() => page.evaluate(async (at) => { const copy = (await caches.keys()).length === 1 && (await caches.match(at)); return copy ? ((await copy.text()).includes('_2.js') ? 2 : 1) : 0; }, home), { timeout: 20_000 }).toBe(n);

test('the app works without a connection after the first visit', async ({ page }) => {
  await page.goto(home); await menu(page); await copied(page);
  online = false; await page.reload(); await menu(page);
  await page.getByRole('button', { name: /^Open the door/ }).click(); await expect(page.getByRole('heading', { name: 'Ground floor' })).toBeVisible();
  await makeHero(page); await expect(page.getByRole('heading', { level: 1, name: /^Radagast the / })).toBeVisible();
});
test('the next visit shows the newest version from the first moment, and keeps the characters', async ({ page, context }) => {
  await page.goto(`${home}#/floor/ground`); await makeHero(page); await expect(page.getByRole('heading', { level: 1, name: /^Radagast the / })).toBeVisible();
  await copied(page); expect(await running(page)).toBe(1); await page.close();
  version = 2; const next = await context.newPage(); let opened = 0; next.on('domcontentloaded', () => { opened++; });
  await next.goto(home); expect(await running(next)).toBe(2); await menu(next); await next.getByRole('button', { name: /^Open the door/ }).click(); await expect(next.getByRole('button', { name: /Radagast the / })).toBeVisible(); await next.goBack();
  // The copy of the old version goes away, and the new one also works without a connection.
  await copied(next, 2); expect(opened).toBe(1); online = false; await next.reload(); await menu(next); expect(await running(next)).toBe(2);
});
test('an open page changes to the newest version when the person comes back to it, or goes to another page', async ({ page }) => {
  // This person has seen the tour. Its arrow would draw every frame of the simulated minutes.
  await page.addInitScript(() => localStorage.setItem('cce:5e:tour', 'done')); await page.clock.install(); await page.goto(home); await menu(page); await page.clock.runFor(2000); await copied(page);
  version = 2;
  // While somebody reads, nothing happens. The next change of page brings the new version, and the right page opens.
  await page.clock.runFor(16 * 60_000); await page.waitForTimeout(500); expect(await running(page)).toBe(1);
  await page.getByRole('button', { name: /^Open the door/ }).click(); await expect.poll(() => running(page).catch(() => 0), { timeout: 15_000 }).toBe(2); await expect(page.getByRole('heading', { level: 1, name: 'Ground floor' })).toBeVisible();
  // Back to the first version, to see what happens when the person returns to the open page.
  version = 1; await page.clock.runFor(2 * 60_000); await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await expect.poll(() => running(page).catch(() => 0), { timeout: 15_000 }).toBe(1);
});
test('a slow connection opens the copy after a few seconds', async ({ page }) => {
  await page.goto(home); await menu(page); await copied(page);
  wait = 30_000; const start = Date.now(); await page.reload(); await menu(page); expect(Date.now() - start).toBeLessThan(15_000);
});
test('a page never loads again and again, even if the server changes its answer every time', async ({ page }) => {
  let opened = 0; page.on('domcontentloaded', () => { opened++; });
  const flip = setInterval(() => { version = version === 1 ? 2 : 1; }, 70);
  try { await page.goto(home); await page.waitForTimeout(6000); expect(opened).toBeLessThanOrEqual(2); await menu(page); } finally { clearInterval(flip); }
});
const simple = () => home.replace('/pixel/', '/simple/');
test('the simple edition has a copy of its own, and a new version of the pixel edition leaves it alone', async ({ page }) => {
  await page.goto(simple()); await expect(page.getByRole('heading', { level: 1, name: /^Make a character/ })).toBeVisible(); const names = () => page.evaluate(async () => (await caches.keys()).length), has = (u: string) => page.evaluate(async (at) => !!(await caches.match(at)), u);
  await expect.poll(() => has(simple()), { timeout: 20_000 }).toBe(true); await page.goto(home); await menu(page); await expect.poll(() => has(home), { timeout: 20_000 }).toBe(true); expect(await names()).toBe(2);
  version = 2; await page.goto(`${home}?2`); await page.goto(home); await menu(page); await expect.poll(() => page.evaluate(async (at) => ((await (await caches.match(at))?.text()) ?? '').includes('_2.js'), home), { timeout: 20_000 }).toBe(true); expect(await has(simple())).toBe(true);
  online = false; await page.goto(simple()); await expect(page.getByRole('heading', { level: 1, name: /^Make a character/ })).toBeVisible();
});
