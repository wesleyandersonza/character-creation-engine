import { readFileSync } from 'node:fs';
import { PDFCheckBox, PDFDocument, PDFTextField } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { blankNpc, npcTemplates } from '../src/rules/character';
import { derive } from '../src/rules/engine';
import { quickHero } from '../src/rules/quick';
import { palette } from '../src/theme/palette';
import { heroPdf, npcPdf } from '../src/pdf/sheets';

const font = (n: string) => new Uint8Array(readFileSync(`node_modules/@fontsource/${n}.woff`));
const assets = { body: font('atkinson-hyperlegible/files/atkinson-hyperlegible-latin-400-normal'), bold: font('atkinson-hyperlegible/files/atkinson-hyperlegible-latin-700-normal'), head: font('germania-one/files/germania-one-latin-400-normal') };
/** Every box is inside its page, and no box covers another one. */
async function boxes(file: Uint8Array) {
  const doc = await PDFDocument.load(file), wrong: string[] = [], pages = doc.getPages().map(() => [] as { n: string; r: { x: number; y: number; width: number; height: number } }[]);
  for (const f of doc.getForm().getFields()) for (const w of f.acroField.getWidgets()) pages[doc.getPages().findIndex((p) => p.ref === w.P())].push({ n: f.getName(), r: w.getRectangle() });
  for (const list of pages) list.forEach((a, i) => {
    if (a.r.x < 20 || a.r.y < 20 || a.r.x + a.r.width > 576 || a.r.y + a.r.height > 822 || a.r.width < 8 || a.r.height < 8) wrong.push(`${a.n} is outside the page`);
    for (const b of list.slice(i + 1)) if (Math.min(a.r.x + a.r.width, b.r.x + b.r.width) - Math.max(a.r.x, b.r.x) > 0.5 && Math.min(a.r.y + a.r.height, b.r.y + b.r.height) - Math.max(a.r.y, b.r.y) > 0.5) wrong.push(`${a.n} and ${b.n}`);
  });
  expect(wrong).toEqual([]);
  return doc;
}
describe('PDF', () => {
  it('holds the details of the character in boxes that can be changed', async () => {
    const c = { ...quickHero('druid', 'guardian', 5), name: 'Zoë Oakheart', player: 'Sam', alignment: 'Ławful − good', story: { ...quickHero('druid', 'guardian', 5).story, backstory: 'A long tale. '.repeat(200) } }, d = derive(c);
    const doc = await boxes(await heroPdf(c, assets)), form = doc.getForm(), text = (n: string) => form.getTextField(n).getText();
    expect(doc.getTitle()).toBe('Zoë Oakheart, character sheet');
    expect(text('Character name')).toBe('Zoë Oakheart'); expect(text('Player')).toBe('Sam'); expect(text('Alignment')).toMatch(/awful - good$/);
    expect(text('Armour Class')).toBe(String(d.ac.value)); expect(text('Hit point maximum')).toBe(String(d.hpMax.value)); expect(text('Strength score')).toBe(String(d.scores.str.value));
    expect(form.getCheckBox('Stealth: proficient').isChecked()).toBe(d.skills.stealth.rank > 0);
    expect(text('Attack 1 name')).toBe(d.attacks[0].name); expect(text('Equipment')).toContain('Potion of healing');
    expect(text('Spell 1 name')).toBeTruthy(); expect(text('Features 1')).toContain(d.features[0].name.toUpperCase());
    // Text that is too long for its box continues on a page at the end.
    expect(text('Background story')).toContain('See the last page'); expect(text('More text 1')).toContain('A long tale.');
    for (const f of form.getFields()) { expect(f.isReadOnly(), f.getName()).toBe(false); expect(f instanceof PDFTextField || f instanceof PDFCheckBox).toBe(true); }
    form.getTextField('Hit points now').setText('7');
    expect((await PDFDocument.load(await doc.save())).getForm().getTextField('Hit points now').getText()).toBe('7');
  });
  it('has a short version', async () => {
    const c = quickHero('priest', 'holy', 9), [long, short] = await Promise.all([heroPdf(c, assets, true), heroPdf(c, assets, false)]);
    const [a, b] = [await boxes(long), await boxes(short)];
    expect(b.getPageCount()).toBeLessThan(a.getPageCount()); expect(b.getPageCount()).toBeLessThanOrEqual(4);
  });
  it.each([['warrior', 'fury', 1], ['shaman', 'elemental', 20], ['warlock', 'demonology', 20], ['monk', 'brewmaster', 11]])('fits a %s %s of level %i', async (c, s, l) => { await boxes(await heroPdf(quickHero(c, s, l), assets)); });
  it('works for an empty name and for an NPC', async () => {
    await boxes(await heroPdf({ ...quickHero('mage', 'frost', 3), name: '' }, assets, false));
    for (const t of [undefined, ...npcTemplates.slice(0, 4)]) { const n = t ? blankNpc(t) : blankNpc(), form = (await boxes(await npcPdf(n, assets, palette('warrior', undefined, 'light')))).getForm(); expect(form.getTextField('Name').getText() ?? '').toBe(n.name); expect(form.getTextField('Armour Class').getText()).toBe(String(n.ac)); }
  });
});
