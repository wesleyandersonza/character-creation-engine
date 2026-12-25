/** The badges of the classes and subclasses, printed like a woodcut: a carved frame, a dark ground with a pattern of small cuts, and the emblem. */
import { box, disc, place, star, two } from './draw';
import { EMBLEMS } from './frames';
import type { Palette } from './palette';
import { KIND_ART, KIND_GROUND, KIND_SIGN } from './bestiary';
import { CLASS_ART, SUB_ART } from './emblems';
import { dice, flat, inner, print, ticks, type Detail } from './woodcut';

/** How large the emblem is, and the height of its middle. Every frame has another shape, so the free space is different. */
const FIT: Record<string, [number, number]> = { creature: [1.14, 54], druid: [1.04, 56], hunter: [1.08, 54], mage: [1.06, 54], monk: [1.08, 54], paladin: [1.02, 50], priest: [1.04, 59], rogue: [0.94, 54], shaman: [1.08, 54], warlock: [1, 54], warrior: [1.1, 54], deathknight: [0.98, 53], demonhunter: [0.98, 51], 'rogue/subtlety': [0.82, 53], 'deathknight/unholy': [0.84, 51], 'warrior/fury': [1.02, 54], 'priest/holy': [1, 59] };
const mid = (k: number): [number, number, number, number, number, number] => [k, 0, 0, k, 50 * (1 - k), 54 * (1 - k)];

/** Small signs in rows. Every second row is moved to the side. */
const rows = (dx: number, dy: number, sign: (i: number) => string) => { let d = '', i = 0; for (let r = 0, y = 1; y < 108; y += dy, r++) for (let x = ((r % 2) * dx) / 2 + 50 - Math.ceil(50 / dx) * dx; x < 103; x += dx) d += place(sign(i++), [1, 0, 0, 1, x, y]); return d; };
/** Lines that run from the middle to the frame. "turn" bends them. */
const spokes = (n: number, from: number, w: number, turn = 0) => Array.from({ length: n }, (_, i) => { const a = (Math.PI * 2 * i) / n - Math.PI / 2, at = (r: number, b: number) => `${two(50 + r * Math.cos(b))} ${two(54 + r * Math.sin(b))}`, r = from + (i % 2) * 6; return `M${at(r, a)}Q${at((r + 62) / 2, a + turn * 0.3 - w / 90)} ${at(62, a + turn - w / 124)}L${at(62, a + turn + w / 124)}Q${at((r + 62) / 2, a + turn * 0.3 + w / 90)} ${at(r, a)}Z`; }).join('');
const leaf = 'M0 -2C1.2 -0.9 1.2 0.7 0 2C-1.2 0.7 -1.2 -0.9 0 -2Z', cross = `${box(-1.35, -0.38, 2.7, 0.76)}${box(-0.38, -1.35, 0.76, 0.97)}${box(-0.38, 0.38, 0.76, 0.97)}`;
const bar = (deg: number, w: number, len: number) => place(box(-len, -w / 2, len * 2, w), [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180), -Math.sin((deg * Math.PI) / 180), Math.cos((deg * Math.PI) / 180), 0, 0]);
/** The pattern of small cuts on the dark ground belongs to the class. */
const GROUND: Record<string, () => string> = {
  druid: () => rows(8.4, 5.8, (i) => place(leaf, i % 2 ? [0.77, 0.64, -0.64, 0.77, 0, 0] : [0.77, -0.64, 0.64, 0.77, 0, 0])),
  hunter: () => rows(6.6, 5, () => 'M-1.7 -0.9L0 0.5L1.7 -0.9V-0.1L0 1.3L-1.7 -0.1Z'),
  mage: () => rows(8.4, 6.2, (i) => (i % 3 ? disc(0.5) : star(4, 1.9, 0.5))),
  monk: () => rows(9, 4.5, () => 'M-4.2 0A4.2 4.2 0 0 1 4.2 0L3.7 0A3.7 3.7 0 0 0 -3.7 0ZM-2.3 0A2.3 2.3 0 0 1 2.3 0L1.8 0A1.8 1.8 0 0 0 -1.8 0Z'),
  paladin: () => spokes(56, 18, 1.5),
  priest: () => rows(8, 6.4, () => `M0 -6.4L4 0L0 6.4L-4 0ZM0 -5.5L-3.45 0L0 5.5L3.45 0ZM0 -1.1L0.8 0L0 1.1L-0.8 0Z`),
  rogue: () => rows(4.9, 4.1, () => disc(0.58)),
  shaman: () => rows(7, 4.6, () => 'M-3.5 -1L0 1L3.5 -1V-0.25L0 1.75L-3.5 -0.25Z'),
  warlock: () => spokes(40, 16, 1.4, 0.75),
  warrior: () => rows(7, 5.6, () => cross),
  deathknight: () => rows(7.6, 5.6, (i) => ([disc(0.42), disc(0.8), [0, 60, 120].map((d) => bar(d, 0.42, 1.75)).join(''), disc(0.55)][(i * 7) % 4])),
  demonhunter: () => rows(5.4, 6.4, () => 'M1.5 -2.6C1.3 -0.6 0.2 1.4 -1.6 2.6C-1 1 -0.4 -0.9 1.5 -2.6Z'),
};
const drawing = (cls: string, sub?: string) => (cls === 'creature' ? KIND_ART[sub ?? ''] : SUB_ART[`${cls}/${sub}`]);
const keyOf = (cls: string, sub?: string) => (sub && drawing(cls, sub) ? `${cls}/${sub}` : '');
const artOf = (cls: string, sub?: string) => drawing(cls, sub) ?? CLASS_ART[cls] ?? KIND_ART.humanoid;
type Two = Pick<Palette, 'cut' | 'tint'>;

/** The complete badge as an SVG picture of 100 by 108. It has only two colours: "cut" for the outlines and "tint" for the areas. */
export function crest(cls: string, sub: string | undefined, { cut: ink, tint }: Two, detail: Detail): string {
  const key = keyOf(cls, sub), art = artOf(cls, sub), shape = cls === 'monk' ? disc(49.4, 50, 54) : EMBLEMS[cls] ?? EMBLEMS.warrior;
  const fine = detail === 'fine', [k, y] = FIT[key] ?? FIT[cls] ?? [1.06, 54], add = (d: string, c: string) => (d ? `<path d="${d}" fill="${c}"/>` : ''), size = (q: number) => place(shape, mid(q));
  const edge = flat(size(0.955), 2)[0];
  let out = add(shape, ink) + add(size(0.955), tint) + add(ticks(edge, fine ? 1.9 : 3.4, fine ? 1.15 : 1.9, (s) => (fine ? 0.8 : 0) + (s + 1) * 1.9, inner(edge), -0.2, 0.3, dice(cls)), ink) + add(size(0.865), ink);
  if (fine) out += `${add(size(0.835), tint)}${add(size(0.82), ink)}<clipPath id="f"><path d="${size(0.79)}"/></clipPath><g clip-path="url(#f)">${add(cls === 'creature' ? rows(...(KIND_GROUND[sub ?? ''] ?? KIND_GROUND.humanoid)) : (GROUND[cls] ?? GROUND.rogue)(), tint)}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 108" width="100" height="108">${out}<g transform="translate(${two(50 - 32 * k)} ${two(y - 32 * k)}) scale(${k})">${print(art, ink, tint, detail)}</g></svg>`;
}
const known = new Map<string, string>();
/** The badge as an address for an image. Each badge is drawn only once. */
export function crestUrl(cls: string, sub: string | undefined, pal: Two, detail: Detail): string {
  const key = [keyOf(cls, sub) || cls, pal.cut, pal.tint, detail].join();
  if (!known.has(key)) known.set(key, `data:image/svg+xml,${encodeURIComponent(crest(cls, sub, pal, detail))}`);
  return known.get(key)!;
}
/** Only the emblem on its grid of 64 by 64, with few and strong lines, for the corners of a border. */
export const cornerIcon = (cls: string, sub: string | undefined, pal: Two) => print(cls === 'creature' ? KIND_SIGN[sub ?? ''] ?? KIND_SIGN.humanoid : artOf(cls, sub), pal.cut, pal.tint, 'tiny');
