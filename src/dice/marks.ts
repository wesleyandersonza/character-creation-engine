/** The marks on the table, the pattern on the faces and the small bits in the air. Every drawing uses the size of a die as 1. */
import { fade, mix, type Bit, type Look, type Paint } from './looks';
type C = CanvasRenderingContext2D;
type Rnd = () => number;
const TAU = Math.PI * 2;
const line = (c: C, p: number[][], close = false) => { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); if (close) c.closePath(); };
const disc = (c: C, x: number, y: number, r: number) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); };
const glowing = (c: C, r: number, stops: [number, string][]) => { const g = c.createRadialGradient(0, 0, 0, 0, 0, r); stops.forEach(([a, s]) => g.addColorStop(a, s)); c.fillStyle = g; disc(c, 0, 0, r); c.fill(); };
/** A closed shape with a soft, uneven edge. */
function blob(c: C, r: number, rough: number[]) {
  const p = rough.map((k, i) => { const a = (i / rough.length) * TAU; return [Math.cos(a) * r * k, Math.sin(a) * r * k]; }), mid = (a: number[], b: number[]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  c.beginPath(); c.moveTo(...(mid(p[p.length - 1], p[0]) as [number, number]));
  p.forEach((q, i) => { const m = mid(q, p[(i + 1) % p.length]); c.quadraticCurveTo(q[0], q[1], m[0], m[1]); }); c.closePath();
}
const list = (n: number, f: (i: number) => number) => Array.from({ length: n }, (_, i) => f(i));
/** A crooked line outwards, with branches. */
interface Branch { p: number[][]; from: number; w: number }
function branches(rnd: Rnd, arms: number, crooked: number, twigs: number): Branch[] {
  const out: Branch[] = [];
  const grow = (x: number, y: number, a: number, len: number, w: number, from: number, deep: number) => {
    const p = [[x, y]], n = 5; let b = a;
    for (let i = 1; i <= n; i++) {
      b = a + (rnd() - 0.5) * crooked; x += (Math.cos(b) * len) / n; y += (Math.sin(b) * len) / n; p.push([x, y]);
      if (deep > 0 && i < n && i > 1 && rnd() < 0.62) grow(x, y, b + (rnd() < 0.5 ? -1 : 1) * (0.5 + rnd() * 0.5), len * (0.32 + rnd() * 0.2), w * 0.6, from + (i / n) * 0.6, deep - 1);
    }
    out.push({ p, from, w });
  };
  for (let i = 0; i < arms; i++) grow(0, 0, (i / arms) * TAU + (rnd() - 0.5) * 0.6, 0.75 + rnd() * 0.35, 1, 0, twigs);
  return out;
}
function drawBranches(c: C, b: Branch[], grown: number, width: number, colour: string) {
  c.strokeStyle = colour; c.lineCap = 'round'; c.lineJoin = 'round';
  for (const { p, from, w } of b) {
    const g = Math.min(1, Math.max(0, (grown - from) / (1 - Math.min(0.9, from)))) * (p.length - 1);
    if (g <= 0) continue;
    const k = Math.floor(g), q = p.slice(0, k + 1), a = p[k], z = p[k + 1];
    if (z) q.push([a[0] + (z[0] - a[0]) * (g - k), a[1] + (z[1] - a[1]) * (g - k)]);
    for (let i = 1; i < q.length; i++) { c.lineWidth = width * w * (1 - (0.75 * i) / p.length); line(c, [q[i - 1], q[i]]); c.stroke(); }
  }
}

/** Draws one mark. "fine" adds small details, which are left out when many dice land together. "g" goes from 0 (just landed) to 1 (complete). "t" is the time since the landing, for parts that keep moving. */
export type Mark = (c: C, g: number, t: number) => void;
export function markOf(look: Look, p: Paint, rnd: Rnd, big: boolean, fine = true): Mark {
  const ease = (g: number) => 1 - (1 - g) ** 3;
  switch (look) {
    case 'fire': {
      // A burnt patch: soot in the middle, burnt spikes outwards, and an edge that glows and slowly cools.
      const n = big ? 40 : fine ? 28 : 16, spikes = list(n, () => 0.62 + rnd() * rnd() * 0.55 + (rnd() < 0.2 ? 0.12 : 0)), core = list(18, () => 0.66 + rnd() * 0.5), sparks = list(big ? 34 : fine ? 20 : 6, () => 0).map(() => [rnd() * TAU, 0.35 + rnd() * 0.5, 0.012 + rnd() * 0.028, rnd()]), soot = '#33282d';
      const star = (c: C, k: number) => line(c, spikes.flatMap((r, i) => { const a = (i / n) * TAU, b = ((i + 0.5) / n) * TAU; return [[Math.cos(a) * r * k, Math.sin(a) * r * k], [Math.cos(b) * 0.55 * k, Math.sin(b) * 0.55 * k]]; }), true);
      return (c, g, t) => {
        const r = ease(g), hot = Math.max(0, 1 - t / 2.6), ember = mix('#ffb54d', '#c8452b', Math.min(1, t / 2));
        c.save(); c.scale(r, r); c.lineJoin = 'round';
        glowing(c, 1.4, [[0, fade('#ff9a3d', 0.55 * hot)], [0.55, fade('#ff8a3d', 0.34 * hot)], [1, fade('#ff8a3d', 0)]]);
        star(c, 1.06); c.lineWidth = 0.07; c.strokeStyle = fade(ember, 0.6 * hot); c.stroke(); c.fillStyle = fade(soot, 0.38); c.fill();
        star(c, 0.86); c.fillStyle = fade(soot, 0.32); c.fill();
        glowing(c, 0.8, [[0, fade('#1f181c', 0.72)], [0.62, fade(soot, 0.5)], [1, fade(soot, 0)]]);
        blob(c, 0.6, core); c.lineWidth = 0.035; c.strokeStyle = fade(ember, 0.9 * hot); c.stroke();
        for (const [q, d, s, o] of sparks) { disc(c, Math.cos(q) * d, Math.sin(q) * d, s * 1.6); c.fillStyle = fade(ember, hot * 0.5); c.fill(); disc(c, Math.cos(q) * d, Math.sin(q) * d, s); c.fillStyle = fade('#ffe08a', hot * (0.6 + 0.4 * Math.sin(t * 5 + o * 9))); c.fill(); }
        c.restore();
      };
    }
    case 'cold': {
      const arms = list(6, () => 0.8 + rnd() * 0.28), off = rnd() * TAU;
      return (c, g) => {
        const r = ease(g);
        glowing(c, 1.15 * r + 0.01, [[0, fade(p.glow, 0.85)], [0.7, fade(p.shades[16], 0.45)], [1, fade(p.shades[16], 0)]]);
        c.lineCap = 'round';
        for (const [w, col] of [[0.085, fade(p.deep, 0.75)], [0.035, fade(p.glow, 0.95)]] as const) arms.forEach((len, i) => {
          const a = off + (i / 6) * TAU, l = len * r, at = (d: number) => [Math.cos(a) * d, Math.sin(a) * d]; c.strokeStyle = col; c.lineWidth = w; line(c, [[0, 0], at(l)]); c.stroke();
          for (const d of [0.42, 0.64, 0.84]) if (l > d * len) for (const s of [-1, 1]) { const [x, y] = at(d * len), k = (1 - d) * 0.55 + 0.1; c.lineWidth = w * 0.75; line(c, [[x, y], [x + Math.cos(a + s * 0.95) * k, y + Math.sin(a + s * 0.95) * k]]); c.stroke(); }
        });
      };
    }
    case 'lightning': {
      const b = branches(rnd, big ? 8 : 6, 1.5, fine ? 2 : 0);
      return (c, g, t) => {
        glowing(c, 0.95 * ease(g) + 0.01, [[0, fade(p.deep, 0.42)], [1, fade(p.deep, 0)]]);
        drawBranches(c, b, ease(Math.min(1, g * 1.6)), 0.13, mix(p.deep, '#ffffff', 0.25)); drawBranches(c, b, ease(Math.min(1, g * 1.6)), 0.05, fade(p.glow, Math.max(0.25, 1 - t / 2)));
      };
    }
    case 'thunder': {
      const b = branches(rnd, 7, 0.9, 0);
      return (c, g, t) => {
        drawBranches(c, b, ease(g) * 0.7, 0.07, mix(p.deep, '#ffffff', 0.45));
        for (let i = 0; i < 4; i++) { const at = Math.min(1, Math.max(0, g * 1.5 - i * 0.16)); if (at <= 0) continue; disc(c, 0, 0, (0.3 + i * 0.27) * ease(at) + 0.02 * Math.sin(t * 9 + i)); c.lineWidth = 0.1 - i * 0.017; c.strokeStyle = fade(p.deep, 0.75 - i * 0.13); c.stroke(); c.lineWidth *= 0.35; c.strokeStyle = fade(p.glow, 0.9); c.stroke(); }
      };
    }
    case 'acid': {
      const a = list(9, () => 0.7 + rnd() * 0.45), holes = list(big ? 16 : 10, () => 0).map(() => [rnd() * TAU, 0.2 + rnd() * 0.62, 0.05 + rnd() * 0.09, rnd()]);
      return (c, g, t) => {
        c.save(); const r = ease(g); c.scale(r, r);
        blob(c, 1.04, a); c.fillStyle = fade(p.deep, 0.6); c.fill(); blob(c, 0.92, a); c.fillStyle = fade(p.shades[17], 0.92); c.fill(); c.save(); c.translate(-0.1, -0.12); blob(c, 0.55, a); c.fillStyle = fade(p.glow, 0.5); c.fill(); c.restore();
        for (const [q, d, s, o] of holes) { const k = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.6 + o * 6)); disc(c, Math.cos(q) * d, Math.sin(q) * d, s * k); c.fillStyle = fade(p.deep, 0.35); c.fill(); c.lineWidth = 0.022; c.strokeStyle = fade(p.glow, 0.95); c.stroke(); }
        c.restore();
      };
    }
    case 'poison': {
      const puffs = list(big ? 15 : fine ? 11 : 6, () => 0).map(() => [rnd() * TAU, 0.15 + rnd() * 0.72, 0.36 + rnd() * 0.3, rnd()]);
      return (c, g, t) => {
        const r = ease(g);
        puffs.forEach(([q, d, s, o], i) => { const a = q + t * 0.14, k = s * (0.4 + 0.6 * r) * (1 + 0.06 * Math.sin(t * 2 + o * 7)), tone = i % 3 ? p.shades[11] : p.deep; c.save(); c.translate(Math.cos(a) * d * r, Math.sin(a) * d * r); glowing(c, k * 1.25, [[0, fade(tone, 0.62)], [0.55, fade(tone, 0.4)], [1, fade(tone, 0)]]); c.restore(); });
        puffs.forEach(([q, d, s, o]) => { const x = Math.cos(q + 1) * d * r * 1.15, y = Math.sin(q + 1) * d * r * 1.15, k = s * 0.17 * (0.65 + 0.35 * Math.sin(t * 3 + o * 8)); disc(c, x, y, k); c.fillStyle = fade(p.glow, 0.9); c.fill(); c.lineWidth = 0.022; c.strokeStyle = fade(p.deep, 0.75); c.stroke(); });
      };
    }
    case 'necrotic': {
      const b = branches(rnd, big ? 10 : fine ? 8 : 6, 1.15, fine ? 2 : 1);
      return (c, g) => { glowing(c, 1.05 * ease(g) + 0.01, [[0, fade(p.deep, 0.6)], [0.55, fade(p.deep, 0.3)], [1, fade(p.deep, 0)]]); drawBranches(c, b, g, big ? 0.11 : 0.14, mix(p.deep, '#ffffff', 0.08)); drawBranches(c, b, g * 0.8, 0.03, mix(p.deep, p.glow, 0.6)); };
    }
    case 'radiant': {
      const n = big ? 20 : 14, rays = list(n, (i) => (i % 2 ? 0.72 : 1.05) + rnd() * 0.12), off = rnd();
      return (c, g, t) => {
        const r = ease(g); c.save(); c.rotate(off + t * 0.1);
        glowing(c, 1.2 * r + 0.01, [[0, fade(p.glow, 0.95)], [0.45, fade(p.shades[18], 0.55)], [1, fade(p.shades[18], 0)]]);
        rays.forEach((len, i) => { const a = (i / n) * TAU, w = TAU / n / 3.1; line(c, [[Math.cos(a - w) * 0.46 * r, Math.sin(a - w) * 0.46 * r], [Math.cos(a) * len * r, Math.sin(a) * len * r], [Math.cos(a + w) * 0.46 * r, Math.sin(a + w) * 0.46 * r]], true); c.fillStyle = fade(p.deep, 0.72); c.fill(); });
        c.restore();
      };
    }
    case 'psychic': {
      const off = rnd() * TAU;
      return (c, g, t) => {
        const r = ease(g); glowing(c, 1.1 * r + 0.01, [[0, fade(p.shades[18], 0.7)], [1, fade(p.shades[18], 0)]]);
        c.save(); c.rotate(off - t * 0.35); c.lineCap = 'round';
        for (const s of [0, TAU / 3, (TAU * 2) / 3]) { const pts = list(34, (i) => i / 33).filter((k) => k <= r).map((k) => [Math.cos(s + k * 5.2) * k, Math.sin(s + k * 5.2) * k]); if (pts.length < 2) continue; line(c, pts); c.lineWidth = 0.1; c.strokeStyle = fade(p.deep, 0.65); c.stroke(); c.lineWidth = 0.035; c.strokeStyle = fade(p.glow, 0.95); c.stroke(); }
        c.restore();
      };
    }
    case 'force': {
      const off = rnd();
      return (c, g, t) => {
        const r = ease(g), hexa = (s: number, turn: number) => line(c, list(6, (i) => i).map((i) => [Math.cos((i / 6) * TAU + turn) * s, Math.sin((i / 6) * TAU + turn) * s]), true);
        glowing(c, 1.15 * r + 0.01, [[0, fade(p.shades[18], 0.7)], [1, fade(p.shades[18], 0)]]);
        const turn = off + t * 0.25; c.lineJoin = 'round';
        for (const [s, k, w] of [[1, 1, 0.09], [0.72, -1.4, 0.06], [0.44, 1.8, 0.05]]) { hexa(s * r, turn * k); c.lineWidth = w; c.strokeStyle = fade(p.deep, 0.8); c.stroke(); c.lineWidth = w * 0.4; c.strokeStyle = fade(p.glow, 1); c.stroke(); }
        for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + turn; disc(c, Math.cos(a) * r, Math.sin(a) * r, 0.075 * r); c.fillStyle = p.glow; c.fill(); c.lineWidth = 0.03; c.strokeStyle = fade(p.deep, 0.9); c.stroke(); }
      };
    }
    case 'bludgeoning': {
      const b = branches(rnd, big ? 9 : 7, 1.1, fine ? 1 : 0), rough = list(9, () => 0.85 + rnd() * 0.25);
      return (c, g) => {
        const r = ease(Math.min(1, g * 2)); drawBranches(c, b, ease(g), 0.12, mix(p.deep, '#ffffff', 0.18));
        c.save(); c.scale(r, r); blob(c, 0.68, rough); c.fillStyle = fade(p.deep, 0.42); c.fill(); c.translate(0.03, 0.07); blob(c, 0.55, rough); c.fillStyle = fade(p.deep, 0.3); c.fill(); blob(c, 0.68, rough); c.lineWidth = 0.05; c.strokeStyle = fade(p.glow, 0.65); c.stroke(); c.restore();
      };
    }
    case 'piercing': {
      // Narrow holes, as from the point of a spear, with the wood split at both ends.
      const holes = list(big ? 9 : 6, (i) => i).map((i) => { const m = big ? 9 : 6, a = (i / m) * TAU + rnd() * 0.5; return { x: Math.cos(a) * (0.62 + rnd() * 0.26), y: Math.sin(a) * (0.62 + rnd() * 0.26), s: 0.17 + rnd() * 0.07, a, w: 0.3 + rnd() * 0.12 }; });
      return (c, g) => holes.forEach((h, i) => {
        const k = ease(Math.min(1, Math.max(0, g * 2.6 - i * 0.2))); if (!k) return;
        const slit = (l: number, w: number) => { c.beginPath(); c.moveTo(-l, 0); c.quadraticCurveTo(0, -w * 2, l, 0); c.quadraticCurveTo(0, w * 2, -l, 0); };
        c.save(); c.translate(h.x, h.y); c.rotate(h.a); c.scale(h.s * k, h.s * k); c.lineCap = 'round';
        slit(2.5, h.w * 0.32); c.fillStyle = fade(p.deep, 0.42); c.fill(); slit(1.25, h.w + 0.16); c.fillStyle = fade(p.glow, 0.95); c.fill(); slit(1.1, h.w); c.fillStyle = fade(p.deep, 0.95); c.fill(); c.restore();
      });
    }
    case 'slashing': {
      const a = -0.55 + (rnd() - 0.5) * 0.5, cuts = (big ? [-0.75, -0.38, 0, 0.38, 0.75] : [-0.5, 0, 0.5]).map((y) => ({ y: y + (rnd() - 0.5) * 0.08, l: 1.32 - Math.abs(y) * 0.5, b: (rnd() - 0.5) * 0.16 }));
      return (c, g) => { c.save(); c.rotate(a); cuts.forEach((q, i) => {
        const k = ease(Math.min(1, Math.max(0, g * 2.2 - i * 0.28))); if (!k) return; const e = -q.l + 2 * q.l * k, m = (-q.l + e) / 2;
        for (const [w, col] of [[0.15, fade(p.glow, 0.9)], [0.095, fade(p.deep, 0.92)]] as const) { c.beginPath(); c.moveTo(-q.l, q.y); c.quadraticCurveTo(m, q.y + q.b - w, e, q.y); c.quadraticCurveTo(m, q.y + q.b + w, -q.l, q.y); c.fillStyle = col; c.fill(); }
      }); c.restore(); };
    }
    case 'healing': {
      const n = big ? 14 : 9, leaves = list(n, (i) => i).map((i) => ({ a: (i / n) * TAU + rnd() * 0.3, d: 0.72 + rnd() * 0.24, s: 0.24 + rnd() * 0.12, o: rnd() * 0.45, f: i % 3 === 0 }));
      return (c, g, t) => {
        glowing(c, 1.1 * ease(g) + 0.01, [[0, fade(p.shades[20], 0.8)], [1, fade(p.shades[20], 0)]]);
        for (const l of leaves) {
          const k = ease(Math.min(1, Math.max(0, (g - l.o) / 0.5))); if (!k) continue;
          c.save(); c.translate(Math.cos(l.a) * l.d, Math.sin(l.a) * l.d); c.rotate(l.a + Math.sin(t * 2 + l.a) * 0.08); c.scale(l.s * k, l.s * k);
          if (l.f) { for (let i = 0; i < 5; i++) { disc(c, Math.cos((i / 5) * TAU) * 0.55, Math.sin((i / 5) * TAU) * 0.55, 0.45); c.fillStyle = p.glow; c.fill(); c.lineWidth = 0.09; c.strokeStyle = fade(p.deep, 0.55); c.stroke(); } disc(c, 0, 0, 0.34); c.fillStyle = p.gold; c.fill(); }
          else { c.beginPath(); c.moveTo(-0.9, 0); c.quadraticCurveTo(0, -0.85, 1.05, 0); c.quadraticCurveTo(0, 0.85, -0.9, 0); c.fillStyle = p.deep; c.fill(); c.lineWidth = 0.1; c.strokeStyle = p.shades[21]; line(c, [[-0.9, 0], [0.6, 0]]); c.stroke(); }
          c.restore();
        }
      };
    }
    case 'ward': return (c, g, t) => {
      const r = ease(g); glowing(c, 1.08 * r + 0.01, [[0, fade(p.glow, 0.25)], [0.75, fade(p.shades[18], 0.55)], [1, fade(p.shades[18], 0.1)]]);
      disc(c, 0, 0, r); c.lineWidth = 0.09; c.strokeStyle = fade(p.deep, 0.75); c.stroke(); c.lineWidth = 0.035; c.strokeStyle = p.glow; c.stroke(); c.lineCap = 'round';
      for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(0, 0, 0.8 * r, t * 0.6 + (i / 3) * TAU, t * 0.6 + (i / 3) * TAU + 1.2); c.lineWidth = 0.06; c.strokeStyle = fade(p.deep, 0.55); c.stroke(); }
    };
    default: return () => undefined;
  }
}

/** The pattern near the edges of each face. The middle stays empty for the number. */
export function patternOf(look: Look, p: Paint, rnd: Rnd): HTMLCanvasElement {
  const S = 160, el = document.createElement('canvas'); el.width = el.height = S;
  const c = el.getContext('2d')!; c.translate(S / 2, S / 2); c.scale(S / 2, S / 2); c.lineCap = 'round'; c.lineJoin = 'round';
  const dark = fade(p.deep, 0.5), pale = fade(p.glow, 0.9), n = (k: number) => list(k, (i) => i);
  const rim = (k: number, f: (a: number, i: number) => void) => n(k).forEach((i) => { c.save(); c.rotate((i / k) * TAU + rnd() * 0.2); f((i / k) * TAU, i); c.restore(); });
  switch (look) {
    case 'fire': rim(11, () => { const h = 0.3 + rnd() * 0.28; c.beginPath(); c.moveTo(1.05, -0.2); c.quadraticCurveTo(0.95 - h * 0.4, -0.12, 0.98 - h, 0.02); c.quadraticCurveTo(0.95 - h * 0.3, 0.14, 1.05, 0.2); c.fillStyle = fade(p.glow, 0.75); c.fill(); }); break;
    case 'cold': rim(9, () => { for (const [w, s] of [[0.045, dark], [0.022, pale]] as const) { c.lineWidth = w; c.strokeStyle = s; line(c, [[1.05, 0], [0.55, 0]]); c.stroke(); for (const d of [0.7, 0.84]) for (const k of [-1, 1]) { line(c, [[d, 0], [d + 0.1, 0.1 * k]]); c.stroke(); } } }); break;
    case 'lightning': rim(6, () => { for (const [w, s] of [[0.09, dark], [0.04, pale]] as const) { c.lineWidth = w; c.strokeStyle = s; line(c, [[1.1, 0.12], [0.86, -0.1], [0.82, 0.08], [0.56, -0.04]]); c.stroke(); } }); break;
    case 'thunder': for (const r of [0.66, 0.8, 0.94]) { disc(c, 0, 0, r); c.lineWidth = 0.05; c.strokeStyle = r === 0.8 ? pale : dark; c.stroke(); } break;
    case 'acid': rim(13, () => { disc(c, 0.62 + rnd() * 0.36, 0, 0.05 + rnd() * 0.09); c.fillStyle = fade(p.glow, 0.7); c.fill(); c.lineWidth = 0.025; c.strokeStyle = dark; c.stroke(); }); break;
    case 'poison': rim(8, () => { c.beginPath(); c.moveTo(1.05, -0.16); c.bezierCurveTo(0.8, -0.2, 0.86, 0.12, 0.62, 0.02); c.lineWidth = 0.075; c.strokeStyle = fade(p.deep, 0.42); c.stroke(); disc(c, 0.6, 0.02, 0.05); c.fillStyle = pale; c.fill(); }); break;
    case 'necrotic': { c.save(); c.scale(1.1, 1.1); rim(9, () => { c.beginPath(); c.moveTo(1, 0); c.bezierCurveTo(0.85, 0.12, 0.75, -0.14, 0.52, 0.02); c.lineWidth = 0.055; c.strokeStyle = fade(p.deep, 0.65); c.stroke(); line(c, [[0.78, 0], [0.66, 0.15]]); c.lineWidth = 0.03; c.stroke(); }); c.restore(); break; }
    case 'radiant': rim(18, (_, i) => { line(c, [[1.1, -0.07], [i % 2 ? 0.6 : 0.74, 0], [1.1, 0.07]], true); c.fillStyle = fade(p.deep, 0.42); c.fill(); }); break;
    case 'psychic': for (const s of [0, TAU / 2]) { line(c, n(40).map((i) => { const k = i / 39, r = 0.55 + k * 0.5; return [Math.cos(s + k * 6) * r, Math.sin(s + k * 6) * r]; })); c.lineWidth = 0.07; c.strokeStyle = s ? pale : dark; c.stroke(); } break;
    case 'force': for (let x = -4; x <= 4; x++) for (let y = -4; y <= 4; y++) { const cx = x * 0.35 + (y % 2 ? 0.175 : 0), cy = y * 0.3; line(c, n(6).map((i) => [cx + Math.cos((i / 6) * TAU + TAU / 12) * 0.2, cy + Math.sin((i / 6) * TAU + TAU / 12) * 0.2]), true); c.lineWidth = 0.03; c.strokeStyle = (x + y) % 3 ? dark : pale; c.stroke(); } break;
    case 'bludgeoning': rim(9, () => { const d = 0.68 + rnd() * 0.24, s = 0.07 + rnd() * 0.08; line(c, n(5).map((i) => [d + Math.cos((i / 5) * TAU) * s * (0.7 + rnd() * 0.5), Math.sin((i / 5) * TAU) * s * (0.7 + rnd() * 0.5)]), true); c.fillStyle = fade(p.deep, 0.32); c.fill(); c.lineWidth = 0.03; c.strokeStyle = pale; c.stroke(); }); break;
    case 'piercing': rim(12, (_, i) => { line(c, [[1.1, -0.1], [i % 2 ? 0.58 : 0.72, 0], [1.1, 0.1]], true); c.fillStyle = i % 2 ? fade(p.deep, 0.35) : pale; c.fill(); }); break;
    case 'slashing': for (const x of [-0.95, -0.72, 0.72, 0.95]) for (const [w, s] of [[0.09, dark], [0.03, pale]] as const) { line(c, [[x - 0.35, 1], [x + 0.35, -1]]); c.lineWidth = w; c.strokeStyle = s; c.stroke(); } break;
    case 'healing': rim(9, (_, i) => { c.beginPath(); c.moveTo(1.02, 0); c.quadraticCurveTo(0.8, -0.18, 0.56, 0); c.quadraticCurveTo(0.8, 0.18, 1.02, 0); c.fillStyle = i % 3 ? fade(p.deep, 0.4) : fade(p.glow, 0.95); c.fill(); }); break;
    case 'ward': rim(10, () => { c.beginPath(); c.arc(1, 0, 0.34, TAU / 4, (TAU * 3) / 4); c.lineWidth = 0.05; c.strokeStyle = dark; c.stroke(); c.lineWidth = 0.02; c.strokeStyle = pale; c.stroke(); }); break;
    default: disc(c, 0, 0, 0.98); c.lineWidth = 0.05; c.strokeStyle = fade(p.glow, 0.7); c.stroke();
  }
  // Clears the middle softly, so that the number stands on a calm surface.
  const g = c.createRadialGradient(0, 0, 0.3, 0, 0, 0.72); g.addColorStop(0, '#000'); g.addColorStop(1, 'transparent');
  c.globalCompositeOperation = 'destination-out'; c.fillStyle = g; c.fillRect(-1, -1, 2, 2);
  return el;
}

/** One small bit in the air. "a" goes from 0 (new) to 1 (gone). "s" is its size. */
export function drawBit(c: C, bit: Bit, p: Paint, a: number, s: number, seed: number) {
  const show = a < 0.15 ? a / 0.15 : 1 - ((a - 0.15) / 0.85) ** 1.6;
  c.save(); c.rotate(bit === 'streak' ? -0.55 + (seed - 0.5) * 0.3 : seed * TAU + a * (seed - 0.5) * 4); c.lineCap = 'round'; c.lineJoin = 'round';
  const both = (w: number, draw: () => void) => { draw(); c.lineWidth = w * 2.3; c.strokeStyle = fade(p.deep, 0.75 * show); c.stroke(); draw(); c.lineWidth = w; c.strokeStyle = fade(p.glow, show); c.stroke(); };
  switch (bit) {
    case 'ember': disc(c, 0, 0, s * 1.7 * (1 - a * 0.5)); c.fillStyle = fade(p.shades[14], 0.35 * show); c.fill(); disc(c, 0, 0, s * (1 - a * 0.6)); c.fillStyle = fade(mix(p.glow, '#c7502c', a), show); c.fill(); break;
    case 'flake': both(s * 0.22, () => { c.beginPath(); for (let i = 0; i < 3; i++) { const q = (i / 3) * Math.PI; c.moveTo(Math.cos(q) * s, Math.sin(q) * s); c.lineTo(-Math.cos(q) * s, -Math.sin(q) * s); } }); break;
    case 'spark': both(s * 0.26, () => line(c, [[-s * 1.3, 0], [-s * 0.3, -s * 0.5], [s * 0.2, s * 0.4], [s * 1.3, 0]])); break;
    case 'ring': disc(c, 0, 0, s * (0.5 + a * 1.8)); c.lineWidth = s * 0.3 * (1 - a) + 0.005; c.strokeStyle = fade(p.deep, 0.6 * show); c.stroke(); break;
    case 'drop': disc(c, 0, 0, s * 0.95); c.fillStyle = fade(p.shades[16], show); c.fill(); c.lineWidth = s * 0.25; c.strokeStyle = fade(p.deep, 0.7 * show); c.stroke(); disc(c, -s * 0.3, -s * 0.3, s * 0.25); c.fillStyle = fade('#ffffff', 0.8 * show); c.fill(); break;
    case 'puff': disc(c, 0, 0, s * (1 + a * 1.7)); c.fillStyle = fade(seed > 0.35 ? p.shades[13] : p.deep, 0.34 * show); c.fill(); break;
    case 'wisp': c.beginPath(); c.moveTo(-s * 1.4, 0); c.bezierCurveTo(-s * 0.5, -s, s * 0.4, s, s * 1.4, 0); c.lineWidth = s * 0.55 * (1 - a * 0.6); c.strokeStyle = fade(p.deep, 0.5 * show); c.stroke(); break;
    case 'glint': { const k = s * 1.5 * (0.5 + 0.5 * Math.sin(a * Math.PI)); c.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? k * 0.28 : k, q = (i / 8) * TAU; if (i) c.lineTo(Math.cos(q) * r, Math.sin(q) * r); else c.moveTo(r, 0); } c.closePath(); c.fillStyle = fade(p.glow, show); c.fill(); c.lineWidth = s * 0.16; c.strokeStyle = fade(p.deep, 0.8 * show); c.stroke(); break; }
    case 'hexagon': both(s * 0.24, () => line(c, list(6, (i) => i).map((i) => [Math.cos((i / 6) * TAU) * s, Math.sin((i / 6) * TAU) * s]), true)); break;
    case 'chip': line(c, [[-s, -s * 0.4], [s * 0.2, -s * 0.8], [s, s * 0.2], [-s * 0.3, s * 0.8]], true); c.fillStyle = fade(p.shades[15], show); c.fill(); c.lineWidth = s * 0.25; c.strokeStyle = fade(p.deep, 0.75 * show); c.stroke(); break;
    case 'sliver': line(c, [[-s * 1.8, 0], [0, -s * 0.34], [s * 1.8, 0], [0, s * 0.34]], true); c.fillStyle = fade(p.glow, show); c.fill(); c.lineWidth = s * 0.2; c.strokeStyle = fade(p.deep, 0.85 * show); c.stroke(); break;
    case 'streak': line(c, [[-s * 3 * (0.4 + a), 0], [0, -s * 0.2], [s * 3 * (0.4 + a), 0], [0, s * 0.2]], true); c.lineWidth = s * 0.34; c.strokeStyle = fade(p.glow, 0.9 * show); c.stroke(); c.fillStyle = fade(p.deep, 0.9 * show); c.fill(); break;
    case 'leaf': c.beginPath(); c.moveTo(-s * 1.2, 0); c.quadraticCurveTo(0, -s, s * 1.2, 0); c.quadraticCurveTo(0, s, -s * 1.2, 0); c.fillStyle = fade(seed > 0.45 ? p.shades[14] : p.glow, show); c.fill(); c.lineWidth = s * 0.2; c.strokeStyle = fade(p.deep, 0.8 * show); c.stroke(); break;
    case 'curl': both(s * 0.24, () => { c.beginPath(); for (let i = 0; i < 16; i++) { const q = i * 0.55, r = (i / 15) * s * 1.2; if (i) c.lineTo(Math.cos(q) * r, Math.sin(q) * r); else c.moveTo(0, 0); } }); break;
  }
  c.restore();
}
