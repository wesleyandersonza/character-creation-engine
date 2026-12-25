import { readFileSync } from 'node:fs';
import { PDFDocument } from 'pdf-lib';
import { beforeAll, describe, expect, it, vi } from 'vitest';

const store = new Map<string, string>();
vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k), key: (i: number) => [...store.keys()][i] ?? null, get length() { return store.size; } });
let S: typeof import('../src/tavern/store'), F: typeof import('../src/tavern/files'), P: typeof import('../src/tavern/pdf'), D: typeof import('../src/tavern/art/decor');
beforeAll(async () => { S = await import('../src/tavern/store'); F = await import('../src/tavern/files'); P = await import('../src/tavern/pdf'); D = await import('../src/tavern/art/decor'); });
const font = (n: string) => new Uint8Array(readFileSync(`node_modules/@fontsource/${n}.woff`));

describe('campaign files', () => {
  it('read the text of a Game Master', () => {
    const c = F.readContext('# A note\nName: Salt and Storm\nDM: Thandi\nStarting level: 3\nStory: The ship sails at dawn.\nName: this line belongs to the story\n')!;
    expect(c).toEqual({ name: 'Salt and Storm', gm: 'Thandi', level: 3, decor: 'harbour', story: 'The ship sails at dawn.\nName: this line belongs to the story' });
    expect(F.readContext('Name: A\nDecor: the old crypt\nStory: A king in a castle.')!.decor).toBe('crypt');
  });
  it('read JSON and free text, and refuse everything else', () => {
    expect(F.readContext('{"campaign":{"name":"Greenwood","level":5,"story":"Elves in the forest"}}')).toMatchObject({ name: 'Greenwood', level: 5, decor: 'forest' });
    expect(F.readContext('Ghosts walk in the old crypt.', 'the_long-night.txt')).toMatchObject({ name: 'the long night', decor: 'crypt', story: 'Ghosts walk in the old crypt.' });
    expect(F.readContext('{"a":1}')).toBeNull(); expect(F.readContext('{broken')).toBeNull(); expect(F.readContext('')).toBeNull(); expect(F.readContext(F.writeContext(), 'empty-campaign.txt')).toBeNull();
  });
  it('come back the same after saving', () => { const c = { name: 'Winter Road', gm: 'Sam', level: 4, decor: 'castle' as const, story: 'Line one.\nLine two: more.' }; expect(F.readContext(F.writeContext(c))).toEqual(c); });
  it('update a floor, or build a new one', () => {
    const a = S.takeNews({ name: 'Salt', story: 'One', decor: 'harbour', level: 2 }); expect(a.fresh).toBe(true); expect(a.campaign.who).toBeGreaterThan(0); expect(S.newDraft('guess', a.campaign.id).level).toBe(2);
    const b = S.takeNews({ name: ' salt ', story: 'Two', decor: 'crypt' }); expect(b.fresh).toBe(false); expect(b.campaign).toMatchObject({ id: a.campaign.id, story: 'Two', decor: 'crypt', level: 2 }); expect(S.undo()).toBe(true); expect(S.getState().campaigns[0].story).toBe('One');
  });
  it('find a decor in words, and stay with the tavern without a sign', () => { expect(D.decorFor('The pirates of the coast')).toBe('harbour'); expect(D.decorFor('Something else')).toBe('tavern'); });
  it('give the first floors different barkeepers', () => { const l = Array.from({ length: 8 }, (_, i) => S.addCampaign(`C${i}`).who); expect(new Set(l).size).toBeGreaterThanOrEqual(8); });
  it('still read a campaign from an older version', () => { expect(S.readCampaign({ id: 'c1', name: 'Old', made: 1 })).toMatchObject({ decor: 'tavern', level: 1, story: '', gm: '' }); });
});
describe('the PDF for the Game Master', () => {
  it.each([['wizard', 'evocation', 9, 'elf/high'], ['fighter', 'champion', 1, 'half-orc'], ['cleric', 'life', 20, 'dwarf/hill']])('can be changed, and gives the %s back', async (cls, sub, level, race) => {
    const { fillOpen, kitOf } = await import('../src/tavern/rules/work'), { EMPTY } = await import('../src/tavern/rules/model');
    const d = fillOpen({ ...EMPTY, race, cls, sub, level }), h = S.addHero({ ...d, ...kitOf(d), name: 'Zoë Nkosi', campaign: S.getState().campaigns[0].id });
    const bytes = await P.makeSheet(h, S.getState().campaigns[0], S.toFile([h]), { body: font('atkinson-hyperlegible/files/atkinson-hyperlegible-latin-400-normal'), bold: font('atkinson-hyperlegible/files/atkinson-hyperlegible-latin-700-normal'), head: font('almendra/files/almendra-latin-700-normal') });
    const doc = await PDFDocument.load(bytes), form = doc.getForm(); expect(form.getTextField('Name').getText()).toBe('Zoë Nkosi'); expect(doc.getPageCount()).toBeGreaterThanOrEqual(3); expect(doc.getCreator()).toBe('Character Creation Engine');
    form.getTextField('Flaw').setText('I talk too much.'); form.getTextField('Name').setText('Zoë the Brave');
    const back = JSON.parse((await P.readSheet(await doc.save()))!); expect(back.heroes[0]).toMatchObject({ id: h.id, cls, level, race, flaw: 'I talk too much.', name: 'Zoë the Brave' }); expect(S.readHero(back.heroes[0])!.picks).toEqual(h.picks);
    if (process.env.PDF_OUT) (await import('node:fs')).writeFileSync(`${process.env.PDF_OUT}/${cls}.pdf`, bytes);
  });
  it('shows all classes of a character with more than one', async () => {
    const { fillOpen, kitOf } = await import('../src/tavern/rules/work'), { EMPTY } = await import('../src/tavern/rules/model'); const d = fillOpen({ ...EMPTY, race: 'half-elf', cls: 'paladin', sub: 'devotion', level: 6, more: [{ cls: 'warlock', sub: 'fiend', level: 3 }] }), h = S.addHero({ ...d, ...kitOf(d), name: 'Mira' });
    const bytes = await P.makeSheet(h, undefined, S.toFile([h]), { body: font('atkinson-hyperlegible/files/atkinson-hyperlegible-latin-400-normal'), bold: font('atkinson-hyperlegible/files/atkinson-hyperlegible-latin-700-normal'), head: font('almendra/files/almendra-latin-700-normal') }), form = (await PDFDocument.load(bytes)).getForm();
    expect(form.getTextField('Class and level').getText()).toBe('Paladin 6 / Warlock 3'); expect(form.getTextField('Hit Dice').getText()).toBe('6d10 + 3d8'); expect(form.getTextField('Slots of level 1').getText()).toBe('4'); expect(form.getTextField('Slots of level 2').getText()).toBe('4'); expect(S.readHero(JSON.parse((await P.readSheet(bytes))!).heroes[0])!.more).toEqual(h.more);
    if (process.env.PDF_OUT) (await import('node:fs')).writeFileSync(`${process.env.PDF_OUT}/multi.pdf`, bytes);
  });
  it('says no to another PDF', async () => { const d = await PDFDocument.create(); d.addPage(); expect(await P.readSheet(await d.save())).toBeNull(); });
});
