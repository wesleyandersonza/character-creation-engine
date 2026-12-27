/** The icons of this edition: small paintings with a gold edge. "scripts/manuscript/make.py" makes them. */
const FILES = import.meta.glob<string>('./icons/*.webp', { eager: true, query: '?url', import: 'default' });
export const CUTS: Record<string, string> = Object.fromEntries(Object.entries(FILES).map(([path, url]) => [path.slice(8, -5), url]));
/** These icons have their own colours. */
export const COLOURED: boolean = true;
