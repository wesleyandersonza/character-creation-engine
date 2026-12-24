/** The six shapes of dice, worked out from their corners, and the small amount of 3D mathematics that they need. */
export type V = [number, number, number];
/** A turn in space, as four numbers. */
export type Q = [number, number, number, number];
export const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a: V, b: V, k = 1): V => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const unit = (a: V): V => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const turn = (axis: V, angle: number): Q => { const s = Math.sin(angle / 2); return [axis[0] * s, axis[1] * s, axis[2] * s, Math.cos(angle / 2)]; };
export function times(a: Q, b: Q): Q {
  const q: Q = [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
  const l = Math.hypot(...q); return [q[0] / l, q[1] / l, q[2] / l, q[3] / l];
}
export function apply([x, y, z, w]: Q, v: V): V {
  const t = cross([x, y, z], v), u = cross([x, y, z], t);
  return [v[0] + 2 * (w * t[0] + u[0]), v[1] + 2 * (w * t[1] + u[1]), v[2] + 2 * (w * t[2] + u[2])];
}

/** "up" is the direction in which the top of the number points. "inner" is the space around the number. */
export interface Face { v: number[]; c: V; n: V; up: V; right: V; inner: number }
export interface Solid { sides: number; points: V[]; faces: Face[]; label: number[]; radius: number }

const PHI = (1 + Math.sqrt(5)) / 2, both = [-1, 1];
const round = (p: V): V[] => [p, [p[2], p[0], p[1]], [p[1], p[2], p[0]]];
const POINTS: Record<number, () => V[]> = {
  4: () => [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]],
  6: () => both.flatMap((x) => both.flatMap((y) => both.map((z): V => [x, y, z]))),
  8: () => both.flatMap((s) => round([s, 0, 0])),
  10: () => [[0, 1, 0], [0, -1, 0], ...Array.from({ length: 10 }, (_, i): V => [Math.cos((i * Math.PI) / 5), (i % 2 ? -1 : 1) * 0.10557, Math.sin((i * Math.PI) / 5)])],
  12: () => [...POINTS[6](), ...both.flatMap((a) => both.flatMap((b) => round([0, a / PHI, b * PHI])))],
  20: () => both.flatMap((a) => both.flatMap((b) => round([0, a, b * PHI]))),
};
/** How large each shape is, so that the dice look like one set. */
const SIZE: Record<number, number> = { 4: 1.12, 6: 1.02, 8: 1.04, 10: 1.06, 12: 0.98, 20: 1.02 };
/** How far each shape moves with one turn: more edges roll further. */
const RADIUS: Record<number, number> = { 4: 0.62, 6: 0.78, 8: 0.76, 10: 0.8, 12: 0.88, 20: 0.92 };

function build(sides: number): Solid {
  const raw = POINTS[sides](), k = SIZE[sides] / Math.max(...raw.map((p) => Math.hypot(...p)));
  const points = raw.map((p): V => [p[0] * k, p[1] * k, p[2] * k]), faces: Face[] = [], known = new Set<string>();
  for (let a = 0; a < points.length; a++) for (let b = a + 1; b < points.length; b++) for (let c = b + 1; c < points.length; c++) {
    let n = unit(cross(sub(points[b], points[a]), sub(points[c], points[a])));
    if (dot(n, points[a]) < 0) n = [-n[0], -n[1], -n[2]];
    const d = dot(n, points[a]);
    if (d < 0.05 || points.some((p) => dot(n, p) > d + 1e-3)) continue;
    const v = points.map((_, i) => i).filter((i) => dot(n, points[i]) > d - 1e-3), id = v.join();
    if (known.has(id)) continue;
    known.add(id);
    const mid = v.reduce<V>((s, i) => add(s, points[i], 1 / v.length), [0, 0, 0]), e = unit(sub(points[v[0]], mid)), f = cross(n, e);
    v.sort((i, j) => { const at = (q: number) => Math.atan2(dot(sub(points[q], mid), f), dot(sub(points[q], mid), e)); return at(i) - at(j); });
    const first = sides === 10 ? v.find((i) => i < 2)! : v[0], top = sides === 6 ? add(points[v[0]], sub(points[v[1]], points[v[0]]), 0.5) : points[first], up = unit(sub(top, mid));
    const room = (p: V) => Math.min(...v.map((i, q) => { const j = v[(q + 1) % v.length], side = unit(sub(points[j], points[i])); return Math.hypot(...cross(sub(p, points[i]), side)); }));
    let centre = mid;
    for (let s = -0.4; s < 0.4; s += 0.01) { const p = add(mid, up, s); if (room(p) > room(centre) + 1e-6) centre = p; }
    faces.push({ v, c: centre, n, up, right: cross(up, n), inner: room(centre) });
  }
  // Two faces on opposite sides always add up to the number of sides plus one, as on real dice.
  const label = Array<number>(faces.length).fill(0);
  let k1 = 1;
  for (let i = 0; i < faces.length; i++) {
    const at = (i * 7) % faces.length;
    if (label[at]) continue;
    const back = faces.findIndex((f) => dot(f.n, faces[at].n) < -0.999), odd = k1 % 2 === 1;
    if (back < 0) label[at] = k1; else { label[at] = odd ? k1 : sides + 1 - k1; label[back] = odd ? sides + 1 - k1 : k1; }
    k1++;
  }
  return { sides, points, faces, label, radius: RADIUS[sides] };
}
const made = new Map<number, Solid>();
export const DICE = [4, 6, 8, 10, 12, 20];
/** The shape for a number of sides. A size that does not exist uses the next larger shape. */
export function solid(sides: number): Solid {
  const s = DICE.find((d) => d >= sides) ?? 20;
  return made.get(s) ?? made.set(s, build(s)).get(s)!;
}
/** The number on a face. A shape that stands in for another size shows the result on the face that you read. */
export const faceOf = (s: Solid, value: number) => Math.max(0, s.label.indexOf(value));

/** How a die lies on the table when it shows this value. A d4 shows its number on the side that faces you, because a point is on top. */
export function lying(s: Solid, value: number, yaw = 0): Q {
  const f = s.faces[faceOf(s, value)], r8 = Math.sqrt(8) / 3;
  const [n, up]: V[] = s.sides === 4 ? [[0, 1 / 3, r8], [0, r8, -1 / 3]] : [[0, 1, 0], [0, 0, -1]], right = cross(up, n);
  const m = [0, 1, 2].map((r) => [0, 1, 2].map((c) => right[r] * f.right[c] + up[r] * f.up[c] + n[r] * f.n[c]));
  const w = Math.sqrt(Math.max(0, 1 + m[0][0] + m[1][1] + m[2][2])) / 2;
  let q: Q;
  if (w > 0.05) q = [(m[2][1] - m[1][2]) / (4 * w), (m[0][2] - m[2][0]) / (4 * w), (m[1][0] - m[0][1]) / (4 * w), w];
  else {
    const i = m[0][0] > m[1][1] && m[0][0] > m[2][2] ? 0 : m[1][1] > m[2][2] ? 1 : 2, j = (i + 1) % 3, k = (i + 2) % 3, x = Math.sqrt(Math.max(0, 1 + m[i][i] - m[j][j] - m[k][k])) / 2;
    q = [0, 0, 0, (m[k][j] - m[j][k]) / (4 * x)]; q[i] = x; q[j] = (m[j][i] + m[i][j]) / (4 * x); q[k] = (m[k][i] + m[i][k]) / (4 * x);
  }
  return times(turn([0, 1, 0], yaw), times(q, [0, 0, 0, 1]));
}
