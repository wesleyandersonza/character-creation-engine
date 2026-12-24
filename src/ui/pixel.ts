/** A small painter for pixel art. Pixels of one colour are joined into one shape, so that a picture stays small and has no gaps. */
type Ink = string | undefined;
export class Pixels {
  private readonly data: Ink[];
  constructor(readonly w: number, readonly h: number) { this.data = Array<Ink>(w * h).fill(undefined); }
  set(x: number, y: number, c: Ink) { x = Math.round(x); y = Math.round(y); if (c && x >= 0 && y >= 0 && x < this.w && y < this.h) this.data[y * this.w + x] = c; }
  get(x: number, y: number): Ink { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.data[y * this.w + x] : undefined; }
  rect(x: number, y: number, w: number, h: number, c: Ink) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); }
  line(x1: number, y1: number, x2: number, y2: number, c: Ink) { const n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1); for (let i = 0; i <= n; i++) this.set(x1 + ((x2 - x1) * i) / n, y1 + ((y2 - y1) * i) / n, c); }
  /** Fills every pixel for which "ink" gives a colour. */
  fill(x: number, y: number, w: number, h: number, ink: (x: number, y: number) => Ink) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, ink(i, j)); }
  oval(cx: number, cy: number, rx: number, ry: number, ink: Ink | ((x: number, y: number, d: number) => Ink)) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2; if (d <= 1) this.set(x, y, typeof ink === 'function' ? ink(x, y, d) : ink); }
  }
  sprite(rows: string[], inks: Record<string, string>, x: number, y: number) { rows.forEach((r, j) => [...r].forEach((c, i) => this.set(x + i, y + j, inks[c]))); }
  /** Draws a line around everything that is painted so far. */
  outline(c: string) {
    const edge: [number, number][] = [];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (!this.get(x, y) && (this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1))) edge.push([x, y]);
    edge.forEach(([x, y]) => this.set(x, y, c));
    return this;
  }
  /** Puts another picture on this one. "flip" shows it as in a mirror. */
  add(p: Pixels, x = 0, y = 0, flip = false) { for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) this.set(x + (flip ? p.w - 1 - i : i), y + j, p.get(i, j)); return this; }
  /** One shape for each colour. "left" and "up" move the picture, so that a part of it can be outside the view. */
  shapes(left = 0, up = 0): { c: string; d: string }[] {
    const by = new Map<string, string>();
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w;) { const c = this.get(x, y); let n = 1; while (x + n < this.w && this.get(x + n, y) === c) n++; if (c) by.set(c, `${by.get(c) ?? ''}M${x - left} ${y - up}h${n}v1h-${n}z`); x += n; }
    return [...by].map(([c, d]) => ({ c, d }));
  }
}
