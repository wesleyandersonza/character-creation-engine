import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { expect, it } from 'vitest';
import { DECORS } from '../src/tavern/art/decor';
import { KEEPS } from '../src/tavern/art/people';
import { CLASSES } from '../src/tavern/basics';
import { DECOR_WORDS, KEEP_COUNT } from '../src/tavern/looks';

/** All files that a file needs, also through other files. */
function needs(file: string, seen = new Set<string>()): Set<string> {
  if (seen.has(file)) return seen; seen.add(file); if (!/\.tsx?$/.test(file)) return seen;
  for (const m of readFileSync(file, 'utf8').matchAll(/(?:from|import)\s*\(?\s*'(\.[^']+)'/g)) { const at = normalize(join(dirname(file), m[1])), f = ['', '.ts', '.tsx'].map((e) => at + e).find((q) => existsSync(q) && /\.\w+$/.test(q)); if (f) needs(f, seen); }
  return seen;
}
it('the simple edition uses the shared parts, and none of the pictures of the tavern', () => { const all = [...needs('src/editions/simple/main.tsx')]; expect(all).toContain('src/tavern/rules/work.ts'); expect(all).toContain('src/tavern/pdf.ts'); expect(all.filter((f) => /tavern\/art\/|Scene|Tale|CloseUp|Keep/.test(f))).toEqual([]); });
it('the names and the pictures of decors and barkeepers belong together', () => { expect(DECORS.map((d) => d.id)).toEqual(DECOR_WORDS.map((d) => d.id)); expect(KEEPS).toHaveLength(KEEP_COUNT); });
it('the pixel edition has an icon for every woodcut, 64 pixels wide and high', () => { const dir = 'src/editions/pixel/icons'; expect(readdirSync(dir).map((f) => f.slice(0, -4)).sort()).toEqual(readdirSync('src/editions/simple/icons').map((f) => f.slice(0, -4)).sort()); for (const f of readdirSync(dir)) { const b = readFileSync(join(dir, f)); expect([b.readUInt32BE(16), b.readUInt32BE(20)], f).toEqual([64, 64]); expect(b.length, f).toBeLessThan(8_000); } });
it('the medieval edition has a painted icon for every woodcut', () => { const names = (dir: string) => readdirSync(dir).map((f) => f.slice(0, f.lastIndexOf('.'))).sort(); expect(names('src/editions/manuscript/icons')).toEqual(names('src/editions/simple/icons')); });
it('every painting that the medieval stage asks for exists', () => { const have = new Set(readdirSync('src/editions/manuscript/art').map((f) => f.slice(0, -5))), code = readFileSync('src/editions/manuscript/stage.ts', 'utf8'); for (const [, n] of code.matchAll(/(?:stand\(g, |art\(|url\()'([a-z-]+)'/g)) expect(have.has(n), n).toBe(true); for (const k of KEEPS) for (const m of ['open', 'blink', 'talk']) for (const w of ['bust', 'full']) expect(have.has(`${w}-${k.name.toLowerCase()}-${m}`)).toBe(true); for (const c of CLASSES) expect(have.has(`hero-${c.id}`)).toBe(true); });
it('the pixel and the medieval edition have the same pictures for the questions', () => { const names = (dir: string, end: string) => readdirSync(dir).filter((f) => f.endsWith(end)).map((f) => f.slice(0, -end.length)).sort(); expect(names('src/editions/pixel/pages', '.png')).toEqual(names('src/tavern/art/pages', '.webp')); });
it('the new woodcuts are vector drawings in one colour', () => { const dir = 'src/editions/simple/icons'; expect(readdirSync(dir).map((f) => f.slice(0, -4)).sort()).toEqual(readdirSync('src/tavern/icons').map((f) => f.slice(0, -4)).sort()); for (const f of readdirSync(dir)) { const s = readFileSync(join(dir, f), 'utf8'); expect(s.startsWith('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4000 4000">'), f).toBe(true); expect(s.length, f).toBeLessThan(160_000); expect(s).not.toMatch(/NaN|fill="|<image/); } });
