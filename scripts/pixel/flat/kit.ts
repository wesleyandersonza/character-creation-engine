/**
 * The people, creatures and objects of the questions, drawn with the tool of the barkeepers (src/tavern/art/flat.ts).
 * Every form is flat. A shadow, a dark place and a light are forms of their own with hard edges, and somebody has planned each of them.
 */
import { Flat, Mask, type Form, type Tone } from '../../../src/tavern/art/flat';
import { hex } from '../../../src/tavern/art/px';

/** Five tones: the line, the shadow, the colour, the light and the highlight. */
export const T = {
  teal: ['#0c2c34', '#1a5058', '#2c8078', '#58ac94', '#a8dcb0'], red: ['#40101c', '#7c1c2c', '#b83434', '#e46444', '#fca46c'], wine: ['#2c0c20', '#581838', '#8c2c48', '#bc4c5c', '#e88c84'], gold: ['#5c2c10', '#a05c18', '#dc9c28', '#fccc4c', '#fff4a4'],
  bone: ['#4c3440', '#94785c', '#d4b888', '#f0dcac', '#fff6dc'], cream: ['#5c4450', '#9c8478', '#d8c8a4', '#f0e6c8', '#fffbe8'], steel: ['#1c2038', '#48506c', '#8088a4', '#b4bccc', '#f0f4f8'], dark: ['#0c0c1c', '#20243c', '#3c4460', '#606c88', '#a4b0c4'],
  brown: ['#2c1418', '#54282c', '#844830', '#b47444', '#e4ac6c'], wood: ['#34181c', '#68382c', '#a06438', '#cc9450', '#f0c880'], leather: ['#28141c', '#4c2828', '#784430', '#a46c40', '#d4a064'], grey: ['#1c1c30', '#3c4058', '#646c84', '#949cac', '#d0d4d8'],
  green: ['#102c24', '#1c5038', '#387c44', '#68a850', '#b0d470'], moss: ['#1c2c1c', '#385030', '#5c7c40', '#88a850', '#c0d47c'], violet: ['#140c28', '#2c1c4c', '#4c3478', '#7854a4', '#b088d0'], night: ['#080814', '#141430', '#24244c', '#3c3c70', '#6464a0'],
  stone: ['#2c2834', '#544c54', '#847c74', '#b0a890', '#dcd4b8'], mist: ['#50487c', '#8c88bc', '#c4c8e4', '#e8ecf8', '#ffffff'], blue: ['#101c44', '#20407c', '#346cb0', '#64a0d4', '#b0dcf0'], ice: ['#204478', '#3c7cb8', '#74bce0', '#b4e8f4', '#ffffff'], pink: ['#5c1c44', '#a03c6c', '#dc7098', '#f8a8b8', '#ffe0dc'],
  fair: ['#5c2430', '#a85448', '#dc9068', '#f4bc8c', '#ffe4b8'], orange: ['#5c1c10', '#ac3c18', '#ec7c28', '#fcb848', '#fff08c'], copper: ['#4c1424', '#8c2c20', '#c85424', '#ec8834', '#ffc060'],
} satisfies Record<string, Tone>;
export const INK = '#1a0e1c';
export interface Planes { /** Shadow, very dark, light and highlight. */ sh?: Form[]; dk?: Form[]; li?: Form[]; hi?: Form[]; /** Thin lines in the darkest tone, in the shadow tone and in the light tone. */ ln?: Form[]; sl?: Form[]; ll?: Form[]; /** Without a line against the forms behind it. */ bare?: boolean; /** Only inside this form. */ clip?: Mask }
export class Art extends Flat {
  /** The drawing can be a little larger or smaller, and it can move. */
  constructor(w: number, h: number, readonly k = 1, readonly ox = 0, readonly oy = 0) { super(w, h); }
  z(s: Form): Form { return this.k === 1 && !this.ox && !this.oy ? s : s.trim().split(/\s+/).map((q) => { const c = q[0] === '!', [x, y] = (c ? q.slice(1) : q).split(',').map(Number); return `${c ? '!' : ''}${x * this.k + this.ox},${y * this.k + this.oy}`; }).join(' '); }
  /** One part of a figure: a flat form, a dark line around it where it lies on something else, and its planned shadows and lights. */
  part(s: Form, t: Tone, q: Planes = {}): Mask {
    const m = this.mask(this.z(s)); if (q.clip) for (let i = 0; i < m.m.length; i++) if (!q.clip.m[i]) m.m[i] = 0;
    if (!q.bare) { const c = hex(t[0]); for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (!m.has(x, y) && this.pic.has(x, y) && (!q.clip || q.clip.has(x, y)) && (m.has(x + 1, y) || m.has(x - 1, y) || m.has(x, y + 1) || m.has(x, y - 1))) this.pic.set(x, y, c); }
    this.form(m, t[2]); for (const [l, i] of [[q.sh, 1], [q.dk, 0], [q.li, 3], [q.hi, 4]] as const) for (const f of l ?? []) this.form(this.z(f), t[i], m);
    for (const [l, i] of [[q.sl, 1], [q.ln, 0], [q.ll, 3]] as const) for (const f of l ?? []) this.line(this.z(f), t[i], 1, m); return m;
  }
  /** A form in one colour. */
  flat(s: Form, c: string, inside?: Mask) { return this.form(this.z(s), c, inside); }
  ink(s: Form, c = INK, w = 1, inside?: Mask) { this.line(this.z(s), c, w, inside); }
  /** Something that shines: a colour, a bright middle, and a soft ring on the forms around it. */
  shine(s: Form, ring: string, bright: string, core?: Form) { const m = this.mask(this.z(s)), c = hex(ring); for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (!m.has(x, y) && this.pic.has(x, y)) { let n = 9; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (m.has(x + i, y + j)) n = Math.min(n, Math.abs(i) + Math.abs(j)); if (n <= 1 || (n <= 3 && (x + y) % 2 === 0)) { const k = (y * this.w + x) * 4, d = this.pic.d, a = n <= 1 ? 0.6 : 0.4; this.pic.set(x, y, [d[k] * (1 - a) + c[0] * a, d[k + 1] * (1 - a) + c[1] * a, d[k + 2] * (1 - a) + c[2] * a]); } } this.form(m, core ? ring : bright); if (core) this.form(this.z(core), bright, m); }
}
/** Points on a circle, as a form. */
export const ring = (x: number, y: number, r: number, ry = r, n = 12) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return `${(x + Math.cos(a) * r).toFixed(1)},${(y + Math.sin(a) * ry).toFixed(1)}`; }).join(' ');
export const star = (x: number, y: number, r: number, n = 5, inner = 0.42, turn = 0) => Array.from({ length: n * 2 }, (_, i) => { const a = (i / n) * Math.PI - Math.PI / 2 + turn, q = i % 2 ? r * inner : r; return `!${(x + Math.cos(a) * q).toFixed(1)},${(y + Math.sin(a) * q).toFixed(1)}`; }).join(' ');
