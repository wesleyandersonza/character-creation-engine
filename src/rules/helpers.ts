import type { Feature, Fx, Kind, Uses } from './types';

/** Shorthand for a feature: level, page, name, how it is used, what it does. */
export function f(
  level: number,
  page: number,
  name: string,
  kind: Kind,
  text: string,
  extra: { uses?: Uses; fx?: Fx; cost?: string } = {},
): Feature {
  return { level, page, name, kind, text, ...extra };
}

/** A value that changes at certain levels: step({ 1: 2, 5: 3 }) gives 2 until level 5, then 3. */
export function step<T>(table: Record<number, T>, before: T): (level: number) => T {
  const keys = Object.keys(table).map(Number).sort((a, b) => a - b);
  return (level) => {
    let out = before;
    for (const k of keys) if (level >= k) out = table[k];
    return out;
  };
}
/** Same as step, for numbers, starting from 0. */
export const steps = (table: Record<number, number>) => step(table, 0);

const FULL = [
  [2], [3], [4, 2], [4, 3], [4, 3, 2], [4, 3, 3], [4, 3, 3, 1], [4, 3, 3, 2], [4, 3, 3, 3, 1], [4, 3, 3, 3, 2],
  [4, 3, 3, 3, 2, 1], [4, 3, 3, 3, 2, 1], [4, 3, 3, 3, 2, 1, 1], [4, 3, 3, 3, 2, 1, 1], [4, 3, 3, 3, 2, 1, 1, 1],
  [4, 3, 3, 3, 2, 1, 1, 1], [4, 3, 3, 3, 2, 1, 1, 1, 1], [4, 3, 3, 3, 3, 1, 1, 1, 1], [4, 3, 3, 3, 3, 2, 1, 1, 1],
  [4, 3, 3, 3, 3, 2, 2, 1, 1],
];
export const fullSlots = (level: number): number[] => (level < 1 ? [] : FULL[Math.min(level, 20) - 1]);
/** Half casters: no slots at level 1, then the full table at half level, rounded up. */
export const halfSlots = (level: number): number[] => (level < 2 ? [] : fullSlots(Math.ceil(level / 2)));
/** Shadow magic: every slot has the same level. */
export const pactSlots = (count: (l: number) => number, slotLevel: (l: number) => number) => (level: number) => {
  const out = new Array(slotLevel(level)).fill(0);
  if (out.length) out[out.length - 1] = count(level);
  return out;
};

export const ASI_TEXT =
  'You may raise one ability score by 2, or raise two ability scores by 1 each. A score cannot go above 20 this way. If your Game Master (GM) uses feats, you may take a feat instead.';
