import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

/** The simple edition. It has its own folder below the pixel edition. */
const HOME = '/simple/', button = (page: Page, name: string | RegExp) => page.getByRole('button', typeof name === 'string' ? { name, exact: true } : { name }), press = (page: Page, name: string | RegExp) => button(page, name).first().click();
const title = (page: Page, name: string | RegExp) => expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
async function check(page: Page, where: string) {
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze(); expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`), where).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${where} is too wide`).toBeLessThanOrEqual(0);
  expect(await page.evaluate(() => [...document.querySelectorAll('button, a.btn')].filter((b) => { const q = b.getBoundingClientRect(); return q.width > 0 && (q.width < 43.5 || q.height < 43.5); }).map((b) => b.textContent)), `${where} has small buttons`).toEqual([]);
}
async function make(page: Page) { await page.goto(HOME); await press(page, 'New character'); await press(page, 'High elf'); await press(page, 'Wizard'); await page.getByLabel('Name of the character').fill('Radagast'); }

test('the main page shows three versions, and old addresses still work', async ({ page, isMobile }) => {
  await page.goto('/'); await title(page, 'Choose your version'); await expect(page.getByRole('link')).toHaveCount(2); await expect(page.getByText('Coming soon')).toBeVisible(); await page.waitForTimeout(300); await check(page, 'main page');
  // Bars below each other on a phone, and side by side on a computer. All of them are on the screen.
  const b = await page.locator('.frame').evaluateAll((l) => l.map((e) => { const q = e.getBoundingClientRect(); return [q.left, q.top, q.bottom]; })), size = page.viewportSize()!; expect(b).toHaveLength(3); if (isMobile && size.width < 800) { expect(b[1][0]).toBe(b[0][0]); expect(b[1][1]).toBeGreaterThan(b[0][1]); } else { expect(b[1][1]).toBe(b[0][1]); expect(b[1][0]).toBeGreaterThan(b[0][0]); } expect(b[2][2]).toBeLessThanOrEqual(size.height + 1);
  await page.getByRole('link', { name: /^Plain/ }).click(); await title(page, /^Make a character/); await page.goto(`${HOME}#/settings`); await page.getByRole('link', { name: 'Choose another version' }).click(); await page.getByRole('link', { name: /^Pixel/ }).click(); await title(page, 'The tavern');
  await page.goto('/#/floor/ground'); await expect(page).toHaveURL(/\/pixel\/#\/floor\/ground$/); await title(page, 'Ground floor');
});
test('a player makes a sheet with a race, a class and a name, and sends it to the Game Master', async ({ page, context }) => {
  await make(page); await expect(page.getByRole('complementary')).toContainText('The app has made all other choices.'); await press(page, 'Add a campaign'); await page.getByLabel('Name of the campaign').fill('Lost Mine'); await page.getByLabel('Name of your Game Master').fill('Sam'); await press(page, 'Add');
  await press(page, 'Make the character sheet'); await title(page, 'Radagast the Wizard'); await expect(page.getByText(/High elf, level 1.*Main character in Lost Mine/)).toBeVisible(); await expect(page.getByText('Some choices are still open:')).toHaveCount(0);
  for (const part of ['Numbers', 'Features', 'Spells', 'Equipment', 'Story']) await expect(page.getByRole('heading', { level: 2, name: part, exact: true })).toBeAttached();
  await page.addInitScript(() => { Object.defineProperty(navigator, 'canShare', { value: undefined }); }); await page.reload(); await press(page, 'Share with GM'); const [file] = await Promise.all([page.waitForEvent('download'), press(page, 'Save the PDF')]); expect(file.suggestedFilename()).toMatch(/\.pdf$/); const path = await file.path(); expect(readFileSync(path).subarray(0, 4).toString()).toBe('%PDF');
  await context.route('https://wa.me/**', (r) => r.fulfill({ body: 'WhatsApp' })); const tab = context.waitForEvent('page'); await press(page, 'Open WhatsApp'); expect(decodeURIComponent((await tab).url())).toContain('Hello Sam! This is my character for Lost Mine: Radagast the Wizard'); await press(page, 'Close');
  // The same PDF opens again. The pixel edition shows the same characters.
  await press(page, 'More'); await press(page, 'Remove'); await press(page, 'Remove Radagast'); await title(page, /^Make a character/); await page.locator('input[type=file]').setInputFiles({ name: 'sheet.pdf', mimeType: 'application/pdf', buffer: readFileSync(path) }); await expect(page.getByRole('link', { name: /Radagast the Wizard/ })).toBeVisible();
  await page.goto('/pixel/#/sheet/' + (await page.evaluate(() => Object.keys(localStorage).find((k) => k.startsWith('cce:5e:hero:'))!.slice(12)))); await title(page, 'Radagast the Wizard'); await expect(button(page, 'Back to the tavern')).toBeVisible();
});
test('nine questions find a character', async ({ page }) => {
  await page.goto(HOME); await press(page, 'Help me choose'); await title(page, /\?$/); await press(page, /^Far away/); await expect(page.getByText('Question 2 of 9')).toBeVisible(); await press(page, 'Back'); await title(page, /\?$/); await expect(button(page, /^Far away/)).toHaveAttribute('aria-pressed', 'true'); await press(page, /^Far away/);
  await page.goto(HOME); await expect(page.getByText('question 2 is next')).toBeVisible(); await press(page, 'Continue');
  for (let i = 2; i <= 9; i++) { await expect(page.getByText(`Question ${i} of 9`)).toBeVisible(); await page.locator('.answer-line').nth(i % 3).click(); } await title(page, /^You are a /); await press(page, 'Make this character'); await title(page, 'New character'); await expect(page.getByRole('complementary')).toContainText('The app has made all other choices.');
  await press(page, 'Suggest a name'); await press(page, 'Make the character sheet'); await title(page, / the /);
});
test('every choice can change, before and after the sheet exists', async ({ page }) => {
  await make(page); await page.getByRole('link', { name: 'Equipment' }).click(); await title(page, 'Equipment'); await press(page, 'Done'); await expect(page.getByLabel('Name of the character')).toHaveValue('Radagast'); await press(page, 'Hill dwarf'); await press(page, 'Fighter'); await expect(page.getByRole('complementary')).toContainText('Radagast'); await expect(page.getByRole('link', { name: 'Spells' })).toHaveCount(0);
  await press(page, 'Make the character sheet'); await title(page, 'Radagast the Fighter'); await press(page, 'Level up'); await press(page, 'Go up to level 2'); await press(page, 'Done: go to the sheet'); await expect(page.getByText(/level 2/).first()).toBeVisible(); await press(page, 'Change: Story'); await title(page, 'Change Radagast'); await press(page, /^Sailor/); await press(page, 'Done: go to the sheet'); await expect(page.getByText(/level 2, sailor/)).toBeVisible();
});
test('every page is easy to use, also with large text', async ({ page }) => {
  await page.goto(HOME); await check(page, 'first page'); await press(page, 'Help me choose'); await check(page, 'question'); await make(page); await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await page.waitForTimeout(100); await check(page, 'new character'); await page.getByRole('link', { name: 'Skills and class' }).click(); await check(page, 'class'); await press(page, 'Done'); await press(page, 'Make the character sheet'); await title(page, 'Radagast the Wizard'); await check(page, 'sheet'); await press(page, 'More'); await check(page, 'more'); await press(page, 'Close'); await page.getByRole('link', { name: 'Character Sheet', exact: true }).click(); await check(page, 'list'); await page.getByRole('link', { name: 'Settings', exact: true }).click(); await check(page, 'settings');
  await page.evaluate(() => localStorage.setItem('cce:5e:settings', JSON.stringify({ text: 200, size: 'huge' }))); for (const to of ['', 'new', 'questions/1', 'settings']) { await page.goto(`${HOME}#/${to}`); await page.reload(); await check(page, `large text: ${to || 'list'}`); }
});
