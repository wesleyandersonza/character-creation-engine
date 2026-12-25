/** The close view of the notice board: wood, nails, and drawings on blue paper that somebody made by hand. */
import type { DecorId } from './decor';
import { barkeep } from './people';
import { boards, dice, hex, Pic, ramp, type RGB } from './px';

const BLUE = '#2c5484', WHITE = hex('#dcecff'), SOFT: RGB = hex('#86a8d0');
/** Draws with a hand that is not quite steady. */
class Hand {
  constructor(readonly p: Pic, readonly r = dice('hand')) {}
  line(...pts: [number, number][]) { for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = pts[i], [c, d] = pts[i + 1], n = Math.max(1, Math.hypot(c - a, d - b)), k = this.r() * 6, w = 0.55; for (let j = 0; j <= n; j += 0.5) this.p.set(a + ((c - a) * j) / n + Math.sin(j * 0.16 + k) * w, b + ((d - b) * j) / n + Math.cos(j * 0.13 + k) * w, WHITE); } return this; }
  arc(x: number, y: number, rx: number, ry = rx, from = 0, to = 6.35) { const k = this.r() * 6, n = Math.max(rx, ry) * Math.abs(to - from) * 1.6; for (let i = 0; i <= n; i++) { const a = from + ((to - from) * i) / n, o = 1 + Math.sin(a * 2 + k) * 0.025; this.p.set(x + Math.cos(a) * rx * o, y + Math.sin(a) * ry * o, WHITE); } return this; }
  size(x1: number, y1: number, x2: number, y2: number) { const p = this.p, n = Math.hypot(x2 - x1, y2 - y1); for (let j = 0; j <= n; j += 2) p.set(x1 + ((x2 - x1) * j) / n, y1 + ((y2 - y1) * j) / n, SOFT); for (const [x, y] of [[x1, y1], [x2, y2]]) for (let k = -2; k <= 2; k++) p.set(x + (y1 === y2 ? 0 : k), y + (y1 === y2 ? k : 0), SOFT); return this; }
}
const SKETCH: Record<DecorId, (h: Hand) => void> = {
  tavern: (h) => { h.line([18, 24], [20, 58], [48, 58], [50, 24]).arc(34, 24, 16, 5).arc(50, 40, 10, 11, -1.4, 1.5).arc(34, 32, 15, 4, 0.2, 2.9).arc(35, 52, 14, 4, 0.2, 2.9).arc(24, 17, 6, 5, 2.6, 6).arc(34, 14, 7, 6, 3, 6.4).arc(44, 17, 6, 5, 3.4, 7).size(12, 24, 12, 58); h.arc(92, 24, 17, 5).arc(92, 60, 17, 5, 0, 3.14).arc(104, 42, 6, 20, -1.3, 1.3).arc(80, 42, 6, 20, 1.85, 4.4).arc(92, 33, 19, 5, 0.1, 3).arc(92, 50, 19, 5, 0.1, 3).line([88, 29], [87, 64]).line([97, 29], [98, 64]).size(74, 70, 110, 70); },
  castle: (h) => { h.line([14, 16], [34, 20], [54, 16], [54, 40], [46, 54], [34, 64], [22, 54], [14, 40], [14, 16]).line([34, 20], [34, 64]).line([14, 38], [54, 38]).arc(24, 28, 4).line([42, 24], [46, 32], [40, 32], [44, 24]).size(14, 70, 54, 70); h.arc(92, 34, 16, 20, 3.1, 6.3).line([76, 34], [78, 52], [92, 62], [106, 52], [108, 34]).line([78, 36], [90, 38], [90, 42], [78, 41]).line([106, 36], [94, 38], [94, 42], [106, 41]).line([92, 42], [92, 58]).arc(92, 10, 5, 8, 1.6, 5).arc(98, 8, 8, 6, 3.6, 6.4).line([84, 50], [84, 53]).line([88, 51], [88, 55]).line([96, 51], [96, 55]).line([100, 50], [100, 53]).size(114, 14, 114, 62); },
  forest: (h) => { h.arc(34, 50, 9, 12).arc(30, 48, 1.4).arc(38, 48, 1.4).line([31, 57], [34, 60], [37, 57]); for (const s of [-1, 1]) h.line([34 + s * 5, 40], [34 + s * 12, 26], [34 + s * 22, 14]).line([34 + s * 9, 32], [34 + s * 20, 30]).line([34 + s * 13, 25], [34 + s * 10, 13]).line([34 + s * 17, 20], [34 + s * 25, 22]); h.size(10, 68, 58, 68); h.arc(90, 40, 20, 18, 3.14, 6.28).line([70, 40], [110, 40]).line([84, 41], [82, 60], [98, 60], [96, 41]).arc(82, 32, 4).arc(94, 28, 5).arc(103, 36, 3).arc(74, 54, 7, 6, 3.14, 6.28).line([67, 54], [81, 54]).line([72, 54], [72, 61], [77, 61], [77, 54]).size(114, 22, 114, 60); },
  harbour: (h) => { h.arc(34, 14, 5).line([32, 19], [32, 58]).line([36, 19], [36, 58]).line([22, 25], [46, 25], [46, 29], [22, 29], [22, 25]).arc(34, 44, 20, 18, 0.2, 2.95).arc(34, 40, 16, 15, 0.3, 2.85).line([10, 50], [13, 40], [20, 46]).line([58, 50], [55, 40], [48, 46]).size(6, 14, 6, 62); h.arc(90, 38, 17).arc(90, 38, 13).arc(90, 38, 4); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, c = Math.cos(a), s = Math.sin(a); h.line([90 + c * 4, 38 + s * 4], [90 + c * 23, 38 + s * 23]); } h.size(67, 68, 113, 68); },
  crypt: (h) => { h.line([18, 60], [18, 28]).arc(34, 28, 16, 16, 3.14, 6.28).line([50, 28], [50, 60], [18, 60]).line([12, 60], [56, 60], [56, 65], [12, 65], [12, 60]).line([34, 20], [34, 42]).line([27, 27], [41, 27]).line([24, 60], [28, 52], [26, 46]).size(12, 71, 56, 71); h.arc(90, 32, 18, 17, 2.5, 6.9).line([76, 42], [79, 50], [79, 60], [101, 60], [101, 50], [104, 42]).arc(83, 35, 5, 6).arc(97, 35, 5, 6).line([90, 41], [87, 47], [93, 47], [90, 41]).line([84, 53], [84, 60]).line([90, 53], [90, 60]).line([96, 53], [96, 60]).line([79, 53], [101, 53]).size(114, 15, 114, 60); },
};
/** What the drawing shows. */
export const SHOWS: Record<DecorId, string> = { tavern: 'a mug and a barrel', castle: 'a shield and a helmet', forest: 'antlers and mushrooms', harbour: 'an anchor and a ship’s wheel', crypt: 'a gravestone and a skull' };
export function blueprint(id: DecorId): HTMLCanvasElement {
  const p = new Pic(124, 80), b = ramp(BLUE), q = dice(`paper ${id}`); p.fill(0, 0, 124, 80, (x, y) => (x % 10 === 0 || y % 10 === 0 ? b[3] : (x * 3 + y * 7) % 41 === 0 ? b[1] : b[2])); for (let i = 0; i < 5; i++) p.rect(q() * 110, q() * 74, 4 + q() * 8, 1, b[3]);
  p.rect(62, 0, 1, 80, b[1]); p.rect(3, 3, 118, 1, SOFT); p.rect(3, 76, 118, 1, SOFT); p.rect(3, 3, 1, 74, SOFT); p.rect(120, 3, 1, 74, SOFT); SKETCH[id](new Hand(p, dice(`hand ${id}`)));
  for (const [x, y] of [[0, 0], [1, 0], [0, 1], [123, 79], [122, 79], [123, 78], [123, 0], [0, 79]]) p.cut(x, y); return p.canvas();
}
/** A barkeep as a drawing with brown ink. */
export function inkPortrait(who: number): HTMLCanvasElement {
  const s = barkeep(0, who), p = new Pic(48, 46), g = ramp('#ecdcb4'), ink = hex('#5a3a20'), mid = hex('#a8845c'); p.fill(0, 0, 48, 46, (x, y) => g[(x * 5 + y * 11) % 37 === 0 ? 2 : 3]); const l = (x: number, y: number) => { const i = (y * s.w + x) * 4; return s.d[i + 3] ? s.d[i] * 0.3 + s.d[i + 1] * 0.59 + s.d[i + 2] * 0.11 : 999; };
  for (let y = 0; y < 44; y++) for (let x = 0; x < s.w; x++) { const c = l(x, y + 4); if (c === 999) continue; const edge = Math.abs(c - l(x + 1, y + 4)) > 46 || Math.abs(c - l(x, y + 5)) > 46; if (edge || c < 36) p.set(x + 2, y + 1, ink); else if (c < 80 ? (x + y) % 2 === 0 : c < 125 ? (x + y) % 4 === 0 : false) p.set(x + 2, y + 1, mid); } return p.canvas();
}
const url = (c: HTMLCanvasElement, k: number) => { const o = Object.assign(document.createElement('canvas'), { width: c.width * k, height: c.height * k }), g = o.getContext('2d')!; g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, o.width, o.height); return `url(${o.toDataURL()})`; };
let wood: string | undefined, nail: string | undefined;
export const boardWood = () => (wood ??= (() => { const p = new Pic(160, 120); boards(p, 0, 0, 160, 120, '#a07848', 20, 'x', 'notice'); return url(p.lit([0.86, 0.8, 0.78], []).canvas(), 4); })());
export const nailHead = () => (nail ??= (() => { const p = new Pic(9, 9), r = ramp('#8c8c9c'); p.ball(4, 4, 3.2, 3.2, r, 3); p.rect(3, 2, 2, 1, hex('#ffffff')); p.set(5, 7, r[0]); p.edge(hex('#1c1018')); return url(p.canvas(), 3); })());
