/**
 * A small synthesiser. It calculates every sound of the app as a list of numbers, so the app needs no sound files and works offline.
 * The same name always gives the same sound.
 */
import { chance } from '../dice/plan';

export interface Sound { rate: number; left: Float32Array; right: Float32Array }
/** A value that can change: one number, or points in time (0 is the start, 1 is the end) with the value at each point. */
type Path = number | [at: number, value: number][];
interface Voice { /** Seconds from the start. */ at?: number; /** How long it sounds, in seconds. */ for: number; /** How long it takes to reach the full volume. */ rise?: number; /** How long it stays at the full volume. */ hold?: number; gain?: number; /** -1 is left, 1 is right. */ pan?: number | [from: number, to: number]; /** How often and how strongly the volume goes up and down. */ pulse?: [rate: number, depth: number] }
/** A part of a tone: how high it is compared with the first part, how loud, and how much earlier it fades. */
type Part = [ratio: number, gain: number, short?: number];
/** A part of something that is hit: how high, how loud, and the seconds until it is silent. */
export type Mode = [ratio: number, gain: number, seconds: number];
const TAU = Math.PI * 2, BLOCK = 16;

function along(p: Path, u: number): number {
  if (typeof p === 'number') return p;
  for (let i = 1; i < p.length; i++) if (u <= p[i][0]) { const [a, x] = p[i - 1], [b, y] = p[i]; return u <= a ? x : x * (y / x) ** ((u - a) / (b - a)); }
  return p[p.length - 1][1];
}

export class Score {
  readonly left: Float32Array; readonly right: Float32Array; readonly rnd: () => number;
  private seed: number;
  constructor(readonly rate: number, readonly seconds: number, name: string) {
    this.left = new Float32Array(Math.ceil(rate * seconds)); this.right = new Float32Array(this.left.length);
    this.rnd = chance(name); this.seed = Math.floor(this.rnd() * 4294967296) | 0;
  }
  /** A random number between a and b. */
  between(a: number, b: number) { return a + this.rnd() * (b - a); }

  /** Goes through the samples of one voice in small steps, and gives the volume and the place at both ends of each step. */
  private each(v: Voice, step: (from: number, n: number, u: number, a: number, b: number, l: number, r: number) => void) {
    const { rate } = this, start = Math.round((v.at ?? 0) * rate), all = Math.min(Math.round(v.for * rate), this.left.length - start), rise = Math.max(0.0004, v.rise ?? 0.002), hold = v.hold ?? 0, gain = v.gain ?? 1, turn = this.rnd() * TAU;
    const loud = (i: number) => {
      const t = i / rate; let e = 1;
      if (t < rise) e = 0.5 - 0.5 * Math.cos((Math.PI * t) / rise);
      else if (t > rise + hold) { const x = Math.min(1, (t - rise - hold) / Math.max(0.001, v.for - rise - hold)); e = Math.exp(-5.2 * x) * (1 - x ** 6); }
      return e * gain * (v.pulse ? 1 - v.pulse[1] * (0.5 + 0.5 * Math.sin(TAU * v.pulse[0] * t + turn)) : 1);
    };
    for (let i = 0, a = 0; i < all; i += BLOCK) {
      const n = Math.min(BLOCK, all - i), b = i + n >= all ? 0 : loud(i + n), u = i / all, p = Array.isArray(v.pan) ? v.pan[0] + (v.pan[1] - v.pan[0]) * u : v.pan ?? 0, q = ((p + 1) * Math.PI) / 4;
      step(start + i, n, u, a, b, Math.cos(q) * Math.SQRT2, Math.sin(q) * Math.SQRT2); a = b;
    }
  }
  /** A clear tone. "f" is its height in hertz. "wobble" moves the height up and down. "drive" makes it rougher, so that small speakers can play deep tones. */
  tone(v: Voice & { f: Path; parts?: Part[]; wobble?: [rate: number, depth: number]; drive?: number }) {
    const { rate, left, right } = this, d = v.drive ?? 0, many = (v.parts?.length ?? 1) > 1, x = new Float64Array(BLOCK);
    // Each part is a point that turns in a circle. This is much faster than a new sine for every sample.
    const parts = (v.parts ?? [[1, 1]]).map(([ratio, gain, short = 0]) => { const a = many ? this.rnd() * 1.2 : 0; return { ratio, gain, short, c: Math.cos(a), s: Math.sin(a) }; });
    this.each(v, (from, n, u, a, b, l, r) => {
      const f = along(v.f, u) * (v.wobble ? 1 + v.wobble[1] * Math.sin(TAU * v.wobble[0] * u * v.for) : 1);
      x.fill(0);
      for (const p of parts) {
        if (f * p.ratio > rate * 0.45) continue;
        const w = (TAU * f * p.ratio) / rate, cw = Math.cos(w), sw = Math.sin(w), g = p.gain * (p.short ? Math.exp(-5 * p.short * u) : 1); let { c, s } = p;
        for (let i = 0; i < n; i++) { const q = s * cw + c * sw; c = c * cw - s * sw; s = q; x[i] += s * g; }
        const even = (3 - c * c - s * s) / 2; p.c = c * even; p.s = s * even;
      }
      for (let i = 0; i < n; i++) { const e = (a + ((b - a) * i) / n) * (d ? Math.tanh(x[i] * (1 + d)) / Math.tanh(1 + d) : x[i]); left[from + i] += e * l; right[from + i] += e * r; }
    });
  }
  /** Moving air, such as wind, a hiss or a roar. "f" is where the sound is strongest. "rough" makes the volume uneven. "wide" fills both sides. */
  noise(v: Voice & { f: Path; kind?: 'low' | 'band' | 'high'; q?: number; wide?: boolean; rough?: [rate: number, depth: number] }) {
    const { rate, left, right } = this, kind = v.kind ?? 'band', q = v.q ?? 0.7, damp = 1 / q, s = [0, 0, 0, 0]; let seed = this.seed, now = 1, next = 1, when = 0, was = 1;
    this.each(v, (from, n, u, a, b, l, r) => {
      const f = Math.min(rate * 0.44, along(v.f, u)), g = Math.tan((Math.PI * f) / rate), a1 = 1 / (1 + g * (g + damp)), a2 = g * a1, a3 = g * a2;
      // A narrow band has less energy. This keeps the volume the same for every height.
      const wide = kind === 'high' ? 1 - (2 * f) / rate : ((kind === 'band' ? Math.PI / 2 / q : 1.1) * 2 * f) / rate, even = Math.min(9, 1 / Math.sqrt(Math.max(0.01, wide)));
      if (v.rough) { when -= (n / rate) * v.rough[0]; if (when <= 0) { was = next; next = 1 - v.rough[1] * this.rnd(); when = 1; } }
      const then = v.rough ? next + (was - next) * when : 1, from1 = now; now = then;
      for (let i = 0; i < n; i++) {
        const e = (a + ((b - a) * i) / n) * even * (from1 + ((then - from1) * i) / n); let one = 0;
        for (let c = 0; c < (v.wide ? 2 : 1); c++) {
          seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
          const x = seed / 2147483648, k = c * 2, v3 = x - s[k + 1], v1 = a1 * s[k] + a2 * v3, v2 = s[k + 1] + a2 * s[k] + a3 * v3;
          s[k] = 2 * v1 - s[k]; s[k + 1] = 2 * v2 - s[k + 1];
          one = kind === 'low' ? v2 : kind === 'band' ? v1 * damp : x - damp * v1 - v2;
          if (c === 0) { left[from + i] += one * e * l; if (!v.wide) right[from + i] += one * e * r; } else right[from + i] += one * e * r;
        }
      }
    });
    this.seed = seed;
  }
  /** Something hard that is hit, such as wood, glass or steel. Each part fades by itself. */
  ring(o: { at?: number; f: number; parts: Mode[]; gain?: number; pan?: number }) {
    const { rate, left, right } = this, start = Math.round((o.at ?? 0) * rate), q = (((o.pan ?? 0) + 1) * Math.PI) / 4, l = Math.cos(q) * Math.SQRT2, r = Math.sin(q) * Math.SQRT2;
    for (const [ratio, gain, seconds] of o.parts) {
      const f = o.f * ratio; if (f > rate * 0.44) continue;
      const w = (TAU * f) / rate, k = 10 ** (-3 / (seconds * rate)), c = 2 * k * Math.cos(w), k2 = k * k, n = Math.min(Math.round(seconds * rate), left.length - start), g = gain * (o.gain ?? 1), soft = rate * 0.0005;
      let y1 = 0, y2 = -Math.sin(w) / k;
      for (let i = 0; i < n; i++) { const y = c * y1 - k2 * y2; y2 = y1; y1 = y; const e = y * g * Math.min(1, i / soft, (n - i) / 200); left[start + i] += e * l; right[start + i] += e * r; }
    }
  }
  /** Many small clicks, such as a fire that crackles or a drink that fizzes. "early" is how many of them come at the start. */
  grains(o: { at?: number; for: number; count: number; f: [number, number]; len: [number, number]; gain?: number; early?: number; q?: number; wide?: number }) {
    for (let i = 0; i < o.count; i++) {
      const at = (o.at ?? 0) + o.for * this.rnd() ** (o.early ?? 1), len = this.between(...o.len), f = o.f[0] * (o.f[1] / o.f[0]) ** this.rnd();
      this.noise({ at, for: len, rise: Math.min(0.0006, len * 0.2), f, q: o.q ?? 1.2, gain: (o.gain ?? 1) * (0.12 + 0.88 * this.rnd() ** 3), pan: (this.rnd() * 2 - 1) * (o.wide ?? 0.6) });
    }
  }
  /** One bubble. Its tone goes up while it rises and breaks. */
  bubble(at: number, f: number, len: number, gain: number, pan = 0) {
    this.tone({ at, for: len, rise: Math.min(0.009, len * 0.22), f: [[0, f], [0.45, f * 1.22], [1, f * 2.1]], parts: [[1, 1], [2, 0.12, 0.6]], gain, pan });
  }
  /** The space around the sound. "seconds" is how long it rings after the sound has stopped. */
  room(mix: number, seconds: number, size = 1) {
    const { rate } = this, scale = (rate / 44100) * size;
    [this.left, this.right].forEach((x, side) => {
      const wet = new Float32Array(x.length);
      for (const len of [1116, 1277, 1422, 1617]) {
        const n = Math.max(8, Math.round((len + side * 23) * scale)), line = new Float32Array(n), back = 10 ** ((-3 * n) / (seconds * rate)); let low = 0;
        for (let i = 0, k = 0; i < x.length; i++) { const y = line[k]; low = y * 0.68 + low * 0.32; line[k] = x[i] + low * back; wet[i] += y * 0.25; if (++k === n) k = 0; }
      }
      for (const len of [556, 225]) {
        const n = Math.max(4, Math.round((len + side * 23) * scale)), line = new Float32Array(n);
        for (let i = 0, k = 0; i < x.length; i++) { const y = line[k], z = wet[i]; line[k] = z + y * 0.5; wet[i] = y - z; if (++k === n) k = 0; }
      }
      for (let i = 0; i < x.length; i++) x[i] += wet[i] * mix;
    });
  }
  /** Brings the sound to its volume and makes both ends quiet. "level" is in decibels: 0 is the loudest that a device can play. */
  done(level: number): Sound {
    const { left, right, rate } = this, soft = Math.exp((-TAU * 32) / rate);
    for (const x of [left, right]) { let a = 0, b = 0; for (let i = 0; i < x.length; i++) { b = soft * (b + x[i] - a); a = x[i]; x[i] = b; } }
    const k = 10 ** ((level - loudness(this)) / 20), end = Math.min(left.length, Math.round(0.03 * rate));
    for (const x of [left, right]) for (let i = 0; i < x.length; i++) { const y = x[i] * k, h = Math.abs(y); x[i] = (h > 0.62 ? Math.sign(y) * (0.62 + 0.33 * Math.tanh((h - 0.62) / 0.33)) : y) * Math.min(1, (x.length - 1 - i) / end); }
    return { rate, left, right };
  }
}
/** How loud a person hears the loudest tenth of a second, in decibels. Very deep and very high sounds count less, as in the ear. */
export function loudness({ left, right, rate }: Pick<Sound, 'rate' | 'left' | 'right'>): number {
  const deep = Math.exp((-TAU * 230) / rate), high = 1 - Math.exp((-TAU * 11000) / rate), n = Math.round(rate / 10), sum = new Float64Array(left.length + 1);
  for (const x of [left, right]) { let a = 0, b = 0, c = 0, d = 0, e = 0; for (let i = 0; i < x.length; i++) { b = deep * (b + x[i] - a); a = x[i]; d = deep * (d + b - c); c = b; e += high * (d - e); sum[i + 1] += (e * e) / 2; } }
  let most = 0; for (let i = 1; i < sum.length; i++) { sum[i] += sum[i - 1]; most = Math.max(most, sum[i] - (i >= n ? sum[i - n] : 0)); }
  return 10 * Math.log10(most / n + 1e-12);
}
