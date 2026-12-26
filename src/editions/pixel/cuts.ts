/** The icons of this edition: pixel art in colour, 64 x 64 pixels. "scripts/pixel/icons.py" draws them. */
const FILES = import.meta.glob<string>('./icons/*.png', { eager: true, query: '?url', import: 'default' });
export const CUTS: Record<string, string> = Object.fromEntries(Object.entries(FILES).map(([path, url]) => [path.slice(8, -4), url]));
/** These icons have their own colours. Icons without colours take the colour of the text. */
export const COLOURED: boolean = true;
