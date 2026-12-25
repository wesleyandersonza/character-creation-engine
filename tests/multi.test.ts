import { describe, expect, it } from 'vitest';
import { CLASSES, getClass } from '../src/tavern/basics';
import { lineOf } from '../src/tavern/names';
import { EMPTY, type Build } from '../src/tavern/rules/model';
import { classLine, levelIn, needText, tidy, totalOf, whyNot } from '../src/tavern/rules/multi';
import { fillOpen, kitOf, scoresNow, work } from '../src/tavern/rules/work';

const base = { str: 14, dex: 14, con: 14, int: 14, wis: 14, cha: 14 };
const make = (cls: string, level: number, more: Build['more'], extra: Partial<Build> = {}): Build => ({ ...EMPTY, race: 'human', background: 'sage', base, method: 'own', cls, level, more, ...extra });
describe('more than one class', () => {
  it('follows the example of the book: ranger 4 and wizard 3', () => {
    const w = work(make('ranger', 4, [{ cls: 'wizard', sub: 'evocation', level: 3 }], { sub: 'hunter' })); expect(w.prof).toBe(3); expect(w.slots).toEqual([4, 3, 2]);
    const [r, z] = w.magics.map((m) => m.magic); expect([r.known, r.max]).toEqual([3, 1]); expect([z.cantrips, z.book, z.max]).toEqual([3, 10, 2]); // Intelligence 15 gives +2, so 2 + 3 spells.
    expect(z.prepared).toBe(5); expect(w.casts.map((c) => c.dc.value)).toEqual([13, 13]);
  });
  it('adds the hit points of each class: fighter 3 and rogue 2', () => { const w = work(make('fighter', 3, [{ cls: 'rogue', level: 2 }])); expect(w.hp.value).toBe(10 + 2 + 2 * (6 + 2) + 2 * (5 + 2)); expect(w.prof).toBe(3); expect(w.table).toContainEqual(['Sneak Attack', '1d6']); expect(w.saveProf.sort()).toEqual(['con', 'str']); });
  it('gives only the proficiencies of a second class', () => { const a = work(make('wizard', 1, [{ cls: 'fighter', level: 1 }])); expect([...a.armor].sort()).toEqual(['Light', 'Medium', 'Shield']); expect(a.weapons.has('Martial')).toBe(true); expect(a.saveProf.sort()).toEqual(['int', 'wis']); const b = work(make('fighter', 1, [{ cls: 'wizard', level: 1 }])); expect(b.armor.has('Heavy')).toBe(true); const c = work(make('wizard', 1, [{ cls: 'rogue', level: 1 }])); expect(c.tools.has('thieves-tools')).toBe(true); expect(c.choices.find((q) => q.id === 'rogue:class.skill')?.count).toBe(1); });
  it('keeps the pact slots apart, and uses the table of the only other class', () => { const w = work(make('warlock', 3, [{ cls: 'paladin', level: 2 }], { sub: 'fiend' })); expect(w.slots).toEqual([2]); expect(w.magics.find((m) => m.cls === 'warlock')!.magic.slots).toEqual([0, 2]); expect(work(make('fighter', 5, [{ cls: 'wizard', level: 5 }], { sub: 'champion' })).slots).toEqual([4, 3, 2]); expect(work(make('fighter', 7, [{ cls: 'wizard', level: 5 }], { sub: 'eldritch' })).slots).toEqual([4, 3, 3, 1]); });
  it('does not use Unarmoured Defence two times, and counts the improvements of each class', () => {
    const w = work(make('monk', 1, [{ cls: 'barbarian', level: 1 }], { base: { ...base, con: 18, wis: 10 } })); expect(w.ac.value).toBe(12); // Dexterity 15 and Wisdom 11
    const b = make('fighter', 4, [{ cls: 'rogue', level: 4 }]), ids = work(b).choices.map((c) => c.id); expect(ids).toContain('asi.4'); expect(ids).toContain('rogue:asi.4'); expect(work({ ...b, picks: { 'rogue:asi.4': ['2'], 'rogue:asi.4.a': ['dex'] } }).score.dex.value).toBe(17); expect(work(make('fighter', 3, [{ cls: 'rogue', level: 3 }])).choices.some((c) => c.id.includes('asi'))).toBe(false);
  });
  it('checks the scores of the old and the new class, and level 20', () => {
    const low = { ...base, int: 10, str: 10, dex: 13 }, b = make('fighter', 2, []), s = (x: typeof base) => scoresNow({ ...b, base: { ...x } }); expect(whyNot('wizard', b, s(low))).toBe('needs Intelligence 13'); expect(whyNot('rogue', b, s(low))).toBeUndefined(); expect(whyNot('rogue', make('wizard', 2, []), s(low))).toContain('wizard needs Intelligence 13'); expect(whyNot('rogue', make('fighter', 20, []), s(base))).toContain('level 20'); expect(needText('fighter')).toBe('Strength or Dexterity 13'); expect(needText('monk')).toBe('Dexterity and Wisdom 13');
  });
  it('puts levels in the right class, and keeps the list clean', () => { let b = make('fighter', 2, []); b = { ...b, ...levelIn(b, 'rogue') }; b = { ...b, ...levelIn(b, 'rogue') }; b = { ...b, ...levelIn(b, 'fighter') }; expect(classLine(b)).toBe('Fighter 3, Rogue 2'); expect(totalOf(b)).toBe(5); expect(lineOf({ ...b, sub: 'champion' })).toBe('Human, level 5 (Fighter 3, Rogue 2), Champion'); expect(tidy('fighter', 18, [{ cls: 'fighter', level: 1 }, { cls: 'rogue', level: 9 }, { cls: 'bard', level: 1 }, { cls: 'x', level: 1 }])).toEqual([{ cls: 'rogue', level: 2 }]); });
  it('lets the barkeep complete every pair of classes, and a saved character stays the same', async () => {
    const { readHero } = await import('../src/tavern/store');
    CLASSES.forEach((a, i) => CLASSES.forEach((c, j) => { if (a === c) return; const la = 1 + ((i * 3 + j) % 9), lc = 1 + ((j * 5 + i) % 9), b = fillOpen(make(a.id, la, [{ cls: c.id, level: lc }]), () => ((i * 7 + j * 3) % 10) / 10), w = work(b), n = `${a.id} ${la}, ${c.id} ${lc}`; expect(w.todo, n).toEqual([]); expect(!!b.more[0].sub, n).toBe(lc >= getClass(c.id)!.subAt); const h = { ...b, ...kitOf(b), id: 'x', name: 'A' }, back = readHero(JSON.parse(JSON.stringify(h)))!; expect(work(back).hp.value, n).toBe(w.hp.value); expect(back.picks, n).toEqual(b.picks); expect([...work(back).spells.keys()], n).toEqual([...w.spells.keys()]); }));
  });
  it('leaves characters with one class as they were', async () => { const { readHero } = await import('../src/tavern/store'); expect(readHero({ id: 'a', race: 'human', cls: 'bard', level: 3 })!.more).toEqual([]); });
});
