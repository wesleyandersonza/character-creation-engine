import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { PDFDocument } from 'pdf-lib';
import { known } from '../playwright.config';
import { check, deed, quick } from './helpers';

test.describe('the first visit', () => {
  test.use({ storageState: { cookies: [], origins: [] } });
  test('shows only the tents, then asks for a name, and remembers the choice', async ({ page }) => {
    await page.goto('/');
    const gm = page.getByRole('button', { name: 'GM, Game Master' }), pc = page.getByRole('button', { name: 'PC, Player Character' });
    const name = page.getByLabel('What should I call you?'), role = (n: string) => page.getByRole('region', { name: n }), forth = page.getByRole('button', { name: 'Venture forth' });
    await expect(gm).toBeVisible(); await expect(pc).toBeVisible();
    await expect(page.getByRole('button')).toHaveCount(2); await expect(name).toHaveCount(0);
    // Without movement, both characters show one line that stays the same.
    await expect(page.locator('.say')).toHaveCount(2);
    // The title is on a scroll in the sky. Screen readers read it as the heading of the page.
    await expect(page.getByRole('heading', { level: 1, name: 'Yuletide in Azeroth' })).toHaveCount(1); await expect(page.locator('.scroll')).toBeVisible();
    await check(page, 'opening page');
    await pc.click(); await expect(page.locator('.scroll')).toBeHidden();
    await expect(pc).toHaveAttribute('aria-pressed', 'true');
    await expect(role('Player Character').getByText(/^You create one hero/)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Settings' })).toBeVisible();
    await check(page, 'opening page, PC');
    await gm.click();
    await expect(gm).toHaveAttribute('aria-pressed', 'true'); await expect(pc).toHaveAttribute('aria-pressed', 'false');
    await expect(role('Game Master').getByText(/^You tell the story/)).toBeVisible();
    await expect(role('Player Character')).toHaveCount(0);
    await check(page, 'opening page, GM');
    await forth.click();
    await expect(page.getByRole('alert')).toHaveText('Enter your name first.'); await expect(name).toBeFocused();
    await name.fill('Thandi');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { level: 1, name: 'Hello, Thandi' })).toBeVisible();
    await expect(page.getByRole('button', { name: /^New NPC/ })).toBeVisible();
    await check(page, 'menu for a GM');
    // The camp is packed while a person works in the app. "Camp" leads back to it, and the other tent changes the role.
    await expect(page.locator('.camp')).toHaveCount(0);
    const camp = page.getByRole('banner').getByRole('button', { name: 'Camp' });
    await camp.click(); await expect(pc).toBeVisible(); await expect(gm).toBeVisible();
    await check(page, 'opening page, later visit');
    await pc.click();
    await expect(role('Player Character')).toBeVisible(); await expect(name).toHaveValue('Thandi');
    await forth.click();
    await expect(page.getByText('Player Character', { exact: true })).toBeVisible(); await expect(page.getByRole('button', { name: /^New character/ })).toBeVisible();
    await expect(page.getByRole('button', { name: /^New NPC/ })).toHaveCount(0);
    await page.reload();
    await expect(page.getByText('Player Character', { exact: true })).toBeVisible();
    expect(await page.locator('.app').evaluate((e) => getComputedStyle(e).backgroundColor)).toBe('rgb(247, 247, 247)');
  });
  test('the name and the role can be changed in Settings', async ({ page }) => {
    await page.addInitScript(() => { if (!localStorage.getItem('csm5e:profile')) localStorage.setItem('csm5e:profile', JSON.stringify({ name: 'Thandi', role: 'pc' })); });
    await page.goto('/#/settings');
    const name = page.getByLabel('What should I call you?');
    await name.fill(''); await expect(page.getByRole('alert')).toContainText('Enter a name');
    await name.fill('Thandi M'); await expect(page.getByRole('alert')).toHaveCount(0);
    await page.getByRole('button', { name: 'Game Master' }).click();
    await check(page, 'settings');
    await page.getByRole('button', { name: 'Done' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Hello, Thandi M' })).toBeVisible(); await expect(page.getByRole('button', { name: /^New NPC/ })).toBeVisible();
  });
  test('fits on a very small screen with the largest text', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('csm5e:settings', JSON.stringify({ text: 200, size: 'huge' })));
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('/');
    await check(page, 'opening page, small');
    await page.getByRole('button', { name: 'GM, Game Master' }).click();
    await check(page, 'opening page, small, GM');
    await page.getByLabel('What should I call you?').fill('Thandi'); await page.getByRole('button', { name: 'Venture forth' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Hello, Thandi' })).toBeVisible();
    await check(page, 'menu, small');
  });
});

test('a player looks up a rule, a class, a race and an item', async ({ page }) => {
  await page.goto('/');
  await check(page, 'menu');
  await page.getByRole('button', { name: /^How to play/ }).click();
  await check(page, 'how to play');
  for (const topic of ['rules', 'conditions', 'skills', 'items', 'spells', 'races', 'classes', 'classes/druid', 'races/orc']) { await page.goto(`/#/reference/${topic}`); await expect(page.locator('h1')).toHaveCount(1); await check(page, topic); }
  await page.getByRole('banner').getByRole('button', { name: 'Look up' }).click();
  await page.getByLabel('Search everything').fill('long rest');
  await page.getByRole('region', { name: 'Search results' }).getByText('Long rest', { exact: true }).first().click();
  await expect(page.getByText(/at least 8 hours/).first()).toBeVisible();
  await check(page, 'search');
  await page.getByLabel('Search everything').fill('zzzz');
  await expect(page.getByText(/[Nn]othing/).first()).toBeVisible();
});

test('exports a character as a PDF with boxes that can be changed', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await quick(page, 'Paladin', 'Holy', 6, 'Tess Tester');
  await deed(page, 'Export PDF');
  await expect(page.getByText('The PDF is ready.')).toBeVisible({ timeout: 20_000 });
  await check(page, 'PDF window');
  expect(await page.getByRole('link', { name: 'Open the PDF to print it' }).getAttribute('href')).toMatch(/^blob:/);
  const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save the PDF' }).click()]);
  expect(file.suggestedFilename()).toBe('Tess-Tester-character-sheet.pdf');
  const form = (await PDFDocument.load(readFileSync(await file.path()))).getForm();
  expect(form.getTextField('Character name').getText()).toBe('Tess Tester'); expect(form.getTextField('Player').getText()).toBe('Sam'); expect(form.getTextField('Class and level').getText()).toBe('Holy Paladin 6');
  expect(errors).toEqual([]);
});

test.describe('for a GM', () => {
  test.use({ storageState: known('gm') });
  test('exports an NPC as a PDF', async ({ page }) => {
    await page.goto('/#/new-npc');
    await page.getByRole('button', { name: 'Townspeople and guards' }).click();
    await page.getByRole('button', { name: 'Use Guard', exact: true }).click();
    await deed(page, 'Export PDF');
    const save = page.getByRole('button', { name: 'Save the PDF' });
    await expect(save).toBeEnabled({ timeout: 20_000 });
    const [file] = await Promise.all([page.waitForEvent('download'), save.click()]);
    expect((await PDFDocument.load(readFileSync(await file.path()))).getForm().getTextField('Name').getText()).toBe('Guard');
  });
});

test.describe('with movement on', () => {
  test.use({ contextOptions: { reducedMotion: 'no-preference' } });
  test('pages fade softly and still react at once', async ({ page }) => {
    const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
    await quick(page, 'Mage', 'Frost', 3, 'Moving Mia');
    for (const t of ['Features', 'Spells', 'Gear', 'Play']) await page.getByRole('navigation', { name: 'Parts of the sheet' }).getByRole('button', { name: t }).click();
    await expect(page.getByRole('heading', { name: 'Attacks' })).toBeVisible();
    const banner = page.getByRole('banner');
    await banner.getByRole('button', { name: 'Settings' }).click(); await banner.getByRole('button', { name: 'Help' }).click(); await banner.getByRole('button', { name: 'Characters' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Hello, Sam' })).toBeVisible();
    await page.goBack(); await expect(page.getByRole('heading', { level: 1, name: 'Help' })).toBeVisible();
    expect(errors).toEqual([]);
  });
  test('the owl and the orc talk to each other, and only the one at the open tent speaks after a choice', async ({ page }) => {
    await page.addInitScript(() => localStorage.removeItem('csm5e:profile'));
    await page.goto('/');
    const orc = page.locator('.say.pc p'), owl = page.locator('.say.gm p');
    await expect(orc).toHaveText('I have darkvision!'); await expect(owl).toHaveCount(0);
    // They speak one after the other. Two bubbles are on the screen together only for a short moment.
    const alone = async (a: typeof orc, b: typeof orc, text: string) => { await expect(a).toHaveText(text, { timeout: 9000 }); await expect(b).toHaveCount(0, { timeout: 1500 }); await expect(a).toHaveText(text); };
    await alone(owl, orc, 'So, you touch the chest with your bare hand?'); await alone(orc, owl, 'With a stick. A long stick.');
    const tent = page.getByRole('button', { name: 'PC, Player Character' });
    await tent.click(); await expect(orc).toBeVisible(); await expect(owl).toHaveCount(0);
    const line = await orc.textContent();
    await tent.click(); await expect(orc).toBeVisible(); await expect(orc).not.toHaveText(line!);
  });
  test('it is quiet for a long time between two conversations', async ({ page }) => {
    await page.addInitScript(() => localStorage.removeItem('csm5e:profile'));
    await page.clock.install(); await page.goto('/');
    const say = page.locator('.say'); await expect(page.locator('.scroll')).toBeVisible();
    await page.clock.runFor(3000); await expect(page.locator('.say.pc p')).toHaveText('I have darkvision!');
    // The first conversation has four lines without a pause. After it, nobody speaks for more than 20 seconds.
    await page.clock.runFor(17_000); await expect(say).toHaveCount(0);
    for (let i = 0; i < 6; i++) { await page.clock.runFor(3000); await expect(say).toHaveCount(0); }
    // At an open tent, the character says one line and is then quiet for a long time, too.
    await page.getByRole('button', { name: 'GM, Game Master' }).click(); await page.clock.runFor(1200); await expect(page.locator('.say.gm p')).toHaveCount(1);
    await page.clock.runFor(7000); await expect(say).toHaveCount(0); await page.clock.runFor(16_000); await expect(say).toHaveCount(0);
    await page.clock.runFor(30_000); // The next line comes in this time.
  });
  for (const [tent, who] of [['GM, Game Master', /^New NPC/], ['PC, Player Character', /^New character/]] as const) test(`the camp is packed before the page of the ${tent.slice(0, 2)} opens`, async ({ page }) => {
    const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript(() => localStorage.removeItem('csm5e:profile'));
    await page.goto('/'); await page.getByRole('button', { name: tent }).click(); await page.getByLabel('What should I call you?').fill('Thandi');
    const forth = page.getByRole('button', { name: 'Venture forth' });
    await forth.click(); await expect(page.locator('.pack .bit')).toHaveCount(10); await expect(page.locator('.say')).toHaveCount(0); await expect(forth).toBeHidden();
    await expect(page.getByRole('heading', { level: 1, name: 'Hello, Thandi' })).toBeVisible({ timeout: 9000 }); await expect(page.getByRole('button', { name: who })).toBeVisible();
    await expect(page.locator('.pack')).toHaveCount(0); expect(errors).toEqual([]);
  });
  test('a key ends the packing at once', async ({ page }) => {
    await page.addInitScript(() => localStorage.removeItem('csm5e:profile'));
    await page.goto('/'); await page.getByRole('button', { name: 'PC, Player Character' }).click(); await page.getByLabel('What should I call you?').fill('Thandi');
    // The clock stands still, so only the key can open the next page.
    await page.clock.install(); await page.getByRole('button', { name: 'Venture forth' }).click(); await expect(page.locator('.pack')).toHaveCount(1);
    await page.keyboard.press('Space'); await expect(page.getByRole('heading', { level: 1, name: 'Hello, Thandi' })).toBeVisible();
  });
  test('the character comes back and builds the camp again', async ({ page }) => {
    await page.goto('/'); await page.getByRole('banner').getByRole('button', { name: 'Camp' }).click();
    await expect(page.locator('.way-home')).toHaveCount(1); await expect(page.locator('.scroll')).toHaveCount(0); await expect(page.locator('.say')).toHaveCount(0);
    await expect(page.locator('.way-home')).toHaveCount(0, { timeout: 9000 }); await expect(page.locator('.scroll')).toBeVisible();
    await expect(page.locator('.say.pc p')).toHaveText('Home again. The soup is warm.');
    await expect(page.getByRole('button', { name: 'GM, Game Master' })).toBeVisible();
  });
  test('a person who waits sees the high noon scene, and any key ends it', async ({ page }) => {
    await page.addInitScript(() => localStorage.removeItem('csm5e:profile'));
    await page.clock.install(); await page.goto('/');
    const scene = page.locator('.stage.noon');
    // The scene waits until nobody speaks, so it can come some seconds later.
    const comes = async () => { for (let i = 0; i < 45 && !(await scene.count()); i++) await page.clock.runFor(1000); await expect(scene).toHaveCount(1); };
    await expect(page.locator('.scroll')).toBeVisible(); await page.clock.runFor(39_000); await expect(scene).toHaveCount(0);
    await comes(); await expect(page.locator('.hat')).toHaveCount(2);
    await page.clock.runFor(2400); await expect(page.locator('.say.gm p')).toHaveText('It is high noon...');
    await page.keyboard.press('Shift'); await expect(scene).toHaveCount(0); await expect(page.locator('.hat')).toHaveCount(0);
    // It ends by itself, too, and it does not start after somebody chooses a tent.
    await page.clock.runFor(39_000); await expect(scene).toHaveCount(0); await comes(); await page.clock.runFor(14_000); await expect(scene).toHaveCount(0);
    await page.getByRole('button', { name: 'GM, Game Master' }).click(); await page.clock.runFor(200_000); await expect(scene).toHaveCount(0);
  });
  test('the clouds pass over the camp', async ({ page }) => {
    await page.goto('/#/welcome');
    const place = () => page.locator('.cloud').evaluateAll((list) => list.map((c) => c.getBoundingClientRect().left)), first = await place();
    await page.waitForTimeout(700);
    const then = await place();
    expect(first.length).toBeGreaterThan(4); expect(then.filter((x, i) => x > first[i] + 1).length).toBeGreaterThanOrEqual(first.length - 1);
  });
});
