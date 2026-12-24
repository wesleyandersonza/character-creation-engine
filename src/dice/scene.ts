/** Draws one roll on the tray, for any moment after the throw. */
import type { Palette } from '../theme/palette';
import { drawBit, markOf, patternOf, type Mark } from './marks';
import { DESIGNS, fade, mix, paintFor, type Bit, type Look, type Paint } from './looks';
import { chance, countAt, COUNT_TIME, CT, LAND, nameOf, plan, pose, smooth, ST, TOTAL, type Plan, type Pose, type Thrown } from './plan';
import { apply, dot, faceOf, unit, type V } from './solids';

export interface Cast { dice: Thrown[]; total: number; /** A critical hit, or the damage of one: the largest effect. */ crit: boolean; /** A natural 20 that is not an attack. */ lucky?: boolean; /** Nothing moves, so the dice lie on the tray at once. */ calm: boolean; start: number }
type C = CanvasRenderingContext2D;
const TAU = Math.PI * 2, LIGHT = unit([-0.45, 0.85, 0.35]), HOLD = 5.6, GONE = 7.6;

function hull(p: [number, number][]): [number, number][] {
  const s = [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1]), side = (q: [number, number][]) => { const o: [number, number][] = []; for (const r of q) { while (o.length > 1 && (o[o.length - 1][0] - o[o.length - 2][0]) * (r[1] - o[o.length - 2][1]) - (o[o.length - 1][1] - o[o.length - 2][1]) * (r[0] - o[o.length - 2][0]) <= 0) o.pop(); o.push(r); } o.pop(); return o; };
  return [...side(s), ...side(s.reverse())];
}
const trace = (c: C, p: [number, number][]) => { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };
interface Speck { bit: Bit; paint: Paint; x: number; y: number; z: number; vx: number; vy: number; vz: number; pull: number; born: number; life: number; s: number; seed: number; /** Behind the dice, so that it does not cover a number. */ under: boolean }
/** How the bits of each trail move: how fast they rise, and how strongly the ground pulls them. */
const AIR: Partial<Record<Bit, [number, number]>> = { ember: [1.5, -0.6], puff: [0.6, -0.4], wisp: [0.9, -0.3], glint: [0.8, 0], leaf: [1.8, 2], flake: [1, 1.4], chip: [2.6, 7], drop: [2.4, 7], spark: [1.2, 0], sliver: [1.8, 5], streak: [0.5, 0], ring: [0, 0], hexagon: [0.9, -0.3], curl: [0.8, -0.2] };

export interface Scene { draw: (c: C, t: number) => void; /** The time after which nothing changes. */ end: number; plan: Plan }
export function sceneFor(cast: Cast, w: number, h: number, pal: Pick<Palette, 'accent' | 'onAccent' | 'panel' | 'field'>): Scene {
  const p = plan(cast.dice, w, h), R = p.size, n = cast.dice.length, rnd = chance(`${nameOf(cast.dice)} looks`), big = cast.crit;
  const paints = new Map<string, Paint>(), patterns = new Map<string, HTMLCanvasElement>();
  const looks = cast.dice.map((d) => (d.look ?? 'plain') as Look);
  for (const l of looks) if (!paints.has(l)) { const q = paintFor(l, pal); paints.set(l, q); if (n <= 14) patterns.set(l, patternOf(l, q, chance(l))); }
  const gold: Paint = { ...paintFor('radiant', pal), glow: '#ffe9a8', deep: '#c98a1b' };
  const dust: Paint = { ...gold, shades: gold.shades.map(() => mix(pal.field, '#8d8196', 0.5)), deep: mix(pal.field, '#8d8196', 0.65) };
  const typed = looks.some((l) => l !== 'plain'), force = Math.min(1.35, Math.max(0.6, 0.55 + Math.log2(cast.total + 1) * 0.13));
  const rests = p.paths.map((d) => pose(p, d, TOTAL)), down = p.paths.map((d) => LAND - d.early), pops = p.paths.map((_, i) => countAt(p, i));

  // The marks grow with the number on each die and with the whole result.
  const marks: { x: number; z: number; r: number; at: number; draw: Mark }[] = looks.map((l, i) => ({ x: rests[i].x, z: rests[i].z, at: down[i], r: l === 'plain' ? 0 : (1.2 + 1.05 * (cast.dice[i].value / cast.dice[i].sides)) * force * (big ? 1.35 : 1), draw: markOf(l, paints.get(l)!, rnd, big, n <= 14) }));
  const middle = { x: rests.reduce((a, r) => a + r.x, 0) / n, z: rests.reduce((a, r) => a + r.z, 0) / n };
  const specks: Speck[] = [];
  const throwBit = (bit: Bit, paint: Paint, at: { x: number; y: number; z: number }, born: number, speed: number, size: number, out = 0.3) => {
    const a = rnd() * TAU, [up, pull] = AIR[bit] ?? [1, 0], v = speed * (0.35 + rnd() * 0.65);
    specks.push({ bit, paint, x: at.x + Math.cos(a) * out, y: Math.max(0.1, at.y), z: at.z + Math.sin(a) * out, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: up * (0.5 + rnd()), pull, born, life: 0.55 + rnd() * 0.6, s: size * (0.6 + rnd() * 0.7), seed: rnd(), under: out < 0.5 || rnd() < 0.8 });
  };
  if (!cast.calm) p.paths.forEach((d, i) => {
    if (d.die.still) return;
    // A little dust each time a die touches the table after a jump.
    if (n <= 6) for (const [, at, high] of d.hops) if (high > 0.2) { const q = pose(p, d, at); if (q.x > 0.4 && q.x < p.width - 0.4) for (let k = 0; k < 4 + high * 3; k++) throwBit('puff', dust, { x: q.x, y: 0, z: q.z + 0.3 }, at, 1.5 + high, 0.1 + high * 0.05, 0.45); }
    const l = looks[i], paint = paints.get(l)!, few = Math.max(2, Math.round((big ? 46 : 30) / Math.sqrt(n) / (n > 12 ? 2 : 1)));
    if (l !== 'plain') {
      const bit = DESIGNS[l].trail;
      for (let k = 0; k < few; k++) { const at = 0.12 + (k / few) * 2.95 + rnd() * 0.08, q = pose(p, d, at); throwBit(bit, paint, { x: q.x, y: q.y * 0.6, z: q.z }, at, 0.5, 0.17); }
      const burst = Math.round(((7 + 11 * (d.die.value / d.die.sides)) * force * (big ? 2.3 : 1)) / Math.max(1, Math.sqrt(n) * 0.8));
      for (let k = 0; k < (bit === 'streak' || bit === 'flake' ? burst * 0.55 : burst); k++) throwBit(bit, paint, rests[i], down[i] + rnd() * 0.12, big ? 5 : 2.8, big ? 0.24 : 0.19, 0.9);
    } else if ((big || cast.lucky) && !d.die.out) for (let k = 0; k < (big ? 44 : 16); k++) throwBit('glint', gold, rests[i], down[i] + rnd() * 0.15, big ? 5.6 : 3.2, 0.22, 1);
    else if (d.die.sides === 20 && d.die.value === 1 && !d.die.out) for (let k = 0; k < 9; k++) throwBit('puff', { ...paint, shades: paint.shades.map(() => '#a8a0aa'), deep: '#8a828c' }, rests[i], down[i] + rnd() * 0.1, 1.8, 0.26, 0.9);
  });

  /** Moves the pen to a place on the table. Drawings on the table look flatter, because you see them from the front. */
  const onTable = (c: C, x: number, z: number, r: number, draw: () => void) => { c.save(); c.translate(x * R, z * CT * R); c.scale(r * R, r * R * CT); draw(); c.restore(); };
  let burnt: HTMLCanvasElement | undefined;
  function floor(c: C, t: number) {
    const left = cast.calm ? 1 : 1 - smooth((t - HOLD) / (GONE - HOLD));
    if (typed && left > 0) {
      c.globalAlpha = left;
      // With many dice, the complete marks are drawn once and then only fade.
      if (n > 6 && t > LAND + 0.75) {
        const { a: k } = c.getTransform();
        if (!burnt) { burnt = document.createElement('canvas'); burnt.width = c.canvas.width; burnt.height = c.canvas.height; const q = burnt.getContext('2d')!; q.scale(k, k); for (const m of marks) if (m.r) onTable(q, m.x, m.z, m.r, () => m.draw(q, 1, 0.75)); }
        c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(burnt, 0, 0); c.restore();
      } else for (const m of marks) if (m.r && t > m.at) onTable(c, m.x, m.z, m.r, () => m.draw(c, Math.min(1, (t - m.at) / 0.6), t - m.at));
      c.globalAlpha = 1;
    }
    if (!(big || cast.lucky) || cast.calm || t < LAND) return;
    const s = (t - LAND) / (big ? 1.7 : 1.1), use = cast.dice.length > 1 && !typed ? rests[Math.max(0, cast.dice.findIndex((d) => !d.out))] : middle, paint = typed ? paints.get(looks[0])! : gold;
    if (s >= 1) return;
    // The largest effect: rays and two waves that cross the whole tray.
    onTable(c, use.x, use.z, 1, () => {
      const reach = (big ? 0.75 : 0.32) * p.width, e = 1 - (1 - s) ** 3, a = (1 - s) ** 1.2;
      if (big) { const g = c.createRadialGradient(0, 0, 0, 0, 0, reach); g.addColorStop(0, fade(paint.glow, 0.95 * a)); g.addColorStop(0.5, fade(paint.shades[20], 0.4 * a)); g.addColorStop(1, fade(paint.shades[20], 0)); c.fillStyle = g; c.beginPath(); for (let i = 0; i < 18; i++) { const q = (i / 18) * TAU + s * 0.3, l = reach * (i % 2 ? 0.75 : 1) * (0.4 + 0.6 * e); c.moveTo(0, 0); c.lineTo(Math.cos(q - 0.075) * l, Math.sin(q - 0.075) * l); c.lineTo(Math.cos(q + 0.075) * l, Math.sin(q + 0.075) * l); } c.fill(); }
      for (const [k, wide] of big ? [[1, 0.42], [0.62, 0.24]] : [[1, 0.2]]) { c.beginPath(); c.arc(0, 0, reach * e * k, 0, TAU); c.lineWidth = wide * a * 1.6; c.strokeStyle = fade(paint.deep, 0.6 * a); c.stroke(); c.lineWidth = wide * a * 0.7; c.strokeStyle = fade(paint.glow, a); c.stroke(); }
    });
  }
  function die(c: C, i: number, t: number, o: Pose) {
    const d = p.paths[i], paint = paints.get(looks[i])!, count = d.die.out ? 0 : Math.min(1, Math.max(0, (t - pops[i]) / COUNT_TIME)), up = count > 0 && count < 1 ? Math.sin(count * Math.PI) * (1 - count * 0.35) : 0, grow = 1 + Math.min(2, o.hop) * 0.07 + up * (n > 12 ? 0.32 : 0.17), cx = o.x * R, cy = (o.z * CT - o.y * ST) * R - up * R * 0.12, k = R * grow;
    if (cx < -2 * R || cx > w + 2 * R) return;
    const turned = d.solid.points.map((v) => apply(o.q, v));
    const flat = (v: V): [number, number] => { const f = k / (1 - (v[1] * CT + v[2] * ST) / 7); return [cx + v[0] * f, cy + (v[2] * CT - v[1] * ST) * f]; };
    const points = turned.map(flat), edge = hull(points), detail = n <= 14;
    // When the die lies still, the face that counts gets brighter and the other numbers fade.
    const read = faceOf(d.solid, d.die.value), told = d.die.still ? 1 : smooth((t - down[i]) / 0.45);
    c.lineJoin = 'round';
    d.solid.faces.forEach((f, at) => {
      const face = f.v.map((q) => points[q]); let area = 0;
      face.forEach(([x, y], q) => { const [x2, y2] = face[(q + 1) % face.length]; area += x * y2 - x2 * y; });
      const nn = apply(o.q, f.n), mid = flat(apply(o.q, f.c)), facing = nn[1] * CT + nn[2] * ST;
      // The corners of a face that you can see run the other way round on the screen than in space.
      if (area >= 0 ? facing < 0.02 : facing < -0.2) return;
      if (facing < -0.05 || Math.abs(area) < 0.5) return;
      const l = Math.max(0, Math.min(1, (dot(nn, LIGHT) + 0.15) / 1.12));
      trace(c, face); c.fillStyle = paint.shades[Math.round(l * (paint.shades.length - 1))]; c.fill(); if (at === read && told) { c.fillStyle = fade(paint.shades[paint.shades.length - 1], 0.6 * told); c.fill(); }
      if (facing > 0.12 && R > 5) {
        const r = apply(o.q, f.right), u = apply(o.q, f.up), z = k * (1 + 0.12 * facing);
        c.save();
        const pattern = detail && patterns.get(looks[i]);
        if (pattern) { trace(c, face); c.clip(); }
        c.transform(r[0] * z, (r[2] * CT - r[1] * ST) * z, -u[0] * z, -(u[2] * CT - u[1] * ST) * z, mid[0], mid[1]);
        if (pattern) { const e = Math.max(...f.v.map((q) => Math.hypot(d.solid.points[q][0] - f.c[0], d.solid.points[q][1] - f.c[1], d.solid.points[q][2] - f.c[2]))) * 0.92; c.drawImage(pattern, -e, -e, e * 2, e * 2); }
        const value = at === read ? d.die.value : d.solid.sides === d.die.sides ? d.solid.label[at] : d.solid.label[at] % d.die.sides || d.die.sides;
        const text = String(value), size = f.inner * (text.length > 1 ? 1.42 : 1.62) * (at === read ? 1 + 0.16 * told : 1); c.scale(size / 100, size / 100);
        c.font = "700 100px 'Atkinson Hyperlegible', Verdana, sans-serif"; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = at === read ? paint.ink : fade(paint.ink, 1 - 0.74 * told); c.fillText(text, 0, 34);
        if (d.solid.sides > 8 && (value === 6 || value === 9)) c.fillRect(-24, 44, 48, 9);
        c.restore();
      }
    });
    d.solid.faces.forEach((f) => { const nn = apply(o.q, f.n); if (nn[1] * CT + nn[2] * ST < 0.02) return; trace(c, f.v.map((q) => points[q])); c.lineWidth = R * 0.045; c.strokeStyle = fade(paint.shades[paint.shades.length - 1], 0.75); c.stroke(); });
    if (told) { trace(c, d.solid.faces[read].v.map((q) => points[q])); c.lineWidth = R * 0.075; c.strokeStyle = fade(paint.line, 0.75 * told); c.stroke(); }
    trace(c, edge);
    if (detail) { const g = c.createLinearGradient(cx - k, cy - k, cx + k * 0.8, cy + k); g.addColorStop(0, 'rgba(255,255,255,.3)'); g.addColorStop(0.45, 'rgba(255,255,255,0)'); g.addColorStop(1, fade(paint.line, 0.16)); c.fillStyle = g; c.fill(); }
    c.lineWidth = Math.max(1.1, R * 0.06); c.strokeStyle = paint.line; c.stroke();
    if ((big || cast.lucky) && !typed && !d.die.out && t > LAND) { c.lineWidth = R * 0.1; c.strokeStyle = fade(gold.deep, Math.min(1, (t - LAND) * 3)); c.stroke(); }
    if (d.die.out && t > TOTAL - 0.2) { c.fillStyle = fade(pal.field, 0.68 * Math.min(1, (t - TOTAL + 0.2) / 0.4)); c.lineWidth = R * 0.12; c.strokeStyle = c.fillStyle; c.fill(); }
  }
  function solids(c: C, t: number) {
    const at = p.paths.map((d, i) => ({ i, o: pose(p, d, t) }));
    for (const { i, o } of at) {
      const pts = p.paths[i].solid.points.map((v): [number, number] => { const [x, y, z] = apply(o.q, v), up = y + o.y; return [(o.x + x + up * 0.34) * R, (o.z + z + up * 0.08) * CT * R]; }), s = hull(pts), a = (n > 14 ? 0.11 : 0.027) / (1 + o.hop * 0.8), mx = s.reduce((q, r) => q + r[0], 0) / s.length, my = s.reduce((q, r) => q + r[1], 0) / s.length;
      if (o.x < -2 || o.x > p.width + 2) continue;
      c.fillStyle = `rgba(58,46,66,${a.toFixed(3)})`; for (const k of n > 14 ? [0.95, 1.1] : [0.7, 0.76, 0.82, 0.88, 0.94, 1, 1.06, 1.12, 1.18, 1.24, 1.3]) { trace(c, s.map(([x, y]) => [mx + (x - mx) * k, my + (y - my) * k])); c.fill(); }
    }
    at.sort((a, b) => a.o.z - b.o.z || a.o.y - b.o.y).forEach(({ i, o }) => die(c, i, t, o));
  }
  function bits(c: C, t: number, under: boolean) {
    for (const s of specks) {
      const a = (t - s.born) / s.life; if (s.under !== under || a <= 0 || a >= 1) continue;
      const e = t - s.born, y = Math.max(0, s.y + s.vy * e - (s.pull * e * e) / 2), slow = (1 - Math.exp(-2.2 * e)) / 2.2, size = Math.max(R, 20);
      c.save(); c.translate((s.x + s.vx * slow) * R, ((s.z + s.vz * slow) * CT - y * ST) * R); c.scale(size, size); drawBit(c, s.bit, s.paint, a, s.s, s.seed); c.restore();
    }
  }
  let kept: HTMLCanvasElement | undefined;
  return {
    plan: p, end: cast.calm ? 0 : typed ? GONE : big || cast.lucky ? 5.2 : TOTAL + 0.4,
    draw(c, t) {
      const { a: k } = c.getTransform();
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c.canvas.width, c.canvas.height); c.restore();
      floor(c, t); bits(c, t, true);
      // The dice lie still after the roll, so they are drawn once and then reused.
      if (t > TOTAL + 0.35) {
        if (!kept) { kept = document.createElement('canvas'); kept.width = c.canvas.width; kept.height = c.canvas.height; const q = kept.getContext('2d')!; q.scale(k, k); solids(q, t + 1); }
        c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(kept, 0, 0); c.restore();
      } else solids(c, t);
      bits(c, t, false);
    },
  };
}
export const trayColour = (pal: Pick<Palette, 'field' | 'accent'>) => mix(pal.field, pal.accent, 0.12);
