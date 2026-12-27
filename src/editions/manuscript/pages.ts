/** The pictures of the questions in the manner of a medieval manuscript. The scripts in "scripts/art" paint them. */
const FILES = import.meta.glob<string>('../../tavern/art/pages/*.webp', { eager: true, query: '?url', import: 'default' });
/** The rooms, the people and the things of the tavern. Their names begin with "art-". */
const ART = import.meta.glob<string>('./art/*.webp', { eager: true, query: '?url', import: 'default' });
const named = (files: Record<string, string>, first = '') => Object.entries(files).map(([k, url]) => [first + k.slice(k.lastIndexOf('/') + 1, -5), url] as const);
export const PAGES: Record<string, string> = Object.fromEntries([...named(FILES), ...named(ART, 'art-')]);
/** These pictures are paintings, so they may be smoothed. */
export const PIXELS: number = 0;
/** Every answer brings a colour into the grey world. See src/tavern/game/colours.ts. */
export const ANSWER_COLOURS: boolean = true;
