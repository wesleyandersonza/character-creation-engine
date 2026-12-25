/** The emblems of the classes and subclasses, drawn for this app on a grid of 64 by 64. The parts are in the order in which they are painted. */
import { ball, both, part as p, put, round, type Art, type Mat, type Part } from './woodcut';
import { box, disc, place, star } from './draw';

// ---- Building blocks. They point up, and their middle is at 0, 0 ----
/** Two sides of a blade. The light falls on the side that faces it. */
const blade = (len: number, w: number, m: Mat = 'steel', tip = w * 1.5, groove = true): Art => [
  p(`M0 ${-len}L${-w} ${-len + tip}L${-w} 0H0Z`, m, { n: 180, a: 150 }), p(`M0 ${-len}L${w} ${-len + tip}L${w} 0H0Z`, m, { n: 0, a: 30 }),
  ...(groove ? [p(`M0 ${-len + tip * 1.5}V-3`, m, { plain: -0.55, w: w * 0.2 })] : []),
];
const grip = (len: number, w = 4.4, m: Mat = 'leather'): Art => [p(box(-w / 2, 0, w, len), m), ...Array.from({ length: Math.floor(len / 3) }, (_, i) => p(`M${-w / 2} ${2.4 + i * 3}L${w / 2} ${1.2 + i * 3}`, m, { plain: -0.8, w: 0.8 }))];
export const gem = (r: number, m: Mat): Art => [ball(0, 0, r, m), p(disc(r * 0.26, -r * 0.34, -r * 0.4), 'paper', { plain: 0.9 })];
const dagger = (m: Mat = 'steel', hilt: Mat = 'gold', stone: Mat = 'red'): Art => [
  ...put(grip(10, 4), 0, 3), p('M0 -30C-6 -23 -7 -16 -5.4 -9L-6 0H0Z', m, { n: 180 }), p('M0 -30C6 -23 7 -16 5.4 -9L6 0H0Z', m, { n: 0 }), p('M0 -22V-3', m, { plain: -0.6, w: 1.1 }),
  p('M-13 -5C-11 -2 -8 -1.4 -5 -1.4H5C8 -1.4 11 -2 13 -5C14 0 11 4 6 4H-6C-11 4 -14 0 -13 -5Z', hilt), ball(0, 15.4, 3.5, hilt), ...put(gem(1.8, stone), 0, 1.2),
];
/** A star with flat sides, like a cut stone. "second" is the material of the right half. */
export const gemStar = (n: number, r1: number, r2: number, m: Mat, second: Mat = m, turn = 0): Art => Array.from({ length: n }, (_, i) => {
  const a = turn + (360 / n) * i - 90, at = (r: number, d: number) => `${(r * Math.cos((d * Math.PI) / 180)).toFixed(2)} ${(r * Math.sin((d * Math.PI) / 180)).toFixed(2)}`, half = 180 / n;
  const side = (q: number) => (Math.cos(((a + q * 8) * Math.PI) / 180) > 0.001 ? second : m);
  return [p(`M0 0L${at(r1, a)}L${at(r2, a - half)}Z`, side(-1), { n: a - 72 }), p(`M0 0L${at(r1, a)}L${at(r2, a + half)}Z`, side(1), { n: a + 72 })];
}).flat();
const rays = (n: number, r1: number, r2: number, m: Mat): Art => [p(star(n, r1, r2), m)];
export const rivet = (x: number, y: number, m: Mat = 'gold', r = 1.5) => ball(x, y, r, m);
export const petal = (len: number, w: number, m: Mat): Art => [p(`M0 0C${-w} ${-len * 0.25} ${-w} ${-len * 0.66} 0 ${-len}Z`, m, { n: 180, a: 222 }), p(`M0 0C${w} ${-len * 0.25} ${w} ${-len * 0.66} 0 ${-len}Z`, m, { n: 0, a: -42 })];
export const leafy = (len: number, w: number, m: Mat): Art => [...petal(len, w, m), p(`M0 0V${-len * 0.9}M0 ${-len * 0.16}L${-w * 0.62} ${-len * 0.4}M0 ${-len * 0.34}L${-w * 0.6} ${-len * 0.57}M0 ${-len * 0.52}L${-w * 0.44} ${-len * 0.71}M0 ${-len * 0.68}L${-w * 0.24} ${-len * 0.82}`, m, { plain: -0.7, w: 1 })];
const band = (rx: number, w: number, m: Mat): Art => [p(`M${-rx} 0A${rx} ${rx} 0 1 1 ${rx} 0A${rx} ${rx} 0 1 1 ${-rx} 0M${-rx + w} 0A${rx - w} ${rx - w} 0 1 0 ${rx - w} 0A${rx - w} ${rx - w} 0 1 0 ${-rx + w} 0Z`, m)];
const halfBand = (rx: number, w: number, m: Mat): Art => [p(`M${-rx} 0A${rx} ${rx} 0 0 0 ${rx} 0H${rx - w}A${rx - w} ${rx - w} 0 0 1 ${-rx + w} 0Z`, m)];

/** Half of a ring that is seen from the side. The lower half is in front. */
export const ringHalf = (r: number, w: number, m: Mat, flat: number, deg: number, x = 32, y = 32): Art => put(halfBand(r, w, m).map((q) => ({ ...q, d: place(q.d, [1, 0, 0, flat, 0, 0]) })), x, y, 1, deg);
/** A flame. It stands on 0, 28 and its tip is at 0, -31. "rich" adds more tongues and the lines that lead to them. */
export const fire = (m: Mat, rich = true): Art => rich ? [
  p('M2 -31C1 -22 6 -17 10 -12C12 -15 12 -19 11 -23C17 -17 21 -7 20 4C22 2 23 0 23 -3C27 8 24 19 16 25C11 28.6 5 29.6 0 29.6C-6 29.6 -12 28.4 -16.6 24.6C-24 18 -25.6 8 -21.6 -4C-21 0 -19.6 2 -17.6 3.6C-19 -5 -16 -12 -11.6 -19C-11.4 -14 -10 -11 -7.6 -9C-7 -17 -3 -25 2 -31Z', m, { k: 0.3, a: 62 }),
  p('M-17 21C-21.4 14 -21.6 7 -20.4 2M-13 22C-16.6 12 -15.6 -1 -11.2 -12.6M17 21C21 14 22 8 22 3M13 22C17.4 12 17 -4 13 -15.6M-3 -11C-2.4 -17 -0.4 -22 1.4 -25.6', m, { plain: -0.8, w: 1.1 }),
  p('M1 -15C2 -7 9.6 -2 10.4 8C11 19 6 25.6 0 25.6C-6.6 25.6 -11.4 19 -10.4 9C-9.8 4 -7 1 -6 -3.4C-4 -1.4 -3 1 -3 3C-1 -2 1.6 -8 1 -15Z', m, { glow: true }), p('M-6.4 19C-8 14 -7 9 -5 5M6.6 19C8 13 6.6 7 3.6 1.4', m, { plain: -0.8, w: 0.9 }),
  p('M0 4.6C2 9 4.8 11.4 4.2 17C3.6 21 1.8 22.6 0 22.6C-2.6 22.6 -4.8 20.6 -4.4 16.4C-4 13 -1.2 10.4 0 4.6Z', m, { glow: true }),
] : [p('M1 -31C4 -20 15 -15 19 -4C24 10 17 28 0 29C-17 28 -24 11 -18 -3C-16 -8 -13 -11 -12 -17C-7 -14 -5 -10 -5 -6C0 -12 3 -21 1 -31Z', m, { k: 0.3 }), p('M0 -2C2 4 7 8 6 17C5 22 2 24 0 24C-3 24 -7 21 -6.4 15C-6 10 -1 6 0 -2Z', m, { glow: true })];
export const drop = (x: number, y: number, k: number, m: Mat, more: Partial<Part> = {}): Art => put([p('M0 -12C4 -5 9 0 9 6C9 11.6 5 15 0 15C-5 15 -9 11.6 -9 6C-9 0 -4 -5 0 -12Z', m, more)], x, y, k);
export const pill = (x: number, y: number, w: number, h: number, r: number) => `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;
/** An axe with one blade. The middle of the handle is at 0, 0, and the blade looks to the right. */
const axe = (m: Mat, haft: Mat, trim: Mat): Art => [
  p('M0 -27V31', haft, { w: 4.4 }), p('M0 14V31', 'leather', { w: 4.8 }), p('M-2.4 17L2.4 15.6M-2.4 21L2.4 19.6M-2.4 25L2.4 23.6', 'leather', { plain: -0.9, w: 0.9 }),
  p('M-3 -22L-13 -16.4L-3 -11Z', m, { n: 190 }), p('M2 -25C10 -27 16 -31 21 -35C27 -24 27 -9 20 3C15 -3 9 -7 2 -8Z', m), p('M21 -31C24.4 -22 24.4 -11 19.6 -1', m, { plain: 0.98, w: 1.6 }), p(box(-4, -26, 8, 19), trim), rivet(0, -20, 'gold', 1.5), rivet(0, -13, 'gold', 1.5), ball(0, 31, 3.2, trim),
];
/** Short rays of light around a point, between two circles. */
export const glory = (x: number, y: number, r1: number, r2: number, n = 12): Art => [p(Array.from({ length: n }, (_, i) => { const a = (Math.PI * 2 * i) / n - Math.PI / 2, b = 0.85 / r1, r = i % 2 ? r2 - (r2 - r1) * 0.35 : r2, at = (q: number, t: number) => `${(x + q * Math.cos(t)).toFixed(2)} ${(y + q * Math.sin(t)).toFixed(2)}`; return `M${at(r1, a - b)}L${at(r, a)}L${at(r1, a + b)}Z`; }).join(''), 'light', { plain: 1, lit: true })];
/** The lines of a face, as in old prints of the sun and the moon. The nose is at 0, 0, and the face fits in a circle of 9. */
const face: Art = [
  p('M-6.6 -2.6C-5 -4.6 -2.8 -4.4 -1.4 -2.8C-1.2 -0.6 -1.6 0.8 -2 1.8C-1.4 2.9 1.4 2.9 2 1.8C1.6 0.8 1.2 -0.6 1.4 -2.8C2.8 -4.4 5 -4.6 6.6 -2.6M-5.6 -0.8C-4.6 -1.9 -3.2 -1.8 -2.4 -0.8C-3.4 0 -4.8 0 -5.6 -0.8ZM5.6 -0.8C4.6 -1.9 3.2 -1.8 2.4 -0.8C3.4 0 4.8 0 5.6 -0.8Z', 'shade', { plain: -1, w: 0.8, fine: true }),
  p('M-3 4.8C-1.4 4.3 -0.6 4.7 0 5C0.6 4.7 1.4 4.3 3 4.8C1.6 6.4 -1.6 6.4 -3 4.8Z', 'shade', { plain: -1, fine: true }), p(`${disc(0.75, -4, -0.9)}${disc(0.75, 4, -0.9)}`, 'shade', { plain: -1, fine: true }), p('M-6.8 2.6C-6.4 3.8 -5.8 4.6 -4.8 5.2M6.8 2.6C6.4 3.8 5.8 4.6 4.8 5.2', 'shade', { plain: -1, w: 0.6, fine: true }),
];
/** A dark dot in an eye. */
export const pupil = (x: number, y: number, r = 1.4): Part => p(disc(r, x, y), 'shade', { plain: -1 });
/** Lightning from the top to the bottom. */
const bolt = (m: Mat): Art => [p('M4 -20L-12 3H-1L-7 21L13 -5H2L10 -20Z', m, { glow: true })];
/** One wing, for the left side. Its root is at 0, 0. */
export const wing = (m: Mat, k = 1): Art => put([-108, -88, -68, -48, -28].flatMap((d, i) => put(petal([21, 26, 30, 31, 29][i], 5.4, m), i * 0.6, -i * 2.2, 1, d)).concat(put(petal(17, 6.4, m), 0, 0, 1, -62)), 0, 0, k);

export const CLASS_ART: Record<string, Art> = {
  // Antlers around a living leaf
  druid: [
    ...both([p('M17 31L4.6 30', 'bone', { w: 3 }), p('M12.4 21L2.6 13', 'bone', { w: 3.2 }), p('M12.6 13L21.6 3', 'bone', { w: 3.2 }), p('M30 40C17 36 9.6 25 12 3', 'bone', { w: 4.8 }), p('M28 36.6C18.6 32.6 13 24 13.4 8', 'bone', { plain: -0.8, w: 0.8, fine: true })]),
    ...put(leafy(38, 19, 'leaf'), 32, 62), p('M32 62V66', 'moss', { w: 2.4 }), p(disc(2.4, 32, 16), 'light', { glow: true }), ...glory(32, 16, 4.6, 8.6, 16),
  ],
  // A drawn bow
  hunter: put([
    p('M-6 -27L-15 0L-6 27', 'paper', { w: 1.1 }),
    p('M-9 -31C1 -30 7 -25 9.6 -17C11.6 -11 12.6 -6 12.6 0C12.6 6 11.6 11 9.6 17C7 25 1 30 -9 31L-6.4 26.4C-0.6 24.6 3 20 4.6 14C6 9 6.4 5 6.4 0C6.4 -5 6 -9 4.6 -14C3 -20 -0.6 -24.6 -6.4 -26.4Z', 'wood'),
    p('M-9 -31L-1.6 -29.4L-2.4 -24.6L-6.4 -26.4ZM-9 31L-1.6 29.4L-2.4 24.6L-6.4 26.4Z', 'gold'), p('M4.8 -7.4L12 -8.2L13.4 0L12 8.2L4.8 7.4L6.4 0Z', 'leather'), p('M5.4 -4.4L12.6 -3.4M6 0L13 0.8M5.6 4L12.6 5', 'leather', { plain: -0.8, w: 0.9 }),
    p('M-20 0H25', 'oak', { w: 2.7 }), p('M37 0L22.4 -7.6L26 0Z', 'steel', { n: -90 }), p('M37 0L22.4 7.6L26 0Z', 'steel', { n: 90 }),
    p('M-21 -1L-29 -8H-17.4L-9.6 -1Z', 'red', { n: -90 }), p('M-21 1L-29 8H-17.4L-9.6 1Z', 'red', { n: 90 }),
  ], 30.5, 33.5, 1, -45),
  // A cut star inside two rings
  mage: [
    ...ringHalf(31, 5.4, 'gold', 0.36, 208), ...ringHalf(31, 5.4, 'gold', 0.36, 152), ...put(gemStar(4, 17, 8, 'violet', 'plum', 45), 32, 32), ...put(gemStar(4, 31, 9.6, 'ice', 'sky'), 32, 32), ...ringHalf(31, 5.4, 'gold', 0.36, 28), ...ringHalf(31, 5.4, 'gold', 0.36, -28), ball(32, 32, 3.4, 'light', { ball: undefined, glow: true }),
  ],
  // A lotus and a drop of chi
  monk: [
    ...[-78, 78].flatMap((d) => put(petal(29, 10, 'moss'), 32, 56, 1, d)), ...[-54, 54].flatMap((d) => put(petal(34, 12, 'jade'), 32, 56, 1, d)), ...[-28, 28].flatMap((d) => put(petal(38, 13, 'jade'), 32, 56, 1, d)),
    ...put(petal(42, 14, 'petal'), 32, 57), ...[-40, 40].flatMap((d) => put(petal(23, 10, 'petal'), 32, 59, 1, d)), ...put(petal(23, 11, 'petal'), 32, 61), ball(32, 7.6, 4, 'light', { glow: true, ball: undefined }), ...glory(32, 7.6, 6, 10, 16),
  ],
  // A war hammer in front of the sun
  paladin: [
    ...put(rays(12, 31, 17, 'light'), 32, 26), ...put(put(grip(27, 5.4), 0, 0), 32, 31), p('M26.6 56H37.4L35.4 63H28.6Z', 'gold'),
    p('M12 9.6H52L57 14.4V29.6L52 34.4H12L7 29.6V14.4Z', 'steel'), p('M12 9.6H52L49 14H15Z', 'steel', { n: -90 }), p('M12 34.4H52L49 30.6H15Z', 'steel', { n: 90 }),
    ...both([p('M12 9.6H18V34.4H12L7 29.6V14.4Z', 'gold')]), p('M23.4 6.6H40.6L43 11V33L40.6 37.4H23.4L21 33V11Z', 'gold'), ...put(gemStar(4, 9.6, 6, 'blue'), 32, 22),
  ],
  // An open book and a star of light and shadow
  priest: [
    p('M32 60C24 55 13 54 2 57V40C13 37 24 38 32 43C40 38 51 37 62 40V57C51 54 40 55 32 60Z', 'plum'), p('M32 57C25 51.6 15 50.4 5 53V35C15 32.6 25 34 32 39Z', 'paper', { n: -130 }), p('M32 57C39 51.6 49 50.4 59 53V35C49 32.6 39 34 32 39Z', 'paper', { n: -60 }),
    p('M9.4 40C16 38.8 22 39.8 27.4 42.6M9.4 44.6C16 43.4 22 44.4 27.4 47.2M54.6 40C48 38.8 42 39.8 36.6 42.6M54.6 44.6C48 43.4 42 44.4 36.6 47.2', 'plum', { plain: -0.8, w: 1 }), p('M9.4 49.2C16 48 22 49 27.4 51.8M54.6 49.2C48 48 42 49 36.6 51.8', 'plum', { plain: -0.8, w: 1, fine: true }),
    ...put(gemStar(8, 17, 8.4, 'light', 'violet', 22.5), 32, 18, 0.8), ...put(gemStar(4, 21, 7, 'light', 'violet'), 32, 18),
  ],
  // A mask in front of a dagger
  rogue: [
    ...put(dagger('steel', 'gold', 'red'), 32, 15, 1.3, 180), ...both([p('M8 27C2 32 1 42 4 52L9 46L14 51C10 43 11 36 15 31Z', 'red')]),
    p('M3 22C13 15 24 18 32 23C40 18 51 15 61 22C62 38 53 46 43 46C37 46 34 42 32 37C30 42 27 46 21 46C11 46 2 38 3 22Z', 'night'), p('M5.6 23.6C14 18.6 24 21 32 26C40 21 50 18.6 58.4 23.6', 'gold', { plain: 0.3, w: 1.5 }),
    ...both([p('M10.6 29.6C16 25.6 24.6 28 27.4 33.4C22.6 38.4 13 37.4 10.6 29.6Z', 'gold'), p('M13 30.6C17 28.4 22.6 30 24.8 33.2C21 36 15.4 35.4 13 30.6Z', 'shade'), p('M16.4 31.6L22.6 33.6L18 34.4Z', 'light', { glow: true })]), ...put(gemStar(4, 5, 3.2, 'red'), 32, 27),
  ],
  // The face of a carved totem
  shaman: [
    ...both([p('M15 20L0 9L1.6 17L-1 20L4 24L2.6 28L16 34Z', 'blue'), p('M15 25L3 17M15 29L5 25', 'blue', { plain: 0.7, w: 0.9 })]),
    p('M20 0H44L49 6V15H15V6Z', 'stone'), p('M14 13H50V47L43 62H21L14 47Z', 'oak', { t: 'grain' }), p('M21 6H43', 'stone', { plain: -0.7, w: 1.2 }),
    ...both([p('M11 19L32 27V34L25 32L13 26Z', 'wood', { n: -100 }), p('M17.6 29.6L28 34V38.6H19Z', 'ice', { glow: true }), pupil(23.6, 35.2, 1.7)]), p('M28.4 26H35.6L38 43L32 46L26 43Z', 'oak', { n: -90 }), p('M18 47.4H46L41.6 57H22.4Z', 'shade'),
    ...both([p('M20 47.4H25.4L23 53.4ZM26.4 47.4H31.6L29 52.6Z', 'bone'), p('M24 57L26.6 52.4L29.4 57Z', 'bone')]), ...both([p('M15.4 38L21 41', 'red', { plain: 0.1, w: 2.2 })]), rivet(32, 6.6, 'gold', 2.4),
  ],
  // A closed book that looks back
  warlock: [
    p('M12 5H52L57 10V56L52 61H12Z', 'paper'), p('M53 12V56M55 11V57', 'paper', { plain: -0.6, w: 0.7 }), p('M14 3H48L52 7V54L48 58H14Z', 'violet', { t: 'flat', a: 45 }), p('M14 3L8 7V57L14 61Z', 'violet', { n: 180 }),
    p('M20 9H46V52H20Z', 'violet', { plain: -0.35, w: 1.2 }), p('M44 3H48L52 7V15L42 5ZM44 58H48L52 54V46L42 56ZM14 3H24L14 13ZM14 58H24L14 48Z', 'gold'), p('M8 16L14 14V20L8 22ZM8 42L14 40V46L8 48Z', 'gold'),
    p('M17 30.5C24 19 42 19 49 30.5C42 42 24 42 17 30.5Z', 'gold'), p('M21 30.5C27 22.6 39 22.6 45 30.5C39 38.4 27 38.4 21 30.5Z', 'fel', { glow: true }), p('M33 23.6C35.6 28 35.6 33 33 37.4C30.4 33 30.4 28 33 23.6Z', 'shade', { plain: -1 }), p(disc(1.3, 30.4, 27.4), 'paper', { plain: 0.9 }),
    p('M48 27H59V34H48Z', 'gold'), rivet(55.4, 30.5, 'red', 1.7),
  ],
  // A closed helmet
  warrior: [
    p('M27 15C24 6 30 -1 41 -1C54 -1 62 9 63 25C58 16 51 12.4 44 13C40 13.4 37 15.4 36 19Z', 'red'), p('M31 13C33 6 40 2.6 48 4.6M35.6 14.6C38 9 45 7 52 10M44 2.6C52 3 58 9 60.6 17M50 6.6C54 8.6 57 12 58.6 16', 'red', { plain: -0.8, w: 0.9 }),
    p('M32 9C18 9 10 19 10 33V47L24 63L27 46L32 42Z', 'steel', { n: 190 }), p('M32 9C46 9 54 19 54 33V47L40 63L37 46L32 42Z', 'steel', { n: -10 }),
    ...both([p('M14.4 34C20 34.6 25.4 36 29 38.6L30 42.6L27 46L24.2 62.4L20.4 52.4L19.8 43.6L15 41Z', 'shade'), p('M18 37.4L26 40.4L19.4 41Z', 'fire', { glow: true })]),
    p('M29 6H35L36.4 38L32 47L27.6 38Z', 'gold'), p('M10 28.6C17 30 25 31.6 32 32C39 31.6 47 30 54 28.6V34.4C47 36 39 37 32 37.4C25 37 17 36 10 34.4Z', 'gold'), ...[14.6, 22.6, 41.4, 49.4].map((x) => rivet(x, x < 20 || x > 45 ? 32 : 33.6, 'brass')), ...put(gem(3, 'red'), 32, 33.6),
  ],
  // A sword in the snow, in front of a gravestone
  deathknight: [
    p('M10 60V27C10 11 20 3 32 3C44 3 54 11 54 27V60Z', 'cold'), p('M15 60V28C15 15 22 8 32 8C42 8 49 15 49 28V60', 'cold', { plain: -0.55, w: 1.3 }), ...both([p('M19.4 22L23.6 27L19.4 32M21.6 37V45M19 41H24.2', 'ice', { glow: true, w: 1.5 })]),
    ...put([...put(grip(11, 4.4, 'leather'), 0, 3), ...blade(38, 5.8, 'silver', 9), p('M-15 -4.4L-5 -2.6H5L15 -4.4L17 1.4L6 3.6H-6L-17 1.4Z', 'iron'), ball(0, 17, 3.7, 'iron'), ...put(gem(2.4, 'ice'), 0, 0.4)], 32, 21, 1, 180),
    p('M1 63C4 55 13 55 18 57C22 51 30 51 33 55C38 50 47 52 49 56C55 54 61 57 63 63Z', 'ice'), p('M7 59.6C10 58 13 58.4 15 59.6M25.4 57C28 55.6 30.6 56.2 32 58M41.6 56.8C44 55.6 46.4 56.4 47.6 58', 'paper', { plain: -0.8, w: 0.9 }),
  ],
  // A throwing ring with a green flame in its centre
  demonhunter: [
    ...round(3, [p('M-7 -19C-8 -29 3 -35 19 -29C28 -25.6 31 -17 29 -8C25 -15 18 -17.4 9 -15Z', 'steel', { k: 0.42 }), p('M-3.6 -21C-2 -27.6 8 -30 17.6 -26C23.4 -23.6 26 -19 27 -14.6', 'steel', { plain: -0.7, w: 0.9 })], 32, 32, -14),
    ...put(band(21, 6.4, 'iron'), 32, 32), ...round(3, [p('M-4.4 -23.4H4.4L3 -12.4H-3Z', 'brass'), rivet(0, -17.6, 'fel', 1.5)], 32, 32, 46), ...put(fire('fel', false), 32, 33, 0.42),
  ],
};
export const SUB_ART: Record<string, Art> = {
  // A moon with a face, and a star
  'druid/balance': [
    p('M37 4C30 8 25.4 14 24 21C23.4 23.6 24.4 25 26 27L31 32.2C31.4 33.2 29.8 33.9 28 33.9C28.8 35.2 29.7 36 29.2 37C28.6 37.8 29.8 38.4 29.6 39.6C29 40.6 28.8 41 29.6 42.8C31.2 45.8 33.4 48 36.4 49.6C44 53 53 51 60 45C56 55 46 62 34 62C18 62 5 50 5 34C5 17 20 4 37 4Z', 'silver', { k: 0.34, a: 24 }),
    p('M15.6 24.6C18 22 21.6 22 24.6 24.4', 'shade', { plain: -1, w: 1.2 }), p('M16.6 28.6C18.6 26 22 26.2 24.2 28.4C22 30 18.8 30.2 16.6 28.6Z', 'light', { glow: true }), pupil(21.6, 28.2, 1), p('M29.4 38C27.4 38.6 25.8 38.4 24.4 37.2M27.4 32.8C26.2 32.6 25.8 31.6 26.6 30.8M14 36C14.8 39.4 17 42 20 43.2M26 44.6C27.4 45.4 28.4 45.4 29.4 44.6', 'shade', { plain: -1, w: 0.9 }),
    p('M11 21C8.6 25 7.8 30 8.4 35M16 51C19 54.4 23 56.8 27.6 57.8M34 57.4C39 58 44 57 48.4 54.8', 'silver', { plain: -0.8, w: 0.8, fine: true }), ...put(gemStar(8, 14.6, 6.6, 'light', 'gold'), 46.6, 23.6), p(disc(2, 46.6, 23.6), 'light', { glow: true }),
  ],
  // The head of a great cat
  'druid/feral': [
    ...both([p('M7 3L27 13L13 30Z', 'oak', { n: 200 }), p('M11.4 9L21.6 15L14.4 23.4Z', 'plum')]), p('M32 10C45 10 56 18 57 31C58 41 51 46 47 52C43 59 38 63 32 63C26 63 21 59 17 52C13 46 6 41 7 31C8 18 19 10 32 10Z', 'oak', { t: 'fur' }),
    ...both([p('M32 22L15 17L10 30L28 36Z', 'oak', { n: -100 }), p('M8 36L17 41L15.4 45ZM12 44L19 46.6L18.4 50Z', 'leather'), p('M14 28.6L28 35L25.4 38.6C20 38.6 15 34.6 14 28.6Z', 'light', { glow: true }), p('M21.6 32.4L23.4 33.2L22.8 37.6L21 36.8Z', 'shade', { plain: -1 })]),
    p('M32 11V24M25 12.6L28 21M39 12.6L36 21', 'leather', { plain: -0.4, w: 2 }), p('M32 34L40 41L43 51L32 59L21 51L24 41Z', 'paper'), p('M26 39.6H38L34 46H30Z', 'plum'), p('M32 46V51M32 51C29.4 54.4 25.4 54 23 51.6M32 51C34.6 54.4 38.6 54 41 51.6', 'shade', { plain: -1, w: 1.6 }), ...both([p('M24 52.6L28.4 53.4L26 61Z', 'bone'), p('M23 46.4L9 43.4M23 48.6L10 49.6M24 50.6L13.6 55', 'light', { plain: 1, w: 0.9 }), p(`${disc(0.7, 26, 45.6)}${disc(0.7, 27.6, 48)}`, 'shade', { plain: -1, fine: true })]),
  ],
  // The head of a bear
  'druid/guardian': [
    ...both([ball(12.6, 15, 9.4, 'bear'), p(disc(4.8, 12.8, 15.6), 'plum', { plain: -0.1 })]), p('M32 8C48 8 59 20 59 35C59 50 47 61 32 61C17 61 5 50 5 35C5 20 16 8 32 8Z', 'bear', { t: 'fur' }), ...both([p('M32 24L13 17L9 28L28 35Z', 'bear', { n: -100 })]),
    p('M32 31C42 31 48 38 48 46C48 55 41 60.4 32 60.4C23 60.4 16 55 16 46C16 38 22 31 32 31Z', 'oak'), p('M23.6 35.6C27 33 37 33 40.4 35.6C41.6 40.6 36.6 45 32 45C27.4 45 22.4 40.6 23.6 35.6Z', 'shade'), p('M32 45V50M32 50C29 54.6 24 53.6 21.6 50.6M32 50C35 54.6 40 53.6 42.4 50.6', 'shade', { plain: -1, w: 1.8 }),
    ...both([p('M15 28.4L27.4 33C25.6 36.4 17.4 35.8 15 28.4Z', 'light', { glow: true }), pupil(22, 32.4, 1.5), p('M23 53L27.4 54L25 60.4Z', 'bone'), p('M20 12.6L25.6 21M26.8 10.6L29 19', 'leaf', { glow: true, w: 1.8 }), p(`${disc(0.8, 22.4, 45)}${disc(0.8, 20.6, 48)}${disc(0.8, 24, 48.6)}`, 'shade', { plain: -1, fine: true })]),
  ],
  // An old tree with a heart of light
  'druid/restoration': [
    ball(12, 30, 9.6, 'moss'), ball(52, 30, 9.6, 'moss'), ball(17, 17, 11, 'moss'), ball(47, 17, 11, 'moss'), p('M26 32C27 44 24 52 13 60L25 57.4L29 63L32 57L36 63L39.4 57.4L51 60C40 52 37 44 38 32Z', 'oak'), p('M29.6 38C29.6 46 27.6 52 21 57M32 42C32 49 31.4 53 30 57M34.6 40C34.6 47 37 53 43 57', 'oak', { plain: -0.8, w: 1 }), ...both([p('M28 40L17 31', 'oak', { w: 3 })]),
    ball(32, 12, 11.4, 'leaf'), ball(21, 24, 9.6, 'leaf'), ball(43, 24, 9.6, 'leaf'), ball(32, 24, 9, 'leaf'), p('M32 38.6C23.6 32 23.4 25 28 24.4C30.4 24.2 31.6 26 32 27.4C32.4 26 33.6 24.2 36 24.4C40.6 25 40.4 32 32 38.6Z', 'light', { glow: true }),
    ...[[12, 27], [24, 11], [41, 9], [52, 26], [18, 33]].map(([x, y]) => ball(x, y, 2, 'petal')),
  ],
  // The head of a wolf
  'hunter/beast-master': [
    ...both([p('M8 0L26 13L12 29Z', 'grey', { n: 200, k: 0.3 }), p('M12 7.6L21.4 15L14 22.6Z', 'plum', { k: 0.9 })]),
    p('M32 9L13 19L8 28L3 41L12 39.6L9 51L19.6 49L22 57.6L32 63.6L42 57.6L44.4 49L55 51L52 39.6L61 41L56 28L51 19Z', 'grey', { t: 'fur', k: 0.5 }), ...both([p('M27.6 37L17 41.4M27 41L16 46.6M26 45L18.6 50', 'grey', { plain: -0.8, w: 1 })]),
    p('M32 12L40 16L45 26L38.6 33L41 50L32 58.6L23 50L25.4 33L19 26L24 16Z', 'silver', { k: 0.22 }), ...both([p('M13.6 27L28.6 33.4L27.4 36.6L15.6 31.4Z', 'shade'), p('M16.6 32.2L27 35.8C25 39 19.6 37.8 16.6 32.2Z', 'light', { glow: true }), pupil(23.2, 35.4, 1.3), p('M24.4 51.6L29.4 55.4L26.6 62Z', 'bone', { k: 0 })]),
    p('M25.4 45H38.6L35.4 52.6H28.6Z', 'shade'), p('M28 46.8C29.4 46 31 46 32 46.6', 'light', { plain: 1, w: 1.1 }), p('M32 52.6V56M32 14V27M28.4 16L30 27M35.6 16L34 27M29 31L28.4 41M35 31L35.6 41', 'grey', { plain: -0.8, w: 1.1 }), ...both([p(`${disc(0.8, 26.4, 49.6)}${disc(0.8, 25, 47)}`, 'shade', { plain: -1, fine: true })]),
  ],
  // An arrow in the centre of a target
  'hunter/marksman': [
    p(disc(29, 30, 34), 'red', { t: 'flat', a: 48 }), p(disc(22.4, 30, 34), 'paper'), p(disc(15.8, 30, 34), 'red', { t: 'flat', a: 48 }), p(disc(9.2, 30, 34), 'paper'), p(disc(3.6, 30, 34), 'shade'),
    ...put([p('M0 0H31', 'oak', { w: 3 }), p('M25 -1L31 -9H43L36 -1Z', 'sky', { n: -90 }), p('M25 1L31 9H43L36 1Z', 'sky', { n: 90 }), p('M29 -5.4L33 -5.4M33 -5.4L36 -5.4M29 5.4H36', 'sky', { plain: 0.9, w: 0.9 })], 31, 33, 1, -45),
  ],
  // A stone spear with feathers
  'hunter/survival': [
    ...put([...put(leafy(30, 7.4, 'moss'), 0, 2, 1, -78), ...put(leafy(30, 7.4, 'moss'), 0, 2, 1, 78), p('M0 -8V36', 'wood', { w: 4 }), p('M0 -39L-8.4 -21L-4.6 -9H0Z', 'cold', { n: 180 }), p('M0 -39L8.4 -21L4.6 -9H0Z', 'cold', { n: 0 }), p('M-3.4 -27L0 -31M-4 -19L0 -24M3.6 -24L0 -27', 'cold', { plain: 0.8, w: 1 }),
      ...put(leafy(23, 5.6, 'red'), -3, -4, 1, 205), ...put(leafy(23, 5.6, 'sky'), 3, -4, 1, 155), p(box(-4.4, -12, 8.8, 9.4), 'leather'), p('M-4.4 -8.6L4.4 -11M-4.4 -4.6L4.4 -7', 'leather', { plain: 0.8, w: 1.1 }), ball(0, 36, 3, 'brass')], 31, 34, 0.98, 38),
  ],
  // Three comets around a spark
  'mage/arcane': [
    ...round(3, [p('M3 -5C12 -9 14 -20 3 -31C20 -32 31 -18 26 -4C23 5 10 6 3 -5Z', 'arcane'), p('M9 -28C18 -25 23 -15 20.6 -6', 'arcane', { plain: 0.95, w: 1.6 })], 32, 32), p(disc(8, 32, 32), 'light', { glow: true }), ...put(gemStar(4, 14, 5.4, 'light', 'petal'), 32, 32), ...round(3, [p('M0 -29L1.8 -26L0 -23L-1.8 -26Z', 'light', { glow: true })], 32, 32, 74),
  ],
  // A flame
  'mage/fire': [...put(fire('lava'), 32, 33.6, 1.08), ...[[9, 13, 1], [54, 8, 1.2], [18, 3, 0.7]].flatMap(([x, y, k]) => put([p('M0 -5L2.6 0L0 5L-2.6 0Z', 'fire', { glow: true })], x, y, k))],
  // A crystal of snow
  'mage/frost': [
    ...round(6, [...put(petal(10, 2.8, 'sky'), 0, -14, 1, 52), ...put(petal(10, 2.8, 'sky'), 0, -14, 1, -52), p('M0 -31L-4.4 -23L-2.6 0H0Z', 'ice', { n: 190 }), p('M0 -31L4.4 -23L2.6 0H0Z', 'ice', { n: -10 })], 32, 32), ...put(gemStar(6, 10, 8.4, 'ice', 'sky', 30), 32, 32), p(disc(2.6, 32, 32), 'light', { glow: true }),
  ],
  // A tankard with foam
  'monk/brewmaster': [
    p('M43 25H50C57 25 61 29 61 36V43C61 50 57 54 50 54H43V47.6H49C52 47.6 54 46 54 43V36C54 33 52 31.4 49 31.4H43Z', 'brass'), p('M8 19H45V55C45 60 38 63 26.5 63C15 63 8 60 8 55Z', 'oak'), p('M15.4 21V61M22.8 22V62.4M30.2 22V62.4M37.6 21V61', 'oak', { plain: -0.75, w: 1.2 }), p('M6.6 27H46.4V33H6.6Z', 'brass'), p('M6.6 49H46.4V55H6.6Z', 'brass'), ...[11, 26.5, 42].flatMap((x) => [rivet(x, 30, 'gold', 1.5), rivet(x, 52, 'gold', 1.5)]),
    p('M10 18C10 32 17 34 17 23H8Z', 'paper'), ball(13, 15.6, 8, 'paper'), ball(40, 15.6, 8, 'paper'), ball(26.5, 10.4, 10, 'paper'), ball(20, 19.4, 6, 'paper'), ball(33.4, 19.4, 6, 'paper'), ball(53, 12, 2.6, 'paper'), ball(48, 4.6, 1.8, 'paper'),
  ],
  // A cup of tea with a swirl of mist
  'monk/mistweaver': [
    p('M20 33C9 25 14 13 26 14.4C39 16 46 9 37 1.6', 'light', { glow: true, w: 4 }), p('M41 34C53 29 54 19 45 17.6', 'light', { glow: true, w: 3 }), p('M7 59.4H57L50 64H14Z', 'jade'), p('M8 36H56C56 50 47 60 32 60C17 60 8 50 8 36Z', 'jade'),
    p('M8 36C8 32 18 29.6 32 29.6C46 29.6 56 32 56 36C56 40 46 42.4 32 42.4C18 42.4 8 40 8 36Z', 'jade'), p('M12.4 36C12.4 33.6 21 32.2 32 32.2C43 32.2 51.6 33.6 51.6 36C51.6 38.4 43 39.8 32 39.8C21 39.8 12.4 38.4 12.4 36Z', 'moss'), p('M18 35.6C24 33.8 32 33.4 38 34', 'light', { plain: 0.6, w: 1.2 }),
    p('M20 47.6C24 53.6 32 53.6 32 48C32 53.6 40 53.6 44 47.6', 'light', { plain: 1, w: 2 }), p('M10 40C13 43 20 45.4 32 45.4C44 45.4 51 43 54 40', 'jade', { plain: -0.8, w: 0.9 }),
  ],
  // A fist in the wind
  'monk/windwalker': [
    p('M4 47C-3 23 13 1 39 2C25 8 13 21 12 43Z', 'sky', { k: 0.2 }), p('M7 38C5 24 14 11 27 6M9.4 40C8.6 27 15 16 24 10', 'sky', { plain: -0.8, w: 0.9 }), p('M60 17C67 41 52 62 26 63C41 56.6 52 43 52 24Z', 'sky', { k: 0.3 }), p('M58.4 26C60 40 52 52 40 58.6M55.8 26C56.6 38 50.6 48 42.6 54.6', 'sky', { plain: -0.8, w: 0.9 }), p('M21 50H45V63H21Z', 'red'), p('M21 54.6L45 52.4M21 58.8L45 56.6M21 62.4L45 60.6', 'red', { plain: -0.8, w: 1.1 }),
    p(pill(14, 26, 36, 27, 8), 'paper'), ...[14, 23.2, 32.4, 41.6].map((x, i) => p(pill(x, [16, 13.6, 14.6, 18][i], 8.8, [23, 25, 24, 20][i], 4), 'paper')), ...[14, 23.2, 32.4, 41.6].map((x, i) => p(`M${x + 1.4} ${[23, 21, 22, 25][i]}H${x + 7.4}M${x + 1.4} ${[27, 25.4, 26.4, 29][i]}H${x + 7.4}`, 'paper', { plain: -0.42, w: 1 })),
    p('M11.6 41C10.6 35.4 15 32.6 20 34L41 38.6C46.4 40 46 47.4 40.4 47.6L20 48C15.4 48 12.4 45.4 11.6 41Z', 'paper'), p('M23 35L21 47.6M29 36.4L27.4 47.4M35 37.8L33.6 47.4', 'paper', { plain: -0.42, w: 1 }), p('M17 52C17 57 13 60 9 63L18 61Z', 'red'),
  ],
  // A cup of light
  'paladin/holy': [
    p(disc(15, 32, 13), 'light', { glow: true }), p(star(8, 23, 7).replace(/-?[\d.]+ -?[\d.]+/g, (q) => { const [x, y] = q.split(' ').map(Number); return `${(x + 32).toFixed(1)} ${(y + 12).toFixed(1)}`; }), 'light', { glow: true }), p('M27.6 40H36.4L38 53H26Z', 'gold'), ball(32, 46, 5, 'gold'), p('M14 63.4C14 56 21 51.6 32 51.6C43 51.6 50 56 50 63.4Z', 'gold'), p('M11 21H53C53 34 45 42.6 32 42.6C19 42.6 11 34 11 21Z', 'gold'), p(pill(8.4, 16.6, 47.2, 6.6, 3), 'gold'),
    ...put(gemStar(4, 8.4, 5.4, 'blue', 'blue'), 32, 32), ...both([p('M17 27C18 32 21 36 25 38', 'gold', { plain: 0.9, w: 1.2 }), rivet(19.4, 26.6, 'red', 1.7)]), rivet(32, 58, 'red', 2),
  ],
  // A shield with the sun
  'paladin/protection': [
    p('M32 0C41 6 51 8 60 6C62 34 52 54 32 64C12 54 2 34 4 6C13 8 23 6 32 0Z', 'gold'), p('M32 7.6C24 12 16 13.6 9.6 12.8C9.4 34 16.4 49 32 57.6C47.6 49 54.6 34 54.4 12.8C48 13.6 40 12 32 7.6Z', 'blue', { t: 'flat', a: 0 }),
    p(star(14, 20, 12.6, 0).replace(/-?[\d.]+ -?[\d.]+/g, (q) => { const [x, y] = q.split(' ').map(Number); return `${(x + 32).toFixed(2)} ${(y + 30).toFixed(2)}`; }), 'gold', { k: 0.1 }), p(disc(10.4, 32, 30), 'light', { k: 0.24 }), ...put(face, 32, 29.6, 1.06), p(disc(3, 32, 30), 'shade', { plain: -1, fine: false }), ...both([rivet(8, 11, 'brass', 1.7), rivet(9.4, 32, 'brass', 1.7), rivet(19.4, 51, 'brass', 1.7)]),
  ],
  // A sword with wings
  'paladin/retribution': [
    ...put(wing('paper', 1.06), 27, 44), ...put(wing('paper', 1.06), 37, 44, 1, 0, -1), ...put([...put(grip(12, 4.6, 'red'), 0, 3), ...blade(47, 5, 'silver', 17), p('M-15 -8C-13 -2.6 -9 -2.2 -5 -2.2H5C9 -2.2 13 -2.6 15 -8C18 -1 13 4.6 6 4.6H-6C-13 4.6 -18 -1 -15 -8Z', 'gold'), ball(0, 18.4, 3.8, 'gold'), ...put(gem(2.8, 'red'), 0, 0.6)], 32, 43),
  ],
  // The sun and the moon share one face
  'priest/discipline': [
    p(disc(30, 32, 32), 'silver', { k: 0.3 }), p('M32 6.6A25.4 25.4 0 0 0 32 57.4Z', 'light', { k: 0 }), p('M32 6.6A25.4 25.4 0 0 1 32 57.4Z', 'violet', { t: 'flat', a: 45, k: 0.78 }),
    ...[-153, -126, -99, -72, -45, -18].flatMap((d, i) => put([p(i % 2 ? 'M12.6 -2.4C16 -3 17 0.6 23.4 0C18 2.6 16 2.6 12.6 2.4Z' : 'M12.4 -3.4L23.6 0L12.4 3.4Z', 'gold', { k: 0.2 })], 32, 32, 1, d - 94.5)),
    ...put(gemStar(4, 4.6, 1.7, 'light'), 48.6, 17), ...put(gemStar(4, 3.8, 1.5, 'light'), 50.6, 45), ...put(gemStar(4, 2.8, 1.2, 'light'), 43.4, 52), p('M32 18C42 16.6 49.6 23 49.6 32C49.6 41 42 47.4 32 46C40 44 44.6 38.6 44.6 32C44.6 25.4 40 20 32 18Z', 'silver', { k: 0.2 }),
    p('M32 19.6A12.4 12.4 0 0 0 32 44.4Z', 'light', { k: 0 }), p('M32 19.6A12.4 12.4 0 0 1 32 44.4Z', 'light', { k: 0.6, a: 24 }), ...put(face.map((q) => ({ ...q, fine: undefined })), 32, 32, 1.22), p('M32 6.6V19M32 45V57.4', 'silver', { plain: -1, w: 1.4 }),
    ...[45, 135, 225, 315].map((d) => rivet(32 + 27.7 * Math.cos((d * Math.PI) / 180), 32 + 27.7 * Math.sin((d * Math.PI) / 180), 'gold', 1.5)),
  ],
  // Two wings around a light
  'priest/holy': [
    ...put(wing('paper', 1.14), 27, 43), ...put(wing('paper', 1.14), 37, 43, 1, 0, -1), ...both([p('M27 45C19 47 14 52 12 59C20 60 27 55 30 48Z', 'paper', { n: 170 })]), ...ringHalf(13, 4, 'gold', 0.4, 180, 32, 8), ...ringHalf(13, 4, 'gold', 0.4, 0, 32, 8), ...drop(32, 38, 1.35, 'light', { k: 0.26, a: 60 }), ...drop(32, 41, 0.72, 'paper', { glow: true }), p('M32 27.6V32.6M27.4 33L28.8 36M36.6 33L35.2 36', 'light', { plain: -0.8, w: 0.9 }),
  ],
  // An eye in the dark
  'priest/shadow': [
    ...round(8, [p('M-5.4 -13C0 -18 -8 -24 2 -34C1 -27 10 -21 5.4 -12Z', 'violet'), p('M0 -28C1 -23 5 -20 3 -14', 'violet', { plain: 0.85, w: 1.1 })], 32, 32, 8), ball(32, 32, 17, 'void'), p('M15.6 32C21 21.6 43 21.6 48.4 32C43 42.4 21 42.4 15.6 32Z', 'paper'), p(disc(8.4, 32, 32), 'arcane', { glow: true }), p('M32 23.4C35.4 28 35.4 36 32 40.6C28.6 36 28.6 28 32 23.4Z', 'shade', { plain: -1 }), p(disc(1.8, 28.8, 28.6), 'paper', { plain: 1 }),
  ],
  // A bottle of poison and a dagger
  'rogue/assassin': [
    ...put([
      p('M26 27V17H39V27C48 30 54 37 54 45.6C54 56.4 45 63.4 32.5 63.4C20 63.4 11 56.4 11 45.6C11 37 17 30 26 27Z', 'ice'), p('M14.4 42C20 39.4 26 44 32.6 42C39 40 45 44.6 50.6 42C52 53.6 44 60 32.5 60C21 60 13 53.6 14.4 42Z', 'poison', { glow: true }),
      p('M23.6 14H41.4V19.4H23.6Z', 'brass'), p('M27 4.6H38V14H27Z', 'wood'), p('M20 37C22 34 25 32 28.4 30.8', 'paper', { plain: 1, w: 2.4 }), ...[[22, 50, 2.4], [30, 47.6, 1.7], [27, 55, 1.6]].map(([x, y, r]) => ball(x, y, r, 'light')),
    ], -5.6, 6.6, 0.88),
    ...put([...dagger('steel', 'iron', 'poison'), p('M0 -29C-5 -22 -5.6 -17 -4.6 -11L0 -14L4.6 -11C5.6 -17 5 -22 0 -29Z', 'poison', { glow: true })], 45, 22, 1.28, 192), ...drop(39.4, 65, 0.3, 'poison', { glow: true }),
  ],
  // A curved blade and gold coins
  'rogue/outlaw': [
    ...put([p('M-3 0C-7 -15 -3 -34 16 -52C19 -34 17 -14 9 0Z', 'steel', { k: 0.44, a: 20 }), p('M1 -2C-0.6 -16 3 -30 13 -43', 'steel', { plain: -0.8, w: 1.2 }), ...put(grip(13, 5), 2.8, 3), p('M-10 -3C-2 -5.4 10 -5.4 17 -2C20.4 8 15 17 6 20.4L4.4 16C10.4 13 12.6 8 11 3H-10Z', 'gold'), ball(3.4, 18.4, 3.6, 'gold')], 19, 46, 1.02, 33),
    ball(56, 54, 7, 'brass'), p(disc(12.4, 45, 48.6), 'gold', { k: 0.3 }), p(disc(9.6, 45, 48.6), 'gold', { plain: -0.8, w: 1 }), ...put(gemStar(5, 7.6, 3.2, 'light', 'gold'), 45, 49), p(disc(5, 30.6, 57.4), 'gold', { k: 0.36 }), p(disc(3, 30.6, 57.4), 'gold', { plain: -0.8, w: 0.8 }),
  ],
  // A face under a hood
  'rogue/subtlety': [
    p('M32 0C50 3 61 18 61 38C61 48 58 56 54 63.4H10C6 56 3 48 3 38C3 18 14 3 32 0Z', 'night'), p('M32 11C44 14 51 25 51 39C51 50 44 59 32 63C20 59 13 50 13 39C13 25 20 14 32 11Z', 'shade'), p('M32 2C24 12 12 20 9 36M32 2C40 12 52 20 55 36', 'night', { plain: 0.42, w: 1.3 }),
    ...both([p('M17.6 34L30 39.6L27.4 43C22.4 43 18.4 40 17.6 34Z', 'arcane', { glow: true })]), p('M13.4 46.6C19 45.6 26 42.4 32 38C38 42.4 45 45.6 50.6 46.6C50 55 43 61 32 64C21 61 14 55 13.4 46.6Z', 'violet', { k: 0.3, a: 64 }), p('M32 41.6V50M15.6 50.4C22 50 27.6 47.6 31 44.4M48.4 50.4C42 50 36.4 47.6 33 44.4M18 55C23.6 54.6 28.4 52.6 31.4 49.6M46 55C40.4 54.6 35.6 52.6 32.6 49.6M23 59C26.6 58.6 30 57 32 54.6C34 57 37.4 58.6 41 59', 'violet', { plain: -0.8, w: 1 }), ...put(gemStar(4, 5.4, 3.4, 'silver', 'ice'), 32, 13),
  ],
  // Lightning from a storm cloud
  'shaman/elemental': [
    p('M10 17H54C62 17 62 32 54 32H10C2 32 2 17 10 17Z', 'blue'), ball(14.6, 19.6, 11.6, 'blue'), ball(49, 18.6, 12, 'blue'), ball(31.4, 14, 15, 'blue'), p('M8 27.6C12 31 18 31 21.6 28M24 27.4C29 31 35 31 39 27.4M42 28C46 31 52 31 56 27.4', 'blue', { plain: -0.55, w: 1.5 }),
    p('M36 23L17 43H29.6L22 64L49 37H36.4L45 23Z', 'light', { glow: true }), p('M37.6 24.4L23 41H33.4L28 55L43 39.4H32.4L41 24.4Z', 'gold'), ...put(bolt('light'), 9, 47, 0.4, 12), ...put(bolt('light'), 56, 46, 0.4, -12),
  ],
  // An axe with lightning
  'shaman/enhancement': [
    ...put(bolt('sky'), 12, 38, 0.92, 18), ...put(bolt('sky'), 53, 45, 0.7, -16), ...put(axe('cold', 'wood', 'brass'), 28, 35, 1.08, 24), 
  ],
  // A wave
  'shaman/restoration': [
    p('M2 62C0 32 15 5 40 5C54 5 63 14 63 26C63 36 55 42 46 40C51 36 51 28 43 26.6C34 25 28 34 31 44C33 53 44 60 62 62Z', 'water', { k: 0.12 }), p('M7 60C6 38 16 15 37 9.6M12 60C11.6 41 20 21 37 14.6M17.6 60C17 45 23 28 36 20M23.4 60.4C21.6 49 24.6 37 32 29.6M29.4 61C26.6 54 26.6 46 28.4 41M46 40C49.6 36.6 50.4 31 48 27', 'sky', { plain: -0.8, w: 1.1 }),
    ...[[40, 5, 4.6], [49.6, 7.4, 5], [57, 13.4, 4.8], [60.4, 22, 4.4], [59, 31, 3.8], [53, 37.6, 3.2], [31, 7, 3.6]].map(([x, y, r]) => ball(x, y, r, 'paper')), ...drop(48, 49, 0.62, 'light', { glow: true }), ball(38, 45, 1.8, 'paper'), ball(57, 44, 1.5, 'paper'),
  ],
  // An hourglass
  'warlock/affliction': [
    p('M17 7H47C47 21 38 27 35 32C38 37 47 43 47 57H17C17 43 26 37 29 32C26 27 17 21 17 7Z', 'ice'), p('M20.6 18H43.4C41 24 35 28 32 32.6C29 28 23 24 20.6 18Z', 'poison', { glow: true }), p('M32 32V46', 'poison', { glow: true, w: 1.8 }), p('M20 56C20 49 26 45 32 43C38 45 44 49 44 56Z', 'poison', { glow: true }), p('M22 11C22 18 26 23 29 27', 'paper', { plain: 1, w: 2 }),
    ...both([p('M8.6 8H14.4L13.4 32L14.4 56H8.6L9.8 32Z', 'bone'), ball(11.5, 32, 3.8, 'bone')]), p(pill(4, 1, 56, 9, 2.6), 'iron'), p(pill(4, 54, 56, 9, 2.6), 'iron'), ...[11.5, 32, 52.5].flatMap((x) => [rivet(x, 5.5, 'poison', 1.8), rivet(x, 58.5, 'poison', 1.8)]),
  ],
  // The head of a demon
  'warlock/demonology': [
    ...both([p('M22 25C8 26 -1 14 4 -1C9 10 18 13 29 14Z', 'bone'), p('M5.6 9L10 7.6M9 15.4L13.4 12.4M14 20L18 15.6', 'bone', { plain: -0.75, w: 1.3 }), p('M15 28L4 24L9 36L17 40Z', 'demon', { n: 200 })]), p('M32 11C44 11 52 18 52 29C52 42 44 48 40 58L32 64L24 58C20 48 12 42 12 29C12 18 20 11 32 11Z', 'demon'),
    ...both([p('M32 29L15 20L12.6 29L28 37.6Z', 'demon', { n: -100 }), p('M17 31L29.4 36.8L27 40C21.8 39.6 18 36.4 17 31Z', 'fel', { glow: true }), p('M23.6 34.4C24.8 36 24.8 37.6 23.8 39C22.6 37.6 22.6 36 23.6 34.4Z', 'shade', { plain: -1 })]), p('M32 13V24M27 14L29 22M37 14L35 22', 'demon', { plain: -0.6, w: 1.7 }), p('M29 40L32 36L35 40L34 44H30Z', 'demon', { n: -90 }), p('M21.6 47H42.4L38.6 55L32 58.4L25.4 55Z', 'shade'), ...both([p('M22.6 47H28L25.8 54ZM28.6 47H32L30.4 51.6Z', 'bone')]),
  ],
  // A falling star of fire
  'warlock/destruction': [
    p('M65 -2C52 -1 44 1 36 5L38 1C24 6 12 16 4 30L38 61C52 52 60 40 64 26L59.6 28C63 19 65 9 65 -2Z', 'lava', { k: 0.3, a: -45 }), p('M56 7C41 11 25 19 13 33L33 53C46 40 53 24 56 7Z', 'fire', { glow: true }), p('M61 2C44 7 25 15 10 30M50 13C38 17 26 24 17 34M45 20C37 25 30 31 25 38M50 14C46 26 40 37 32 47M61 4C57 22 49 40 38 55', 'fire', { plain: -0.8, w: 1 }),
    p('M20 25L33 28L41 39L38 53L26 62L11 59L3 47L7 32Z', 'stone'), p('M20 25L33 28L27 38L14 35Z', 'stone', { n: -110 }), p('M27 38L41 39L38 53L29 50Z', 'stone', { n: 20 }), p('M14 35L27 38L29 50L18 53L10 45Z', 'stone', { n: -150 }), p('M13 35L27 38.4L29 50L18 53.4L10 45.4M27 38.4L33 28.4M29 50L38 52.6M18 53.4L14 59.4M10 45.4L4 46.4', 'fire', { glow: true, w: 1.4 }),
  ],
  // A great sword in front of a banner
  'warrior/arms': [
    p('M9 7H55V47L43.6 41.6L32 52L20.4 41.6L9 47Z', 'red', { t: 'flat', a: 90, k: 0.5 }), p('M13.6 7V40.6M50.4 7V40.6', 'gold', { plain: 0.2, w: 1.8 }), p(pill(4, 1.6, 56, 6.4, 3), 'wood'), ball(4.6, 4.8, 3.6, 'gold'), ball(59.4, 4.8, 3.6, 'gold'),
    ...put([...put(grip(15, 5), 0, 3), ...blade(43, 7, 'steel', 11), p('M-19 -4L-7 -5H7L19 -4L17.4 4H7L4 6H-4L-7 4H-17.4Z', 'brass'), p('M-7 -5H7L4.6 -12H-4.6Z', 'brass'), ...put(gemStar(4, 5.6, 3.8, 'red'), 0, -1), ball(0, 21, 4.2, 'brass')], 32, 20.4, 1, 180),
  ],
  // Two crossed axes
  'warrior/fury': [...put(axe('steel', 'wood', 'red'), 28.6, 34, 1, -36, -1), ...put(axe('steel', 'wood', 'red'), 35.4, 34, 1, 36)],
  // A round shield
  'warrior/protection': [
    p(disc(31, 32, 32), 'steel'), p(disc(25, 32, 32), 'oak', { t: 'grain', a: 48, long: 90 }), p('M17 12V52M24.4 8V56M39.6 8V56M47 12V52', 'oak', { plain: -0.75, w: 1.3 }), p('M27.4 5H36.6L35 32L36.6 59H27.4L29 32Z', 'brass'), p('M5 27.4V36.6L32 35L59 36.6V27.4L32 29Z', 'brass'), p(disc(12.6, 32, 32), 'steel'), ball(32, 32, 8.4, 'steel'), ...put(gem(3.4, 'red'), 32, 32),
    ...Array.from({ length: 8 }, (_, i) => rivet(32 + 28 * Math.cos((i + 0.5) * Math.PI / 4), 32 + 28 * Math.sin((i + 0.5) * Math.PI / 4), 'gold', 1.8)),
  ],
  // A drop of blood with a rune
  'deathknight/blood': [
    p('M32 -2C43 15 57 27 57 42C57 55 46 64 32 64C18 64 7 55 7 42C7 27 21 15 32 -2Z', 'blood'), p('M28 14C21 24 14 32 13.4 41M24.6 24C20 30 17.6 35 17.4 41', 'blood', { plain: -0.8, w: 1 }), p('M32 25V55M32 31L42 39M32 40L22 48M25 27L32 33L39 27', 'light', { glow: true, w: 2.4 }),
    ...drop(8, 11, 0.4, 'blood'), ...drop(56, 15, 0.5, 'blood'),
  ],
  // Crystals of ice
  'deathknight/frost': [
    ...[[-46, 0.62], [46, 0.62], [-24, 0.82], [24, 0.82]].flatMap(([d, k]) => put([p('M0 -48L-7.6 -36L-5.6 0H0Z', 'sky', { n: 190 }), p('M0 -48L7.6 -36L5.6 0H0Z', 'sky', { n: -10 })], 32, 60, k, d)), p('M32 -1L21.4 14L24 58H32Z', 'ice', { n: 190 }), p('M32 -1L42.6 14L40 58H32Z', 'ice', { n: -10 }), p('M32 -1L42.6 14L32 21L21.4 14Z', 'ice', { n: -110 }),
    p('M4 64C7 55 17 53 23 57C28 51 37 51 41 57C48 53 57 55 60 64Z', 'cold'), p('M27 26L28 48M37 24L36 44', 'paper', { plain: 1, w: 1.2 }),
  ],
  // A skull with green light
  'deathknight/unholy': [
    p('M32 1C49 1 61 13 61 29C61 39 56 44.6 51 47.6V56C51 61 47 63.6 42 63.6H22C17 63.6 13 61 13 56V47.6C8 44.6 3 39 3 29C3 13 15 1 32 1Z', 'bone'), ...both([p('M10 31C11 23 25 22 28.4 30C29.6 37 25 41.6 19 41C13 40.4 9.4 37 10 31Z', 'shade'), p(disc(1.9, 20, 32.6), 'poison', { glow: true }), ...glory(20, 32.6, 2.8, 5, 8)]), p('M12 43C15 45.6 19 46 22 44.6M9 24C10 20 12 17 15 14.4', 'bone', { plain: -0.8, w: 0.9 }), p('M55 24C54 20 52 17 49 14.4M52 43C49 45.6 45 46 42 44.6', 'bone', { plain: -0.8, w: 0.9 }), p('M32 37L27.4 46H36.6Z', 'shade'),
    p('M20 52V63M26 52.6V63M32 52.6V63M38 52.6V63M44 52V63', 'bone', { plain: -0.95, w: 1.7 }), p('M16 51.4C26 54 38 54 48 51.4', 'bone', { plain: -0.8, w: 1.5 }), p('M40 2L37 10L42 14L38 21', 'bone', { plain: -0.9, w: 1.6 }), 
  ],
  // A blade in a wide swing
  'demonhunter/havoc': [
    p('M-1 58C2 26 26 2 65 1C40 12 17 28 -1 58Z', 'fel', { k: 0.26 }), p('M4 46C12 28 30 12 52 5', 'fel', { plain: -0.8, w: 1 }), p('M9 66C18 42 38 25 66 23C44 33 26 43 9 66Z', 'fel', { k: 0.26 }), p('M15 56C24 42 38 32 54 27', 'fel', { plain: -0.8, w: 1 }),
    ...put([p('M-4 6C-14 -8 -12 -28 6 -42C3 -28 6 -16 14 -7Z', 'steel'), p('M-3 -3C-8 -14 -5 -26 2 -34', 'steel', { plain: 0.98, w: 1.4 }), p('M8 6C20 0 28 5 33 16C24 12 17 13 11 17Z', 'steel'), p('M-6 9L8 -8L13 -3L0 15Z', 'iron'), p('M-3 9.6L8.6 -4.4M0 12.4L11 -1', 'leather', { plain: 0.2, w: 1.6 }), rivet(4, 3, 'fel', 2.4)], 28, 41, 1, 8),
  ],
  // A burning shield
  'demonhunter/vengeance': [
    ...both([p('M12 22L-1 12L6 30ZM13 41L0 47L16 52Z', 'steel', { n: 190 })]), p('M32 2L42 9H56L53 24L57 40L45 50L32 64L19 50L7 40L11 24L8 9H22Z', 'iron'), p('M32 10L39.6 15H49L47 25L49.6 37.6L40.4 45.4L32 54L23.6 45.4L14.4 37.6L17 25L15 15H24.4Z', 'shade'), ...put(fire('lava', false), 32, 31, 0.68), ...both([rivet(13.4, 13, 'fire', 1.7), rivet(12.4, 38.6, 'fire', 1.7)]), rivet(32, 6.4, 'fire', 1.8), rivet(32, 58.6, 'fire', 1.8),
  ],
};
