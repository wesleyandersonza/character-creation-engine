import { describe, expect, it } from 'vitest';
import { CLASSES } from '../src/tavern/basics';
import { colourOf, THEMES, themeOfClass, type Theme } from '../src/tavern/game/colours';
import { ask, isDone } from '../src/tavern/game/quiz';

describe('the colours of the answers', () => {
  it('give every class exactly one theme', () => { expect(Object.values(THEMES).flatMap((t) => t.classes).sort()).toEqual(CLASSES.map((c) => c.id).sort()); });
  it('begin with grey, and follow the first answer', () => {
    expect(colourOf('a', [])).toBeUndefined();
    expect([0, 1, 2, 3].map((i) => colourOf('a', [i])!.theme)).toEqual(['red', 'blue', 'green', 'violet']);
  });
  it('become stronger with every answer, and end with the theme of the class', () => {
    const seen = new Set<Theme>();
    for (let n = 0; n < 300; n++) {
      const seed = `s${n}`, l: number[] = []; let old = 0;
      while (!isDone(ask(seed, l))) { const q = ask(seed, l).at(-1)!.q; l.push((n * 7 + l.length * 5 + (n >> 2)) % q.answers.length); const c = colourOf(seed, l)!; expect(c.strength).toBeGreaterThan(old); old = c.strength; seen.add(c.theme); }
      expect(old).toBeCloseTo(1); const hero = ask(seed, l).find((x) => x.q.id === 'hero')!; expect(colourOf(seed, l)!.theme).toBe(themeOfClass(hero.q.answers[hero.at].gives!));
    }
    expect(seen.size).toBe(5);
  });
});
