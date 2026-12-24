import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { known } from '../playwright.config';
import { check, quick } from './helpers';

test.describe('for a GM', () => {
test.use({ storageState: known('gm') });
test('a GM makes, changes, copies and keeps NPCs', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /^New NPC/ }).click();
  await check(page, 'new NPC');
  await page.getByRole('button', { name: 'Use Guard', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Guard' })).toBeVisible();
  await check(page, 'NPC sheet');
  await page.getByRole('button', { name: /Hit points\. Choose/ }).click();
  await page.getByRole('dialog').getByRole('button', { name: '5', exact: true }).click();
  await page.getByRole('button', { name: 'Damage 5' }).click();
  await expect(page.getByRole('button', { name: /^6 of 11/ })).toBeVisible();
  await page.getByRole('button', { name: 'Make another one' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Guard 2' })).toBeVisible();
  await expect(page.getByRole('button', { name: /^11 of 11/ })).toBeVisible();
  await page.getByRole('button', { name: 'Edit', exact: true }).click();
  await page.getByLabel('Name', { exact: true }).first().fill('Captain Orla');
  await page.getByRole('button', { name: 'Armour Class: 1 more' }).click();
  await page.getByRole('button', { name: 'Hit points: 10 more' }).click();
  await page.getByRole('button', { name: 'Add an attack' }).click();
  await page.getByRole('button', { name: 'New attack', exact: true }).click();
  await page.getByRole('button', { name: 'Attack bonus: 1 more' }).click();
  await check(page, 'NPC editor');
  await page.getByRole('button', { name: 'Open the sheet' }).first().click();
  await expect(page.getByRole('button', { name: '17 Armour Class' })).toBeVisible();
  await expect(page.getByRole('button', { name: /^21 of 21/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'New attack: to hit +4' })).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'Characters' }).click();
  await expect(page.getByRole('button', { name: /^Captain Orla/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Guard/ })).toBeVisible();
  await check(page, 'first page with NPCs');
});
});

test('share by link and by file, and remove with undo', async ({ page, browser }) => {
  await quick(page, 'Shaman', 'Restoration', 4, 'Tekka');
  await page.getByRole('button', { name: 'Share' }).click();
  const link = await page.getByLabel('Link').inputValue();
  await check(page, 'share');
  const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save a file' }).click()]);
  const path = await file.path();
  expect(file.suggestedFilename()).toMatch(/^Tekka-/);
  expect(JSON.parse(readFileSync(path, 'utf8')).entries[0].name).toBe('Tekka');

  const other = await (await browser.newContext()).newPage();
  await other.goto(link);
  await expect(other.getByText('Restoration Shaman 4')).toBeVisible();
  await other.getByRole('button', { name: 'Save a copy' }).click();
  await expect(other.getByRole('heading', { level: 1, name: 'Tekka' })).toBeVisible();
  await other.goto(link.replace(/#.*/, '#/import/abc'));
  await expect(other.getByText('The app cannot read this link')).toBeVisible();

  await page.getByRole('button', { name: 'Characters' }).click();
  await page.getByRole('button', { name: 'More choices for Tekka' }).click();
  await page.getByRole('button', { name: 'Remove from this device' }).click();
  await page.getByRole('button', { name: 'Remove Tekka' }).click();
  await expect(page.getByText('You have no characters yet.')).toBeVisible();
  await page.locator('.message').getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByRole('button', { name: /^Tekka/ })).toBeVisible();
  await page.getByLabel('Choose character files').setInputFiles(path);
  await expect(page.getByRole('button', { name: /^Tekka \(imported\)/ })).toBeVisible();
});

test('settings: largest text and buttons on a small screen, dark and strong contrast', async ({ page }) => {
  await quick(page, 'Rogue', 'Assassin', 3);
  await page.setViewportSize({ width: 320, height: 640 });
  await page.getByRole('button', { name: 'Settings' }).click();
  await check(page, 'settings');
  for (let i = 0; i < 10; i++) await page.getByRole('button', { name: 'Size of the text: 10 more' }).click();
  for (const b of ['Largest', 'Light', 'Stronger contrast', 'Plain and clear', 'Show buttons that move the page up and down']) await page.getByRole('button', { name: b }).click();
  await page.getByRole('button', { name: 'Left', exact: true }).click();
  await check(page, 'settings, largest');
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Tess Tester' })).toBeVisible();
  await check(page, 'sheet, largest');
  await page.getByRole('banner').getByRole('button', { name: 'Help' }).click();
  await check(page, 'help, largest');
});
