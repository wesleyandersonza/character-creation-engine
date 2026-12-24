import { expect, test, type Page } from '@playwright/test';

/** Makes a character of level 1. The next dice then show the numbers in "dice". */
async function hero(page: Page, cls: string, dice: number[] = []) {
  await page.addInitScript(() => {
    const real = crypto.getRandomValues.bind(crypto), w = window as unknown as { next: number[] }; w.next = [];
    crypto.getRandomValues = ((a: Uint32Array) => { if (a instanceof Uint32Array && a.length === 1 && w.next.length) { a[0] = w.next.shift()! - 1; return a; } return real(a); }) as typeof crypto.getRandomValues;
  });
  await page.goto('#/new');
  await page.getByRole('group', { name: 'Class', exact: true }).getByRole('button', { name: new RegExp(`^${cls}`) }).click();
  await page.getByRole('button', { name: 'Make a complete character' }).click();
  await expect(page.getByRole('button', { name: /: to hit/ }).first()).toBeVisible();
  await page.evaluate((d) => { (window as unknown as { next: number[] }).next = d; }, dice);
}
const result = (page: Page) => page.getByRole('region', { name: 'Dice result' });

test.describe('with movement', () => {
  test.use({ contextOptions: { reducedMotion: 'no-preference' } });
  test('the dice roll for three seconds and settle for one second before the result appears', async ({ page }) => {
    await hero(page, 'Warrior', [13]);
    const box = result(page), from = Date.now();
    await page.getByRole('button', { name: /: to hit/ }).first().click();
    await expect(box).toContainText('Rolling 1d20.');
    await expect(box).not.toContainText('d20 (13)'); await expect(box.getByRole('button', { name: /^Damage/ }).first()).toBeDisabled();
    await expect(box).toContainText('d20 (13)', { timeout: 6000 });
    const time = Date.now() - from; expect(time).toBeGreaterThan(3900); expect(time).toBeLessThan(5500);
    await expect(box.getByRole('button', { name: /^Damage/ }).first()).toBeEnabled();
  });
  test('a tap on the tray shows the result at once, and advantage adds a second die', async ({ page }) => {
    await hero(page, 'Warrior', [7, 15]);
    const box = result(page), tray = box.getByRole('button', { name: 'Show the result now' });
    await page.getByRole('button', { name: /: to hit/ }).first().click(); await tray.click();
    await expect(box).toContainText('d20 (7)', { timeout: 1000 });
    await box.getByRole('button', { name: 'Advantage', exact: true }).click(); await expect(box).toContainText('Rolling 2d20.');
    await tray.click(); await expect(box).toContainText('higher of 7 and 15', { timeout: 1000 });
  });
  test('a critical hit shakes the page, and an ordinary hit does not', async ({ page }) => {
    await hero(page, 'Warrior', [20, 5, 5, 5, 5, 12]);
    await page.evaluate(() => { const w = window as unknown as { shakes: number }; w.shakes = 0; new MutationObserver(() => { if (document.documentElement.classList.contains('quake')) w.shakes++; }).observe(document.documentElement, { attributeFilter: ['class'] }); });
    const shakes = () => page.evaluate(() => (window as unknown as { shakes: number }).shakes), box = result(page), hit = page.getByRole('button', { name: /: to hit/ }).first();
    await hit.click(); await expect(box).toContainText('This is a critical hit', { timeout: 6000 }); const one = await shakes(); expect(one).toBeGreaterThan(0);
    await box.getByRole('button', { name: /^Critical damage/ }).first().click(); await expect(box).toContainText('Rolling 2d'); await expect(box).not.toContainText('Rolling', { timeout: 6000 }); const two = await shakes(); expect(two).toBeGreaterThan(one);
    await page.evaluate(() => { (window as unknown as { next: number[] }).next = [12]; });
    await box.getByRole('button', { name: 'Close' }).click(); await hit.click(); await expect(box).toContainText('d20 (12)', { timeout: 6000 }); expect(await shakes()).toBe(two);
  });
  test('a death save changes the sheet only when the die lies still', async ({ page }) => {
    await hero(page, 'Priest', [15]);
    await page.getByRole('button', { name: /Hit points/ }).first().click();
    const pad = page.getByRole('dialog'); for (const n of ['9', '9']) await pad.getByRole('button', { name: n, exact: true }).click(); await pad.getByRole('button', { name: 'Damage 99' }).click();
    const save = page.getByRole('button', { name: 'Roll death save' });
    if (!(await save.isVisible())) await page.keyboard.press('Escape');
    await save.click(); await expect(page.getByLabel('0 of 3 successes')).toBeVisible(); await expect(save).toBeDisabled();
    await expect(page.getByLabel('1 of 3 successes')).toBeVisible({ timeout: 6000 });
  });
});
test.describe('without movement', () => {
  test('the dice lie on the tray at once', async ({ page }) => {
    await hero(page, 'Mage', [13]);
    await page.getByRole('button', { name: /: to hit/ }).first().click();
    await expect(result(page)).toContainText('d20 (13)', { timeout: 1000 }); await expect(result(page).locator('.tray canvas')).toBeVisible();
    // The canvas is not empty.
    expect(await page.locator('.tray canvas').evaluate((c: HTMLCanvasElement) => c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data.some((v) => v > 0))).toBe(true);
  });
  test('the dice can be turned off in the settings', async ({ page }) => {
    await hero(page, 'Mage', [13]); const sheet = page.url();
    await page.goto('#/settings'); await page.getByRole('button', { name: 'Show the dice when they roll' }).or(page.getByLabel('Show the dice when they roll')).first().click(); await page.goto(sheet);
    await page.getByRole('button', { name: /: to hit/ }).first().click();
    await expect(result(page)).toBeVisible(); await expect(page.locator('.tray')).toHaveCount(0);
  });
});
