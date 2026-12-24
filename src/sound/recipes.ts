/** How each sound of the app is made. All of them are original. */
import type { Look } from '../dice/looks';
import { Score, type Mode, type Sound } from './synth';

export type Name = Exclude<Look, 'plain'> | 'great' | 'lucky' | 'fail' | 'hit' | 'miss' | 'page' | 'count' | 'knock' | 'tap';
/** for: seconds. level: how loud it is, in decibels. room: how much the space around it rings, and for how long. "p" is the strength from 0 to 1, and "big" is a critical hit. */
interface Recipe { for: number; level: number; room?: [mix: number, seconds: number, size?: number]; play: (s: Score, p: number, big: boolean) => void }

const BELL: Mode[] = [[1, 1, 1.5], [2, 0.34, 1], [3.01, 0.13, 0.6], [4.2, 0.07, 0.35], [5.4, 0.04, 0.2]];
const GLASS: Mode[] = [[1, 1, 0.7], [2.76, 0.42, 0.4], [5.4, 0.18, 0.2]];
const STEEL: Mode[] = [[1, 1, 0.9], [1.51, 0.7, 0.7], [2.32, 0.5, 0.5], [3.1, 0.32, 0.36], [4.27, 0.18, 0.22]];
const WOOD: Mode[] = [[1, 1, 0.12], [1.72, 0.7, 0.08], [2.61, 0.5, 0.05], [4.1, 0.25, 0.03]];
const HARP: [number, number, number?][] = [[1, 1], [2, 0.3, 0.6], [3, 0.12, 1.2], [4, 0.05, 1.8]];
const HORN: [number, number, number?][] = [[1, 1], [2, 0.5, 0.2], [3, 0.3, 0.35], [4, 0.16, 0.5], [5, 0.09, 0.6]];
/** Small bright points of sound. */
const sparkle = (s: Score, at: number, len: number, n: number, gain: number, f: [number, number] = [2600, 6200]) => { for (let i = 0; i < n; i++) s.ring({ at: at + (len * i) / n + s.rnd() * 0.03, f: s.between(...f), parts: [[1, 1, 0.22], [2.4, 0.3, 0.1]], gain: gain * s.between(0.4, 1), pan: s.between(-0.7, 0.7) }); };
/** A deep hit that small speakers can also play. */
const boom = (s: Score, at: number, from: number, to: number, len: number, gain: number) => { s.tone({ at, for: len, rise: 0.003, f: [[0, from], [0.35, to * 1.25], [1, to]], drive: 2.4, gain }); s.noise({ at, for: len * 0.3, kind: 'low', f: [[0, 900], [1, 200]], gain: gain * 0.5 }); };

export const RECIPES: Record<Name, Recipe> = {
  // ---- One sound for each damage type ----
  fire: { for: 1.7, level: -20, room: [0.12, 0.5], play(s, p) {
    s.noise({ for: 1.1 + 0.5 * p, rise: 0.07, kind: 'low', f: [[0, 260], [0.12, 2300], [0.4, 700], [1, 240]], gain: 0.75, wide: true, rough: [17, 0.55] });
    s.noise({ for: 1.2, rise: 0.05, f: [[0, 130], [0.2, 210], [1, 110]], q: 0.9, gain: 0.8, rough: [13, 0.65] });
    s.grains({ at: 0.06, for: 1.4, count: Math.round(22 + 34 * p), f: [1700, 6800], len: [0.0015, 0.006], gain: 1.5, early: 1.4 });
    s.grains({ at: 0.12, for: 1.2, count: Math.round(4 + 6 * p), f: [700, 1700], len: [0.006, 0.014], gain: 2, early: 1.2 });
  } },
  cold: { for: 1.7, level: -22, room: [0.28, 1.1], play(s, p) {
    s.tone({ for: 0.16, f: [[0, 230], [1, 110]], gain: 0.35, drive: 1 });
    for (let i = 0, n = Math.round(6 + 7 * p); i < n; i++) s.ring({ at: 0.42 * (i / n) ** 1.4 + s.rnd() * 0.02, f: s.between(1750, 4600), parts: GLASS, gain: 0.42 * (1 - (0.5 * i) / n), pan: s.between(-0.7, 0.7) });
    s.grains({ at: 0.02, for: 1.1, count: Math.round(50 + 60 * p), f: [3800, 9500], len: [0.0008, 0.003], gain: 0.8, early: 1.7, wide: 0.9 });
    s.noise({ for: 1.1, rise: 0.05, f: [[0, 6200], [1, 3000]], q: 0.9, gain: 0.16, wide: true });
  } },
  lightning: { for: 1.6, level: -20, room: [0.2, 0.9], play(s, p) {
    s.noise({ for: 0.07, rise: 0.0006, kind: 'high', f: 1300, gain: 2.2 }); s.noise({ at: 0.05, for: 0.05, rise: 0.0006, f: 3200, q: 0.6, gain: 1.5 }); boom(s, 0, 190, 60, 0.3, 0.7);
    // An arc: short clicks in an almost even row, which stops and starts.
    for (let t = 0.03, on = 1; t < 0.55 + 0.4 * p; t += s.between(0.0068, 0.0098)) { if (s.rnd() < 0.09) on = s.rnd() < 0.55 ? s.between(0.5, 1) : 0.06; s.noise({ at: t, for: 0.005, rise: 0.0004, f: s.between(1900, 4600), q: 1.1, gain: 1.35 * on * (1 - t), pan: s.between(-0.5, 0.5) }); }
    s.noise({ at: 0.06, for: 1.4, rise: 0.06, kind: 'low', f: [[0, 420], [1, 130]], gain: 0.42, wide: true, rough: [9, 0.85] });
  } },
  thunder: { for: 2.4, level: -19, room: [0.3, 1.6], play(s, p) {
    s.noise({ for: 0.2, rise: 0.002, f: [[0, 1300], [1, 260]], q: 0.5, gain: 0.9 }); boom(s, 0, 125, 38, 0.95, 1);
    s.noise({ for: 2.2, rise: 0.02, hold: 0.15, kind: 'low', f: [[0, 420], [1, 110]], gain: 0.85, wide: true, rough: [7, 0.9] });
    for (const [at, g] of [[0.24, 0.65], [0.58, 0.45], [0.92, 0.28]]) s.noise({ at, for: 0.95, rise: 0.24, f: [[0, 290], [1, 150]], q: 0.6, gain: g * (0.6 + 0.6 * p), pan: s.between(-0.6, 0.6), rough: [11, 0.7] });
  } },
  acid: { for: 1.7, level: -21, room: [0.08, 0.35], play(s, p) {
    s.noise({ for: 0.14, rise: 0.006, f: [[0, 900], [1, 2900]], q: 0.8, gain: 0.55 });
    // The fizz.
    s.noise({ at: 0.03, for: 1.5, rise: 0.09, kind: 'high', f: [[0, 4600], [1, 7200]], gain: 0.2, wide: true, rough: [38, 0.5] });
    s.grains({ at: 0.03, for: 1.45, count: Math.round(210 + 190 * p), f: [3600, 10500], len: [0.0007, 0.0022], gain: 0.95, early: 1.5, wide: 0.9, q: 2 });
    // The bubbles.
    for (let i = 0, n = Math.round(10 + 12 * p); i < n; i++) { const f = 380 * 4.2 ** s.rnd(); s.bubble(0.03 + 1.2 * ((i + s.rnd()) / n) ** 1.25, f, s.between(0.035, 0.075) * (700 / f) ** 0.3, s.between(0.35, 0.95) * (1 - (0.55 * i) / n), s.between(-0.6, 0.6)); }
    for (let i = 0; i < 2 + 2 * p; i++) s.bubble(0.1 + 0.36 * i + s.rnd() * 0.08, s.between(170, 270), 0.11, 0.8, s.between(-0.3, 0.3));
  } },
  poison: { for: 1.7, level: -22, room: [0.14, 0.6], play(s, p) {
    for (let i = 0, n = Math.round(6 + 6 * p); i < n; i++) s.bubble(0.01 + 1.15 * ((i + s.rnd() * 0.8) / n), s.between(130, 400), s.between(0.08, 0.15), s.between(0.6, 1), s.between(-0.5, 0.5));
    s.noise({ for: 1.5, rise: 0.28, f: [[0, 2100], [1, 950]], q: 0.9, gain: 0.2, wide: true, rough: [6, 0.6] });
    s.tone({ for: 1.4, rise: 0.2, f: [[0, 233], [1, 196]], parts: HORN, wobble: [4.6, 0.012], gain: 0.13, pan: -0.3 }); s.tone({ for: 1.4, rise: 0.2, f: [[0, 247], [1, 207]], parts: HORN, wobble: [5.3, 0.012], gain: 0.13, pan: 0.3 });
  } },
  necrotic: { for: 1.9, level: -21, room: [0.32, 1.4], play(s, p) {
    s.tone({ for: 1.7, rise: 0.16, f: [[0, 147], [1, 110]], parts: [[1, 1], [3, 0.34], [5, 0.16], [7, 0.08]], wobble: [5, 0.014], gain: 0.42, pan: -0.25 }); s.tone({ at: 0.04, for: 1.6, rise: 0.2, f: [[0, 208], [1, 155.6]], parts: [[1, 1], [3, 0.3], [5, 0.12]], wobble: [4.3, 0.016], gain: 0.3, pan: 0.3 });
    s.noise({ for: 1.6, rise: 0.3, f: [[0, 900], [0.4, 620], [1, 360]], q: 3.2, gain: 0.34, wide: true, pulse: [5.5, 0.6] });
    // Dry bones.
    for (let i = 0, t = 0.05, n = Math.round(7 + 8 * p); i < n; i++, t += 0.035 + 0.009 * i) s.ring({ at: t + s.rnd() * 0.01, f: s.between(620, 1150), parts: WOOD, gain: 0.55 * (1 - (0.6 * i) / n), pan: s.between(-0.5, 0.5) });
  } },
  radiant: { for: 2.1, level: -21, room: [0.3, 1.5], play(s, p) {
    [659.3, 830.6, 987.8, 1318.5, 1661.2].forEach((f, i) => s.ring({ at: 0.045 * i, f, parts: BELL, gain: 0.36, pan: -0.4 + 0.2 * i }));
    for (const f of [329.6, 493.9, 659.3]) s.tone({ for: 1.7, rise: 0.14, hold: 0.2, f, parts: HARP, wobble: [5.1, 0.004], gain: 0.15, pan: s.between(-0.4, 0.4) });
    sparkle(s, 0.12, 0.9, Math.round(12 + 14 * p), 0.13, [3300, 7000]); s.noise({ for: 0.9, rise: 0.12, kind: 'high', f: 6200, gain: 0.05, wide: true });
  } },
  psychic: { for: 1.7, level: -22, room: [0.3, 1.1], play(s) {
    s.tone({ for: 1.5, rise: 0.09, f: [[0, 784], [0.5, 622], [1, 494]], parts: [[1, 1], [1.41, 0.45], [2.24, 0.25]], wobble: [7, 0.045], pulse: [9, 0.6], gain: 0.3, pan: [-0.8, 0.5] }); s.tone({ at: 0.05, for: 1.4, rise: 0.12, f: [[0, 523], [0.5, 659], [1, 831]], parts: [[1, 1], [1.5, 0.3]], wobble: [6.1, 0.05], pulse: [7.3, 0.6], gain: 0.26, pan: [0.8, -0.5] });
    // Whispers without words.
    s.noise({ for: 1.3, rise: 0.15, f: [[0, 2300], [0.3, 3100], [0.6, 1900], [1, 2700]], q: 3.5, gain: 0.22, wide: true, rough: [21, 1] });
    for (const at of [0, 0.21]) boom(s, at, 120, 62, 0.17, at ? 0.45 : 0.65);
  } },
  force: { for: 1.4, level: -20, room: [0.22, 0.8], play(s, p) {
    s.tone({ for: 0.75, rise: 0.012, f: [[0, 66], [0.13, 215], [0.45, 105], [1, 62]], drive: 2.6, gain: 0.9 });
    s.noise({ for: 0.5, rise: 0.045, f: [[0, 260], [0.2, 1500], [1, 280]], q: 0.9, gain: 0.5, wide: true });
    for (const [f, pan] of [[233.1, -0.4], [349.2, 0.4], [466.2, 0]]) s.tone({ at: 0.03, for: 1.1 + 0.2 * p, rise: 0.03, f, parts: [[1, 1], [2.01, 0.35], [3.02, 0.15]], pulse: [31, 0.55], gain: 0.2, pan });
    s.ring({ at: 0.05, f: 1865, parts: GLASS, gain: 0.2 });
  } },
  bludgeoning: { for: 1.2, level: -19, room: [0.12, 0.4], play(s, p) {
    boom(s, 0, 175, 50, 0.38, 1); s.noise({ for: 0.11, rise: 0.0008, kind: 'low', f: [[0, 1700], [1, 300]], gain: 1.1 }); s.ring({ f: 205, parts: [[1, 1, 0.2], [1.53, 0.7, 0.15], [2.31, 0.5, 0.1], [3.6, 0.3, 0.06]], gain: 0.7 });
    // Small stones that fall down.
    for (let i = 0, n = Math.round(6 + 11 * p); i < n; i++) s.ring({ at: 0.1 + 0.75 * ((i + s.rnd()) / n) ** 1.2, f: s.between(560, 1700), parts: [[1, 1, 0.045], [1.63, 0.6, 0.03], [2.9, 0.35, 0.016]], gain: 0.42 * s.between(0.3, 1) * (1 - (0.6 * i) / n), pan: s.between(-0.7, 0.7) });
  } },
  piercing: { for: 1.1, level: -21, room: [0.12, 0.45], play(s, p) {
    s.noise({ for: 0.1, rise: 0.05, kind: 'high', f: [[0, 2600], [1, 6500]], gain: 0.7, pan: [-0.7, 0.1] });
    s.ring({ at: 0.082, f: 430, parts: [[1, 1, 0.14], [1.63, 0.8, 0.1], [2.75, 0.6, 0.06], [4.4, 0.35, 0.03]], gain: 1 }); s.noise({ at: 0.08, for: 0.025, rise: 0.0005, f: 2300, q: 0.6, gain: 1.4 }); boom(s, 0.08, 160, 75, 0.14, 0.5);
    // The point still shakes after it has gone in.
    s.tone({ at: 0.1, for: 0.4 + 0.25 * p, rise: 0.01, f: [[0, 196], [1, 174]], parts: HORN, pulse: [27, 0.9], gain: 0.2 }); s.ring({ at: 0.082, f: 3300, parts: STEEL, gain: 0.07, pan: 0.2 });
  } },
  slashing: { for: 1.4, level: -21, room: [0.16, 0.6], play(s, p, big) {
    const cuts = big ? 3 : p > 0.45 ? 2 : 1;
    for (let i = 0; i < cuts; i++) { const at = 0.13 * i, g = 1 - 0.2 * i, d = i % 2 ? -1 : 1; s.noise({ at, for: 0.22, rise: 0.065, f: [[0, 800], [0.32, 4600], [1, 1200]], q: 1.3, gain: 0.85 * g, pan: [-0.75 * d, 0.75 * d] }); s.noise({ at: at + 0.085, for: 0.07, rise: 0.001, kind: 'high', f: 3900, gain: 0.8 * g }); s.ring({ at: at + 0.085, f: 1980 * (1 + 0.12 * i), parts: STEEL, gain: 0.17 * g, pan: 0.4 * d }); }
    boom(s, 0.08, 190, 90, 0.14, 0.35);
  } },
  healing: { for: 2.2, level: -22, room: [0.3, 1.5], play(s, p) {
    const notes = [392, 523.25, 587.33, 659.26, 783.99, 1046.5, 1174.7].slice(0, 5 + Math.round(2 * p));
    notes.forEach((f, i) => s.tone({ at: 0.075 * i, for: 1.5, rise: 0.004, f, parts: HARP, gain: 0.36, pan: -0.45 + (0.9 * i) / notes.length }));
    for (const f of [261.63, 329.63, 392]) s.tone({ for: 1.9, rise: 0.3, hold: 0.25, f, parts: [[1, 1], [2, 0.15]], wobble: [4.5, 0.003], gain: 0.09, pan: s.between(-0.4, 0.4) });
    sparkle(s, 0.45, 0.8, Math.round(6 + 8 * p), 0.09, [2600, 5200]);
  } },
  ward: { for: 1.9, level: -22, room: [0.28, 1.2], play(s, p) {
    for (const f of [293.66, 440, 587.33]) s.tone({ for: 1.6, rise: 0.17, hold: 0.12, f, parts: [[1, 1], [2, 0.3], [3, 0.1]], pulse: [4, 0.2], gain: 0.2, pan: s.between(-0.5, 0.5) });
    s.ring({ at: 0.17, f: 587.33, parts: BELL, gain: 0.5 }); s.ring({ at: 0.2, f: 880, parts: BELL, gain: 0.3, pan: 0.3 }); s.tone({ at: 0.17, for: 0.5, rise: 0.004, f: [[0, 175], [1, 146.8]], drive: 1.2, gain: 0.3 });
    s.noise({ for: 1.1, rise: 0.19, f: [[0, 2400], [0.3, 5600], [1, 3600]], q: 1, gain: 0.09 + 0.05 * p, wide: true });
  } },
  // ---- The results of a d20 ----
  great: { for: 2.6, level: -17, room: [0.32, 1.7], play(s) {
    boom(s, 0, 150, 42, 0.8, 1); s.noise({ for: 1.1, rise: 0.004, kind: 'high', f: [[0, 3600], [1, 6500]], gain: 0.16, wide: true });
    for (const f of [293.66, 440, 587.33, 739.99]) s.tone({ at: 0.03, for: 1.9, rise: 0.05, hold: 0.25, f, parts: HORN, wobble: [5.2, 0.003], gain: 0.13, pan: s.between(-0.5, 0.5) });
    [587.33, 880, 1174.66, 1479.98, 1760].forEach((f, i) => s.ring({ at: 0.05 + 0.075 * i, f, parts: BELL, gain: 0.3, pan: -0.4 + 0.2 * i })); sparkle(s, 0.35, 1.1, 26, 0.11, [3000, 7200]);
  } },
  lucky: { for: 1.7, level: -23, room: [0.28, 1.2], play(s) { [880, 1174.66, 1760].forEach((f, i) => s.ring({ at: 0.08 * i, f, parts: BELL, gain: 0.4, pan: -0.3 + 0.3 * i })); sparkle(s, 0.2, 0.7, 12, 0.12); } },
  fail: { for: 1.2, level: -22, room: [0.14, 0.5], play(s) {
    for (const [at, f, to, len] of [[0, 220, 214, 0.3], [0.19, 185, 156, 0.75]]) { s.tone({ at, for: len, rise: 0.003, f: [[0, f], [1, to]], parts: [[1, 1], [3.9, 0.22, 1.6], [2, 0.18, 0.5]], gain: 0.8 }); s.noise({ at, for: 0.03, rise: 0.001, f: 900, gain: 0.35 }); }
    s.noise({ at: 0.2, for: 0.5, rise: 0.05, kind: 'low', f: [[0, 700], [1, 240]], gain: 0.2, wide: true });
  } },
  hit: { for: 0.7, level: -21, room: [0.1, 0.35], play(s) { boom(s, 0, 210, 72, 0.2, 1); s.noise({ for: 0.05, rise: 0.0006, f: 1700, q: 0.6, gain: 1.4 }); s.noise({ for: 0.09, rise: 0.001, kind: 'low', f: 800, gain: 0.7 }); s.ring({ f: 1180, parts: STEEL.map(([r, g, t]): Mode => [r, g, t * 0.5]), gain: 0.2 }); } },
  miss: { for: 0.7, level: -26, room: [0.08, 0.35], play(s) { s.noise({ for: 0.5, rise: 0.15, f: [[0, 420], [0.34, 2300], [1, 520]], q: 1.2, gain: 0.8, pan: [-0.8, 0.8] }); s.noise({ at: 0.04, for: 0.34, rise: 0.13, kind: 'high', f: 4800, gain: 0.1, pan: [-0.6, 0.8] }); } },
  // ---- The dice and the pages ----
  /** One die on a wooden tray. The strength decides how hard the click is. */
  knock: { for: 0.16, level: -26, room: [0.14, 0.09, 0.3], play(s, p) {
    const at = 0.001, tune = s.between(0.94, 1.06);
    s.noise({ at, for: 0.007 + 0.004 * p, rise: 0.0004, f: 1500 + 2300 * p, q: 0.7, gain: 0.35 + 0.75 * p });
    s.ring({ at, f: 3100 * tune, parts: [[1, 1, 0.03], [1.47, 0.6, 0.022], [2.09, 0.35, 0.014]], gain: 0.12 + 0.34 * p });
    s.ring({ at, f: 232 * tune, parts: [[1, 0.8, 0.14], [1.66, 0.75, 0.11], [2.55, 0.6, 0.08], [3.94, 0.42, 0.05], [5.7, 0.26, 0.035]], gain: 0.62 });
  } },
  /** One soft wooden note, for the moment when the dice are counted. */
  count: { for: 0.45, level: -27, room: [0.16, 0.5], play(s) { s.ring({ f: 523.25, parts: [[1, 1, 0.38], [3.93, 0.2, 0.1], [9.2, 0.05, 0.04]], gain: 0.8 }); s.noise({ for: 0.012, rise: 0.0008, f: 1300, gain: 0.12 }); } },
  /** A finger on a leather book. It shows how loud the sounds are. */
  tap: { for: 0.3, level: -27, room: [0.1, 0.2], play(s) { s.ring({ f: 310, parts: WOOD, gain: 0.9 }); s.noise({ for: 0.012, rise: 0.0006, f: 1700, gain: 0.4 }); s.ring({ at: 0.13, f: 392, parts: WOOD, gain: 0.8 }); s.noise({ at: 0.13, for: 0.012, rise: 0.0006, f: 2000, gain: 0.35 }); } },
  /** A page of thick paper that turns. */
  page: { for: 0.5, level: -34, room: [0.06, 0.2], play(s) {
    const slow = s.between(0.92, 1.12), d = s.rnd() < 0.5 ? -1 : 1;
    s.noise({ for: 0.34 * slow, rise: 0.11 * slow, f: [[0, 1300], [0.35, 3300], [0.75, 2200], [1, 1500]], q: 0.6, gain: 0.55, rough: [75, 0.75], pan: [0.4 * d, -0.35 * d] });
    s.grains({ at: 0.03, for: 0.24 * slow, count: 16, f: [2100, 5600], len: [0.001, 0.004], gain: 0.5, wide: 0.3 });
    s.noise({ at: 0.25 * slow, for: 0.09, rise: 0.008, kind: 'low', f: [[0, 1300], [1, 500]], gain: 0.5, pan: -0.3 * d }); s.tone({ at: 0.255 * slow, for: 0.07, rise: 0.006, f: [[0, 210], [1, 130]], gain: 0.16, pan: -0.3 * d });
  } },
};

/** One sound that the app asks for. "turn" gives another version of the same sound, so that repeated sounds are not all the same. */
export interface Order { name: Name; /** From 0 to 1, in steps of a quarter. */ strength: number; big: boolean; turn: number }
export const order = (name: Name, strength = 0.5, big = false, turn = 0): Order => ({ name, strength: big ? 1 : Math.round(Math.min(1, Math.max(0, strength)) * 4) / 4, big, turn });
export function make({ name, strength, big, turn }: Order, rate: number): Sound {
  const r = RECIPES[name], s = new Score(rate, r.for, `${name} ${turn}`);
  r.play(s, strength, big); if (r.room) s.room(...r.room);
  return s.done(r.level + (big ? 4 : 5 * (strength - 0.5)));
}
/** How strong a result sounds, from 0 to 1. A result of 3 is weak, and a result of 60 has the full strength. */
export const strengthOf = (total: number) => Math.min(1, Math.max(0, (Math.log2(Math.max(0, total) + 1) - 1) / 5));
