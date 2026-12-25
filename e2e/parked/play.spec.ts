import { expect, test } from '@playwright/test';
import { check, deed, quick, tab } from './helpers';

test('make a character quickly, fight, heal, undo and keep it after a reload', async ({ page }) => {
  await quick(page, 'Warrior', 'Fury', 5, 'Tess Tester', 'Human');
  await page.getByRole('button', { name: /: to hit/ }).first().click();
  const box = page.getByRole('region', { name: 'Dice result' });
  await expect(box).toContainText('to hit');
  await box.getByRole('button', { name: 'Advantage', exact: true }).click();
  await expect(box).toContainText('higher of');
  await box.getByRole('button', { name: /amage: / }).first().click();
  await expect(box).toContainText(/d\d+ \(/);
  await box.getByRole('button', { name: 'Close' }).click();

  const points = page.getByRole('button', { name: /^\d+ of \d+/ }), full = Number((await points.innerText()).match(/\d+/)![0]), now = (n: number) => page.getByRole('button', { name: new RegExp(`^${n} of ${full}`) });
  await now(full).click();
  const pad = page.getByRole('dialog');
  await pad.getByRole('button', { name: '1', exact: true }).click(); await pad.getByRole('button', { name: '2', exact: true }).click();
  await pad.getByRole('button', { name: 'Damage 12' }).click();
  await expect(now(full - 12)).toBeVisible();
  await page.getByRole('button', { name: 'Undo' }).first().click();
  await expect(now(full)).toBeVisible();

  await page.getByRole('button', { name: /Hit points\. Choose/ }).click();
  for (const k of String(full)) await pad.getByRole('button', { name: k, exact: true }).click();
  await pad.getByRole('button', { name: `Damage ${full}` }).click();
  await expect(page.getByRole('heading', { name: 'Death saving throws' })).toBeVisible();
  await page.getByRole('button', { name: 'Roll death save' }).click();
  await expect(page.locator('.message')).toContainText('You rolled');
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: 'Tess Tester' })).toBeVisible();
});

test('the question mark explains things and does not use them', async ({ page }) => {
  await quick(page, 'Mage', 'Frost', 5);
  await page.getByRole('button', { name: 'Explain', exact: true }).click();
  await expect(page.getByText('Explanations are on.')).toBeVisible();
  await page.getByRole('button', { name: /Initiative/ }).first().click();
  const panel = page.locator('.explain');
  await expect(panel.getByRole('heading', { name: 'Initiative' })).toBeVisible();
  await expect(panel).toContainText('Dexterity');
  await expect(page.getByRole('region', { name: 'Dice result' })).toHaveCount(0);
  await check(page, 'explanations');
  // Change a number by hand, then go back to the worked-out one.
  await page.getByRole('button', { name: /Armour Class$/ }).click();
  const before = Number(await panel.getByRole('group', { name: 'Your own value' }).locator('output').textContent());
  await panel.getByRole('button', { name: '1 higher' }).click();
  await expect(page.getByRole('button', { name: new RegExp(`^${before + 1}.*Armour Class$`) })).toBeVisible();
  await panel.getByRole('button', { name: /Use the worked-out number/ }).click();
  await expect(page.getByRole('button', { name: new RegExp(`^${before} Armour Class$`) })).toBeVisible();
  // It stays on for the next question, and the keyboard works too.
  await page.getByRole('button', { name: 'Stop explaining' }).click();
  await expect(panel).toHaveCount(0);
  await page.keyboard.press('?');
  await expect(page.getByText('Explanations are on.')).toBeVisible();
  const word = page.locator('.panel h2[data-x]').first();
  await word.focus(); await page.keyboard.press('Enter');
  await expect(panel).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(word).toBeFocused();
});

test('cast a spell, concentrate and rest', async ({ page }) => {
  await quick(page, 'Mage', 'Fire', 5);
  await tab(page, 'Spells');
  await expect(page.getByText('2 of 2 left')).toBeVisible();
  await page.getByRole('button', { name: 'Cast Fireball' }).click();
  await page.getByRole('dialog').getByRole('button', { name: /Level 3 slot/ }).click();
  await expect(page.locator('.message')).toContainText('You cast Fireball with a level 3 slot. The target makes a Dexterity saving throw.');
  await expect(page.getByText('1 of 2 left')).toBeVisible();
  await page.locator('.message').getByRole('button', { name: 'Roll 8d6 fire damage' }).click();
  await expect(page.getByRole('region', { name: 'Dice result' })).toContainText('8d6');
  await page.getByRole('region', { name: 'Dice result' }).getByRole('button', { name: 'Close' }).click();
  await page.getByRole('button', { name: /^Fireball/ }).click();
  await page.getByRole('button', { name: 'Read the full rules text' }).first().click();
  await expect(page.getByText(/bright streak flashes/)).toBeVisible();
  await tab(page, 'Play');
  await page.getByRole('button', { name: 'Long rest' }).click();
  await page.getByRole('button', { name: 'Finish the long rest' }).click();
  await tab(page, 'Spells');
  await expect(page.getByText('2 of 2 left')).toBeVisible();
});

test('change level and let the app make the new choices', async ({ page }) => {
  await quick(page, 'Druid', undefined, 1);
  await deed(page, 'Change level');
  const d = page.getByRole('dialog');
  for (let i = 0; i < 4; i++) await d.getByRole('button', { name: 'Druid level: 1 more' }).click();
  await expect(d.getByRole('heading', { name: 'New for you' })).toBeVisible();
  await d.getByRole('button', { name: 'Choose for me' }).click();
  await expect(d.getByText('You have new choices to make.')).toHaveCount(0);
  await check(page, 'level window');
  await d.getByRole('button', { name: 'Done' }).click();
  await expect(page.getByText(/Druid 5/)).toBeVisible();
});

test('take a short rest with your own dice', async ({ page }) => {
  await quick(page, 'Rogue', 'Outlaw', 3);
  await page.getByRole('button', { name: /Hit points\. Choose/ }).click();
  const d = page.getByRole('dialog');
  await d.getByRole('button', { name: '9', exact: true }).click(); await d.getByRole('button', { name: 'Damage 9' }).click();
  const box = page.getByRole('button', { name: /Hit points\. Choose/ });
  const now = Number((await box.textContent())!.match(/(\d+) of/)![1]);
  await page.getByRole('button', { name: 'Short rest' }).click();
  await d.getByRole('button', { name: /Rogue Hit Dice.*1 more/ }).click();
  await d.getByRole('button', { name: 'I roll my own dice' }).click();
  await d.getByRole('button', { name: '4', exact: true }).click();
  await check(page, 'short rest');
  await d.getByRole('button', { name: 'Finish the short rest' }).click();
  await expect.poll(async () => Number((await box.textContent())!.match(/(\d+) of/)![1])).toBeGreaterThan(now + 3);
  await expect(page.getByText('Hit Dice left: 2 of 3')).toBeVisible();
});
