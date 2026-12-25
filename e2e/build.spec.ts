import { expect, test } from '@playwright/test';
import { check, deed, quick, tab } from './helpers';

test('guided character: every step works and passes the checks', async ({ page }) => {
  await page.goto('/');
  await check(page, 'first page');
  await page.getByRole('button', { name: /^New character/ }).click();
  await check(page, 'new character');
  await expect(page.getByText('18, 16, 14, 12, 10 and 8')).toBeVisible();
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
  // The GM gives everybody the same six numbers. The app places them first, and the player can change the places.
  await expect(page.getByText('18, 16, 14, 12, 10 and 8')).toBeVisible();
  const score = (a: string) => page.getByLabel(`${a} starting score`);
  await expect(score('Charisma')).toHaveValue('18'); await expect(score('Constitution')).toHaveValue('16'); await expect(score('Strength').locator('option')).toHaveCount(6);
  await score('Constitution').selectOption({ label: '18 (now Charisma)' }); await expect(score('Constitution')).toHaveValue('18'); await expect(score('Charisma')).toHaveValue('16');
  await page.getByRole('button', { name: 'Choose for me' }).click(); await expect(score('Charisma')).toHaveValue('18'); await expect(score('Constitution')).toHaveValue('16');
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

test('a character with other numbers can change to the numbers of this one-shot, or keep the old ones', async ({ page }) => {
  await quick(page, 'Paladin', 'Holy', 3);
  // This is how the app saved a character before the one-shot had its own numbers.
  // The app saves a change after a short time, so this waits before it writes to the same place.
  const older = async (method: string) => { await page.waitForTimeout(500); await page.evaluate((m) => { const key = Object.keys(localStorage).find((k) => k.startsWith('csm5e:entry:'))!, c = JSON.parse(localStorage.getItem(key)!); localStorage.setItem(key, JSON.stringify({ ...c, method: m, base: { str: 15, dex: 10, con: 13, int: 8, wis: 12, cha: 14 } })); }, method); };
  const note = page.locator('.note', { hasText: 'its own starting scores' });
  await expect(note).toBeHidden(); await older('array'); await page.reload(); await expect(note).toBeVisible(); await check(page, 'sheet with older numbers');
  await note.getByRole('button', { name: 'Use the new numbers' }).click(); await expect(note).toBeHidden();
  await page.getByRole('button', { name: 'Edit', exact: true }).click(); await page.goto(page.url().replace(/edit\/([^/]+).*/, 'edit/$1/abilities'));
  for (const [a, n] of [['Strength', 18], ['Charisma', 16], ['Constitution', 14], ['Wisdom', 12], ['Dexterity', 10], ['Intelligence', 8]] as const) await expect(page.getByLabel(`${a} starting score`)).toHaveValue(String(n));
  // A player who points at the old numbers keeps them, and the guide still offers the new ones.
  await older('array'); await page.goto(page.url().replace(/edit\/([^/]+).*/, 'hero/$1/play')); await page.reload(); await note.getByRole('button', { name: 'Keep the old numbers' }).click(); await expect(note).toBeHidden(); await page.waitForTimeout(400); await page.reload(); await expect(page.getByRole('heading', { level: 1 })).toBeVisible(); await expect(note).toBeHidden();
  await page.goto(page.url().replace(/hero\/([^/]+).*/, 'edit/$1/abilities')); await expect(page.getByText('This character has other numbers.')).toBeVisible(); await check(page, 'abilities with other numbers');
  await page.getByRole('button', { name: 'Use the new numbers' }).click(); await expect(page.getByLabel('Strength starting score')).toHaveValue('18');
});
test('points above the limit of 20 are explained, and one button uses another ability', async ({ page }) => {
  await quick(page, 'Warrior', 'Arms', 8);
  await page.goto(page.url().replace(/hero\/([^/]+).*/, 'edit/$1/options'));
  const note = page.locator('.note', { hasText: 'Strength cannot go above 20' }); await expect(page.getByLabel('First point').first()).toBeVisible(); await expect(note).toBeHidden();
  for (const point of ['First point', 'Second point']) for (const n of [0, 1]) await page.getByLabel(point).nth(n).selectOption('str');
  await expect(note).toBeVisible(); await check(page, 'lost points');
  await note.getByRole('button', { name: 'Choose another ability for me' }).click(); await expect(note).toBeHidden();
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
    await tab(page, 'Play'); await deed(page, 'One long page');
    await expect(page.getByRole('heading', { name: 'Skills' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Coins' })).toBeVisible();
  });
