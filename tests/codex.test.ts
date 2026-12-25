import { describe, expect, it } from 'vitest';
import { CATS, entries, getEntry, inCat, ponder } from '../src/tavern/codex';

describe('the codex', () => {
  it('has readable entries for everything', () => {
    const all = entries(); expect(new Set(all.map((e) => `${e.cat}/${e.id}`)).size).toBe(all.length); expect(inCat('spells')).toHaveLength(361); expect(inCat('conditions')).toHaveLength(15); expect(inCat('feats')).toHaveLength(42); expect(inCat('classes')).toHaveLength(52);
    for (const e of all) { expect(e.parts.length, e.name).toBeGreaterThan(0); expect(e.parts.every((p) => p.text.length > 3), e.name).toBe(true); expect(e.line.length, e.name).toBeGreaterThan(3); expect(e.page, e.name).toBeGreaterThan(5); expect(e.parts.map((p) => p.text + (p.name ?? '')).join() + e.facts.join(), e.name).not.toMatch(/undefined|NaN|\[object/); for (const l of e.list ?? []) expect(getEntry(l), l).toBeDefined(); }
    for (const c of CATS) expect(inCat(c.id).length, c.id).toBeGreaterThan(8);
  });
  it.each([
    ['How do I heal?', 'Healing'], ['what happens when i die', 'Death saving throw'], ['concentration', 'Concentration'], ['firebal', 'Fireball'], ['can I grab an enemy', 'Grapple'], ['how far can I jump', 'Jumping'], ['two weapon fighting', 'Fighting with two weapons'], ['advantage', 'Advantage and disadvantage'], ['poisoned', 'Poisoned'], ['longsword', 'Longsword'], ['wild shape', 'Druid'], ['sneak attack', 'Rogue'], ['how do i level up', 'Going up a level'], ['long rest', 'Long rest'], ['crit', 'Critical hit'], ['magic misile', 'Magic Missile'], ['multiclass', 'More than one class'], ['tiefling', 'Tiefling'], ['what is a bonus action', 'Bonus action'], ['How much can I carry?', 'Carrying and lifting'], ['selling loot', 'Selling things'], ['opportunity attack', 'Opportunity attack'], ['how do I run away safely', 'Disengage'],
  ])('ponders “%s”', (q, name) => { expect(ponder(q).slice(0, 3).map((f) => f.entry.name), q).toContain(name); });
  it('answers a question with a rule first', () => { for (const [q, n] of [['How do I heal?', 'Healing'], ['What can I do on my turn?', 'Your turn'], ['What happens when I fall to 0 hit points?', 'Falling to 0 hit points'], ['How far can I jump?', 'Jumping']]) expect(ponder(q)[0].entry.name, q).toBe(n); });
  it('finds groups of entries', () => { const l = ponder('wizard fire spell level 3', 10).map((f) => f.entry.name); expect(l).toContain('Fireball'); expect(ponder('healing spells for a cleric', 24).map((f) => f.entry.name)).toContain('Cure Wounds'); expect(ponder('???')).toEqual([]); expect(ponder('zzzzqqq')).toEqual([]); });
});
