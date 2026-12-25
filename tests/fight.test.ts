import { describe, expect, it } from 'vitest';
import { CLASSES } from '../src/tavern/basics';
import { getThing, THINGS } from '../src/tavern/rules/gear';
import { ICON_NAMES, iconFor } from '../src/tavern/art/icons';
import { attack, attacksOf, calm, cast, costOf, damage, heal, hpNow, left, longRest, nextTurn, readFight, shortRest, slotsOf, spend, takeSlot } from '../src/tavern/rules/fight';
import { RULES } from '../src/tavern/rules/howto';
import { getSpell } from '../src/tavern/rules/magic';
import { EMPTY, type Build } from '../src/tavern/rules/model';
import { FREE, usesOf } from '../src/tavern/rules/uses';
import { fillOpen, work } from '../src/tavern/rules/work';

const base = { str: 14, dex: 14, con: 14, int: 14, wis: 15, cha: 15 }, make = (cls: string, level: number, more: Partial<Build> = {}): Build => ({ ...EMPTY, race: 'human', background: 'sage', base, method: 'own', cls, level, ...more }), uses = (b: Build) => Object.fromEntries(usesOf(b, work(b)).map((u) => [u.id, u]));
describe('powers with a limit', () => {
  it('follow the tables of the book', () => {
    expect([1, 3, 6, 12, 17, 20].map((l) => uses(make('barbarian', l)).rage.max)).toEqual([2, 3, 4, 5, 6, FREE]); expect([2, 6, 18].map((l) => uses(make('cleric', l, { sub: 'life' })).channel.max)).toEqual([1, 2, 3]); expect(uses(make('bard', 4)).inspire).toMatchObject({ max: 3, rest: 'long', cost: 'bonus' }); expect(uses(make('bard', 5)).inspire.rest).toBe('short');
    const p = uses(make('paladin', 6, { sub: 'devotion' })); expect(p.hands).toMatchObject({ max: 30, pool: true }); expect(p.sense.max).toBe(4); expect(p.channel.max).toBe(1); const f = uses(make('fighter', 17, { sub: 'battlemaster' })); expect([f.wind.max, f.surge.max, f.indom.max, f.dice.max]).toEqual([1, 2, 3, 6]); expect(uses(make('monk', 5)).ki.max).toBe(5); expect(uses(make('sorcerer', 1, { sub: 'wild' })).sorcery).toBeUndefined(); expect(uses(make('cleric', 6, { sub: 'life', more: [{ cls: 'paladin', sub: 'devotion', level: 4 }] })).channel.max).toBe(2);
    expect(uses(make('rogue', 5, { race: 'half-orc' })).endure.max).toBe(1); expect(uses(make('rogue', 5, { race: 'tiefling' }))['race.hellish-rebuke']).toMatchObject({ max: 1, rest: 'long' });
  });
  it('have a text, for every class, subclass and level', () => { for (const c of CLASSES) for (const s of c.subs) for (const level of [1, 3, 11, 20]) { const b = fillOpen(make(c.id, level, level >= c.subAt ? { sub: s.id } : {}), () => 0.4), l = usesOf(b, work(b)); expect(new Set(l.map((u) => u.id)).size).toBe(l.length); for (const u of l) expect(u.text.length, `${c.id} ${s.id} ${level} ${u.name}`).toBeGreaterThan(20); } });
});
describe('a fight', () => {
  it('uses a slot and the action for a Fireball, and gives them back', () => {
    const b = make('wizard', 5), w = work(b), s = getSpell('fireball')!; let f = calm(); const slot = () => slotsOf(f, w).find((q) => q.level === 3)!; expect(slot()).toMatchObject({ left: 2, max: 2 }); f = cast(f, s, slot()); expect(f.action).toBe(true); expect(slot().left).toBe(1); f = nextTurn(f); expect(f).toMatchObject({ action: false, round: 2 }); f = cast(f, s, slot()); expect(slot().left).toBe(0); f = takeSlot(f, slot(), -1); expect(slot().left).toBe(1); f = longRest(f, 5); expect(slot().left).toBe(2);
    expect(cast(calm(), getSpell('fly')!, slot()).conc).toBe('fly'); expect(cast(calm(), getSpell('detect-magic')!, undefined, true)).toMatchObject({ action: false, slots: [], conc: 'detect-magic' }); expect([costOf(getSpell('healing-word')!), costOf(getSpell('shield')!), costOf(getSpell('fire-bolt')!), costOf(getSpell('alarm')!)]).toEqual(['bonus', 'reaction', 'action', 'free']);
  });
  it('keeps pact slots apart, and brings them back after a short rest', () => { const b = make('warlock', 3, { sub: 'fiend', more: [{ cls: 'wizard', level: 3 }] }), w = work(b); let f = calm(); const l = () => slotsOf(f, w); expect(l().map((s) => [s.level, !!s.pact, s.max])).toEqual([[1, false, 4], [2, false, 2], [2, true, 2]]); f = takeSlot(f, l()[2]); f = takeSlot(f, l()[0]); f = shortRest(f, usesOf(b, w)); expect(l().map((s) => s.left)).toEqual([3, 2, 2]); });
  it('counts attacks, powers and rests', () => {
    const b = make('fighter', 11, { sub: 'champion' }), w = work(b), u = uses(b); expect(attacksOf(w)).toBe(3); expect(attacksOf(work(make('paladin', 5, { sub: 'devotion' })))).toBe(2); expect(attacksOf(work(make('wizard', 5)))).toBe(1); let f = attack(calm(), 3); expect(f).toMatchObject({ action: true, hits: 2 }); f = attack(attack(f, 3), 3); expect(f.hits).toBe(0); f = spend(f, u.surge); expect(f.action).toBe(false); expect(left(f, u.surge)).toBe(0); f = spend(f, u.indom); f = shortRest(f, Object.values(u)); expect(left(f, u.surge)).toBe(1); expect(left(f, u.indom)).toBe(0);
  });
  it('counts damage, healing and death saves', () => { let f = { ...calm(), temp: 5, conc: 'fly' }; f = damage(f, 8, 20); expect([f.temp, hpNow(f, 20)]).toEqual([0, 17]); f = damage(f, 50, 20); expect(hpNow(f, 20)).toBe(0); expect(f.conc).toBe(''); f = damage(f, 3, 20); expect(f.bad).toBe(1); f = heal(f, 4, 20); expect([hpNow(f, 20), f.bad]).toEqual([4, 0]); expect(hpNow(heal(f, 99, 20), 20)).toBe(20); expect(longRest({ ...calm(), dice: 5, hurt: 9 }, 5)).toMatchObject({ dice: 3, hurt: 0 }); });
  it('reads saved fights safely', () => { const f = { ...calm(), hurt: 4, used: { rage: 1 }, slots: [2, 1], conc: 'fly', states: ['Prone'] }; expect(readFight(JSON.parse(JSON.stringify(f)))).toEqual(f); expect(readFight('x')).toBeNull(); expect(readFight({ hurt: -4, conc: 'no', slots: ['a'], used: { a: NaN } })).toMatchObject({ hurt: 0, conc: '', slots: [0], used: { a: 0 } }); });
  it('knows every basic action, and has a picture for every object', () => { for (const n of ['Dash', 'Disengage', 'Dodge', 'Help', 'Hide', 'Ready', 'Search', 'Use an object', 'Grapple', 'Shove']) expect(RULES.some((r) => r.name === n), n).toBe(true); for (const t of THINGS) expect(ICON_NAMES, t.id).toContain(iconFor(getThing(t.id))); });
});
