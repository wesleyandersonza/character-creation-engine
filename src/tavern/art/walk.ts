/** The way through the world: hills, fields and forests that pass by while the character walks. */
import { FEET, MID, person, PH, PW, type Looks } from './people';
import { dice, dot, hex, mix, Pic, ramp, type RGB } from './px';

export const WH = 72;
/** Each layer repeats after LOOP pixels. */
const LOOP = 960, ROAD = 60;
let made: { c: HTMLCanvasElement; k: number }[] | undefined, skies = new Map<number, HTMLCanvasElement>();

/** A wave that fits exactly into the length of one layer. */
const wave = (x: number, n: number, o: number) => Math.sin((x / LOOP) * Math.PI * 2 * n + o);
const wrap = (p: Pic, x: number, f: (x: number) => void) => { f(x); if (x < 60) f(x + LOOP); if (x > LOOP - 60) f(x - LOOP); void p; };
function layer(f: (p: Pic) => void) { const p = new Pic(LOOP, WH); f(p); return p.canvas(); }
function pine(p: Pic, x: number, y: number, h: number, c: string) { const r = ramp(c); p.rect(x, y - 3, 2, 4, ramp('#5c4030')[1]); for (let j = 0; j < h; j++) { const w = Math.round(((j % 6) / 6 + (j / h) * 2.2) * (h / 12)) + 1; for (let i = -w; i <= w; i++) p.set(x + i, y - 3 - h + j, r[i < -w * 0.2 ? 3 : i > w * 0.4 ? 1 : 2]); } }
function round(p: Pic, x: number, y: number, k: number, c: string, seed: number) { const q = dice(seed), t = ramp('#6a4a34'); p.body(x - 1, y - 9 * k, 3, 9 * k + 1, t); for (let i = 0; i < 9; i++) p.ball(x + (q() - 0.5) * 13 * k, y - 14 * k + (q() - 0.5) * 9 * k, (4 + q() * 2.4) * k, (3.4 + q() * 1.6) * k, ramp(c), 2 + (q() > 0.6 ? 1 : 0)); }
function build() {
  const far = layer((p) => { const r = [hex('#c8a898'), hex('#b89890')]; for (let x = 0; x < LOOP; x++) { const saw = (n: number, o: number) => Math.abs((((x / LOOP) * n + o) % 1) * 2 - 1), y = 40 - saw(7, 0.2) * 20 - saw(17, 0.5) * 6; for (let j = Math.round(y); j < WH; j++) p.set(x, j, j - y < 5 && y < 27 ? hex('#f0e0cc') : r[(((x / LOOP) * 7 + 0.2) % 1) < 0.5 ? 0 : 1]); } });
  const hills = layer((p) => { for (let x = 0; x < LOOP; x++) { const y = 42 - wave(x, 3, 1) * 6 - wave(x, 7, 2) * 3; for (let j = Math.round(y); j < WH; j++) p.set(x, j, ramp('#a8a070')[j - y < 1 ? 4 : (j - y) / 14 + dot(x, j) * 0.5 < 0.6 ? 3 : 2]); } const q = dice('far'); for (let i = 0; i < 60; i++) { const x = Math.floor(q() * LOOP), y = 42 - wave(x, 3, 1) * 6 - wave(x, 7, 2) * 3; if (wave(x, 2, 0.5) > -0.1) p.ball(x, y - 1, 3, 3, ramp('#8c8c5c')); }
    // A tower and a mill in the distance
    p.body(300, 22, 7, 20, ramp('#a89888')); p.rect(299, 20, 9, 3, ramp('#a89888')[1]); p.rect(303, 27, 1, 3, hex('#5a4438')); p.body(706, 26, 8, 16, ramp('#c8b898')); for (let i = 0; i < 6; i++) p.rect(706 + i * 0.7, 26 - i, 8 - i * 1.4, 1, ramp('#9a5a44')[2]); p.line(700, 18, 720, 34, ramp('#7a5a44')[2], 1); p.line(720, 18, 700, 34, ramp('#7a5a44')[2], 1); });
  const woods = layer((p) => { const top = (x: number) => 53 - wave(x, 2, 0) * 3 - wave(x, 5, 1) * 2; for (let x = 0; x < LOOP; x++) { const y = top(x); for (let j = Math.round(y); j < WH; j++) p.set(x, j, ramp('#7c8450')[j - y < 1 ? 4 : (x * 7 + j * 5) % 13 < 2 ? 3 : 2]); }
    const q = dice('woods'), all: [number, number, number][] = []; for (let i = 0; i < 150; i++) { const x = q() * LOOP, dense = wave(x, 2, -1.1); if (q() > 0.12 + Math.max(0, dense) * 1.2) continue; all.push([x, top(x) + q() * 5, q()]); } all.sort((a, b) => a[1] - b[1]); all.forEach(([x, y, k], i) => wrap(p, x, (a) => (k > 0.42 ? pine(p, Math.round(a), Math.round(y), 16 + Math.floor(k * 16), k > 0.7 ? '#4c6448' : '#5a7050') : round(p, Math.round(a), Math.round(y), 0.9 + k, k > 0.2 ? '#8c8c48' : '#b08444', i)))); });
  const road = layer((p) => { const g = ramp('#8a8c50'), d = ramp('#c8a878'); for (let x = 0; x < LOOP; x++) { const a = ROAD - 4 + Math.round(wave(x, 6, 0) * 1), b = ROAD + 6 + Math.round(wave(x, 5, 2) * 1); for (let y = ROAD - 7; y < WH; y++) { if (y === ROAD - 7 && (x * 5) % 7 > 2) continue; p.set(x, y, y >= a && y <= b ? (y === a ? d[1] : (x * 7 + y * 11) % 29 === 0 ? d[1] : (x * 3 + y * 5) % 23 === 0 ? d[4] : d[3]) : g[(x * 5 + y * 3) % 7 < 2 ? 3 : y > b + 1 ? 1 : 2]); } }
    const q = dice('road'); for (let i = 0; i < 70; i++) { const x = Math.floor(q() * LOOP), y = ROAD - 5; if (q() > 0.5) { p.set(x, y - 2, ramp(q() > 0.5 ? '#d87c5c' : '#e8c860')[3]); p.set(x, y - 1, g[1]); } else { p.rect(x, y - 2, 1, 3, g[1]); p.rect(x + 2, y - 1, 1, 2, g[3]); } }
    for (const [x, k] of [[120, 0], [420, 1], [560, 2], [840, 3]]) { if (k === 0) { p.body(x, ROAD - 22, 2, 18, ramp('#7a5434')); p.body(x - 2, ROAD - 21, 13, 5, ramp('#a07848')); p.set(x + 11, ROAD - 19, ramp('#a07848')[1]); p.body(x - 9, ROAD - 14, 12, 4, ramp('#8c6438')); } else if (k === 1) { for (let i = 0; i < 7; i++) p.body(x + i * 9, ROAD - 12, 2, 9, ramp('#8c6844')); p.rect(x, ROAD - 10, 56, 1, ramp('#8c6844')[3]); p.rect(x, ROAD - 7, 56, 1, ramp('#8c6844')[1]); } else if (k === 2) { p.ball(x, ROAD - 7, 7, 5, ramp('#9a9088')); p.ball(x + 8, ROAD - 5, 4, 3, ramp('#8a8078')); } else { round(p, x, ROAD - 4, 2, '#a8883c', 77); } } });
  const near = layer((p) => { const q = dice('near'); for (let i = 0; i < 26; i++) { const x = Math.floor(q() * LOOP), n = 3 + q() * 5; for (let k = 0; k < n; k++) { const h = 3 + q() * 5; p.line(x + k * 2, WH, x + k * 2 + (q() - 0.5) * 4, WH - h, ramp('#5c6438')[q() > 0.5 ? 2 : 1]); } } });
  return made = [{ c: far, k: 0.06 }, { c: hills, k: 0.18 }, { c: woods, k: 0.5 }, { c: road, k: 1 }, { c: near, k: 1.5 }];
}
function sky(w: number) {
  const old = skies.get(w); if (old) return old; if (skies.size > 6) skies = new Map(); const stops: RGB[] = ['#e8c8a0', '#f0d4a8', '#f6e0b8', '#faeacc', '#fbeed6'].map(hex), p = new Pic(w, WH);
  p.fill(0, 0, w, WH, (x, y) => stops[Math.max(0, Math.min(4, Math.floor(y / 11 + (dot(x, y) - 0.5) * 0.9)))]); p.ball(w * 0.72, 17, 7, 7, ramp('#fff0c0'), 3); const c = p.canvas(); skies.set(w, c); return c;
}
/** Draws the landscape. The character comes in from the left side, where the tavern is, and then the world starts to move. */
export function drawWalk(g: CanvasRenderingContext2D, w: number, t: number, h: Looks, still: boolean) {
  const layers = made ?? build(), speed = 26, place = Math.round(w * 0.4), first = still ? 0 : (place + 24) / speed, x = still ? place : Math.min(place, -24 + t * speed), way = Math.max(0, t - first) * speed;
  g.drawImage(sky(w), 0, 0); for (let i = 0; i < 4; i++) { const cx = ((i * 137 - way * 0.03 - t * 0.8) % (w + 80) + w + 80) % (w + 80) - 40, cy = 7 + (i * 7) % 18; g.fillStyle = '#fff6e4'; g.fillRect(Math.round(cx), cy, 26, 3); g.fillRect(Math.round(cx) + 5, cy - 2, 14, 2); g.fillStyle = '#ecd2ac'; g.fillRect(Math.round(cx) + 2, cy + 3, 22, 1); }
  const put = ({ c, k }: { c: HTMLCanvasElement; k: number }) => { const o = Math.floor(way * k) % LOOP; for (let a = -o; a < w; a += LOOP) g.drawImage(c, a, 0); };
  layers.slice(0, 2).forEach(put); for (let i = 0; i < 3; i++) { const bx = ((t * 7 + i * 9 + 40) % (w + 90)) - 40, by = 12 + i * 3 + Math.sin(t + i) * 2, f = Math.floor(t * 5 + i) % 2; g.fillStyle = '#5a4438'; g.fillRect(Math.round(bx), Math.round(by), 1, 1); g.fillRect(Math.round(bx) - 2, Math.round(by) - (f ? 1 : 0), 2, 1); g.fillRect(Math.round(bx) + 1, Math.round(by) - (f ? 1 : 0), 2, 1); }
  layers.slice(2, 4).forEach(put);
  g.fillStyle = 'rgba(70,44,40,.32)'; g.fillRect(Math.round(x) - 9, ROAD + 1, 18, 2);
  const key = `${h.id}|${h.race}|${h.cls}`, step = still ? 1 : Math.floor(t * 8) % 8, c = shown.get(`${key}|${step}`) ?? person(h, 'side', step).canvas(); if (shown.size > 200) shown.clear(); shown.set(`${key}|${step}`, c); g.drawImage(c, 0, 0, PW, PH, Math.round(x) - MID, ROAD + 2 - FEET, PW, PH);
  put(layers[4]); void mix;
}
const shown = new Map<string, HTMLCanvasElement>();
