import { describe, expect, it } from 'vitest';
import { CLASSES, RACES, SUB_LINE } from '../src/tavern/basics';
import { entries } from '../src/tavern/codex';
import { cutOf, hasCut } from '../src/tavern/Cut';
import { BACKGROUNDS } from '../src/tavern/rules/backgrounds';

describe('the woodcuts', () => {
  it('exist for every class, subclass, race and background', () => {
    const names = [...CLASSES.flatMap((c) => [c.id, ...c.subs.map((s) => `sub-${s.id}`)]), ...RACES.map((r) => r.id), ...BACKGROUNDS.map((b) => `bg-${b.id}`)];
    expect(names.filter((n) => !hasCut(n))).toEqual([]); expect(new Set(names).size).toBe(names.length); expect(names).toHaveLength(12 + 40 + 9 + 14); expect(cutOf('School of Evocation')).toBe('sub-evocation'); expect(cutOf('Something else')).toBeUndefined();
  });
  it('and a short line stand beside every subclass', () => { const ids = CLASSES.flatMap((c) => c.subs.map((s) => s.id)); expect(Object.keys(SUB_LINE).sort()).toEqual([...ids].sort()); });
  it('are the ones that the codex shows', () => { expect(entries().filter((e) => e.cut && !hasCut(e.cut)).map((e) => e.name)).toEqual([]); });
});
