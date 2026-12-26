import { expect, it } from 'vitest';
import { getClass } from '../src/tavern/basics';
import { ask, QUESTIONS } from '../src/tavern/game/quiz';

/** Plays 500 games with answers by chance. Every sentence of the barkeep must be complete. */
it('never leaves a gap in a sentence', () => {
  let x = 11; const rnd = () => { x = (x * 16807) % 2147483647; return x / 2147483647; };
  for (let k = 0; k < 500; k++) { const a: number[] = []; for (let i = 0; i < QUESTIONS; i++) { const { q } = ask(`sim${k}`, a).at(-1)!; for (const s of [q.title, q.ask, ...q.answers.flatMap((v) => [v.short, v.text, v.reply])]) { expect(s, q.id).toBeTruthy(); expect(s).not.toMatch(/undefined|\{|\}| {2}/); } if (q.id === 'hero') for (const v of q.answers) expect(getClass(v.gives!)!.name).toBe(v.short); a.push(Math.floor(rnd() * q.answers.length)); } }
});
