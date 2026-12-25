import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const press = (page: Page, name: string | RegExp) => page.getByRole('button', typeof name === 'string' ? { name, exact: true } : { name }).click();
const title = (page: Page, name: string | RegExp) => expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
/** Automatic accessibility checks, the size of every button, and whether something is wider than the screen. */
async function check(page: Page, where: string) {
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
  expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`), where).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${where} is too wide`).toBeLessThanOrEqual(0);
  expect(await page.evaluate(() => [...document.querySelectorAll('button')].filter((b) => { const q = b.getBoundingClientRect(); return q.width > 0 && (q.width < 47.5 || q.height < 47.5); }).map((b) => b.textContent)), `${where} has small buttons`).toEqual([]);
}
async function guessOne(page: Page, name: string) {
  await press(page, /^Barkeep/); await press(page, /^Take a guess\.\.\./); await press(page, 'Take a guess');
  await page.getByLabel('Name of the character').fill(name); await press(page, 'Make this character'); await title(page, new RegExp(`^${name} the `));
}

test('a player tells a story, rests, and goes on an adventure', async ({ page }) => {
  await page.goto('/'); await title(page, 'The tavern'); await press(page, /^Open the door/); await title(page, 'Ground floor');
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
test('a player plays the game and gets a class', async ({ page }) => {
  await page.goto('/#/floor/ground/bar'); await press(page, /^Let’s play a game/);
  await press(page, /^I ask what it looks like/); await expect(page.getByText(/^“A reader!/)).toBeVisible(); await press(page, /^I look for hidden signs/);
  // The bar offers the unfinished game again, at the right question.
  await press(page, 'Back to the bar'); await press(page, 'Go on with the game'); await press(page, /There is a price for power/);
  await title(page, 'The barkeep has an idea'); await expect(page.getByText(/you are a wizard/)).toBeVisible(); await press(page, /^Wizard/); await press(page, 'Go on as a wizard');
  await page.getByLabel('Race', { exact: true }).selectOption('Human'); await press(page, 'Choose a name for me'); await press(page, 'Make this character'); await title(page, /the Wizard$/);
});
test('the numbers can be explained, the equipment can change, and saved choices can be changed', async ({ page }) => {
  await page.goto('/#/floor/ground/bar'); await press(page, /^Take a guess\.\.\./); await press(page, 'Take a guess'); await page.getByLabel('Class', { exact: true }).selectOption('Fighter'); await page.getByLabel('Race', { exact: true }).selectOption('Human'); await expect(page.getByText('All choices for level 1 are made')).toBeVisible();
  await press(page, 'Equipment'); await press(page, /^Buy everything with gold/); await press(page, /^Take the average: 125 gp/); await press(page, 'Buy: Longsword'); await press(page, 'Armour'); await press(page, 'Buy: Chain mail'); await expect(page.getByText('You have 35 gp left.')).toBeVisible(); await expect(page.getByRole('button', { name: 'Buy: Plate' })).toBeDisabled(); await press(page, 'Done');
  await page.getByLabel('Name of the character').fill('Ulric'); await press(page, 'Make this character'); await press(page, /^Adventure/);
  const ac = page.locator('.sheet-nums .num').filter({ hasText: 'Armour Class' }); await expect(ac).toContainText(/1[67]/); await press(page, 'Explain'); await ac.click(); await expect(page.getByRole('dialog', { name: 'Armour Class' })).toContainText('Chain mail'); await press(page, 'Stop explaining');
  await press(page, 'Equipment'); await press(page, /^In use: Chain mail/); await page.getByLabel('Object from the book').selectOption('Shield'); await press(page, 'Add'); await page.getByLabel('Something else').fill('Old key'); await press(page, 'Add this'); await expect(page.getByRole('listitem').filter({ hasText: 'Old key' })).toBeVisible(); await press(page, 'Numbers'); await expect(ac).toContainText(/1[0-2]/);
  await press(page, 'Change choices'); await title(page, 'Change Ulric'); await press(page, 'Background'); await press(page, /^Your own background/); await press(page, 'Done: go to the sheet'); await expect(page.getByText(/your own background\. No campaign yet/)).toBeVisible(); await press(page, 'Undo'); await expect(page.getByText(/your own background\. No campaign yet/)).toHaveCount(0);
});
test('each campaign has its own floor, with main and backup characters', async ({ page }) => {
  await page.goto('/#/floor/ground'); await press(page, /^Staircase/);
  for (const n of ['The Lost Mine', 'Winter Road']) { await press(page, 'Start a new campaign'); await page.getByLabel('Name of the campaign').fill(n); await press(page, 'Build this floor'); await title(page, n); await press(page, /^Staircase/); }
  await expect(page.getByRole('list').getByRole('button', { name: /character|Nobody/ })).toHaveText([/Winter Road/, /The Lost Mine/, /Ground floor/]);
  await press(page, /The Lost Mine Nobody/); await guessOne(page, 'Alda'); await press(page, /^Rest/); await title(page, 'The Lost Mine');
  await press(page, /Alda the/); await press(page, 'Change the campaign'); await press(page, 'Backup character'); await press(page, 'Done'); await expect(page.getByText('Backup character for The Lost Mine')).toBeVisible();
  await press(page, /^Stay at the table/); await expect(page.getByRole('heading', { name: 'Backup characters' })).toBeVisible();
  // A closed floor sends its characters to the ground floor, and Undo opens it again.
  await press(page, /^Staircase/); await press(page, 'Close the floor of The Lost Mine'); await press(page, 'Close the floor'); await expect(page.getByRole('button', { name: /Ground floor One character/ })).toBeVisible();
  await page.getByRole('status').getByRole('button', { name: 'Undo' }).click(); await expect(page.getByRole('button', { name: /The Lost Mine One character/ })).toBeVisible();
});
test('a character can be changed, copied, saved, removed and brought back', async ({ page }) => {
  await page.goto('/#/floor/ground'); await guessOne(page, 'Bram'); await press(page, /^Rest/); await press(page, /Bram the/);
  await press(page, 'Change name, race or class'); await page.getByLabel('Class', { exact: true }).selectOption('Fighter'); await press(page, 'Done'); await title(page, 'Bram the Fighter');
  const file = page.waitForEvent('download'); await press(page, 'Save a file'); const path = await (await file).path();
  await press(page, 'Make a copy'); await expect(page.getByRole('button', { name: /Bram \(copy\) the Fighter/ })).toBeVisible();
  await press(page, /Bram the Fighter/); await press(page, 'Remove'); await press(page, 'Remove Bram'); await expect(page.getByRole('button', { name: /Bram the Fighter/ })).toHaveCount(0);
  await page.getByRole('status').getByRole('button', { name: 'Undo' }).click(); await expect(page.getByRole('button', { name: /Bram the Fighter/ })).toBeVisible();
  await press(page, 'Settings'); await page.getByLabel('Choose a file').setInputFiles(path); await expect(page.getByText('New characters: 1.')).toBeVisible();
});
test('the ? button explains a word, and unknown addresses have a way back', async ({ page }) => {
  await page.goto('/#/floor/ground'); await press(page, 'Explain'); await press(page, /^Staircase/); await expect(page.getByRole('dialog', { name: 'Campaign' })).toBeVisible(); await press(page, 'Stop explaining');
  for (const u of ['sheet/none', 'floor/none', 'new/other', 'xyz', 'floor/ground/hero/none']) { await page.goto(`/#/${u}`); await title(page, 'Nobody is here'); }
  await press(page, 'Go into the tavern'); await title(page, 'Ground floor'); await page.goto('/#/new/story/class'); await press(page, 'Go to the bar'); await title(page, 'At the bar');
});

test.describe('with movement', () => {
  test.use({ contextOptions: { reducedMotion: 'no-preference' } });
  /** Chooses a place in the picture. x and y are parts of its size. */
  const pick = async (page: Page, x: number, y: number) => { const b = (await page.locator('canvas.scene').first().boundingBox())!; await page.mouse.click(b.x + b.width * x, b.y + b.height * y); };
  test('the picture leads through the door to the barkeep, the table and the road', async ({ page }) => {
    const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/'); await title(page, 'The tavern'); await page.waitForTimeout(400); await pick(page, 193 / 400, 160 / 225); await title(page, 'Ground floor');
    await page.waitForTimeout(500); await pick(page, 157 / 400, 90 / 225); await title(page, 'At the bar'); await page.goBack(); await title(page, 'Ground floor'); await guessOne(page, 'Alda');
    // A new character walks from the bar to the first chair, and the picture knows who sits there.
    await page.waitForTimeout(600); await press(page, /^Rest/); await title(page, 'Ground floor'); await page.waitForTimeout(1500); await pick(page, 150 / 400, 165 / 225); await title(page, /^Alda the /);
    await page.waitForTimeout(600); await press(page, /^Adventure/); await expect(page).toHaveURL(/#\/sheet\//, { timeout: 8000 }); await page.waitForTimeout(500); expect(errors).toEqual([]);
  });
});

const HERO = { id: 'h1', name: 'Radagast', race: 'elf/high', cls: 'wizard', sub: 'necromancy', level: 3, campaign: 'c1', role: 'main', notes: '', made: 1, updated: 1 };
/** Radagast with all choices. The other characters are from an older version of the app, so their choices are open. */
const FULL = { ...HERO, id: 'h2', name: 'Bartholomew Underbough', role: 'backup', race: 'half-elf', cls: 'rogue', sub: undefined, level: 1, base: { str: 8, dex: 15, con: 13, int: 12, wis: 10, cha: 14 }, method: 'array', background: 'criminal', align: 'cg', traits: 'I hum.', gear: [{ id: 'leather', n: 1, worn: true }, { id: 'rapier', n: 1 }, { id: 'dagger', n: 2 }, { id: 'chain-mail', n: 1 }, { id: 'own', n: 1, name: 'A very long and old letter from somebody' }], purse: 1523, picks: { 'race.ability': ['dex', 'con'], 'race.skill': ['perception', 'arcana'], 'race.lang': ['Giant'], 'class.skill': ['acrobatics', 'insight', 'sleight', 'persuasion'], 'class.expert': ['stealth', 'thieves-tools'], 'bg.tool': ['dice-set'] } };
for (const look of [{ name: 'parchment', s: {} }, { name: 'soft dark', s: { tone: 'dark' } }, { name: 'strong contrast', s: { contrast: true } }, { name: 'text at 200%', s: { text: 200, size: 'huge' } }]) {
  test(`every page is accessible and fits: ${look.name}`, async ({ page }) => {
    test.setTimeout(150_000);
    await page.addInitScript(({ s, h, full }) => {
      const put = (k: string, v: unknown) => localStorage.setItem(`cce:5e:${k}`, JSON.stringify(v));
      put('settings', s); put('campaign:c1', { id: 'c1', name: 'The Lost Mine of the Northern Mountains', made: 1 }); put('hero:h1', h); put('hero:h2', full); put('hero:h3', { ...h, id: 'h3', name: 'Ada', campaign: null });
      put('draft', { ...h, way: 'story', answers: [] });
    }, { s: look.s, h: HERO, full: FULL });
    for (const u of ['', 'floor/ground', 'floor/c1', 'floor/c1/bar', 'floor/c1/hero/h1', 'floor/c1/arrive/h1', 'stairs', 'new/story/race', 'new/story/class', 'new/story/scores', 'new/story/background', 'new/story/equipment', 'new/story/spells', 'new/story/finish', 'edit/h1/scores', 'sheet/h1', 'sheet/h1/features', 'sheet/h1/spells', 'sheet/h1/equipment', 'sheet/h1/story', 'sheet/h2', 'sheet/h2/equipment', 'settings', 'help']) { await page.goto(`/#/${u}`); await page.getByRole('heading', { level: 1 }).waitFor(); await check(page, u || 'street'); }
    await page.goto('/#/floor/c1/bar'); await press(page, /^Let’s play a game/); await check(page, 'game'); for (let i = 0; i < 3; i++) await page.locator('.answer').first().click(); await check(page, 'result');
    await page.goto('/#/floor/c1/bar'); await press(page, /^Take a guess/); await check(page, 'guess');
  });
}
