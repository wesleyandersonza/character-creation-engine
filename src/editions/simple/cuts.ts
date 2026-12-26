/** The icons of this edition: large woodcuts as vector drawings, so that they stay sharp at every size. "scripts/engrave" draws them. */
const FILES = import.meta.glob<string>('./icons/*.svg', { eager: true, query: '?url', import: 'default' });
export const CUTS: Record<string, string> = Object.fromEntries(Object.entries(FILES).map(([path, url]) => [path.slice(8, -4), url]));
export const COLOURED: boolean = false;
