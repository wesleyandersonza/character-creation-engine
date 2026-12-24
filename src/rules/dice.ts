export type Mode = 'normal' | 'adv' | 'dis';
export interface Roll { id: number; label: string; total: number; detail: string; d20?: number; dice?: number[]; note?: string; crit?: 'hit' | 'miss'; /** Every die of the roll. */ set: { sides: number; value: number; /** It does not count. */ out?: boolean }[] }
let next = 1;
export function die(sides: number): number {
  const max = Math.floor(0x100000000 / sides) * sides;
  const buf = new Uint32Array(1);
  do crypto.getRandomValues(buf); while (buf[0] >= max);
  return (buf[0] % sides) + 1;
}
export function rollD20(label: string, bonus: number, mode: Mode = 'normal'): Roll {
  const a = die(20), b = mode === 'normal' ? a : die(20);
  const d20 = mode === 'adv' ? Math.max(a, b) : mode === 'dis' ? Math.min(a, b) : a;
  const shown = mode === 'normal' ? `d20 (${a})` : `${mode === 'adv' ? 'higher' : 'lower'} of ${a} and ${b}`;
  return {
    id: next++, label, total: d20 + bonus, d20, detail: `${shown}${bonus ? ` ${bonus > 0 ? '+' : '−'} ${Math.abs(bonus)}` : ''}`,
    crit: d20 === 20 ? 'hit' : d20 === 1 ? 'miss' : undefined, set: mode === 'normal' ? [{ sides: 20, value: a }] : [{ sides: 20, value: a, out: a !== d20 }, { sides: 20, value: b, out: a === d20 }],
  };
}
/** Rolls text such as "2d6+3" or "5". A critical hit rolls the dice twice. */
export function rollDice(label: string, text: string, critical = false): Roll {
  let total = 0;
  const seen: number[] = [], words: string[] = [], set: Roll['set'] = [];
  for (const [, sign, n, s, flat] of text.replace(/\s/g, '').replace(/−/g, '-').matchAll(/([+-]?)(?:(\d*)d(\d+)|(\d+))/g)) {
    const m = sign === '-' ? -1 : 1;
    if (s) {
      const count = Math.min(100, Number(n || 1) * (critical ? 2 : 1));
      const rolls = Array.from({ length: count }, () => die(Number(s)));
      seen.push(...rolls); set.push(...rolls.map((value) => ({ sides: Number(s), value }))); total += m * rolls.reduce((a, b) => a + b, 0);
      words.push(`${count}d${s} (${rolls.join(' + ')})`);
    } else { total += m * Number(flat); words.push(`${m < 0 ? '−' : '+'} ${flat}`); }
  }
  return { id: next++, label, total: Math.max(0, total), detail: words.join(' ').replace(/^\+ /, ''), dice: seen, set };
}
