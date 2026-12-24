import { expect, test } from '@playwright/test';
import { quick } from './helpers';

test('paper gets light colours and leaves out the buttons for the screen', async ({ page }) => {
  await quick(page, 'Warlock', 'Destruction', 5);
  await page.getByRole('button', { name: 'Settings' }).click(); await page.getByRole('button', { name: 'Soft dark' }).click(); await page.getByRole('button', { name: 'Done' }).click();
  const app = page.locator('.app'), tone = () => app.evaluate((e) => getComputedStyle(e).colorScheme);
  await page.getByRole('button', { name: 'One long page' }).click();
  expect(await tone()).toBe('dark');
  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  expect(await tone()).toBe('light');
  await page.emulateMedia({ media: 'print' });
  await expect(page.getByRole('heading', { name: 'Attacks' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Rest', exact: true })).toBeHidden();
  await page.emulateMedia({ media: 'screen' });
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  await expect.poll(tone).toBe('dark');
});
