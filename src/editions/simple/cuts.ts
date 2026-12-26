/** The icons of this edition: large woodcuts as vector drawings, so that they stay sharp at every size. Until a drawing exists, the first woodcut is used. */
import { WOODCUTS } from '../../tavern/woodcuts';
const FILES = import.meta.glob<string>('./icons/*.svg', { eager: true, query: '?url', import: 'default' });
export const CUTS: Record<string, string> = { ...WOODCUTS, ...Object.fromEntries(Object.entries(FILES).map(([path, url]) => [path.slice(8, -4), url])) };
