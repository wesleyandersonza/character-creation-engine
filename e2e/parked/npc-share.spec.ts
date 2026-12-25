import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { known } from '../playwright.config';
import { check, deed, quick } from './helpers';

test.describe('for a GM', () => {
test.use({ storageState: known('gm') });
test('a GM finds a creature by kind, challenge rating and name', async ({ page }) => {
  await page.goto('/#/new-npc');
  const list = page.locator('.add-list li'), group = (n: string) => page.getByRole('group', { name: n });
  await expect(page.getByText('179 results')).toBeVisible(); await expect(list).toHaveCount(20);
  await page.getByRole('button', { name: 'Show 20 more' }).click(); await expect(list).toHaveCount(40);
  await group('Kind').getByRole('button', { name: 'Undead', exact: true }).click(); await expect(page.getByText('16 results')).toBeVisible();
  await group('Challenge rating').getByRole('button', { name: '8 or more' }).click(); for (const t of await list.allTextContents()) expect(t).toMatch(/Challenge (8|9|1\d)\./);
  await group('Challenge rating').getByRole('button', { name: 'Any', exact: true }).click(); await group('Kind').getByRole('button', { name: 'All', exact: true }).click();
  await page.getByLabel('Find by name').fill('dire wolf'); await expect(list).toHaveCount(1); await check(page, 'creature list');
  await page.getByRole('button', { name: 'Use Dire wolf' }).click(); await expect(page.getByRole('heading', { level: 1, name: 'Dire wolf' })).toBeVisible();
  await expect(page.getByText('Manual of Monsters, page')).toBeVisible();
});
test('each kind of creature has its own picture, and the picture follows the kind', async ({ page }) => {
  await page.goto('/#/new-npc');
  const pic = (where: string) => page.locator(`${where} img.icon`), src = (where: string) => pic(where).first().getAttribute('src');
  await page.getByLabel('Find by name').fill('raptor'); await expect(pic('.add-list li').first()).toHaveAttribute('data-kind', 'beast');
  await page.getByRole('button', { name: 'Use Raptor', exact: true }).click(); await expect(pic('.banner')).toHaveAttribute('data-kind', 'beast'); const beast = await src('.banner');
  // The "?" button explains the kind.
  await page.getByRole('button', { name: /Explain/ }).click(); await page.getByText('Medium beast. Challenge 1.').click(); await expect(page.locator('.explain')).toContainText('An animal, such as a wolf'); await page.keyboard.press('Escape'); await page.getByRole('button', { name: 'Stop explaining' }).click();
  await page.goto(page.url().replace(/$/, '/edit'));
  const kinds = page.getByRole('group', { name: 'Kind of creature' }), look = page.getByRole('group', { name: 'Style', exact: true }), pressed = (g: typeof kinds, name: string) => expect(g.getByRole('button', { name: new RegExp(`^${name}`) })).toHaveAttribute('aria-pressed', 'true');
  await expect(kinds.getByRole('button')).toHaveCount(15); await pressed(kinds, 'Beast'); await pressed(look, 'Hunter');
  // A new kind brings its own colours, until the GM chooses other ones.
  await kinds.getByRole('button', { name: 'Undead' }).click(); await pressed(kinds, 'Undead'); await pressed(look, 'Death Knight');
  await look.getByRole('button', { name: 'Mage', exact: true }).click(); await kinds.getByRole('button', { name: 'Plant' }).click(); await pressed(look, 'Mage');
  await page.getByLabel('People, tribe or family').pressSequentially('old forest');
  await page.getByRole('button', { name: 'Open the sheet' }).first().click();
  await expect(page.getByText('Medium plant (old forest). Challenge 1.')).toBeVisible(); await expect(pic('.banner')).toHaveAttribute('data-kind', 'plant'); expect(await src('.banner')).not.toBe(beast);
  await page.goto('/'); await expect(pic('.card')).toHaveAttribute('data-kind', 'plant');
});
test('a companion gets numbers for the level of its hero', async ({ page }) => {
  await page.goto('/#/new-npc');
  await page.getByRole('button', { name: 'Companions and demons' }).click();
  await page.getByRole('button', { name: 'Level of the hero: 5 more' }).click();
  await check(page, 'companion list');
  // Level 6: proficiency bonus +3, so 11 + 1 + 3 = 15 Armour Class and 6 + 6 x 6 = 42 hit points
  await expect(page.locator('.add-list li').filter({ hasText: 'Beast of the land' })).toContainText('Armour Class 15. Hit points 42.');
});
test('a GM makes, changes, copies and keeps NPCs', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /^New NPC/ }).click();
  await check(page, 'new NPC');
  await page.getByRole('button', { name: 'Townspeople and guards' }).click();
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
  await deed(page, 'Share');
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
