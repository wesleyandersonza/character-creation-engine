import { describe, expect, it } from 'vitest';
import { blankCharacter, PRESET, PRESET_TEXT, readEntry, usesPreset, type Character } from '../src/rules/character';
import { CLASSES, getClass } from '../src/rules/classes';
import { derive, LIMIT } from '../src/rules/engine';
import { FEATS } from '../src/rules/feats';
import { GLOSSARY } from '../src/rules/glossary';
import { fillImprovements, fillRaceBonus, moveLost, pickSpells, quickHero, suggestedScores, takePreset } from '../src/rules/quick';
import { RACES } from '../src/rules/races';
import { todo } from '../src/rules/todo';
import { ABILITIES, type Ability } from '../src/rules/types';

const rank = (c: Character) => [...ABILITIES].sort((a, b) => c.base[b] - c.base[a]);
const wasted = (c: Character) => ABILITIES.filter((a) => derive(c).scores[a].parts.some((p) => p.label === LIMIT));
/** A character from the time when the app used the usual numbers. */
const before = (c: Character): Character => fillImprovements({ ...c, asi: {}, base: Object.fromEntries(ABILITIES.map((a) => [a, [15, 14, 13, 12, 10, 8][PRESET.indexOf(c.base[a])]])) as Record<Ability, number> });

describe('the starting scores of this one-shot', () => {
  it('are the numbers of the Game Master', () => {
    expect(PRESET).toEqual([18, 16, 14, 12, 10, 8]);
    expect(PRESET_TEXT).toBe('18, 16, 14, 12, 10 and 8'); expect(GLOSSARY['starting-scores'].what).toContain(PRESET_TEXT);
  });
  it('go to every new character, and the most useful ability of the class gets the highest one', () => {
    expect(usesPreset(blankCharacter().base)).toBe(true);
    for (const { id, quick } of CLASSES) { const s = suggestedScores(id); expect(quick.map((a) => s[a]), id).toEqual(PRESET); expect(quickHero(id, undefined, 1).base).toEqual(s); }
  });
  it('get the bonus of the race, and no automatic character loses a point above 20', () => {
    const human = quickHero('warrior', undefined, 1, 'human'), d = derive(human);
    expect(ABILITIES.reduce((n, a) => n + d.scores[a].value, 0)).toBeGreaterThan(PRESET.reduce((n, x) => n + x, 0));
    for (const c of CLASSES) for (const r of RACES) for (const level of [1, 4, 8, 12, 20]) expect(wasted(quickHero(c.id, undefined, level, r.id)), `${r.id} ${c.id} ${level}`).toEqual([]);
  });
});
describe('the limit of 20', () => {
  it('is explained when a player puts points on an ability that is already there', () => {
    // A race that brings Strength to 20 at level 1.
    const race = RACES.find((r) => derive(quickHero('warrior', undefined, 1, r.id)).scores.str.value === 20)!.id, c = quickHero('warrior', 'arms', 4, race), key = Object.keys(c.asi)[0]; expect(derive(c).scores.str.value).toBe(20); expect(derive(c).lost).toEqual([]);
    const two = derive({ ...c, asi: { [key]: { kind: 'asi', a: 'str', b: 'str' } } }), one = derive({ ...c, asi: { [key]: { kind: 'asi', a: 'str', b: 'con' } } });
    expect(two.scores.str.value).toBe(20); expect(two.lost).toEqual(['Strength cannot go above 20, so 2 points are lost.']); expect(two.warnings.join()).toContain(two.lost[0]);
    expect(one.lost).toEqual(['Strength cannot go above 20, so 1 point is lost.']);
  });
  it('moves lost points to another ability, and leaves everything else alone', () => {
    const race = RACES.find((r) => derive(quickHero('warrior', undefined, 1, r.id)).scores.str.value === 20)!.id, c = quickHero('warrior', 'arms', 8, race), [first, second] = Object.keys(c.asi);
    const bad: Character = { ...c, asi: { [first]: { kind: 'asi', a: 'dex', b: 'dex' }, [second]: { kind: 'asi', a: 'str', b: 'str' } } }, good = moveLost(bad);
    expect(derive(bad).lost).toHaveLength(1); expect(derive(good).lost).toEqual([]); expect(good.asi[first]).toEqual(bad.asi[first]); expect(good.base).toEqual(bad.base);
    // An open improvement stays open, and a feat with its own bonus uses another ability if it can.
    const { [first]: _open, ...rest } = bad.asi; expect(Object.keys(moveLost({ ...bad, asi: rest }).asi)).toEqual([second]);
    const feat = FEATS.find((f) => f.ability?.includes('str') && f.ability.length > 1)!, f = { ...c, asi: { [first]: { kind: 'feat' as const, feat: feat.id, featAbility: 'str' as const } } };
    expect(derive(f).lost).toHaveLength(1); expect(derive(moveLost(f)).lost).toEqual([]); expect(moveLost(f).asi[first].feat).toBe(feat.id);
    expect(moveLost(c)).toEqual(c);
  });
});
describe('a character with other numbers', () => {
  const all = CLASSES.flatMap((c) => c.subclasses.flatMap((s) => [3, 8, 20].map((level) => before(quickHero(c.id, s.id, level)))));
  it('of any race loses no point when it changes', () => {
    for (const r of RACES) for (const s of r.subraces.length ? r.subraces : [undefined]) for (const { id } of CLASSES) {
      const c = fillImprovements(fillRaceBonus({ ...quickHero(id, undefined, 8, r.id), subrace: s?.id, raceBonus: [], asi: {} })), n = takePreset(before(c));
      expect(wasted(c), `${r.id} ${s?.id} ${id}`).toEqual([]); expect(wasted(n), `${r.id} ${s?.id} ${id}, changed`).toEqual([]);
    }
  });
  it('is noticed', () => { for (const c of all) expect(usesPreset(c.base)).toBe(false); });
  it('changes to the new numbers, and its abilities keep their order', () => {
    for (const c of all) {
      const n = takePreset(c), at = `${c.classes[0].id}/${c.classes[0].sub} ${c.classes[0].level}`;
      expect(usesPreset(n.base), at).toBe(true); expect(rank(n), at).toEqual(rank(c));
      // Every improvement still counts, and nothing is left to choose.
      expect(wasted(n), at).toEqual([]); expect(Object.keys(n.asi).sort(), at).toEqual(Object.keys(c.asi).sort());
      expect(todo(c, derive(c)), at).toEqual([]); expect(todo(n, derive(n)), at).toEqual([]);
      for (const s of c.spells) expect(n.spells, at).toContainEqual(s);
      expect(takePreset(n), at).toEqual(n);
    }
  });
  it('gets no second spell of the same high level when the app chooses again', () => { const c = quickHero('warlock', 'affliction', 20); expect(pickSpells(c).spells).toEqual(c.spells); });
  it('keeps what the player left open, and feats stay', () => {
    const c = before(quickHero('warrior', 'arms', 8, 'orc')), [first, second] = Object.keys(c.asi);
    const { [second]: _open, ...rest } = c.asi, n = takePreset({ ...c, asi: { ...rest, [first]: { kind: 'feat', feat: 'tough' } } });
    expect(n.asi).toEqual({ [first]: { kind: 'feat', feat: 'tough' } });
  });
  it('keeps full hit points full, and does not heal a wound', () => {
    const c = before(quickHero('monk', 'brewmaster', 5)), max = derive(c).hpMax.value;
    expect(takePreset({ ...c, hp: max }).hp).toBeNull(); expect(takePreset({ ...c, hp: 7 }).hp).toBe(7); expect(takePreset(c).hp).toBeNull();
  });
  it('uses the order of the class for equal numbers', () => {
    const c: Character = { ...quickHero('mage', 'fire', 3), method: 'manual', base: { str: 12, dex: 12, con: 12, int: 12, wis: 12, cha: 12 } }, n = takePreset(c);
    expect(n.base).toEqual(suggestedScores('mage')); expect(n.method).toBe('array'); expect(n.base[getClass('mage').quick[0]]).toBe(18);
  });
  it('still opens when it was made with points', () => {
    const c = JSON.parse(JSON.stringify(quickHero('rogue', 'outlaw', 2))), read = readEntry({ ...c, method: 'buy', base: { str: 8, dex: 15, con: 15, int: 8, wis: 8, cha: 15 } }) as Character;
    expect(read.method).toBe('array'); expect(read.base.dex).toBe(15); expect(usesPreset(read.base)).toBe(false);
    expect((readEntry({ ...c, method: 'manual' }) as Character).method).toBe('manual');
  });
});
