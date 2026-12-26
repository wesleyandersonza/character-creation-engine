/** What the saved characters and campaigns know about the look of the app: only names and numbers, and no pictures. So the shared parts work in every edition. */
/** What a picture of a character needs to know. */
export interface Looks { id: string; race: string; cls: string }
export type DecorId = 'tavern' | 'castle' | 'forest' | 'harbour' | 'crypt';
/** Words in a campaign story that fit each decor. */
export const DECOR_WORDS: { id: DecorId; words: string }[] = [
  { id: 'tavern', words: 'inn tavern village town farm road market merchant festival ale hearth' },
  { id: 'castle', words: 'castle king queen kingdom knight noble throne lord lady court war siege army crown palace fortress keep duke baron tournament honour honor' },
  { id: 'forest', words: 'forest wood woods elf elves elven druid fey faerie nature tree grove wild wilderness jungle beast swamp ranger green leaf hunt' },
  { id: 'harbour', words: 'sea ship pirate harbour harbor ocean island sailor coast port boat captain storm water merfolk beach voyage treasure lighthouse fish' },
  { id: 'crypt', words: 'undead crypt vampire ghost haunted curse cursed death dead grave tomb necromancer dark horror shadow demon devil hell skeleton zombie lich cult blood night dungeon ruin underdark' },
];
/** Finds the decor that fits a story best. Without a sign in the text, it is the warm tavern. */
export function decorFor(text: string): DecorId {
  const words = text.toLowerCase().match(/\p{L}+/gu) ?? [], score = (d: { id: DecorId; words: string }) => { const list = new Set(d.words.split(' ')); return words.reduce((n, w) => n + (list.has(w) || (w.endsWith('s') && list.has(w.slice(0, -1))) ? 1 : 0), 0) * (d.id === 'tavern' ? 0.6 : 1); };
  const best = DECOR_WORDS.map((d) => [score(d), d.id] as const).sort((a, b) => b[0] - a[0])[0]; return best[0] > 0 ? best[1] : 'tavern';
}
/** How many barkeepers there are. Their pictures are in the art of each edition. */
export const KEEP_COUNT = 10;
/** Numbers that look random but are the same every time. */
export function dice(seed: string | number) {
  let h = 1779033703; const t = String(seed); for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 3432918353);
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
}
const HUES = ['#94383c', '#3c5c8c', '#4a7048', '#8a5c28', '#6c4a80', '#2f7074'];
/** The colour of a floor: the carpet and the banner. The ground floor is always red. */
export const hueOf = (floor: string) => (floor === 'ground' ? HUES[0] : HUES[1 + Math.floor(dice(floor)() * (HUES.length - 1))]);
