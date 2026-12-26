/** The first set of icons, one file for each class, subclass, race and background. The names are the names of the files. */
const FILES = import.meta.glob<string>('./icons/*.png', { eager: true, query: '?url', import: 'default' });
export const WOODCUTS: Record<string, string> = Object.fromEntries(Object.entries(FILES).map(([path, url]) => [path.slice(8, -4), url]));
