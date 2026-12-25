/**
 * A painter for the pixel art of the tavern. All pictures are drawn by code when the app needs them, so there are no picture files.
 * A picture gets its plain colours first. Then "lit" adds the light in steps, with the dotted pattern of old video games between two steps.
 */
export type RGB = readonly [number, number, number];
export const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
/** Five tones of one colour, from dark to light. Shadows move towards violet, and lights move towards yellow. */
export type Ramp = readonly [RGB, RGB, RGB, RGB, RGB];
const ramps = new Map<string, Ramp>();
export function ramp(h: string): Ramp {
  const old = ramps.get(h); if (old) return old;
  const c = hex(h), dark = hex('#1d1430'), light = hex('#fff0c4');
  const r: Ramp = [mix(c, dark, 0.62), mix(c, dark, 0.34), c, mix(c, light, 0.24), mix(c, light, 0.48)];
  ramps.set(h, r); return r;
}
/** Numbers that look random but are the same every time. */
export function dice(seed: string | number) {
  let h = 1779033703; const t = String(seed); for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 3432918353);
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/** A number between 0 and 1 for the dotted pattern. */
export const dot = (x: number, y: number) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
export interface Light { x: number; y: number; r: number; c: RGB; k: number; /** Makes the light wider than high. */ wide?: number }

export class Pic {
  readonly d: Uint8ClampedArray<ArrayBuffer>;
  constructor(readonly w: number, readonly h: number) { this.d = new Uint8ClampedArray(w * h * 4); }
  set(x: number, y: number, c: RGB) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = (y * this.w + x) * 4; this.d[i] = c[0]; this.d[i + 1] = c[1]; this.d[i + 2] = c[2]; this.d[i + 3] = 255; }
  has(x: number, y: number) { return x >= 0 && y >= 0 && x < this.w && y < this.h && this.d[(y * this.w + x) * 4 + 3] > 0; }
  cut(x: number, y: number) { if (this.has(x, y)) this.d[(y * this.w + x) * 4 + 3] = 0; }
  rect(x: number, y: number, w: number, h: number, c: RGB) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); return this; }
  /** Fills an area with a rule that gives a colour for every pixel. Without a colour, the pixel stays as it is. */
  fill(x: number, y: number, w: number, h: number, f: (x: number, y: number) => RGB | undefined) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) { const c = f(i, j); if (c) this.set(i, j, c); } return this; }
  line(x1: number, y1: number, x2: number, y2: number, c: RGB, w = 1) { const n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1); for (let i = 0; i <= n; i++) for (let k = 0; k < w; k++) this.set(x1 + ((x2 - x1) * i) / n + (Math.abs(x2 - x1) < Math.abs(y2 - y1) ? k : 0), y1 + ((y2 - y1) * i) / n + (Math.abs(x2 - x1) < Math.abs(y2 - y1) ? 0 : k), c); return this; }
  /** A round body with the light from the upper left. */
  ball(cx: number, cy: number, rx: number, ry: number, r: Ramp, tone = 2) { for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) { const u = (x - cx) / rx, v = (y - cy) / ry; if (u * u + v * v > 1.02) continue; const s = -(u * 0.75 + v * 0.8); this.set(x, y, r[Math.max(0, Math.min(4, tone + (s > 0.62 ? 1 : s < -0.45 ? -1 : 0)))]); } return this; }
  /** A box whose left side has light and whose right side has shadow. */
  body(x: number, y: number, w: number, h: number, r: Ramp, tone = 2) { return this.fill(Math.round(x), Math.round(y), Math.round(w), Math.round(h), (i, j) => r[Math.max(0, Math.min(4, tone + (i < x + w * 0.28 && j < y + h * 0.8 ? 1 : i >= x + w * 0.72 ? -1 : 0)))]); }
  add(p: Pic, x = 0, y = 0, flip = false) { x = Math.round(x); y = Math.round(y); for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) { const k = (j * p.w + (flip ? p.w - 1 - i : i)) * 4; if (p.d[k + 3]) this.set(x + i, y + j, [p.d[k], p.d[k + 1], p.d[k + 2]]); } return this; }
  /** Draws a dark line around everything. */
  edge(c: RGB) { const e: [number, number][] = []; for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (!this.has(x, y) && (this.has(x - 1, y) || this.has(x + 1, y) || this.has(x, y - 1) || this.has(x, y + 1))) e.push([x, y]); for (const [x, y] of e) this.set(x, y, c); return this; }
  /** Adds the light of a place. "keep" protects things that shine by themselves, such as windows. */
  lit(base: RGB, lights: Light[], keep?: (x: number, y: number) => boolean, dx = 0, dy = 0) {
    const n = 7, out = new Pic(this.w, this.h); out.d.set(this.d);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const i = (y * this.w + x) * 4; if (!this.d[i + 3] || keep?.(x, y)) continue;
      let r = base[0], g = base[1], b = base[2]; const e = dot(x + dx, y + dy) - 0.5;
      for (const l of lights) { const q = Math.hypot((x + dx - l.x) / (l.wide ?? 1), y + dy - l.y) / l.r; if (q >= 1) continue; const f = Math.max(0, Math.round((1 - q) * (1 - q) * l.k * n + e) / n); r += l.c[0] * f; g += l.c[1] * f; b += l.c[2] * f; }
      out.d[i] = this.d[i] * r; out.d[i + 1] = this.d[i + 1] * g; out.d[i + 2] = this.d[i + 2] * b;
    }
    return out;
  }
  private kept?: HTMLCanvasElement;
  /** The same canvas every time. The picture must not change any more. */
  canvasOnce(): HTMLCanvasElement { return (this.kept ??= this.canvas()); }
  canvas(): HTMLCanvasElement { const c = Object.assign(document.createElement('canvas'), { width: this.w, height: this.h }); c.getContext('2d')!.putImageData(new ImageData(this.d, this.w, this.h), 0, 0); return c; }
}

// ---- Materials ----
/** Boards of wood. "long" is the direction of the boards. */
export function boards(p: Pic, x: number, y: number, w: number, h: number, color: string, size: number, long: 'x' | 'y', seed: string) {
  const r = ramp(color), rnd = dice(seed), across = long === 'x' ? h : w, along = long === 'x' ? w : h;
  for (let a = 0, n = 0; a < across; a += size, n++) {
    const tone = rnd(), off = Math.floor(rnd() * along), len = 34 + Math.floor(rnd() * 50), knots = Array.from({ length: 1 + Math.floor(along / 60) }, () => [Math.floor(rnd() * along), 1 + Math.floor(rnd() * Math.max(1, size - 3))]);
    for (let b = 0; b < along; b++) for (let k = 0; k < size && a + k < across; k++) {
      const end = (b + off) % len === 0, grain = Math.sin((b + off) * 0.11 + k * 2.1 + tone * 9) + Math.sin(b * 0.037 * (1 + tone) + k * 5) > 1.25;
      let c = k === size - 1 || end ? r[0] : k === 0 ? r[3] : grain ? r[1] : tone > 0.72 ? mix(r[2], r[3], 0.4) : tone < 0.25 ? mix(r[2], r[1], 0.4) : r[2];
      if (knots.some(([kb, kk]) => Math.abs(kb - b) < 2 && kk === k)) c = r[1];
      if (long === 'x') p.set(x + b, y + a + k, c); else p.set(x + a + k, y + b, c);
    }
  }
}
/** A thick beam of wood with light on its upper edge. */
export function beam(p: Pic, x: number, y: number, w: number, h: number, color = '#5a3c28') {
  const r = ramp(color), rnd = dice(`${x}|${y}`), o = rnd() * 9;
  p.fill(x, y, w, h, (i, j) => { const u = w > h ? j - y : i - x, v = w > h ? i : j, m = (w > h ? h : w) - 1; return u === 0 ? r[3] : u === m ? r[0] : Math.sin(v * 0.13 + u * 2.4 + o) > 0.72 ? r[1] : r[2]; });
}
/** A wall of stones in rows. */
export function stones(p: Pic, x: number, y: number, w: number, h: number, color: string, sw: number, sh: number, seed: string, joint?: string) {
  const r = ramp(color), rnd = dice(seed), gap = joint ? hex(joint) : r[0];
  for (let j = 0, n = 0; j < h; j += sh, n++) for (let i = -Math.floor(rnd() * sw); i < w;) {
    const ww = Math.floor(sw * (0.7 + rnd() * 0.7)), t = rnd(), c = t > 0.75 ? 3 : t < 0.25 ? 1 : 2;
    for (let b = 0; b < sh && j + b < h; b++) for (let a = 0; a < ww; a++) { if (i + a < 0 || i + a >= w) continue; const corner = (a === 0 || a === ww - 2) && (b === 0 || b === sh - 2); p.set(x + i + a, y + j + b, a === ww - 1 || b === sh - 1 || corner ? gap : b === 0 || a === 0 ? r[Math.min(4, c + 1)] : b === sh - 2 && c > 0 ? r[c - 1] : r[c]); }
    i += ww;
  }
}
