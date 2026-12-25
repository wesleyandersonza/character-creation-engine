import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const button = (page: Page, name: string | RegExp) => page.getByRole('button', typeof name === 'string' ? { name, exact: true } : { name });
/** A small screen shows only a part of the room. The keyboard focus moves the picture to the place, as it does for a person. */
const press = async (page: Page, name: string | RegExp) => { const b = button(page, name).first(); await b.waitFor(); if (await b.evaluate((e) => e.classList.contains('hotspot'))) { await b.focus(); await expect(b).toBeInViewport({ ratio: 0.5 }); } await b.click(); };
const title = (page: Page, name: string | RegExp) => expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
/** Automatic accessibility checks, the size of every button, and whether something is wider than the screen. */
async function check(page: Page, where: string) {
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
  expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`), where).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${where} is too wide`).toBeLessThanOrEqual(0);
  expect(await page.evaluate(() => [...document.querySelectorAll('button')].filter((b) => { const q = b.getBoundingClientRect(); if (b.getAttribute('aria-hidden')) return false; return q.width > 0 && (q.width < 47.5 || q.height < 47.5); }).map((b) => b.textContent)), `${where} has small buttons`).toEqual([]);
}
async function guessOne(page: Page, name: string) {
  await press(page, /^Barkeep/); await press(page, /^Take a guess\.\.\./); await press(page, 'Take a guess');
  await page.getByLabel('Name of the character').fill(name); await press(page, 'Make this character'); await title(page, new RegExp(`^${name} the `));
}

test('a player tells a story, rests, and goes on an adventure', async ({ page }) => {
  await page.goto('/'); await title(page, 'The tavern'); await press(page, 'Open the door'); await title(page, 'Ground floor');
  await press(page, /^Barkeep/); await press(page, /^Let me tell you a story/);
  await expect(page.getByRole('button', { name: 'Choose a race first' })).toBeDisabled();
  await press(page, /^High elf/); await press(page, 'Next: Class'); await press(page, /^Wizard/); await expect(page.getByText('A wizard chooses a subclass at level 2.')).toBeVisible();
  await press(page, 'Level: 1 more'); await page.getByLabel('Subclass (tradition)').selectOption('School of Evocation');
  await page.getByRole('group', { name: 'Skills of your class' }).getByRole('button', { name: 'Arcana' }).click(); await page.getByRole('group', { name: 'Skills of your class' }).getByRole('button', { name: 'History' }).click();
  // The standard numbers change places, and the race adds its bonus: 15 + 1.
  await press(page, 'Next: Ability scores'); await press(page, /^Standard numbers/); await expect(page.getByLabel('Intelligence in total')).toContainText('16'); await page.getByLabel('Number for Strength').selectOption('15'); await expect(page.getByLabel('Intelligence in total')).toContainText('9'); await press(page, 'Best places for a wizard'); await expect(page.getByLabel('Intelligence in total')).toContainText('16');
  // The sage also gives Arcana and History, so the player chooses two other skills.
  await press(page, 'Next: Background'); await press(page, /^Sage/); const other = page.getByRole('group', { name: 'Another skill' }); await expect(other).toContainText('Choose 2.'); await other.getByRole('button', { name: /^Nature/ }).click(); await other.getByRole('button', { name: /^Survival/ }).click(); await expect(other.getByRole('button', { name: /^Stealth/ })).toBeDisabled(); await press(page, 'Give me an idea: Flaw'); await expect(page.getByRole('textbox', { name: 'Flaw' })).not.toHaveValue('');
  await press(page, 'Next: Equipment'); await page.getByRole('group', { name: 'Choice 1' }).getByRole('button', { name: 'Dagger' }).click(); await expect(page.getByRole('listitem').filter({ hasText: /^Spellbook/ })).toBeVisible();
  await press(page, 'Next: Spells'); await press(page, 'Next: Finish');
  // The unfinished character stays after the page loads again.
  await page.getByLabel('Name of the character').fill('Radagast'); await page.reload(); await expect(page.getByLabel('Name of the character')).toHaveValue('Radagast');
  await press(page, 'Make this character'); await title(page, 'Radagast the Wizard'); await expect(page.getByText('High elf, level 2, School of Evocation')).toBeVisible();
  await press(page, /^Rest/); await title(page, 'Ground floor'); await press(page, /Radagast the Wizard/); await press(page, /^Adventure/); await expect(page.getByText('Some choices are still open:')).toBeVisible();
  await press(page, 'Choose the rest for me'); await expect(page.getByText('Some choices are still open:')).toHaveCount(0);
  await expect(page).toHaveURL(/#\/sheet\//); await press(page, 'Story'); await page.getByLabel('Notes').fill('Likes birds.'); await press(page, 'Equipment'); await press(page, 'Story'); await expect(page.getByLabel('Notes')).toHaveValue('Likes birds.');
  await press(page, 'Back to the tavern'); await title(page, 'Ground floor');
});
test('a player travels through the grey valley and becomes a wizard', async ({ page }) => {
  await page.goto('/#/floor/ground/bar'); await press(page, /^Let’s play a game/); await title(page, 'The grey morning'); await press(page, /^I pick up the lantern/); await expect(page.getByText(/^“?.*Look first, and then walk/)).toBeVisible(); await press(page, /^I raise my hand/);
  // The bar offers the unfinished adventure again, at the right scene. An answer can also change.
  await press(page, 'Back to the bar'); await press(page, /^Go on with the game/); await title(page, 'Four roads'); await press(page, 'Scene before'); await title(page, 'The broken cart'); await press(page, /^I raise my hand/);
  for (const [t, a] of [['Four roads', /^The road to the tower/], ['The tower without a door', /^I read the small signs/], ['The silent library', /^I copy every important page/], ['The apprentice', /^I test the liquid/], ['The storm on the roof', /^I draw a circle/], ['The lake that shows your face', /^A small, happy face/], ['The door to yesterday', /^A quiet room/], ['The Grey King', /^Magic with power/], ['Shield or fire', /^A larger fire/]] as const) { await title(page, t); await press(page, a); }
  await title(page, 'The colours come back'); await expect(page.getByText(/You are a wizard!/)).toBeVisible(); await expect(page.getByText('School of Evocation')).toBeVisible(); await expect(page.getByText('Rock gnome').or(page.getByText('Forest gnome'))).toBeVisible(); await press(page, 'Yes, that is me');
  await expect(page.getByText('All choices are made')).toBeVisible(); await press(page, 'Choose a name for me'); await press(page, 'Make this character'); await title(page, /the Wizard$/);
  // At level 2, the barkeep remembers the path of the adventure.
  await press(page, /^Adventure/); await press(page, 'Level up'); await press(page, 'Go up to level 2'); await press(page, 'Choose School of Evocation'); await press(page, 'Done: go to the sheet'); await expect(page.getByText(/level 2, School of Evocation/)).toBeVisible();
});
test('the numbers can be explained, the equipment can change, and saved choices can be changed', async ({ page }) => {
  await page.goto('/#/floor/ground/bar'); await press(page, /^Take a guess\.\.\./); await press(page, 'Take a guess'); await page.getByLabel('Class', { exact: true }).selectOption('Fighter'); await page.getByLabel('Race', { exact: true }).selectOption('Human'); await expect(page.getByText('All choices are made')).toBeVisible();
  await press(page, 'Equipment'); await press(page, /^Buy everything with gold/); await press(page, /^Take the average: 125 gp/); await press(page, 'Buy: Longsword'); await press(page, 'Armour'); await press(page, 'Buy: Chain mail'); await expect(page.getByText('You have 35 gp left.')).toBeVisible(); await expect(page.getByRole('button', { name: 'Buy: Plate' })).toBeDisabled(); await press(page, 'Done');
  await page.getByLabel('Name of the character').fill('Ulric'); await press(page, 'Make this character'); await press(page, /^Adventure/);
  const ac = page.locator('.sheet-nums .num').filter({ hasText: 'Armour Class' }); await expect(ac).toContainText(/1[67]/); await press(page, 'Explain'); await ac.click(); await expect(page.getByRole('dialog', { name: 'Armour Class' })).toContainText('Chain mail'); await page.getByRole('region', { name: 'Explanations' }).getByRole('button', { name: 'Close' }).click();
  await press(page, 'Equipment'); await press(page, /^In use: Chain mail/); await page.getByLabel('Object from the book').selectOption('Shield'); await press(page, 'Add'); await page.getByLabel('Something else').fill('Old key'); await press(page, 'Add this'); await expect(page.getByRole('listitem').filter({ hasText: 'Old key' })).toBeVisible(); await press(page, 'Numbers'); await expect(ac).toContainText(/1[0-2]/);
  await press(page, 'Change choices'); await title(page, 'Change Ulric'); await press(page, 'Background'); await press(page, /^Your own background/); await press(page, 'Done: go to the sheet'); await expect(page.getByText(/your own background\. No campaign yet/)).toBeVisible(); await press(page, 'Undo'); await expect(page.getByText(/your own background\. No campaign yet/)).toHaveCount(0);
});
test('a character goes up a level, and learns spells', async ({ page }) => {
  await page.goto('/#/floor/ground/bar'); await press(page, /^Take a guess\.\.\./); await press(page, 'Take a guess'); await page.getByLabel('Class', { exact: true }).selectOption('Wizard'); await page.getByLabel('Race', { exact: true }).selectOption('Human'); await page.getByLabel('Name of the character').fill('Radagast'); await press(page, 'Make this character'); await press(page, /^Adventure/);
  await press(page, 'Spells'); await expect(page.getByRole('heading', { name: 'Level 1', exact: true })).toBeVisible(); await expect(page.getByText('Prepared').first()).toBeVisible();
  await press(page, 'Level up'); await title(page, 'Radagast: from level 1 to level 2'); await press(page, 'Go up to level 2'); await title(page, 'Radagast is now level 2'); await page.getByLabel('Subclass (tradition)').selectOption('School of Evocation');
  const book = page.getByRole('group', { name: 'Spells in your book' }); await expect(book).toContainText('Choose 2 more.'); await book.getByRole('button', { name: 'Show the spells' }).click(); await book.getByLabel('Find a spell by name or school').fill('alarm'); const alarm = book.getByRole('button', { name: /(Choose|Take back): Alarm/ }); if ((await alarm.last().textContent()) === 'Choose') { await alarm.last().click(); await expect(book).toContainText('Choose 1 more.'); }
  await press(page, 'Choose the rest for me'); await press(page, 'Done: go to the sheet'); await expect(page.getByText('Some choices are still open:')).toHaveCount(0); await expect(page.getByText(/level 2, School of Evocation/)).toBeVisible(); await press(page, 'Features'); await expect(page.getByText('Sculpt Spells')).toBeVisible();
  // Two more levels bring an improvement, and it can be a feat.
  for (const n of [3, 4]) { await press(page, 'Level up'); await press(page, `Go up to level ${n}`); if (n === 4) { await page.getByRole('group', { name: 'Improvement of level 4' }).getByRole('button', { name: /^A feat/ }).click(); await page.getByRole('group', { name: 'Feat of level 4' }).getByRole('button', { name: /^Tough/ }).click(); } await press(page, 'Choose the rest for me'); await press(page, 'Done: go to the sheet'); }
  await press(page, 'Features'); await expect(page.getByText('Feat of level 4: Tough')).toBeVisible();
});
test('a character learns a second class, if the group allows it', async ({ page }) => {
  await page.addInitScript(() => { if (!localStorage.getItem('cce:5e:hero:m')) localStorage.setItem('cce:5e:hero:m', JSON.stringify({ id: 'm', name: 'Mira', race: 'human', cls: 'fighter', level: 2, campaign: null, role: 'main', notes: '', made: 1, updated: 1, method: 'own', base: { str: 15, dex: 13, con: 14, int: 14, wis: 9, cha: 8 }, background: 'soldier' })); });
  await page.goto('/#/up/m'); await expect(page.getByRole('heading', { name: 'Which class goes up?' })).toHaveCount(0); await press(page, 'My group allows more than one class'); await expect(button(page, /^Cleric \(needs Wisdom 13\)/)).toBeDisabled(); await press(page, 'Wizard'); await title(page, 'Mira: from level 2 to level 3'); await expect(page.getByText('Fighter 2, Wizard 1.')).toBeVisible(); await expect(page.getByText('0 → 2', { exact: true })).toBeVisible();
  await press(page, 'Go up as a wizard'); await title(page, 'Mira is now level 3'); await expect(page.getByRole('group', { name: 'Wizard: Cantrips' })).toBeVisible(); await press(page, 'Choose the rest for me'); await press(page, 'Done: go to the sheet'); await expect(page.getByText(/level 3 \(Fighter 2, Wizard 1\)/)).toBeVisible(); await press(page, 'Spells'); await expect(page.getByText('Spell save DC')).toBeVisible();
  // The next level can go to either class, and the class step shows both.
  await press(page, 'Level up'); await press(page, /^Wizard From level 1 to level 2/); await press(page, 'Go up as a wizard'); await page.getByLabel('Subclass (tradition)').selectOption('School of Illusion'); await press(page, 'Done: go to the sheet'); await expect(page.getByText(/level 4 \(Fighter 2, Wizard 2\), School of Illusion/)).toBeVisible(); await press(page, 'Features'); await press(page, 'Change choices'); await expect(page.getByText('Level 4 in total.')).toBeVisible(); await press(page, 'Take away the wizard'); await press(page, 'Done: go to the sheet'); await expect(page.getByText(/^Human, level 2, soldier/)).toBeVisible(); await press(page, 'Undo'); await expect(page.getByText(/level 4 \(Fighter 2, Wizard 2\)/)).toBeVisible();
});
test('the tour is accessible, and a person can skip it and see it again', async ({ page }) => {
  await page.goto('/'); await check(page, 'tour: street'); await press(page, 'Open the door'); await title(page, 'Ground floor'); await check(page, 'tour: room'); await press(page, /^Barkeep/); await check(page, 'tour: bar'); await press(page, 'Skip the tour'); await expect(page.getByRole('complementary', { name: 'Tour' })).toHaveCount(0); await press(page, 'Back to the room'); await expect(button(page, /^Down: /)).toBeAttached();
  await page.goto('/'); await expect(page.getByRole('complementary', { name: 'Tour' })).toHaveCount(0); await press(page, 'Explain'); await press(page, 'Help'); await press(page, 'Show the tour again'); await expect(page.getByRole('complementary', { name: 'Tour' })).toBeVisible();
});
test('each campaign has its own floor, with main and backup characters', async ({ page }) => {
  await page.goto('/#/floor/ground');
  for (const n of ['The Lost Mine', 'Winter Road']) { await press(page, 'Up: New campaign'); await page.getByLabel('Name of the campaign').fill(n); await press(page, 'Build this floor'); await title(page, n); }
  // The two staircases go up and down, and the cellar has the plan of the house.
  await press(page, 'Down: The Lost Mine'); await title(page, 'The Lost Mine'); await press(page, 'Down: Ground floor'); await title(page, 'Ground floor'); await press(page, 'Down: Cellar'); await title(page, 'The cellar'); await press(page, 'Plan of the house: all floors'); await title(page, 'All floors');
  await expect(page.getByRole('list').getByRole('button', { name: /character|Nobody/ })).toHaveText([/Winter Road/, /The Lost Mine/, /Ground floor/]);
  await press(page, /The Lost Mine Nobody/); await guessOne(page, 'Alda'); await press(page, /^Rest/); await title(page, 'The Lost Mine');
  await press(page, /^Alda the/); await press(page, /^Manage this character/); await press(page, 'Change the campaign'); await press(page, 'Backup character'); await press(page, 'Done'); await expect(page.getByText('Backup character for The Lost Mine')).toBeVisible();
  await press(page, /^Stay at the table/); await expect(button(page, /^Alda the .*backup character$/)).toBeAttached(); await press(page, /^Guest book/); await expect(page.getByRole('heading', { name: 'Backup characters' })).toBeVisible(); await press(page, 'Back to the room');
  // A closed floor sends its characters to the ground floor, and Undo opens it again.
  await press(page, /^Notice board/); await press(page, 'Files'); await press(page, 'Close this floor'); await press(page, 'Close the floor'); await title(page, 'Ground floor'); await expect(button(page, /^Alda the/)).toBeAttached();
  await page.getByRole('status').getByRole('button', { name: 'Undo' }).click(); await press(page, 'Down: Cellar'); await press(page, 'Plan of the house: all floors'); await expect(page.getByRole('button', { name: /The Lost Mine One character/ })).toBeVisible();
});
test('a campaign file brings the story, the level and the decor, and the player can change the look', async ({ page }) => {
  await page.goto('/#/floor/ground'); await press(page, 'Up: New campaign'); const file = (text: string) => ({ name: 'news.txt', mimeType: 'text/plain', buffer: Buffer.from(text) });
  await page.getByLabel(/^Open a campaign file/).setInputFiles(file('Name: Salt and Storm\nGame Master: Thandi\nStarting level: 4\nStory: The pirates left the harbour at night.\n')); await title(page, 'Salt and Storm');
  await press(page, /^Notice board/); await expect(page.getByLabel('Story so far')).toHaveValue('The pirates left the harbour at night.'); await expect(page.getByLabel('Game Master')).toHaveValue('Thandi'); await press(page, 'Decor'); await expect(button(page, /^Harbour house/)).toHaveAttribute('aria-pressed', 'true'); await press(page, /^Haunted cellar/); await press(page, 'Barkeep'); await press(page, /^Ozra/);
  await press(page, 'Story'); await page.getByLabel(/^Open a campaign file/).setInputFiles(file('Name: Salt and Storm\nStory: They found a castle and its king.\n')); await expect(page.getByLabel('Story so far')).toHaveValue('They found a castle and its king.'); await press(page, 'Decor'); await expect(button(page, /^Castle hall/)).toHaveAttribute('aria-pressed', 'true');
  const save = page.waitForEvent('download'); await press(page, 'Files'); await press(page, 'Save an empty campaign file'); expect((await save).suggestedFilename()).toBe('empty-campaign.txt');
  await press(page, 'Back to the room'); await press(page, 'Barkeep Ozra: make a new character'); await press(page, /^Take a guess\.\.\./); await press(page, 'Take a guess'); await expect(page.getByLabel('Your character so far')).toHaveCount(0); await expect(page.getByLabel('Level', { exact: true }).or(page.getByRole('group', { name: 'Level' })).first()).toContainText('4');
});
test('the codex answers questions, and shows entries one after another', async ({ page }) => {
  await page.goto('/#/floor/ground'); await press(page, 'Crystal ball: the codex'); await title(page, 'The codex'); await page.getByLabel('Ask a question, or write a word').fill('How do I heal?'); await press(page, 'Ponder'); await expect(page.getByRole('heading', { level: 2, name: 'Healing', exact: true })).toBeVisible(); await press(page, 'Open this entry'); await title(page, 'Healing');
  await press(page, /^Next: /); await title(page, 'Falling to 0 hit points'); await page.keyboard.press('ArrowLeft'); await title(page, 'Healing'); await press(page, 'All subjects'); await press(page, /^Spells/); await page.getByLabel('Class').selectOption('Wizard'); await page.getByLabel('Level').selectOption('Level 3'); await press(page, /^Fireball/); await title(page, 'Fireball'); await expect(page.getByText('Sorcerer, Wizard')).toBeVisible();
  await page.goto('/#/codex/ponder/zzzzqqq'); await expect(page.getByText('The mist shows nothing')).toBeVisible(); await press(page, 'To the room'); await title(page, 'Ground floor');
});
test('the sheet goes to the Game Master as a PDF, and comes back', async ({ page, context }) => {
  await page.goto('/#/floor/ground'); await guessOne(page, 'Radagast'); await press(page, /^Rest/); await press(page, /^Radagast the/); await press(page, /^Share with GM/);
  const file = page.waitForEvent('download'); await press(page, 'Save the PDF'); const d = await file; expect(d.suggestedFilename()).toMatch(/^Radagast-the-.*\.pdf$/); const path = await d.path();
  // WhatsApp opens in a new tab, with the message.
  await context.route('https://wa.me/**', (r) => r.fulfill({ body: 'WhatsApp' })); const tab = context.waitForEvent('page'); await press(page, 'Open WhatsApp'); const w = await tab; expect(decodeURIComponent(w.url())).toContain('This is my character for our game: Radagast the'); await w.close();
  await press(page, 'Close'); await press(page, 'Settings'); await page.getByLabel(/^Open a file/).setInputFiles({ name: 'sheet.pdf', mimeType: 'application/pdf', buffer: readFileSync(path) }); await expect(page.getByText('Radagast (from a file) is here now.')).toBeVisible();
});
test('a character can be changed, copied, saved, removed and brought back', async ({ page }) => {
  await page.goto('/#/floor/ground'); await guessOne(page, 'Bram'); await press(page, /^Rest/); await press(page, /Bram the/);
  await press(page, /^Manage this character/);
  await press(page, 'Change name, race or class'); await page.getByLabel('Class', { exact: true }).selectOption('Fighter'); await press(page, 'Done'); await title(page, 'Bram the Fighter'); await press(page, /^Manage this character/);
  const file = page.waitForEvent('download'); await press(page, 'Save a file'); const path = await (await file).path();
  await press(page, 'Make a copy'); await expect(button(page, /Bram \(copy\) the Fighter/)).toBeAttached();
  await press(page, /^Bram the Fighter/); await press(page, /^Manage this character/); await press(page, 'Remove'); await press(page, 'Remove Bram'); await expect(page.getByRole('button', { name: /Bram the Fighter/ })).toHaveCount(0);
  await page.getByRole('status').getByRole('button', { name: 'Undo' }).click(); await expect(button(page, /^Bram the Fighter/)).toBeAttached();
  await press(page, 'Clockwork: settings'); await page.getByLabel(/^Open a file/).setInputFiles(path); await expect(page.getByText('New characters: 1.')).toBeVisible();
});
test('a story ends, a frame hangs on a wall, and the character can come back', async ({ page }) => {
  await page.goto('/#/floor/ground'); for (const n of ['Alda', 'Corrin']) { await guessOne(page, n); await press(page, /^Rest/); }
  await press(page, /^Alda the/); await press(page, /^The story has ended/); await expect(page.getByRole('button', { name: 'Choose an ending first' })).toBeDisabled(); await press(page, /^Alda has died/); await page.getByLabel('Words on the frame').fill('She held the bridge.'); await press(page, 'Hang the frame'); await title(page, /^Alda the/); await expect(page.getByText('She held the bridge.')).toBeVisible();
  await press(page, 'Back to the cellar'); await title(page, 'The cellar'); await press(page, /^Alda the .*fallen hero$/); await press(page, /^Open the character sheet/); await expect(page.getByText('The frame of Alda hangs on the')).toBeVisible(); await page.goto('/#/floor/ground'); await expect(button(page, /^Corrin the/)).toBeAttached(); await expect(button(page, /^Alda the/)).toHaveCount(0);
  await press(page, /^Corrin the/); await press(page, /^The story has ended/); await press(page, /^The journey is complete/); await press(page, 'Hang the frame'); await press(page, /^Write some words/); await page.getByLabel('Words on the frame').fill('Found the sea.'); await press(page, 'Done'); await expect(page.getByText('Found the sea.')).toBeVisible(); await page.reload(); await expect(page.getByText('Found the sea.')).toBeVisible();
  await press(page, 'Back to the cellar'); await press(page, 'Wall of legends: list'); await expect(page.getByRole('list').getByRole('button', { name: /^Corrin the/ })).toBeVisible(); await press(page, 'Back to the cellar'); await press(page, /^Alda the/); await press(page, /^Bring Alda back/); await expect(page).toHaveURL(/floor\/ground\/hero/); await press(page, /^Stay at the table/); await expect(button(page, /^Alda the/)).toBeAttached();
});
test('places have signs, and people and things show their names only when somebody points at them', async ({ page, isMobile }) => {
  test.skip(isMobile, 'A phone has no mouse.'); await page.goto('/#/floor/ground'); await expect(page.locator('.sign')).toHaveText(['UpNew campaign', 'Street', 'Notice board', 'DownCellar']); const name = page.locator('.whisper', { hasText: 'Barkeep' }); await expect(name).toBeHidden(); await button(page, /^Barkeep/).hover(); await expect(name).toBeVisible(); await button(page, /^Hourglass/).hover(); await expect(name).toBeHidden(); await expect(page.locator('.whisper', { hasText: 'Undo' })).toBeVisible();
  // The boards change with the decor, and the question mark shows all names.
  const board = () => page.locator('.app').evaluate((e) => getComputedStyle(e).getPropertyValue('--board')), old = await board(); await press(page, /^Notice board/); await press(page, /^Harbour house/); await press(page, 'Back to the room'); expect(await board()).not.toBe(old); await press(page, 'Explain'); await expect(name).toBeVisible(); await expect(page.locator('.whisper', { hasText: 'Codex' })).toBeVisible();
});
test('the ? button explains a word, and unknown addresses have a way back', async ({ page }) => {
  await page.goto('/#/floor/ground'); await press(page, 'Explain'); await press(page, /^Barkeep/); await expect(page.getByRole('dialog', { name: 'The barkeep' })).toBeVisible(); await page.getByRole('region', { name: 'Explanations' }).getByRole('button', { name: 'Close' }).click(); await title(page, 'Ground floor');
  for (const u of ['sheet/none', 'floor/none', 'new/other', 'xyz', 'floor/ground/hero/none']) { await page.goto(`/#/${u}`); await title(page, 'Nobody is here'); }
  await press(page, 'Go into the tavern'); await title(page, 'Ground floor'); await page.goto('/#/new/story/class'); await press(page, 'Go to the bar'); await title(page, 'At the bar');
});

test.describe('with movement', () => {
  test.use({ contextOptions: { reducedMotion: 'no-preference' } });
  test('the picture leads through the door to the barkeep, the table and the road', async ({ page }) => {
    const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
    // The tour leads a new person to the first character.
    await page.goto('/'); await expect(page.getByRole('complementary', { name: 'Tour' })).toContainText('Choose the door'); await press(page, 'Open the door'); await title(page, 'Ground floor'); await press(page, /^Barkeep/); await title(page, 'At the bar'); await press(page, /^Take a guess\.\.\./); await press(page, 'Take a guess');
    await page.getByLabel('Name of the character').fill('Alda'); await press(page, 'Make this character'); await page.waitForTimeout(600); await press(page, /^Rest/); await title(page, 'Ground floor'); await press(page, /^Alda the /); await title(page, /^Alda the /); await page.waitForTimeout(400); await press(page, /^Adventure/); await expect(page).toHaveURL(/#\/sheet\//, { timeout: 8000 });
    // After the tour, the room has all its places. The view falls into the crystal ball, and comes back.
    await expect(page.getByRole('complementary', { name: 'Tour' })).toHaveCount(0); await press(page, 'Back to the tavern'); await expect(button(page, /^Down: /)).toBeAttached(); await button(page, 'Crystal ball: the codex').focus(); await page.waitForTimeout(900); await press(page, 'Crystal ball: the codex'); await title(page, 'The codex'); await page.waitForTimeout(1800); await press(page, 'To the room'); await title(page, 'Ground floor');
    // The things on the bar work too.
    await button(page, /^Barkeep/).focus(); await page.waitForTimeout(900); await press(page, /^Barkeep/); await title(page, 'At the bar'); await page.waitForTimeout(1200); await page.locator('.hotspot').nth(1).click(); await title(page, 'Let me tell you a story...'.replace("'", '’')); expect(errors).toEqual([]);
  });
});

const HERO = { id: 'h1', name: 'Radagast', race: 'elf/high', cls: 'wizard', sub: 'necromancy', level: 3, campaign: 'c1', role: 'main', notes: '', made: 1, updated: 1 };
/** Radagast with all choices. The other characters are from an older version of the app, so their choices are open. */
const FULL = { ...HERO, id: 'h2', name: 'Bartholomew Underbough', role: 'backup', race: 'half-elf', cls: 'rogue', sub: undefined, level: 1, base: { str: 8, dex: 15, con: 13, int: 12, wis: 10, cha: 14 }, method: 'array', background: 'criminal', align: 'cg', traits: 'I hum.', gear: [{ id: 'leather', n: 1, worn: true }, { id: 'rapier', n: 1 }, { id: 'dagger', n: 2 }, { id: 'chain-mail', n: 1 }, { id: 'own', n: 1, name: 'A very long and old letter from somebody' }], purse: 1523, picks: { 'race.ability': ['dex', 'con'], 'race.skill': ['perception', 'arcana'], 'race.lang': ['Giant'], 'class.skill': ['acrobatics', 'insight', 'sleight', 'persuasion'], 'class.expert': ['stealth', 'thieves-tools'], 'bg.tool': ['dice-set'] } };
for (const look of [{ name: 'parchment', s: {} }, { name: 'soft dark', s: { tone: 'dark' } }, { name: 'strong contrast', s: { contrast: true } }, { name: 'text at 200%', s: { text: 200, size: 'huge' } }]) {
  test(`every page is accessible and fits: ${look.name}`, async ({ page }) => {
    test.setTimeout(200_000);
    await page.addInitScript(({ s, h, full }) => {
      const put = (k: string, v: unknown) => localStorage.setItem(`cce:5e:${k}`, JSON.stringify(v));
      put('settings', { ...s, multi: true }); put('campaign:c1', { id: 'c1', name: 'The Lost Mine of the Northern Mountains', made: 1 }); put('hero:h1', h); put('hero:h2', full); put('hero:h4', { ...h, id: 'h4', name: 'Perrin', cls: 'warlock', sub: 'fiend', level: 17, campaign: null, picks: { 'class.pact': ['tome'], 'spell.c': ['eldritch-blast'], 'spell.k': ['hex', 'fireball', 'fly'], 'asi.4': ['feat'], 'asi.8': ['11'] } }); put('hero:h3', { ...h, id: 'h3', name: 'Ada', campaign: null }); put('hero:h5', { ...h, id: 'h5', name: 'Mira', cls: 'paladin', sub: 'devotion', level: 5, more: [{ cls: 'warlock', sub: 'fiend', level: 3 }, { cls: 'sorcerer', sub: 'wild', level: 2 }], base: { str: 15, dex: 13, con: 14, int: 8, wis: 9, cha: 15 }, method: 'own' }); for (let i = 0; i < 13; i++) put(`hero:f${i}`, { ...h, id: `f${i}`, name: `Hero ${i}`, cls: ['bard', 'monk', 'druid', 'paladin'][i % 4], sub: undefined, race: ['tiefling', 'dwarf/hill', 'half-orc'][i % 3], fate: { end: i < 11 ? 'fallen' : 'legend', words: 'A long line of words about a brave life.', story: 'The Lost Mine', when: 1e12 + i } });
      put('draft', { ...h, way: 'story', answers: [] });
    }, { s: look.s, h: HERO, full: FULL });
    for (const u of ['', 'floor/ground', 'floor/c1', 'floor/c1/bar', 'floor/c1/hero/h1', 'floor/c1/arrive/h1', 'floor/c1/book', 'floor/c1/board', 'floor/c1/board/decor', 'floor/c1/board/keep', 'floor/c1/board/file', 'floor/c1/new', 'cellar', 'cellar/fallen', 'cellar/legend', 'cellar/hero/f0', 'cellar/hero/f12', 'cellar/new/f11', 'stairs', 'codex', 'codex/fight', 'codex/spells', 'codex/classes/wizard', 'codex/spells/fireball', 'codex/ponder', 'codex/ponder/heal', 'new/story/race', 'new/story/class', 'new/story/scores', 'new/story/background', 'new/story/equipment', 'new/story/spells', 'new/story/finish', 'edit/h1/scores', 'sheet/h1', 'sheet/h1/features', 'sheet/h1/spells', 'sheet/h1/equipment', 'sheet/h1/story', 'sheet/h2', 'sheet/h2/equipment', 'up/h1', 'up/h5', 'edit/h5/class', 'edit/h5/spells', 'sheet/h5/spells', 'sheet/h5', 'edit/h4/class', 'edit/h4/spells', 'sheet/h4/spells', 'sheet/h4/features', 'settings', 'help']) { await page.goto(`/#/${u}`); await page.getByRole('heading', { level: 1 }).waitFor(); await check(page, u || 'street'); }
    await page.goto('/#/floor/c1/bar'); await press(page, /^Let’s play a game/); await check(page, 'game'); for (let i = 0; i < 9; i++) await page.locator('.answer').nth(i % 3).click(); await check(page, 'last scene'); while (await page.locator('.answer').count()) { await page.locator('.answer').first().click(); await page.waitForTimeout(150); } await title(page, 'The colours come back'); await check(page, 'result');
    await page.goto('/#/floor/c1/bar'); await press(page, /^Take a guess/); await check(page, 'guess');
  });
}
