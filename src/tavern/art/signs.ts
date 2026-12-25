/** The hanging signs. Each decor has its own board, and its own chain or rope. The browser stretches the middle of a board, so that every text fits. */
import type { DecorId } from './decor';
import { dice, hex, Pic, ramp, type RGB } from './px';

/** The size of one pixel of a sign on the screen, and the part of a board that is a corner. */
export const PX = 2, EDGE = 10;
const W = 60, H = 32;
export interface SignLook { board: string; chain: string; ink: string; shade: string }
const INK: RGB = hex('#1c1018');
const frame = (p: Pic, c: string, n = 2) => { const r = ramp(c); for (let k = 0; k < n; k++) { p.rect(1 + k, 1 + k, W - 2 - k * 2, 1, r[k ? 2 : 4]); p.rect(1 + k, H - 2 - k, W - 2 - k * 2, 1, r[k ? 1 : 0]); p.rect(1 + k, 1 + k, 1, H - 2 - k * 2, r[k ? 2 : 3]); p.rect(W - 2 - k, 1 + k, 1, H - 2 - k * 2, r[k ? 1 : 0]); } };
const planks = (p: Pic, c: string, seed: string) => { const r = ramp(c), q = dice(seed); p.fill(1, 1, W - 2, H - 2, (x, y) => (y % 10 === 0 ? r[0] : y % 10 === 1 ? r[3] : Math.sin(x * 0.42 + y * 1.9) > 0.86 ? r[1] : r[2])); for (let i = 0; i < 5; i++) p.rect(12 + q() * 34, 3 + q() * 26, 2 + q() * 5, 1, r[1]); };
const nails = (p: Pic, c: string) => { for (const [x, y] of [[4, 4], [W - 6, 4], [4, H - 6], [W - 6, H - 6]]) { p.rect(x, y, 2, 2, ramp(c)[3]); p.set(x + 1, y + 1, ramp(c)[0]); } };
const corners = (p: Pic, c: string) => { const r = ramp(c); for (const sx of [0, 1]) for (const sy of [0, 1]) for (let j = 0; j < 7; j++) for (let i = 0; i < 7 - j; i++) p.set(sx ? W - 2 - i : 1 + i, sy ? H - 2 - j : 1 + j, r[i === 0 || j === 0 ? 3 : i + j === 6 ? 0 : 2]); };
const DRAW: Record<DecorId, { ink: string; shade: string; rope?: string; metal?: string; board: (p: Pic) => void }> = {
  // Wood with iron corners
  tavern: { ink: '#ffeec8', shade: '#2a160c', metal: '#7c7888', board: (p) => { planks(p, '#6e4426', 'sign'); frame(p, '#8a5a34'); corners(p, '#68647a'); nails(p, '#c8c4d4'); } },
  // Steel with a gold edge
  castle: { ink: '#fff4d0', shade: '#1a1c30', metal: '#a8acbc', board: (p) => { const r = ramp('#4a5478'); p.fill(1, 1, W - 2, H - 2, (x, y) => r[(x + y) % 16 < 8 ? 2 : 1]); frame(p, '#d0a040', 3); for (const [x, y] of [[4, 4], [W - 7, 4], [4, H - 7], [W - 7, H - 7]]) { p.ball(x + 1, y + 1, 2.4, 2.4, ramp('#d8b04c'), 3); p.set(x + 1, y + 1, ramp('#a83c38')[2]); } } },
  // A piece of a tree with leaves and mushrooms
  forest: { ink: '#fbf6d0', shade: '#1c2410', rope: '#7c8c40', board: (p) => { const b = ramp('#5c4428'), w = ramp('#7c6236'), q = dice('bark'); p.fill(1, 1, W - 2, H - 2, (x, y) => { const e = Math.min(x, W - 1 - x, y, H - 1 - y); return e < 3 ? b[(x * 3 + y * 5) % 7 < 3 ? 1 : 2] : Math.sin(x * 0.3 + Math.sin(y * 0.6) * 2 + y) > 0.8 ? w[1] : w[2]; }); const g = ['#5c8a3c', '#7aa84c', '#4a7038']; for (let i = 0; i < 22; i++) { const top = i % 2 === 0, x = q() * 11 + (q() > 0.5 ? 0 : W - 11); p.ball(x, top ? 2 + q() * 4 : H - 3 - q() * 4, 2.2, 1.7, ramp(g[i % 3]), 2 + (i % 2)); } for (let x = 12; x < W - 10; x += 5) p.ball(x, 1.5, 2, 1.4, ramp(g[x % 3]), 3); p.ball(6, H - 5, 2.6, 1.8, ramp('#c8443c'), 3); p.set(5, H - 6, hex('#fff4d8')); } },
  // Blue boards with a rope around them
  harbour: { ink: '#ffffff', shade: '#12283c', rope: '#d8bc80', board: (p) => { planks(p, '#3c6884', 'sea'); const r = ramp('#d8bc80'); for (let x = 1; x < W - 1; x++) for (const y of [1, H - 4]) for (let k = 0; k < 3; k++) p.set(x, y + k, r[(x + k) % 4 === 0 ? 0 : k === 0 ? 4 : k === 2 ? 1 : 2]); for (let y = 1; y < H - 1; y++) for (const x of [1, W - 4]) for (let k = 0; k < 3; k++) p.set(x + k, y, r[(y + k) % 4 === 0 ? 0 : k === 0 ? 4 : k === 2 ? 1 : 2]); for (const [x, y] of [[2, 2], [W - 3, 2], [2, H - 3], [W - 3, H - 3]]) p.ball(x, y, 2.6, 2.6, r, 3); } },
  // Dark stone with cracks
  crypt: { ink: '#d4ffcc', shade: '#0c1a18', metal: '#6c6480', board: (p) => { const r = ramp('#4c4660'), q = dice('grave'); p.fill(1, 1, W - 2, H - 2, (x, y) => r[(x * 7 + y * 13) % 23 < 2 ? 3 : (x * 5 + y * 3) % 17 < 2 ? 1 : 2]); frame(p, '#6c6484'); for (const [x, y, s] of [[8, 1, 1], [W - 9, H - 2, -1], [30, 1, 1]] as const) { let a: number = x, b: number = y; for (let i = 0; i < 6; i++) { p.set(a, b, r[0]); p.set(a + 1, b, r[0]); a += q() > 0.5 ? 1 : -1; b += s; } } for (const [x, y] of [[1, 1], [2, 1], [1, 2], [W - 2, H - 2], [W - 3, H - 2]]) p.cut(x, y); for (const x of [3, W - 8]) { p.body(x, 3, 5, 4, ramp('#d8d0b8'), 3); p.rect(x + 1, 6, 3, 1, ramp('#d8d0b8')[1]); p.set(x + 1, 4, INK); p.set(x + 3, 4, INK); } } },
};
function chain(metal?: string, rope?: string): Pic {
  const p = new Pic(5, 8), r = ramp(metal ?? rope!); if (rope) p.fill(1, 0, 3, 8, (x, y) => r[(x + y) % 4 === 0 ? 0 : x === 1 ? 4 : x === 3 ? 1 : 2]);
  else { p.rect(1, 0, 3, 1, r[3]); p.rect(0, 1, 1, 3, r[3]); p.rect(4, 1, 1, 3, r[1]); p.rect(1, 4, 3, 1, r[1]); p.rect(2, 4, 1, 4, r[4]); p.set(3, 5, r[0]); p.set(3, 6, r[0]); } return p;
}
const url = (p: Pic) => { const c = Object.assign(document.createElement('canvas'), { width: p.w * PX, height: p.h * PX }), g = c.getContext('2d')!; g.imageSmoothingEnabled = false; g.drawImage(p.canvas(), 0, 0, c.width, c.height); return `url(${c.toDataURL()})`; };
const looks = new Map<DecorId, SignLook>();
export function signLook(id: DecorId): SignLook { const old = looks.get(id); if (old) return old; const d = DRAW[id], p = new Pic(W, H); d.board(p); p.edge(INK); p.rect(1, 0, W - 2, 1, INK); p.rect(1, H - 1, W - 2, 1, INK); p.rect(0, 1, 1, H - 2, INK); p.rect(W - 1, 1, 1, H - 2, INK); const s = { board: url(p), chain: url(chain(d.metal, d.rope)), ink: d.ink, shade: d.shade }; looks.set(id, s); return s; }
