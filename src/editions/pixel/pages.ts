/** The pictures of the questions in pixel art. The scripts in "scripts/pixel" make them. */
const FILES = import.meta.glob<string>('./pages/*.png', { eager: true, query: '?url', import: 'default' });
export const PAGES: Record<string, string> = Object.fromEntries(Object.entries(FILES).map(([k, url]) => [k.slice(8, -4), url]));
/** These pictures have hard pixels. One unit of the stage is 0.6 pixels, so a scene has the same pixels as the tavern room, and nothing may be smoothed. */
export const PIXELS: number = 0.6;
/** Every answer brings a colour into the grey world. See src/tavern/game/colours.ts. */
export const ANSWER_COLOURS: boolean = true;
