/** The moments when the dice touch the tray. They come from the same movement that the tray shows, so the clicks fit the picture. */
import { LAND, pose, TOTAL, type Plan } from '../dice/plan';

export interface Knock { /** Seconds after the throw. */ at: number; /** From -1 (left) to 1 (right). */ side: number; /** From 0 to 1. */ force: number; sides: number }
const FRAME = 1 / 100, REST = 0.03;

/** A die makes a click each time it stops falling and turns over the next edge. "most" is the largest number of clicks. */
export function knocks(p: Plan, most = 160): Knock[] {
  const free = p.paths.filter((d) => !d.die.still), skip = Math.max(1, free.length / 10), out: Knock[] = [];
  for (let k = 0; k < free.length; k += skip) {
    const d = free[Math.floor(k)], y: number[] = [], x: number[] = [];
    for (let t = 0; t <= TOTAL + 0.1; t += FRAME) { const o = pose(p, d, t); y.push(o.y); x.push(o.x); }
    // How much the speed up or down changes at each moment, in sizes of the die per second.
    const turn = y.map((_, i) => (i > 0 && i < y.length - 2 ? Math.max(0, (y[i + 1] - 2 * y[i] + y[i - 1]) / FRAME) + Math.max(0, (y[i + 2] - 2 * y[i + 1] + y[i]) / FRAME) : 0));
    let last = -1;
    turn.forEach((v, i) => {
      if (v < 0.5 || v < turn[i - 1] || v <= turn[i + 1] || (i - last) * FRAME < REST) return;
      last = i;
      const at = i * FRAME, side = Math.min(1, Math.max(-1, (x[i] / p.width) * 2 - 1));
      out.push({ at, side, force: Math.min(1, (v / 22) ** 0.62) * (Math.abs(at - LAND) < 0.06 ? 1.25 : 1), sides: d.die.sides });
    });
  }
  // Large throws keep only the strongest clicks of each moment, so that the sound still lasts until the dice lie still.
  const parts = 80, room = Math.max(1, Math.floor(most / parts)), full: number[] = Array(parts).fill(0);
  return out.sort((a, b) => b.force - a.force).filter((q) => out.length <= most || full[Math.min(parts - 1, Math.floor((q.at / (TOTAL + 0.1)) * parts))]++ < room).sort((a, b) => a.at - b.at);
}
