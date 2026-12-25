/** The cellar below the tavern: the wall of fallen heroes on the left, and the wall of legends on the right. */
import { haloBox } from './halo';
import { person, PW, type Looks } from './people';
import { beam, dice, hex, Pic, ramp, stones, type Light, type RGB } from './px';
import { RH, RW, TOP } from './room';

export type End = 'fallen' | 'legend';
/** How many frames fit on one wall. Everybody else is in the list. */
export const FRAMES = 10;
export const frameBox = (end: End, i: number) => ({ x: (end === 'fallen' ? 14 : 278) + (i % 5) * 38, y: 40 + Math.floor(i / 5) * 54, w: 34, h: 42 });
export const PLACES = { up: { x: 210, y: 84, w: 60, h: 68 }, plan: { x: 214, y: 30, w: 52, h: 36 }, fallen: { x: 62, y: 158, w: 88, h: 46 }, legend: { x: 330, y: 158, w: 88, h: 46 } };
const COLD: RGB = [0.34, 0.46, 0.86], WARM: RGB = [1.05, 0.68, 0.2], CANDLES = [[72, 172], [84, 168], [98, 174], [112, 167], [126, 172], [140, 175]] as const, FLOOR = 150;

function back(): Pic {
  const p = new Pic(RW, RH); stones(p, 0, 0, RW, FLOOR, '#8a8294', 21, 10, 'cellar', '#4a4256'); stones(p, 0, FLOOR, RW, RH - FLOOR, '#7a7080', 30, 11, 'cellar floor', '#4a4254'); p.rect(0, FLOOR - 3, RW, 3, ramp('#a298ac')[3]); p.rect(0, FLOOR, RW, 1, ramp('#7a7080')[0]);
  beam(p, 0, 6, RW, 8, '#5f4634'); for (const x of [200, 272]) stones(p, x, 0, 8, FLOOR + 4, '#a298ac', 8, 9, `pillar${x}`, '#5a5066');
  // Cloth behind the frames: dark blue for the fallen, and red for the legends
  for (const [x, c] of [[8, '#3c4468'], [272 + 8, '#8a3438']] as const) { const a = x === 8 ? 8 : 282 - 8, r = ramp(c), w = 190; p.fill(a, 22, w, 122, (i, j) => (j > 136 && (i - a) % 12 < (j - 136) ? undefined : r[[2, 2, 3, 2, 2, 1, 2, 2][Math.floor((i - a) / 3) % 8]])); p.rect(a, 20, w, 3, ramp('#c89c3c')[3]); p.rect(a, 23, w, 1, ramp('#c89c3c')[0]); }
  // The plan of the house, and the stairs under it
  p.fill(214, 32, 52, 32, (x, y) => ((x * 7 + y * 3) % 31 === 0 ? hex('#d0b888') : hex('#ecdcb4'))); for (const [y, w] of [[38, 18], [45, 26], [52, 34]] as const) { p.rect(240 - w / 2, y, w, 6, hex('#8a6a44')); p.rect(240 - w / 2 + 1, y + 1, w - 2, 4, hex('#d8bc84')); } for (let j = 0; j < 5; j++) p.rect(240 - j * 2.4, 33 + j, j * 4.8 + 1, 1, hex('#a04c3c')); p.rect(212, 30, 56, 3, ramp('#7a5638')[3]); p.rect(212, 63, 56, 3, ramp('#7a5638')[2]);
  p.fill(208, 74, 64, 78, (x, y) => (y > 104 || Math.hypot(x - 239.5, y - 105) < 32 ? ramp('#b0a6ba')[(x + y * 2) % 9 === 0 ? 1 : 3] : undefined)); p.fill(214, 80, 52, 72, (x, y) => (y > 104 || Math.hypot(x - 239.5, y - 105) < 26 ? hex('#2c2030') : undefined)); const s = ramp('#a88058'); for (let i = 0; i < 9; i++) { const y = 146 - i * 7, w = 50 - i * 2.6; if (y < 88) break; p.rect(240 - w / 2, y, w, 3, s[4 - Math.min(3, Math.floor(i / 3))]); p.rect(240 - w / 2, y + 3, w, 4, s[1]); } p.fill(224, 82, 32, 10, (x, y) => (Math.hypot(x - 239.5, y - 105) < 25 ? hex('#f0b060') : undefined));
  // A table of stone with candles and flowers
  stones(p, 60, 176, 92, 22, '#9a92a8', 18, 8, 'altar', '#564e66'); p.rect(56, 172, 100, 5, ramp('#b8b0c4')[3]); p.rect(56, 176, 100, 1, ramp('#9a92a8')[0]); const q = dice('flowers'); for (let i = 0; i < 26; i++) { const x = 60 + q() * 92, y = 200 + q() * 5; p.ball(x, y, 3, 2, ramp('#4c6c50')); if (i % 2) p.ball(x, y - 2, 2, 2, ramp(i % 4 === 1 ? '#d8d4f0' : '#8c90d0'), 3); } for (const [x, y] of CANDLES) p.body(x - 2, y - 4, 4, 178 - y - 2, ramp('#e8e0d0'));
  // A stand with a gold cup and a wreath
  p.body(340, 178, 68, 22, ramp('#8a5a38')); p.rect(336, 174, 76, 5, ramp('#b07a48')[4]); p.rect(336, 178, 76, 1, ramp('#b07a48')[0]); const g = ramp('#e0a42c'); for (let j = 0; j < 14; j++) { const w = 9 - (j / 14) ** 2.4 * 6; p.fill(374 - w, 150 + j, w * 2, 1, (x) => g[x < 370 ? 4 : x > 379 ? 1 : 2]); } p.body(372, 164, 5, 6, g); p.body(366, 170, 17, 4, g, 3); for (const k of [-1, 1]) for (let a = -1.3; a < 1.3; a += 0.1) p.rect(374 + k * (8 + Math.cos(a) * 5), 156 + Math.sin(a) * 5, 2, 2, g[k < 0 ? 3 : 1]); for (const k of [-1, 1]) for (let i = 0; i < 9; i++) p.ball(374 + k * (14 + Math.sin(i * 0.36) * 9), 173 - i * 3, 3, 1.8, ramp('#6c8c3c'), i % 2 ? 3 : 2);
  // Barrels in the corners
  for (const [x, y] of [[20, 196], [40, 206], [450, 200], [468, 212]]) { const w = ramp('#8a5a34'); for (let j = 0; j < 30; j++) { const k = Math.round(10 + Math.sin((j / 29) * Math.PI) * 3); p.fill(x - k, y - 30 + j, k * 2, 1, (i) => (j === 5 || j === 23 ? ramp('#6a6470')[i < x ? 3 : 1] : w[(i - x + 40) % 6 === 0 ? 0 : i < x - 4 ? 3 : i > x + 5 ? 1 : 2])); } p.ball(x, y - 30, 10, 3, w, 3); }
  return p;
}
const lights: Light[] = [{ x: 106, y: 168, r: 170, c: COLD, k: 1, wide: 1.2 }, { x: 106, y: 164, r: 70, c: WARM, k: 0.7, wide: 1.4 }, { x: 374, y: 110, r: 175, c: WARM, k: 1.1, wide: 1.2 }, { x: 240, y: 98, r: 76, c: WARM, k: 0.8 }];
const faces = new Map<string, HTMLCanvasElement>();
/** One frame with a portrait: silver and grey for the fallen, and gold with all colours for the legends. */
export function portrait(h: Looks, end: End): HTMLCanvasElement {
  const key = `${end}|${h.id}|${h.race}|${h.cls}`, old = faces.get(key); if (old) return old; if (faces.size > 80) faces.clear();
  const p = new Pic(34, 42), src = person(h, 'front', 0), gold = end === 'legend', r = ramp(gold ? '#e0a42c' : '#8c90a0'), bg = ramp(gold ? '#7c5c88' : '#5c6070'); let top = 0; while (top < src.h && !Array.from({ length: PW }, (_, x) => src.has(x, top)).some(Boolean)) top++;
  p.body(0, 0, 34, 42, r, gold ? 3 : 2); p.fill(4, 4, 26, 34, (x, y) => bg[Math.hypot(x - 17, y - 18) < 13 ? 3 : 2]); const cut = new Pic(26, 34); cut.add(src, Math.round(13 - PW / 2), 4 - top);
  if (!gold) for (let i = 0; i < cut.d.length; i += 4) { const l = cut.d[i] * 0.3 + cut.d[i + 1] * 0.59 + cut.d[i + 2] * 0.11; cut.d[i] = l * 0.95; cut.d[i + 1] = l * 0.98; cut.d[i + 2] = Math.min(255, l * 1.1); }
  p.add(cut, 4, 4); for (const [x, y, w, k] of [[3, 3, 28, 1], [3, 38, 28, 4]] as const) p.rect(x, y, w, 1, r[k]); p.rect(3, 3, 1, 36, r[1]); p.rect(30, 3, 1, 36, r[4]);
  if (gold) { for (const [x, y] of [[2, 2], [32, 2], [2, 40], [32, 40]]) p.ball(x, y, 3, 3, r, 4); p.ball(17, 2, 5, 3, r, 4); } else for (let i = 0; i < 13; i++) { p.set(33 - i, 12 - i + 0, hex('#1c1830')); p.set(33 - i, 13 - i, hex('#1c1830')); p.set(33 - i, 14 - i, hex('#38324c')); }
  p.edge(hex('#1c1424')); const c = p.canvas(); faces.set(key, c); return c;
}
let made: HTMLCanvasElement[] | undefined;
export interface CellarState { fallen: Looks[]; legend: Looks[]; /** The frame that somebody has just hung on the wall, and how far it has come down: from 0 to 1. */ fresh?: { id: string; q: number }; /** The light behind a frame or a place. */ lit?: Record<string, number> }
export function drawCellar(g: CanvasRenderingContext2D, t: number, s: CellarState) {
  made ??= [0.92, 1, 1.06].map((k) => back().lit([0.5, 0.47, 0.62], lights.map((l) => ({ ...l, k: l.k * k })), (x, y) => x > 222 && x < 258 && y > 80 && y < 93).canvas());
  const wall = made[[1, 1, 2, 1, 0, 1, 2, 1][Math.floor(t * 5) % 8]]; g.save(); g.translate(0, TOP); for (const y of [-20, -10]) g.drawImage(wall, 0, 20, RW, 10, 0, y, RW, 10); g.fillStyle = 'rgba(20,14,28,.55)'; g.fillRect(0, -TOP, RW, TOP); g.drawImage(wall, 0, 0); haloBox(g, { x: 212, y: 30, w: 56, h: 36 }, s.lit?.plan ?? 0, '#ffc250'); haloBox(g, { x: 214, y: 80, w: 52, h: 72 }, s.lit?.up ?? 0, '#ffc250', 'door'); haloBox(g, { x: 58, y: 172, w: 96, h: 28 }, s.lit?.fallen ?? 0, '#b8c8ff'); haloBox(g, { x: 336, y: 174, w: 76, h: 26 }, s.lit?.legend ?? 0, '#ffd060');
  for (const end of ['fallen', 'legend'] as const) for (let i = 0; i < FRAMES; i++) {
    const b = frameBox(end, i), h = s[end][i]; if (!h) { g.fillStyle = end === 'fallen' ? '#787c94' : '#c89c3c'; g.fillRect(b.x + 16, b.y + 4, 2, 2); continue; }
    const q = s.fresh?.id === h.id ? s.fresh.q : 1, drop = Math.round((1 - q) * -26 + (q > 0.7 && q < 1 ? Math.sin((q - 0.7) * 30) * 2 : 0)); haloBox(g, { x: b.x, y: b.y + drop, w: b.w, h: b.h }, s.lit?.[h.id] ?? 0, end === 'legend' ? '#ffd060' : '#b8c8ff'); g.globalAlpha = Math.min(1, q * 3); g.fillStyle = 'rgba(16,10,24,.5)'; g.fillRect(b.x + 2, b.y + 3 + drop, b.w, b.h); g.drawImage(portrait(h, end), b.x, b.y + drop); g.globalAlpha = 1;
    // A light runs over the gold frames, one after another. A new frame shines for a longer time.
    if (end === 'legend') { const k = (t * 0.5 + i * 0.37) % 5; if (k < 1) { g.save(); g.beginPath(); g.rect(b.x, b.y + drop, b.w, b.h); g.clip(); g.fillStyle = 'rgba(255,244,190,.4)'; for (let j = 0; j < b.h; j++) g.fillRect(Math.round(b.x - 12 + k * 62 - j * 0.4), b.y + j + drop, 5, 1); g.restore(); } }
    if (s.fresh?.id === h.id) for (let j = 0; j < 12; j++) { const a = j * 0.52 + t * 0.4, d = 26 + ((t * 0.7 + j / 12) % 1) * 10; g.fillStyle = end === 'legend' ? (j % 2 ? '#fff0b0' : '#f2bf3c') : j % 2 ? '#e8ecff' : '#9ca8e0'; g.fillRect(Math.round(b.x + 17 + Math.cos(a) * d * 0.9), Math.round(b.y + 21 + Math.sin(a) * d), 2, 2); }
  }
  CANDLES.forEach(([x, y], i) => { const k = Math.floor(t * 7 + i * 1.7) % 4; g.fillStyle = '#ffc860'; g.fillRect(x - 1, y - 8, 2, 4); g.fillStyle = '#fff6d0'; g.fillRect(x - 1, y - 6, 1, 2); if (k !== 2) { g.fillStyle = '#f08c38'; g.fillRect(x - (k === 1 ? 1 : 0), y - 10 + (k === 3 ? 1 : 0), 1, 2); } });
  for (let i = 0; i < 14; i++) { const gold = i % 2 === 0, x = gold ? 284 + ((i * 53 + t * 2) % 180) : 14 + ((i * 47 + t * 2) % 180), y = 40 + ((i * 31 + Math.sin(t * 0.4 + i) * 9 + 200) % 110); g.fillStyle = `rgba(${gold ? '255,226,150' : '170,190,255'},${(0.2 + 0.18 * Math.sin(t + i)).toFixed(2)})`; g.fillRect(Math.round(x), Math.round(y), 1, 1); } g.restore();
}
