/**
 * The standard rolls. Each kind of die has its own way to move, and each quantity has its own way to be thrown.
 * The same dice always make the same roll. Only the numbers on top are different.
 */
import { apply, dot, lying, solid, times, turn, type Q, type Solid } from './solids';

export interface Thrown { sides: number; value: number; look?: string; /** It already lies on the table. */ still?: boolean; /** It does not count, so it fades at the end. */ out?: boolean }
export const ROLL = 3, SETTLE = 1, TOTAL = ROLL + SETTLE;
/** The table is seen from the front and from above. */
export const TILT = Math.PI / 8, CT = Math.cos(TILT), ST = Math.sin(TILT);

export type Crowd = 'solo' | 'pair' | 'handful' | 'waves' | 'pour';
export const crowd = (n: number): Crowd => (n <= 1 ? 'solo' : n === 2 ? 'pair' : n <= 6 ? 'handful' : n <= 12 ? 'waves' : 'pour');

/** speed: how fast it starts. hops: how long and how high it jumps, in seconds and in sizes of the die. bend: how its way curves. aim: the direction of the throw. */
interface Style { name: string; speed: number; hops: [number, number][]; aim: number; spin: number; bend: (at: number, s: number) => number }
export const STYLES: Record<number, Style> = {
  4: { name: 'hops and drops', speed: 11, aim: 0.25, spin: 0.5, hops: [[0.3, 0.9], [0.55, 1.3], [0.5, 1.05], [0.44, 0.8], [0.36, 0.5], [0.26, 0.25]], bend: () => 0 },
  6: { name: 'rolls straight across and comes back', speed: 17, aim: 0.2, spin: 0.12, hops: [[0.24, 0.8], [0.4, 0.75], [0.28, 0.35], [0.16, 0.12]], bend: () => 0 },
  8: { name: 'zigzags', speed: 15, aim: 0.95, spin: 0.25, hops: [[0.24, 0.8], [0.42, 0.85], [0.34, 0.5], [0.24, 0.25], [0.15, 0.1]], bend: () => 0 },
  10: { name: 'swerves', speed: 17, aim: 0.35, spin: 0.3, hops: [[0.24, 0.8], [0.38, 0.65], [0.26, 0.3], [0.15, 0.1]], bend: (_, s) => 0.3 * Math.sin(s * 0.42) },
  12: { name: 'makes a wide turn', speed: 20, aim: 0.1, spin: 0.1, hops: [[0.22, 0.7], [0.34, 0.5], [0.2, 0.18]], bend: () => 0.09 },
  20: { name: 'spirals to a stop', speed: 21, aim: 0.15, spin: 0.2, hops: [[0.22, 0.7], [0.32, 0.45], [0.18, 0.15]], bend: (at) => 0.06 + 0.55 * at * at },
};

/** Numbers that look random but are always the same for the same text. */
export function chance(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return () => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** The name of a combination, such as "1d8+2d6". */
export function nameOf(dice: { sides: number }[]): string {
  const n = new Map<number, number>();
  for (const d of dice) n.set(d.sides, (n.get(d.sides) ?? 0) + 1);
  return [...n].map(([s, k]) => `${k}d${s}`).join('+');
}

// The last second: the die falls on its side, rocks a little, and lies still.
const LAST = 1.1, OUT = 2.2, W = 7, K = 4.5, B = (OUT - K * LAST) / W, POWER = 1.4;
const spring = (t: number) => Math.exp(-K * t) * (LAST * Math.cos(W * t) - B * Math.sin(W * t)) * (t > 0.8 ? Math.max(0, (1 - t) / 0.2) : 1);
/** The moment when the die first falls flat, in seconds. The marks and the shake start here. */
export const LAND = ROLL + (() => { let t = 0; while (spring(t) > 0) t += 0.005; return t; })();

const STEP = 0.05;
/** From 0 to 1 with a soft start and a soft end. */
export const smooth = (t: number) => { const x = Math.min(1, Math.max(0, t)); return x * x * (3 - 2 * x); };
/** When the dice lie still, they jump up a little, one after the other from left to right, like a person who counts them. */
export const COUNT = 3.62, COUNT_TIME = 0.34;
export function countAt(p: Plan, i: number): number {
  const x = p.paths.map((d) => pose(p, d, TOTAL).x), rank = x.filter((v, k) => v < x[i] || (v === x[i] && k < i)).length;
  return COUNT + (p.paths.length > 1 ? (rank / (p.paths.length - 1)) * (TOTAL - 0.12 - COUNT) : 0.06);
}
interface Path { die: Thrown; solid: Solid; at: Float32Array; q: Float32Array; hops: [number, number, number][]; early: number }
export interface Pose { x: number; z: number; y: number; q: Q; hop: number }
export interface Plan { size: number; width: number; depth: number; length: number; reach: number; paths: Path[] }

export function sizeFor(n: number, w: number, h: number) { return Math.min(h * 0.21, Math.sqrt((0.36 * w * h) / (Math.max(n, 1) * Math.PI))); }

function throwOnce(dice: Thrown[], w: number, h: number, seed: string, fixed?: { x: number; z: number }[]) {
  const n = dice.length, size = sizeFor(n, w, h), width = w / size, depth = h / CT / size, rnd = chance(seed), kind = crowd(n);
  const lead = dice.reduce((a, d) => (STYLES[solid(d.sides).sides].speed > STYLES[solid(a.sides).sides].speed ? d : a), dice.find((d) => !d.still) ?? dice[0]);
  const fast = STYLES[solid(lead.sides).sides].speed * Math.max(1, width / 10) ** 0.65;
  const rows = Math.max(1, Math.floor((depth - 2.6) / 2.1)), columns = Math.ceil(n / rows);
  const length = Math.max(LAST + ROLL * OUT + (ROLL * (fast - OUT)) / (POWER + 1), kind === 'pour' ? columns * 2.2 + width * 1.8 : kind === 'waves' ? (Math.ceil(n / 2 / rows) + 1.5) * 2.2 + width * 1.1 : 0), steps = Math.ceil((length + 0.4) / STEP) + 1;
  const x0 = 1.12, x1 = width - 1.12, z0 = (1.12 + 0.8 * ST) / CT, z1 = depth - (1.1 - 0.8 * ST) / CT;
  const now = dice.map((d, i) => {
    const style = STYLES[solid(d.sides).sides], j = () => rnd() - 0.5;
    if (d.still) return { x: fixed![i].x, z: fixed![i].z, vx: 0, vz: 0, in: true, style, s: 0 };
    let side = 1, col = 0, row = 0.55 + j() * 0.3, aim = style.aim * (rnd() < 0.5 ? -1 : 1);
    if (kind === 'pair') { side = i ? -1 : 1; row = i ? 0.75 : 0.35; aim = Math.abs(style.aim) * (i ? 1 : 1) * (i ? -1 : 1) + j() * 0.2; }
    if (kind === 'handful') { const fit = Math.max(1, Math.min(n, 1 + Math.floor((z1 - z0) / 2.1))); row = fit > 1 ? (i % fit) / (fit - 1) : 0.5; col = Math.floor(i / fit); aim = (row - 0.5) * 1.3 + (i / n - 0.5) * 0.8 + style.aim * j(); }
    if (kind === 'waves') { side = i % 2 ? -1 : 1; const half = Math.ceil(n / 2), k = i >> 1; row = ((k % rows) + 0.5) / Math.min(rows, half); col = Math.floor(k / rows) + (side < 0 ? 1.5 : 0); aim = j() * 0.9 + style.aim * j(); }
    if (kind === 'pour') { row = ((i % rows) + 0.5) / rows; col = Math.floor(i / rows); aim = j() * 1.3; }
    const from = -1.2 - col * 2.15 - rnd() * 0.05;
    return { x: side > 0 ? from : width - from, z: z0 + Math.min(0.98, row) * (z1 - z0), vx: side * Math.cos(aim), vz: Math.sin(aim), in: false, style, s: 0 };
  });
  const track = dice.map(() => new Float32Array(steps * 2)), soft = n > 6 ? 0.35 : 1;
  for (let k = 0; k < steps; k++) {
    now.forEach((d, i) => { track[i][k * 2] = d.x; track[i][k * 2 + 1] = d.z; });
    now.forEach((d, i) => {
      if (dice[i].still) return;
      const v = Math.hypot(d.vx, d.vz) || 1, keep = 1 + (1 - v) * 0.12, a = d.style.bend(Math.min(1, (k * STEP) / length), d.s) * STEP * soft, c = Math.cos(a) * keep, s = Math.sin(a) * keep;
      [d.vx, d.vz] = [d.vx * c - d.vz * s, d.vx * s + d.vz * c];
      d.x += d.vx * STEP; d.z += d.vz * STEP; d.s += STEP;
      if (d.x > x0 && d.x < x1) d.in = true;
      // A die that waits outside always comes in, also when another die hits it.
      if (!d.in) d.vx = Math.max(0.6, Math.abs(d.vx)) * (d.x < width / 2 ? 1 : -1);
      if (d.in && ((d.x < x0 && d.vx < 0) || (d.x > x1 && d.vx > 0))) { d.vx *= -1; d.vz += (rnd() - 0.5) * 0.5; }
      if ((d.z < z0 && d.vz < 0) || (d.z > z1 && d.vz > 0)) { d.vz *= -1; d.vx += (rnd() - 0.5) * 0.3; }
    });
    for (let again = n > 12 ? 1 : 2; again > 0; again--) for (let i = 0; i < n; i++) { const a = now[i]; for (let j = i + 1; j < n; j++) {
      const b = now[j], dx = b.x - a.x; if (dx > 2.05 || dx < -2.05) continue;
      const dz = b.z - a.z, gap = dx * dx + dz * dz;
      if (gap >= 4.2 || gap === 0) continue;
      const l = Math.sqrt(gap), nx = dx / l, nz = dz / l, push = Math.min(0.03, (2.05 - l) / 2), hit = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz, sa = dice[i].still, sb = dice[j].still;
      if (!sa) { a.x -= nx * push * (sb ? 2 : 1); a.z -= nz * push * (sb ? 2 : 1); } if (!sb) { b.x += nx * push * (sa ? 2 : 1); b.z += nz * push * (sa ? 2 : 1); }
      if (hit > 0) { if (!sa) { a.vx -= hit * nx * (sb ? 2 : 1); a.vz -= hit * nz * (sb ? 2 : 1); } if (!sb) { b.vx += hit * nx * (sa ? 2 : 1); b.vz += hit * nz * (sa ? 2 : 1); } }
    } }
    now.forEach((d, i) => { if (dice[i].still || !d.in) return; d.x = Math.min(x1, Math.max(x0, d.x)); d.z = Math.min(z1, Math.max(z0, d.z)); });
  }
  const end = Math.min(steps - 1, Math.round(length / STEP)), ends = track.map((t) => ({ x: t[end * 2], z: t[end * 2 + 1] }));
  // A good roll ends near the middle, inside the tray, with space between the dice.
  let bad = Math.hypot(ends.reduce((a, e) => a + e.x, 0) / n - width / 2, 1.6 * (ends.reduce((a, e) => a + e.z, 0) / n - (z0 + z1) / 2));
  ends.forEach((e, i) => { if (e.x < x0 - 0.05 || e.x > x1 + 0.05) bad += 50; if (n <= 12) for (let j = i + 1; j < n; j++) bad += Math.max(0, 2.3 - Math.hypot(e.x - ends[j].x, e.z - ends[j].z)) * 3; });
  // A large throw also has to use the whole tray.
  if (n > 12) { const parts = [0, 0, 0, 0, 0]; ends.forEach((e) => parts[Math.min(4, Math.max(0, Math.floor((e.x / width) * 5)))]++); bad += parts.reduce((a, k) => a + Math.abs(k - n / 5), 0) / n * 4; }
  return { size, width, depth, length, steps, track, ends, bad };
}

const kept = new Map<string, Plan>();
export function plan(dice: Thrown[], w: number, h: number): Plan {
  const free = dice.filter((d) => !d.still), name = `${nameOf(dice)}${dice.length > free.length ? ' again' : ''}`;
  const id = [name, Math.round(w), Math.round(h), dice.map((d) => d.value).join()].join('|'), old = kept.get(id);
  if (old && old.paths.every((p, i) => p.die.look === dice[i].look && p.die.out === dice[i].out)) return old;
  // A die that already lies on the table stays where its own roll ended.
  const before = dice.length > free.length ? plan(dice.filter((d) => d.still).map((d) => ({ ...d, still: false })), w, h) : undefined;
  const ratio = before ? before.size / sizeFor(dice.length, w, h) : 1;
  let s = 0;
  const fixed = before && dice.map((d) => { if (!d.still) return { x: 0, z: 0 }; const p = pose(before, before.paths[s++], TOTAL); return { x: p.x * ratio, z: p.z * ratio }; });
  let best = throwOnce(dice, w, h, `${name}#0`, fixed);
  for (let i = 1, tries = dice.length <= 2 ? 60 : dice.length <= 12 ? 24 : 5; i < tries && best.bad > 0.4; i++) { const t = throwOnce(dice, w, h, `${name}#${i}`, fixed); if (t.bad < best.bad) best = t; }
  const { size, width, depth, length, steps, track } = best, rnd = chance(name), end = length / STEP;
  // Small dice cross the tray very fast. They turn less at the start, so that the eye can follow them, and roll exactly at the end.
  const start = OUT + ((length - LAST - OUT * ROLL) * (POWER + 1)) / ROLL, glide = Math.max(0, start / 17 - 1);
  const paths = dice.map((die, i): Path => {
    const shape = solid(die.sides), style = STYLES[shape.sides], at = track[i], q = new Float32Array(steps * 4), spin = style.spin * (rnd() < 0.5 ? -1 : 1), yaw = (rnd() - 0.5) * (shape.sides === 4 ? 0.7 : 0.4);
    const flat = lying(shape, die.value, die.still && before ? 0 : yaw), last = Math.floor(end);
    const move = (a: number, b: number): Q => {
      const dx = at[b * 2] - at[a * 2], dz = at[b * 2 + 1] - at[a * 2 + 1], l = Math.hypot(dx, dz), y = spin * STEP * Math.max(0, 1 - (a * STEP) / length) ** 1.5;
      return times(turn([0, 1, 0], y), l > 1e-6 ? turn([dz / l, 0, -dx / l], Math.min(l, STEP * 2) / shape.radius / (1 + glide * Math.max(0, 1 - (a * STEP) / length))) : [0, 0, 0, 1]);
    };
    const back = ([x, y, z, o]: Q): Q => [-x, -y, -z, o];
    let now = flat; q.set(now, last * 4);
    if (!die.still) {
      for (let k = last - 1; k >= 0; k--) { now = times(back(move(k, k + 1)), now); q.set(now, k * 4); }
      now = flat; for (let k = last; k < steps - 1; k++) { now = times(move(k, k + 1), now); q.set(now, (k + 1) * 4); }
    } else for (let k = 0; k < steps; k++) q.set(flat, k * 4);
    let t = 0; const stretch = 0.88 + rnd() * 0.24;
    const hops = style.hops.map(([d, up], k): [number, number, number] => { const h: [number, number, number] = [t, t + d * stretch, up * (0.8 + rnd() * 0.4)]; t += d * stretch * (k ? 1 : 1); return h; });
    return { die, solid: shape, at, q, hops, early: dice.length > 1 ? rnd() * 0.12 : 0 };
  });
  const made: Plan = { size, width, depth, length, reach: steps - 1, paths };
  if (kept.size > 24) kept.clear();
  kept.set(id, made);
  return made;
}

/** Where a die is, and how it is turned, t seconds after the throw. */
export function pose(p: Plan, d: Path, t: number): Pose {
  let left: number;
  if (d.die.still || t >= TOTAL) left = 0;
  else {
    const u = Math.max(0, t) + d.early * smooth(t - 2), r = ROLL - u, all = p.length - LAST, slow = OUT * ROLL;
    left = r <= 0 ? spring(Math.min(1, -r)) : LAST + OUT * r + (all - slow) * (r / ROLL) ** (POWER + 1);
  }
  const s = Math.min(p.reach - 0.001, Math.max(0, (p.length - left) / STEP)), k = Math.floor(s), f = s - k, at = d.at, q = d.q, i = k * 4, j = i + 4;
  const sign = q[i] * q[j] + q[i + 1] * q[j + 1] + q[i + 2] * q[j + 2] + q[i + 3] * q[j + 3] < 0 ? -1 : 1, mix = (a: number) => q[i + a] * (1 - f) + sign * q[j + a] * f;
  const now: Q = [mix(0), mix(1), mix(2), mix(3)], l = Math.hypot(...now), turned: Q = [now[0] / l, now[1] / l, now[2] / l, now[3] / l];
  const low = Math.min(...d.solid.points.map((v) => apply(turned, v)[1]));
  const h = d.die.still ? undefined : d.hops.find(([a, b]) => t >= a && t < b), hop = h ? 4 * h[2] * ((t - h[0]) / (h[1] - h[0])) * (1 - (t - h[0]) / (h[1] - h[0])) : 0;
  return { x: at[k * 2] * (1 - f) + at[k * 2 + 2] * f, z: at[k * 2 + 1] * (1 - f) + at[k * 2 + 3] * f, y: hop - low, q: turned, hop };
}
/** The number that a person reads when the dice lie still. */
export function reads(p: Plan, d: Path): number {
  const q = pose(p, d, TOTAL).q, turned = d.solid.faces.map((f) => apply(q, f.n));
  // A d4 shows the face in front. Every other die shows the face on top.
  const score = turned.map((n) => (d.solid.sides === 4 ? dot(n, [0, 1 / 3, 0.943]) : n[1]));
  return d.solid.label[score.indexOf(Math.max(...score))];
}
