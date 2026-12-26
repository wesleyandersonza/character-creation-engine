/**
 * The colours that the answers bring into the grey world. Every class belongs to one of five themes. The answers about the play style decide which theme leads,
 * and when the player has chosen a class, its theme stays. The first answer brings a soft colour, and every further answer makes it stronger.
 */
import { ask, points, QUESTIONS } from './quiz';

export type Theme = 'red' | 'blue' | 'green' | 'gold' | 'violet';
/** "words" is what the player reads when the colour arrives. */
export const THEMES: Record<Theme, { classes: string[]; words: string; light: string }> = {
  red: { classes: ['barbarian', 'fighter'], words: 'Red, the colour of strength', light: '#ff8a70' },
  blue: { classes: ['wizard', 'sorcerer', 'bard'], words: 'Blue, the colour of magic', light: '#9cc8ff' },
  green: { classes: ['druid', 'ranger'], words: 'Green, the colour of the wild', light: '#b4e890' },
  gold: { classes: ['cleric', 'paladin', 'monk'], words: 'Gold, the colour of faith and discipline', light: '#ffe08a' },
  violet: { classes: ['warlock', 'rogue'], words: 'Violet, the colour of shadows and secrets', light: '#d8a8ff' },
};
export const themeOfClass = (cls: string) => (Object.keys(THEMES) as Theme[]).find((t) => THEMES[t].classes.includes(cls))!;
/** The theme after these answers, and its strength from 0 to 1. Without an answer, the world is grey. */
export function colourOf(seed: string, answers: number[]): { theme: Theme; strength: number } | undefined {
  const given = ask(seed, answers).filter((x) => x.at >= 0); if (!given.length) return;
  const strength = 0.45 + (0.55 * (given.length - 1)) / (QUESTIONS - 1), hero = given.find((x) => x.q.id === 'hero'); if (hero) return { theme: themeOfClass(hero.q.answers[hero.at].gives!), strength };
  // A theme counts as much as its classes do on average, so that a theme with three classes has no advantage.
  const p = new Map(points(given)), score = (t: Theme) => THEMES[t].classes.reduce((n, c) => n + p.get(c)!, 0) / THEMES[t].classes.length;
  return { theme: (Object.keys(THEMES) as Theme[]).sort((a, b) => score(b) - score(a))[0], strength };
}
