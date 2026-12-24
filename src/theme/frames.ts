/** Border art. Each class has its own family, and each subclass adds its icon, colour and small sign. */
import { drawIcon } from './icons';
import type { Palette } from './palette';

const spikes = (n: number, r1: number, r2: number) => `M${Array.from({ length: n * 2 }, (_, i) => { const a = (Math.PI * i) / n - Math.PI / 2, r = i % 2 ? r2 : r1; return `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`; }).join('L')}Z`;
const disc = (r: number, x = 0, y = 0) => `M${x - r} ${y}A${r} ${r} 0 1 0 ${x + r} ${y}A${r} ${r} 0 1 0 ${x - r} ${y}Z`;
/** The small sign of each subclass, on a grid from -6 to 6. */
export const PIPS: Record<string, string> = {
  dot: disc(3.6), moon: 'M2 -5.4A5.6 5.6 0 1 0 5.4 2A4.4 4.4 0 0 1 2 -5.4Z', claw: 'M-4 -5C-2 -1 -2 2 -4 5C-5.4 1 -5.4 -2 -4 -5ZM0 -6C2 -1 2 2 0 6C-1.4 1 -1.4 -2 0 -6ZM4 -5C6 -1 6 2 4 5C2.6 1 2.6 -2 4 -5Z',
  paw: `M0 0C3 0 4.6 2.4 4 4.4C3.2 6 1.4 5.2 0 5.2C-1.4 5.2 -3.2 6 -4 4.4C-4.6 2.4 -3 0 0 0Z${disc(1.5, -4.6, -1)}${disc(1.6, -1.8, -4)}${disc(1.6, 1.8, -4)}${disc(1.5, 4.6, -1)}`,
  leaf: 'M0 -6C5 -3 5 3 0 6C-5 3 -5 -3 0 -6Z', fang: 'M-4.4 -5H4.4L0 6Z', ring: `${disc(5.6)}${disc(3)}`, arrow: 'M0 -6L4.4 1H1.6V6H-1.6V1H-4.4Z',
  star: 'M0 -6.4L1.7 -1.7L6.4 0L1.7 1.7L0 6.4L-1.7 1.7L-6.4 0L-1.7 -1.7Z', flame: 'M0 -6.4C1 -3 4.4 -1 4.4 2A4.4 4.4 0 0 1 -4.4 2C-4.4 0 -2.6 -1 -2 -3.4C-1 -2.4 0 -1.6 0 -6.4Z', flake: spikes(6, 6, 2),
  barrel: 'M-3.6 -5.4H3.6C5.4 -2 5.4 2 3.6 5.4H-3.6C-5.4 2 -5.4 -2 -3.6 -5.4Z', mist: 'M-6 3H6C6.6 0 4 -1 3 -1C3 -5 -2 -5.6 -3 -2C-5.4 -2 -6.6 0 -6 3Z', swirl: 'M-5.4 -1A5.4 5.4 0 0 1 5.4 -1C5.4 4 0 6.4 -4 5C0 4 1.6 2 0 0C-2 2 -5.4 2 -5.4 -1Z',
  sun: spikes(8, 6.2, 3.4), shield: 'M-5 -5H5V0C5 3 3 5 0 6.4C-3 5 -5 3 -5 0Z', sword: 'M0 -6.4L2 -4V2H5V4H1.4V6.4H-1.4V4H-5V2H-2V-4Z', half: `M0 -5.8A5.8 5.8 0 0 0 0 5.8ZM1.6 -5.6A5.8 5.8 0 0 1 1.6 5.6V3.6A3.8 3.8 0 0 0 1.6 -3.6Z`,
  wing: 'M-6.4 -4C-2 -4 0 -1 0 3C0 -1 2 -4 6.4 -4C5.4 1 3 4 0 6C-3 4 -5.4 1 -6.4 -4Z', eye: `M-6.4 0C-3 -5 3 -5 6.4 0C3 5 -3 5 -6.4 0Z${disc(1.9)}`, poison: `M0 -6.4C3 -2 4.4 0 4.4 2A4.4 4.4 0 0 1 -4.4 2C-4.4 0 -3 -2 0 -6.4Z${disc(1.4, 0, 2)}`,
  coin: `${disc(5.6)}M0 -3L2.6 0L0 3L-2.6 0Z`, hood: 'M0 -6.4C4 -4 5.4 1 5.4 6H2C2 2 1.4 0 0 -1C-1.4 0 -2 2 -2 6H-5.4C-5.4 1 -4 -4 0 -6.4Z', bolt: 'M2.4 -6.4L-4 1H-0.6L-2.4 6.4L4 -1H0.6Z', axe: 'M-3 -6H-0.6V6H-3ZM-0.6 -4.6L4.6 -6C6 -3 6 0 4.6 3L-0.6 1Z',
  wave: 'M-6.4 2C-5 -4.6 0 -6 3.4 -3C0.6 -3 0 0 3 1.2C5 1.2 6.4 0 6.4 0C5 5 -4 6.4 -6.4 2Z', hourglass: 'M-4.6 -5.6H4.6L1 0L4.6 5.6H-4.6L-1 0Z', horns: 'M-6 -6C-5 -2.6 -3 -2 0 -2C3 -2 5 -2.6 6 -6C7 1 4 4 0 6.4C-4 4 -7 1 -6 -6Z',
  ember: 'M1 -6.4L5 -2L3.4 3L6 6L-1 5.4L-5 3L-3.4 -1L-6 -4Z', blade: 'M0 -6.6L2.6 0L0 6.6L-2.6 0Z', cross: 'M-5 -5.4L-2.6 -6L0 -2.4L2.6 -6L5 -5.4L2 0L5 5.4L2.6 6L0 2.4L-2.6 6L-5 5.4L-2 0Z', boss: `${disc(5.8)}${disc(3.8)}${disc(2)}`,
  drop: 'M0 -6.4C3 -2 4.4 0 4.4 2A4.4 4.4 0 0 1 -4.4 2C-4.4 0 -3 -2 0 -6.4Z', crystal: 'M0 -6.4L3.4 -2V3L0 6.4L-3.4 3V-2Z',
  skull: `M0 -5.6C4 -5.6 5.6 -3 5.6 0C5.6 2 4 3 3 3.4V5.6H-3V3.4C-4 3 -5.6 2 -5.6 0C-5.6 -3 -4 -5.6 0 -5.6Z${disc(1.4, -2.4, -0.4)}${disc(1.4, 2.4, -0.4)}`,
  crescent: 'M-4 6C-6.4 0 -2 -5 5 -6.4C1 -3 0 0 2 4C0 6 -2 6.4 -4 6Z', pyre: 'M0 -6.4L2.4 -2.4L6 -4L4.6 1L5 5L0 6.4L-5 5L-4.6 1L-6 -4L-2.4 -2.4Z',
  bat: 'M0 -3L1.4 -5L2 -2C3.4 -4 5 -4 6.6 -3.4C5 -1 5 1 5 3C3.6 1.6 2.4 1.8 1.6 2.6L0 6L-1.6 2.6C-2.4 1.8 -3.6 1.6 -5 3C-5 1 -5 -1 -6.6 -3.4C-5 -4 -3.4 -4 -2 -2L-1.4 -5Z',
};
export const pip = (name: string, x: number, y: number, k: number, fill: string, extra = '') => `<path transform="translate(${x} ${y}) scale(${k})" d="${PIPS[name] ?? PIPS.dot}" fill="${fill}" fill-rule="evenodd"${extra}/>`;

interface Ink { m: string; d: string; a: string; p: string; f: string; pip: string }
interface Art { edge: (c: Ink) => string; corner: (c: Ink) => string; seat: [number, number, number]; inset: number; small: (c: Ink) => string; smallCorner: (c: Ink) => string }
const f = (d: string, fill: string, extra = '') => `<path d="${d}" fill="${fill}"${extra}/>`;
const s = (d: string, stroke: string, w: number, extra = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}"${extra}/>`;
const r = (x: number, y: number, w: number, h: number, fill: string) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
const c0 = (x: number, y: number, rad: number, fill: string, stroke = 'none', w = 0) => `<circle cx="${x}" cy="${y}" r="${rad}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
const leaf = (x: number, y: number, a: number, k: number, fill: string, d: string) => `<path transform="translate(${x} ${y}) rotate(${a}) scale(${k})" d="M0 0C-7 -4 -7 -12 0 -18C7 -12 7 -4 0 0ZM0 -2V-13" fill="${fill}" stroke="${d}" stroke-width="1.4"/>`;

/* The large tiles are 48 by 48 and the small tiles are 24 by 24. The outside is at the top. */
const ART: Record<string, Art> = {
  // Living vines and leaves
  druid: {
    inset: 24, seat: [22, 22, 12],
    edge: (c) => leaf(13, 17, 28, 0.9, c.m, c.d) + leaf(35, 31, 208, 0.9, c.m, c.d) + s('M0 24C8 12 16 12 24 24S40 36 48 24', c.d, 6.4) + s('M0 24C8 12 16 12 24 24S40 36 48 24', c.m, 3.2) + pip(c.pip, 24, 24, 0.95, c.a, ` stroke="${c.d}" stroke-width="1"`),
    corner: (c) => leaf(40, 13, 60, 0.9, c.m, c.d) + leaf(13, 40, 210, 0.9, c.m, c.d) + leaf(8, 8, -45, 0.6, c.a, c.d) + s('M48 24C40 24 38 12 26 8M24 48C24 40 12 38 8 26', c.d, 6.4) + s('M48 24C40 24 38 12 26 8M24 48C24 40 12 38 8 26', c.m, 3.2) + c0(22, 22, 16.5, c.f, c.d, 5.6) + c0(22, 22, 16.5, 'none', c.m, 2.8),
    small: (c) => s('M0 12C4 7 8 7 12 12S20 17 24 12', c.d, 4) + s('M0 12C4 7 8 7 12 12S20 17 24 12', c.m, 2.2),
    smallCorner: (c) => s('M24 12C16 12 12 16 12 24', c.d, 4) + s('M24 12C16 12 12 16 12 24', c.m, 2.2) + leaf(14, 14, -45, 0.72, c.a, c.d),
  },
  // Stitched leather
  hunter: {
    inset: 26, seat: [21, 21, 12],
    edge: (c) => r(0, 11, 48, 26, c.d) + r(0, 13, 48, 22, c.m) + s('M3 17.5H12M18 17.5H30M36 17.5H45M3 30.5H12M18 30.5H30M36 30.5H45', c.p, 2, ' stroke-linecap="round"') + c0(24, 24, 7, c.f, c.d, 1.6) + pip(c.pip, 24, 24, 0.7, c.a),
    corner: (c) => f('M48 11H34L4 4L11 34V48H37V37H48Z', c.d) + f('M48 13H34L7 7L13 34V48H35V35H48Z', c.m) + s('M48 30.5H38M30.5 48V38M42 17.5H38M17.5 42V38', c.p, 2, ' stroke-linecap="round"') + f('M2 2L16 5L5 16Z', c.a, ` stroke="${c.d}" stroke-width="1.6"`) + c0(23, 23, 14.5, c.f, c.d, 2) + s('M23 11.4A11.6 11.6 0 1 1 22.9 11.4', c.d, 1.4, ' stroke-dasharray="3 2.4"'),
    small: (c) => r(0, 7, 24, 10, c.d) + r(0, 8, 24, 8, c.m) + s('M2 12H10M14 12H22', c.p, 1.6, ' stroke-linecap="round"'),
    smallCorner: (c) => f('M24 7H7V24H17V17H24Z', c.d) + f('M24 8H8V24H16V16H24Z', c.m) + f('M3 3L16 8L8 16Z', c.a, ` stroke="${c.d}" stroke-width="1.4"`),
  },
  // Rune lines
  mage: {
    inset: 24, seat: [22, 22, 11.5],
    edge: (c) => s('M0 17H16L20 12H28L32 17H48', c.m, 2) + s('M0 31H48', c.m, 2) + s('M0 24H15M33 24H48', c.m, 1, ' stroke-dasharray="1.6 3.4"') + f('M24 15L33 24L24 33L15 24Z', c.d, ` stroke="${c.m}" stroke-width="2"`) + pip(c.pip, 24, 24, 0.7, c.a) + c0(4, 24, 2.2, c.a),
    corner: (c) => s('M48 17H40M17 48V40M48 31H42M31 48V42', c.m, 2) + f('M22 -1L45 22L22 45L-1 22Z', c.d, ` stroke="${c.m}" stroke-width="2"`) + c0(22, 22, 16.5, c.f, c.m, 2) + c0(22, 22, 13.4, 'none', c.m, 1).replace('/>', ' stroke-dasharray="1.4 3"/>') + [[22, 2.5], [2.5, 22], [41.5, 22], [22, 41.5]].map(([x, y]) => c0(x, y, 2.4, c.a)).join(''),
    small: (c) => s('M0 9H24', c.m, 1.8) + s('M0 15H24', c.m, 1) + c0(12, 9, 2, c.m),
    smallCorner: (c) => s('M24 9H16L9 16V24', c.m, 1.8) + s('M24 15H18L15 18V24', c.m, 1) + f('M9 2L16 9L9 16L2 9Z', c.d, ` stroke="${c.m}" stroke-width="1.8"`) + pip(c.pip, 9, 9, 0.52, c.a),
  },
  // Bamboo tied with cord
  monk: {
    inset: 25, seat: [22, 22, 11.5],
    edge: (c) => r(0, 16, 48, 16, c.d) + r(0, 18, 48, 12, c.m) + r(0, 20, 48, 2.4, c.p).replace('/>', ' opacity=".45"/>') + r(21.5, 14.5, 5, 19, c.d) + r(23, 16, 2, 16, c.m) + leaf(27, 15, 55, 0.62, c.m, c.d) + c0(9, 24, 5.6, c.f, c.d, 1.2) + pip(c.pip, 9, 24, 0.6, c.a),
    corner: (c) => f('M48 16H4V32H48Z', c.d) + f('M48 18H6V30H48Z', c.m) + f('M16 48V4H32V48Z', c.d) + f('M18 48V6H30V48Z', c.m) + s('M36 14V34M39.5 14V34M14 36H34M14 39.5H34', c.a, 2.2) + c0(22, 22, 16, c.f, c.d, 2.4) + s('M22 8.6A13.4 13.4 0 1 1 14 11.4', c.m, 2.2, ' stroke-linecap="round"'),
    small: (c) => r(0, 7.6, 24, 8.8, c.d) + r(0, 9, 24, 6, c.m) + r(10.8, 6.6, 2.6, 10.8, c.d),
    smallCorner: (c) => f('M24 7.6H2V16.4H24Z', c.d) + f('M24 9H3.4V15H24Z', c.m) + f('M7.6 24V2H16.4V24Z', c.d) + f('M9 24V3.4H15V24Z', c.m) + s('M7 7L17 17M17 7L7 17', c.a, 2.6),
  },
  // Plate armour and gold
  paladin: {
    inset: 28, seat: [22, 23, 11.5],
    edge: (c) => r(0, 10, 48, 28, c.d) + r(0, 12, 48, 3.4, c.m) + r(0, 32.6, 48, 3.4, c.m) + r(0, 17, 48, 14, c.f) + f('M0 17L7 24L0 31ZM48 17L41 24L48 31Z', c.m) + f('M24 13.6L32 24L24 34.4L16 24Z', c.m, ` stroke="${c.d}" stroke-width="1.6"`) + pip(c.pip, 24, 24, 0.62, c.a),
    corner: (c) => Array.from({ length: 7 }, (_, i) => `<path transform="translate(23 23) rotate(${-45 + (i - 3) * 24})" d="M-3 -15L0 -29L3 -15Z" fill="${c.m}" stroke="${c.d}" stroke-width="1.2"/>`).join('') + f('M48 10V38H38V48H10V30L30 10Z', c.d) + s('M48 13.7H31L13.7 31V48M48 34.3H34.3V48', c.m, 3.2) + f('M22 5C29 9 35 10 41 9C41 26 36 38 22 44C8 38 3 26 3 9C9 10 15 9 22 5Z', c.f, ` stroke="${c.d}" stroke-width="5"`) + s('M22 5C29 9 35 10 41 9C41 26 36 38 22 44C8 38 3 26 3 9C9 10 15 9 22 5Z', c.m, 2.4),
    small: (c) => r(0, 6, 24, 12, c.d) + r(0, 7.4, 24, 2.2, c.m) + r(0, 14.4, 24, 2.2, c.m) + f('M12 9L15 12L12 15L9 12Z', c.m),
    smallCorner: (c) => f('M24 6H6V24H18V18H24Z', c.d) + s('M24 8.5H8.5V24M24 15.5H15.5V24', c.m, 2.2) + f('M9 1L16 4V10C16 14 13 17 9 18C5 17 2 14 2 10V4Z', c.a, ` stroke="${c.d}" stroke-width="1.8"`),
  },
  // Arches of a painted book
  priest: {
    inset: 32, seat: [22, 22, 12],
    edge: (c) => r(0, 32, 48, 4, c.d) + r(0, 33, 48, 2, c.m) + s('M0 32V26A12 12 0 0 1 24 26V32M24 32V26A12 12 0 0 1 48 26V32', c.d, 5) + s('M0 32V26A12 12 0 0 1 24 26V32M24 32V26A12 12 0 0 1 48 26V32', c.m, 2.4) + pip(c.pip, 12, 26, 0.62, c.a) + pip(c.pip, 36, 26, 0.62, c.a) + c0(24, 13, 3, c.a, c.d, 1.2) + c0(0, 13, 3, c.a, c.d, 1.2) + c0(48, 13, 3, c.a, c.d, 1.2),
    corner: (c) => f('M48 32H32V48H36V36H48Z', c.d) + [[22, 6], [38, 22], [22, 38], [6, 22]].map(([x, y]) => c0(x, y, 9, c.f, c.d, 5)).join('') + [[22, 6], [38, 22], [22, 38], [6, 22]].map(([x, y]) => c0(x, y, 9, c.f, c.m, 2.2)).join('') + c0(22, 22, 16.5, c.f, c.d, 5) + c0(22, 22, 16.5, 'none', c.m, 2.4) + s('M48 34H34V48', c.m, 2),
    small: (c) => r(0, 14.6, 24, 3.4, c.d) + r(0, 15.4, 24, 1.8, c.m) + s('M0 14V12A6 6 0 0 1 12 12V14M12 14V12A6 6 0 0 1 24 12V14', c.m, 1.8),
    smallCorner: (c) => s('M24 16.3H16.3V24', c.d, 3.4) + s('M24 16.3H16.3V24', c.m, 1.8) + c0(11, 11, 8.4, c.f, c.d, 3.8) + c0(11, 11, 8.4, 'none', c.m, 1.8) + pip(c.pip, 11, 11, 0.8, c.a),
  },
  // Thin blades
  rogue: {
    inset: 25, seat: [21, 21, 11],
    edge: (c) => f('M0 22H48V26H0Z', c.m) + f('M2 22L20 13L15 22ZM46 26L28 35L33 26Z', c.m) + f('M24 14L31 24L24 34L17 24Z', c.d, ` stroke="${c.m}" stroke-width="1.8"`) + pip(c.pip, 24, 24, 0.66, c.a),
    corner: (c) => f('M48 22L36 22L22 8L8 22L8 22L22 36L22 48H26V34L36 26H48Z', c.m) + f('M0 0L20 9L9 20Z', c.m) + f('M44 2L30 14L26 10ZM2 44L14 30L10 26Z', c.m) + f('M21 1L41 21L21 41L1 21Z', c.d, ` stroke="${c.m}" stroke-width="2.4"`) + f('M21 6L36 21L21 36L6 21Z', c.f),
    small: (c) => f('M0 11H24V13H0Z', c.m) + f('M7 11L13 7L17 11Z', c.m),
    smallCorner: (c) => f('M24 11H16L11 16V24H13V17L17 13H24Z', c.m) + f('M1 1L15 8L8 15Z', c.m) + f('M12 6L18 12L12 18L6 12Z', c.a, ` stroke="${c.d}" stroke-width="1.6"`),
  },
  // Carved steps and triangles
  shaman: {
    inset: 28, seat: [22, 23, 11.5],
    edge: (c) => r(0, 10, 48, 28, c.d) + r(0, 11.6, 48, 2.6, c.m) + r(0, 33.8, 48, 2.6, c.m) + f('M0 32L12 17L24 32ZM24 32L36 17L48 32Z', c.m) + f('M12 16H36L24 30Z', c.f) + pip(c.pip, 24, 21, 0.6, c.a) + c0(12, 27.6, 2.2, c.d) + c0(36, 27.6, 2.2, c.d) + c0(0, 19, 2.4, c.a) + c0(48, 19, 2.4, c.a),
    corner: (c) => f('M48 10V38H42V42H38V48H10V44H2V34H-2V10H2V2H10V-2H34V2H44V10Z', c.d) + f('M40 4V6H42V40H38V42H4V38H2V6H6V4H10V0H34V4Z', c.m) + r(8, 8, 28, 30, c.f) + f('M8 8L14 8L8 14ZM36 8V14L30 8ZM8 38V32L14 38ZM36 38H30L36 32Z', c.a),
    small: (c) => r(0, 6, 24, 12, c.d) + f('M0 16.4L6 8L12 16.4ZM12 16.4L18 8L24 16.4Z', c.m),
    smallCorner: (c) => f('M24 6V18H18V24H6V18H2V2H18V6Z', c.d) + r(4, 4, 12, 12, c.m) + pip(c.pip, 10, 10, 0.72, c.d),
  },
  // Thorns and iron claws
  warlock: {
    inset: 24, seat: [22, 22, 12],
    edge: (c) => f('M4 21L10 8L14 20ZM28 27L34 40L38 28ZM22 20L30 11L31 23ZM14 28L6 37L6 26Z', c.m, ` stroke="${c.d}" stroke-width="1.2"`) + s('M0 24C12 17 16 21 24 24S40 31 48 24', c.d, 7) + s('M0 24C12 17 16 21 24 24S40 31 48 24', c.m, 4) + pip(c.pip, 24, 24, 0.86, c.a, ` stroke="${c.d}" stroke-width="1.6"`),
    corner: (c) => f('M48 20C40 18 38 6 46 0C32 0 26 4 22 4C10 2 4 0 0 0C0 4 2 10 4 22C4 26 0 32 0 46C6 38 18 40 20 48H28C26 38 34 28 48 28Z', c.d) + f('M48 21.6C36 20 34 8 38 3C32 3 28 6 22 6C14 6 8 4 3 3C4 8 6 14 6 22C6 28 3 32 3 38C8 34 20 36 21.6 48H26.4C26 36 36 26.4 48 26.4Z', c.m) + f('M22 5C34 10 40 16 39 22C38 32 32 38 22 39C12 38 6 32 5 22C4 16 10 10 22 5Z', c.f, ` stroke="${c.d}" stroke-width="2.4"`),
    small: (c) => f('M5 11L9 4L12 11ZM14 13L18 20L20 13Z', c.m) + s('M0 12C6 9 8 11 12 12S20 15 24 12', c.m, 2.8),
    smallCorner: (c) => f('M24 10.4C18 10 17 5 20 1C14 2 6 2 1 1C2 6 2 14 1 20C5 17 10 18 10.4 24H13.6C14 18 18 14 24 13.6Z', c.m, ` stroke="${c.d}" stroke-width="1"`) + pip(c.pip, 9.6, 9.6, 0.62, c.a, ` stroke="${c.d}" stroke-width="1.6"`),
  },
  // Riveted iron
  warrior: {
    inset: 28, seat: [22, 22, 12],
    edge: (c) => r(0, 9, 48, 30, c.d) + r(0, 11, 48, 26, c.m) + r(0, 11, 48, 3, c.p).replace('/>', ' opacity=".35"/>') + r(0, 34, 48, 3, c.d).replace('/>', ' opacity=".5"/>') + r(-1, 11, 2, 26, c.d) + r(47, 11, 2, 26, c.d) + [[8, 24], [40, 24]].map(([x, y]) => c0(x, y, 3.6, c.p, c.d, 1.6)).join('') + c0(24, 24, 8, c.f, c.d, 1.8) + pip(c.pip, 24, 24, 0.86, c.a),
    corner: (c) => f('M48 9V39H39V48H9V48L0 40V0H40L48 9Z', c.d) + f('M46 9V37H37V46H10L2 38V2H38Z', c.m) + s('M4 6H37', c.p, 2.4, ' opacity=".4"') + [[6.5, 6.5], [40.5, 14], [14, 40.5], [40.5, 32], [32, 40.5]].map(([x, y]) => c0(x, y, 2.8, c.p, c.d, 1.4)).join('') + c0(22, 22, 15, c.f, c.d, 2.6),
    small: (c) => r(0, 5.6, 24, 12.8, c.d) + r(0, 7, 24, 10, c.m) + r(0, 7, 24, 1.6, c.p).replace('/>', ' opacity=".4"/>') + c0(12, 12, 2, c.p, c.d, 1),
    smallCorner: (c) => f('M24 5.6V18.4H18.4V24H5.6L1 19V1H19Z', c.d) + f('M23 7V17H17V23H6.6L2.6 18V2.6H18Z', c.m) + pip(c.pip, 10, 10, 0.95, c.a, ` stroke="${c.d}" stroke-width="1.4"`),
  },
  // Ice over a rune blade
  deathknight: {
    inset: 20, seat: [22, 22, 11.5],
    edge: (c) => r(0, 10, 48, 13, c.d) + r(0, 11.6, 48, 2, c.m) + f('M0 20H48V24L44 32L40 24L35 40L30 24L25 30L20 24L14 36L8 24L4 28L0 24Z', c.m, ` stroke="${c.d}" stroke-width="1"`) + s('M6 19V15.6M9 19L12 15.6M37 19L40 15.6M43 19V15.6', c.a, 1.6) + f('M24 6L31 16L24 26L17 16Z', c.d, ` stroke="${c.m}" stroke-width="1.8"`) + pip(c.pip, 24, 16, 0.62, c.a),
    corner: (c) => f('M48 10L38 10L22 -4L-4 -4L-4 22L10 38V48H23V36L36 23H48Z', c.d) + f('M48 12H38L30 5L36 -2L22 4L4 4L4 22L-2 36L5 30L12 38V48H20L24 38L26 46L28 34L40 28L46 26L38 24L48 20Z', c.m) + f('M22 5L37 13.5V30.5L22 39L7 30.5V13.5Z', c.f, ` stroke="${c.d}" stroke-width="2.6"`),
    small: (c) => r(0, 6, 24, 5, c.d) + f('M0 7H24V11L21 16L18 11L14 19L10 11L6 15L3 11L0 13Z', c.m),
    smallCorner: (c) => f('M24 7H18L11 1H1V11L7 18V24H11L13 18L15 22L16 15L22 14L18 12L24 11Z', c.m, ` stroke="${c.d}" stroke-width="1"`) + pip(c.pip, 9.4, 9.4, 0.7, c.a, ` stroke="${c.d}" stroke-width="1.8"`),
  },
  // Curved glaives
  demonhunter: {
    inset: 24, seat: [22, 22, 11.5],
    edge: (c) => f('M0 26C10 26 18 20 22 8C26 22 16 32 0 30Z', c.m, ` stroke="${c.d}" stroke-width="1"`) + f('M48 22C38 22 30 28 26 40C22 26 32 16 48 18Z', c.m, ` stroke="${c.d}" stroke-width="1"`) + c0(24, 24, 6.8, c.d) + pip(c.pip, 24, 24, 0.86, c.a),
    corner: (c) => f('M48 18C34 18 30 10 30 -2C24 6 12 10 0 0C10 12 6 24 -2 30C10 30 18 34 18 48H22C22 40 24 36 30 32C34 24 40 22 48 22Z', c.m, ` stroke="${c.d}" stroke-width="1.4"`) + f('M46 34C40 32 36 32 32 32C32 36 32 40 34 46C36 40 40 36 46 34Z', c.a) + c0(22, 22, 14.6, c.f, c.d, 3) + s('M12 11A15 15 0 0 1 36 17M32 33A15 15 0 0 1 8 27', c.m, 2.6),
    small: (c) => f('M0 13C6 13 10 10 12 4C14 12 8 17 0 15ZM24 11C18 11 14 14 12 20C10 12 16 7 24 9Z', c.m),
    smallCorner: (c) => f('M24 9C17 9 14 5 14 -1C11 3 6 5 0 0C5 6 3 11 -1 14C5 14 9 17 9 24H11C12 17 17 12 24 11Z', c.m, ` stroke="${c.d}" stroke-width=".8"`) + c0(11, 11, 5.6, c.d) + pip(c.pip, 11, 11, 0.7, c.a),
  },
};

export type FrameKind = 'main' | 'panel';
export function frameSvg(classId: string, sub: string | undefined, pal: Palette, kind: FrameKind): string {
  const art = ART[classId] ?? ART.warrior;
  const c: Ink = { m: pal.metal, d: pal.edge, a: pal.accentInk, p: pal.panel, f: pal.field, pip: pal.pip };
  const u = kind === 'main' ? 48 : 24, W = u * 3;
  const inset = kind === 'main' ? art.inset : 12;
  const edge = r(0, inset, u, u - inset, c.p) + (kind === 'main' ? art.edge(c) : art.small(c));
  const corner = r(inset, inset, u - inset, u - inset, c.p) + (kind === 'main' ? art.corner(c) : art.smallCorner(c));
  const at = (t: string, body: string) => `<g transform="${t}"><g clip-path="url(#t)">${body}</g></g>`;
  const [x, y, rad] = art.seat;
  const icon = drawIcon(classId, sub, pal.ink, pal.accentInk);
  const seats = kind === 'main' ? [[x, y], [W - x, y], [x, W - y], [W - x, W - y]].map(([sx, sy]) => `<g transform="translate(${sx - rad * 0.94} ${sy - rad * 0.94}) scale(${(rad * 1.88) / 64})">${icon}</g>`).join('') : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${W}" viewBox="0 0 ${W} ${W}"><defs><clipPath id="t"><rect width="${u}" height="${u}"/></clipPath></defs>`
    + at(`translate(${u} 0)`, edge) + at(`translate(${W} ${u}) rotate(90)`, edge) + at(`translate(${2 * u} ${W}) rotate(180)`, edge) + at(`translate(0 ${2 * u}) rotate(-90)`, edge)
    + at('translate(0 0)', corner) + at(`translate(${W} 0) scale(-1 1)`, corner) + at(`translate(${W} ${W}) scale(-1 -1)`, corner) + at(`translate(0 ${W}) scale(1 -1)`, corner)
    + `${seats}</svg>`;
}
export const svgUrl = (svg: string) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

/** A quiet pattern for the page, made from the sign of the subclass. */
export function patternSvg(pal: Palette): string {
  const k = pal.page2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">${pip(pal.pip, 30, 30, 2.1, k)}${pip(pal.pip, 90, 90, 2.1, k)}${pip(pal.pip, 90, 30, 0.8, k)}${pip(pal.pip, 30, 90, 0.8, k)}</svg>`;
}

/** The shape behind the most important numbers, on a 100 by 108 grid. */
export const EMBLEMS: Record<string, string> = {
  druid: 'M50 2C76 18 97 38 94 64C91 92 72 105 50 106C28 105 9 92 6 64C3 38 24 18 50 2Z', hunter: 'M14 4L32 10H68L86 4L96 18L90 36V72L97 90L86 104L68 98H32L14 104L3 90L10 72V36L4 18Z',
  mage: 'M50 2L96 28V80L50 106L4 80V28Z', monk: 'M50 3A48 51 0 1 1 49.9 3Z', paladin: 'M50 2C66 10 82 12 96 10C97 56 84 88 50 106C16 88 3 56 4 10C18 12 34 10 50 2Z',
  priest: 'M50 2C74 12 92 32 94 58V104H6V58C8 32 26 12 50 2Z', rogue: 'M50 1L74 26L98 54L74 82L50 107L26 82L2 54L26 26Z', shaman: 'M18 4H82V14H94V34H98V74H94V94H82V104H18V94H6V74H2V34H6V14H18Z',
  warlock: 'M50 2L62 14L88 10L84 34L98 54L84 74L88 98L62 94L50 106L38 94L12 98L16 74L2 54L16 34L12 10L38 14Z', warrior: 'M20 4H80L97 24V84L80 104H20L3 84V24Z', deathknight: 'M34 2H66L88 30L98 64L76 88L50 107L24 88L2 64L12 30Z',
  demonhunter: 'M8 2C26 12 38 14 50 12C62 14 74 12 92 2C102 34 98 74 66 96L50 107L34 96C2 74 -2 34 8 2Z',
};
/** The shape of section headings, for CSS clip-path. */
export const HEADINGS: Record<string, string> = {
  druid: 'polygon(14px 0,100% 0,calc(100% - 14px) 100%,0 100%)', hunter: 'polygon(0 0,calc(100% - 16px) 0,100% 50%,calc(100% - 16px) 100%,0 100%,10px 50%)', mage: 'polygon(14px 0,calc(100% - 14px) 0,100% 50%,calc(100% - 14px) 100%,14px 100%,0 50%)',
  monk: 'none', paladin: 'polygon(0 0,100% 0,100% 70%,calc(100% - 16px) 100%,16px 100%,0 70%)', priest: 'none', rogue: 'polygon(0 0,100% 0,calc(100% - 24px) 100%,10px 100%)',
  shaman: 'polygon(8px 0,calc(100% - 8px) 0,calc(100% - 8px) 8px,100% 8px,100% calc(100% - 8px),calc(100% - 8px) calc(100% - 8px),calc(100% - 8px) 100%,8px 100%,8px calc(100% - 8px),0 calc(100% - 8px),0 8px,8px 8px)',
  warlock: 'polygon(0 0,12px 6px,calc(100% - 12px) 6px,100% 0,calc(100% - 6px) 50%,100% 100%,calc(100% - 12px) calc(100% - 6px),12px calc(100% - 6px),0 100%,6px 50%)', warrior: 'polygon(8px 0,calc(100% - 8px) 0,100% 8px,100% calc(100% - 8px),calc(100% - 8px) 100%,8px 100%,0 calc(100% - 8px),0 8px)',
  deathknight: 'polygon(0 0,100% 0,calc(100% - 10px) 60%,calc(100% - 26px) 100%,26px 100%,10px 60%)', demonhunter: 'polygon(0 0,calc(100% - 30px) 0,100% 100%,30px 100%)',
};
