/**
 * Border art. Each class has its own family, and each subclass adds its icon, colour and small sign.
 * A border is not made of tiles. It is drawn for the exact size of its box: every rail, stem and edge is one unbroken line from corner
 * to corner, and the ornaments are spaced so that a whole number of them fits on both sides of the middle.
 */
import { drawIcon } from './icons';
import type { Palette, Ramp } from './palette';
import { at, box, disc, graph, Pen, star, type Matrix, type Paint, type Shade, type Shape } from './draw';

const spikes = (n: number, r1: number, r2: number) => star(n, r1, r2);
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

/** "up" turns a sign back, so that it is upright on every side. */
interface Ink { m: Ramp; n: Ramp; a: Ramp; s: string; e: string; panel: string; field: string; pip: string; up: [number, number, number, number] }
/** One side of a border. The middle is x = 0, the outside is y = 0 and the inside is y = 48 (or 24 for a small border). */
interface Side { p: Pen; c: Ink; L: number }
interface Art { inset: number; seat: number; side: (s: Side) => void; corner: (p: Pen, c: Ink) => void; small: (s: Side) => void; badge: (p: Pen, c: Ink) => void }

// ---- Parts that several borders share ----
const PI = Math.PI;
const shade = (r: Ramp, y1: number, y2: number, back = false): Shade => ({ stops: back ? [r[2], r[1], r[0]] : r, y1, y2, flat: r[1] });
const round = (r: Ramp, y1: number, y2: number): Shade => ({ stops: [r[1], r[0], r[1], r[2]], y1, y2, flat: r[1] });
/** The distance between ornaments, so that a whole number of them fits on each half. */
const fitted = (L: number, want: number) => L / 2 / Math.max(1, Math.round(L / 2 / want - 0.1));
/** Runs once for every place on both halves. "f" is 1 on the right and -1 on the left, so that the halves mirror each other. */
function along(L: number, step: number, shift: number, draw: (x: number, f: 1 | -1, i: number) => void, edge = 6) {
  for (let i = 0; ; i++) { const x = (i + shift) * step; if (x > L / 2 - edge + 0.01) break; draw(x, 1, i); if (x > 0) draw(-x, -1, i); }
}
const rail = (p: Pen, layer: number, L: number, y: number, h: number, fill: Paint['fill'], more = 26) => p.add(layer, box(-L / 2 - more, y, L + more * 2, h), { fill });
const line = (p: Pen, layer: number, L: number, y: number, w: number, stroke: string, o?: number, more = 26) => p.add(layer, `M${-L / 2 - more} ${y}H${L / 2 + more}`, { stroke, w, o });
const middle = (c: Ink) => (c.s === c.a[0] ? c.a[0] : c.a[1]);
const upright = (c: Ink, x: number, y: number, k = 1): Matrix => [c.up[0] * k, c.up[1] * k, c.up[2] * k, c.up[3] * k, x, y];
const sign = (p: Pen, layer: number, c: Ink, x: number, y: number, k: number, fill: string, rim = '', w = 1.4) => {
  const d = PIPS[c.pip] ?? PIPS.dot;
  const m = upright(c, x, y, k);
  if (rim) p.add(layer, d, { stroke: rim, w, round: true }, m);
  p.add(layer, d, { fill, even: true }, m);
};
const bead = (p: Pen, layer: number, x: number, y: number, r: number, k: Ramp, e: string) => p.add(layer, disc(r + 0.9, x, y), { fill: e }).add(layer, disc(r, x, y), { fill: k[1] }).add(layer + 0.1, disc(r * 0.72, x - r * 0.1, y - r * 0.14), { fill: k[0], o: 0.55 }).add(layer + 0.2, disc(r * 0.26, x - r * 0.32, y - r * 0.36), { fill: '#ffffff', o: 0.8 });
/** Two halves of a leaf, a rim and a middle line. */
function leaf(p: Pen, layer: number, k: Ramp, e: string, m: Matrix, w = 1.1) {
  p.add(layer, 'M0 1C-7 -3 -7.4 -11 0 -18C7.4 -11 7 -3 0 1Z', { fill: k[1], stroke: e, w, round: true }, m).add(layer + 0.1, 'M0 0C-5.6 -4 -5.8 -10.6 0 -16.6Z', { fill: k[0], o: 0.85 }, m)
    .add(layer + 0.2, 'M0 0V-13.4M0 -4L3.4 -7.2M0 -7.6L3 -10.6M0 -4L-3.4 -7.2M0 -7.6L-3 -10.6', { stroke: e, w: 0.55, o: 0.6, round: true }, m);
}
/** A stem with a rim and a light edge. */
function stem(p: Pen, layer: number, f: (x: number) => number, a: number, b: number, w: number, k: Ramp, e: string, step: number) {
  p.add(layer, graph(f, a, b, step), { stroke: e, w: w + 1.9 }).add(layer + 0.1, graph(f, a, b, step), { stroke: k[1], w }).add(layer + 0.2, graph(f, a, b, step, -w * 0.24), { stroke: k[0], w: w * 0.32, o: 0.95 }).add(layer + 0.2, graph(f, a, b, step, w * 0.3), { stroke: k[2], w: w * 0.24, o: 0.7 });
}
/** Two stems that pass over and under each other. They meet at the ends, under the corners. */
function twist(p: Pen, L: number, step: number, y: number, amp: number, one: [number, Ramp], two: [number, Ramp], e: string, end = 20, back = '') {
  const soft = (x: number) => { const t = Math.min(1, Math.max(0, (L / 2 + end - Math.abs(x)) / end)); return t * t * (3 - 2 * t); };
  const A = (x: number) => y + amp * soft(x) * Math.cos((PI * x) / step), B = (x: number) => y - amp * soft(x) * Math.cos((PI * x) / step), q = step / 4;
  if (back) p.add(0.5, `${graph(A, -L / 2 - end, L / 2 + end, q)}${graph(B, L / 2 + end, -L / 2 - end, q).replace('M', 'L')}Z`, { fill: back });
  stem(p, 3, A, -L / 2 - end, L / 2 + end, one[0], one[1], e, q);
  stem(p, 4, B, -L / 2 - end, L / 2 + end, two[0], two[1], e, q);
  along(L, step, 0.5, (x, _f, i) => { if (i % 2) stem(p, 5, A, x - step * 0.3, x + step * 0.3, one[0], one[1], e, q); }, 0);
}
const seatRing = (p: Pen, c: Ink, x: number, r: number, w: number, k: Ramp) => p.add(20, disc(r, x, x), { fill: c.e }).add(20.1, disc(r - 1, x, x), { fill: k[1] }).add(20.2, disc(r - 1.8, x, x), { fill: k[0], o: 0.75 }).add(20.3, disc(r - w * 0.62, x, x), { fill: k[1] }).add(20.4, disc(r - w + 0.9, x, x), { fill: c.e }).add(20.5, disc(r - w, x, x), { fill: c.field });
const smallSeat = (p: Pen, c: Ink, k: Ramp, x = 11, r = 8.6) => { p.add(20, disc(r, x, x), { fill: c.e }).add(20.1, disc(r - 0.9, x, x), { fill: k[1] }).add(20.2, disc(r - 1.4, x, x), { fill: k[0], o: 0.8 }).add(20.3, disc(r - 2.6, x, x), { fill: c.field }); sign(p, 21, c, x, x, 0.74, c.s); };

const ART: Record<string, Art> = {
  // Two living vines that twist around each other
  druid: {
    inset: 24, seat: 25,
    side: ({ p, c, L }) => {
      const s = fitted(L, 33);
      along(L, s, 0, (x, f, i) => {
        if (i === 0) { for (const g of [1, -1]) { leaf(p, 1, c.n, c.e, at(g * 3, 16, 0.78, g * 52)); leaf(p, 1, c.n, c.e, at(g * 3, 32, 0.78, 180 - g * 52)); } return; }
        leaf(p, 1, c.n, c.e, at(x - f * 1, 16.5, 0.8, f * 62)); leaf(p, 1, c.n, c.e, at(x - f * 3, 16.5, 0.66, f * 8)); leaf(p, 1, c.n, c.e, at(x - f * 1, 31.5, 0.8, 180 - f * 62)); leaf(p, 1, c.n, c.e, at(x - f * 3, 31.5, 0.66, 180 - f * 8));
      }, 14);
      twist(p, L, s, 24, 8.6, [4.8, c.m], [3.4, c.n], c.e, 20, c.panel);
      along(L, s, 0, (x, _f, i) => { if (i % 2 === 0) sign(p, 7, c, x, 24, 0.98, middle(c), c.e, 1.6); else { bead(p, 7, x - 3, 25, 2.3, c.a, c.e); bead(p, 7, x + 3, 25, 2.3, c.a, c.e); bead(p, 7, x, 21, 2.3, c.a, c.e); } }, 14);
    },
    corner: (p, c) => {
      for (const [deg, k, r] of [[-45, 1.02, 16], [-78, 0.86, 16], [-12, 0.86, 16], [-108, 0.72, 17], [18, 0.72, 17], [100, 0.7, 17], [170, 0.7, 17]]) { const a = ((deg - 90) * PI) / 180; leaf(p, 10, c.n, c.e, at(25 + r * Math.cos(a), 25 + r * Math.sin(a), k, deg)); }
      seatRing(p, c, 25, 19.4, 5.4, c.m);
      for (let i = 0; i < 18; i++) p.add(20.35, 'M-1.6 -17.6C0.6 -16.8 0.8 -15.6 -0.6 -14.8', { stroke: c.m[2], w: 0.9, o: 0.8, round: true }, at(25, 25, 1, i * 20));
      for (const [x, y] of [[43.6, 22], [22, 43.6]]) bead(p, 21, x, y, 2.4, c.a, c.e);
    },
    small: ({ p, c, L }) => { const s = fitted(L, 17); along(L, s, 0, (x, f, i) => { if (i % 2) { leaf(p, 1, c.n, c.e, at(x, 8.4, 0.42, f * 58), 1.6); leaf(p, 1, c.n, c.e, at(x, 15.6, 0.42, 180 - f * 58), 1.6); } }, 8); twist(p, L, s, 12, 3.7, [2.5, c.m], [1.9, c.n], c.e, 12, c.panel); },
    badge: (p, c) => { for (const deg of [-45, -88, -2]) { const a = ((deg - 90) * PI) / 180; leaf(p, 10, c.n, c.e, at(11 + 7 * Math.cos(a), 11 + 7 * Math.sin(a), 0.5, deg), 1.5); } smallSeat(p, c, c.m); },
  },
  // Stitched leather with arrows pressed into it
  hunter: {
    inset: 28, seat: 24,
    side: ({ p, c, L }) => {
      const s = fitted(L, 62), t = fitted(L, 8.4);
      rail(p, 1, L, 10, 28, c.e); rail(p, 1.1, L, 11, 26, round(c.m, 11, 37)); line(p, 1.2, L, 12.2, 1, c.m[0], 0.9); line(p, 1.2, L, 20.4, 0.8, c.m[2], 0.5); line(p, 1.2, L, 27.6, 0.8, c.m[2], 0.5);
      along(L, t, 0.5, (x, f) => { for (const y of [16.2, 31.8]) { p.add(2, 'M-2.7 1.1L2.7 -0.3', { stroke: c.m[2], w: 2.3, round: true }, at(x, y + 0.5, 1, 0, f)); p.add(2.1, 'M-2.7 0.7L2.7 -0.7', { stroke: c.n[0], w: 1.8, round: true }, at(x, y, 1, 0, f)); } }, 0);
      const arrow = 'M-17 0H12M12 -3.6L19 0L12 3.6ZM-17 0L-21 -3.4M-13.6 0L-17.6 -3.4M-10.2 0L-14.2 -3.4M-17 0L-21 3.4M-13.6 0L-17.6 3.4M-10.2 0L-14.2 3.4';
      along(L, s, 0.5, (x, f) => { const m = at(x, 24, Math.min(1, s / 58), 0, f); p.add(3, arrow, { stroke: c.m[0], w: 1.4, round: true, o: 0.9 }, [m[0], m[1], m[2], m[3], x, 25]).add(3.1, arrow, { stroke: c.e, w: 1.4, round: true }, m); }, 12);
      along(L, s, 0, (x) => { p.add(4, disc(8.6, x, 24), { fill: c.e }).add(4.1, disc(7.6, x, 24), { fill: c.n[1] }).add(4.2, disc(6.2, x, 24), { fill: c.field }); sign(p, 4.3, c, x, 24, 0.78, c.s); }, 14);
    },
    corner: (p, c) => {
      const patch = 'M49 9H36C31 3 20 0 9 5C6 6 6 6 5 9C0 20 3 31 9 36V49H39V39H49Z';
      for (const [deg, k] of [[-45, 1], [-66, 0.84], [-24, 0.84]]) p.add(9, 'M0 -14C-5 -20 -4 -27 0 -33C4 -27 5 -20 0 -14Z', { fill: c.a[1], stroke: c.e, w: 1.1, round: true }, at(24, 24, k, deg)).add(9.1, 'M0 -14V-31M0 -20L-2.6 -23M0 -20L2.6 -23M0 -24L-2.4 -27M0 -24L2.4 -27', { stroke: c.e, w: 0.7, o: 0.7, round: true }, at(24, 24, k, deg));
      p.add(10, patch, { fill: c.m[1], stroke: c.e, w: 1.8, round: true }).add(10.1, 'M46 13H35C30 7 20 4.4 11.4 8.4C9.4 9.4 9.4 9.4 8.4 11.4C4.4 20 7 30 13 35V46', { stroke: c.m[0], w: 1.2, round: true });
      seatRing(p, c, 24, 16.4, 4.4, c.n);
      for (let i = 0; i < 20; i++) p.add(20.6, 'M-1.5 -14.2H1.5', { stroke: c.m[2], w: 1.3, round: true }, at(24, 24, 1, i * 18));
      for (const [x, y] of [[43.4, 34], [34, 43.4]]) bead(p, 21, x, y, 2, c.n, c.e);
    },
    small: ({ p, c, L }) => { const t = fitted(L, 7.4); rail(p, 1, L, 6.4, 11.2, c.e, 13); rail(p, 1.1, L, 7.3, 9.4, round(c.m, 7, 17), 13); along(L, t, 0.5, (x, f) => p.add(2, 'M-2.1 0.7L2.1 -0.5', { stroke: c.m[2], w: 1.9, round: true }, at(x, 12.4, 1, 0, f)).add(2.1, 'M-2.1 0.5L2.1 -0.7', { stroke: c.n[0], w: 1.5, round: true }, at(x, 12, 1, 0, f)), 0); },
    badge: (p, c) => { p.add(9, 'M25 6H15C11 2 6 1 3 3C1 6 2 11 6 15V25H18V18H25Z', { fill: c.m[1], stroke: c.e, w: 1.2, round: true }); smallSeat(p, c, c.n); },
  },
  // Fine arcs and cut gems between two rails
  mage: {
    inset: 26, seat: 25,
    side: ({ p, c, L }) => {
      const s = fitted(L, 27);
      rail(p, 0.5, L, 11, 26, c.field); rail(p, 1, L, 9.4, 3.4, c.e); rail(p, 1.1, L, 10.2, 1.8, c.m[0]); rail(p, 1, L, 35.2, 3.4, c.e); rail(p, 1.1, L, 36, 1.8, c.m[0]); line(p, 1.2, L, 15, 0.7, c.m[1], 0.9); line(p, 1.2, L, 33, 0.7, c.m[1], 0.9);
      twist(p, L, s, 24, 7, [1.5, c.m], [1.5, c.n], c.e, 16);
      along(L, s, 0.5, (x) => p.add(6, star(4, 4.6, 1.3), { fill: c.a[1], stroke: c.e, w: 0.7 }, at(x, 24)), 4);
      along(L, s, 0, (x, _f, i) => {
        p.add(6, 'M-3.6 9.8C-1.6 8.4 -0.8 5 0 0.6C0.8 5 1.6 8.4 3.6 9.8Z', { fill: c.m[0], stroke: c.e, w: 0.8, round: true }, at(x, 0));
        if (i % 2) { p.add(7, 'M0 -8L6 0L0 8L-6 0Z', { fill: c.n[1], stroke: c.e, w: 1.1, round: true }, at(x, 24)).add(7.1, 'M0 -7L-5 0H0Z', { fill: c.n[0] }, at(x, 24)).add(7.1, 'M0 7L5 0H0Z', { fill: c.n[2] }, at(x, 24)).add(7.2, 'M-5.4 0H5.4M0 -7.4V7.4', { stroke: c.e, w: 0.5, o: 0.5 }, at(x, 24)); }
        else { p.add(7, disc(7.4, x, 24), { fill: c.e }).add(7.1, disc(6.4, x, 24), { fill: c.panel }); sign(p, 7.2, c, x, 24, 0.78, c.s); }
      }, 12);
    },
    corner: (p, c) => {
      p.add(10, star(8, 27, 19.4), { fill: c.m[1], stroke: c.e, w: 1.2, round: true }, at(25, 25)).add(10.1, star(8, 24.6, 17.8), { fill: c.panel }, at(25, 25));
      for (const turn of [0, 45]) p.add(11, 'M-15.6 -15.6H15.6V15.6H-15.6Z', { stroke: c.e, w: 3 }, at(25, 25, 1, turn)).add(11.1, 'M-15.6 -15.6H15.6V15.6H-15.6Z', { stroke: turn ? c.n[1] : c.m[0], w: 1.5 }, at(25, 25, 1, turn));
      seatRing(p, c, 25, 16, 3.2, c.m);
      for (let i = 0; i < 8; i++) bead(p, 21, 25 + 23.6 * Math.sin((i * PI) / 4), 25 - 23.6 * Math.cos((i * PI) / 4), i % 2 ? 1.9 : 1.5, i % 2 ? c.a : c.n, c.e);
    },
    small: ({ p, c, L }) => { const s = fitted(L, 15); line(p, 1, L, 6.4, 1.9, c.e, 1, 13); line(p, 1.1, L, 6.4, 0.9, c.m[0], 1, 13); line(p, 1, L, 17.6, 1.9, c.e, 1, 13); line(p, 1.1, L, 17.6, 0.9, c.m[0], 1, 13); twist(p, L, s, 12, 3.1, [0.9, c.m], [0.9, c.n], c.e, 10); along(L, s, 0, (x) => p.add(6, 'M0 -2.9L2.6 0L0 2.9L-2.6 0Z', { fill: c.a[1], stroke: c.e, w: 0.8, round: true }, at(x, 12)), 5); },
    badge: (p, c) => { p.add(10, star(8, 12.6, 9.4), { fill: c.m[1], stroke: c.e, w: 1, round: true }, at(11, 11)); smallSeat(p, c, c.m, 11, 8.2); },
  },
  // Bamboo with cord and leaves
  monk: {
    inset: 25, seat: 25,
    side: ({ p, c, L }) => {
      const s = fitted(L, 50);
      rail(p, 2, L, 15, 18, c.e); rail(p, 2.1, L, 16, 16, round(c.m, 16, 32));
      along(L, s, 0.5, (x, f) => {
        leaf(p, 1, c.n, c.e, at(x + f * 1, 16, 0.82, f * 68)); leaf(p, 1, c.n, c.e, at(x - f * 1, 16, 0.7, f * 22)); leaf(p, 1, c.n, c.e, at(x + f * 1, 32, 0.74, 180 - f * 66)); leaf(p, 1, c.n, c.e, at(x - f * 1, 32, 0.6, 180 - f * 18));
        p.add(3, 'M-3.4 -9.6C-1.2 -10.8 1.2 -10.8 3.4 -9.6V9.6C1.2 10.8 -1.2 10.8 -3.4 9.6Z', { fill: shade(c.m, 13, 35), stroke: c.e, w: 1.1, round: true }, at(x, 24)).add(3.1, 'M0 -10V10', { stroke: c.e, w: 0.8, o: 0.7 }, at(x, 24));
      }, 4);
      along(L, s, 0, (x) => { const h = s / 2 - 7; p.add(2.3, `M${x - h} 19.6H${x + h}`, { stroke: '#ffffff', w: 1.6, o: 0.5, round: true }); sign(p, 4, c, x, 24.4, 0.84, c.s, c.m[0], 1.2); }, 12);
    },
    corner: (p, c) => {
      for (const turn of [false, true]) { const m: Matrix = turn ? [0, 1, 1, 0, 0, 0] : [1, 0, 0, 1, 0, 0]; const l = turn ? 11 : 10; p.add(l, 'M50 15H3C1 15 1 33 3 33H50Z', { fill: c.e }, m).add(l + 0.1, 'M50 16H4C2.6 16 2.6 32 4 32H50Z', { fill: turn ? c.m[1] : round(c.m, 16, 32) }, m).add(l + 0.2, 'M5 19.6H48', { stroke: '#ffffff', w: 1.6, o: 0.5, round: true }, m).add(l + 0.2, 'M5 29H48', { stroke: c.m[2], w: 2.6, o: 0.45, round: true }, m); }
      for (const [x, y, t] of [[41, 24, 0], [24, 41, 1]] as const) for (const q of [-3, 0, 3]) p.add(12, 'M0 -10.4C1.4 -4 1.4 4 0 10.4', { stroke: c.e, w: 3.3, round: true }, at(x + (t ? 0 : q), y + (t ? q : 0), 1, t ? 90 : 0)).add(12.1, 'M0 -10.4C1.4 -4 1.4 4 0 10.4', { stroke: c.a[1], w: 2, round: true }, at(x + (t ? 0 : q), y + (t ? q : 0), 1, t ? 90 : 0));
      seatRing(p, c, 24, 16.6, 3.4, c.m);
      p.add(20.6, 'M24 11.6A12.6 12.6 0 1 1 14 16.6C17 12.8 20 12.4 24 13.2A11 11 0 1 0 34 20C32 15 28 12.4 24 11.6Z', { fill: c.a[1], o: 0.6 });
    },
    small: ({ p, c, L }) => { const s = fitted(L, 26); rail(p, 2, L, 7.4, 9.2, c.e, 13); rail(p, 2.1, L, 8.2, 7.6, round(c.m, 8, 16), 13); along(L, s, 0.5, (x, f) => { leaf(p, 1, c.n, c.e, at(x, 8, 0.4, f * 60), 1.6); p.add(3, 'M-1.5 -5C-0.5 -5.6 0.5 -5.6 1.5 -5V5C0.5 5.6 -0.5 5.6 -1.5 5Z', { fill: c.m[1], stroke: c.e, w: 0.8 }, at(x, 12)); }, 3); },
    badge: (p, c) => { for (const m of [[1, 0, 0, 1, 0, 0], [0, 1, 1, 0, 0, 0]] as Matrix[]) p.add(10, 'M25 7.4H2C1 7.4 1 16.6 2 16.6H25Z', { fill: c.m[1], stroke: c.e, w: 0.9 }, m); smallSeat(p, c, c.a, 11.6); },
  },
  // Gold mouldings with enamel between them
  paladin: {
    inset: 30, seat: 25,
    side: ({ p, c, L }) => {
      const s = fitted(L, 45), b = s / Math.max(3, Math.round(s / 6.4));
      rail(p, 1, L, 9, 31, c.e); rail(p, 1.1, L, 10, 6.4, round(c.m, 10, 16.4)); rail(p, 1.1, L, 32.6, 6.4, round(c.m, 32.6, 39)); rail(p, 1.1, L, 17.4, 14.2, shade(c.n, 14, 38)); line(p, 1.2, L, 18.2, 0.9, c.n[2], 0.5);
      along(L, b, 0.5, (x) => p.add(2, disc(1.5, x, 13.2), { fill: '#ffffff', o: 0.75 }).add(2, disc(1.5, x, 35.8), { fill: '#ffffff', o: 0.6 }), 0);
      along(L, s, 0.5, (x) => { for (const g of [1, -1]) p.add(3, 'M0.6 0C3 -5.4 8 -6 12.4 -4.4C9.6 -3.6 9 -2 10.6 0C9 2 9.6 3.6 12.4 4.4C8 6 3 5.4 0.6 0Z', { fill: c.m[1], stroke: c.e, w: 0.8, round: true }, at(x, 24.5, Math.min(1, s / 42), 0, g)).add(3.1, 'M2 0H8.4', { stroke: c.m[0], w: 1.2, round: true }, at(x, 24.5, Math.min(1, s / 42), 0, g)); bead(p, 4, x, 24.5, 2, c.a, c.e); }, 12);
      along(L, s, 0, (x) => { p.add(3, 'M0 -21.6C1.6 -17.6 4 -15.6 8 -14.4H-8C-4 -15.6 -1.6 -17.6 0 -21.6Z', { fill: c.m[0], stroke: c.e, w: 0.9, round: true }, at(x, 24.5)).add(4, 'M0 -13L11 0L0 13L-11 0Z', { fill: c.m[1], stroke: c.e, w: 1.1, round: true }, at(x, 24.5)).add(4.1, 'M0 -11.6L-9.8 0H0Z', { fill: c.m[0] }, at(x, 24.5)).add(4.1, 'M0 11.6L9.8 0H0Z', { fill: c.m[2], o: 0.6 }, at(x, 24.5)).add(4.2, disc(6, x, 24.5), { fill: c.panel, stroke: c.e, w: 0.8 }); sign(p, 4.3, c, x, 24.5, 0.74, c.s); }, 14);
    },
    corner: (p, c) => {
      for (let i = 0; i < 9; i++) p.add(9, i % 2 ? 'M-3 -14L0 -26L3 -14Z' : 'M-3.4 -14L0 -32L3.4 -14Z', { fill: i % 2 ? c.m[1] : c.m[0], stroke: c.e, w: 1, round: true }, at(25, 25, 1, -45 + (i - 4) * 21));
      const shield = 'M0 -21.6C7 -17 14 -15.6 21.4 -16.6C21.6 2 16 15 0 22C-16 15 -21.6 2 -21.4 -16.6C-14 -15.6 -7 -17 0 -21.6Z', m = (k: number) => upright(c, 25, 25, k);
      p.add(20, shield, { fill: c.m[1], stroke: c.e, w: 1.8, round: true }, m(1)).add(20.1, shield, { fill: c.m[0], o: 0.8 }, m(0.9)).add(20.2, shield, { fill: c.m[1], stroke: c.e, w: 1 }, m(0.857)).add(20.3, shield, { fill: c.field }, m(0.816));
    },
    small: ({ p, c, L }) => { const s = fitted(L, 20); rail(p, 1, L, 5.6, 12.8, c.e, 13); rail(p, 1.1, L, 6.4, 2.8, round(c.m, 6.4, 9.2), 13); rail(p, 1.1, L, 14.8, 2.8, round(c.m, 14.8, 17.6), 13); rail(p, 1.1, L, 10, 4, c.n[0], 13); along(L, s, 0, (x) => p.add(3, 'M0 -4L4 0L0 4L-4 0Z', { fill: c.m[0], stroke: c.e, w: 0.8, round: true }, at(x, 12)).add(3.1, 'M0 -2L2 0L0 2L-2 0Z', { fill: c.a[1] }, at(x, 12)), 6); },
    badge: (p, c) => { const m = upright(c, 11.5, 11.5); p.add(20, 'M0 -11C3.6 -8.6 7 -7.8 10.6 -8.2C10.8 1.4 8 8 0 11.4C-8 8 -10.8 1.4 -10.6 -8.2C-7 -7.8 -3.6 -8.6 0 -11Z', { fill: c.m[1], stroke: c.e, w: 1.2, round: true }, m).add(20.1, 'M0 -8.4C3 -6.6 5.6 -5.8 8.4 -6C8.4 1.2 6 6.2 0 9C-6 6.2 -8.4 1.2 -8.4 -6C-5.6 -5.8 -3 -6.6 0 -8.4Z', { fill: c.field }, m); sign(p, 21, c, 11.5, 11.5, 0.76, c.s); },
  },
  // Pointed arches of a church window
  priest: {
    inset: 40, seat: 25,
    side: ({ p, c, L }) => {
      const s = fitted(L, 18), arch = `M${-s} 38V24C${-s} 15 ${-s * 0.45} 9 0 5.4C${s * 0.45} 9 ${s} 15 ${s} 24V38`, k = [c.n[0], c.panel];
      along(L, s, 0, (x) => p.add(1, `${arch}Z`, { fill: { stops: k, y1: 4, y2: 38, flat: c.n[0] } }, at(x, 0)).add(2, arch, { stroke: c.e, w: 4 }, at(x, 0)), 0);
      along(L, s, 0, (x) => p.add(3, arch, { stroke: c.m[1], w: 2.2 }, at(x, 0)).add(3.1, arch, { stroke: c.m[0], w: 0.8 }, at(x, 0)), 0);
      rail(p, 4, L, 36, 7, c.e); rail(p, 4.1, L, 37, 5, round(c.m, 37, 42));
      along(L, s, 0.5, (x, _f, i) => { if (i % 2) p.add(5, 'M0 -4.4C2 -1.4 3 0 3 1.6A3 3 0 0 1 -3 1.6C-3 0 -2 -1.4 0 -4.4Z', { fill: c.n[1], stroke: c.e, w: 0.7 }, at(x, 28)); else sign(p, 5, c, x, 28.4, 0.8, middle(c), c.e, 1.1); }, 6);
      along(L, s, 0, (x) => bead(p, 6, x, 4.6, 2.2, c.a, c.e), 4);
    },
    corner: (p, c) => {
      const petals = [[25, 9], [41, 25], [25, 41], [9, 25]];
      p.add(9, 'M50 36H36V50H43V43H50Z', { fill: c.m[1], stroke: c.e, w: 1 });
      for (const [x, y] of petals) p.add(10, disc(10.6, x, y), { fill: c.e }); for (const [x, y] of petals) p.add(10.1, disc(9.6, x, y), { fill: c.m[1] }).add(10.2, disc(8.4, x, y), { fill: c.m[0] }); for (const [x, y] of petals) p.add(10.3, disc(7.2, x, y), { fill: c.n[0], stroke: c.e, w: 0.7 });
      seatRing(p, c, 25, 18, 3.8, c.m);
      for (let i = 0; i < 24; i++) p.add(20.6, disc(0.7), { fill: c.m[0], stroke: c.e, w: 0.4 }, at(25 + 16 * Math.sin((i * PI) / 12), 25 - 16 * Math.cos((i * PI) / 12)));
      for (const [x, y] of [[8.6, 8.6], [41.4, 8.6], [8.6, 41.4]]) bead(p, 21, x, y, 2.5, c.a, c.e);
    },
    small: ({ p, c, L }) => { const s = fitted(L, 9.6), arch = `M${-s} 18V12C${-s} 8 ${-s * 0.45} 5.4 0 3.6C${s * 0.45} 5.4 ${s} 8 ${s} 12V18`; along(L, s, 0, (x) => p.add(1, `${arch}Z`, { fill: c.n[0] }, at(x, 0)).add(2, arch, { stroke: c.e, w: 2.1 }, at(x, 0)), 0); along(L, s, 0, (x) => p.add(3, arch, { stroke: c.m[1], w: 1.1 }, at(x, 0)), 0); rail(p, 4, L, 16.6, 3.8, c.e, 13); rail(p, 4.1, L, 17.3, 2.4, c.m[0], 13); },
    badge: (p, c) => { for (const [x, y] of [[11, 4.6], [17.4, 11], [11, 17.4], [4.6, 11]]) p.add(10, disc(5, x, y), { fill: c.e }).add(10.1, disc(4.2, x, y), { fill: c.m[0] }); smallSeat(p, c, c.m); },
  },
  // Daggers in a line, point to handle
  rogue: {
    inset: 24, seat: 25,
    side: ({ p, c, L }) => {
      const s = fitted(L, 58), k = Math.min(1.12, s / 54);
      for (const y of [13.6, 34.4]) { line(p, 1, L, y, 2.6, c.e); line(p, 1.1, L, y, 1.3, c.m[0]); }
      line(p, 1, L, 24, 1.6, c.e, 0.8);
      along(L, s, 0.5, (x, f) => {
        const m = at(x, 24, k, 0, f);
        p.add(3, 'M-4 -4.6H12L23 0L12 4.6H-4Z', { fill: c.m[1], stroke: c.e, w: 1.1, round: true }, m).add(3.1, 'M-3.6 -3.9H11.8L21.6 0H-3.6Z', { fill: c.m[0] }, m).add(3.2, 'M-2 0H15', { stroke: c.m[2], w: 0.9 }, m)
          .add(3.3, 'M-4 -9.4C-1.6 -7 -1.6 -4 -2.4 0C-1.6 4 -1.6 7 -4 9.4C-6.6 7 -7.2 4 -7 0C-7.2 -4 -6.6 -7 -4 -9.4Z', { fill: c.n[1], stroke: c.e, w: 1.1, round: true }, m)
          .add(3.3, 'M-7 -2.6H-17V2.6H-7Z', { fill: c.n[2], stroke: c.e, w: 1 }, m).add(3.4, 'M-9 -2.6L-11 2.6M-12 -2.6L-14 2.6M-15 -2.6L-16.6 2.6', { stroke: c.m[0], w: 1 }, m);
        p.add(2, 'M-9 -10.4C-2 -10.4 4 -8.4 8 -5.6M-9 10.4C-2 10.4 4 8.4 8 5.6', { stroke: c.e, w: 1.1, round: true }, m);
      }, 14);
      along(L, s, 0, (x) => { p.add(4, 'M0 -9.6L8.6 0L0 9.6L-8.6 0Z', { fill: c.m[1], stroke: c.e, w: 1.2, round: true }, at(x, 24)).add(4.1, 'M0 -7L6.2 0L0 7L-6.2 0Z', { fill: c.panel }, at(x, 24)); sign(p, 4.2, c, x, 24, 0.62, c.s); }, 10);
    },
    corner: (p, c) => {
      for (const f of [1, -1]) { const m = at(25, 25, 1, f > 0 ? -135 : -45, 1); p.add(9, 'M-3 -5H22L34 0L22 5H-3Z', { fill: c.m[1], stroke: c.e, w: 1.1, round: true }, m).add(9.1, 'M-3 -4.2H21.6L32 0H-3Z', { fill: c.m[0] }, m); }
      p.add(9.2, 'M25 25L52 25M25 25L25 52', { stroke: c.e, w: 2 });
      p.add(20, 'M25 1.6L48.4 25L25 48.4L1.6 25Z', { fill: c.m[1], stroke: c.e, w: 1.6, round: true }).add(20.1, 'M25 3.4L3.4 25H25Z', { fill: c.m[0] }).add(20.2, 'M25 7L43 25L25 43L7 25Z', { fill: c.field, stroke: c.e, w: 1.1, round: true });
      for (const [x, y] of [[25, 4], [46, 25], [25, 46], [4, 25]]) bead(p, 21, x, y, 1.9, c.a, c.e);
    },
    small: ({ p, c, L }) => { const s = fitted(L, 27); line(p, 1, L, 12, 3, c.e, 1, 13); line(p, 1.1, L, 12, 1.5, c.m[0], 1, 13); along(L, s, 0.5, (x, f) => p.add(2, 'M-9 0L-5 -3.4H4L11 0L4 3.4H-5Z', { fill: c.m[1], stroke: c.e, w: 0.9, round: true }, at(x, 12, 0.9, 0, f)).add(2.1, 'M-8 0L-4.6 -2.7H3.8L9.6 0Z', { fill: c.m[0] }, at(x, 12, 0.9, 0, f)), 6); along(L, s, 0, (x) => p.add(3, 'M0 -3.4L3 0L0 3.4L-3 0Z', { fill: c.a[1], stroke: c.e, w: 0.9, round: true }, at(x, 12)), 6); },
    badge: (p, c) => { p.add(20, 'M11 -0.4L22.4 11L11 22.4L-0.4 11Z', { fill: c.m[0], stroke: c.e, w: 1.2, round: true }).add(20.1, 'M11 3.4L18.6 11L11 18.6L3.4 11Z', { fill: c.field, stroke: c.e, w: 0.8, round: true }); sign(p, 21, c, 11, 11, 0.74, c.s); },
  },
  // Carved wood with a stepped line
  shaman: {
    inset: 28, seat: 25,
    side: ({ p, c, L }) => {
      const s = fitted(L, 31), t = s / 3;
      along(L, t, 0.5, (x) => p.add(0.5, `M${-t / 2} 10.4L0 2.6L${t / 2} 10.4Z`, { fill: c.n[1], stroke: c.e, w: 1, round: true }, at(x, 0)).add(0.6, `M${-t / 2 + 1} 10L0 3.8V10Z`, { fill: c.n[0] }, at(x, 0)), 0);
      rail(p, 1, L, 9.6, 29, c.e); rail(p, 1.1, L, 10.6, 27, shade(c.m, 6, 42)); line(p, 1.2, L, 12, 1, c.m[0], 0.9); line(p, 1.2, L, 14.4, 0.8, c.m[2], 0.6); line(p, 1.2, L, 36, 0.8, c.m[2], 0.6);
      line(p, 2, L, 32.4, 4.4, c.e); 
      const key = 'M-7.4 32.4V18.4H8.4V27H-0.6V23';
      along(L, s, 0.5, (x, f) => p.add(2, key, { stroke: c.e, w: 4.4 }, at(x, 0, 1, 0, f)), 9); line(p, 2.1, L, 32.4, 2.6, c.n[1]); along(L, s, 0.5, (x, f) => p.add(2.1, key, { stroke: c.n[1], w: 2.6 }, at(x, 0, 1, 0, f)).add(2.2, 'M-8.2 31.6V17.7H9', { stroke: c.n[0], w: 0.8 }, at(x, 0, 1, 0, f)), 9);
      along(L, s, 0, (x, _f, i) => { if (i % 2) { bead(p, 3, x, 22.4, 2.7, c.a, c.e); } else { p.add(3, disc(5.7, x, 22.2), { fill: c.panel, stroke: c.e, w: 1 }); sign(p, 3.1, c, x, 22.2, 0.68, c.s); } }, 8);
    },
    corner: (p, c) => {
      for (const [deg, k] of [[-45, 1], [-70, 0.86], [-20, 0.86]]) { const m = at(26, 26, k, deg); p.add(9, 'M0 -14C-6 -20 -5 -29 0 -36C5 -29 6 -20 0 -14Z', { fill: c.panel, stroke: c.e, w: 1.1, round: true }, m).add(9.1, 'M-3.3 -28C-2.4 -31.4 -1.2 -34 0 -36C1.2 -34 2.4 -31.4 3.3 -28C1 -27 -1 -27 -3.3 -28Z', { fill: c.a[1], stroke: c.e, w: 0.7 }, m).add(9.2, 'M0 -14V-34', { stroke: c.e, w: 0.8 }, m); }
      const step = 'M50 9V41H43V44H41V50H9V43H5V9H9V5H43V9Z';
      p.add(20, step, { fill: c.m[1], stroke: c.e, w: 1.6, round: true }).add(20.1, 'M42 7.4H10.4V10.4H7.4V41', { stroke: c.m[0], w: 1.4 }).add(20.2, 'M12.4 9.6H37.6V12.4H40.4V37.6H37.6V40.4H12.4V37.6H9.6V12.4H12.4Z', { fill: c.n[1], stroke: c.e, w: 1.1 }).add(20.3, 'M14.4 12H35.6V14.4H38V35.6H35.6V38H14.4V35.6H12V14.4H14.4Z', { fill: c.field, stroke: c.e, w: 0.8 });
      for (const [x, y] of [[45.4, 25], [25, 46]]) bead(p, 21, x, y, 1.9, c.a, c.e);
    },
    small: ({ p, c, L }) => { const s = fitted(L, 11.6); rail(p, 1, L, 5.8, 12.4, c.e, 13); rail(p, 1.1, L, 6.6, 10.8, shade(c.m, 5, 19), 13); along(L, s, 0.5, (x) => p.add(2, `M${-s / 2} 16.4L0 8L${s / 2} 16.4Z`, { fill: c.n[1], stroke: c.e, w: 0.8, round: true }, at(x, 0)).add(2.1, `M${-s / 2 + 1.4} 15.8L0 9.4V15.8Z`, { fill: c.n[0] }, at(x, 0)), 0); along(L, s, 0, (x) => p.add(3, disc(1.2, x, 9.4), { fill: c.a[1], stroke: c.e, w: 0.6 }), 3); },
    badge: (p, c) => { p.add(20, 'M22 4V18H18V22H4V18H0V4H4V0H18V4Z', { fill: c.m[1], stroke: c.e, w: 1.1, round: true }).add(20.1, 'M18.6 5.6V16.4H16.4V18.6H5.6V16.4H3.4V5.6H5.6V3.4H16.4V5.6Z', { fill: c.field, stroke: c.e, w: 0.8 }); sign(p, 21, c, 11, 11, 0.86, c.s); },
  },
  // A thorn branch and a thin tendril
  warlock: {
    inset: 24, seat: 25,
    side: ({ p, c, L }) => {
      const s = fitted(L, 31), thorn = 'M-4.4 1C-3 -3.6 0 -9 6.6 -11.4C3.6 -7.4 3.8 -3 4.4 1Z';
      along(L, s, 0, (x, f, i) => { const out = i % 2 ? 1 : -1; if (i === 0) { p.add(1, 'M-4 1C-3 -4 -1.6 -8 0 -12.4C1.6 -8 3 -4 4 1Z', { fill: c.m[1], stroke: c.e, w: 1, round: true }, at(0, 13.6, 1)); return; } const m = at(x, 24 - out * 10.2, 1, out > 0 ? 0 : 180, out > 0 ? f : -f); p.add(1, thorn, { fill: c.m[1], stroke: c.e, w: 1, round: true }, m).add(1.1, 'M-2.6 0C-1.6 -3.6 1 -7.6 5 -10.4', { stroke: c.m[0], w: 1.1, round: true }, m); }, 14);
      along(L, s, 0.5, (x, f, i) => { const up = i % 2 ? 1 : -1; for (const g of [1, -1]) p.add(1, thorn, { fill: c.m[1], stroke: c.e, w: 1.2, round: true }, at(x + f * g * 2.4, 24 - g * 3.4, 0.74, (g > 0 ? 0 : 180) + f * up * 26, g > 0 ? f : -f)); }, 8);
      twist(p, L, s, 24, 7.4, [5.4, c.m], [2.2, c.n], c.e, 20, c.panel);
      along(L, s, 0, (x) => { p.add(7, disc(5.8, x, 24), { fill: c.e }).add(7.1, disc(4.9, x, 24), { fill: c.panel }); sign(p, 7.2, c, x, 24, 0.64, c.s); }, 14);
    },
    corner: (p, c) => {
      const horn = 'M31 9C38 11 46 8 49 -1C54 10 47 21 35 19Z';
      for (const m of [[1, 0, 0, 1, 0, 0], [0, 1, 1, 0, 0, 0]] as Matrix[]) p.add(12, horn, { fill: c.m[1], stroke: c.e, w: 1.2, round: true }, m).add(12.1, 'M34 12C41 13 47 9 49.4 3', { stroke: c.m[0], w: 1.3, round: true }, m);
      p.add(12, 'M9 21C9 12 5 7 1 1C7 5 12 9 21 9L18 18Z', { fill: c.m[1], stroke: c.e, w: 1.2, round: true }).add(12.1, 'M12 16C11 11 7 6 4 4', { stroke: c.m[0], w: 1.3, round: true });
      for (let i = 0; i < 12; i++) p.add(13, 'M-2.4 -16C-1 -18.4 0 -20 1.6 -21.6C1.8 -19.4 2 -18 2.6 -16Z', { fill: c.m[1], stroke: c.e, w: 0.9, round: true }, at(25, 25, 1, i * 30 + 15));
      seatRing(p, c, 25, 17.4, 4, c.m); p.add(20.6, disc(14, 25, 25), { stroke: c.n[1], w: 1 });
    },
    small: ({ p, c, L }) => { const s = fitted(L, 17); along(L, s, 0.5, (x, f, i) => p.add(1, 'M-2 0.6C-1.4 -2 0.4 -4.8 3.6 -6.4C2.2 -4 2 -1.6 2.2 0.6Z', { fill: c.m[1], stroke: c.e, w: 0.8, round: true }, at(x, i % 2 ? 11 : 13, 1, i % 2 ? 0 : 180, i % 2 ? f : -f)), 4); twist(p, L, s, 12, 3.2, [2.7, c.m], [1.3, c.n], c.e, 12, c.panel); },
    badge: (p, c) => { p.add(10, 'M4 9C4 5 2 2 0 0C3 1 6 3 10 4L18 2C20 2 22 1 24 -1C23 5 20 7 18 8L8 18C7 20 5 23 -1 24C1 22 2 20 2 18Z', { fill: c.m[1], stroke: c.e, w: 1, round: true }); smallSeat(p, c, c.m); },
  },
  // Iron plates with rivets
  warrior: {
    inset: 30, seat: 25,
    side: ({ p, c, L }) => {
      const s = fitted(L, 58);
      rail(p, 1, L, 7.4, 33.2, c.e); rail(p, 1.1, L, 8.4, 31.2, shade(c.m, 4, 46)); rail(p, 1.2, L, 8.4, 4, round(c.m, 8.4, 12.4)); line(p, 1.3, L, 12.8, 0.9, c.m[2], 0.9); rail(p, 1.2, L, 35.6, 4, round(c.m, 35.6, 39.6)); line(p, 1.3, L, 35.2, 0.9, c.m[2], 0.9);
      rail(p, 1.4, L, 19, 10, c.e); rail(p, 1.5, L, 19.8, 8.4, shade(c.n, 17, 31)); line(p, 1.6, L, 21.2, 0.7, c.n[0], 0.9);
      along(L, s, 0.5, (x) => { p.add(2, 'M-8 -11.4H8L10.4 0L8 11.4H-8L-10.4 0Z', { fill: shade(c.m, 10, 38), stroke: c.e, w: 1.1, round: true }, at(x, 24)).add(2.1, 'M-7.2 -10.4H7.2', { stroke: c.m[0], w: 1.2 }, at(x, 24)); for (const g of [-6.4, 6.4]) bead(p, 2.2, x, 24 + g, 2.4, c.m, c.e); }, 8);
      along(L, s, 0, (x) => { p.add(3, 'M-10.4 -10.4H10.4V10.4H-10.4Z', { fill: c.m[1], stroke: c.e, w: 1.2, round: true }, at(x, 24, 1, 45)).add(3.1, 'M-9.4 -9.4H9.4L0 0Z', { fill: c.m[0] }, at(x, 24, 1, 45)).add(3.1, 'M-9.4 -9.4V9.4L0 0Z', { fill: c.m[0], o: 0.5 }, at(x, 24, 1, 45)).add(3.1, 'M9.4 9.4H-9.4L0 0Z', { fill: c.m[2], o: 0.55 }, at(x, 24, 1, 45)).add(3.2, disc(7.2, x, 24), { fill: c.panel, stroke: c.e, w: 1 }); sign(p, 3.3, c, x, 24, 0.86, c.s); }, 16);
    },
    corner: (p, c) => {
      const plate = 'M50 7V40H43L40 43V50H7L2 44V8L8 2H44Z';
      p.add(20, plate, { fill: c.m[1], stroke: c.e, w: 1.8, round: true }).add(20.1, 'M46.6 5.4L43 4.4H9L4.4 9V43', { stroke: c.m[0], w: 1.8, round: true }).add(20.1, 'M48 9V38H42L38 42V48H9', { stroke: c.m[2], w: 1.2, round: true });
      for (const [x, y] of [[8.4, 8.4], [42.6, 9.4], [9.4, 42.6], [43.4, 34], [34, 43.4]]) bead(p, 21, x, y, 2.5, c.m, c.e);
      p.add(22, disc(18, 25, 25), { fill: c.e }).add(22.1, disc(17, 25, 25), { fill: c.n[1] }).add(22.2, disc(15.8, 25, 25), { fill: c.n[0], o: 0.6 }).add(22.3, disc(14.8, 25, 25), { fill: c.field, stroke: c.e, w: 1 });
    },
    small: ({ p, c, L }) => { const s = fitted(L, 21); rail(p, 1, L, 5.2, 13.6, c.e, 13); rail(p, 1.1, L, 6, 12, shade(c.m, 4, 20), 13); line(p, 1.2, L, 7, 1, c.m[0], 1, 13); line(p, 1.2, L, 9, 0.7, c.m[2], 0.7, 13); line(p, 1.2, L, 15.4, 0.7, c.m[2], 0.7, 13); along(L, s, 0, (x) => bead(p, 2, x, 12.2, 1.9, c.m, c.e), 4); along(L, s, 0.5, (x) => p.add(2, 'M0 -2.6L4.6 0L0 2.6L-4.6 0Z', { fill: c.n[1], stroke: c.e, w: 0.7, round: true }, at(x, 12.2)), 4); },
    badge: (p, c) => { p.add(19, 'M25 4V19H20L18 25H4L0 20V4L4 0H20Z', { fill: c.m[1], stroke: c.e, w: 1.2, round: true }).add(19.1, 'M19 2H5L2 5V18', { stroke: c.m[0], w: 1.2, round: true }); smallSeat(p, c, c.n); },
  },
  // Cold steel with runes and ice
  deathknight: {
    inset: 20, seat: 25,
    side: ({ p, c, L }) => {
      const s = fitted(L, 46), drop = (w: number, h: number) => `M${-w} 22H${w}L${w * 0.25} ${22 + h * 0.62}L0 ${22 + h}L${-w * 0.35} ${22 + h * 0.6}Z`;
      along(L + 12, s / 5, 0.5, (x, _f, i) => { const [w, h] = [[4.6, 11], [5.4, 21], [4.4, 9], [5, 16], [4.6, 13]][i % 5]; p.add(1, drop(w, h), { fill: { stops: [c.n[1], c.n[0], c.panel], y1: 22, y2: 44, flat: c.n[0] }, stroke: c.e, w: 1, round: true }, at(x, 0)).add(1.1, `M${-w * 0.5} 23L${-w * 0.1} ${22 + h * 0.7}`, { stroke: '#ffffff', w: 1.1, o: 0.8, round: true }, at(x, 0)); }, 0);
      along(L + 8, s / 6, 0, (x) => p.add(0.8, disc(4.4, x, 9), { fill: c.e }).add(0.9, disc(3.5, x, 9), { fill: c.panel }), 0);
      rail(p, 2, L, 8, 16, c.e); rail(p, 2.1, L, 9, 14, round(c.m, 7, 25)); line(p, 2.2, L, 10.6, 1.2, '#ffffff', 0.7); line(p, 2.2, L, 21.2, 0.8, c.m[2], 0.9);
      const RUNES = ['M0 -3.6V3.6M0 -3.6L2.6 -1M0 0.4L-2.6 -2', 'M-2.4 -3.6L2.4 0L-2.4 3.6M-2.4 -3.6V3.6', 'M-2.4 -3.6L2.4 3.6M2.4 -3.6L-2.4 3.6'];
      along(L, s, 0.5, (x, f) => { for (const [i, g] of [[0, -9], [1, 0], [2, 9]] as const) if (Math.abs(g) < s / 2 - 13) p.add(3, RUNES[i], { stroke: c.m[0], w: 2.6, o: 0.8, round: true }, at(x + g * f, 16.2, 1, 0, f)).add(3.1, RUNES[i], { stroke: c.s, w: 1.5, round: true }, at(x + g * f, 16, 1, 0, f)); }, 14);
      along(L, s, 0, (x) => { p.add(4, 'M0 -13.6L10 -7V7L0 13.6L-10 7V-7Z', { fill: c.m[1], stroke: c.e, w: 1.2, round: true }, at(x, 17)).add(4.1, 'M0 -12.4L-9 -6.4V6.4L0 0Z', { fill: c.m[0] }, at(x, 17)).add(4.2, 'M0 -9.8L7.4 -5V5L0 9.8L-7.4 5V-5Z', { fill: c.panel, stroke: c.e, w: 0.8, round: true }, at(x, 17)); sign(p, 4.3, c, x, 17, 0.84, c.s); }, 14);
    },
    corner: (p, c) => {
      for (const [deg, k] of [[-45, 1.08], [-78, 0.9], [-12, 0.9], [-108, 0.72], [18, 0.72]]) { const m = at(25, 25, k, deg); p.add(9, 'M-5.4 -12L-4 -24L0 -31L4.6 -22L5.4 -12Z', { fill: c.n[1], stroke: c.e, w: 1.1, round: true }, m).add(9.1, 'M-4.6 -12L-3.3 -23.6L0 -29.4V-12Z', { fill: c.n[0] }, m).add(9.2, 'M-2.4 -14L-1.8 -23', { stroke: '#ffffff', w: 1, o: 0.9, round: true }, m); }
      p.add(20, 'M25 4.6L43 14.8V35.2L25 45.4L7 35.2V14.8Z', { fill: c.m[1], stroke: c.e, w: 1.6, round: true }).add(20.1, 'M25 6.4L8.6 15.8V34.2L25 25Z', { fill: c.m[0] }).add(20.2, 'M25 9.6L38.6 17.3V32.7L25 40.4L11.4 32.7V17.3Z', { fill: c.field, stroke: c.e, w: 1.1, round: true });
    },
    small: ({ p, c, L }) => { const s = fitted(L, 25); along(L + 6, s / 5, 0.5, (x, _f, i) => { const h = [5, 9.6, 4, 7.4, 6][i % 5]; p.add(1, `M-2.6 10.6H2.6L0 ${10.6 + h}Z`, { fill: c.n[0], stroke: c.e, w: 0.8, round: true }, at(x, 0)); }, 0); rail(p, 2, L, 4.6, 7.2, c.e, 13); rail(p, 2.1, L, 5.4, 5.6, round(c.m, 5, 12), 13); line(p, 2.2, L, 6.4, 0.7, '#ffffff', 0.7, 13); along(L, s, 0, (x) => p.add(3, 'M0 -4L3 0L0 4L-3 0Z', { fill: c.a[1], stroke: c.e, w: 0.8, round: true }, at(x, 8.2)), 6); },
    badge: (p, c) => { for (const deg of [-45, -84, -6]) p.add(9, 'M-2.8 -6L-1.6 -11.6L0 -14.4L2 -11L2.8 -6Z', { fill: c.n[0], stroke: c.e, w: 0.9, round: true }, at(11, 11, 1, deg)); p.add(20, 'M11 1.4L19.4 6.2V15.8L11 20.6L2.6 15.8V6.2Z', { fill: c.m[0], stroke: c.e, w: 1.1, round: true }).add(20.1, 'M11 4L17 7.5V14.5L11 18L5 14.5V7.5Z', { fill: c.field, stroke: c.e, w: 0.7 }); sign(p, 21, c, 11, 11, 0.7, c.s); },
  },
  // Curved blades that follow each other like waves
  demonhunter: {
    inset: 34, seat: 25,
    side: ({ p, c, L }) => {
      const s = fitted(L, 34), k = Math.min(1.08, s / 33);
      const blade = 'M-21 34.4C-9 35 5 27 9.6 6C18.6 20 13 35 1 38.4H-21Z';
      along(L, s, 0.5, (x, f) => { const m: Matrix = [f * k, 0, 0, 1, x, 0]; p.add(2, blade, { fill: { stops: [c.m[0], c.m[1], c.m[2]], y1: 4, y2: 42, flat: c.m[1] }, stroke: c.e, w: 1.2, round: true }, m).add(2.1, 'M-15 34C-4 33 7 25 10.4 11.6C13 22 8 31 -2 35Z', { fill: c.m[0], o: 0.85 }, m).add(2.2, 'M-9.6 26.4C-4.4 24.6 0.8 19.6 2.6 12.6C-1.6 15.4 -8.8 18.6 -9.6 26.4Z', { fill: c.n[1], stroke: c.e, w: 0.9, round: true }, m).add(2.3, 'M-8 24C-6 20.6 -2.6 18.4 0.6 16.4', { stroke: c.n[0], w: 0.9, round: true }, m); }, 4);
      rail(p, 3, L, 34.6, 6.4, c.e); rail(p, 3.1, L, 35.6, 4.4, round(c.m, 35.6, 40)); line(p, 3.2, L, 37.8, 0.9, c.n[1], 0.9);
      along(L, s, 0, (x, _f, i) => { if (i % 2 === 0) { p.add(4, 'M0 -8.4L7.6 0L0 8.4L-7.6 0Z', { fill: c.panel, stroke: c.e, w: 1.2, round: true }, at(x, 36.4)); sign(p, 4.1, c, x, 36.4, 0.66, c.s); } }, 10);
    },
    corner: (p, c) => {
      const horn = 'M22 10C32 16 44 12 50 -3C57 14 50 30 34 29Z';
      for (const m of [[1, 0, 0, 1, 0, 0], [0, 1, 1, 0, 0, 0]] as Matrix[]) p.add(9, horn, { fill: c.m[1], stroke: c.e, w: 1.2, round: true }, m).add(9.1, 'M27 15C37 18 46 14 50.6 4C52 12 48 20 40 22Z', { fill: c.m[0], o: 0.9 }, m);
      p.add(9, 'M19 33C9 26 8 12 -1 -1C12 8 26 9 33 19Z', { fill: c.m[1], stroke: c.e, w: 1.2, round: true }).add(9.1, 'M18 26C12 20 10 12 4 4C12 10 20 12 26 18Z', { fill: c.m[0], o: 0.9 });
      p.add(8, 'M50 34.6H36V50H42.4V41H50Z', { fill: c.m[1], stroke: c.e, w: 1 });
      seatRing(p, c, 25, 17.6, 3.6, c.m); p.add(20.6, disc(14.4, 25, 25), { stroke: c.n[1], w: 1.3 });
    },
    small: ({ p, c, L }) => { const s = fitted(L, 17); along(L, s, 0.5, (x, f) => p.add(2, 'M-10 15.6C-4 15.6 2.4 12 4.4 2.6C8.6 9 6 16 0 17.4H-10Z', { fill: c.m[1], stroke: c.e, w: 0.8, round: true }, [f * Math.min(1.08, s / 16.4), 0, 0, 1, x, 0]).add(2.1, 'M-6 15.4C-1 14.6 3.6 11 4.9 5.6C6 10.4 4 14 0 15.8Z', { fill: c.m[0] }, [f * Math.min(1.08, s / 16.4), 0, 0, 1, x, 0]), 1); rail(p, 3, L, 15.4, 3.8, c.e, 13); rail(p, 3.1, L, 16.2, 2.2, c.n[1], 13); },
    badge: (p, c) => { p.add(9, 'M8 18C3 14 4 5 -1 -1C5 4 14 3 18 8ZM12 4C17 6 21 4 24 -1C26 8 22 14 16 14ZM4 12C6 17 4 21 -1 24C8 26 14 22 14 16Z', { fill: c.m[1], stroke: c.e, w: 1, round: true }); smallSeat(p, c, c.n); },
  },
};

export type FrameKind = 'main' | 'panel';
export interface Drawing { groups: { shapes: Shape[]; at: Matrix }[]; seats: [number, number][]; seatSize: number; unit: number }
/** Draws a border for a box of any size. All numbers are in units of the art. One unit is the width of the border divided by "unit". */
export function drawFrame(classId: string, pal: Palette, kind: FrameKind, W: number, H: number): Drawing {
  const art = ART[classId] ?? ART.warrior, main = kind === 'main', u = main ? 48 : 24;
  const c: Ink = { ...pal.art, s: pal.art.a[pal.tone === 'dark' ? 0 : 2], e: pal.art.edge, panel: pal.panel, field: pal.field, pip: pal.pip, up: [1, 0, 0, 1] };
  const inset = main ? art.inset : 12, body = new Pen();
  // The sheet of paper inside the border, with a soft shadow along the edge.
  body.add(0, box(inset, inset, Math.max(0, W - 2 * inset), Math.max(0, H - 2 * inset)), { fill: pal.panel });
  if (main) for (const [k, o] of [[5, 0.1], [2.5, 0.12]]) body.add(1, box(u - 6 + k / 2, u - 6 + k / 2, Math.max(0, W - 2 * u + 12 - k), Math.max(0, H - 2 * u + 12 - k)), { stroke: c.m[2], w: k, o });
  // The way back from a turned or mirrored part is its transpose.
  const part = (m: Matrix, draw: (p: Pen, c: Ink) => void) => { const p = new Pen(); draw(p, { ...c, up: [m[0], m[2], m[1], m[3]] }); return { shapes: p.done(), at: m }; };
  const side = (L: number, m: Matrix) => part(m, (p, k) => { if (L > 0) (main ? art.side : art.small)({ p, c: k, L }); });
  const s = art.seat;
  return {
    unit: u, seatSize: 11.6, seats: main ? [[s, s], [W - s, s], [s, H - s], [W - s, H - s]] : [],
    groups: [
      { shapes: body.done(), at: [1, 0, 0, 1, 0, 0] },
      side(W - 2 * u, [1, 0, 0, 1, W / 2, 0]), side(W - 2 * u, [-1, 0, 0, -1, W / 2, H]), side(H - 2 * u, [0, 1, -1, 0, W, H / 2]), side(H - 2 * u, [0, -1, 1, 0, 0, H / 2]),
      ...([[1, 0, 0, 1, 0, 0], [-1, 0, 0, 1, W, 0], [-1, 0, 0, -1, W, H], [1, 0, 0, -1, 0, H]] as Matrix[]).map((m) => part(m, main ? art.corner : art.badge)),
    ],
  };
}
/** The border as SVG for a box of w by h pixels. "band" is the width of the border in pixels, and "id" must be different for every border on the page. */
export function frameSvg(classId: string, sub: string | undefined, pal: Palette, kind: FrameKind, w: number, h: number, band: number, id: string): string {
  const k = band / (kind === 'main' ? 48 : 24), f = drawFrame(classId, pal, kind, w / k, h / k);
  const shades = new Map<string, string>(); let defs = '';
  const fill = (x: Paint['fill']) => {
    if (typeof x !== 'object') return x ?? 'none';
    const key = `${x.stops.join()}${x.y1},${x.y2}`;
    if (!shades.has(key)) { const g = `${id}g${shades.size}`; shades.set(key, g); defs += `<linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${x.y1}" y2="${x.y2}">${x.stops.map((s, i) => `<stop offset="${i / (x.stops.length - 1)}" stop-color="${s}"/>`).join('')}</linearGradient>`; }
    return `url(#${shades.get(key)})`;
  };
  const path = (s: Shape) => `<path d="${s.d}" fill="${fill(s.fill)}"${s.even ? ' fill-rule="evenodd"' : ''}${s.stroke ? ` stroke="${s.stroke}" stroke-width="${s.w}"` : ''}${s.round ? ' stroke-linecap="round" stroke-linejoin="round"' : ''}${s.o !== undefined ? ` opacity="${s.o}"` : ''}/>`;
  let out = f.groups.map((g) => (g.shapes.length ? `<g transform="matrix(${g.at.join(' ')})">${g.shapes.map(path).join('')}</g>` : '')).join('');
  const r = f.seatSize, icon = f.seats.length ? drawIcon(classId, sub, pal.icon, pal.accentInk) : '';
  for (const [x, y] of f.seats) out += `<g transform="translate(${x - r} ${y - r}) scale(${(r * 2) / 64})">${icon}</g>`;
  return `<defs>${defs}</defs><g transform="scale(${k})">${out}</g>`;
}
export const svgUrl = (svg: string) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

/** A quiet pattern for the page, made from the sign of the subclass. */
export function patternSvg(pal: Palette): string {
  const one = (x: number, y: number, k: number) => `<path transform="translate(${x} ${y}) scale(${k})" d="${PIPS[pal.pip] ?? PIPS.dot}" fill="${pal.page2}" fill-rule="evenodd"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">${one(30, 30, 2.1)}${one(90, 90, 2.1)}${one(90, 30, 0.8)}${one(30, 90, 0.8)}</svg>`;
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
