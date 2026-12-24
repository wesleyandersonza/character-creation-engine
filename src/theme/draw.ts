/** Small tools for drawing with paths. All results use only M, L, C and Z, so that the screen and the PDF can use the same drawing. */
export type Matrix = [number, number, number, number, number, number];
type Cmd = [string, ...number[]];

/** A fill that changes from the outside of a border (y1) to the inside (y2). "flat" is the plain colour for the PDF. */
export interface Shade { stops: string[]; y1: number; y2: number; flat: string }
export interface Paint { fill?: string | Shade; stroke?: string; w?: number; o?: number; even?: boolean; round?: boolean }
export interface Shape extends Paint { d: string }

const known = new Map<string, Cmd[]>();
function arc(x0: number, y0: number, r: number, large: number, sweep: number, x: number, y: number): Cmd[] {
  const dx = (x0 - x) / 2, dy = (y0 - y) / 2, d2 = dx * dx + dy * dy;
  const R = Math.max(r, Math.sqrt(d2)), k = Math.sqrt(Math.max(0, (R * R - d2) / d2)) * (large === sweep ? -1 : 1);
  const cx = k * dy + (x0 + x) / 2, cy = -k * dx + (y0 + y) / 2;
  const a0 = Math.atan2(y0 - cy, x0 - cx);
  let da = Math.atan2(y - cy, x - cx) - a0;
  if (sweep && da < 0) da += 2 * Math.PI; if (!sweep && da > 0) da -= 2 * Math.PI;
  const n = Math.max(1, Math.ceil(Math.abs(da) / (Math.PI / 2) - 1e-6)), s = da / n, h = (4 / 3) * Math.tan(s / 4);
  return Array.from({ length: n }, (_, i) => {
    const a = a0 + s * i, b = a + s;
    return ['C', cx + R * (Math.cos(a) - h * Math.sin(a)), cy + R * (Math.sin(a) + h * Math.cos(a)), cx + R * (Math.cos(b) + h * Math.sin(b)), cy + R * (Math.sin(b) - h * Math.cos(b)), cx + R * Math.cos(b), cy + R * Math.sin(b)];
  });
}
/** Reads a path with absolute commands (M L H V C Q A Z). Arcs must be parts of a circle. */
export function parse(d: string): Cmd[] {
  const old = known.get(d);
  if (old) return old;
  const out: Cmd[] = [];
  let x = 0, y = 0, sx = 0, sy = 0;
  for (const [, op, rest] of d.matchAll(/([MLHVCQAZ])([^MLHVCQAZ]*)/g)) {
    const v = (rest.match(/-?\d*\.?\d+(?:e-?\d+)?/g) ?? []).map(Number);
    const size = { M: 2, L: 2, H: 1, V: 1, C: 6, Q: 4, A: 7, Z: 0 }[op]!;
    if (op === 'Z') { out.push(['Z']); x = sx; y = sy; continue; }
    for (let i = 0; i + size <= v.length; i += size) {
      const q = v.slice(i, i + size);
      if (op === 'H') { x = q[0]; out.push(['L', x, y]); } else if (op === 'V') { y = q[0]; out.push(['L', x, y]); }
      else if (op === 'Q') { out.push(['C', x + (q[0] - x) * 2 / 3, y + (q[1] - y) * 2 / 3, q[2] + (q[0] - q[2]) * 2 / 3, q[3] + (q[1] - q[3]) * 2 / 3, q[2], q[3]]); [x, y] = [q[2], q[3]]; }
      else if (op === 'A') { out.push(...arc(x, y, q[0], q[3], q[4], q[5], q[6])); [x, y] = [q[5], q[6]]; }
      else { out.push([op === 'M' && i > 0 ? 'L' : op, ...q]); [x, y] = q.slice(-2); if (op === 'M' && i === 0) [sx, sy] = [x, y]; }
    }
  }
  if (known.size < 4000) known.set(d, out);
  return out;
}
export const two = (n: number) => String(Math.round(n * 100) / 100);
/** Moves, turns and scales a path. */
export function place(d: string, [a, b, c, e, x, y]: Matrix): string {
  return parse(d).map(([op, ...v]) => { let s = op; for (let i = 0; i < v.length; i += 2) s += `${i ? ' ' : ''}${two(a * v[i] + c * v[i + 1] + x)} ${two(b * v[i] + e * v[i + 1] + y)}`; return s; }).join('');
}
export const at = (x: number, y: number, k = 1, deg = 0, flip = 1): Matrix => { const r = (deg * Math.PI) / 180, co = Math.cos(r) * k, si = Math.sin(r) * k; return [co * flip, si * flip, -si, co, x, y]; };

/** A smooth line through a moving point. */
export function trace(point: (t: number) => [number, number], from: number, to: number, steps: number): string {
  const h = (to - from) / steps, e = h / 200;
  const P = Array.from({ length: steps + 1 }, (_, i) => { const t = from + h * i, p = point(t), a = point(t - e), b = point(t + e); return { p, v: [(b[0] - a[0]) / (2 * e), (b[1] - a[1]) / (2 * e)] }; });
  let d = `M${two(P[0].p[0])} ${two(P[0].p[1])}`;
  for (let i = 1; i <= steps; i++) { const a = P[i - 1], b = P[i]; d += `C${two(a.p[0] + a.v[0] * h / 3)} ${two(a.p[1] + a.v[1] * h / 3)} ${two(b.p[0] - b.v[0] * h / 3)} ${two(b.p[1] - b.v[1] * h / 3)} ${two(b.p[0])} ${two(b.p[1])}`; }
  return d;
}
/** The curve y = f(x), moved sideways by "off" so that a light edge can follow a stem. */
export const graph = (f: (x: number) => number, from: number, to: number, step: number, off = 0) =>
  trace((x) => { if (!off) return [x, f(x)]; const s = (f(x + 0.05) - f(x - 0.05)) / 0.1, k = off / Math.hypot(1, s); return [x - s * k, f(x) + k]; }, from, to, Math.max(1, Math.round(Math.abs(to - from) / step)));

const inked = (p: Paint) => [typeof p.fill === 'object' ? p.fill.stops.join() + p.fill.y1 + p.fill.y2 : p.fill, p.stroke, p.w, p.o, p.even, p.round].join('|');
/** Collects shapes in layers. Equal paint in one layer becomes one path, which keeps the page fast. */
export class Pen {
  private rows = new Map<string, { layer: number; paint: Paint; d: string[] }>();
  add(layer: number, d: string, paint: Paint, m?: Matrix) {
    // Mirrored shapes are kept apart, because two shapes that turn in opposite directions would cut a hole where they meet.
    const mirrored = m && m[0] * m[3] - m[1] * m[2] < 0;
    const key = `${layer}|${mirrored ? 1 : 0}|${inked(paint)}`;
    const row = this.rows.get(key) ?? { layer, paint, d: [] };
    row.d.push(m ? place(d, m) : place(d, [1, 0, 0, 1, 0, 0]));
    this.rows.set(key, row);
    return this;
  }
  done(): Shape[] { return [...this.rows.values()].sort((a, b) => a.layer - b.layer).map((r) => ({ ...r.paint, d: r.d.join('') })); }
}
export const disc = (r: number, x = 0, y = 0) => `M${x - r} ${y}A${r} ${r} 0 1 1 ${x + r} ${y}A${r} ${r} 0 1 1 ${x - r} ${y}Z`;
export const box = (x: number, y: number, w: number, h: number) => `M${x} ${y}H${x + w}V${y + h}H${x}Z`;
export const star = (n: number, r1: number, r2: number, turn = 0) => `M${Array.from({ length: n * 2 }, (_, i) => { const a = (Math.PI * i) / n - Math.PI / 2 + turn, r = i % 2 ? r2 : r1; return `${two(r * Math.cos(a))} ${two(r * Math.sin(a))}`; }).join('L')}Z`;
