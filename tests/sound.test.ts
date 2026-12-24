import { describe, expect, it } from 'vitest';
import { DESIGNS, type Look } from '../src/dice/looks';
import { LAND, plan, TOTAL } from '../src/dice/plan';
import { make, order, RECIPES, strengthOf, type Name } from '../src/sound/recipes';
import { knocks } from '../src/sound/rolling';
import { loudness, type Sound } from '../src/sound/synth';

const RATE = 24_000, names = Object.keys(RECIPES) as Name[], types = Object.keys(DESIGNS) as Exclude<Look, 'plain'>[];
const top = (s: Sound) => [s.left, s.right].reduce((a, x) => x.reduce((b, v) => Math.max(b, Math.abs(v)), a), 0);
const all = new Map(names.map((n) => [n, make(order(n), RATE)]));
/** How much of the sound is higher than about 3000 hertz, from 0 to 1. */
const bright = (s: Sound) => { let low = 0, high = 0, sum = 0; for (const v of s.left) { low += (v - low) * 0.54; high += (v - low) ** 2; sum += v * v; } return high / sum; };

describe('sounds', () => {
  it('has a sound for every damage type, for healing and for temporary hit points', () => { for (const t of types) expect(RECIPES[t], t).toBeDefined(); });
  it.each(names)('%s is clean: it is not too loud, and it starts and ends softly', (n) => {
    const s = all.get(n)!, size = s.left.length;
    expect(s.left.every(Number.isFinite) && s.right.every(Number.isFinite)).toBe(true);
    expect(top(s)).toBeLessThan(0.96); expect(top(s)).toBeGreaterThan(0.03);
    expect(size / RATE).toBeLessThan(2.7);
    for (const x of [s.left, s.right]) { expect(Math.abs(x[0])).toBeLessThan(0.02); expect(Math.abs(x[size - 1])).toBeLessThan(0.001); }
    expect(Math.abs(loudness(s) - RECIPES[n].level)).toBeLessThan(1.5);
  });
  it('makes the same sound every time, and a different sound for each name', () => {
    expect(make(order('acid'), RATE).left).toEqual(all.get('acid')!.left);
    expect(new Set(names.map((n) => all.get(n)!.left.slice(400, 440).join())).size).toBe(names.length);
    expect(make(order('page', 0.5, false, 1), RATE).left).not.toEqual(all.get('page')!.left);
  });
  it('is louder for more damage, and loudest for a critical hit', () => {
    for (const t of types) { const [a, b, c] = [order(t, 0), order(t, 1), order(t, 1, true)].map((o) => loudness(make(o, RATE))); expect(b, t).toBeGreaterThan(a + 3); expect(c, t).toBeGreaterThan(b); }
    expect(strengthOf(1)).toBe(0); expect(strengthOf(30)).toBeGreaterThan(strengthOf(8)); expect(strengthOf(500)).toBe(1);
  });
  it('has a very soft page, and no sound is more than twice as loud as another damage type', () => {
    const loud = types.map((t) => loudness(all.get(t)!));
    expect(Math.max(...loud) - Math.min(...loud)).toBeLessThan(6); expect(loudness(all.get('page')!)).toBeLessThan(Math.min(...loud) - 10);
  });
  it('sounds like its damage type: acid fizzes, and thunder and stones are deep', () => {
    const b = Object.fromEntries(types.map((t) => [t, bright(all.get(t)!)]));
    for (const deep of ['thunder', 'bludgeoning', 'force', 'necrotic']) { expect(b.acid, deep).toBeGreaterThan(b[deep]); expect(b.lightning, deep).toBeGreaterThan(b[deep]); }
  });
});
describe('the clicks of the dice', () => {
  it.each([[1, 4], [1, 6], [1, 8], [1, 10], [1, 12], [1, 20], [2, 20], [8, 6], [55, 6]])('%id%i clicks until the dice lie still', (n, sides) => {
    const list = knocks(plan(Array.from({ length: n }, (_, i) => ({ sides, value: 1 + (i % sides) })), 366, 190)), early = list.filter((k) => k.at < 1).length, late = list.filter((k) => k.at >= 2 && k.at < 3).length;
    expect(list.length).toBeGreaterThan(12); expect(list.length).toBeLessThanOrEqual(160);
    expect(list[0].at).toBeLessThan(0.3); expect(list.at(-1)!.at).toBeLessThanOrEqual(TOTAL + 0.1);
    // They slow down, and one of them comes when the dice land.
    expect(early).toBeGreaterThan(late); expect(late).toBeGreaterThan(0); expect(list.some((k) => Math.abs(k.at - LAND) < 0.13)).toBe(true);
    for (const k of list) { expect(k.force).toBeGreaterThan(0); expect(k.force).toBeLessThanOrEqual(1.25); expect(Math.abs(k.side)).toBeLessThanOrEqual(1); }
  });
});
