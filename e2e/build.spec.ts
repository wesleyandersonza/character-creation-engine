import { expect, test } from '@playwright/test';
import { check, quick, tab } from './helpers';

test('guided character: every step works and passes the checks', async ({ page }) => {
  await page.goto('/');
  await check(page, 'first page');
  await page.getByRole('button', { name: /^New character/ }).click();
  await check(page, 'new character');
  await page.getByRole('group', { name: 'Class', exact: true }).getByRole('button', { name: /^Priest/ }).click();
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Level: 1 more', exact: true }).click();
  await page.getByRole('button', { name: /^Shadow/ }).click();
  await page.getByRole('button', { name: 'Guide me through every choice' }).click();
  const next = async (n: string) => { await page.getByRole('button', { name: `Next: ${n}` }).click(); await expect(page.getByRole('heading', { level: 2, name: n, exact: true })).toBeVisible(); };
  await expect(page.getByRole('heading', { level: 2, name: 'Race', exact: true }).first()).toBeVisible();
  await page.getByRole('button', { name: /^Draenei/ }).click();
  await page.getByRole('button', { name: /^Lightforged/ }).click();
  await check(page, 'race');
  await next('Abilities'); await check(page, 'abilities');
  await page.getByRole('button', { name: 'Spend points' }).click();
  await expect(page.getByText('27 of 27 points')).toBeVisible();
  await next('Skills'); await page.getByRole('button', { name: 'Choose for me' }).click(); await check(page, 'skills');
  await next('Options'); await page.getByRole('button', { name: 'Choose for me' }).click(); await check(page, 'options');
  await next('Spells'); await page.getByRole('button', { name: 'Choose for me' }).click(); await check(page, 'spells');
  await next('Gear'); await page.getByRole('button', { name: 'Take the starting kit' }).click(); await check(page, 'gear');
  await next('Story'); await page.getByLabel('Character name').fill('Vael'); await page.getByRole('button', { name: 'Give me an idea: Flaw' }).click(); await check(page, 'story');
  await next('Check'); await check(page, 'check');
  await expect(page.getByText('Your character is complete')).toBeVisible();
  await page.getByRole('button', { name: 'Open the sheet' }).first().click();
  await expect(page.getByRole('heading', { level: 1, name: 'Vael' })).toBeVisible();
  await expect(page.locator('[data-style="priest/shadow"]')).toBeVisible();
});

test('the look of the sheet follows the class and subclass', async ({ page }) => {
  await quick(page, 'Warrior', 'Arms', 3);
  const frame = page.locator('.banner svg.frame'), border = () => frame.innerHTML();
  await expect(frame.locator('path').first()).toBeAttached();
  const first = await border();
  await page.getByRole('button', { name: 'Edit', exact: true }).click();
  await page.getByRole('button', { name: /^Fury/ }).click();
  await page.getByRole('button', { name: 'Open the sheet' }).first().click();
  const second = await border();
  expect(second).not.toBe(first);
  await page.getByRole('button', { name: 'Edit', exact: true }).click();
  await page.getByRole('group', { name: 'Class', exact: true }).getByRole('button', { name: /^Hunter/ }).click();
  await expect(page.locator('[data-style="hunter"]').first()).toBeVisible();
});

test('add equipment and see it in the attacks', async ({ page }) => {
  await quick(page, 'Paladin', 'Holy', 3);
  await tab(page, 'Gear');
  await page.getByRole('button', { name: 'Add an item' }).click();
  await page.getByLabel('Find by name').fill('greatsword');
  await page.getByRole('button', { name: 'Add Greatsword', exact: true }).click();
  await check(page, 'add an item');
  await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click();
  await page.locator('.fold-btn', { hasText: 'Greatsword' }).click();
  await page.getByRole('button', { name: 'Magic bonus: 1 more' }).click();
  await tab(page, 'Play');
  await expect(page.getByRole('button', { name: /^Greatsword \+1: to hit/ })).toBeVisible();
});

for (const [cls, sub, lv] of [['Druid', 'Balance', 3], ['Hunter', 'Survival', 3], ['Mage', 'Arcane', 3], ['Monk', 'Brewmaster', 3], ['Paladin', 'Protection', 3], ['Priest', 'Discipline', 3], ['Rogue', 'Subtlety', 3], ['Shaman', 'Elemental', 3], ['Warlock', 'Affliction', 3], ['Warrior', 'Protection', 3], ['Death Knight', 'Unholy', 3], ['Demon Hunter', 'Havoc', 3]] as const)
  test(`every tab of the ${cls} sheet passes the checks`, async ({ page }) => {
    await quick(page, cls, sub, lv);
    const tabs = page.getByRole('navigation', { name: 'Parts of the sheet' }).getByRole('button');
    for (const name of await tabs.allTextContents()) { await tab(page, name); await check(page, `${cls} ${name}`); }
    await tab(page, 'Play'); await page.getByRole('button', { name: 'One long page' }).click();
    await expect(page.getByRole('heading', { name: 'Skills' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Coins' })).toBeVisible();
  });
