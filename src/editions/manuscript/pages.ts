/** The pictures of the questions in the manner of a medieval manuscript. The scripts in "scripts/art" paint them. */
const FILES = import.meta.glob<string>('../../tavern/art/pages/*.webp', { eager: true, query: '?url', import: 'default' });
export const PAGES: Record<string, string> = Object.fromEntries(Object.entries(FILES).map(([k, url]) => [k.slice(k.lastIndexOf('/') + 1, -5), url]));
/** These pictures are paintings, so they may be smoothed. */
export const PIXELS: number = 0;
/** Only here, every answer brings a colour into the grey world. See src/tavern/game/colours.ts. */
export const ANSWER_COLOURS: boolean = true;
