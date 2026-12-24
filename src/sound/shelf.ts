/** Keeps the sounds that are ready, and asks for new ones. */
import { make, order, type Name, type Order } from './recipes';
import type { Sound } from './synth';
import Helper from './worker?worker&inline';

/** Most devices play this many samples in a second. */
const RATE = 48_000;
const ready = new Map<string, Sound>(), waiting = new Map<string, { order: Order; use: ((s: Sound) => void)[] }>();
/** The helper works beside the page. If a browser does not allow it, the page makes the sounds itself. */
let helper: Worker | null | undefined;

function arrive(key: string, s: Sound) {
  // Long sounds need much memory, so only the newest ones stay.
  const long = [...ready].filter(([, q]) => q.left.length > RATE); if (long.length > 24) ready.delete(long[0][0]);
  ready.set(key, s);
  const w = waiting.get(key); waiting.delete(key); w?.use.forEach((f) => f(s));
}
const alone = (key: string) => setTimeout(() => { const w = waiting.get(key); if (w) arrive(key, make(w.order, RATE)); });
function ask(key: string, o: Order) {
  if (helper === undefined) try {
    helper = new Helper(); helper.onmessage = (e: MessageEvent<[string, Sound]>) => arrive(...e.data);
    helper.onerror = () => { helper = null; [...waiting.keys()].forEach(alone); };
  } catch { helper = null; }
  if (helper) helper.postMessage([key, o, RATE]); else alone(key);
}
/** Gives a sound to "use": at once if it is ready, or as soon as it is made. */
export function get(o: Order, use: (s: Sound) => void = () => {}) {
  const key = [o.name, o.strength, o.big, o.turn].join(), s = ready.get(key), w = waiting.get(key);
  if (s) use(s); else if (w) w.use.push(use); else { waiting.set(key, { order: o, use: [use] }); ask(key, o); }
}
/** Makes the sounds that have to start at once: the clicks of the dice, the notes, the page, a hit and a miss. */
export function prepare() {
  for (const n of ['page', 'knock'] as Name[]) for (let turn = 0; turn < 4; turn++) for (const p of n === 'page' ? [0.5] : [1, 0.75, 0.5, 0.25, 0]) get(order(n, p, false, turn));
  for (const n of ['count', 'hit', 'miss', 'tap'] as Name[]) get(order(n));
}
