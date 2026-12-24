/** Plays the sounds. A browser allows sound only after the person has pressed something, so every sound starts from a press. */
import { getSettings, setSettings } from '../app/store';
import { countAt, LAND, type Plan, type Thrown } from '../dice/plan';
import type { Cast } from '../dice/scene';
import { order, strengthOf, type Name, type Order } from './recipes';
import { knocks } from './rolling';
import { get, prepare } from './shelf';
import type { Sound } from './synth';

let ctx: AudioContext | undefined, out: GainNode, rest = 0;
const kept = new WeakMap<Sound, AudioBuffer>();
/** The highest points of many sounds together become round, so that they do not crackle. */
const round = () => Float32Array.from({ length: 2049 }, (_, i) => { const x = (i / 1024 - 1) * 2, h = Math.abs(x); return h > 0.65 ? Math.sign(x) * (0.65 + 0.32 * Math.tanh((h - 0.65) / 0.32)) : x; });

/** Wakes the sound system of the browser. It gives nothing back if the person wants no sound, or if the browser has none. */
function wake(): AudioContext | undefined {
  const s = getSettings();
  if (!s.sound) return undefined;
  try {
    if (!ctx) {
      ctx = new AudioContext({ latencyHint: 'interactive' });
      const edge = ctx.createWaveShaper(); edge.curve = round(); out = ctx.createGain(); out.connect(edge).connect(ctx.destination);
    }
    out.gain.value = s.loud === 'soft' ? 0.18 : 0.5;
    if (ctx.state !== 'running') void ctx.resume().catch(() => {});
    // The sound system sleeps when the app is quiet, so that it does not use the battery.
    clearTimeout(rest); rest = window.setTimeout(() => void ctx?.suspend().catch(() => {}), 15_000);
    return ctx;
  } catch { return undefined; }
}
/** Runs at once if the sound system is awake, or as soon as it wakes up. */
function soon(c: AudioContext, run: () => void) { if (c.state === 'running') run(); else c.resume().then(run, () => {}); }

function start(c: AudioContext, s: Sound, to: AudioNode, at = 0, gain = 1, rate = 1, side = 0) {
  let b = kept.get(s);
  if (!b) { b = c.createBuffer(2, s.left.length, s.rate); b.getChannelData(0).set(s.left); b.getChannelData(1).set(s.right); kept.set(s, b); }
  const n = c.createBufferSource(), g = c.createGain(); n.buffer = b; n.playbackRate.value = rate; g.gain.value = gain; n.connect(g);
  if (side) { const p = c.createStereoPanner(); p.pan.value = side; g.connect(p).connect(to); } else g.connect(to);
  n.start(Math.max(c.currentTime, at));
}

/** One short sound. */
export function play(name: Name, turn = 0) {
  const c = wake(), then = performance.now();
  if (c) get(order(name, 0.5, false, turn), (s) => soon(c, () => { if (performance.now() - then < 500) start(c, s, out); }));
}
let pages = 0;
/** A soft page, for a change to another tab. */
export const turnSound = () => play('page', pages++ % 4);
/** Turns the sound on or off. */
export function switchSound(on: boolean) { setSettings({ sound: on }); if (on) play('tap'); else { hush(0.05); clearTimeout(rest); void ctx?.suspend().catch(() => {}); } }

// ---- The sounds of a roll ----
interface Rolling { dice: Thrown[]; bus: GainNode; /** The moment of the throw, on the clock of the page. */ began: number; /** The sounds for the moment when the dice land: which, how loud, and how much later. */ land: [what: Order, gain: number, later: number][]; done: boolean }
let now: Rolling | undefined;
/** Stops the sounds of the newest roll softly. */
export function hush(seconds = 0.2) {
  const r = now; now = undefined;
  if (!r || !ctx) return;
  r.bus.gain.setTargetAtTime(0, ctx.currentTime, seconds / 4); window.setTimeout(() => r.bus.disconnect(), seconds * 1000 + 80);
}
/** Plays one sound of a roll at a moment on the clock of the page. A sound that is much too late is left out. */
function put(c: AudioContext, r: Rolling, what: Order, when: number, gain: number, rate = 1, side = 0, late = 0.03) {
  get(what, (s) => { const wait = (when - performance.now()) / 1000 - Math.min(0.3, c.outputLatency || 0); if (now === r && wait > -late) start(c, s, r.bus, c.currentTime + wait, gain, rate, side); });
}
export interface RollKind { /** The roll can hit or miss. */ attack: boolean; /** The die shows a 1. */ one: boolean }
/** Prepares the sounds of a roll. Without movement, the dice drop at once. */
export function rollSound(cast: Pick<Cast, 'dice' | 'total' | 'crit' | 'lucky'>, kind: RollKind, moves: boolean) {
  hush();
  const c = wake(); if (!c) return;
  const types = [...new Set(cast.dice.map((d) => d.look ?? 'plain'))].filter((l) => l !== 'plain') as Name[], land: Rolling['land'] = [];
  for (const [i, l] of types.slice(0, 2).entries()) land.push([order(l, strengthOf(cast.total), cast.crit), types.length > 1 ? 0.75 : 1, i * 0.12]);
  if (cast.crit) land.push([order('great'), types.length ? 0.6 : 1, types.length ? 0.1 : 0]); else if (cast.lucky) land.push([order('lucky'), 1, 0]);
  if (kind.one) { land.push([order('fail'), 1, 0]); if (kind.attack) land.push([order('miss'), 0.9, 0.1]); }
  land.forEach(([what]) => get(what));
  const bus = c.createGain(); bus.connect(out); now = { dice: cast.dice, bus, began: 0, land, done: false };
  if (!moves) drop(c, now);
}
/** Dice that do not roll for long: a few clicks, and then the landing. */
function drop(c: AudioContext, r: Rolling) {
  r.done = true;
  soon(c, () => {
    const t = performance.now(), n = Math.min(9, 2 + r.dice.length * 2);
    for (let i = 0; i < n; i++) put(c, r, order('knock', 1 - i / n, false, i % 4), t + 170 * (i / n) ** 1.2, 0.5 / n ** 0.3, 0.94 + (i % 5) * 0.04, ((i * 7) % 5) / 6 - 0.3, 0.1);
    for (const [what, gain, later] of r.land) put(c, r, what, t + 140 + later * 1000, gain, 1, 0, 1.5);
  });
}
/** Small dice sound higher than large ones. */
const PITCH: Record<number, number> = { 4: 1.24, 6: 1, 8: 1.12, 10: 1.05, 12: 0.92, 20: 0.86, 100: 1.05 };
const NOTES = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24].map((n) => 0.75 * 2 ** (n / 12));
/** Plans every click, the landing and the counting of the dice. "began" is the moment of the throw on the clock of the page. */
export function diceSound(dice: Thrown[], p: Plan, began: number) {
  const r = now, c = ctx;
  if (!r || !c || r.dice !== dice || r.began || r.done) return;
  r.began = began;
  soon(c, () => {
    if (now !== r || r.done) return;
    const n = p.paths.filter((d) => !d.die.still).length, gain = 0.62 / n ** 0.36, at = (t: number) => began + t * 1000;
    knocks(p).forEach((k, i) => put(c, r, order('knock', k.force, false, i % 4), at(k.at), gain * k.force ** 1.3, (PITCH[k.sides] ?? 1) * (0.95 + ((i * 5) % 7) * 0.016), k.side * 0.7));
    r.land.forEach(([what, g, later]) => put(c, r, what, at(LAND + later), g, 1, 0, 0.5));
    // The dice are counted from left to right, and each note is a little higher.
    const counts = p.paths.flatMap((d, i) => (d.die.out ? [] : [countAt(p, i)])).sort((a, b) => a - b), every = Math.max(1, counts.length / 14), all = Math.ceil(counts.length / every);
    for (let k = 0; k < all; k++) put(c, r, order('count'), at(counts[Math.floor(k * every)]), counts.length > 1 ? 0.85 : 1, NOTES[counts.length > 1 ? Math.min(NOTES.length - 1, Math.round((k * (NOTES.length - 1)) / Math.max(10, all - 1))) : 3]);
  });
}
/** The result appears. If the person did not wait for the dice, they fall at once. */
export function rollDone() {
  const r = now, c = ctx;
  if (!r || !c || r.done) return;
  r.done = true;
  if (r.began && performance.now() - r.began > LAND * 1000) return;
  hush(0.05);
  const bus = c.createGain(); bus.connect(out); now = { ...r, bus }; drop(c, now);
}

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => { if (document.hidden) hush(0.1); });
  // The first press makes the common sounds ready, so that later presses do not have to wait.
  const first = () => { for (const e of ['pointerdown', 'keydown']) removeEventListener(e, first); setTimeout(() => { if (getSettings().sound) prepare(); }, 300); };
  for (const e of ['pointerdown', 'keydown']) addEventListener(e, first);
}
