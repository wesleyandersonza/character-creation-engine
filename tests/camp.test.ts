import { describe, expect, it } from 'vitest';
import { LINES, order, RETURN, TALK, WAITING } from '../src/ui/camp-art';

describe('the conversations at the camp', () => {
  const all = [...TALK, ...WAITING, ...Object.values(RETURN)], lines = [...all.flat().map(([, t]) => t), ...LINES.gm, ...LINES.pc];
  it('has enough of them for a long stay, and each one is different', () => {
    expect(TALK.length + WAITING.length).toBeGreaterThanOrEqual(45);
    expect(new Set(all.map((t) => JSON.stringify(t))).size).toBe(all.length);
  });
  it('has short lines in plain words', () => { for (const t of lines) { expect(t.length, t).toBeLessThanOrEqual(44); expect(t, t).toMatch(/[.!?]$/); expect(t, t).not.toMatch(/[\u2013\u2014]|noon/i); } });
  it('plays each conversation once before one comes again, and every third one is about the person who waits', () => {
    for (let i = 0; i < 20; i++) {
      const list = order(TALK); expect(new Set(list).size).toBe(TALK.length + WAITING.length); expect(list).toHaveLength(TALK.length + WAITING.length);
      expect(list.flatMap((t, k) => (WAITING.includes(t) ? [k] : []))).toEqual(WAITING.map((_, k) => 2 + 3 * k));
    }
  });
  it('does not play the same conversation twice in a row', () => { for (const last of TALK) for (let i = 0; i < 10; i++) expect(order(TALK, last)[0]).not.toBe(last); });
});
