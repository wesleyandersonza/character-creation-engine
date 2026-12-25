/**
 * Woodcuts in two colours: one fill colour and one outline colour. A drawing is a list of parts on a 64 by 64 grid, and the light always comes from the upper left.
 * Every part gets a dark outline that is thicker on its shadow side. Tapered lines start in the shadow and end in the light, like the cuts of a knife in a block of wood.
 */
import { at, disc, parse, place } from './draw';

/** How dark a material is: 0 stays empty and 1 is completely filled with the outline colour. */
const MATS = {
  light: 0, paper: 0.12, bone: 0.2, silver: 0.18, ice: 0.14, petal: 0.16, gold: 0.2, steel: 0.3, sky: 0.34, brass: 0.38, fel: 0.2, fire: 0.1, poison: 0.36, oak: 0.38, stone: 0.4, leaf: 0.36, jade: 0.42, grey: 0.4, water: 0.44, arcane: 0.34,
  wood: 0.5, cold: 0.52, lava: 0.34, moss: 0.62, demon: 0.5, green: 0.62, iron: 0.64, bear: 0.6, blood: 0.56, red: 0.58, blue: 0.66, leather: 0.68, violet: 0.68, plum: 0.74, void: 0.86, night: 0.88, shade: 1,
};
export type Mat = keyof typeof MATS;
/** Extra lines that show what something is made of: the grain of wood, short hair, or flat colour as straight lines in one direction. */
export type Texture = 'grain' | 'fur' | 'flat' | 'none';

/**
 * "n" is the direction that a flat side faces, in degrees (0 is right, 90 is down), and "a" is the direction of its lines. "ball" is a round body. "glow" stays empty.
 * "fine" shows the part only in large pictures (true) or only in small ones (false). "lit" keeps the pattern of the ground away from a ray of light. "long" is the direction of the grain.
 * "w" makes a line of this width. "plain" is a small detail: below 0 it is a dark line or shape, and above 0 it is cut out of the shadow. "k" changes how dark the part is.
 */
export interface Part { d: string; m: Mat; n?: number; a?: number; ball?: boolean; glow?: boolean; w?: number; plain?: number; k?: number; t?: Texture; long?: number; fine?: boolean; lit?: boolean }
export type Art = Part[];
export const part = (d: string, m: Mat, more: Partial<Part> = {}): Part => ({ d, m, ...more });
/** Moves, scales, turns and mirrors a group of parts. */
export const put = (g: Art, x = 0, y = 0, k = 1, deg = 0, flip = 1): Art => {
  const turn = (v?: number) => (v === undefined ? undefined : (flip < 0 ? 180 - v : v) + deg);
  return g.map((p) => ({ ...p, d: place(p.d, at(x, y, k, deg, flip)), n: turn(p.n), a: turn(p.a), w: p.w && p.w * k }));
};
/** The left half and its mirror image. */
export const both = (g: Art, x = 32): Art => [...g, ...put(g, x * 2, 0, 1, 0, -1)];
/** Turns copies of a group around a point. The middle of the group is at 0, 0. */
export const round = (n: number, g: Art, x = 32, y = 32, from = 0): Art => Array.from({ length: n }, (_, i) => put(g, x, y, 1, from + (360 / n) * i)).flat();
export const ball = (x: number, y: number, r: number, m: Mat, more: Partial<Part> = {}): Part => part(disc(r, x, y), m, { ball: true, ...more });

type P = [number, number];
const one = (n: number) => String(Math.round(n * 10) / 10), rad = (deg: number) => (deg * Math.PI) / 180;
/** Numbers that look random but are the same every time, so that a drawing never changes. */
export function dice(text: string) { let h = 1779033703; for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 3432918353); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }
/** A path as straight pieces. */
export function flat(d: string, step = 1.3): P[][] {
  const out: P[][] = []; let now: P[] = [], x = 0, y = 0;
  for (const [op, ...v] of parse(d)) {
    if (op === 'M') { if (now.length > 1) out.push(now); now = [[v[0], v[1]]]; } else if (op === 'L') now.push([v[0], v[1]]);
    else if (op === 'C') { const n = Math.max(3, Math.min(28, Math.ceil((Math.hypot(v[0] - x, v[1] - y) + Math.hypot(v[2] - v[0], v[3] - v[1]) + Math.hypot(v[4] - v[2], v[5] - v[3])) / step))); for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t; now.push([u * u * u * x + 3 * u * u * t * v[0] + 3 * u * t * t * v[2] + t * t * t * v[4], u * u * u * y + 3 * u * u * t * v[1] + 3 * u * t * t * v[3] + t * t * t * v[5]]); } }
    else if (op === 'Z' && now.length) now.push([...now[0]]);
    if (v.length) [x, y] = v.slice(-2);
  }
  if (now.length > 1) out.push(now);
  return out;
}
/** The size of a shape, and the direction and strength of its length. */
function form(loops: P[][]) {
  let X = 0, Y = 0, W = 0, xx = 0, yy = 0, xy = 0; const seg: [number, number, number][] = [];
  for (const l of loops) for (let i = 1; i < l.length; i++) { const w = Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]), x = (l[i][0] + l[i - 1][0]) / 2, y = (l[i][1] + l[i - 1][1]) / 2; seg.push([x, y, w]); X += x * w; Y += y * w; W += w; }
  X /= W || 1; Y /= W || 1; for (const [x, y, w] of seg) { xx += (x - X) ** 2 * w; yy += (y - Y) ** 2 * w; xy += (x - X) * (y - Y) * w; }
  const mid = (xx + yy) / 2, dif = Math.hypot((xx - yy) / 2, xy);
  return { x: X, y: Y, long: (Math.atan2(2 * xy, xx - yy) * 90) / Math.PI, stretch: Math.sqrt((mid + dif) / Math.max(0.001, mid - dif)), length: 2 * Math.sqrt((2 * (mid + dif)) / (W || 1)), breadth: 2 * Math.sqrt((2 * (mid - dif)) / (W || 1)) };
}
/** One cut: "b" is the thick end and "a" is the thin end. "bend" moves the thin end to the side, so that the line follows a round body. */
const cut = (T: (x: number, y: number) => string, a: number, b: number, y: number, w: number, thin: number, bend: number) => {
  const m = (a + b) / 2, v = w / 2, u = thin / 2, q = (v * 1.3 + u * 0.7) / 2;
  return `M${T(b, y - v)}Q${T(m, y - q)} ${T(a, y + bend - u)}${thin ? `L${T(a, y + bend + u)}` : ''}Q${T(m, y + q)} ${T(b, y + v)}Z`;
};
interface Lines { deg: number; gap: number; reach: number; thick: number; thin?: number; bend?: number; ends?: 'dark' | 'light' | 'both'; miss?: number }
/** Fills a shape with cuts. "reach" is the part of the way from the shadow to the light. */
export function hatch(loops: P[][], o: Lines, rnd: () => number): string {
  const c = Math.cos(rad(o.deg)), s = Math.sin(rad(o.deg)), T = (x: number, y: number) => `${one(x * c - y * s)} ${one(x * s + y * c)}`;
  const R = loops.map((l) => l.map(([x, y]) => [x * c + y * s, -x * s + y * c] as P)), ys = R.flat().map((p) => p[1]), top = Math.min(...ys), end = Math.max(...ys);
  let out = '', row = 0;
  for (let y0 = top + o.gap * 0.62; y0 < end - o.gap * 0.25; y0 += o.gap, row++) {
    const y = y0 + (rnd() - 0.5) * o.gap * 0.2, xs: number[] = [];
    for (const l of R) for (let i = 1; i < l.length; i++) { const p = l[i - 1], q = l[i]; if (p[1] > y !== q[1] > y) xs.push(p[0] + ((y - p[1]) / (q[1] - p[1])) * (q[0] - p[0])); }
    xs.sort((p, q) => p - q);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      const a = xs[i], b = xs[i + 1], L = b - a; if (L < o.gap * 0.45 || (o.miss && rnd() < o.miss)) continue;
      const w = o.thick * (0.86 + rnd() * 0.28);
      if (o.ends === 'both') { const s1 = a + L * (0.04 + rnd() * 0.3), s2 = b - L * (0.04 + rnd() * 0.3), m = s1 + (s2 - s1) * (0.35 + rnd() * 0.3); if (s2 - s1 > 1.6) out += cut(T, s1, m, y, w, 0, 0) + cut(T, s2, m, y, w, 0, 0); continue; }
      const full = o.reach >= 0.99, len = full ? L : L * Math.min(0.94, o.reach * (row % 2 ? 1.1 : 0.78) * (0.88 + rnd() * 0.24)), bend = (o.bend ?? 0) * len;
      if (o.ends === 'light') out += cut(T, a + len, a - 0.3, y, w, 0, bend); else out += cut(T, full ? a - 0.3 : b - len, b + 0.4, y, w, full ? o.thin ?? 0 : 0, bend);
    }
  }
  return out;
}
/** Short cuts along an edge. "len" gives the length for the direction that the edge faces: 1 is away from the light, and -1 is towards it. */
export function ticks(loop: P[], gap: number, thick: number, len: (shadow: number) => number, side: 1 | -1, off = 0, lean = 0, rnd: () => number = () => 0.5): string {
  let out = '', left = gap / 2;
  for (let i = 1; i < loop.length; i++) {
    const [x1, y1] = loop[i - 1], [x2, y2] = loop[i], L = Math.hypot(x2 - x1, y2 - y1); if (L < 1e-6) continue;
    const ux = (x2 - x1) / L, uy = (y2 - y1) / L, nx = -uy * side, ny = ux * side, shadow = -(nx + ny) * Math.SQRT1_2, k = len(shadow) * (0.85 + rnd() * 0.3), w = (thick * (0.82 + 0.3 * shadow)) / 2;
    for (; left <= L; left += gap * (0.9 + rnd() * 0.2)) {
      if (k <= 0.15) continue;
      const x = x1 + ux * left + nx * off, y = y1 + uy * left + ny * off, ex = x + nx * k + ux * lean * k, ey = y + ny * k + uy * lean * k;
      out += `M${one(x - ux * w)} ${one(y - uy * w)}L${one(ex)} ${one(ey)}L${one(x + ux * w)} ${one(y + uy * w)}Z`;
    }
    left -= L;
  }
  return out;
}
/** Which side of a closed line is its inside: 1 or -1. */
export const inner = (l: P[]): 1 | -1 => { let a = 0; for (let i = 1; i < l.length; i++) a += l[i - 1][0] * l[i][1] - l[i][0] * l[i - 1][1]; return a > 0 ? 1 : -1; };

/** How far a flat side turns away from the light: 1 is completely in the shadow, and -1 is in full light. */
const away = (n: number) => -Math.cos(rad(n + 135));
/** The number of details: "fine" for large pictures, "small" for cards and lists, and "tiny" for the corners of a border. */
export type Detail = 'fine' | 'small' | 'tiny';
const RULE = { fine: { gap: 1.85, line: 1.25, out: 3.6 }, small: { gap: 3, line: 1.7, out: 3 }, tiny: { gap: 0, line: 2.6, out: 3.4 } };

/** Prints a drawing in two colours. "calm" leaves out the outer line, for places without a dark field behind the drawing. */
export function print(art: Art, ink: string, fill: string, detail: Detail = 'fine'): string {
  const r = RULE[detail], fine = detail === 'fine', tiny = detail === 'tiny'; let out = '', last = '', open = '';
  // Neighbouring paths with the same paint become one path, which keeps the picture small.
  const flush = () => { if (open) out += `<path d="${last}"${open}/>`; last = open = ''; };
  const add = (d: string, paint: string) => { if (!d) return; if (paint !== open || paint.includes('evenodd')) flush(); open = paint; last += d; };
  const ROUND = ' stroke-linejoin="round" stroke-linecap="round"';
  const area = (d: string, c: string, w = 0, line = c) => add(d, ` fill="${c}"${w ? ` stroke="${line}" stroke-width="${one(w)}"${ROUND}` : ''}`), line = (d: string, c: string, w: number) => add(d, ` fill="none" stroke="${c}" stroke-width="${one(w)}"${ROUND}`);
  art = art.filter((p) => p.fine === undefined || p.fine === fine);
  const solid = art.filter((p) => p.plain === undefined || p.lit);
  for (const p of solid) if (p.w) line(p.d, ink, p.w + r.line * 2 + r.out); else area(p.d, ink, r.line * 2 + r.out);
  art.forEach((p, i) => {
    const rnd = dice(p.d + i), k = p.k ?? MATS[p.m];
    if (p.plain !== undefined) { if (tiny && (p.w ?? 2) < 1.4) return; const c = p.plain < 0 ? ink : fill, w = p.w && Math.max(p.w * (fine ? 0.9 : 1.15), fine ? 0.6 : 1.1); if (w) line(p.d, c, w); else { flush(); area(p.d, c); } return; }
    if (p.w) {
      // A stick, a rope or a line of light
      line(p.d, ink, p.w + r.line * 1.5); if (!p.glow) line(place(p.d, [1, 0, 0, 1, 0.4, 0.5]), ink, p.w + r.line); line(p.d, fill, p.w * (k > 0.6 ? 0.72 : 1));
      if (!tiny && !p.glow && p.w > 2) for (const l of flat(p.d)) for (const side of [1, -1] as const) add(ticks(l, r.gap * 0.86, r.gap * 0.66, (q) => (q > 0.05 ? p.w! * (0.32 + k * 0.5) * q + p.w! * 0.12 : k > 0.55 ? p.w! * 0.3 : 0), side, -p.w / 2 - 0.1, 0.25, rnd), ` fill="${ink}"`);
      return;
    }
    const loops = flat(p.d), f = form(loops), dark = k > 0.8;
    // The outline is thicker on the side of the shadow.
    if (!p.glow) area(place(p.d, [1, 0, 0, 1, r.line * 0.32, r.line * 0.4]), ink, r.line * 1.1);
    if (dark && f.length > 9 && k < 1) { area(p.d, ink, r.line * 1.3 + 1.2); line(p.d, fill, fine ? 0.9 : 1.3); area(p.d, ink); if (!tiny) add(hatch(loops, { deg: p.a ?? 52, gap: r.gap * 1.25, reach: 0.42, thick: r.gap * 0.42, ends: 'light', bend: -0.06 }, rnd), ` fill="${fill}"`); return; }
    if (k >= 1) { area(p.d, ink, r.line * 0.6); return; }
    area(p.d, ink, r.line * 1.25); area(p.d, fill);
    if (p.glow || p.t === 'none') return;
    const INK = ` fill="${ink}"`;
    if (p.ball) {
      const R = Math.hypot(loops[0][0][0] - f.x, loops[0][0][1] - f.y), moon = (r1: number, r2: number, off: number) => { const e = off * Math.SQRT1_2; return `${disc(r1, f.x, f.y)}${disc(r2, f.x - e, f.y - e)}`; };
      // A narrow moon of shadow, and curved lines inside it
      if (R < 2.2 || tiny) { if (R > 1.2) add(moon(R, R * 0.86, R * 0.36), `${INK} fill-rule="evenodd"`); return; }
      add(hatch(loops, { deg: 45, gap: r.gap, reach: 0.3 + k * 0.62, thick: r.gap * (0.5 + k * 0.3), thin: 0, bend: 0.1 }, rnd), INK); return;
    }
    if (p.n !== undefined) {
      const q = Math.max(0, Math.min(1, k * 0.8 + 0.12 + away(p.n) * 0.36));
      if (tiny || f.breadth < r.gap * 0.7) { if (q > 0.5) area(p.d, ink); return; }
      let deg = p.a ?? p.n; if (Math.cos(rad(deg - 45)) < 0) deg += 180;
      if (q > 0.16) add(hatch(loops, { deg, gap: r.gap, reach: q > 0.46 ? 1 : 0.24 + q, thick: r.gap * (0.3 + q * 0.62), thin: q > 0.46 ? r.gap * (q - 0.34) : 0 }, rnd), INK);
      return;
    }
    if (tiny) { if (k > 0.6) area(p.d, ink); return; }
    // The lines run across a long body. On a body without a clear length they run to the lower right.
    let deg = p.a ?? (f.stretch > 1.5 ? f.long + 90 : 48); if (Math.cos(rad(deg - 50)) < 0) deg += 180;
    if (p.a === undefined && f.stretch > 1.5) deg += i % 2 ? 9 : -7;
    if (p.t === 'grain' && fine) add(hatch(loops, { deg: p.long ?? f.long, gap: 2.3, reach: 1, thick: 0.62, ends: 'both', miss: 0.12 }, rnd), INK);
    // Short hair on the side of the light. The long lines of the shadow follow after it.
    if (p.t === 'fur') for (const l of loops) add(ticks(l, r.gap * 1.05, r.gap * 0.7, (q) => (q > 0.35 ? 0 : fine ? 3.4 : 3), inner(l), -0.3, 0.6, rnd), INK);
    if (p.t === 'flat') { add(hatch(loops, { deg, gap: r.gap * 1.08, reach: 1, thick: r.gap * (0.34 + k * 0.4), thin: r.gap * (0.12 + k * 0.34) }, rnd), INK); return; }
    if (k > 0.05) add(hatch(loops, { deg, gap: r.gap, reach: k > 0.6 ? 1 : 0.24 + k * 0.72, thick: r.gap * (0.5 + k * 0.34), thin: k > 0.6 ? r.gap * (k - 0.42) : 0, bend: f.stretch > 1.5 ? 0.05 : 0.07 }, rnd), INK);
  });
  flush();
  return out;
}
