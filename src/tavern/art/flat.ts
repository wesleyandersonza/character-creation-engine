/**
 * A painter for portraits in pixel art. Every form is a flat cluster of one colour with hard edges: there are no gradients and no rounded shading.
 * Light and shadow are forms of their own, drawn by hand inside another form.
 */
import { hex, Pic, type RGB } from './px';

export type Tone = readonly [string, string, string, string, string];
/** A form: a list of points "x,y x,y". The line through them is soft; a "!" before a point makes a corner. */
export type Form = string;
type P = [number, number, boolean];
const read = (s: Form): P[] => s.trim().split(/\s+/).map((q) => { const c = q[0] === '!', [x, y] = (c ? q.slice(1) : q).split(',').map(Number); return [x, y, c]; });
function path(s: Form, closed: boolean): [number, number][] {
  const p = read(s), n = p.length, o: [number, number][] = []; if (n < 3 && !closed) return p.map(([x, y]) => [x, y]);
  for (let i = 0; i < (closed ? n : n - 1); i++) { const at = (k: number) => (closed ? p[(k + n) % n] : p[Math.max(0, Math.min(n - 1, k))]), b = at(i), c = at(i + 1), a = b[2] ? b : at(i - 1), d = c[2] ? c : at(i + 2); for (let k = 0; k < 10; k++) { const t = k / 10, f = (j: 0 | 1) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3); o.push([f(0), f(1)]); } }
  if (!closed) o.push([p[n - 1][0], p[n - 1][1]]); return o;
}
export class Mask { readonly m: Uint8Array; constructor(readonly w: number, readonly h: number) { this.m = new Uint8Array(w * h); } has(x: number, y: number) { return x >= 0 && y >= 0 && x < this.w && y < this.h && this.m[y * this.w + x] > 0; } }

export class Flat {
  readonly pic: Pic; dx = 0; dy = 0;
  constructor(readonly w: number, readonly h: number) { this.pic = new Pic(w, h); }
  mask(s: Form): Mask {
    const q = path(s, true), m = new Mask(this.w, this.h);
    for (let y = 0; y < this.h; y++) { const yy = y + 0.5 - this.dy, xs: number[] = []; for (let i = 0; i < q.length; i++) { const [ax, ay] = q[i], [bx, by] = q[(i + 1) % q.length]; if (ay <= yy !== by <= yy) xs.push(ax + ((yy - ay) / (by - ay)) * (bx - ax) + this.dx); } xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.max(0, Math.ceil(xs[i] - 0.5)); x < Math.min(this.w, xs[i + 1] - 0.5); x++) m.m[y * this.w + x] = 1; }
    return m;
  }
  /** Fills a form with one colour, and gives it back so that light and shadow can lie inside it. */
  form(s: Form | Mask, color: string, inside?: Mask): Mask { const m = typeof s === 'string' ? this.mask(s) : s, c = hex(color); for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (m.has(x, y) && (!inside || inside.has(x, y))) this.pic.set(x, y, c); return m; }
  /** Clusters of other tones inside a form. */
  in(m: Mask, ...l: [Form, string][]) { for (const [s, c] of l) this.form(s, c, m); return m; }
  /** A line of single pixels. "w" makes it thicker, and "inside" keeps it in a form. */
  line(s: Form, color: string, w = 1, inside?: Mask) {
    const q = path(s, false), c = hex(color), put = (x: number, y: number) => { for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) { const X = Math.round(x + this.dx) + i - (w >> 1), Y = Math.round(y + this.dy) + j - (w >> 1); if (!inside || inside.has(X, Y)) this.pic.set(X, Y, c); } }; let lx = NaN, ly = NaN;
    for (let i = 0; i + 1 < q.length; i++) { const [ax, ay] = q[i], [bx, by] = q[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)) * 2)); for (let k = 0; k <= n; k++) { const x = Math.round(ax + ((bx - ax) * k) / n), y = Math.round(ay + ((by - ay) * k) / n); if (x !== lx || y !== ly) { put(x, y); lx = x; ly = y; } } }
  }
  lines(l: Form[], color: string, w = 1, inside?: Mask) { for (const s of l) this.line(s, color, w, inside); }
  dots(s: Form, color: string) { const c = hex(color); for (const [x, y] of read(s)) this.pic.set(x + this.dx, y + this.dy, c); }
  box(x: number, y: number, w: number, h: number, color: string) { this.pic.rect(x + this.dx, y + this.dy, w, h, hex(color)); }
  /** A dark line around everything. It takes a part of its colour from the form beside it. */
  edge() {
    const p = this.pic, e: [number, number, RGB][] = [];
    for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (!p.has(x, y)) for (const [i, j] of [[-1, 0], [1, 0], [0, 1], [0, -1]]) if (p.has(x + i, y + j)) { const k = ((y + j) * p.w + x + i) * 4; e.push([x, y, [p.d[k] * 0.2 + 14, p.d[k + 1] * 0.14 + 8, p.d[k + 2] * 0.2 + 18]]); break; }
    for (const [x, y, c] of e) p.set(x, y, c); return this;
  }
}
